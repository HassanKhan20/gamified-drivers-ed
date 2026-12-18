"""Student-record retention: nothing required is destroyed early, everything is
purged on time.

Legal basis
-----------
* 16 TAC §84.81(b): a provider keeps each student's records for at least
  **3 years from the last transaction with the student**; the most recent 12
  months must be accessible at the licensed location. The TDLR provider
  certificate FAQ (Sept 2026) repeats the "3 years from the last transaction"
  wording and says the student file holds the contract, the classroom log, the
  in-car log and the DEE-964 copy.
  https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81
  https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf
* 16 TAC §84.81(c),(d),(f): daily attendance, the DE-964 copy, the classroom
  record (provider name/licence/address, student name/address/phone/DOB,
  dates, topics, grades, instructor).
* 16 TAC §84.501(e) (AMI safe harbor): every question and answer, time per unit
  and in total.

What this module does
---------------------
1. **No hard delete of users while records exist.** SQLite cannot drop an
   `ON DELETE CASCADE` from an existing table without the 12-step table
   rebuild, which on a live database (and with nine workstreams editing the
   schema in parallel) is the riskier option. Instead a `BEFORE DELETE ON
   users` trigger aborts any delete of a user who still has a row in any
   student-record table. With foreign keys ON, the BEFORE trigger fires before
   any cascade, so the cascades can never run. The trigger is rebuilt at every
   startup from the live schema (every table with a user column), so tables
   added later by other modules are covered without code changes here.
   Same idea for `identity_questions`: it cannot be deleted while challenge
   history points at it (that FK cascades too).
2. **Account closure instead of deletion** (`close_account`): ends access,
   signs out everywhere, erases data no rule requires (games, XP, settings,
   sim drives, practice drills, spaced-repetition history), seals the login
   identity in `account_closures` (the legal name stays in the enrolment and
   in that sealed copy: we do not anonymise what must be retained) and
   schedules the purge at last-transaction + RETENTION_DAYS.
3. **`retain_until` on every student-record table**, backfilled from each
   row's own timestamp (creation + 3 years + 1 day). The governing date for a
   purge is still per student (last transaction + 3 years + 1 day).
4. **Purge job** (`run_purge`): dry-run by default. Only closed accounts whose
   last transaction is more than RETENTION_DAYS old are purged. Exposed as an
   admin endpoint and a daily background job (also dry-run unless
   GOODLANE_RETENTION_PURGE=1).

audit_events is never purged: removing rows breaks the hash chain for every
later student, and the table is append-only by trigger (compliance/audit.py).
Rows there carry a user id, event names and, for auth events, an IP address.
"""
from __future__ import annotations

import json
import os
import sqlite3
import threading
from datetime import datetime, timedelta
from typing import Any, Callable, Iterable, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

# 3 years + 1 day (build contract ground rule 4; 16 TAC §84.81(b)).
RETENTION_DAYS = 3 * 365 + 1

# Columns that tie a row to a person.
USER_COLUMNS = ("user_id", "teen_user_id", "student_user_id", "parent_user_id", "legacy_user_id")

# Never part of the student file; dropped at closure.
EPHEMERAL_TABLES = {"sessions", "timer_anchor", "auth_tokens"}

# Data no rule requires us to keep: erased at closure (lawful: it is ours to
# discard, and keeping it would only be keeping personal data longer than
# needed). XP/streak/level live in `progress`.
NON_REQUIRED_TABLES = (
    "game_scores", "drives", "user_settings", "shorts_watched", "topic_progress",
    "practice_sessions", "practice_xp", "question_attempts", "progress",
)

# Tables that are never purged by user: the chain, the user row itself, and
# the certificate number inventory (reconciliation records under
# §84.43(a)(2)(G) are about the numbers, not the student).
NEVER_PURGE = {"audit_events", "users", "certificate_numbers", "certificate_batches",
               "account_closures", "retention_runs", "versa_exports"}

# Children before parents so FK checks/guards are satisfied on purge.
# Preferred "when was this row written" columns, in order.
TS_COLUMNS = ("created_at", "occurred_at", "answered_at", "asked_at", "completed_at",
              "issued_at", "updated_at", "granted_at", "opened_at", "signed_at",
              "started_at", "submitted_at", "recorded_at", "date", "attempted_at",
              "drive_date", "changed_at", "requested_at", "paid_at", "voided_at", "day")


def _now() -> datetime:
    return datetime.utcnow()


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


# ---------------------------------------------------------------- schema

def _tables(c: sqlite3.Connection) -> list[str]:
    return [r[0] for r in c.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")]


def _columns(c: sqlite3.Connection, table: str) -> list[str]:
    return [r[1] for r in c.execute(f'PRAGMA table_info("{table}")')]


def _user_fk_columns(c: sqlite3.Connection, table: str) -> list[str]:
    return [r[3] for r in c.execute(f'PRAGMA foreign_key_list("{table}")') if r[2] == "users"]


def record_tables(c: sqlite3.Connection) -> dict[str, list[str]]:
    """{table: [user columns]} for every table that holds rows about a person:
    columns named like a user id, plus any column with a foreign key to users
    (e.g. payments.payer_user_id, contract_signatures.signer_user_id)."""
    out: dict[str, list[str]] = {}
    for t in _tables(c):
        if t == "users":
            continue
        tcols = _columns(c, t)
        cols = [col for col in tcols if col in USER_COLUMNS]
        cols += [col for col in _user_fk_columns(c, t) if col not in cols and col in tcols]
        if cols:
            out[t] = cols
    return out


def _fk_children(c: sqlite3.Connection) -> dict[str, list[tuple[str, str, Optional[str]]]]:
    """{parent_table: [(child_table, child_col, parent_col|None)]} from FK metadata."""
    out: dict[str, list[tuple[str, str, Optional[str]]]] = {}
    for t in _tables(c):
        for r in c.execute(f'PRAGMA foreign_key_list("{t}")'):
            out.setdefault(r[2], []).append((t, r[3], r[4]))
    return out


def init_retention_schema(c: sqlite3.Connection) -> None:
    """Idempotent. Call LAST in init_db() so every other table exists."""
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS account_closures (
            user_id INTEGER PRIMARY KEY,           -- no FK: must outlive anything
            requested_at TEXT NOT NULL,
            request_ip TEXT,
            sealed_identity_json TEXT,             -- login identity as it was; admin-only
            erased_json TEXT,                      -- what non-required data was erased
            last_transaction_at TEXT NOT NULL,
            purge_after TEXT NOT NULL,
            purged_at TEXT,
            retain_until TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS retention_runs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ran_at TEXT NOT NULL,
            trigger TEXT NOT NULL,                 -- admin | daily | startup
            dry_run INTEGER NOT NULL,
            result_json TEXT NOT NULL
        );
        """
    )
    for ddl in ("ALTER TABLE users ADD COLUMN deleted_at TEXT",
                "ALTER TABLE users ADD COLUMN purged_at TEXT"):
        try:
            c.execute(ddl)
        except sqlite3.OperationalError:
            pass
    fix_three_year_retention(c)
    backfill_retain_until(c)
    install_delete_guards(c)


# Tables that once computed retain_until as 3 x 365 days instead of the shared
# 3 years + 1 day (RETENTION_DAYS). Their old rows get the missing day once.
SHORT_RETENTION_TABLES = ("identity_challenges", "clip_views")


def fix_three_year_retention(c: sqlite3.Connection) -> dict[str, int]:
    """One-time: add the missing day to retain_until rows written with 3 x 365.
    Recorded in data_migrations so it never runs twice."""
    name = "retain_until_3y_plus_1d_identity_media"
    c.execute("CREATE TABLE IF NOT EXISTS data_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL, "
              "result_json TEXT)")
    if c.execute("SELECT 1 FROM data_migrations WHERE name = ?", (name,)).fetchone():
        return {}
    fixed: dict[str, int] = {}
    for table in SHORT_RETENTION_TABLES:
        try:
            cur = c.execute(f'UPDATE "{table}" SET retain_until = '
                            "strftime('%Y-%m-%dT%H:%M:%S', retain_until, '+1 day') "
                            "WHERE retain_until IS NOT NULL")
            fixed[table] = cur.rowcount
        except sqlite3.OperationalError:
            fixed[table] = 0
    c.execute("INSERT INTO data_migrations (name, applied_at, result_json) VALUES (?, ?, ?)",
              (name, _iso(_now()), json.dumps(fixed, sort_keys=True)))
    return fixed


def backfill_retain_until(c: sqlite3.Connection) -> dict[str, int]:
    """Add retain_until to every student-record table and fill NULLs from the
    row's own timestamp + RETENTION_DAYS (or now, if the row has none)."""
    filled: dict[str, int] = {}
    now_iso = _iso(_now())
    for table in record_tables(c):
        if table in EPHEMERAL_TABLES or table == "audit_events":
            continue  # audit rows always carry retain_until; table is append-only
        cols = _columns(c, table)
        if "retain_until" not in cols:
            try:
                c.execute(f'ALTER TABLE "{table}" ADD COLUMN retain_until TEXT')
            except sqlite3.OperationalError:
                continue
        ts = next((col for col in TS_COLUMNS if col in cols), None)
        base = f'COALESCE("{ts}", ?)' if ts else "?"
        try:
            cur = c.execute(
                f'UPDATE "{table}" SET retain_until = '
                f"strftime('%Y-%m-%dT%H:%M:%S', {base}, '+{RETENTION_DAYS} days') "
                f"WHERE retain_until IS NULL",
                (now_iso,),
            )
            if cur.rowcount:
                filled[table] = cur.rowcount
        except sqlite3.DatabaseError:
            pass  # a guard trigger on some other module's table; leave it
    return filled


def install_delete_guards(c: sqlite3.Connection) -> None:
    """(Re)build the trigger that blocks deleting a user who still has records."""
    tables = {t: cols for t, cols in record_tables(c).items() if t not in EPHEMERAL_TABLES}
    conds = []
    for t, cols in sorted(tables.items()):
        for col in cols:
            conds.append(f'EXISTS (SELECT 1 FROM "{t}" WHERE "{col}" = OLD.id)')
    c.execute("DROP TRIGGER IF EXISTS trg_users_no_delete_with_records")
    if conds:
        c.execute(
            "CREATE TRIGGER trg_users_no_delete_with_records BEFORE DELETE ON users "
            f"WHEN {' OR '.join(conds)} "
            "BEGIN SELECT RAISE(ABORT, 'records_retained: student records exist "
            "(16 TAC 84.81); close the account instead'); END"
        )
    if "identity_questions" in tables and "identity_challenges" in tables:
        c.execute("DROP TRIGGER IF EXISTS trg_identity_questions_keep_history")
        c.execute(
            "CREATE TRIGGER trg_identity_questions_keep_history "
            "BEFORE DELETE ON identity_questions "
            "WHEN EXISTS (SELECT 1 FROM identity_challenges WHERE question_id = OLD.id) "
            "BEGIN SELECT RAISE(ABORT, 'records_retained: identity challenge history "
            "references this question'); END"
        )


# ---------------------------------------------------------------- last transaction

# Events that are about the student but are not a transaction with them.
_NON_TRANSACTION_EVENTS = ("retention_purged", "retention_purge_planned",
                           "student_file_viewed", "versa_reported")


def last_transaction_at(c: sqlite3.Connection, user_id: int) -> Optional[str]:
    """Latest timestamp across every record about this person."""
    best: Optional[str] = None

    def bump(v: Any) -> None:
        nonlocal best
        if v and isinstance(v, str) and (best is None or v > best):
            best = v

    for table, cols in record_tables(c).items():
        if table in EPHEMERAL_TABLES:
            continue
        tcols = _columns(c, table)
        stamps = [col for col in TS_COLUMNS if col in tcols]
        if not stamps:
            continue
        where = " OR ".join(f'"{col}" = ?' for col in cols)
        extra = ""
        args: list[Any] = [user_id] * len(cols)
        if table == "audit_events":
            extra = f" AND event_type NOT IN ({','.join('?' * len(_NON_TRANSACTION_EVENTS))})"
            args += list(_NON_TRANSACTION_EVENTS)
        sel = ", ".join(f'MAX("{s}")' for s in stamps)
        try:
            row = c.execute(f'SELECT {sel} FROM "{table}" WHERE ({where}){extra}', args).fetchone()
        except sqlite3.DatabaseError:
            continue
        for v in row or ():
            bump(v)
    # Rows keyed only by the enrolment (contract signatures, payments,
    # refunds, driving-log entries) are transactions with the student too.
    tables = set(_tables(c))
    if "enrollments" in tables:
        enr_ids = [r[0] for r in c.execute(
            "SELECT id FROM enrollments WHERE teen_user_id = ? OR parent_user_id = ?", (user_id, user_id))]
        if enr_ids:
            ph = ",".join("?" * len(enr_ids))
            for t in tables:
                tcols = _columns(c, t)
                if "enrollment_id" not in tcols or t in EPHEMERAL_TABLES:
                    continue
                stamps = [col for col in TS_COLUMNS if col in tcols]
                if not stamps:
                    continue
                sel = ", ".join(f'MAX("{s_}")' for s_ in stamps)
                try:
                    row = c.execute(f'SELECT {sel} FROM "{t}" WHERE enrollment_id IN ({ph})', enr_ids).fetchone()
                except sqlite3.DatabaseError:
                    continue
                for v in row or ():
                    bump(v)
    closure = c.execute("SELECT requested_at FROM account_closures WHERE user_id = ?",
                        (user_id,)).fetchone()
    if closure:
        bump(closure[0])
    u = c.execute("SELECT created_at FROM users WHERE id = ?", (user_id,)).fetchone()
    if u:
        bump(u[0])
    return best


def _plus_retention(ts: str) -> str:
    try:
        base = datetime.fromisoformat(ts.replace("Z", "").replace(" ", "T")[:19])
    except ValueError:
        base = _now()
    return _iso(base + timedelta(days=RETENTION_DAYS))


# ---------------------------------------------------------------- closure

def close_account(c: sqlite3.Connection, user_id: int, ip: Optional[str] = None) -> dict:
    """End access and keep what the rules require. Not reversible by the user.

    Caller passes an autocommit connection; we run in one transaction.
    """
    from backend.compliance.audit import log_event

    user = c.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if user is None:
        raise ValueError("no such user")
    keys = user.keys() if hasattr(user, "keys") else []
    sealed = {k: user[k] for k in ("email", "name", "date_of_birth", "role", "created_at")
              if k in keys}
    now = _now()
    own = not c.in_transaction
    if own:
        c.execute("BEGIN IMMEDIATE")
    try:
        # Audit first and NOT swallowed: if we can't record the closure, we
        # don't close.
        log_event(c, user_id, "account_closure_requested", None, {"ip": ip})
        erased: dict[str, int] = {}
        existing = set(_tables(c))
        for t in NON_REQUIRED_TABLES:
            if t in existing and "user_id" in _columns(c, t):
                cur = c.execute(f'DELETE FROM "{t}" WHERE user_id = ?', (user_id,))
                erased[t] = cur.rowcount
        for t in EPHEMERAL_TABLES:
            if t in existing and "user_id" in _columns(c, t):
                c.execute(f'DELETE FROM "{t}" WHERE user_id = ?', (user_id,))
        last = last_transaction_at(c, user_id) or _iso(now)
        purge_after = _plus_retention(last)
        c.execute(
            "INSERT INTO account_closures (user_id, requested_at, request_ip, sealed_identity_json, "
            "erased_json, last_transaction_at, purge_after, retain_until) VALUES (?,?,?,?,?,?,?,?) "
            "ON CONFLICT(user_id) DO UPDATE SET requested_at = excluded.requested_at, "
            "erased_json = excluded.erased_json, last_transaction_at = excluded.last_transaction_at, "
            "purge_after = excluded.purge_after, retain_until = excluded.retain_until",
            (user_id, _iso(now), ip, json.dumps(sealed, default=str), json.dumps(erased),
             last, purge_after, purge_after),
        )
        # The login identity goes; the sealed copy above (admin-only) and the
        # enrolment's legal name stay for the retention period.
        c.execute(
            "UPDATE users SET email = ?, name = NULL, password_hash = '!', deleted_at = ? "
            "WHERE id = ?",
            (f"deleted+{user_id}@deleted.invalid", _iso(now), user_id),
        )
        # The Google identity must not be able to sign back in.
        if "google_sub" in _columns(c, "users"):
            c.execute("UPDATE users SET google_sub = NULL WHERE id = ?", (user_id,))
        c.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))   # every session, hashed or not
        log_event(c, user_id, "account_closed", None,
                  {"erased": erased, "purge_after": purge_after})
        if own:
            c.execute("COMMIT")
    except BaseException:
        if own and c.in_transaction:
            c.execute("ROLLBACK")
        raise
    return {"closed": True, "erased": erased, "purge_after": purge_after}


# ---------------------------------------------------------------- purge

def purge_candidates(c: sqlite3.Connection, now: Optional[datetime] = None) -> list[dict]:
    """Closed accounts whose last transaction is older than RETENTION_DAYS."""
    now = now or _now()
    out = []
    for r in c.execute("SELECT user_id, purge_after FROM account_closures WHERE purged_at IS NULL"):
        uid = r[0]
        last = last_transaction_at(c, uid)
        due = _plus_retention(last) if last else r[1]
        if due <= _iso(now):
            out.append({"user_id": uid, "last_transaction_at": last, "due": due})
    return out


def run_purge(c: sqlite3.Connection, *, dry_run: bool = True, now: Optional[datetime] = None,
              trigger: str = "admin", actor_id: Optional[int] = None) -> dict:
    """Purge closed accounts past retention. dry_run=True only reports."""
    now = now or _now()
    own = not c.in_transaction
    if own:
        c.execute("BEGIN IMMEDIATE")
    try:
        result = _run_purge(c, dry_run=dry_run, now=now, trigger=trigger, actor_id=actor_id)
        if own:
            c.execute("COMMIT")
    except BaseException:
        if own and c.in_transaction:
            c.execute("ROLLBACK")
        raise
    return result


def _purge_plan(c: sqlite3.Connection, uid: int, eligible: set[int]) -> dict[str, list[int]]:
    """rowids to delete per table for one student.

    Seed: rows that name the student in a user column, provided every other
    person the row names is also purge-eligible (an enrolment names the parent
    and the teen). Then follow foreign keys: rows that reference a row being
    deleted (contract signatures -> enrolment, revisions -> log entry) go too.
    """
    tables = {t: cols for t, cols in record_tables(c).items()
              if t not in NEVER_PURGE and t not in EPHEMERAL_TABLES}
    plan: dict[str, set[int]] = {}
    elig = sorted(eligible | {uid})
    ph = ",".join("?" * len(elig))
    for t, cols in tables.items():
        conds, args = [], []
        for col in cols:
            cond = f'"{col}" = ?'
            args.append(uid)
            for o in cols:
                if o != col:
                    cond += f' AND ("{o}" IS NULL OR "{o}" IN ({ph}))'
                    args += elig
            conds.append(f"({cond})")
        ids = {r[0] for r in c.execute(f'SELECT rowid FROM "{t}" WHERE {" OR ".join(conds)}', args)}
        if ids:
            plan[t] = ids
    children = _fk_children(c)
    changed = True
    while changed:
        changed = False
        for parent in list(plan):
            for child, ccol, pcol in children.get(parent, []):
                if child in NEVER_PURGE or child == "users":
                    continue
                pk = f'"{pcol}"' if pcol else "rowid"
                pids = sorted(plan[parent])
                keys = [r[0] for r in c.execute(
                    f'SELECT {pk} FROM "{parent}" WHERE rowid IN ({",".join("?" * len(pids))})', pids)]
                if not keys:
                    continue
                kids = {r[0] for r in c.execute(
                    f'SELECT rowid FROM "{child}" WHERE "{ccol}" IN ({",".join("?" * len(keys))})', keys)}
                new = kids - plan.get(child, set())
                if new:
                    plan.setdefault(child, set()).update(new)
                    changed = True
    return {t: sorted(v) for t, v in plan.items()}


def _delete_order(c: sqlite3.Connection, tables: Iterable[str]) -> list[str]:
    """Children before parents (FK graph), so constraints and guards hold."""
    tables = list(tables)
    children = _fk_children(c)
    order: list[str] = []
    seen: set[str] = set()

    def visit(t: str, stack: set[str]) -> None:
        if t in seen or t in stack:
            return
        stack.add(t)
        for child, _, _ in children.get(t, []):
            if child in tables:
                visit(child, stack)
        stack.discard(t)
        seen.add(t)
        order.append(t)
    for t in sorted(tables):
        visit(t, set())
    return order


def _run_purge(c: sqlite3.Connection, *, dry_run: bool, now: datetime, trigger: str,
               actor_id: Optional[int]) -> dict:
    from backend.compliance.audit import log_event

    cands = purge_candidates(c, now)
    # People already purged count as eligible: a shared row (an enrolment
    # names parent and teen) goes once the second of them is due.
    eligible = {x["user_id"] for x in cands} | {
        r[0] for r in c.execute("SELECT user_id FROM account_closures WHERE purged_at IS NOT NULL")}
    report: list[dict] = []
    for cand in cands:
        uid = cand["user_id"]
        plan = _purge_plan(c, uid, eligible)
        counts = {t: len(ids) for t, ids in plan.items()}
        report.append({**cand, "rows": counts})
        if dry_run:
            continue
        for t in _delete_order(c, plan):
            ids = plan[t]
            for i in range(0, len(ids), 500):
                chunk = ids[i:i + 500]
                c.execute(f'DELETE FROM "{t}" WHERE rowid IN ({",".join("?" * len(chunk))})', chunk)
        if "certificate_numbers" in set(_tables(c)):
            c.execute("UPDATE certificate_numbers SET teen_user_id = NULL WHERE teen_user_id = ?", (uid,))
        c.execute("UPDATE account_closures SET purged_at = ?, sealed_identity_json = NULL "
                  "WHERE user_id = ?", (_iso(now), uid))
        c.execute("UPDATE users SET name = NULL, date_of_birth = NULL, purged_at = ? "
                  "WHERE id = ?", (_iso(now), uid))
        log_event(c, uid, "retention_purged", None,
                  {"rows": counts, "actor": actor_id, "trigger": trigger})
    result = {"dry_run": dry_run, "ran_at": _iso(now),
              ("would_purge" if dry_run else "purged"): report, "count": len(report)}
    c.execute("INSERT INTO retention_runs (ran_at, trigger, dry_run, result_json) VALUES (?,?,?,?)",
              (_iso(now), trigger, 1 if dry_run else 0, json.dumps(result, default=str)))
    return result


def status(c: sqlite3.Connection) -> dict:
    closures = c.execute(
        "SELECT COUNT(*), SUM(purged_at IS NOT NULL) FROM account_closures").fetchone()
    last = c.execute("SELECT ran_at, trigger, dry_run FROM retention_runs ORDER BY id DESC LIMIT 1").fetchone()
    return {
        "retention_days": RETENTION_DAYS,
        "closed_accounts": closures[0] or 0,
        "purged_accounts": closures[1] or 0,
        "due_now": len(purge_candidates(c)),
        "purge_enabled": purge_enabled(),
        "last_run": dict(zip(("ran_at", "trigger", "dry_run"), last)) if last else None,
    }


def purge_enabled() -> bool:
    """Real deletes from the scheduled job need an explicit opt-in."""
    return os.environ.get("GOODLANE_RETENTION_PURGE", "").strip() == "1"


# ---------------------------------------------------------------- scheduling

_job_started = False


def start_daily_job(db_factory: Callable[[], sqlite3.Connection],
                    interval_sec: int = 24 * 3600) -> None:
    """Background thread: run once at startup, then daily. Dry-run unless
    GOODLANE_RETENTION_PURGE=1. Safe to call more than once."""
    global _job_started
    if _job_started:
        return
    _job_started = True

    def loop() -> None:
        trig = "startup"
        while True:
            try:
                with db_factory() as c:
                    run_purge(c, dry_run=not purge_enabled(), trigger=trig)
            except Exception:  # never take the server down; next run retries
                pass
            trig = "daily"
            threading.Event().wait(interval_sec)

    threading.Thread(target=loop, name="retention-purge", daemon=True).start()


def install(app, db_factory) -> None:
    """Register the startup hook (FastAPI startup event)."""
    @app.on_event("startup")
    def _start_retention() -> None:  # pragma: no cover - exercised by uvicorn
        start_daily_job(db_factory)


# ---------------------------------------------------------------- routes

class PurgeIn(BaseModel):
    dry_run: bool = True
    confirm: Optional[str] = Field(default=None, max_length=20)  # "PURGE" for a real run


def build_router(require_admin, db_factory) -> APIRouter:
    """Fresh router per app instance (tests re-import main with a new DB)."""
    admin_router = APIRouter(prefix="/api/admin/retention")

    @admin_router.get("/status")
    def get_status(admin=Depends(require_admin)):
        with db_factory() as c:
            return status(c)

    @admin_router.post("/purge")
    def post_purge(payload: PurgeIn, admin=Depends(require_admin)):
        if not payload.dry_run and (payload.confirm or "").strip().upper() != "PURGE":
            raise HTTPException(422, detail={"error": "confirm_required",
                                             "hint": 'Send confirm="PURGE" with dry_run=false.'})
        with db_factory() as c:
            return run_purge(c, dry_run=payload.dry_run, trigger="admin", actor_id=admin["id"])

    return admin_router
