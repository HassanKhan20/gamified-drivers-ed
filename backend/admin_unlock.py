"""Operator CLI: close a student's identity-validation lockout, with a reason.

    python -m backend.admin_unlock status <email>
    python -m backend.admin_unlock unlock <email> --reason "verified identity by phone, ticket 123"

What it can do, and nothing else:
  * show a user's open/closed lockouts (read-only);
  * close that user's open lockout(s), recording who ran it, when and why
    (lockouts.closed_by / notes) and an audit event per lockout.

What it can no longer do (audit 2026-12-15 §6/§8): it used to create accounts,
grant entitlements, overwrite identity answers (deleting the challenge
history by cascade), and write completed chapters, credited seconds, scores
and a driving log. Each of those fabricated or destroyed a record 16 TAC
§84.81 / §84.501 requires us to keep truthfully, so all of it is gone. Test
accounts belong in a dev database created through the app or the test
fixtures.

Production (APEX_ENV is anything but "development"; unset counts as
production, failing closed): refuses unless `--production` is given AND the
reason is at least 15 characters. Every unlock is audit-logged with the
operator, the reason and whether it ran against production.
"""
from __future__ import annotations

import argparse
import getpass
import os
import socket
import sqlite3
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIN_PRODUCTION_REASON = 15


def _db_path() -> Path:
    return Path(os.environ.get("APEX_DB_PATH", str(ROOT / "backend" / "apex.db")))


def is_production() -> bool:
    return os.environ.get("APEX_ENV", "").strip().lower() != "development"


def _operator() -> str:
    try:
        who = getpass.getuser()
    except Exception:
        who = "unknown"
    return f"cli:{who}@{socket.gethostname()}"


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(str(_db_path()), timeout=5.0, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA busy_timeout = 5000")
    return conn


def production_guard(production_flag: bool, reason: str) -> None:
    if not is_production():
        return
    if not production_flag or len((reason or "").strip()) < MIN_PRODUCTION_REASON:
        sys.stderr.write(
            "REFUSING to run against production (APEX_ENV is not 'development').\n"
            f"Re-run with --production and a --reason of at least {MIN_PRODUCTION_REASON} characters.\n"
        )
        sys.exit(2)


def _user(c: sqlite3.Connection, email: str):
    return c.execute("SELECT id, email, role FROM users WHERE LOWER(email) = ?",
                     (email.strip().lower(),)).fetchone()


def status(c: sqlite3.Connection, email: str) -> list[dict]:
    u = _user(c, email)
    if not u:
        raise LookupError(f"No user with email {email}")
    return [dict(r) for r in c.execute(
        "SELECT id, reason, opened_at, closed_at, closed_by, notes FROM lockouts WHERE user_id = ? ORDER BY id",
        (u["id"],))]


def unlock(c: sqlite3.Connection, email: str, reason: str, operator: str) -> list[int]:
    """Close every open lockout for the user. Returns the closed ids."""
    from backend.compliance.audit import log_event

    reason = (reason or "").strip()
    if len(reason) < 5:
        raise ValueError("a reason is required")
    u = _user(c, email)
    if not u:
        raise LookupError(f"No user with email {email}")
    c.execute("BEGIN IMMEDIATE")
    try:
        ids = [r["id"] for r in c.execute(
            "SELECT id FROM lockouts WHERE user_id = ? AND closed_at IS NULL", (u["id"],))]
        now = datetime.utcnow().replace(microsecond=0).isoformat()
        for lid in ids:
            c.execute("UPDATE lockouts SET closed_at = ?, closed_by = ?, notes = ? WHERE id = ?",
                      (now, operator, reason, lid))
            log_event(c, u["id"], "lockout_closed", None,
                      {"lockout_id": lid, "closed_by": operator, "via": "admin_unlock_cli",
                       "reason": reason, "production": is_production()})
        log_event(c, u["id"], "admin_cli_unlock", None,
                  {"operator": operator, "reason": reason, "closed": ids, "production": is_production()})
        c.execute("COMMIT")
    except BaseException:
        if c.in_transaction:
            c.execute("ROLLBACK")
        raise
    return ids


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m backend.admin_unlock", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("status", help="show a user's lockouts (read-only)")
    s.add_argument("email")
    un = sub.add_parser("unlock", help="close the user's open lockout(s)")
    un.add_argument("email")
    un.add_argument("--reason", required=True, help="why (kept in the record)")
    un.add_argument("--production", action="store_true", help="required when APEX_ENV is production")
    args = ap.parse_args(argv)

    with _connect() as c:
        try:
            if args.cmd == "status":
                for r in status(c, args.email):
                    print(r)
                return 0
            production_guard(args.production, args.reason)
            ids = unlock(c, args.email, args.reason, _operator())
        except (LookupError, ValueError) as e:
            print(str(e), file=sys.stderr)
            return 1
    print(f"Closed {len(ids)} lockout(s): {ids}" if ids else "No open lockout.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
