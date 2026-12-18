"""Per-student accessibility accommodations (admin-set).

Today one accommodation exists: ``time_multiplier`` (1.0-2.0). It scales the
graded-assessment time limit (ASSESSMENT_SECONDS_PER_QUESTION x questions) and
the identity-validation response window (IDENTITY_RESPONSE_SECONDS). It never
touches seat-time floors, the daily cap or breaks.

Every change is a new row (append-only history, reason + admin + timestamp,
3-year + 1-day retain_until, no cascade) and an audit event via log_event().
The current value is the latest row.
"""
from __future__ import annotations

import sqlite3
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.compliance.audit import log_event

admin_router = APIRouter(prefix="/api/admin/accommodations")

RETENTION_DAYS = 3 * 365 + 1
MIN_MULTIPLIER = 1.0
MAX_MULTIPLIER = 2.0


def init_accommodations_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS student_accommodations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            time_multiplier REAL NOT NULL,
            reason TEXT NOT NULL,
            set_by INTEGER NOT NULL,
            set_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_accommodations_user ON student_accommodations(user_id, id);
        """
    )


def time_multiplier(c: sqlite3.Connection, user_id: int) -> float:
    """The student's current time multiplier (1.0 when none is set)."""
    try:
        row = c.execute("SELECT time_multiplier FROM student_accommodations WHERE user_id = ? "
                        "ORDER BY id DESC LIMIT 1", (user_id,)).fetchone()
    except sqlite3.OperationalError:
        return 1.0
    if not row:
        return 1.0
    return min(MAX_MULTIPLIER, max(MIN_MULTIPLIER, float(row[0])))


def _history(c: sqlite3.Connection, user_id: int) -> list[dict]:
    return [dict(r) for r in c.execute(
        "SELECT id, time_multiplier, reason, set_by, set_at FROM student_accommodations "
        "WHERE user_id = ? ORDER BY id", (user_id,))]


class AccommodationIn(BaseModel):
    time_multiplier: float = Field(ge=MIN_MULTIPLIER, le=MAX_MULTIPLIER)
    reason: str = Field(min_length=10, max_length=500)


def bind_routes(require_admin, db_factory):

    @admin_router.get("/{user_id}")
    def get_accommodation(user_id: int, admin=Depends(require_admin)):
        with db_factory() as c:
            return {"user_id": user_id, "time_multiplier": time_multiplier(c, user_id),
                    "history": _history(c, user_id)}

    @admin_router.post("/{user_id}")
    def set_accommodation(user_id: int, payload: AccommodationIn, admin=Depends(require_admin)):
        reason = payload.reason.strip()
        if len(reason) < 10:
            raise HTTPException(status_code=422, detail={"error": "reason_required"})
        mult = round(payload.time_multiplier, 2)
        with db_factory() as c:
            if c.execute("SELECT 1 FROM users WHERE id = ?", (user_id,)).fetchone() is None:
                raise HTTPException(status_code=404, detail={"error": "user_not_found"})
            before = time_multiplier(c, user_id)
            now = datetime.utcnow().replace(microsecond=0)
            cur = c.execute(
                "INSERT INTO student_accommodations (user_id, time_multiplier, reason, set_by, set_at, "
                "retain_until) VALUES (?, ?, ?, ?, ?, ?)",
                (user_id, mult, reason, admin["id"], now.isoformat(),
                 (now + timedelta(days=RETENTION_DAYS)).isoformat()))
            log_event(c, user_id, "accommodation_set", None, {
                "accommodation_id": cur.lastrowid, "time_multiplier": mult, "from": before,
                "reason": reason, "admin_user_id": admin["id"]})
            return {"ok": True, "user_id": user_id, "time_multiplier": mult, "history": _history(c, user_id)}
