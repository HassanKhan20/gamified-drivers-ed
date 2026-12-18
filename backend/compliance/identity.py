"""Subsystem 1 - personal-validation identity questions per 16 TAC SS 84.501.

At registration the student picks >=5 prompts from CURATED_PROMPTS and provides
answers. Answers are stored as normalized strings (lowercased, whitespace
collapsed) - NOT password-hashed - because TDLR auditors must be able to read
what was stored to verify the validation flow.

Scheduling: one challenge per lesson; the first time a lesson is visited a
challenge is created with ~70% probability (force=1 in tests).

Lockout math: track cumulative (wrong, total). If total >= WARMUP and
(wrong / total) > THRESHOLD, the check returns lockout_opened=True (the
actual lockout row is added when the lockouts module is wired in Phase 5).
"""
from __future__ import annotations

import random
import re
import sqlite3
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, conlist

from backend.compliance.audit import log_event
from backend.compliance.config import (
    IDENTITY_RESPONSE_SECONDS,
    IDENTITY_WARMUP_MIN_TOTAL,
    IDENTITY_WRONG_RATE_LOCKOUT,
)

router = APIRouter(prefix="/api/compliance/identity")
admin_router = APIRouter(prefix="/api/admin/identity")

CURATED_PROMPTS: list[dict[str, str]] = [
    {"id": "favorite_color",        "prompt": "What is your favorite color?", "prompt_es": "¿Cuál es tu color favorito?"},
    {"id": "first_pet",             "prompt": "What was your first pet's name?", "prompt_es": "¿Cómo se llamaba tu primera mascota?"},
    {"id": "city_of_birth",         "prompt": "In what city were you born?", "prompt_es": "¿En qué ciudad naciste?"},
    {"id": "elementary_school",     "prompt": "What is the name of your elementary school?", "prompt_es": "¿Cómo se llama tu escuela primaria?"},
    {"id": "favorite_teacher",      "prompt": "What was your favorite teacher's last name?", "prompt_es": "¿Cuál era el apellido de tu maestro/a favorito/a?"},
    {"id": "best_friend_4th",       "prompt": "Who was your best friend in 4th grade?", "prompt_es": "¿Quién era tu mejor amigo/a en 4º grado?"},
    {"id": "family_car_make",       "prompt": "What is the make of your family's car?", "prompt_es": "¿De qué marca es el carro de tu familia?"},
    {"id": "childhood_street",      "prompt": "What street did you grow up on?", "prompt_es": "¿En qué calle creciste?"},
    {"id": "favorite_food_child",   "prompt": "What was your favorite food as a child?", "prompt_es": "¿Cuál era tu comida favorita de niño/a?"},
    {"id": "favorite_cartoon",      "prompt": "What was your favorite cartoon growing up?", "prompt_es": "¿Cuál era tu caricatura favorita de niño/a?"},
    {"id": "family_nickname",       "prompt": "What nickname does your family call you?", "prompt_es": "¿Qué apodo te dice tu familia?"},
    {"id": "mothers_maiden",        "prompt": "What is your mother's maiden name?", "prompt_es": "¿Cuál es el apellido de soltera de tu mamá?"},
    {"id": "first_concert",         "prompt": "What was the first concert you attended?", "prompt_es": "¿Cuál fue el primer concierto al que fuiste?"},
    {"id": "first_phone",           "prompt": "What was the make of your first phone?", "prompt_es": "¿De qué marca fue tu primer teléfono?"},
    {"id": "favorite_book_child",   "prompt": "What was your favorite book as a kid?", "prompt_es": "¿Cuál era tu libro favorito de niño/a?"},
    {"id": "favorite_video_game",   "prompt": "What is your favorite video game?", "prompt_es": "¿Cuál es tu videojuego favorito?"},
    {"id": "first_job",             "prompt": "What was your first job?", "prompt_es": "¿Cuál fue tu primer trabajo?"},
    {"id": "favorite_sports_team",  "prompt": "What is your favorite sports team?", "prompt_es": "¿Cuál es tu equipo deportivo favorito?"},
    {"id": "city_grew_up",          "prompt": "What city did you grow up in?", "prompt_es": "¿En qué ciudad creciste?"},
    {"id": "favorite_subject",      "prompt": "What is your favorite school subject?", "prompt_es": "¿Cuál es tu materia escolar favorita?"},
    {"id": "favorite_movie",        "prompt": "What is your favorite movie?", "prompt_es": "¿Cuál es tu película favorita?"},
    {"id": "favorite_song",         "prompt": "What is your favorite song?", "prompt_es": "¿Cuál es tu canción favorita?"},
    {"id": "second_color",          "prompt": "What is your second-favorite color?", "prompt_es": "¿Cuál es tu segundo color favorito?"},
    {"id": "first_car",             "prompt": "What was the first car you drove?", "prompt_es": "¿Cuál fue el primer carro que manejaste?"},
    {"id": "best_friend_now",       "prompt": "Who is your best friend?", "prompt_es": "¿Quién es tu mejor amigo/a?"},
]

VALID_PROMPT_IDS = {p["id"] for p in CURATED_PROMPTS}
PROMPT_TEXT_BY_ID = {p["id"]: p["prompt"] for p in CURATED_PROMPTS}
PROMPT_ES_BY_ID = {p["id"]: p["prompt_es"] for p in CURATED_PROMPTS}


def prompt_texts(prompt_id: str, stored_en: str) -> dict[str, str]:
    """EN + ES wording of a stored question. The answer is the student's own
    data and is matched the same way whatever language the prompt is shown in."""
    return {"en": PROMPT_TEXT_BY_ID.get(prompt_id, stored_en),
            "es": PROMPT_ES_BY_ID.get(prompt_id, stored_en)}


def is_seeded(db: sqlite3.Connection, user_id: int) -> bool:
    return db.execute("SELECT 1 FROM identity_questions WHERE user_id = ?", (user_id,)).fetchone() is not None

_WHITESPACE_RX = re.compile(r"\s+")
RETENTION_DAYS = 3 * 365 + 1          # 16 TAC §84.81: 3 years + 1 day (shared rule)


def normalize_answer(s: str) -> str:
    return _WHITESPACE_RX.sub(" ", s.strip()).lower()


def init_identity_schema(db: sqlite3.Connection) -> None:
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS identity_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            prompt_id TEXT NOT NULL,
            prompt TEXT NOT NULL,
            answer_norm TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_identity_q_user ON identity_questions(user_id);

        CREATE TABLE IF NOT EXISTS identity_challenges (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            question_id INTEGER NOT NULL,
            lesson_id TEXT,
            asked_at TEXT DEFAULT CURRENT_TIMESTAMP,
            answered_at TEXT,
            response_ms INTEGER,
            correct INTEGER,
            retain_until TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (question_id) REFERENCES identity_questions(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_identity_c_user ON identity_challenges(user_id);

        -- Corrections of a recorded validation answer (16 TAC §84.501: a
        -- corrected answer is logged with its reason). The original challenge
        -- row is never changed; each correction is a new row. No cascade.
        CREATE TABLE IF NOT EXISTS identity_corrections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            challenge_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            original_correct INTEGER,
            original_answer TEXT,
            corrected_correct INTEGER NOT NULL,
            corrected_answer TEXT,
            reason TEXT NOT NULL,
            admin_user_id INTEGER NOT NULL,
            corrected_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_identity_corr_ch ON identity_corrections(challenge_id);
        """
    )
    # The answer the student typed (normalized), so a correction can show it.
    try:
        db.execute("ALTER TABLE identity_challenges ADD COLUMN answer_given TEXT")
    except sqlite3.OperationalError:
        pass


def effective_correct_sql(alias: str = "c") -> str:
    """SQL for a challenge's correctness after the latest admin correction."""
    return (f"COALESCE((SELECT ic.corrected_correct FROM identity_corrections ic "
            f"WHERE ic.challenge_id = {alias}.id ORDER BY ic.id DESC LIMIT 1), {alias}.correct)")


def response_seconds_for(db: sqlite3.Connection, user_id: int) -> int:
    """Identity response window, scaled by any admin-set accommodation."""
    from backend.compliance.accommodations import time_multiplier
    return int(round(IDENTITY_RESPONSE_SECONDS * time_multiplier(db, user_id)))


class SeedItem(BaseModel):
    prompt: str = Field(min_length=1, max_length=40)
    answer: str = Field(min_length=1, max_length=120)


class SeedIn(BaseModel):
    answers: conlist(SeedItem, min_length=5, max_length=10)


class CorrectionIn(BaseModel):
    correct: bool = True
    reason: str = Field(min_length=10, max_length=500)
    corrected_answer: Optional[str] = Field(default=None, max_length=120)


class CheckIn(BaseModel):
    challenge_id: int
    answer: str = Field(min_length=1, max_length=120)
    response_ms: int = Field(ge=0, le=600_000)


def module_validated(db: sqlite3.Connection, user_id: int, module: str) -> bool:
    """True once the student has answered at least one challenge in this module."""
    return db.execute(
        "SELECT 1 FROM identity_challenges WHERE user_id = ? AND answered_at IS NOT NULL "
        "AND (lesson_id = ? OR lesson_id LIKE ?)",
        (user_id, module, module + ".%"),
    ).fetchone() is not None


def has_pending_challenge(db: sqlite3.Connection, user_id: int) -> bool:
    return db.execute(
        "SELECT 1 FROM identity_challenges WHERE user_id = ? AND answered_at IS NULL",
        (user_id,),
    ).fetchone() is not None


# ---------- adult course cadence (16 TAC §84.503(c)(1); config.COURSE_PROFILES) ----------

_ADULT_LESSON_SQL = "(lesson_id GLOB 'A[0-9]*')"


def adult_challenges_required(db: sqlite3.Connection, user_id: int) -> int:
    """How many adult identity questions should have been asked by now: one
    when instruction starts, then one per ADULT_IDENTITY_INTERVAL_MINUTES of
    credited adult instruction (3 per hour, above the 2-per-hour floor)."""
    from backend.compliance.config import profile
    interval = int(profile("adult")["identity_interval_minutes"]) * 60
    secs = db.execute("SELECT COALESCE(SUM(seconds), 0) AS s FROM chapter_seconds WHERE user_id = ? "
                      "AND chapter_id GLOB 'A[0-9]*'", (user_id,)).fetchone()["s"]
    return 1 + int(secs) // interval


def adult_challenges_asked(db: sqlite3.Connection, user_id: int) -> int:
    return db.execute(f"SELECT COUNT(*) AS n FROM identity_challenges WHERE user_id = ? AND {_ADULT_LESSON_SQL}",
                      (user_id,)).fetchone()["n"]


def issue_challenge(db: sqlite3.Connection, user_id: int, lesson_id: str) -> Optional[dict]:
    """Create (and audit) a challenge for a random stored question. None if the
    student has not set up their questions."""
    qs = db.execute("SELECT id, prompt, prompt_id FROM identity_questions WHERE user_id = ? "
                    "ORDER BY RANDOM() LIMIT 1", (user_id,)).fetchone()
    if not qs:
        return None
    retain_until = (datetime.utcnow() + timedelta(days=RETENTION_DAYS)).isoformat()
    cur = db.execute("INSERT INTO identity_challenges (user_id, question_id, lesson_id, retain_until) "
                     "VALUES (?, ?, ?, ?)", (user_id, qs["id"], lesson_id, retain_until))
    log_event(db, user_id, "identity_q_asked", lesson_id,
              {"challenge_id": cur.lastrowid, "question_id": qs["id"]})
    return {"challenge_id": cur.lastrowid, "prompt": qs["prompt"], "prompt_id": qs["prompt_id"]}


def issue_adult_challenge_if_due(db: sqlite3.Connection, user_id: int, lesson_id: str) -> bool:
    """Adult course: issue the next challenge when the cadence says one is due
    and none is pending. Returns True if one was issued."""
    if has_pending_challenge(db, user_id):
        return False
    if adult_challenges_asked(db, user_id) >= adult_challenges_required(db, user_id):
        return False
    return issue_challenge(db, user_id, lesson_id) is not None


def bind_routes(require_user, db_factory, require_admin=None):

    @router.get("/prompts")
    def list_prompts():
        return {"prompts": CURATED_PROMPTS}

    @router.get("/status")
    def status(user=Depends(require_user)):
        """Has this student set up their validation questions? Course pages send
        a student who hasn't to identity-setup.html before the first chapter."""
        with db_factory() as c:
            n = c.execute("SELECT COUNT(*) AS n FROM identity_questions WHERE user_id = ?",
                          (user["id"],)).fetchone()["n"]
        return {"seeded": n > 0, "count": n, "required": user["role"] == "teen"}

    @router.post("/seed")
    def seed(payload: SeedIn, user=Depends(require_user)):
        for item in payload.answers:
            if item.prompt not in VALID_PROMPT_IDS:
                raise HTTPException(status_code=422, detail=f"Unknown prompt id: {item.prompt}")
        with db_factory() as c:
            # Seed once. Re-seeding used to DELETE the old questions, which
            # cascaded away the challenge history and reset the >30%-wrong
            # lockout counter (and destroyed records we must retain). Changing
            # answers now goes through support, with an audit trail.
            if c.execute("SELECT 1 FROM identity_questions WHERE user_id = ?", (user["id"],)).fetchone():
                raise HTTPException(status_code=409, detail={"error": "identity_already_seeded"})
            for item in payload.answers:
                c.execute(
                    "INSERT INTO identity_questions (user_id, prompt_id, prompt, answer_norm) VALUES (?, ?, ?, ?)",
                    (user["id"], item.prompt, PROMPT_TEXT_BY_ID[item.prompt], normalize_answer(item.answer)),
                )
            log_event(c, user["id"], "identity_seeded", None, {"count": len(payload.answers)})
        return {"seeded": len(payload.answers)}

    @router.get("/next")
    def next_challenge(lesson_id: str, force: int = 0, lang: str = "en", user=Depends(require_user)):
        """Return the challenge due for this lesson, else null. The SERVER decides:

        * An unanswered challenge is always re-served (closing the tab doesn't
          dodge it; the 90 s window keeps running server-side, so a late answer
          counts as wrong).
        * The first chapter a student opens in each module always gets one, so
          every major unit has at least one personal-validation question
          (16 TAC §84.501(c)). Other chapters get one ~30% of the time.
        * At most one challenge per (user, lesson).
        """
        from backend.compliance.config import course_for_lesson
        adult = course_for_lesson(lesson_id) == "adult"
        module = lesson_id.split(".", 1)[0]
        with db_factory() as c:
            pending = c.execute(
                "SELECT c.id, c.asked_at, q.prompt, q.prompt_id FROM identity_challenges c "
                "JOIN identity_questions q ON q.id = c.question_id "
                "WHERE c.user_id = ? AND c.answered_at IS NULL ORDER BY c.id LIMIT 1",
                (user["id"],),
            ).fetchone()
            if pending:
                try:
                    elapsed = (datetime.utcnow() - datetime.fromisoformat(pending["asked_at"])).total_seconds()
                except (TypeError, ValueError):
                    elapsed = 0
                texts = prompt_texts(pending["prompt_id"], pending["prompt"])
                window = response_seconds_for(c, user["id"])
                return {
                    "challenge_id": pending["id"],
                    "prompt": texts["es"] if lang == "es" else texts["en"],
                    "prompt_en": texts["en"], "prompt_es": texts["es"],
                    "response_seconds": max(0, int(window - elapsed)),
                }
            if adult:
                # §84.503(c)(1): the server's cadence decides, not chance.
                if not is_seeded(c, user["id"]):
                    raise HTTPException(status_code=409, detail={"error": "identity_setup_required"})
                if adult_challenges_asked(c, user["id"]) >= adult_challenges_required(c, user["id"]):
                    return None
                made = issue_challenge(c, user["id"], lesson_id)
                texts = prompt_texts(made["prompt_id"], made["prompt"])
                return {"challenge_id": made["challenge_id"],
                        "prompt": texts["es"] if lang == "es" else texts["en"],
                        "prompt_en": texts["en"], "prompt_es": texts["es"],
                        "response_seconds": response_seconds_for(c, user["id"])}
            existing = c.execute(
                "SELECT id FROM identity_challenges WHERE user_id = ? AND lesson_id = ?",
                (user["id"], lesson_id),
            ).fetchone()
            if existing:
                return None

            module_has_one = c.execute(
                "SELECT 1 FROM identity_challenges WHERE user_id = ? AND "
                "(lesson_id = ? OR lesson_id LIKE ?)",
                (user["id"], module, module + ".%"),
            ).fetchone() is not None
            if module_has_one and not force and random.random() > 0.30:
                return None

            qs = c.execute(
                "SELECT id, prompt, prompt_id FROM identity_questions WHERE user_id = ? "
                "ORDER BY RANDOM() LIMIT 1",
                (user["id"],),
            ).fetchone()
            if not qs:
                raise HTTPException(status_code=409, detail={"error": "identity_setup_required"})

            retain_until = (datetime.utcnow() + timedelta(days=RETENTION_DAYS)).isoformat()
            cur = c.execute(
                "INSERT INTO identity_challenges (user_id, question_id, lesson_id, retain_until) "
                "VALUES (?, ?, ?, ?)",
                (user["id"], qs["id"], lesson_id, retain_until),
            )
            challenge_id = cur.lastrowid
            log_event(c, user["id"], "identity_q_asked", lesson_id,
                      {"challenge_id": challenge_id, "question_id": qs["id"]})
            window = response_seconds_for(c, user["id"])

        texts = prompt_texts(qs["prompt_id"], qs["prompt"])
        return {
            "challenge_id": challenge_id,
            "prompt": texts["es"] if lang == "es" else texts["en"],
            "prompt_en": texts["en"], "prompt_es": texts["es"],
            "response_seconds": window,
        }

    @router.post("/check")
    def check(payload: CheckIn, user=Depends(require_user)):
        with db_factory() as c:
            ch = c.execute(
                "SELECT c.*, q.answer_norm FROM identity_challenges c "
                "JOIN identity_questions q ON q.id = c.question_id "
                "WHERE c.id = ? AND c.user_id = ?",
                (payload.challenge_id, user["id"]),
            ).fetchone()
            if not ch:
                raise HTTPException(status_code=404, detail="Challenge not found")
            if ch["answered_at"] is not None:
                raise HTTPException(status_code=409, detail="Already answered")

            # The 90-second window is measured on the server from asked_at; the
            # client's response_ms is recorded for the audit trail only.
            try:
                asked = datetime.fromisoformat(ch["asked_at"])
                server_ms = int((datetime.utcnow() - asked).total_seconds() * 1000)
            except (TypeError, ValueError):
                server_ms = payload.response_ms
            window = response_seconds_for(c, user["id"])
            timed_out = max(server_ms, payload.response_ms) > window * 1000
            correct_match = (
                normalize_answer(payload.answer) == ch["answer_norm"]
                and not timed_out
            )

            c.execute(
                "UPDATE identity_challenges SET answered_at = ?, response_ms = ?, correct = ?, answer_given = ? "
                "WHERE id = ?",
                (datetime.utcnow().isoformat(), payload.response_ms, 1 if correct_match else 0,
                 normalize_answer(payload.answer), payload.challenge_id),
            )
            log_event(c, user["id"], "identity_q_answered", ch["lesson_id"], {
                "challenge_id": payload.challenge_id,
                "correct": correct_match,
                "timed_out": timed_out,
                "window_seconds": window,
                "response_ms": payload.response_ms,
                "server_ms": server_ms,
            })

            # Lockout math: total + wrong over the user's full history
            # Counts each answer as corrected by an admin, if it was.
            # Per course profile: the adult course (§84.503) counts its own
            # questions with its own warm-up (config.COURSE_PROFILES).
            from backend.compliance.config import course_for_lesson, profile
            adult = course_for_lesson(ch["lesson_id"]) == "adult"
            scope = f" AND {_ADULT_LESSON_SQL.replace('lesson_id', 'c.lesson_id')}" if adult else ""
            row = c.execute(
                "SELECT COUNT(*) AS total, "
                f"       SUM(CASE WHEN {effective_correct_sql('c')} = 0 THEN 1 ELSE 0 END) AS wrong "
                "FROM identity_challenges c WHERE c.user_id = ? AND c.answered_at IS NOT NULL" + scope,
                (user["id"],),
            ).fetchone()
            total = row["total"] or 0
            wrong = row["wrong"] or 0
            lockout_opened = False
            warmup = profile("adult")["identity_warmup_min_total"] if adult else IDENTITY_WARMUP_MIN_TOTAL
            if total >= warmup and total > 0 and (wrong / total) > IDENTITY_WRONG_RATE_LOCKOUT:
                # Phase 5 wires the actual lockouts table; for now, log the trigger.
                # When lockouts.open_lockout is available, replace this block.
                try:
                    from backend.compliance.lockouts import open_lockout
                    lid = open_lockout(c, user["id"], "identity_validation_threshold")
                    lockout_opened = lid is not None
                except ImportError:
                    log_event(c, user["id"], "lockout_open_pending", None, {
                        "reason": "identity_validation_threshold",
                        "wrong": wrong, "total": total,
                    })
                    lockout_opened = True

        return {"correct": correct_match, "timed_out": timed_out, "lockout_opened": lockout_opened}

    if require_admin is None:
        return

    @admin_router.post("/challenges/{challenge_id}/correction")
    def correct_answer(challenge_id: int, payload: CorrectionIn, admin=Depends(require_admin)):
        """Record a corrected validation answer (e.g. a typo the student proves
        was theirs). The original answer and result stay as recorded; the
        correction keeps reason, admin and time, and is audit-logged."""
        reason = payload.reason.strip()
        if len(reason) < 10:
            raise HTTPException(status_code=422, detail={"error": "reason_required"})
        with db_factory() as c:
            ch = c.execute("SELECT * FROM identity_challenges WHERE id = ?", (challenge_id,)).fetchone()
            if not ch:
                raise HTTPException(status_code=404, detail={"error": "challenge_not_found"})
            if ch["answered_at"] is None:
                raise HTTPException(status_code=409, detail={"error": "challenge_not_answered"})
            now = datetime.utcnow().replace(microsecond=0)
            corrected = normalize_answer(payload.corrected_answer) if payload.corrected_answer else None
            cur = c.execute(
                "INSERT INTO identity_corrections (challenge_id, user_id, original_correct, original_answer, "
                "corrected_correct, corrected_answer, reason, admin_user_id, corrected_at, retain_until) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (challenge_id, ch["user_id"], ch["correct"], ch["answer_given"], 1 if payload.correct else 0,
                 corrected, reason, admin["id"], now.isoformat(),
                 (now + timedelta(days=RETENTION_DAYS)).isoformat()))
            log_event(c, ch["user_id"], "identity_answer_corrected", ch["lesson_id"], {
                "correction_id": cur.lastrowid, "challenge_id": challenge_id,
                "original_correct": ch["correct"], "corrected_correct": bool(payload.correct),
                "reason": reason, "admin_user_id": admin["id"]})
            return {"ok": True, "correction_id": cur.lastrowid, "challenge_id": challenge_id,
                    "original_correct": ch["correct"], "corrected_correct": bool(payload.correct),
                    "corrected_at": now.isoformat()}
