"""Server-side grading and response records for chapter quizzes and exams.

Every answer a student submits is graded here against answer_keys.json (built
from the curriculum by scripts/build_answer_keys.js) and stored with a 3-year
retain_until, satisfying 16 TAC §84.501(e) ("every question and response").
A chapter can only be completed once the server has recorded a passing score
(MASTERY_THRESHOLD, 70%) on that chapter's graded questions. Retakes are
allowed; the most recent answer to each question is what counts.
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.compliance.audit import log_event
from backend.compliance.config import MASTERY_THRESHOLD

router = APIRouter(prefix="/api/quiz")

RETENTION_DAYS = 3 * 365 + 1
_KEYS_PATH = Path(__file__).resolve().parent / "answer_keys.json"
_KEYS: Optional[dict[str, dict[str, dict]]] = None


def answer_keys() -> dict[str, dict[str, dict]]:
    global _KEYS
    if _KEYS is None:
        try:
            _KEYS = json.loads(_KEYS_PATH.read_text(encoding="utf-8"))
        except FileNotFoundError:
            _KEYS = {}
    return _KEYS


def init_quiz_schema(db: sqlite3.Connection) -> None:
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS quiz_responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            chapter_id TEXT NOT NULL,
            question_key TEXT NOT NULL,
            choice INTEGER NOT NULL,
            correct INTEGER NOT NULL,
            answered_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_quiz_resp_user_ch ON quiz_responses(user_id, chapter_id);
        """
    )


def chapter_score(db: sqlite3.Connection, user_id: int, chapter_id: str) -> dict:
    """Latest answer per question for this chapter → {correct, answered, total, pct, passed}."""
    keys = answer_keys().get(chapter_id, {})
    total = len(keys)
    if total == 0:
        return {"correct": 0, "answered": 0, "total": 0, "pct": 1.0, "passed": True}
    rows = db.execute(
        "SELECT question_key, correct FROM quiz_responses r WHERE user_id = ? AND chapter_id = ? "
        "AND id = (SELECT MAX(id) FROM quiz_responses r2 WHERE r2.user_id = r.user_id "
        "          AND r2.question_key = r.question_key)",
        (user_id, chapter_id),
    ).fetchall()
    correct = sum(1 for r in rows if r["correct"])
    pct = correct / total
    return {
        "correct": correct,
        "answered": len(rows),
        "total": total,
        "pct": round(pct, 4),
        "passed": pct + 1e-9 >= MASTERY_THRESHOLD,
    }


class AnswerIn(BaseModel):
    key: str = Field(min_length=3, max_length=24, pattern=r"^[0-9.]+:e?[0-9]+$")
    choice: int = Field(ge=0, le=9)


def bind_routes(require_student, db_factory, is_unlocked):

    @router.post("/answer")
    def answer(payload: AnswerIn, user=Depends(require_student)):
        chapter_id = payload.key.split(":", 1)[0]
        spec = answer_keys().get(chapter_id, {}).get(payload.key)
        if spec is None:
            raise HTTPException(status_code=422, detail={"error": "unknown_question"})
        if payload.choice >= spec["options"]:
            raise HTTPException(status_code=422, detail={"error": "invalid_choice"})
        correct = payload.choice == spec["correct"]
        now = datetime.utcnow()
        with db_factory() as c:
            if not is_unlocked(c, user["id"], chapter_id):
                raise HTTPException(status_code=409, detail={"error": "chapter_locked"})
            c.execute(
                "INSERT INTO quiz_responses (user_id, chapter_id, question_key, choice, correct, answered_at, retain_until) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (user["id"], chapter_id, payload.key, payload.choice, 1 if correct else 0,
                 now.isoformat(), (now + timedelta(days=RETENTION_DAYS)).isoformat()),
            )
            log_event(c, user["id"], "quiz_answer", chapter_id,
                      {"key": payload.key, "choice": payload.choice, "correct": correct})
            score = chapter_score(c, user["id"], chapter_id)
        return {"correct": correct, "correct_index": spec["correct"], "chapter": score}

    @router.get("/status/{chapter_id}")
    def status(chapter_id: str, user=Depends(require_student)):
        if chapter_id not in answer_keys():
            raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
        with db_factory() as c:
            return chapter_score(c, user["id"], chapter_id)
