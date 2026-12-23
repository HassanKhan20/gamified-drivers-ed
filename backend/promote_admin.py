"""CLI: grant or revoke role='admin' for an existing user, with a reason.

    python -m backend.promote_admin <email> --reason "new support lead"
    python -m backend.promote_admin <email> --revoke --reason "left the company"

Admins can read every student file and act on certificates, so a role change
is audit-logged (operator, reason, old/new role) and signs the user out
everywhere (all sessions deleted). It changes nothing else: no
progress, hours, completions or identity records.

Production (APEX_ENV is anything but "development"; unset counts as
production): refuses unless `--production` is given and the reason is at
least 15 characters. Teen (student) accounts are never promoted: an admin
student could close their own lockouts and view their own graded keys.
"""
from __future__ import annotations

import argparse
import sys

from backend.admin_unlock import _connect, _operator, is_production, production_guard


def change_role(c, email: str, *, revoke: bool, reason: str, operator: str) -> str:
    from backend.compliance.audit import log_event

    reason = (reason or "").strip()
    if len(reason) < 5:
        raise ValueError("a reason is required")
    row = c.execute("SELECT id, email, role FROM users WHERE LOWER(email) = ?",
                    (email.lower().strip(),)).fetchone()
    if not row:
        raise LookupError(f"No user with email {email}")
    if not revoke and row["role"] == "teen":
        raise ValueError("student (teen) accounts cannot be made admin; use a separate staff account")
    if not revoke and row["role"] == "tdlr_reviewer":
        raise ValueError("a TDLR reviewer login cannot be made admin; use a separate staff account")
    new_role = "admin"
    if revoke:
        # Back to the role held before promotion, from the audit trail.
        import json
        prev = c.execute("SELECT payload_json FROM audit_events WHERE user_id = ? AND "
                         "event_type = 'admin_role_changed' ORDER BY id DESC LIMIT 1", (row["id"],)).fetchone()
        before = json.loads(prev["payload_json"]).get("from") if prev else None
        new_role = before if before in ("parent", "teen") else "parent"
    if revoke and row["role"] != "admin":
        return row["role"]
    if not revoke and row["role"] == "admin":
        return "admin"
    c.execute("BEGIN IMMEDIATE")
    try:
        c.execute("UPDATE users SET role = ? WHERE id = ?", (new_role, row["id"]))
        # A role change takes effect on next sign-in: drop every session.
        c.execute("DELETE FROM sessions WHERE user_id = ?", (row["id"],))
        log_event(c, row["id"], "admin_role_changed", None,
                  {"from": row["role"], "to": new_role, "operator": operator, "reason": reason,
                   "production": is_production()})
        c.execute("COMMIT")
    except BaseException:
        if c.in_transaction:
            c.execute("ROLLBACK")
        raise
    return new_role


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m backend.promote_admin")
    ap.add_argument("email")
    ap.add_argument("--reason", required=True)
    ap.add_argument("--revoke", action="store_true")
    ap.add_argument("--production", action="store_true")
    args = ap.parse_args(argv)
    production_guard(args.production, args.reason)
    with _connect() as c:
        try:
            role = change_role(c, args.email, revoke=args.revoke, reason=args.reason, operator=_operator())
        except (LookupError, ValueError) as e:
            print(str(e), file=sys.stderr)
            return 1
    print(f"{args.email}: role is now {role}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
