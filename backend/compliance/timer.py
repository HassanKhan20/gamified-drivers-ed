"""Subsystem 3 + 8 - anti-skip active-time accumulator and tamper-event logger.

The chapter_seconds table is the source of truth for "did this student spend the
required minutes on this chapter." Client posts /tick every ~30s with seconds of
active time; server caps per-tick delta at PER_TICK_CAP_SECONDS defensively.

On top of the wall-clock cap, a tick is only credited when the student is
actually participating (EC §1001.2043(a)(3); audit P1 #9, #11, #12):

* no seconds accrue while an identity challenge is pending;
* the client's pause signals (tab hidden, idle, blur) pause crediting on the
  server too, so a client that keeps ticking anyway gets nothing for it;
* tamper signals (multi-tab, devtools, paste, input bursts) are flagged and a
  tick that carries one is not credited;
* at most DAILY_MAX_INSTRUCTION_MINUTES per Texas local day (16 TAC §84.50(d));
* after 60 continuous minutes a 5-minute break is required; break time is not
  credited (16 TAC §84.500(b)(1)(B)).

Tab-visibility, focus, paste, multi-tab events post to /event and land in
audit_events.
"""
from __future__ import annotations

import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.compliance.audit import log_event
from backend.compliance import config as _cfg

router = APIRouter(prefix="/api/compliance/timer")

PER_TICK_CAP_SECONDS = 120  # defensive ceiling - accidental long tick gets capped
# Wall-clock enforcement. The client's claimed seconds are never trusted on
# their own: a tick is credited at most the real time that has elapsed since
# this user's previous tick (any chapter, any tab), plus a small network slack.
# Summed over a session, credited time therefore cannot exceed wall-clock time,
# no matter how many tabs, chapters or scripted requests are involved.
TICK_SLACK_SECONDS = 3
# No anchor yet (first tick of a session) or the anchor is stale: credit at
# most one client post interval (30s) + slack.
FIRST_TICK_CAP_SECONDS = 33
ANCHOR_STALE_SECONDS = 600
RETENTION_DAYS = 3 * 365 + 1


def _now() -> float:
    """Server clock. Indirected so tests can drive time deterministically."""
    import time
    return time.time()

ALLOWED_EVENT_TYPES = {
    "tab_visibility_change",
    "tab_multi_detected",
    "devtools_open_suspected",
    "paste_into_quiz",
    "rapid_input_burst",
    "time_pause",
    "time_resume",
    "outside_hours_session_started",
}
# Signals that mean "this time may not be the student's own participation".
# Reported as /event types or inside a tick's `signals` list.
TAMPER_SIGNALS = {
    "tab_multi_detected",
    "devtools_open_suspected",
    "paste_into_quiz",
    "rapid_input_burst",
}


def init_timer_schema(db: sqlite3.Connection) -> None:
    """chapter_seconds: precise per-user/per-chapter active-time counter.

    The existing chapter_minutes table is kept for backward-compat UI display
    (int minutes) but is no longer the compliance source of truth.
    """
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS chapter_seconds (
            user_id INTEGER NOT NULL,
            chapter_id TEXT NOT NULL,
            seconds INTEGER DEFAULT 0,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, chapter_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_chapter_seconds_user ON chapter_seconds(user_id);
        CREATE TABLE IF NOT EXISTS timer_anchor (
            user_id INTEGER PRIMARY KEY,
            last_tick_at REAL NOT NULL,
            lesson_id TEXT
        );
        -- Daily attendance (16 TAC §84.81(c)): credited seconds per Texas local day.
        CREATE TABLE IF NOT EXISTS daily_instruction (
            user_id INTEGER NOT NULL,
            day TEXT NOT NULL,
            seconds INTEGER NOT NULL DEFAULT 0,
            first_credit_at TEXT,
            last_credit_at TEXT,
            retain_until TEXT NOT NULL,
            PRIMARY KEY (user_id, day)
        );
        -- Live participation state: continuous-instruction run, required break,
        -- server-side pause and tamper-flag count. Operational, not a record.
        CREATE TABLE IF NOT EXISTS instruction_session (
            user_id INTEGER PRIMARY KEY,
            continuous_seconds INTEGER NOT NULL DEFAULT 0,
            last_activity_at REAL,
            break_due_at REAL,
            paused_at REAL,
            pause_reason TEXT,
            flag_count INTEGER NOT NULL DEFAULT 0
        );
        """
    )


def chapter_seconds_for(db: sqlite3.Connection, user_id: int, chapter_id: str) -> int:
    row = db.execute(
        "SELECT seconds FROM chapter_seconds WHERE user_id = ? AND chapter_id = ?",
        (user_id, chapter_id),
    ).fetchone()
    return int(row["seconds"]) if row else 0


def credit_seconds(db: sqlite3.Connection, user_id: int, chapter_id: str, seconds: int) -> int:
    """Credit `seconds` to (user, chapter). Returns the new running total."""
    db.execute(
        "INSERT INTO chapter_seconds (user_id, chapter_id, seconds) VALUES (?, ?, ?) "
        "ON CONFLICT(user_id, chapter_id) DO UPDATE SET "
        "  seconds = seconds + excluded.seconds, "
        "  updated_at = CURRENT_TIMESTAMP",
        (user_id, chapter_id, seconds),
    )
    return chapter_seconds_for(db, user_id, chapter_id)


class TickIn(BaseModel):
    lesson_id: str = Field(min_length=1, max_length=40, pattern=r"^[A-Za-z0-9_.\-:]+$")
    seconds: int = Field(ge=0, le=PER_TICK_CAP_SECONDS)
    signals: list[str] = Field(default_factory=list, max_length=32)


class TimerEventIn(BaseModel):
    event_type: str = Field(min_length=1, max_length=40)
    lesson_id: Optional[str] = Field(default=None, max_length=40, pattern=r"^[A-Za-z0-9_.\-:]+$")
    payload: Optional[dict[str, Any]] = None


def _load_curriculum_minutes() -> dict[str, int]:
    """Lazy-load floor manifest. Returns {} if file missing (e.g. tests)."""
    import json
    from pathlib import Path
    path = Path(__file__).resolve().parent / "curriculum_minutes.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def chapter_order() -> list[str]:
    """Chapter ids in COURSE order: the order of frontend/scripts/curriculum.js
    (the course map), not numeric order — 2.5 comes before the 2.4 checkpoint.
    scripts/sync_curriculum_minutes.py writes curriculum_minutes.json in
    curriculum order and json.loads keeps it; test_chapter_order.py checks
    this against curriculum.js."""
    return list(_load_curriculum_minutes().keys())


def previous_chapter(chapter_id: str) -> Optional[str]:
    order = chapter_order()
    try:
        i = order.index(chapter_id)
    except ValueError:
        return None
    return order[i - 1] if i > 0 else None


def unlock_state(db: sqlite3.Connection, user_id: int, chapter_id: str) -> dict:
    """{unlocked, reason, module} for a chapter.

    Reasons: ``course_failed`` (3 failed attempts of a test — nothing opens),
    ``assessment_in_progress`` (a graded attempt is open), ``previous_chapter``
    (chapters open in order), ``module_assessment`` (the first chapter of
    module N+1 needs module N's assessment passed; ``module`` = N),
    ``course_deadline_passed`` (the contract end date, plus any extension, is past).
    """
    from backend.compliance import assessments
    try:
        from backend.billing import course_deadline_passed
        if course_deadline_passed(db, user_id):
            return {"unlocked": False, "reason": "course_deadline_passed", "module": None}
    except ImportError:
        pass
    lock = assessments.content_lock_reason(db, user_id)
    if lock:
        return {"unlocked": False, "reason": lock, "module": None}
    prev = previous_chapter(chapter_id)
    if prev is None:
        return {"unlocked": True, "reason": None, "module": None}
    done = db.execute(
        "SELECT 1 FROM completed_lessons WHERE user_id = ? AND lesson_id = ?",
        (user_id, prev),
    ).fetchone() is not None
    if not done:
        return {"unlocked": False, "reason": "previous_chapter", "module": None}
    prev_mod, this_mod = prev.split(".", 1)[0], chapter_id.split(".", 1)[0]
    if prev_mod != this_mod and prev_mod.isdigit():
        if not assessments.module_assessment_passed(db, user_id, int(prev_mod)):
            return {"unlocked": False, "reason": "module_assessment", "module": int(prev_mod)}
    return {"unlocked": True, "reason": None, "module": None}


def is_unlocked(db: sqlite3.Connection, user_id: int, chapter_id: str) -> bool:
    """A chapter is open once the chapter before it is complete (the first is
    always open), the previous module's assessment is passed when crossing a
    module boundary, and the course has not been failed."""
    return unlock_state(db, user_id, chapter_id)["unlocked"]


def wall_clock_credit(db: sqlite3.Connection, user_id: int, lesson_id: str, requested: int,
                      now: Optional[float] = None) -> int:
    """Return how many of `requested` seconds may be credited, and advance the anchor."""
    if now is None:
        now = _now()
    row = db.execute("SELECT last_tick_at FROM timer_anchor WHERE user_id = ?", (user_id,)).fetchone()
    if row is None or now - row["last_tick_at"] > ANCHOR_STALE_SECONDS:
        allowed = FIRST_TICK_CAP_SECONDS
    else:
        allowed = max(0, int(now - row["last_tick_at"]) + TICK_SLACK_SECONDS)
    db.execute(
        "INSERT INTO timer_anchor (user_id, last_tick_at, lesson_id) VALUES (?, ?, ?) "
        "ON CONFLICT(user_id) DO UPDATE SET last_tick_at = excluded.last_tick_at, lesson_id = excluded.lesson_id",
        (user_id, now, lesson_id),
    )
    return max(0, min(requested, PER_TICK_CAP_SECONDS, allowed))


# ---------------------------------------------------------------------------
# Daily cap + breaks + participation state
# ---------------------------------------------------------------------------

def _central_offset(utc: datetime) -> timedelta:
    """America/Chicago UTC offset without tzdata (US rules since 2007)."""
    def nth_sunday(year: int, month: int, n: int) -> datetime:
        d = datetime(year, month, 1)
        d += timedelta(days=(6 - d.weekday()) % 7)
        return d + timedelta(weeks=n - 1)
    y = utc.year
    dst_start = nth_sunday(y, 3, 2) + timedelta(hours=8)    # 2:00 CST = 08:00 UTC
    dst_end = nth_sunday(y, 11, 1) + timedelta(hours=7)     # 2:00 CDT = 07:00 UTC
    return timedelta(hours=-5) if dst_start <= utc < dst_end else timedelta(hours=-6)


def local_day(epoch: float) -> str:
    """Texas local calendar day (YYYY-MM-DD) for a server timestamp."""
    utc = datetime.fromtimestamp(epoch, tz=timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return utc.astimezone(ZoneInfo(_cfg.INSTRUCTION_TIMEZONE)).date().isoformat()
    except Exception:  # no tzdata on this host
        naive = utc.replace(tzinfo=None)
        return (naive + _central_offset(naive)).date().isoformat()


def daily_cap_seconds() -> int:
    return int(_cfg.DAILY_MAX_INSTRUCTION_MINUTES) * 60


def daily_seconds(db: sqlite3.Connection, user_id: int, day: str) -> int:
    row = db.execute("SELECT seconds FROM daily_instruction WHERE user_id = ? AND day = ?",
                     (user_id, day)).fetchone()
    return int(row["seconds"]) if row else 0


def _session(db: sqlite3.Connection, user_id: int) -> sqlite3.Row:
    db.execute("INSERT OR IGNORE INTO instruction_session (user_id) VALUES (?)", (user_id,))
    return db.execute("SELECT * FROM instruction_session WHERE user_id = ?", (user_id,)).fetchone()


def _cap_for(course: str) -> Optional[int]:
    """Daily cap in seconds for a course profile; None = no cap (adult, §84.503)."""
    if course == "adult":
        mins = _cfg.profile("adult")["daily_max_instruction_minutes"]
        return None if mins is None else int(mins) * 60
    return daily_cap_seconds()


def daily_status(db: sqlite3.Connection, user_id: int, now: float, course: str = "teen") -> dict:
    day = local_day(now)
    used = daily_seconds(db, user_id, day)
    cap = _cap_for(course)
    if cap is None:
        return {"day": day, "used_seconds": used, "cap_seconds": None,
                "remaining_seconds": None, "cap_reached": False}
    return {"day": day, "used_seconds": used, "cap_seconds": cap,
            "remaining_seconds": max(0, cap - used), "cap_reached": used >= cap}


def break_status(db: sqlite3.Connection, user_id: int, now: float) -> dict:
    row = db.execute("SELECT break_due_at FROM instruction_session WHERE user_id = ?",
                     (user_id,)).fetchone()
    due = row["break_due_at"] if row else None
    brk = _cfg.BREAK_MINUTES * 60
    if due is None or now - due >= brk:
        return {"break_required": False, "break_remaining_seconds": 0}
    return {"break_required": True, "break_remaining_seconds": int(brk - (now - due))}


def apply_participation_rules(db: sqlite3.Connection, user_id: int, credited: int, now: float,
                              prev_tick_at: Optional[float], signals: list[str],
                              course: str = "teen") -> dict:
    """Reduce a wall-clock-allowed credit by the participation rules. Returns
    {credited, notes...}. Updates the session + daily rows.

    ``course`` picks the compliance profile (config.COURSE_PROFILES): the adult
    course (16 TAC §84.503) has no daily cap; attendance is still recorded."""
    from backend.compliance.identity import has_pending_challenge
    s = _session(db, user_id)
    out: dict[str, Any] = {"identity_pending": False, "paused": False, "flagged": [],
                           "break_required": False, "break_remaining_seconds": 0,
                           "daily_cap_reached": False}
    brk = _cfg.BREAK_MINUTES * 60
    run_max = _cfg.CONTINUOUS_INSTRUCTION_MAX_MINUTES * 60

    # A stale session (no tick for a while) starts fresh: clears a pause whose
    # resume signal was lost, and counts as a break taken.
    stale = prev_tick_at is None or now - prev_tick_at > ANCHOR_STALE_SECONDS
    paused_at = None if stale else s["paused_at"]
    continuous = int(s["continuous_seconds"] or 0)
    break_due = s["break_due_at"]
    if s["last_activity_at"] is None or now - s["last_activity_at"] >= brk:
        continuous, break_due = 0, None          # a ≥ 5-minute gap is a break
    if break_due is not None and now - break_due >= brk:
        continuous, break_due = 0, None          # required break served

    # 1. Identity challenge pending: nothing accrues until it's answered.
    if has_pending_challenge(db, user_id):
        credited = 0
        out["identity_pending"] = True
    # 2. Server-side pause (tab hidden / idle / blur): only the seconds before
    #    the pause signal can be credited.
    if paused_at is not None:
        out["paused"] = True
        if prev_tick_at is not None and paused_at >= prev_tick_at:
            credited = min(credited, int(paused_at - prev_tick_at) + TICK_SLACK_SECONDS)
        else:
            credited = 0
    # 3. Tamper signal riding on the tick itself.
    flagged = sorted(set(signals) & TAMPER_SIGNALS)
    if flagged:
        credited = 0
        out["flagged"] = flagged
    # 4. Daily cap (Texas local day). None = no cap for this course.
    cap = _cap_for(course)
    day = local_day(now)
    if cap is not None:
        room_today = max(0, cap - daily_seconds(db, user_id, day))
        credited = min(credited, room_today)
    # 5. Continuous-instruction run → required break.
    if break_due is not None:
        credited = 0
        out["break_required"] = True
        out["break_remaining_seconds"] = int(brk - (now - break_due))
    else:
        room_run = max(0, run_max - continuous)
        if credited >= room_run:
            credited = room_run
            break_due = now
            out["break_required"] = True
            out["break_remaining_seconds"] = brk
        continuous += credited

    db.execute(
        "UPDATE instruction_session SET continuous_seconds = ?, last_activity_at = ?, break_due_at = ?, "
        "paused_at = ?, pause_reason = CASE WHEN ? IS NULL THEN NULL ELSE pause_reason END, "
        "flag_count = flag_count + ? WHERE user_id = ?",
        (continuous, now, break_due, paused_at, paused_at, len(flagged), user_id),
    )
    if credited > 0:
        stamp = datetime.fromtimestamp(now, tz=timezone.utc).replace(tzinfo=None)
        db.execute(
            "INSERT INTO daily_instruction (user_id, day, seconds, first_credit_at, last_credit_at, retain_until) "
            "VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, day) DO UPDATE SET "
            "seconds = seconds + excluded.seconds, last_credit_at = excluded.last_credit_at",
            (user_id, day, credited, stamp.isoformat(), stamp.isoformat(),
             (stamp + timedelta(days=RETENTION_DAYS)).isoformat()),
        )
    used = daily_seconds(db, user_id, day)
    out["daily_cap_reached"] = cap is not None and used >= cap
    out["daily"] = {"day": day, "used_seconds": used, "cap_seconds": cap,
                    "remaining_seconds": max(0, cap - used) if cap is not None else None}
    out["credited"] = credited
    return out


def _course_hooks(course: str):
    """(floors, unlock_state) for a course. Adult chapters (A3.2) take their
    floors and unlock order from backend/adult.py (adult_minutes.json)."""
    if course == "adult":
        from backend import adult
        return adult.chapter_floors(), adult.unlock_state
    return _load_curriculum_minutes(), unlock_state


def bind_routes(require_user, db_factory, require_student=None, require_adult=None):
    """``require_student`` / ``require_adult``: track checks (main._require_track
    deps, called with the signed-in user) for teen and adult chapter ids."""

    def _check_access(user, lesson_id: str):
        check = require_adult if _cfg.course_for_lesson(lesson_id) == "adult" else require_student
        return check(user) if check is not None else user

    @router.post("/tick")
    def tick(payload: TickIn, user=Depends(require_user)):
        user = _check_access(user, payload.lesson_id)
        course = _cfg.course_for_lesson(payload.lesson_id)
        floors, course_unlock_state = _course_hooks(course)
        if (floors or course == "adult") and payload.lesson_id not in floors:
            raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")  # serialize anchor read-modify-write across tabs
            try:
                if floors:
                    st = course_unlock_state(c, user["id"], payload.lesson_id)
                    if not st["unlocked"]:
                        c.execute("COMMIT")  # keep any expired-attempt grading
                        raise HTTPException(status_code=409, detail={
                            "error": "chapter_locked", "reason": st["reason"], "module": st["module"]})
                now = _now()
                anchor = c.execute("SELECT last_tick_at FROM timer_anchor WHERE user_id = ?",
                                   (user["id"],)).fetchone()
                prev_tick_at = anchor["last_tick_at"] if anchor else None
                allowed = wall_clock_credit(c, user["id"], payload.lesson_id, payload.seconds, now)
                rules = apply_participation_rules(c, user["id"], allowed, now, prev_tick_at,
                                                  payload.signals, course=course)
                credited = rules["credited"]
                total = credit_seconds(c, user["id"], payload.lesson_id, credited)
                if course == "adult":
                    # §84.503(c)(1) cadence: the server issues the next identity
                    # question when one is due; crediting stops until answered.
                    from backend.compliance.identity import issue_adult_challenge_if_due
                    if issue_adult_challenge_if_due(c, user["id"], payload.lesson_id):
                        rules["identity_pending"] = True
                log_event(c, user["id"], "time_tick", payload.lesson_id, {
                    "seconds_requested": payload.seconds,
                    "seconds_credited": credited,
                    "signals": payload.signals,
                    "identity_pending": rules["identity_pending"],
                    "paused": rules["paused"],
                    "break_required": rules["break_required"],
                    "daily_cap_reached": rules["daily_cap_reached"],
                })
                if rules["flagged"]:
                    log_event(c, user["id"], "participation_flag", payload.lesson_id,
                              {"signals": rules["flagged"], "source": "tick"})
                c.execute("COMMIT")
            except HTTPException:
                raise
            except BaseException:
                if c.in_transaction:
                    c.execute("ROLLBACK")
                raise
        return {
            "ok": True,
            "credited_seconds": credited,
            "total_seconds": total,
            "identity_pending": rules["identity_pending"],
            "paused": rules["paused"],
            "flagged": rules["flagged"],
            "break_required": rules["break_required"],
            "break_remaining_seconds": rules["break_remaining_seconds"],
            "daily_cap_reached": rules["daily_cap_reached"],
            "daily": rules["daily"],
        }

    @router.get("/status")
    def status(lesson_id: str, user=Depends(require_user)):
        """Return the time-floor status for a lesson so the UI can render a
        countdown and gate the "next" button until the minimum is met.
        """
        course = _cfg.course_for_lesson(lesson_id)
        floors, course_unlock_state = _course_hooks(course)
        floor_min = floors.get(lesson_id)
        now = _now()
        with db_factory() as c:
            total = chapter_seconds_for(c, user["id"], lesson_id)
            st = ({"unlocked": True, "reason": None, "module": None} if floor_min is None
                  else course_unlock_state(c, user["id"], lesson_id))
            daily = daily_status(c, user["id"], now, course)
            brk = break_status(c, user["id"], now)
        if floor_min is None:
            # No floor for this lesson_id - UI should not gate.
            return {
                "lesson_id": lesson_id,
                "required_seconds": 0,
                "accumulated_seconds": total,
                "remaining_seconds": 0,
                "met": True,
                "daily": daily,
                **brk,
            }
        required = floor_min * 60
        return {
            "lesson_id": lesson_id,
            "required_seconds": required,
            "accumulated_seconds": total,
            "remaining_seconds": max(0, required - total),
            "met": total >= required,
            "unlocked": st["unlocked"],
            "locked_reason": st["reason"],
            "locked_module": st["module"],
            "daily": daily,
            **brk,
        }

    @router.post("/event")
    def event(payload: TimerEventIn, user=Depends(require_user)):
        if payload.event_type not in ALLOWED_EVENT_TYPES:
            raise HTTPException(status_code=422, detail=f"Unknown event_type: {payload.event_type}")
        et = payload.event_type
        data = payload.payload or {}
        with db_factory() as c:
            log_event(c, user["id"], et, payload.lesson_id, payload.payload)
            # Act on the signal server-side instead of only logging it.
            pause = (et == "time_pause" or (et == "tab_visibility_change" and data.get("hidden") is True))
            resume = (et == "time_resume" or (et == "tab_visibility_change" and data.get("hidden") is False))
            if pause or resume or et in TAMPER_SIGNALS:
                now = _now()
                _session(c, user["id"])
                if pause:
                    reason = str(data.get("reason") or ("hidden" if et == "tab_visibility_change" else "pause"))[:20]
                    c.execute(
                        "UPDATE instruction_session SET paused_at = COALESCE(paused_at, ?), "
                        "pause_reason = COALESCE(pause_reason, ?) WHERE user_id = ?",
                        (now, reason, user["id"]),
                    )
                elif resume:
                    c.execute("UPDATE instruction_session SET paused_at = NULL, pause_reason = NULL "
                              "WHERE user_id = ?", (user["id"],))
                else:
                    c.execute("UPDATE instruction_session SET flag_count = flag_count + 1 WHERE user_id = ?",
                              (user["id"],))
                    log_event(c, user["id"], "participation_flag", payload.lesson_id,
                              {"signals": [et], "source": "event"})
        return {"ok": True}
