"""Subsystem 3 + 8 - anti-skip active-time accumulator and tamper-event logger.

The chapter_seconds table is the source of truth for "did this student spend the
required minutes on this chapter." Client posts /tick every ~30s with seconds of
active time; server caps per-tick delta at PER_TICK_CAP_SECONDS defensively.

Tab-visibility, focus, paste, multi-tab events post to /event and land in
audit_events.
"""
from __future__ import annotations

import sqlite3
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.compliance.audit import log_event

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
    """Chapter ids from the floor manifest in course order ("1.1" < "1.2" < "2.1" < "10.1")."""
    def key(cid: str):
        return tuple(int(p) if p.isdigit() else p for p in cid.split("."))
    return sorted(_load_curriculum_minutes().keys(), key=key)


def previous_chapter(chapter_id: str) -> Optional[str]:
    order = chapter_order()
    try:
        i = order.index(chapter_id)
    except ValueError:
        return None
    return order[i - 1] if i > 0 else None


def is_unlocked(db: sqlite3.Connection, user_id: int, chapter_id: str) -> bool:
    """A chapter is open once the chapter before it is complete (the first is always open)."""
    prev = previous_chapter(chapter_id)
    if prev is None:
        return True
    return db.execute(
        "SELECT 1 FROM completed_lessons WHERE user_id = ? AND lesson_id = ?",
        (user_id, prev),
    ).fetchone() is not None


def wall_clock_credit(db: sqlite3.Connection, user_id: int, lesson_id: str, requested: int) -> int:
    """Return how many of `requested` seconds may be credited, and advance the anchor."""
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


def bind_routes(require_user, db_factory, require_student=None):
    require_student = require_student or require_user

    @router.post("/tick")
    def tick(payload: TickIn, user=Depends(require_student)):
        floors = _load_curriculum_minutes()
        if floors and payload.lesson_id not in floors:
            raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")  # serialize anchor read-modify-write across tabs
            if floors and not is_unlocked(c, user["id"], payload.lesson_id):
                c.execute("ROLLBACK")
                raise HTTPException(status_code=409, detail={"error": "chapter_locked"})
            credited = wall_clock_credit(c, user["id"], payload.lesson_id, payload.seconds)
            total = credit_seconds(c, user["id"], payload.lesson_id, credited)
            log_event(c, user["id"], "time_tick", payload.lesson_id, {
                "seconds_requested": payload.seconds,
                "seconds_credited": credited,
                "signals": payload.signals,
            })
            c.execute("COMMIT")
        return {"ok": True, "credited_seconds": credited, "total_seconds": total}

    @router.get("/status")
    def status(lesson_id: str, user=Depends(require_user)):
        """Return the time-floor status for a lesson so the UI can render a
        countdown and gate the "next" button until the minimum is met.
        """
        floor_min = _load_curriculum_minutes().get(lesson_id)
        with db_factory() as c:
            total = chapter_seconds_for(c, user["id"], lesson_id)
            unlocked = floor_min is None or is_unlocked(c, user["id"], lesson_id)
        if floor_min is None:
            # No floor for this lesson_id - UI should not gate.
            return {
                "lesson_id": lesson_id,
                "required_seconds": 0,
                "accumulated_seconds": total,
                "remaining_seconds": 0,
                "met": True,
            }
        required = floor_min * 60
        return {
            "lesson_id": lesson_id,
            "required_seconds": required,
            "accumulated_seconds": total,
            "remaining_seconds": max(0, required - total),
            "met": total >= required,
            "unlocked": unlocked,
        }

    @router.post("/event")
    def event(payload: TimerEventIn, user=Depends(require_user)):
        if payload.event_type not in ALLOWED_EVENT_TYPES:
            raise HTTPException(status_code=422, detail=f"Unknown event_type: {payload.event_type}")
        with db_factory() as c:
            log_event(c, user["id"], payload.event_type, payload.lesson_id, payload.payload)
        return {"ok": True}
