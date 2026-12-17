"""Server-side grading and response records for chapter knowledge checks.

Chapter quizzes are formative **knowledge checks**: feedback (including the
right answer) is allowed, and they still gate chapter completion at 70 %.
Every answer a student submits is graded here against answer_keys.json (built
from the curriculum by scripts/build_answer_keys.js) and stored with a 3-year
retain_until, satisfying 16 TAC §84.501(e) ("every question and response").
A chapter can only be completed once the server has recorded a passing score
(MASTERY_THRESHOLD, 70%) on that chapter's knowledge-check questions. Retakes
are allowed; the most recent answer to each question is what counts.

The graded tests are the module assessments and the final exam
(backend/compliance/assessments.py). The old client-side checkpoint
``exam[]`` questions ("<chapter>:e<i>" keys) are retired: they are neither
graded nor counted here, even though build_answer_keys.js still emits them.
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


def knowledge_check_keys(chapter_id: str) -> dict[str, dict]:
    """This chapter's knowledge-check answer keys, without retired exam keys."""
    return {k: v for k, v in answer_keys().get(chapter_id, {}).items() if ":e" not in k}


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


def chapter_score(db: sqlite3.Connection, user_id: int, chapter_id: str,
                  after_id: Optional[int] = None) -> dict:
    """Latest answer per question for this chapter → {correct, answered, total, pct, passed}.

    ``after_id``: only count answers recorded after that quiz_responses id
    (used when a failed module assessment requires the chapter to be reviewed:
    the knowledge check must be passed *again*).
    """
    keys = knowledge_check_keys(chapter_id)
    total = len(keys)
    if total == 0:
        return {"correct": 0, "answered": 0, "total": 0, "pct": 1.0, "passed": True}
    floor_id = int(after_id or 0)
    rows = db.execute(
        "SELECT question_key, correct FROM quiz_responses r WHERE user_id = ? AND chapter_id = ? "
        "AND id > ? AND id = (SELECT MAX(id) FROM quiz_responses r2 WHERE r2.user_id = r.user_id "
        "          AND r2.question_key = r.question_key AND r2.id > ?)",
        (user_id, chapter_id, floor_id, floor_id),
    ).fetchall()
    rows = [r for r in rows if r["question_key"] in keys]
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
        spec = knowledge_check_keys(chapter_id).get(payload.key)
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
            # A failed module assessment may have marked this chapter "review
            # required"; passing its knowledge check again clears that.
            from backend.compliance.assessments import clear_reviews_if_passed
            review_cleared = clear_reviews_if_passed(c, user["id"], chapter_id)
        # Knowledge checks are formative: showing the right answer is allowed.
        return {"correct": correct, "correct_index": spec["correct"], "chapter": score,
                "review_cleared": review_cleared}

    @router.get("/status/{chapter_id}")
    def status(chapter_id: str, user=Depends(require_student)):
        if chapter_id not in answer_keys():
            raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
        with db_factory() as c:
            return chapter_score(c, user["id"], chapter_id)
