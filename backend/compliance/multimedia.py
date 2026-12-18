"""Subsystem 2 - multimedia comprehension gates per 16 TAC SS 84.501.

Any clip > 180 seconds requires a comprehension question on completion.
Wrong answer -> student must replay the clip. Second wrong answer -> lockout.

Authoring flow: register a clip via the _debug/seed_clip endpoint (or directly
in DB) with at least 4 questions. Currently zero clips are registered; the
engine is in place for when long-form content is authored.
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, conlist

from backend.compliance.audit import log_event

router = APIRouter(prefix="/api/compliance")
debug_router = APIRouter(prefix="/api/compliance/_debug")

RETENTION_DAYS = 3 * 365 + 1          # 16 TAC §84.81: 3 years + 1 day (shared rule)


def init_multimedia_schema(db: sqlite3.Connection) -> None:
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS multimedia_clips (
            id TEXT PRIMARY KEY,
            duration_sec INTEGER NOT NULL,
            lesson_id TEXT NOT NULL,
            title TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS clip_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clip_id TEXT NOT NULL,
            prompt TEXT NOT NULL,
            options_json TEXT NOT NULL,
            correct_index INTEGER NOT NULL,
            FOREIGN KEY (clip_id) REFERENCES multimedia_clips(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_clip_q ON clip_questions(clip_id);
        CREATE TABLE IF NOT EXISTS clip_views (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            clip_id TEXT NOT NULL,
            started_at TEXT DEFAULT CURRENT_TIMESTAMP,
            finished_at TEXT,
            question_id INTEGER,
            answered_correctly INTEGER,
            retain_until TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_clip_views_user ON clip_views(user_id);

        -- Required chapter videos (curriculum.js media[] with required: true;
        -- manifest backend/compliance/required_media.json). One row per
        -- (student, chapter, video). Student record: retain_until, no cascade.
        CREATE TABLE IF NOT EXISTS media_views (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            lesson_id TEXT NOT NULL,
            media_id TEXT NOT NULL,
            duration_sec INTEGER NOT NULL,
            started_at REAL NOT NULL,
            chapter_seconds_at_start INTEGER NOT NULL DEFAULT 0,
            last_report_at REAL,
            last_position REAL NOT NULL DEFAULT 0,
            max_position REAL NOT NULL DEFAULT 0,
            watched_seconds INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT,
            method TEXT,
            retain_until TEXT NOT NULL,
            UNIQUE (user_id, lesson_id, media_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
        """
    )


# ---------------------------------------------------------------------------
# Required chapter videos
# ---------------------------------------------------------------------------
MEDIA_RETENTION_DAYS = 3 * 365 + 1
# Player path: the YouTube player reported playing for at least this share of
# the video (server-capped by wall-clock time between reports).
PLAYER_WATCHED_SHARE = 0.9
MAX_PROGRESS_STEP_SECONDS = 60


def required_media() -> dict[str, list[dict]]:
    """{chapter_id: [{id, duration_sec, title}]} from required_media.json
    (written by scripts/build_answer_keys.js from curriculum.js)."""
    from pathlib import Path
    path = Path(__file__).resolve().parent / "required_media.json"
    try:
        out = json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        out = {}
    # Adult course chapters (A7.3 …): adult_required_media.json, written by
    # scripts/sync_adult_minutes.py. Ids never collide with teen chapter ids.
    from backend import adult
    return {**out, **adult.required_media()}


def _now() -> float:
    from backend.compliance import timer as _timer   # tests drive this clock
    return _timer._now()


def _media_spec(lesson_id: str, media_id: str) -> dict:
    for m in required_media().get(lesson_id, []):
        if m["id"] == media_id:
            return m
    raise HTTPException(404, detail={"error": "unknown_required_media"})


def _view(c: sqlite3.Connection, user_id: int, lesson_id: str, media_id: str):
    return c.execute("SELECT * FROM media_views WHERE user_id = ? AND lesson_id = ? AND media_id = ?",
                     (user_id, lesson_id, media_id)).fetchone()


def _view_status(c: sqlite3.Connection, user_id: int, lesson_id: str, m: dict, now: float) -> dict:
    from backend.compliance.timer import chapter_seconds_for
    v = _view(c, user_id, lesson_id, m["id"])
    dur = int(m["duration_sec"])
    if v is None:
        return {"media_id": m["id"], "duration_sec": dur, "started": False, "completed": False,
                "watched_seconds": 0, "active_seconds_since_start": 0, "remaining_seconds": dur}
    active = max(0, chapter_seconds_for(c, user_id, lesson_id) - int(v["chapter_seconds_at_start"]))
    elapsed = max(0.0, now - float(v["started_at"]))
    remaining = max(0, int(dur - min(active, elapsed)))
    return {"media_id": m["id"], "duration_sec": dur, "started": True,
            "completed": v["completed_at"] is not None, "method": v["method"],
            "watched_seconds": int(v["watched_seconds"]), "active_seconds_since_start": active,
            "remaining_seconds": remaining,
            "player_watched": v["watched_seconds"] >= dur * PLAYER_WATCHED_SHARE}


def missing_required_media(c: sqlite3.Connection, user_id: int, lesson_id: str) -> list[str]:
    """Required video ids of this chapter the student hasn't been credited with."""
    out = []
    for m in required_media().get(lesson_id, []):
        v = _view(c, user_id, lesson_id, m["id"])
        if v is None or v["completed_at"] is None:
            out.append(m["id"])
    return out


class MediaIn(BaseModel):
    lesson_id: str = Field(min_length=1, max_length=40, pattern=r"^[A-Za-z0-9_.\-]+$")
    media_id: str = Field(min_length=1, max_length=40, pattern=r"^[A-Za-z0-9_\-]+$")


class MediaProgressIn(MediaIn):
    position_sec: float = Field(ge=0, le=36000)
    playing: bool


class ClipViewIn(BaseModel):
    finished: bool
    question_id: Optional[int] = None
    answer_index: Optional[int] = None


class QuestionSpec(BaseModel):
    prompt: str = Field(min_length=1, max_length=240)
    options: conlist(str, min_length=2, max_length=8)
    correct_index: int = Field(ge=0, le=7)


class SeedClipIn(BaseModel):
    clip_id: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9_\-]+$")
    duration_sec: int = Field(ge=1, le=7200)
    lesson_id: str = Field(min_length=1, max_length=40)
    title: Optional[str] = Field(default=None, max_length=120)
    questions: conlist(QuestionSpec, min_length=4, max_length=12)


def bind_routes(require_user, db_factory):

    @router.get("/media/status")
    def media_status(lesson_id: str, user=Depends(require_user)):
        now = _now()
        with db_factory() as c:
            items = [_view_status(c, user["id"], lesson_id, m, now)
                     for m in required_media().get(lesson_id, [])]
        return {"lesson_id": lesson_id, "media": items}

    @router.post("/media/start")
    def media_start(payload: MediaIn, user=Depends(require_user)):
        """The student opened the chapter with this required video. Starts the
        server-side clock the video must run for (first visit only)."""
        from backend.compliance.timer import chapter_seconds_for
        m = _media_spec(payload.lesson_id, payload.media_id)
        now = _now()
        with db_factory() as c:
            if _view(c, user["id"], payload.lesson_id, m["id"]) is None:
                c.execute(
                    "INSERT INTO media_views (user_id, lesson_id, media_id, duration_sec, started_at, "
                    "chapter_seconds_at_start, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (user["id"], payload.lesson_id, m["id"], int(m["duration_sec"]), now,
                     chapter_seconds_for(c, user["id"], payload.lesson_id),
                     (datetime.utcnow() + timedelta(days=MEDIA_RETENTION_DAYS)).isoformat()))
                log_event(c, user["id"], "required_media_started", payload.lesson_id,
                          {"media_id": m["id"], "duration_sec": int(m["duration_sec"])})
            return _view_status(c, user["id"], payload.lesson_id, m, now)

    @router.post("/media/progress")
    def media_progress(payload: MediaProgressIn, user=Depends(require_user)):
        """YouTube IFrame API reports while playing. Watched time grows by at
        most the real time since the previous report (and the position moved)."""
        m = _media_spec(payload.lesson_id, payload.media_id)
        now = _now()
        with db_factory() as c:
            v = _view(c, user["id"], payload.lesson_id, m["id"])
            if v is None:
                raise HTTPException(409, detail={"error": "media_not_started"})
            add = 0
            if payload.playing and v["last_report_at"] is not None:
                wall = max(0.0, now - float(v["last_report_at"]))
                moved = max(0.0, payload.position_sec - float(v["last_position"]))
                add = int(min(wall, moved + 2, MAX_PROGRESS_STEP_SECONDS))
            c.execute(
                "UPDATE media_views SET watched_seconds = MIN(duration_sec, watched_seconds + ?), "
                "last_report_at = ?, last_position = ?, max_position = MAX(max_position, ?) WHERE id = ?",
                (add, now, payload.position_sec, payload.position_sec, v["id"]))
            return _view_status(c, user["id"], payload.lesson_id, m, now)

    @router.post("/media/confirm")
    def media_confirm(payload: MediaIn, user=Depends(require_user)):
        """Student confirms they watched the whole video. Accepted when the
        player reported >= 90 % watched, or when at least the video's length
        has passed since the chapter opened AND the chapter timer credited at
        least that much active time since then (tab visible, not idle)."""
        m = _media_spec(payload.lesson_id, payload.media_id)
        now = _now()
        with db_factory() as c:
            v = _view(c, user["id"], payload.lesson_id, m["id"])
            if v is None:
                raise HTTPException(409, detail={"error": "media_not_started"})
            st = _view_status(c, user["id"], payload.lesson_id, m, now)
            if st["completed"]:
                return st
            if st["player_watched"]:
                method = "player"
            elif st["remaining_seconds"] <= 0:
                method = "confirmed_elapsed"
            else:
                raise HTTPException(409, detail={"error": "video_not_watched",
                                                 "remaining_seconds": st["remaining_seconds"]})
            c.execute("UPDATE media_views SET completed_at = ?, method = ? WHERE id = ?",
                      (datetime.utcnow().isoformat(), method, v["id"]))
            log_event(c, user["id"], "required_media_watched", payload.lesson_id, {
                "media_id": m["id"], "method": method, "watched_seconds": st["watched_seconds"],
                "active_seconds_since_start": st["active_seconds_since_start"]})
            return _view_status(c, user["id"], payload.lesson_id, m, now)

    @router.get("/clips/{clip_id}")
    def get_clip(clip_id: str, user=Depends(require_user)):
        with db_factory() as c:
            clip = c.execute("SELECT * FROM multimedia_clips WHERE id = ?", (clip_id,)).fetchone()
            if not clip:
                raise HTTPException(404, "Clip not found")
            q = c.execute(
                "SELECT id, prompt, options_json FROM clip_questions WHERE clip_id = ? ORDER BY RANDOM() LIMIT 1",
                (clip_id,),
            ).fetchone()
            if not q:
                raise HTTPException(409, "Clip has no comprehension questions registered")
        return {
            "clip_id": clip["id"],
            "duration_sec": clip["duration_sec"],
            "lesson_id": clip["lesson_id"],
            "title": clip["title"],
            "question": {
                "id": q["id"],
                "prompt": q["prompt"],
                "options": json.loads(q["options_json"]),
            },
        }

    @router.post("/clips/{clip_id}/view")
    def post_view(clip_id: str, payload: ClipViewIn, user=Depends(require_user)):
        if payload.question_id is None or payload.answer_index is None:
            raise HTTPException(422, "question_id and answer_index required")
        with db_factory() as c:
            q = c.execute(
                "SELECT * FROM clip_questions WHERE id = ? AND clip_id = ?",
                (payload.question_id, clip_id),
            ).fetchone()
            if not q:
                raise HTTPException(404, "Question not found for this clip")
            correct = (payload.answer_index == q["correct_index"])

            retain_until = (datetime.utcnow() + timedelta(days=RETENTION_DAYS)).isoformat()
            c.execute(
                "INSERT INTO clip_views (user_id, clip_id, finished_at, question_id, answered_correctly, retain_until) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (user["id"], clip_id, datetime.utcnow().isoformat(), payload.question_id,
                 1 if correct else 0, retain_until),
            )
            log_event(c, user["id"],
                      "clip_question_correct" if correct else "clip_question_wrong",
                      clip_id,
                      {"question_id": payload.question_id, "answer_index": payload.answer_index})

            must_replay = False
            lockout_opened = False
            if not correct:
                # Count prior WRONG views (this row already inserted)
                prior_wrong = c.execute(
                    "SELECT COUNT(*) AS n FROM clip_views "
                    "WHERE user_id = ? AND clip_id = ? AND answered_correctly = 0",
                    (user["id"], clip_id),
                ).fetchone()["n"]
                if prior_wrong >= 2:
                    try:
                        from backend.compliance.lockouts import open_lockout
                        lid = open_lockout(c, user["id"], "clip_gate_failure")
                        lockout_opened = lid is not None
                    except ImportError:
                        log_event(c, user["id"], "lockout_open_pending", clip_id,
                                  {"reason": "clip_gate_failure"})
                        lockout_opened = True
                else:
                    must_replay = True

        return {"correct": correct, "must_replay": must_replay, "lockout_opened": lockout_opened}


def bind_debug_routes(require_user, db_factory):

    @debug_router.post("/seed_clip")
    def seed_clip(payload: SeedClipIn, user=Depends(require_user)):
        with db_factory() as c:
            c.execute(
                "INSERT OR REPLACE INTO multimedia_clips (id, duration_sec, lesson_id, title) VALUES (?, ?, ?, ?)",
                (payload.clip_id, payload.duration_sec, payload.lesson_id, payload.title),
            )
            c.execute("DELETE FROM clip_questions WHERE clip_id = ?", (payload.clip_id,))
            for q in payload.questions:
                c.execute(
                    "INSERT INTO clip_questions (clip_id, prompt, options_json, correct_index) VALUES (?, ?, ?, ?)",
                    (payload.clip_id, q.prompt, json.dumps(q.options), q.correct_index),
                )
        return {"ok": True, "clip_id": payload.clip_id, "questions": len(payload.questions)}

    @debug_router.get("/clip_question/{qid}")
    def get_clip_question_truth(qid: int, user=Depends(require_user)):
        with db_factory() as c:
            q = c.execute("SELECT * FROM clip_questions WHERE id = ?", (qid,)).fetchone()
            if not q:
                raise HTTPException(404, "Not found")
        return {"id": q["id"], "prompt": q["prompt"], "correct_index": q["correct_index"]}
