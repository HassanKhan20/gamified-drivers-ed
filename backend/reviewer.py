"""TDLR reviewer login: look at both courses, touch nothing.

A reviewer is an account with role ROLE and a row in `reviewer_access` that says
until when it works. It is made only by the command line tool
(backend/reviewer_access.py), never by sign-up, and no existing account can be
turned into one.

How it is kept read-only, on the server:
  1. session_user() returns nobody once the access is disabled or past its end
     date (ACTIVE_SQL), and /api/login refuses the password (is_active()).
  2. The middleware below answers EVERY /api/ call a reviewer's browser makes.
     Only PASS_THROUGH reaches a route. SIMULATED calls get a fixed answer that
     says "open, no minimum, nothing recorded". Anything else is 403.
  3. require_user() and require_admin() refuse the role too, so a route the
     middleware somehow missed still says no.
  4. Pages: the chapter pages, the landing page and the public legal pages.
     Any other page goes to the landing page.

So nothing a reviewer does writes time, answers, completions, identity checks,
test attempts or certificates. Sign-ins and account changes are audit-logged.

Graded tests: the question banks are secure (16 TAC §84.501(d)) and are not
opened to a web login. The reviewer sees each test's length, time limit and pass
mark. The packet's sample-question-bank.md has sample questions with answers.
The chapter knowledge checks are course content and show in full.
"""
from __future__ import annotations

import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any, Callable, Optional

from starlette.requests import Request
from starlette.responses import HTMLResponse, JSONResponse, RedirectResponse

ROLE = "tdlr_reviewer"
LANDING = "/reviewer.html"
COURSE_PAGES = {"/read.html", "/lesson.html", "/adult-read.html"}
PUBLIC_PAGES = {"/", "/index.html", "/coming-soon.html", "/login.html", "/terms.html", "/privacy.html",
                "/refunds.html", "/contact.html", "/accessibility.html"}
BANNER_TAG = '<script src="/scripts/reviewer-banner.js"></script>'

# Routes that read or write nothing about the signed-in user.
PASS_THROUGH = {
    ("GET", "/api/health"), ("GET", "/api/provider"), ("GET", "/api/plans"),
    ("GET", "/api/legal/versions"), ("GET", "/api/auth/providers"),
    ("GET", "/api/compliance/config"),
    ("POST", "/api/login"), ("POST", "/api/logout"), ("POST", "/api/contact"),
}

# users alias `u`; one bound parameter: now (UTC, isoformat).
ACTIVE_SQL = (f"(u.role != '{ROLE}' OR EXISTS (SELECT 1 FROM reviewer_access ra WHERE ra.user_id = u.id "
              "AND ra.disabled_at IS NULL AND ra.expires_at > ?))")


def init_reviewer_schema(c: sqlite3.Connection) -> None:
    c.execute(
        """
        CREATE TABLE IF NOT EXISTS reviewer_access (
            user_id INTEGER PRIMARY KEY,
            created_at TEXT NOT NULL,
            created_by TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            disabled_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )


def is_reviewer(user) -> bool:
    return bool(user) and user["role"] == ROLE


def is_active(c: sqlite3.Connection, user_id: int) -> bool:
    return c.execute("SELECT 1 FROM reviewer_access WHERE user_id = ? AND disabled_at IS NULL AND expires_at > ?",
                     (user_id, datetime.utcnow().isoformat())).fetchone() is not None


# ---------------------------------------------------------------- fixed answers

def me_payload(user) -> dict[str, Any]:
    from backend import legal
    return {
        "user": {"id": user["id"], "email": user["email"], "name": user["name"], "role": ROLE,
                 "language": user["language"], "state": user["state"]},
        "progress": {"xp": 0, "level": 1, "streak": 0, "lastActiveDate": None, "drivesLogged": 0,
                     "totalDriveHours": 0, "completedLessons": [], "chapterMinutes": {}},
        "entitlements": [],
        "allowedTracks": ["adult", "teen"],
        "courseDeadlinePassed": False,
        "emailVerified": True,
        "needsLegalAcceptance": False,
        "legalVersions": {"terms": legal.TERMS_VERSION, "privacy": legal.PRIVACY_VERSION},
        "auth": {"hasPassword": True, "googleLinked": False},
        "adminMfa": None,
    }


def _timer_status(lesson_id: str) -> dict[str, Any]:
    return {"lesson_id": lesson_id, "required_seconds": 0, "accumulated_seconds": 0, "remaining_seconds": 0,
            "met": True, "unlocked": True, "locked_reason": None, "locked_module": None,
            "daily": {"day": None, "used_seconds": 0, "cap_seconds": None, "remaining_seconds": None,
                      "cap_reached": False},
            "break_required": False, "break_remaining_seconds": 0}


def _tick() -> dict[str, Any]:
    return {"ok": True, "credited_seconds": 0, "total_seconds": 0, "identity_pending": False, "paused": False,
            "flagged": [], "break_required": False, "break_remaining_seconds": 0, "daily_cap_reached": False,
            "daily": None, "recorded": False}


def _test(kind: str, module: Optional[int]) -> dict[str, Any]:
    from backend.compliance import config as cfg
    n = (cfg.ASSESSMENT_FINAL_QUESTIONS if kind == "final"
         else cfg.ASSESSMENT_MODULE1_QUESTIONS if module == 1 else cfg.ASSESSMENT_MODULE_QUESTIONS)
    return {"kind": kind, "module": module, "question_count": n,
            "time_limit_seconds": n * cfg.ASSESSMENT_SECONDS_PER_QUESTION,
            "seconds_per_question": cfg.ASSESSMENT_SECONDS_PER_QUESTION,
            "pass_pct": round(cfg.ASSESSMENT_PASS_THRESHOLD * 100),
            "attempts_used": 0, "failed_attempts": 0,
            "max_failed_attempts": cfg.ASSESSMENT_MAX_FAILED_ATTEMPTS,
            "attempts_remaining": cfg.ASSESSMENT_MAX_FAILED_ATTEMPTS,
            "passed": False, "score_pct": None, "passed_at": None,
            "can_start": False, "blocked_reason": "reviewer_preview",
            "missing_chapters": [], "review_required": [], "open_attempt": None}


def _tests() -> dict[str, Any]:
    from backend.compliance.assessments import MODULE_COUNT
    return {"modules": [_test("module", m) for m in range(1, MODULE_COUNT + 1)],
            "final": _test("final", None), "course_failed": False}


def _info(c: sqlite3.Connection, user) -> dict[str, Any]:
    """What the landing page shows besides the chapter lists."""
    from backend.compliance import config as cfg
    row = c.execute("SELECT expires_at FROM reviewer_access WHERE user_id = ?", (user["id"],)).fetchone()
    adult = cfg.profile("adult")
    return {"expires_at": row["expires_at"] if row else None, "teen_tests": _tests(),
            "adult_final": {"question_count": 2 * adult["final_questions_per_bank"],
                            "time_limit_seconds": 2 * adult["final_questions_per_bank"]
                            * cfg.ASSESSMENT_SECONDS_PER_QUESTION,
                            "pass_pct": round(adult["mastery_threshold"] * 100),
                            "max_failed_attempts": adult["final_max_failed_attempts"]}}


def _simulated(method: str, path: str, request: Request, user, db: Callable) -> Optional[Any]:
    """The answer for a call the course pages make, or None when it isn't one."""
    not_recorded = {"ok": True, "recorded": False}
    if method == "GET":
        if path == "/api/me":
            return me_payload(user)
        if path == "/api/reviewer/info":
            with db() as c:
                return _info(c, user)
        if path == "/api/compliance/timer/status":
            return _timer_status(request.query_params.get("lesson_id", "")[:16])
        if path == "/api/compliance/identity/status":
            return {"required": False, "seeded": True}
        if path == "/api/assessments/status":
            return _tests()
    elif method == "POST":
        if path == "/api/compliance/timer/tick":
            return _tick()
        if path in ("/api/compliance/media/start", "/api/compliance/media/progress",
                    "/api/compliance/media/confirm"):  # the required videos play; nothing is marked watched
            return {"started": False, "completed": False, "recorded": False}
        if path in ("/api/compliance/timer/event", "/api/compliance/spacedrep/attempt", "/api/me/profile",
                    "/api/quiz/answer", "/api/adult/quiz/answer", "/api/progress/lesson"):
            return not_recorded
        if path.startswith("/api/adult/chapters/") and path.endswith("/complete"):
            return not_recorded
    return None


# ---------------------------------------------------------------- middleware

def make_middleware(static_dir: Path, session_user: Callable, cookie_name: str, db: Callable):
    static_dir = Path(static_dir)
    no_store = {"Cache-Control": "no-store"}

    async def reviewer_guard(request: Request, call_next):
        path, method = request.url.path, request.method
        is_api = path.startswith("/api/")
        is_page = path == "/" or path.endswith(".html")
        token = request.cookies.get(cookie_name)
        if not (is_api or is_page) or method == "OPTIONS" or (not token and path != LANDING):
            return await call_next(request)
        user = session_user(token)
        if not is_reviewer(user):
            if path == LANDING:
                return (RedirectResponse("/login.html", status_code=302) if user is None
                        else JSONResponse(status_code=404, content={"detail": "Not Found"}))
            return await call_next(request)

        if is_api:
            if (method, path) in PASS_THROUGH:
                return await call_next(request)
            body = _simulated(method, path, request, user, db)
            # Nothing to ask a reviewer: identity.js treats null as "no question".
            if body is None and (method, path) != ("GET", "/api/compliance/identity/next"):
                return JSONResponse(status_code=403, content={"detail": {"error": "reviewer_read_only"}},
                                    headers=no_store)
            return JSONResponse(body, headers=no_store)

        if path in COURSE_PAGES or path == LANDING:
            page = (static_dir / path.lstrip("/")).read_text(encoding="utf-8")
            if path in COURSE_PAGES:
                head, sep, tail = page.rpartition("</body>")
                page = head + BANNER_TAG + "\n" + sep + tail
            return HTMLResponse(page, headers={**no_store, "X-Robots-Tag": "noindex"})
        if path in PUBLIC_PAGES:
            return await call_next(request)
        return RedirectResponse(LANDING, status_code=302)

    return reviewer_guard
