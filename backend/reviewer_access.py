"""CLI: the TDLR reviewer login (backend/reviewer.py).

    python -m backend.reviewer_access create <email> --reason "TDLR course review"
    python -m backend.reviewer_access reset-password <email> --reason "..." [--days 180]
    python -m backend.reviewer_access disable <email> --reason "review finished"
    python -m backend.reviewer_access status [<email>]

create and reset-password print a generated password ONCE. Add --prompt to type
your own instead. A password is never taken from the command line, where it
would stay in the shell history.

Access ends by itself after --days (default 180, at most 365). reset-password
signs the reviewer out everywhere and starts a new period; it turns a disabled
login back on only with --reenable.

`create` refuses an email that already has an account, and the other commands
act only on reviewer logins, so this tool can't take over or convert anyone's
account. Every change is audit-logged with the operator and the reason.

Production (APEX_ENV is anything but "development"; unset counts as
production): changes need --production and a reason of at least 15 characters.
"""
from __future__ import annotations

import argparse
import getpass
import hashlib
import os
import re
import secrets
import sqlite3
import sys
from datetime import datetime, timedelta

from backend.admin_unlock import _connect, _operator, is_production, production_guard
from backend.reviewer import ROLE, init_reviewer_schema

DEFAULT_DAYS, MAX_DAYS = 180, 365
MIN_PASSWORD = 12
_EMAIL_RX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _hash_password(password: str) -> str:
    """Same stored format as backend.main.hash_password(). Not imported from
    there: importing the app would run its start-up work from a command line."""
    iters = max(200_000, int(os.environ.get("APEX_PBKDF2_ITERS", "600000")))
    salt = secrets.token_bytes(16)
    return f"pbkdf2_sha256${iters}${salt.hex()}$" + \
        hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iters).hex()


def _check(reason: str, days: int | None = None, password: str | None = None) -> str:
    reason = (reason or "").strip()
    if len(reason) < 5:
        raise ValueError("a reason is required")
    if days is not None and not 1 <= days <= MAX_DAYS:
        raise ValueError(f"--days must be between 1 and {MAX_DAYS}")
    if password is not None and len(password) < MIN_PASSWORD:
        raise ValueError(f"the password must be at least {MIN_PASSWORD} characters")
    return reason


def _reviewer(c: sqlite3.Connection, email: str) -> sqlite3.Row:
    row = c.execute(
        "SELECT u.id, u.email, ra.expires_at, ra.disabled_at FROM users u JOIN reviewer_access ra ON ra.user_id = u.id "
        "WHERE LOWER(u.email) = ? AND u.role = ? AND u.deleted_at IS NULL", (email.lower().strip(), ROLE)).fetchone()
    if not row:
        raise LookupError(f"{email} is not a reviewer login")
    return row


def _write(c: sqlite3.Connection, fn):
    c.execute("BEGIN IMMEDIATE")
    try:
        out = fn()
        c.execute("COMMIT")
        return out
    except BaseException:
        if c.in_transaction:
            c.execute("ROLLBACK")
        raise


def create(c, email: str, password: str, *, days: int, reason: str, operator: str) -> str:
    """Make the login. Returns its end date (UTC, ISO)."""
    from backend.compliance.audit import log_event
    reason = _check(reason, days, password)
    email = email.lower().strip()
    if not _EMAIL_RX.match(email):
        raise ValueError("that is not an email address")
    now = datetime.utcnow()
    expires = (now + timedelta(days=days)).replace(microsecond=0).isoformat()
    hashed = _hash_password(password)

    def go():
        if c.execute("SELECT 1 FROM users WHERE LOWER(email) = ?", (email,)).fetchone():
            raise ValueError(f"{email} already has an account. Use an email that has none.")
        uid = c.execute("INSERT INTO users (email, password_hash, name, role, language) VALUES (?, ?, ?, ?, 'en')",
                        (email, hashed, "TDLR reviewer", ROLE)).lastrowid
        c.execute("INSERT INTO reviewer_access (user_id, created_at, created_by, expires_at) VALUES (?, ?, ?, ?)",
                  (uid, now.isoformat(), operator, expires))
        log_event(c, uid, "reviewer_access_created", None,
                  {"operator": operator, "reason": reason, "expires_at": expires, "production": is_production()})
        return expires
    return _write(c, go)


def reset_password(c, email: str, password: str, *, days: int, reason: str, operator: str,
                   reenable: bool = False) -> str:
    from backend.compliance.audit import log_event
    reason = _check(reason, days, password)
    expires = (datetime.utcnow() + timedelta(days=days)).replace(microsecond=0).isoformat()
    hashed = _hash_password(password)

    def go():
        r = _reviewer(c, email)
        if r["disabled_at"] and not reenable:
            raise ValueError("this login is disabled; add --reenable to turn it back on")
        c.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hashed, r["id"]))
        c.execute("UPDATE reviewer_access SET expires_at = ?, disabled_at = NULL WHERE user_id = ?",
                  (expires, r["id"]))
        c.execute("DELETE FROM sessions WHERE user_id = ?", (r["id"],))
        log_event(c, r["id"], "reviewer_password_reset", None,
                  {"operator": operator, "reason": reason, "expires_at": expires,
                   "reenabled": bool(r["disabled_at"]), "production": is_production()})
        return expires
    return _write(c, go)


def disable(c, email: str, *, reason: str, operator: str) -> None:
    from backend.compliance.audit import log_event
    reason = _check(reason)

    def go():
        r = _reviewer(c, email)
        c.execute("UPDATE reviewer_access SET disabled_at = COALESCE(disabled_at, ?) WHERE user_id = ?",
                  (datetime.utcnow().isoformat(), r["id"]))
        c.execute("DELETE FROM sessions WHERE user_id = ?", (r["id"],))
        log_event(c, r["id"], "reviewer_access_disabled", None,
                  {"operator": operator, "reason": reason, "production": is_production()})
    _write(c, go)


def status(c, email: str | None = None) -> list[dict]:
    now = datetime.utcnow().isoformat()
    rows = c.execute(
        "SELECT u.email, ra.created_at, ra.expires_at, ra.disabled_at, (SELECT MAX(a.occurred_at) FROM audit_events a "
        "WHERE a.user_id = u.id AND a.event_type = 'auth_login_ok') AS last_sign_in "
        "FROM reviewer_access ra JOIN users u ON u.id = ra.user_id WHERE (? IS NULL OR LOWER(u.email) = ?) ORDER BY u.id",
        (email, (email or "").lower().strip())).fetchall()
    return [{**dict(r), "state": "disabled" if r["disabled_at"] else "expired" if r["expires_at"] <= now else "active"}
            for r in rows]


def _new_password(prompt: bool) -> str:
    if not prompt:
        return "-".join(secrets.token_hex(3) for _ in range(4))   # 96 bits, easy to read out
    first = getpass.getpass("New password: ")
    if first != getpass.getpass("Same password again: "):
        raise ValueError("the two passwords are different")
    return first


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m backend.reviewer_access")
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("create", "reset-password", "disable"):
        p = sub.add_parser(name)
        p.add_argument("email")
        p.add_argument("--reason", required=True)
        p.add_argument("--production", action="store_true")
        if name != "disable":
            p.add_argument("--days", type=int, default=DEFAULT_DAYS)
            p.add_argument("--prompt", action="store_true", help="type the password instead of generating one")
        if name == "reset-password":
            p.add_argument("--reenable", action="store_true")
    sub.add_parser("status").add_argument("email", nargs="?")
    args = ap.parse_args(argv)
    if args.cmd != "status":
        production_guard(args.production, args.reason)
    with _connect() as c:
        init_reviewer_schema(c)
        try:
            if args.cmd == "status":
                rows = status(c, args.email)
                for r in rows:
                    print(f"{r['email']}: {r['state']}, ends {r['expires_at'][:10]}, "
                          f"last sign-in {(r['last_sign_in'] or 'never')[:16]}")
                if not rows:
                    print("No reviewer login.")
                return 0
            if args.cmd == "disable":
                disable(c, args.email, reason=args.reason, operator=_operator())
                print(f"{args.email}: disabled and signed out.")
                return 0
            password = _new_password(args.prompt)
            if args.cmd == "create":
                ends = create(c, args.email, password, days=args.days, reason=args.reason, operator=_operator())
            else:
                ends = reset_password(c, args.email, password, days=args.days, reason=args.reason,
                                      operator=_operator(), reenable=args.reenable)
        except (LookupError, ValueError) as e:
            print(str(e), file=sys.stderr)
            return 1
    print(f"Reviewer login ready until {ends[:10]}.\n  Sign in at: /login.html\n  Email:      {args.email.lower().strip()}")
    print("  Password:   the one you typed" if args.prompt
          else f"  Password:   {password}\nWrite the password down now. It is not shown again.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
