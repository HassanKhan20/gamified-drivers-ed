"""Graded module assessments and the final exam.

16 TAC §84.501(d) safe harbor + POI-DE mastery (70 %):

* One assessment per module (12). Module 1 = 20 questions, modules 2–12 = 10,
  final exam = 30 drawn across all modules. Pass = ≥ 70 %.
* The server picks the questions from ``assessment_bank/mNN.json``, preferring
  questions the student has not seen in earlier attempts of the same test; if
  the pool runs out of unseen questions it uses the least-recently-seen ones.
  Options are shuffled per attempt and mapped back on the server.
* The browser never receives ``correct`` or the explanations, and no response
  ever says which answers were right: only the score, pass/fail and next step.
* A failed module test requires a module review before the retest: every
  chapter of the module with a knowledge check must have it passed again.
* The 3rd failed attempt of the same test fails the course (recorded,
  audit-logged, enrolment set to 'failed' via FAMILY when available).
* An attempt expires after ASSESSMENT_SECONDS_PER_QUESTION × questions. An
  abandoned attempt is graded as submitted with unanswered questions wrong,
  so restarting can't be used to fish for questions.
* Module N+1's chapters stay locked until module N's test is passed (see
  timer.unlock_state); the final opens when all 12 tests are passed and every
  chapter is complete.

Every question, choice and correctness is stored with a 3-year retain_until
and no cascade to users (16 TAC §84.501(e), §84.81).
"""
from __future__ import annotations

import json
import os
import random
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Iterator, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.compliance.audit import log_event
from backend.compliance.config import (
    ASSESSMENT_FINAL_QUESTIONS,
    ASSESSMENT_MAX_FAILED_ATTEMPTS,
    ASSESSMENT_MODULE1_QUESTIONS,
    ASSESSMENT_MODULE_QUESTIONS,
    ASSESSMENT_PASS_THRESHOLD,
    ASSESSMENT_SECONDS_PER_QUESTION,
)

router = APIRouter(prefix="/api/assessments")
admin_router = APIRouter(prefix="/api/admin/assessments")

MODULE_COUNT = 12
RETENTION_DAYS = 3 * 365 + 1
DEFAULT_BANK_DIR = Path(__file__).resolve().parent / "assessment_bank"
BANK_DIR_ENV = "APEX_ASSESSMENT_BANK_DIR"

_rng = random.SystemRandom()


def _utcnow() -> datetime:
    """Server clock for attempt expiry. Indirected so tests can move time."""
    return datetime.utcnow()


def _ts(dt: datetime) -> str:
    # Fixed-width timestamps so string comparison == time comparison.
    return dt.strftime("%Y-%m-%dT%H:%M:%S.%f")


def _retain(dt: datetime) -> str:
    return _ts(dt + timedelta(days=RETENTION_DAYS))


@contextmanager
def _tx(c: sqlite3.Connection) -> Iterator[None]:
    """BEGIN IMMEDIATE … COMMIT, or nothing if the caller already holds a transaction."""
    if c.in_transaction:
        yield
        return
    c.execute("BEGIN IMMEDIATE")
    try:
        yield
    except BaseException:
        c.execute("ROLLBACK")
        raise
    c.execute("COMMIT")


# ---------------------------------------------------------------------------
# Question bank
# ---------------------------------------------------------------------------

def bank_dir() -> Path:
    return Path(os.environ.get(BANK_DIR_ENV) or DEFAULT_BANK_DIR)


_BANK_CACHE: dict[str, tuple[float, Optional[dict]]] = {}


def question_problems(q: Any) -> list[str]:
    """Shape problems with one bank question ([] = usable)."""
    if not isinstance(q, dict):
        return ["not an object"]
    probs: list[str] = []
    if not isinstance(q.get("id"), str) or not q["id"].strip():
        probs.append("missing id")
    counts = []
    for lang in ("en", "es"):
        block = q.get(lang)
        if not isinstance(block, dict) or not isinstance(block.get("q"), str) or not block["q"].strip():
            probs.append(f"missing {lang}.q")
            continue
        opts = block.get("options")
        if (not isinstance(opts, list) or not 3 <= len(opts) <= 4
                or not all(isinstance(o, str) and o.strip() for o in opts)):
            probs.append(f"{lang}.options must be 3-4 non-empty strings")
            continue
        counts.append(len(opts))
    if len(counts) == 2 and counts[0] != counts[1]:
        probs.append("en/es option counts differ")
    c = q.get("correct")
    n = counts[0] if counts else 0
    if not isinstance(c, int) or isinstance(c, bool) or not 0 <= c < n:
        probs.append("correct out of range")
    return probs


def required_pool_size(module_num: int) -> int:
    """Enough fresh questions for 3 attempts (contract: m01 ≥ 60, others ≥ 30)."""
    return 3 * questions_per_test("module", module_num)


def validate_bank(data: Any, module_num: int) -> list[str]:
    """Every problem with a bank file (used by tests and by staff tooling)."""
    if not isinstance(data, dict):
        return ["bank is not an object"]
    probs: list[str] = []
    if data.get("module") != module_num:
        probs.append(f"module field is {data.get('module')!r}, expected {module_num}")
    qs = data.get("questions")
    if not isinstance(qs, list):
        return probs + ["questions is not a list"]
    seen: set[str] = set()
    for i, q in enumerate(qs):
        for p in question_problems(q):
            probs.append(f"questions[{i}]: {p}")
        qid = q.get("id") if isinstance(q, dict) else None
        if qid in seen:
            probs.append(f"duplicate id {qid}")
        if qid:
            seen.add(qid)
    if len(qs) < required_pool_size(module_num):
        probs.append(f"pool has {len(qs)} questions, needs ≥ {required_pool_size(module_num)}")
    return probs


def load_bank(module_num: int) -> Optional[dict]:
    """Parsed bank for a module (unusable questions dropped), or None if absent."""
    path = bank_dir() / f"m{int(module_num):02d}.json"
    try:
        mtime = path.stat().st_mtime
    except OSError:
        return None
    key = str(path)
    hit = _BANK_CACHE.get(key)
    if hit and hit[0] == mtime:
        return hit[1]
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raw = None
    data: Optional[dict] = None
    if isinstance(raw, dict) and isinstance(raw.get("questions"), list):
        data = dict(raw)
        ids: set[str] = set()
        usable = []
        for q in raw["questions"]:
            if question_problems(q) or q["id"] in ids:
                continue
            ids.add(q["id"])
            usable.append(q)
        data["questions"] = usable
    _BANK_CACHE[key] = (mtime, data)
    return data


def _pool(module_num: int) -> list[dict]:
    bank = load_bank(module_num)
    return list(bank["questions"]) if bank else []


def questions_per_test(kind: str, module_num: Optional[int]) -> int:
    if kind == "final":
        return ASSESSMENT_FINAL_QUESTIONS
    return ASSESSMENT_MODULE1_QUESTIONS if module_num == 1 else ASSESSMENT_MODULE_QUESTIONS


# ---------------------------------------------------------------------------
# Schema
# ---------------------------------------------------------------------------

def init_assessments_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS assessment_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            kind TEXT NOT NULL CHECK (kind IN ('module', 'final')),
            module_num INTEGER,
            attempt_no INTEGER NOT NULL,
            lang TEXT,
            question_count INTEGER NOT NULL,
            started_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            submitted_at TEXT,
            submit_reason TEXT,
            correct_count INTEGER,
            score_pct REAL,
            passed INTEGER,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_assess_att_user ON assessment_attempts(user_id, kind, module_num);

        CREATE TABLE IF NOT EXISTS assessment_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            attempt_id INTEGER NOT NULL REFERENCES assessment_attempts(id),
            user_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            question_id TEXT NOT NULL,
            bank_module INTEGER NOT NULL,
            question_json TEXT NOT NULL,
            option_order TEXT NOT NULL,
            correct_index INTEGER NOT NULL,
            choice INTEGER,
            display_choice INTEGER,
            answered_at TEXT,
            answer_changes INTEGER NOT NULL DEFAULT 0,
            correct INTEGER,
            retain_until TEXT NOT NULL,
            UNIQUE (attempt_id, position)
        );
        CREATE INDEX IF NOT EXISTS idx_assess_items_attempt ON assessment_items(attempt_id);

        CREATE TABLE IF NOT EXISTS assessment_reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            module_num INTEGER NOT NULL,
            chapter_id TEXT NOT NULL,
            attempt_id INTEGER NOT NULL,
            after_response_id INTEGER NOT NULL,
            required_at TEXT NOT NULL,
            cleared_at TEXT,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_assess_reviews_user ON assessment_reviews(user_id, chapter_id);

        CREATE TABLE IF NOT EXISTS assessment_resets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            kind TEXT NOT NULL,
            module_num INTEGER,
            reason TEXT NOT NULL,
            admin_user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS course_failures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            kind TEXT NOT NULL,
            module_num INTEGER,
            attempt_id INTEGER NOT NULL,
            failed_at TEXT NOT NULL,
            enrollment_id INTEGER,
            reset_id INTEGER,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_course_failures_user ON course_failures(user_id);

        -- A changed answer before submission, with the student's reason
        -- (16 TAC §84.501 changed-answer record). One row per change.
        CREATE TABLE IF NOT EXISTS assessment_answer_changes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_id INTEGER NOT NULL,
            attempt_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            from_choice INTEGER NOT NULL,
            to_choice INTEGER NOT NULL,
            reason TEXT NOT NULL,
            reason_note TEXT,
            changed_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_assess_changes_attempt ON assessment_answer_changes(attempt_id);
        """
    )


# ---------------------------------------------------------------------------
# Course structure helpers
# ---------------------------------------------------------------------------

def module_chapters(module_num: int) -> list[str]:
    from backend.compliance.timer import chapter_order
    prefix = f"{int(module_num)}."
    return [cid for cid in chapter_order() if cid.startswith(prefix)]


def _completed(c: sqlite3.Connection, user_id: int) -> set[str]:
    return {r["lesson_id"] for r in c.execute(
        "SELECT lesson_id FROM completed_lessons WHERE user_id = ?", (user_id,))}


def _label(kind: str, module_num: Optional[int]) -> str:
    return "final" if kind == "final" else f"module {module_num}"


# ---------------------------------------------------------------------------
# Public read API (contract)
# ---------------------------------------------------------------------------

def module_assessment_passed(c: sqlite3.Connection, user_id: int, module_num: int) -> bool:
    return c.execute(
        "SELECT 1 FROM assessment_attempts WHERE user_id = ? AND kind = 'module' "
        "AND module_num = ? AND passed = 1 LIMIT 1",
        (user_id, int(module_num)),
    ).fetchone() is not None


def final_exam_status(c: sqlite3.Connection, user_id: int) -> dict:
    rows = c.execute(
        "SELECT score_pct, passed, submitted_at FROM assessment_attempts "
        "WHERE user_id = ? AND kind = 'final' AND submitted_at IS NOT NULL ORDER BY id",
        (user_id,),
    ).fetchall()
    passed_rows = [r for r in rows if r["passed"]]
    return {
        "passed": bool(passed_rows),
        "best_pct": max((r["score_pct"] for r in rows), default=None),
        "attempts": len(rows),
        "passed_at": passed_rows[0]["submitted_at"] if passed_rows else None,
    }


def course_failed(c: sqlite3.Connection, user_id: int) -> bool:
    return c.execute(
        "SELECT 1 FROM course_failures WHERE user_id = ? AND reset_id IS NULL LIMIT 1",
        (user_id,),
    ).fetchone() is not None


def assessment_history(c: sqlite3.Connection, user_id: int) -> list[dict]:
    """Every attempt with every question, choice and correctness (staff/records view)."""
    out = []
    for a in c.execute(
        "SELECT * FROM assessment_attempts WHERE user_id = ? ORDER BY id", (user_id,)
    ).fetchall():
        items = c.execute(
            "SELECT question_id, choice, correct FROM assessment_items WHERE attempt_id = ? ORDER BY position",
            (a["id"],),
        ).fetchall()
        out.append({
            "attempt_id": a["id"],
            "kind": a["kind"],
            "module_num": a["module_num"],
            "attempt_no": a["attempt_no"],
            "started_at": a["started_at"],
            "submitted_at": a["submitted_at"],
            "submit_reason": a["submit_reason"],
            "score_pct": a["score_pct"],
            "passed": None if a["passed"] is None else bool(a["passed"]),
            "questions": [
                {"id": i["question_id"], "choice": i["choice"],
                 "correct": None if i["correct"] is None else bool(i["correct"])}
                for i in items
            ],
        })
    return out


# ---------------------------------------------------------------------------
# Attempt bookkeeping
# ---------------------------------------------------------------------------

def _last_reset_at(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int]) -> str:
    row = c.execute(
        "SELECT MAX(created_at) AS t FROM assessment_resets WHERE user_id = ? AND kind = ? AND module_num IS ?",
        (user_id, kind, module_num),
    ).fetchone()
    return (row["t"] if row else None) or ""


def failed_attempts(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int]) -> int:
    """Failed attempts of this test since the last admin reset."""
    return c.execute(
        "SELECT COUNT(*) AS n FROM assessment_attempts WHERE user_id = ? AND kind = ? "
        "AND module_num IS ? AND submitted_at IS NOT NULL AND passed = 0 AND started_at > ?",
        (user_id, kind, module_num, _last_reset_at(c, user_id, kind, module_num)),
    ).fetchone()["n"]


def _test_passed(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int]) -> bool:
    return c.execute(
        "SELECT 1 FROM assessment_attempts WHERE user_id = ? AND kind = ? AND module_num IS ? AND passed = 1",
        (user_id, kind, module_num),
    ).fetchone() is not None


def _open_attempt(c: sqlite3.Connection, user_id: int, kind: Optional[str] = None,
                  module_num: Optional[int] = None) -> Optional[sqlite3.Row]:
    if kind is None:
        return c.execute(
            "SELECT * FROM assessment_attempts WHERE user_id = ? AND submitted_at IS NULL ORDER BY id LIMIT 1",
            (user_id,),
        ).fetchone()
    return c.execute(
        "SELECT * FROM assessment_attempts WHERE user_id = ? AND kind = ? AND module_num IS ? "
        "AND submitted_at IS NULL ORDER BY id LIMIT 1",
        (user_id, kind, module_num),
    ).fetchone()


def finalize_expired(c: sqlite3.Connection, user_id: int) -> list[dict]:
    """Grade every open attempt past its time limit (unanswered = wrong)."""
    now = _ts(_utcnow())
    expired = c.execute(
        "SELECT id FROM assessment_attempts WHERE user_id = ? AND submitted_at IS NULL AND expires_at <= ?",
        (user_id, now),
    ).fetchall()
    results = []
    for r in expired:
        with _tx(c):
            att = c.execute("SELECT * FROM assessment_attempts WHERE id = ?", (r["id"],)).fetchone()
            if att["submitted_at"] is None:
                results.append(_grade(c, att, "expired"))
    return results


def pending_reviews(c: sqlite3.Connection, user_id: int, module_num: int) -> list[str]:
    rows = c.execute(
        "SELECT DISTINCT chapter_id FROM assessment_reviews WHERE user_id = ? AND module_num = ? "
        "AND cleared_at IS NULL",
        (user_id, int(module_num)),
    ).fetchall()
    order = module_chapters(module_num)
    ids = {r["chapter_id"] for r in rows}
    return [cid for cid in order if cid in ids] + sorted(ids - set(order))


def review_required_for_chapter(c: sqlite3.Connection, user_id: int, chapter_id: str) -> bool:
    return c.execute(
        "SELECT 1 FROM assessment_reviews WHERE user_id = ? AND chapter_id = ? AND cleared_at IS NULL",
        (user_id, chapter_id),
    ).fetchone() is not None


def clear_reviews_if_passed(c: sqlite3.Connection, user_id: int, chapter_id: str) -> bool:
    """Clear this chapter's pending review once its knowledge check is passed again."""
    from backend.compliance.quiz import chapter_score
    rows = c.execute(
        "SELECT id, module_num, after_response_id FROM assessment_reviews "
        "WHERE user_id = ? AND chapter_id = ? AND cleared_at IS NULL",
        (user_id, chapter_id),
    ).fetchall()
    cleared = False
    for r in rows:
        score = chapter_score(c, user_id, chapter_id, after_id=r["after_response_id"])
        if score["total"] > 0 and score["passed"]:
            c.execute("UPDATE assessment_reviews SET cleared_at = ? WHERE id = ? AND cleared_at IS NULL",
                      (_ts(_utcnow()), r["id"]))
            log_event(c, user_id, "assessment_review_cleared", chapter_id,
                      {"module": r["module_num"], "review_id": r["id"], "pct": score["pct"]})
            cleared = True
    return cleared


def content_lock_reason(c: sqlite3.Connection, user_id: int) -> Optional[str]:
    """Course-wide reason no chapter may be opened right now, else None.

    * ``course_failed``: 3 failed attempts of a test.
    * ``assessment_in_progress``: an attempt is open; course content stays
      closed until it is submitted or expires (no looking answers up).
    """
    finalize_expired(c, user_id)
    if course_failed(c, user_id):
        return "course_failed"
    if _open_attempt(c, user_id) is not None:
        return "assessment_in_progress"
    return None


# ---------------------------------------------------------------------------
# Eligibility
# ---------------------------------------------------------------------------

def test_status(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int]) -> dict:
    """Everything the UI needs before a student starts (or resumes) a test."""
    n = questions_per_test(kind, module_num)
    failed = failed_attempts(c, user_id, kind, module_num)
    attempts = c.execute(
        "SELECT COUNT(*) AS n FROM assessment_attempts WHERE user_id = ? AND kind = ? AND module_num IS ? "
        "AND submitted_at IS NOT NULL",
        (user_id, kind, module_num),
    ).fetchone()["n"]
    passed_row = c.execute(
        "SELECT score_pct, submitted_at FROM assessment_attempts WHERE user_id = ? AND kind = ? "
        "AND module_num IS ? AND passed = 1 ORDER BY id LIMIT 1",
        (user_id, kind, module_num),
    ).fetchone()
    open_att = _open_attempt(c, user_id, kind, module_num)
    review: list[str] = []
    blocked: Optional[str] = None
    missing_chapters: list[str] = []
    done = _completed(c, user_id)
    if course_failed(c, user_id):
        blocked = "course_failed"
    elif passed_row is not None:
        blocked = "already_passed"
    elif open_att is not None:
        blocked = None  # resume
    elif kind == "module":
        if module_num > 1 and not module_assessment_passed(c, user_id, module_num - 1):
            blocked = "previous_module_not_passed"
        else:
            missing_chapters = [cid for cid in module_chapters(module_num) if cid not in done]
            review = pending_reviews(c, user_id, module_num)
            if missing_chapters:
                blocked = "chapters_incomplete"
            elif review:
                blocked = "review_required"
            elif len(_pool(module_num)) < n:
                blocked = "bank_unavailable"
    else:
        not_passed = [m for m in range(1, MODULE_COUNT + 1) if not module_assessment_passed(c, user_id, m)]
        from backend.compliance.timer import chapter_order
        missing_chapters = [cid for cid in chapter_order() if cid not in done]
        if not_passed:
            blocked = "modules_not_passed"
        elif missing_chapters:
            blocked = "chapters_incomplete"
        elif sum(len(_pool(m)) for m in range(1, MODULE_COUNT + 1)) < n:
            blocked = "bank_unavailable"
    if kind == "module" and not review:
        review = pending_reviews(c, user_id, module_num)
    return {
        "kind": kind,
        "module": module_num,
        "question_count": n,
        "time_limit_seconds": n * seconds_per_question(c, user_id),
        "seconds_per_question": seconds_per_question(c, user_id),
        "pass_pct": round(ASSESSMENT_PASS_THRESHOLD * 100),
        "attempts_used": attempts,
        "failed_attempts": failed,
        "max_failed_attempts": ASSESSMENT_MAX_FAILED_ATTEMPTS,
        "attempts_remaining": max(0, ASSESSMENT_MAX_FAILED_ATTEMPTS - failed) if passed_row is None else 0,
        "passed": passed_row is not None,
        "score_pct": passed_row["score_pct"] if passed_row else None,
        "passed_at": passed_row["submitted_at"] if passed_row else None,
        "can_start": blocked is None,
        "blocked_reason": blocked,
        "missing_chapters": missing_chapters,
        "review_required": review,
        "open_attempt": ({"attempt_id": open_att["id"], "expires_at": open_att["expires_at"]}
                         if open_att is not None else None),
    }


def overview(c: sqlite3.Connection, user_id: int) -> dict:
    finalize_expired(c, user_id)
    return {
        "course_failed": course_failed(c, user_id),
        "max_failed_attempts": ASSESSMENT_MAX_FAILED_ATTEMPTS,
        "pass_pct": round(ASSESSMENT_PASS_THRESHOLD * 100),
        "modules": [test_status(c, user_id, "module", m) for m in range(1, MODULE_COUNT + 1)],
        "final": test_status(c, user_id, "final", None),
    }


# ---------------------------------------------------------------------------
# Question selection
# ---------------------------------------------------------------------------

def _seen(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int]) -> dict[str, int]:
    """question_id -> id of the latest earlier attempt of this test that showed it."""
    rows = c.execute(
        "SELECT i.question_id AS qid, MAX(a.id) AS last FROM assessment_items i "
        "JOIN assessment_attempts a ON a.id = i.attempt_id "
        "WHERE a.user_id = ? AND a.kind = ? AND a.module_num IS ? GROUP BY i.question_id",
        (user_id, kind, module_num),
    ).fetchall()
    return {r["qid"]: r["last"] for r in rows}


def pick_questions(pool: list[dict], n: int, seen: dict[str, int]) -> list[dict]:
    """Unseen questions first (random); then the least-recently-seen ones."""
    unseen = [q for q in pool if q["id"] not in seen]
    _rng.shuffle(unseen)
    chosen = unseen[:n]
    if len(chosen) < n:
        rest = [q for q in pool if q["id"] in seen]
        _rng.shuffle(rest)                       # random tie-break …
        rest.sort(key=lambda q: seen[q["id"]])   # … stable sort: oldest first
        chosen += rest[: n - len(chosen)]
    return chosen


def _select(c: sqlite3.Connection, user_id: int, kind: str,
            module_num: Optional[int]) -> list[tuple[int, dict]]:
    n = questions_per_test(kind, module_num)
    seen = _seen(c, user_id, kind, module_num)
    if kind == "module":
        return [(module_num, q) for q in pick_questions(_pool(module_num), n, seen)]
    pools = {m: _pool(m) for m in range(1, MODULE_COUNT + 1)}
    mods = [m for m, p in pools.items() if p]
    if not mods:
        return []
    _rng.shuffle(mods)
    quota = {m: n // len(mods) for m in mods}
    for m in mods[: n % len(mods)]:
        quota[m] += 1
    spill = 0
    for m in mods:
        if quota[m] > len(pools[m]):
            spill += quota[m] - len(pools[m])
            quota[m] = len(pools[m])
    while spill:
        room = [m for m in mods if quota[m] < len(pools[m])]
        if not room:
            break
        for m in room:
            if not spill:
                break
            quota[m] += 1
            spill -= 1
    chosen = [(m, q) for m in mods for q in pick_questions(pools[m], quota[m], seen)]
    _rng.shuffle(chosen)
    return chosen


# ---------------------------------------------------------------------------
# Attempt lifecycle
# ---------------------------------------------------------------------------

def seconds_per_question(c: sqlite3.Connection, user_id: int) -> int:
    """ASSESSMENT_SECONDS_PER_QUESTION scaled by any admin-set accommodation
    (backend/compliance/accommodations.py, 1.0-2.0)."""
    from backend.compliance.accommodations import time_multiplier
    return int(round(ASSESSMENT_SECONDS_PER_QUESTION * time_multiplier(c, user_id)))


def _create_attempt(c: sqlite3.Connection, user_id: int, kind: str,
                    module_num: Optional[int], lang: str) -> int:
    n = questions_per_test(kind, module_num)
    chosen = _select(c, user_id, kind, module_num)
    if len(chosen) < n:
        raise HTTPException(status_code=409, detail={"error": "bank_unavailable"})
    attempt_no = c.execute(
        "SELECT COUNT(*) AS n FROM assessment_attempts WHERE user_id = ? AND kind = ? AND module_num IS ?",
        (user_id, kind, module_num),
    ).fetchone()["n"] + 1
    now = _utcnow()
    expires = now + timedelta(seconds=n * seconds_per_question(c, user_id))
    cur = c.execute(
        "INSERT INTO assessment_attempts (user_id, kind, module_num, attempt_no, lang, question_count, "
        "started_at, expires_at, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (user_id, kind, module_num, attempt_no, lang, n, _ts(now), _ts(expires), _retain(now)),
    )
    attempt_id = cur.lastrowid
    for pos, (bank_module, q) in enumerate(chosen):
        perm = list(range(len(q["en"]["options"])))
        _rng.shuffle(perm)
        snapshot = {lang_: {"q": q[lang_]["q"], "options": list(q[lang_]["options"])} for lang_ in ("en", "es")}
        c.execute(
            "INSERT INTO assessment_items (attempt_id, user_id, position, question_id, bank_module, "
            "question_json, option_order, correct_index, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (attempt_id, user_id, pos, q["id"], bank_module, json.dumps(snapshot, ensure_ascii=False),
             json.dumps(perm), int(q["correct"]), _retain(now)),
        )
    log_event(c, user_id, "assessment_started", None, {
        "attempt_id": attempt_id, "kind": kind, "module": module_num, "attempt_no": attempt_no,
        "question_ids": [q["id"] for _, q in chosen], "expires_at": _ts(expires),
    })
    return attempt_id


def _seconds_remaining(att: sqlite3.Row) -> int:
    left = (datetime.fromisoformat(att["expires_at"]) - _utcnow()).total_seconds()
    return max(0, int(left))


def attempt_payload(c: sqlite3.Connection, att: sqlite3.Row) -> dict:
    """What the browser may see of an open attempt: no answers, no explanations."""
    questions = []
    for it in c.execute(
        "SELECT position, question_json, option_order, display_choice FROM assessment_items "
        "WHERE attempt_id = ? ORDER BY position",
        (att["id"],),
    ).fetchall():
        snap = json.loads(it["question_json"])
        perm = json.loads(it["option_order"])
        questions.append({
            "position": it["position"],
            "en": {"q": snap["en"]["q"], "options": [snap["en"]["options"][b] for b in perm]},
            "es": {"q": snap["es"]["q"], "options": [snap["es"]["options"][b] for b in perm]},
            "answer": it["display_choice"],
        })
    return {
        "status": "open",
        "attempt_id": att["id"],
        "kind": att["kind"],
        "module": att["module_num"],
        "attempt_no": att["attempt_no"],
        "question_count": att["question_count"],
        "started_at": att["started_at"],
        "expires_at": att["expires_at"],
        "seconds_remaining": _seconds_remaining(att),
        "questions": questions,
    }


def _next_step(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int],
               passed: bool, failed_now: bool) -> dict:
    if failed_now:
        return {"action": "course_failed"}
    if passed:
        if kind == "final":
            return {"action": "course_complete"}
        if module_num < MODULE_COUNT:
            nxt = module_chapters(module_num + 1)
            return {"action": "next_module", "module": module_num + 1,
                    "chapter": nxt[0] if nxt else None}
        st = test_status(c, user_id, "final", None)
        if st["can_start"]:
            return {"action": "final_exam"}
        return {"action": "complete_chapters", "chapters": st["missing_chapters"]}
    if kind == "module":
        return {"action": "review", "module": module_num,
                "chapters": pending_reviews(c, user_id, module_num)}
    return {"action": "retake"}


def _require_review(c: sqlite3.Connection, user_id: int, module_num: int, attempt_id: int) -> list[str]:
    from backend.compliance.quiz import knowledge_check_keys
    watermark = c.execute(
        "SELECT COALESCE(MAX(id), 0) AS m FROM quiz_responses WHERE user_id = ?", (user_id,)
    ).fetchone()["m"]
    now = _utcnow()
    chapters = []
    for cid in module_chapters(module_num):
        if not knowledge_check_keys(cid):
            continue  # nothing to re-pass (e.g. the checkpoint chapter)
        c.execute(
            "INSERT INTO assessment_reviews (user_id, module_num, chapter_id, attempt_id, after_response_id, "
            "required_at, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (user_id, module_num, cid, attempt_id, watermark, _ts(now), _retain(now)),
        )
        chapters.append(cid)
    log_event(c, user_id, "assessment_review_required", None,
              {"module": module_num, "attempt_id": attempt_id, "chapters": chapters})
    return chapters


def _fail_course(c: sqlite3.Connection, user_id: int, kind: str, module_num: Optional[int],
                 attempt_id: int, failed: int) -> None:
    enrollment_id = None
    try:
        from backend import family  # FAMILY workstream; may not exist yet
    except ImportError:
        family = None
    now = _utcnow()
    reason = f"3 failed attempts of the {_label(kind, module_num)} assessment (16 TAC §84.501(d))"
    if family is not None and hasattr(family, "get_enrollment_for_teen"):
        try:
            enr = family.get_enrollment_for_teen(c, user_id)
            if enr:
                enrollment_id = enr.get("id")
                if enr.get("status") != "failed" and hasattr(family, "set_enrollment_status"):
                    family.set_enrollment_status(c, enr["id"], "failed", reason)
        except Exception as exc:  # never lose the course-failure record over it
            log_event(c, user_id, "enrollment_status_sync_failed", None,
                      {"target": "failed", "error": type(exc).__name__})
    c.execute(
        "INSERT INTO course_failures (user_id, kind, module_num, attempt_id, failed_at, enrollment_id, "
        "retain_until) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (user_id, kind, module_num, attempt_id, _ts(now), enrollment_id, _retain(now)),
    )
    log_event(c, user_id, "course_failed", None, {
        "kind": kind, "module": module_num, "attempt_id": attempt_id,
        "failed_attempts": failed, "enrollment_id": enrollment_id, "reason": reason,
    })


def _grade(c: sqlite3.Connection, att: sqlite3.Row, reason: str) -> dict:
    """Grade + record an attempt. Caller holds a transaction. Returns the public result."""
    user_id, kind, module_num = att["user_id"], att["kind"], att["module_num"]
    items = c.execute(
        "SELECT id, choice, correct_index FROM assessment_items WHERE attempt_id = ?", (att["id"],)
    ).fetchall()
    correct = 0
    unanswered = 0
    for it in items:
        ok = it["choice"] is not None and it["choice"] == it["correct_index"]
        unanswered += it["choice"] is None
        correct += ok
        c.execute("UPDATE assessment_items SET correct = ? WHERE id = ?", (1 if ok else 0, it["id"]))
    n = att["question_count"] or len(items)
    ratio = correct / n if n else 0.0
    passed = ratio + 1e-9 >= ASSESSMENT_PASS_THRESHOLD
    pct = round(ratio * 100, 1)
    c.execute(
        "UPDATE assessment_attempts SET submitted_at = ?, submit_reason = ?, correct_count = ?, "
        "score_pct = ?, passed = ? WHERE id = ?",
        (_ts(_utcnow()), reason, correct, pct, 1 if passed else 0, att["id"]),
    )
    log_event(c, user_id, "assessment_submitted", None, {
        "attempt_id": att["id"], "kind": kind, "module": module_num, "attempt_no": att["attempt_no"],
        "score_pct": pct, "passed": passed, "reason": reason, "unanswered": unanswered,
    })
    failed_now = False
    if not passed:
        failed = failed_attempts(c, user_id, kind, module_num)
        if failed >= ASSESSMENT_MAX_FAILED_ATTEMPTS:
            _fail_course(c, user_id, kind, module_num, att["id"], failed)
            failed_now = True
        elif kind == "module":
            _require_review(c, user_id, module_num, att["id"])
    failed_total = failed_attempts(c, user_id, kind, module_num)
    return {
        "status": "submitted",
        "attempt_id": att["id"],
        "kind": kind,
        "module": module_num,
        "attempt_no": att["attempt_no"],
        "score_pct": pct,
        "correct_count": correct,
        "question_count": n,
        "passed": passed,
        "submit_reason": reason,
        "pass_pct": round(ASSESSMENT_PASS_THRESHOLD * 100),
        "attempts_remaining": 0 if passed else max(0, ASSESSMENT_MAX_FAILED_ATTEMPTS - failed_total),
        "course_failed": course_failed(c, user_id),
        "next_step": _next_step(c, user_id, kind, module_num, passed, failed_now),
    }


def attempt_result(c: sqlite3.Connection, att: sqlite3.Row) -> dict:
    """Public result of a submitted attempt (score/pass/next step only)."""
    user_id, kind, module_num = att["user_id"], att["kind"], att["module_num"]
    failed = failed_attempts(c, user_id, kind, module_num)
    passed = bool(att["passed"])
    failed_course = course_failed(c, user_id)
    return {
        "status": "submitted",
        "attempt_id": att["id"],
        "kind": kind,
        "module": module_num,
        "attempt_no": att["attempt_no"],
        "score_pct": att["score_pct"],
        "correct_count": att["correct_count"],
        "question_count": att["question_count"],
        "passed": passed,
        "submit_reason": att["submit_reason"],
        "pass_pct": round(ASSESSMENT_PASS_THRESHOLD * 100),
        "attempts_remaining": 0 if passed else max(0, ASSESSMENT_MAX_FAILED_ATTEMPTS - failed),
        "course_failed": failed_course,
        "next_step": _next_step(c, user_id, kind, module_num, passed, failed_course and not passed),
    }


# ---------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------

class StartIn(BaseModel):
    kind: Literal["module", "final"]
    module: Optional[int] = Field(default=None, ge=1, le=MODULE_COUNT)


CHANGE_REASONS = ("misread", "reconsidered", "misclick", "other")


class AnswerIn(BaseModel):
    position: int = Field(ge=0, le=99)
    choice: int = Field(ge=0, le=9)
    # Required when this replaces an answer already given (see answer()).
    change_reason: Optional[Literal["misread", "reconsidered", "misclick", "other"]] = None
    change_note: Optional[str] = Field(default=None, max_length=200)


class ResetIn(BaseModel):
    kind: Literal["module", "final"]
    module: Optional[int] = Field(default=None, ge=1, le=MODULE_COUNT)
    reason: str = Field(min_length=10, max_length=500)


def _norm_test(kind: str, module: Optional[int]) -> Optional[int]:
    if kind == "module" and module is None:
        raise HTTPException(status_code=422, detail={"error": "module_required"})
    return module if kind == "module" else None


def bind_routes(require_student, require_admin, db_factory):

    def _own_attempt(c, user_id: int, attempt_id: int) -> sqlite3.Row:
        att = c.execute("SELECT * FROM assessment_attempts WHERE id = ? AND user_id = ?",
                        (attempt_id, user_id)).fetchone()
        if att is None:
            raise HTTPException(status_code=404, detail={"error": "attempt_not_found"})
        return att

    @router.get("/status")
    def status(user=Depends(require_student)):
        with db_factory() as c:
            return overview(c, user["id"])

    @router.get("/history")
    def history(user=Depends(require_student)):
        """The student's own attempts: scores only, never per-question correctness."""
        with db_factory() as c:
            finalize_expired(c, user["id"])
            rows = c.execute(
                "SELECT id, kind, module_num, attempt_no, started_at, submitted_at, submit_reason, "
                "score_pct, passed FROM assessment_attempts WHERE user_id = ? ORDER BY id",
                (user["id"],),
            ).fetchall()
        return [{
            "attempt_id": r["id"], "kind": r["kind"], "module": r["module_num"],
            "attempt_no": r["attempt_no"], "started_at": r["started_at"],
            "submitted_at": r["submitted_at"], "submit_reason": r["submit_reason"],
            "score_pct": r["score_pct"],
            "passed": None if r["passed"] is None else bool(r["passed"]),
        } for r in rows]

    @router.post("/start")
    def start(payload: StartIn, user=Depends(require_student)):
        module = _norm_test(payload.kind, payload.module)
        lang = user["language"] if user["language"] in ("en", "es") else "en"
        with db_factory() as c:
            finalize_expired(c, user["id"])
            with _tx(c):
                open_att = _open_attempt(c, user["id"], payload.kind, module)
                if open_att is not None:
                    attempt_id = open_att["id"]  # resume: same questions, same clock
                else:
                    other = _open_attempt(c, user["id"])
                    if other is not None:
                        raise HTTPException(status_code=409, detail={
                            "error": "other_attempt_open", "attempt_id": other["id"]})
                    st = test_status(c, user["id"], payload.kind, module)
                    if not st["can_start"]:
                        raise HTTPException(status_code=409, detail={
                            "error": st["blocked_reason"], "status": st})
                    attempt_id = _create_attempt(c, user["id"], payload.kind, module, lang)
            att = c.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,)).fetchone()
            return attempt_payload(c, att)

    @router.get("/attempts/{attempt_id}")
    def get_attempt(attempt_id: int, user=Depends(require_student)):
        with db_factory() as c:
            finalize_expired(c, user["id"])
            att = _own_attempt(c, user["id"], attempt_id)
            if att["submitted_at"] is not None:
                return attempt_result(c, att)
            return attempt_payload(c, att)

    @router.post("/attempts/{attempt_id}/answer")
    def answer(attempt_id: int, payload: AnswerIn, user=Depends(require_student)):
        with db_factory() as c:
            finalize_expired(c, user["id"])
            with _tx(c):
                att = _own_attempt(c, user["id"], attempt_id)
                if att["submitted_at"] is not None:
                    raise HTTPException(status_code=409, detail={
                        "error": "attempt_closed", "result": attempt_result(c, att)})
                it = c.execute(
                    "SELECT id, question_id, option_order, choice FROM assessment_items "
                    "WHERE attempt_id = ? AND position = ?",
                    (attempt_id, payload.position),
                ).fetchone()
                if it is None:
                    raise HTTPException(status_code=422, detail={"error": "unknown_position"})
                perm = json.loads(it["option_order"])
                if payload.choice >= len(perm):
                    raise HTTPException(status_code=422, detail={"error": "invalid_choice"})
                bank_choice = perm[payload.choice]
                changed = it["choice"] is not None and it["choice"] != bank_choice
                if changed and not payload.change_reason:
                    raise HTTPException(status_code=422, detail={
                        "error": "change_reason_required", "reasons": list(CHANGE_REASONS)})
                now = _utcnow()
                if changed:
                    c.execute(
                        "INSERT INTO assessment_answer_changes (item_id, attempt_id, user_id, position, "
                        "from_choice, to_choice, reason, reason_note, changed_at, retain_until) "
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                        (it["id"], attempt_id, user["id"], payload.position, it["choice"], bank_choice,
                         payload.change_reason, (payload.change_note or "").strip() or None,
                         _ts(now), _retain(now)))
                c.execute(
                    "UPDATE assessment_items SET choice = ?, display_choice = ?, answered_at = ?, "
                    "answer_changes = answer_changes + ? WHERE id = ?",
                    (bank_choice, payload.choice, _ts(_utcnow()), 1 if changed else 0, it["id"]),
                )
                # No correctness in the audit row: students can export their audit log.
                log_event(c, user["id"], "assessment_answer", None, {
                    "attempt_id": attempt_id, "position": payload.position,
                    "question_id": it["question_id"], "choice": bank_choice, "changed": changed,
                    "change_reason": payload.change_reason if changed else None,
                })
                answered = c.execute(
                    "SELECT COUNT(*) AS n FROM assessment_items WHERE attempt_id = ? AND choice IS NOT NULL",
                    (attempt_id,),
                ).fetchone()["n"]
            return {"ok": True, "answered": answered, "question_count": att["question_count"],
                    "seconds_remaining": _seconds_remaining(att)}

    @router.post("/attempts/{attempt_id}/submit")
    def submit(attempt_id: int, user=Depends(require_student)):
        with db_factory() as c:
            finalize_expired(c, user["id"])
            with _tx(c):
                att = _own_attempt(c, user["id"], attempt_id)
                if att["submitted_at"] is not None:
                    return attempt_result(c, att)
                return _grade(c, att, "submitted")

    # ---- admin ----

    @admin_router.get("/users/{user_id}")
    def admin_view(user_id: int, admin=Depends(require_admin)):
        with db_factory() as c:
            finalize_expired(c, user_id)
            resets = [dict(r) for r in c.execute(
                "SELECT id, kind, module_num, reason, admin_user_id, created_at FROM assessment_resets "
                "WHERE user_id = ? ORDER BY id", (user_id,))]
            changes = [dict(r) for r in c.execute(
                "SELECT attempt_id, position, from_choice, to_choice, reason, reason_note, changed_at "
                "FROM assessment_answer_changes WHERE user_id = ? ORDER BY id", (user_id,))]
            failures = [dict(r) for r in c.execute(
                "SELECT id, kind, module_num, attempt_id, failed_at, enrollment_id, reset_id "
                "FROM course_failures WHERE user_id = ? ORDER BY id", (user_id,))]
            reviews = [dict(r) for r in c.execute(
                "SELECT id, module_num, chapter_id, attempt_id, required_at, cleared_at "
                "FROM assessment_reviews WHERE user_id = ? ORDER BY id", (user_id,))]
            return {
                "user_id": user_id,
                "course_failed": course_failed(c, user_id),
                "attempts": assessment_history(c, user_id),
                "resets": resets,
                "course_failures": failures,
                "reviews": reviews,
                "answer_changes": changes,
            }

    @admin_router.post("/users/{user_id}/reset")
    def admin_reset(user_id: int, payload: ResetIn, admin=Depends(require_admin)):
        """Grant a fresh set of attempts for one test. Reason is required and audit-logged."""
        module = _norm_test(payload.kind, payload.module)
        reason = payload.reason.strip()
        if len(reason) < 10:
            raise HTTPException(status_code=422, detail={"error": "reason_required"})
        with db_factory() as c:
            if c.execute("SELECT 1 FROM users WHERE id = ?", (user_id,)).fetchone() is None:
                raise HTTPException(status_code=404, detail={"error": "user_not_found"})
            with _tx(c):
                now = _utcnow()
                cur = c.execute(
                    "INSERT INTO assessment_resets (user_id, kind, module_num, reason, admin_user_id, "
                    "created_at, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (user_id, payload.kind, module, reason, admin["id"], _ts(now), _retain(now)),
                )
                reset_id = cur.lastrowid
                cleared = c.execute(
                    "UPDATE course_failures SET reset_id = ? WHERE user_id = ? AND kind = ? "
                    "AND module_num IS ? AND reset_id IS NULL",
                    (reset_id, user_id, payload.kind, module),
                ).rowcount
                log_event(c, user_id, "assessment_reset", None, {
                    "reset_id": reset_id, "kind": payload.kind, "module": module,
                    "reason": reason, "admin_user_id": admin["id"],
                    "course_failure_cleared": bool(cleared),
                })
                if cleared:
                    # TODO(integration): FAMILY decides whether a 'failed'
                    # enrolment may return to 'active'; we ask, and log if not.
                    try:
                        from backend import family
                        enr = family.get_enrollment_for_teen(c, user_id)
                        if enr and enr.get("status") == "failed":
                            family.set_enrollment_status(c, enr["id"], "active",
                                                         f"assessment reset #{reset_id}: {reason}")
                    except ImportError:
                        pass
                    except Exception as exc:
                        log_event(c, user_id, "enrollment_status_sync_failed", None,
                                  {"target": "active", "error": type(exc).__name__})
                st = test_status(c, user_id, payload.kind, module)
            return {"ok": True, "reset_id": reset_id, "status": st}
