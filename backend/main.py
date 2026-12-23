"""APEX backend — FastAPI + SQLite, no external DB or auth service.

Run from project root:
    pip install -r backend/requirements.txt
    uvicorn backend.main:app --reload --port 8000

Serves the static frontend at /, plus API routes under /api/*.
"""
from __future__ import annotations

import hashlib
import hmac
import logging
import os
import secrets
import re
import sqlite3
import time
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import Cookie, Depends, FastAPI, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from backend.compliance.mastery import MASTERY_THRESHOLD, passes_mastery
import json as _stdlib_json
_CURRICULUM_MINUTES_PATH = Path(__file__).resolve().parent / "compliance" / "curriculum_minutes.json"
try:
    _CURRICULUM_MINUTES: dict[str, int] = _stdlib_json.loads(_CURRICULUM_MINUTES_PATH.read_text(encoding="utf-8"))
except FileNotFoundError:
    _CURRICULUM_MINUTES = {}

ROOT = Path(__file__).resolve().parent.parent  # project root (one up from backend/)
DB_PATH = Path(os.environ.get("APEX_DB_PATH", str(ROOT / "backend" / "apex.db")))
STATIC_DIR = ROOT / "frontend"  # frontend/ holds all HTML/JS/CSS
SESSION_COOKIE = "apex_sess"
SESSION_DAYS = 30

# --- Environment mode ------------------------------------------------------
# APEX_ENV: "production" (default) or "development". Controls everything that
# should NEVER ship publicly: debug routes, /docs, permissive CORS, no-cache
# headers, the simulated payment provider, the admin-unlock helper, etc.
# FAIL CLOSED: anything other than an explicit APEX_ENV=development (unset,
# empty, typo, "staging") is production. Local dev and tests set
# APEX_ENV=development explicitly (see README and backend/tests/conftest.py).
APEX_ENV = "development" if os.environ.get("APEX_ENV", "").strip().lower() == "development" else "production"
# Normalise the process env so modules that read os.environ themselves at call
# time (billing.SimulatedProvider, mailer) reach the same verdict.
os.environ["APEX_ENV"] = APEX_ENV
IS_PRODUCTION = APEX_ENV != "development"

# Optional error monitoring. Off unless SENTRY_DSN is set; never sends PII
# (no cookies, bodies, IPs or user emails), only stack traces.
if os.environ.get("SENTRY_DSN", "").strip():
    try:
        import sentry_sdk

        def _scrub(event, hint):
            req = event.get("request") or {}
            for k in ("cookies", "data", "headers", "query_string"):
                req.pop(k, None)
            event.pop("user", None)
            return event

        sentry_sdk.init(dsn=os.environ["SENTRY_DSN"].strip(), environment=APEX_ENV,
                        send_default_pii=False, traces_sample_rate=0.0, before_send=_scrub)
    except ImportError:  # pragma: no cover - sentry-sdk not installed
        pass

# Loud startup warnings for insecure production configs.
if IS_PRODUCTION:
    import warnings
    if os.environ.get("APEX_SECURE_COOKIE", "1") != "1":
        warnings.warn(
            "APEX_ENV=production but APEX_SECURE_COOKIE=0 — session cookies "
            "will be sent over HTTP too. Remove it behind HTTPS.",
            RuntimeWarning,
        )
    if os.environ.get("APEX_HSTS") != "1":
        warnings.warn(
            "APEX_ENV=production but APEX_HSTS!=1 — Strict-Transport-Security "
            "header is not being sent. Set APEX_HSTS=1 behind HTTPS.",
            RuntimeWarning,
        )
    if not os.environ.get("APEX_ALLOWED_ORIGINS"):
        warnings.warn(
            "APEX_ENV=production but APEX_ALLOWED_ORIGINS is unset — "
            "CORS will reject every real origin. Set it to your prod domain.",
            RuntimeWarning,
        )
    if not os.environ.get("APEX_PUBLIC_URL"):
        warnings.warn(
            "APEX_ENV=production but APEX_PUBLIC_URL is unset — password-reset "
            "and verification links cannot be built, and Google sign-in is off "
            "unless GOOGLE_REDIRECT_URI is set. Set it to https://your-domain.",
            RuntimeWarning,
        )


app = FastAPI(
    title="Goodlane Drivers Ed API",
    version="0.2.0",
    # Hide auto-generated API docs in production. Attackers use them to enumerate
    # endpoints; we don't need them public. Devs can still hit them locally.
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

# CORS — dev keeps loopback origins for local frontend dev servers; prod reads
# from APEX_ALLOWED_ORIGINS (comma-separated, e.g. "https://goodlane.com,https://www.goodlane.com").
def _cors_origins() -> list[str]:
    env = os.environ.get("APEX_ALLOWED_ORIGINS", "").strip()
    if env:
        return [o.strip() for o in env.split(",") if o.strip()]
    if IS_PRODUCTION:
        return []  # No fallback in prod — misconfig should hard-fail, not silently accept anything.
    return ["http://localhost:5173", "http://localhost:8000",
            "http://127.0.0.1:5173", "http://127.0.0.1:8000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- CSRF defence (Origin / Referer check) ----------
# The session cookie is SameSite=Lax, which already stops most cross-site
# POSTs. This is the second layer: a state-changing /api request that carries
# an Origin (or, failing that, a Referer) from another site is refused.
# Same-origin, APEX_ALLOWED_ORIGINS and APEX_PUBLIC_URL are allowed. A request
# with neither header (curl, server-to-server, the test client) is allowed:
# browsers always send Origin on cross-site fetch/form POSTs.
_CSRF_SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}


def _origin_of(url: str) -> Optional[str]:
    from urllib.parse import urlsplit
    try:
        p = urlsplit(url.strip())
    except ValueError:
        return None
    if not p.scheme or not p.netloc:
        return None
    return f"{p.scheme.lower()}://{p.netloc.lower()}"


def _trusted_origins() -> set[str]:
    out = {o.lower().rstrip("/") for o in _cors_origins()}
    pub = os.environ.get("APEX_PUBLIC_URL", "").strip()
    if pub and _origin_of(pub):
        out.add(_origin_of(pub))
    return out


def _csrf_origin_ok(request: Request) -> bool:
    origin = request.headers.get("origin")
    if origin is None or origin == "":
        ref = request.headers.get("referer")
        if not ref:
            return True  # non-browser client
        origin = _origin_of(ref)
        if origin is None:
            return False
    if origin == "null":
        return False  # sandboxed iframe / file:// / privacy-redirect: never trusted
    o = _origin_of(origin)
    if o is None:
        return False
    # Same origin: compare host[:port] with the Host header the browser sent.
    host = (request.headers.get("host") or "").lower()
    if host and o.split("://", 1)[1] == host:
        return True
    return o in _trusted_origins()


# Server-to-server webhooks: no browser, no session cookie; they authenticate
# by their own signature (payments_stripe.verify_signature).
_CSRF_EXEMPT_PATHS = {"/api/payments/stripe/webhook"}


# TDLR reviewer login (backend/reviewer.py): read-only, answers every call a
# reviewer makes. Registered first = innermost, so its answers still get the
# CSRF check and the security headers. session_user/db are defined further down.
from backend import reviewer as _reviewer
app.middleware("http")(_reviewer.make_middleware(
    STATIC_DIR, lambda token: session_user(token), SESSION_COOKIE, lambda: db()))


@app.middleware("http")
async def csrf_origin_guard(request: Request, call_next):
    if (request.method not in _CSRF_SAFE_METHODS
            and request.url.path.startswith("/api/")
            and request.url.path not in _CSRF_EXEMPT_PATHS
            and not _csrf_origin_ok(request)):
        return JSONResponse(status_code=403, content={"detail": "cross_site_request_blocked"})
    return await call_next(request)


# Until TDLR issues the licence the public sees only "Driving School Coming
# Soon" (16 TAC §84.80(d)-(e)). Registered before the header middleware so its
# responses get the same security headers.
from backend import prelaunch as _prelaunch
app.middleware("http")(_prelaunch.make_middleware(STATIC_DIR, IS_PRODUCTION))


# Security + cache headers. One pass:
#  - dev: no-cache everywhere (fast iteration)
#  - prod: HTML no-store (never stale auth), JS/CSS cacheable (perf)
#  - security headers always on
# script-src carries no 'unsafe-inline': each page's inline <script> blocks
# are allowed by sha256 (backend/csp_hashes.py). Hashed at startup; in
# development a page is re-hashed when its file changes.
from backend.csp_hashes import PageScriptHashes as _PageScriptHashes
_SCRIPT_HASHES = _PageScriptHashes(STATIC_DIR, live=not IS_PRODUCTION)


@app.middleware("http")
async def security_and_cache_headers(request: Request, call_next):
    response = await call_next(request)
    path = request.url.path
    _inline = _SCRIPT_HASHES.for_path(path)
    _inline = (" " + _inline) if _inline else ""

    if path.endswith(".html") or path == "/":
        # HTML always no-store — never risk stale auth state or a logged-out
        # user seeing a cached "logged in" view.
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    elif path.endswith((".js", ".css")):
        if IS_PRODUCTION:
            # Static assets: 1 hour cache with revalidation. Adjust with a
            # cache-buster query string (?v=…) when you ship a breaking change.
            response.headers["Cache-Control"] = "public, max-age=3600, must-revalidate"
        else:
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            response.headers["Pragma"] = "no-cache"
            response.headers["Expires"] = "0"

    # ---- Practice sim: the one page allowed to touch the camera ----
    # The global policy below disables the camera site-wide, which is correct
    # for every other page and silently blocks getUserMedia here — the browser
    # refuses before it even prompts. Rather than widen the policy for the
    # whole app, /practice.html gets its own headers granting exactly what the
    # on-device tracking needs and nothing else:
    #   camera=(self)          the camera, same-origin only, still no mic
    #   'wasm-unsafe-eval'     MediaPipe runs its models as WebAssembly
    #   cdn.jsdelivr.net       the tasks-vision ES module
    #   storage.googleapis.com the .task model weights (fetched at runtime)
    #   blob:                  the workers and object URLs the runtime creates
    # Note connect-src stays free of any endpoint of ours: the page has nothing
    # to upload, and this is one more thing standing between a webcam frame and
    # the network.
    if path == "/practice.html":
        response.headers.setdefault(
            "Permissions-Policy",
            "camera=(self), microphone=(), payment=(), usb=(), "
            "accelerometer=(), gyroscope=(), magnetometer=()",
        )
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; "
            "script-src 'self' 'wasm-unsafe-eval' "
            "https://unpkg.com https://cdn.jsdelivr.net" + _inline + "; "
            "style-src  'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src   'self' https://fonts.gstatic.com data:; "
            "img-src    'self' data: blob:; "
            "media-src  'self' blob: mediastream:; "
            "worker-src 'self' blob:; "
            "connect-src 'self' https://cdn.jsdelivr.net https://storage.googleapis.com; "
            "frame-src https://www.youtube-nocookie.com; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self'",
        )

    # ---- Always-on security headers ----
    # Disallow embedding APEX in someone else's iframe (clickjacking).
    response.headers.setdefault("X-Frame-Options", "DENY")
    # Stop browsers from MIME-sniffing responses.
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    # Don't leak referrer to other sites; only same-origin.
    response.headers.setdefault("Referrer-Policy", "same-origin")
    # Disable powerful browser APIs we don't use.
    response.headers.setdefault(
        "Permissions-Policy",
        "camera=(), microphone=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()",
    )
    # Content Security Policy:
    #   - default: only this origin
    #   - allow Three.js + R3F from unpkg.com (importmap)
    #   - Google Fonts CSS + font files
    #   - inline <script> blocks by sha256 only (no 'unsafe-inline', no inline
    #     on*= handlers); inline style attributes still allowed
    response.headers.setdefault(
        "Content-Security-Policy",
        "default-src 'self'; "
        # www.youtube.com: the YouTube IFrame API (iframe_api + widget script)
        # that reports required-video play progress (read.html).
        "script-src 'self' https://unpkg.com https://www.youtube.com" + _inline + "; "
        "style-src  'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src   'self' https://fonts.gstatic.com data:; "
        "img-src    'self' data:; "
        "connect-src 'self'; "
        "frame-src https://www.youtube-nocookie.com; "
            "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self'",
    )
    # Only enable HSTS in true HTTPS deployments. Toggled via env.
    if os.environ.get("APEX_HSTS") == "1":
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
    return response


# ---------- Rate limiter (in-memory token bucket per IP, per-route) ----------
# Defends /api/signup and /api/login from brute force. In-memory is fine for a
# single uvicorn worker; for multi-worker prod swap to Redis.
_rate_limit_buckets: dict[tuple[str, str], list[float]] = {}
_RATE_WINDOW_SEC = 60.0
_RATE_MAX_PER_WINDOW = 10  # 10 requests per minute per IP per route

def _client_ip(request: Request) -> str:
    # Honor a single hop of trusted proxy if APEX_TRUST_PROXY is set.
    if os.environ.get("APEX_TRUST_PROXY") == "1":
        fwd = request.headers.get("x-forwarded-for")
        if fwd:
            # The LAST entry is the one our own proxy appended; earlier entries
            # are client-controlled and would let anyone dodge the rate limit.
            return fwd.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"

def _check_rate_limit(request: Optional[Request], route_key: str, *,
                      limit: int = _RATE_MAX_PER_WINDOW, window: float = _RATE_WINDOW_SEC,
                      subject: Optional[str] = None) -> None:
    """Sliding-window limit. Keyed by client IP + route, or by `subject`
    (e.g. a normalised email) + route when given, for per-account throttles
    that an attacker can't dodge by rotating IPs."""
    ip = ("subj:" + subject) if subject is not None else _client_ip(request)
    now = time.time()
    key = (ip, route_key)
    bucket = _rate_limit_buckets.get(key, [])
    # Drop timestamps outside the window
    bucket = [t for t in bucket if now - t < window]
    if len(bucket) >= limit:
        # Optional: include a Retry-After header on the 429
        raise HTTPException(status_code=429, detail="Too many requests. Slow down.")
    bucket.append(now)
    _rate_limit_buckets[key] = bucket


def _cleanup_expired_sessions() -> None:
    """Best-effort: remove sessions past their expiry. Called from auth endpoints."""
    try:
        with db() as c:
            c.execute("DELETE FROM sessions WHERE expires_at < ?", (datetime.utcnow().isoformat(),))
    except Exception:
        pass


# Cookie security flag — on by default in production (HTTPS only); set
# APEX_SECURE_COOKIE=0 only for a non-HTTPS staging box.
SECURE_COOKIE = os.environ.get("APEX_SECURE_COOKIE", "1" if IS_PRODUCTION else "0") == "1"


# ---------- DB ----------

DB_BUSY_TIMEOUT_SEC = 5.0


def db() -> sqlite3.Connection:
    # 5-second timeout: if another writer holds the lock, wait instead of
    # returning "database is locked" immediately. Combined with WAL mode this
    # raises practical concurrency from ~1 writer at a time to hundreds of
    # readers + 1 writer with no contention, which is what we actually have
    # (heartbeat ticks are tiny writes; everything else is reads).
    conn = sqlite3.connect(DB_PATH, timeout=DB_BUSY_TIMEOUT_SEC, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")     # readers don't block writers
    conn.execute("PRAGMA synchronous = NORMAL")   # safe with WAL, ~3x faster
    conn.execute(f"PRAGMA busy_timeout = {int(DB_BUSY_TIMEOUT_SEC * 1000)}")
    return conn


@app.exception_handler(sqlite3.OperationalError)
async def _db_busy_handler(request: Request, exc: sqlite3.OperationalError):
    # A load test with 20 simultaneous tick writers occasionally outlasted the
    # busy timeout. That is transient contention, not a bug: tell the client to
    # retry (timer.js re-credits pending seconds on any 5xx) rather than 500.
    if "locked" in str(exc) or "busy" in str(exc):
        return JSONResponse(status_code=503, content={"detail": "busy_retry"},
                            headers={"Retry-After": "2"})
    raise exc


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with db() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                name TEXT,
                role TEXT DEFAULT 'teen',
                language TEXT DEFAULT 'en',
                state TEXT DEFAULT 'TX',
                date_of_birth TEXT,  -- ISO YYYY-MM-DD; required for new signups; nullable for legacy rows
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS progress (
                user_id INTEGER PRIMARY KEY,
                xp INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                streak INTEGER DEFAULT 0,
                last_active_date TEXT,
                drives_logged INTEGER DEFAULT 0,
                total_drive_hours REAL DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS completed_lessons (
                user_id INTEGER NOT NULL,
                lesson_id TEXT NOT NULL,
                minutes INTEGER DEFAULT 0,
                completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, lesson_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS chapter_minutes (
                user_id INTEGER NOT NULL,
                chapter_id TEXT NOT NULL,
                minutes INTEGER DEFAULT 0,
                PRIMARY KEY (user_id, chapter_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS game_scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                game_id TEXT NOT NULL,
                score INTEGER NOT NULL,
                accuracy REAL,
                duration_sec INTEGER,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_game_scores_user ON game_scores(user_id);
            CREATE INDEX IF NOT EXISTS idx_game_scores_game ON game_scores(game_id);

            CREATE TABLE IF NOT EXISTS drives (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                scenario TEXT NOT NULL,
                car_id TEXT NOT NULL,
                duration_sec INTEGER NOT NULL,
                distance_m REAL DEFAULT 0,
                top_speed REAL DEFAULT 0,
                checkpoints_hit INTEGER DEFAULT 0,
                checkpoints_total INTEGER DEFAULT 0,
                score INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_drives_user ON drives(user_id);

            CREATE TABLE IF NOT EXISTS user_settings (
                user_id INTEGER PRIMARY KEY,
                selected_car_id TEXT DEFAULT 'sedan-base',
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS shorts_watched (
                user_id INTEGER NOT NULL,
                short_id TEXT NOT NULL,
                completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, short_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS btw_drives (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                start_time TEXT,
                end_time TEXT,
                duration_min INTEGER NOT NULL,
                miles REAL DEFAULT 0,
                is_night INTEGER DEFAULT 0,
                weather TEXT,
                road_type TEXT,
                gps_start_lat REAL, gps_start_lng REAL,
                gps_end_lat REAL,   gps_end_lng REAL,
                gps_verified INTEGER DEFAULT 0,
                parent_name TEXT,
                parent_license TEXT,
                notes TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_btw_user ON btw_drives(user_id);

            CREATE TABLE IF NOT EXISTS topic_progress (
                user_id INTEGER NOT NULL,
                topic_id TEXT NOT NULL,
                shorts_watched TEXT DEFAULT '[]',   -- JSON list of short ids
                article_read INTEGER DEFAULT 0,
                quiz_score REAL DEFAULT 0,           -- 0.0 .. 1.0
                game_score INTEGER DEFAULT 0,
                drive_done INTEGER DEFAULT 0,
                completed INTEGER DEFAULT 0,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, topic_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_topic_progress_user ON topic_progress(user_id);

            -- Camera-graded practice drills (frontend/practice.html).
            -- Rubric outcomes ONLY. Inference runs on the student's device;
            -- no frame, image, or landmark is ever transmitted or stored.
            -- Deliberately separate from chapter_minutes: practice earns no
            -- 16 TAC §84.501 time credit.
            CREATE TABLE IF NOT EXISTS practice_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                drill_id TEXT NOT NULL,
                duration_sec INTEGER NOT NULL,
                maneuvers_total INTEGER DEFAULT 0,
                maneuvers_clean INTEGER DEFAULT 0,
                score INTEGER DEFAULT 0,
                max_score INTEGER DEFAULT 0,
                cv_mode TEXT NOT NULL DEFAULT 'keyboard',
                rubric_json TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_practice_user ON practice_sessions(user_id);
            """
        )
        # Idempotent column adds for users created before the schema change.
        # Safe to re-run: ALTER TABLE ADD COLUMN raises if the column exists,
        # we swallow that case. New databases already have the column from
        # the CREATE TABLE above.
        try:
            c.execute("ALTER TABLE users ADD COLUMN date_of_birth TEXT")
        except sqlite3.OperationalError:
            pass
        # Soft-delete marker. Accounts are anonymized, never hard-deleted, so the
        # course records 16 TAC §84.81 requires us to keep (3 years) survive.
        try:
            c.execute("ALTER TABLE users ADD COLUMN deleted_at TEXT")
        except sqlite3.OperationalError:
            pass

        # Compliance engine schemas (each module owns its own init function).
        from backend.compliance.audit import init_audit_schema
        from backend.compliance.timer import init_timer_schema
        from backend.compliance.identity import init_identity_schema
        from backend.compliance.multimedia import init_multimedia_schema
        from backend.compliance.lockouts import init_lockouts_schema
        from backend.compliance.spacedrep import init_spacedrep_schema
        from backend.billing import init_billing_schema
        init_audit_schema(c)
        init_timer_schema(c)
        init_identity_schema(c)
        from backend.compliance.accommodations import init_accommodations_schema
        init_accommodations_schema(c)
        init_multimedia_schema(c)
        init_lockouts_schema(c)
        from backend.compliance.quiz import init_quiz_schema
        init_quiz_schema(c)
        from backend.compliance.assessments import init_assessments_schema  # ENGINE
        init_assessments_schema(c)
        c.execute("CREATE TABLE IF NOT EXISTS practice_xp (user_id INTEGER NOT NULL, activity TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (user_id, activity, day))")
        init_spacedrep_schema(c)
        init_billing_schema(c)
        from backend.mailer import init_mailer_schema
        init_mailer_schema(c)
        from backend.family import init_family_schema
        from backend.drivelog import init_drivelog_schema
        init_family_schema(c)
        init_drivelog_schema(c)   # also migrates legacy btw_drives rows (category 'practice')
        from backend.payments_stripe import init_stripe_schema
        init_stripe_schema(c)
        from backend.contact import init_contact_schema
        init_contact_schema(c)
        _init_auth_schema(c)  # AUTH: users auth columns, session-hash migration, auth tables
        # RECORDS: certificates + completions, then retention LAST (it adds
        # retain_until to every student-record table and builds the trigger
        # that blocks deleting a user while records exist; keep it last).
        from backend.certificates import init_certificates_schema
        from backend.retention import init_retention_schema
        init_certificates_schema(c)
        init_retention_schema(c)
        from backend.adult import init_adult_schema
        init_adult_schema(c)
        _reviewer.init_reviewer_schema(c)


def _init_auth_schema(c: sqlite3.Connection) -> None:
    """AUTH workstream schema. Idempotent."""
    for ddl in (
        "ALTER TABLE users ADD COLUMN email_verified_at TEXT",
        "ALTER TABLE users ADD COLUMN google_sub TEXT",
        "ALTER TABLE sessions ADD COLUMN created_at TEXT",
    ):
        try:
            c.execute(ddl)
        except sqlite3.OperationalError:
            pass
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) "
              "WHERE google_sub IS NOT NULL")
    # sessions.token now holds SHA-256(token) as 64 hex chars; the raw token
    # lives only in the browser cookie. Legacy rows stored the raw
    # token_urlsafe(32) (43 chars): drop them, those users simply sign in again.
    c.execute("DELETE FROM sessions WHERE length(token) != 64")
    c.execute("CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)")
    from backend.legal import init_legal_schema
    from backend.auth_recovery import init_auth_recovery_schema
    from backend.auth_google import init_auth_google_schema
    init_legal_schema(c)
    init_auth_recovery_schema(c)
    init_auth_google_schema(c)
    from backend.admin_mfa import init_admin_mfa_schema
    init_admin_mfa_schema(c)  # sessions.mfa_verified_at + admin TOTP tables


init_db()


# ---------- Password hashing (PBKDF2-SHA256, stdlib only) ----------

# PBKDF2 iterations. OWASP 2023 recommends >=600k for PBKDF2-SHA256. Configurable
# via APEX_PBKDF2_ITERS so we can bump without a code change. Old hashes verify
# fine because verify_password() parses the iter count out of the stored string.
_PBKDF2_ITERS = max(200_000, int(os.environ.get("APEX_PBKDF2_ITERS", "600000")))


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    iters = _PBKDF2_ITERS
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iters)
    return f"pbkdf2_sha256${iters}${salt.hex()}${derived.hex()}"


def _dummy_hash() -> str:
    global _DUMMY_HASH
    if _DUMMY_HASH is None:
        _DUMMY_HASH = hash_password("timing-equalizer-not-a-real-password")
    return _DUMMY_HASH


# Accounts without a usable password (Google-only sign-up, anonymised deleted
# accounts) store a marker starting with "!". verify_password() rejects it
# without doing any work; callers that must not leak timing (login) run the
# dummy hash instead — see password_is_usable().
UNUSABLE_PASSWORD_PREFIX = "!"


def unusable_password() -> str:
    return UNUSABLE_PASSWORD_PREFIX + "unusable$" + secrets.token_hex(16)


def password_is_usable(stored: Optional[str]) -> bool:
    return bool(stored) and not stored.startswith(UNUSABLE_PASSWORD_PREFIX) \
        and stored.startswith("pbkdf2_sha256$")


def verify_password(password: str, stored: str) -> bool:
    if not password_is_usable(stored):
        return False
    try:
        scheme, iters_str, salt_hex, hash_hex = stored.split("$")
        if scheme != "pbkdf2_sha256":
            return False
        iters = int(iters_str)
        derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), iters)
        return hmac.compare_digest(derived.hex(), hash_hex)
    except Exception:
        return False


# ---------- Session helpers ----------

def hash_session_token(token: str) -> str:
    """Only SHA-256(token) is stored. A DB leak does not yield usable cookies.
    (The token is 256 bits of randomness, so a fast hash is the right tool.)"""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_session(user_id: int, c: Optional[sqlite3.Connection] = None) -> str:
    """Create a session and return the RAW token (for the cookie only)."""
    token = secrets.token_urlsafe(32)
    now = datetime.utcnow()
    expires = (now + timedelta(days=SESSION_DAYS)).isoformat()
    args = (hash_session_token(token), user_id, expires, now.isoformat())
    sql = "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
    if c is not None:
        c.execute(sql, args)
    else:
        with db() as conn:
            conn.execute(sql, args)
    return token


def revoke_session(token: Optional[str]) -> None:
    if token:
        with db() as c:
            c.execute("DELETE FROM sessions WHERE token = ?", (hash_session_token(token),))


def revoke_all_sessions(c: sqlite3.Connection, user_id: int) -> None:
    c.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))


def rotate_session(response: Response, user_id: int, old_token: Optional[str] = None,
                   *, revoke_all: bool = False) -> str:
    """Issue a fresh session (new cookie) and kill the old one — or every
    session of the user when `revoke_all`. Call on login, on any privilege
    change (role/link change) and on password change, so a token captured
    before the change is worthless afterwards."""
    with db() as c:
        if revoke_all:
            revoke_all_sessions(c, user_id)
        elif old_token:
            c.execute("DELETE FROM sessions WHERE token = ?", (hash_session_token(old_token),))
        token = create_session(user_id, c)
    _set_session_cookie(response, token)
    return token


_DUMMY_HASH = None  # set lazily below once hash_password exists


def session_user(token: Optional[str]) -> Optional[sqlite3.Row]:
    if not token or len(token) > 256:
        return None
    # Admin 2FA (backend/admin_mfa.py): an admin whose session has not passed
    # TOTP yet ("mfa_pending") is reported with role 'admin_mfa_pending', so
    # every `role == "admin"` check in the app fails closed until it does.
    # The computed `role` column comes FIRST: sqlite3.Row returns the first
    # column of a given name, so row["role"] (and dict(row)) see it, not u.role.
    # `account_role` is the stored role; `session_mfa_verified_at` the session's.
    now = datetime.utcnow().isoformat()
    with db() as c:
        row = c.execute(
            "SELECT CASE WHEN u.role = 'admin' AND s.mfa_verified_at IS NULL AND ? "
            "THEN 'admin_mfa_pending' ELSE u.role END AS role, u.*, "
            "u.role AS account_role, s.mfa_verified_at AS session_mfa_verified_at "
            "FROM users u JOIN sessions s ON s.user_id = u.id "
            "WHERE s.token = ? AND s.expires_at > ? AND u.deleted_at IS NULL "
            f"AND {_reviewer.ACTIVE_SQL}",  # reviewer access that ended = signed out
            (1 if ADMIN_MFA_REQUIRED else 0, hash_session_token(token), now, now),
        ).fetchone()
    return row


# Admins must pass TOTP each session before any admin power applies. There is
# deliberately no env var for this: only the test suite flips it (conftest.py)
# so tests of other features can act as an admin without enrolling.
ADMIN_MFA_REQUIRED = True


def require_user(apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE)) -> sqlite3.Row:
    user = session_user(apex_sess)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    if _reviewer.is_reviewer(user):  # second lock behind the reviewer middleware
        raise HTTPException(status_code=403, detail={"error": "reviewer_read_only"})
    return user


def require_admin(apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE)) -> sqlite3.Row:
    user = session_user(apex_sess)
    if not user or user["account_role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    if user["role"] != "admin":  # admin account, but TOTP not enrolled + verified this session
        raise HTTPException(status_code=403, detail="admin_2fa_required")
    return user


def _require_track(track: str):
    """Dependency factory: 402 Payment Required if the user's entitlements don't
    include `track`. Admins bypass (so support/QA can inspect any content)."""
    import backend.billing as _billing

    def dep(user: sqlite3.Row = Depends(require_user)) -> sqlite3.Row:
        if user["role"] == "admin":
            return user
        # The teen course is for the student's own account. A parent account
        # holding the PTDE bundle must not be able to take (or complete) the
        # student course for them, and the age gate below only applies to teens.
        if track == "teen" and user["role"] != "teen":
            raise HTTPException(status_code=403, detail={"error": "student_account_required"})
        with db() as c:
            tracks = _billing.allowed_tracks(c, user["id"])
        if track not in tracks:
            raise HTTPException(status_code=402, detail={"error": "not_entitled", "required_track": track})
        if track == "teen":
            # Contract completion deadline (+ any extension) passed: content closed.
            with db() as c:
                ended = _billing.course_deadline_passed(c, user["id"])
            if ended:
                raise HTTPException(status_code=403, detail={"error": "course_deadline_passed", "end_date": ended})
        return user
    return dep


require_teen = _require_track("teen")
require_parent = _require_track("parent")
require_adult = _require_track("adult")   # adult six-hour course (backend/adult.py)


# ---------- Schemas ----------

# A short blocklist of the most common weak passwords. We reject these even if
# they pass the length check, so a determined typo like "password11" still
# bounces. Full lists are huge; this catches the obvious offenders without
# shipping a megabyte of strings.
_WEAK_PASSWORDS: set[str] = {
    "password", "password1", "password12", "password123", "password1234",
    "12345678", "123456789", "1234567890", "qwerty123", "qwertyuiop",
    "letmein123", "iloveyou1", "admin1234", "welcome123", "monkey1234",
    "abc12345", "iloveyou123", "trustno1234", "sunshine1", "princess1",
    "football1", "baseball1", "michael12", "ninja1234", "azerty1234",
    "dragon1234", "master1234", "shadow1234", "qazwsxedc", "1q2w3e4r5t",
}


def _password_check(pw: str) -> Optional[str]:
    """Return an error message if pw violates the rules, else None."""
    if len(pw) < 10:
        return "Password must be at least 10 characters."
    if pw.lower() in _WEAK_PASSWORDS:
        return "That password is too common. Pick something less guessable."
    # Reject all-digits / all-letters passwords (low entropy)
    if pw.isdigit() or pw.isalpha():
        return "Mix letters and numbers (or symbols) — no all-letters or all-digits."
    return None


class SignupIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
    name: Optional[str] = Field(default=None, max_length=80)
    role: Optional[str] = Field(default="teen", pattern="^(teen|parent|adult)$")
    language: Optional[str] = Field(default="en", pattern="^(en|es)$")
    date_of_birth: date  # COPPA + TX teen-ed age gate; required on every new account.
    # Server-recorded legal acceptance (backend/legal.py). Must be true and
    # name the CURRENT Terms/Privacy version the user was shown.
    accept_terms: bool = False
    terms_version: Optional[str] = Field(default=None, max_length=20)


def _age_gate(dob: date, role: str) -> None:
    """COPPA + TX teen-ed age gate, shared by password signup and the Google
    finish-account step. Raises 422 with a user-facing message."""
    today = datetime.utcnow().date()
    if dob > today:
        raise HTTPException(status_code=422, detail="Date of birth cannot be in the future.")
    # Exact age in whole years (birthday-aware), not days // 365.
    age_yrs = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    if age_yrs < 13:
        # Hard-decline. Goodlane does not collect or process data for under-13.
        raise HTTPException(status_code=422, detail="Goodlane is not available for users under 13.")
    if age_yrs < 18 and role == "parent":
        raise HTTPException(
            status_code=422,
            detail="Parent accounts are for adults 18 or older. Students should sign up as a student.",
        )
    if role == "adult":
        # Adult learner (18+): takes the six-hour adult course on their own
        # account. Fails closed until the course is approved and switched on.
        if age_yrs < 18:
            raise HTTPException(
                status_code=422,
                detail="Adult learner accounts are for people 18 or older. Students under 18 should sign up as a student.",
            )
        from backend.billing import adult_plan_available
        if not adult_plan_available():
            raise HTTPException(status_code=409, detail="The adult course is not open yet.")
    if age_yrs < 14 and role == "teen":
        raise HTTPException(
            status_code=422,
            detail="Texas teen driver education requires you to be at least 14. "
                   "Please come back on your 14th birthday.",
        )


class PasswordChangeIn(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=10, max_length=128)


class AccountDeleteIn(BaseModel):
    # Re-authentication: the password, or (accounts with no usable password,
    # e.g. Google-only) a session under 10 minutes old + the account email.
    password: Optional[str] = Field(default=None, max_length=128)
    email: Optional[str] = Field(default=None, max_length=254)
    confirm: str = Field(min_length=1, max_length=20)  # must be the literal "DELETE"


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class CompleteLessonIn(BaseModel):
    lesson_id: str = Field(min_length=1, max_length=20, pattern=r"^[A-Za-z0-9_.\-:]+$")
    minutes: int = Field(default=0, ge=0, le=120)
    xp: int = Field(default=50, ge=0, le=200)


class GameScoreIn(BaseModel):
    game_id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")
    score: int = Field(ge=0, le=100000)
    accuracy: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    duration_sec: Optional[int] = Field(default=None, ge=0, le=3600)


class DriveIn(BaseModel):
    scenario: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")
    car_id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")
    duration_sec: int = Field(ge=0, le=3600)
    distance_m: float = Field(default=0, ge=0, le=100_000)
    top_speed: float = Field(default=0, ge=0, le=500)
    checkpoints_hit: int = Field(default=0, ge=0, le=100)
    checkpoints_total: int = Field(default=0, ge=0, le=100)
    score: int = Field(default=0, ge=0, le=100_000)


class PracticeCheckIn(BaseModel):
    """One graded rubric row. `na` means the camera could not observe it — it is
    scored as neither a pass nor a fail (see frontend/scripts/cv/rubric.js)."""
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_]+$")
    status: Literal["pass", "fail", "na"]
    points: int = Field(ge=0, le=1000)


class PracticeSessionIn(BaseModel):
    """Result of one camera-graded practice drill.

    Numbers only, and `extra="forbid"` keeps it that way: there is no field
    here that could carry an image, a video frame, or a landmark, and an
    attempt to add one is rejected rather than silently stored. Inference
    happens entirely in the student's browser.
    """
    model_config = ConfigDict(extra="forbid")

    drill_id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")
    duration_sec: int = Field(ge=0, le=7200)
    maneuvers_total: int = Field(default=0, ge=0, le=200)
    maneuvers_clean: int = Field(default=0, ge=0, le=200)
    score: int = Field(default=0, ge=0, le=100_000)
    max_score: int = Field(default=0, ge=0, le=100_000)
    cv_mode: Literal["full", "pose_only", "keyboard"] = "keyboard"
    rubric: list[PracticeCheckIn] = Field(default_factory=list, max_length=200)


class CarSelectIn(BaseModel):
    car_id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")


class ShortWatchedIn(BaseModel):
    short_id: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9_\-]+$")


class TopicProgressIn(BaseModel):
    # All optional; absence = leave unchanged. Server merges field-by-field
    # and validates the gate sequence (can't game a drive done if quiz fails).
    short_id: Optional[str]    = Field(default=None, max_length=80, pattern=r"^[a-z0-9_\-]+$")
    article_read: Optional[bool] = None
    quiz_score:   Optional[float] = Field(default=None, ge=0.0, le=1.0)
    game_score:   Optional[int]   = Field(default=None, ge=0, le=100_000)
    drive_done:   Optional[bool] = None


# Authoritative car catalog. Frontend mirrors this in cars.js but the server
# enforces level-based unlock when a user tries to select one.
CAR_CATALOG = [
    {"id": "sedan-base",     "name": "Origin Sedan",  "class": "A",  "level": 1,  "topSpeed": 120, "accel": 8.5, "color": "#9ca3af"},
    {"id": "coupe-sport",    "name": "Vector Coupe",  "class": "B",  "level": 5,  "topSpeed": 180, "accel": 6.5, "color": "#00d4ff"},
    {"id": "super-mint",     "name": "Mint Apex",     "class": "S",  "level": 10, "topSpeed": 240, "accel": 4.2, "color": "#00f5a0"},
    {"id": "hyper-cyan",     "name": "Hyper One",     "class": "S+", "level": 15, "topSpeed": 290, "accel": 3.0, "color": "#22d3ee"},
    {"id": "f1-prototype",   "name": "Prototype X",   "class": "F1", "level": 20, "topSpeed": 340, "accel": 2.2, "color": "#ffb020"},
    {"id": "concept-exotic", "name": "Concept Z",     "class": "X",  "level": 25, "topSpeed": 400, "accel": 1.8, "color": "#ff3b5c"},
]
CAR_BY_ID = {c["id"]: c for c in CAR_CATALOG}


# ---------- Helpers ----------

def serialize_user(u: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": u["id"],
        "email": u["email"],
        "name": u["name"],
        "role": u["role"],
        "language": u["language"],
        "state": u["state"],
    }


def get_or_create_progress(user_id: int) -> sqlite3.Row:
    with db() as c:
        row = c.execute("SELECT * FROM progress WHERE user_id = ?", (user_id,)).fetchone()
        if not row:
            c.execute("INSERT INTO progress (user_id) VALUES (?)", (user_id,))
            row = c.execute("SELECT * FROM progress WHERE user_id = ?", (user_id,)).fetchone()
    return row


def serialize_progress(user_id: int) -> dict[str, Any]:
    p = get_or_create_progress(user_id)
    with db() as c:
        completed = [r["lesson_id"] for r in c.execute(
            "SELECT lesson_id FROM completed_lessons WHERE user_id = ? ORDER BY completed_at", (user_id,)).fetchall()]
        chapter_min = {r["chapter_id"]: r["minutes"] for r in c.execute(
            "SELECT chapter_id, minutes FROM chapter_minutes WHERE user_id = ?", (user_id,)).fetchall()}
    return {
        "xp": p["xp"],
        "level": p["level"],
        # A streak is live only if the last active day is today or yesterday.
        "streak": p["streak"] if p["last_active_date"] in (
            datetime.utcnow().date().isoformat(),
            (datetime.utcnow().date() - timedelta(days=1)).isoformat()) else 0,
        "lastActiveDate": p["last_active_date"],
        "drivesLogged": p["drives_logged"],
        "totalDriveHours": p["total_drive_hours"],
        "completedLessons": completed,
        "chapterMinutes": chapter_min,
    }


# ---------- Auth routes ----------

def _set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        SESSION_COOKIE, token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        samesite="lax",
        secure=SECURE_COOKIE,  # set APEX_SECURE_COOKIE=1 in HTTPS production
    )


@app.post("/api/signup")
def signup(payload: SignupIn, request: Request, response: Response):
    _check_rate_limit(request, "signup")
    _cleanup_expired_sessions()
    # Reject weak/common passwords on top of the length check.
    pw_err = _password_check(payload.password)
    if pw_err:
        raise HTTPException(status_code=422, detail=pw_err)

    # Server-recorded legal acceptance: must accept the CURRENT versions.
    from backend import legal as _legal
    _legal.require_current_acceptance(payload.accept_terms, payload.terms_version)

    # COPPA + TX teen-ed age gate. Reject under-13 always (COPPA); reject
    # under-14 teen-ed signups (TX eligibility floor); parents must be 18+.
    role = payload.role or "teen"   # pattern-restricted to teen|parent|adult: admin can't be self-assigned
    dob = payload.date_of_birth
    _age_gate(dob, role)

    # Normalize email (case-insensitive lookups)
    email = payload.email.lower().strip()
    with db() as c:
        existing = c.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
        if existing:
            # Generic message, not "email taken" — reduces account enumeration.
            raise HTTPException(status_code=409, detail="Could not create account.")
        cur = c.execute(
            "INSERT INTO users (email, password_hash, name, role, language, date_of_birth) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (email, hash_password(payload.password), (payload.name or "").strip() or None,
             role, payload.language or "en", dob.isoformat()),
        )
        user_id = cur.lastrowid
        c.execute("INSERT INTO progress (user_id) VALUES (?)", (user_id,))
        _legal.record_acceptance(c, user_id, request, source="signup")
        user = c.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        from backend.compliance.audit import log_event
        log_event(c, user_id, "auth_signup", None, {"ip": _client_ip(request), "method": "password"})
        token = create_session(user_id, c)
    _set_session_cookie(response, token)
    # Verification email. Failure to send never blocks signup: /api/me reports
    # emailVerified=false and Settings offers "resend".
    from backend import auth_recovery as _recovery
    _recovery.send_verification_email(user_id, request)
    return {"user": serialize_user(user), "progress": serialize_progress(user["id"])}


@app.post("/api/login")
def login(payload: LoginIn, request: Request, response: Response,
          apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE)):
    _check_rate_limit(request, "login")
    email = payload.email.lower().strip()
    # Per-account throttle too, so rotating IPs doesn't buy unlimited guesses.
    _check_rate_limit(None, "login_acct", limit=10, window=300.0, subject=email)
    _cleanup_expired_sessions()
    with db() as c:
        user = c.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
        reviewer_ended = _reviewer.is_reviewer(user) and not _reviewer.is_active(c, user["id"])
    usable = (bool(user) and not user["deleted_at"] and password_is_usable(user["password_hash"])
              and not reviewer_ended)
    if not usable:
        # Unknown email, deleted account or Google-only account: do the same
        # PBKDF2 work so response time doesn't reveal which.
        verify_password(payload.password, _dummy_hash())
    if not usable or not verify_password(payload.password, user["password_hash"]):
        # Same message regardless of which field is wrong (no account enumeration).
        if user:
            try:
                from backend.compliance.audit import log_event
                with db() as c:
                    log_event(c, user["id"], "auth_login_fail", None, {"ip": _client_ip(request)})
            except Exception:  # never block sign-in/out on audit, but don't hide it
                logging.getLogger("goodlane.audit").exception("audit log_event failed: %s", "auth_login_fail")
        raise HTTPException(status_code=401, detail="Invalid email or password")
    # Rotate: whatever session cookie the browser held before (possibly planted
    # by an attacker — session fixation) is dropped and a fresh one issued.
    rotate_session(response, user["id"], apex_sess)
    from backend.compliance.audit import log_event
    with db() as c:
        log_event(c, user["id"], "auth_login_ok", None, {"ip": _client_ip(request), "method": "password"})
    if _reviewer.is_reviewer(user):  # no progress row for a reviewer
        return _reviewer.me_payload(user)
    return {"user": serialize_user(user), "progress": serialize_progress(user["id"])}


# ---------- Account / privacy routes ----------

class ProfileIn(BaseModel):
    name: Optional[str] = Field(default=None, max_length=80)
    language: Optional[str] = Field(default=None, pattern="^(en|es)$")


@app.post("/api/me/profile")
def update_profile(payload: ProfileIn, request: Request,
                   user: sqlite3.Row = Depends(require_user)):
    """Update name and/or language. Email is locked (KYC for the cert)."""
    fields, args = [], []
    if payload.name is not None:
        clean = payload.name.strip()
        if not clean:
            raise HTTPException(status_code=422, detail="Name cannot be empty.")
        fields.append("name = ?"); args.append(clean)
    if payload.language is not None:
        fields.append("language = ?"); args.append(payload.language)
    if not fields:
        return {"ok": True, "changed": False}
    args.append(user["id"])
    with db() as c:
        c.execute(f"UPDATE users SET {', '.join(fields)} WHERE id = ?", args)
    return {"ok": True, "changed": True}


@app.post("/api/me/password")
def change_password(payload: PasswordChangeIn, request: Request, response: Response,
                    apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE),
                    user: sqlite3.Row = Depends(require_user)):
    """Change password. Verifies the current password, enforces strength rules,
    revokes EVERY session of this user and issues this browser a fresh one
    (rotation). Defends against a stolen-cookie attacker who can't change pw.
    Accounts without a password (Google-only) set one via the reset email."""
    _check_rate_limit(request, "password_change")
    _check_rate_limit(None, "password_change_acct", limit=10, window=600.0, subject=str(user["id"]))
    if not password_is_usable(user["password_hash"]):
        raise HTTPException(status_code=409, detail="no_password_set")
    if not verify_password(payload.current_password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect.")
    pw_err = _password_check(payload.new_password)
    if pw_err:
        raise HTTPException(status_code=422, detail=pw_err)
    if verify_password(payload.new_password, user["password_hash"]):
        raise HTTPException(status_code=422, detail="New password must differ from current one.")
    new_hash = hash_password(payload.new_password)
    with db() as c:
        c.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, user["id"]))
        from backend.compliance.audit import log_event
        log_event(c, user["id"], "auth_password_changed", None, {"ip": _client_ip(request)})
    rotate_session(response, user["id"], apex_sess, revoke_all=True)
    return {"ok": True}


@app.post("/api/me/sessions/signout-all")
def signout_all(request: Request, response: Response,
                user: sqlite3.Row = Depends(require_user)):
    """Drop every session for this user (including the current one). The browser
    is signed out everywhere. Use after a suspected compromise."""
    with db() as c:
        c.execute("DELETE FROM sessions WHERE user_id = ?", (user["id"],))
        try:
            from backend.compliance.audit import log_event
            log_event(c, user["id"], "auth_signout_all", None, {"ip": _client_ip(request)})
        except Exception:  # never block sign-in/out on audit, but don't hide it
            logging.getLogger("goodlane.audit").exception("audit log_event failed: %s", "auth_signout_all")
    response.delete_cookie(SESSION_COOKIE, samesite="lax", secure=SECURE_COOKIE, httponly=True)
    return {"ok": True}


@app.get("/api/me/export")
def export_my_data(user: sqlite3.Row = Depends(require_user)):
    """Return everything we have about this user as a single JSON document.
    Used by the Settings → "Download my data" button. Mirrors what a TDLR
    auditor or a curious student could reasonably ask to see."""
    uid = user["id"]
    with db() as c:
        def rows(q: str, *args):
            return [dict(r) for r in c.execute(q, args).fetchall()]
        data = {
            "user": serialize_user(user),
            "progress": serialize_progress(uid),
            "completed_lessons": rows("SELECT lesson_id, minutes, completed_at FROM completed_lessons WHERE user_id = ?", uid),
            "chapter_minutes":   rows("SELECT chapter_id, minutes FROM chapter_minutes WHERE user_id = ?", uid),
            "chapter_seconds":   rows("SELECT chapter_id, seconds, updated_at FROM chapter_seconds WHERE user_id = ?", uid),
            "topic_progress":    rows("SELECT topic_id, shorts_watched, article_read, quiz_score, game_score, drive_done, completed, updated_at FROM topic_progress WHERE user_id = ?", uid),
            "drives":            rows("SELECT scenario, car_id, duration_sec, distance_m, top_speed, checkpoints_hit, checkpoints_total, score, created_at FROM drives WHERE user_id = ?", uid),
            "game_scores":       rows("SELECT game_id, score, accuracy, duration_sec, created_at FROM game_scores WHERE user_id = ?", uid),
            "btw_drives":        rows("SELECT date, start_time, end_time, duration_min, miles, is_night, weather, road_type, gps_verified, parent_name, parent_license, notes, created_at FROM btw_drives WHERE user_id = ?", uid),
            "shorts_watched":    rows("SELECT short_id, completed_at FROM shorts_watched WHERE user_id = ?", uid),
            "audit_events":      rows("SELECT event_type, lesson_id, payload_json, occurred_at FROM audit_events WHERE user_id = ?", uid),
        }
        # RECORDS: the student's own graded, identity, lockout, attendance and
        # certificate records (identity answers excluded).
        from backend.records import self_export_extras
        data.update(self_export_extras(c, uid))
        # A release of records is logged; if the log write fails, no release.
        from backend.compliance.audit import log_event
        log_event(c, uid, "data_exported")
    return JSONResponse(
        content=_stdlib_json.loads(_stdlib_json.dumps(data, default=str)),
        headers={"Content-Disposition": f'attachment; filename="goodlane-data-{uid}.json"'},
    )


@app.post("/api/me/delete")
def delete_my_account(payload: AccountDeleteIn, request: Request, response: Response,
                      apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE),
                      user: sqlite3.Row = Depends(require_user)):
    """Close the account (16 TAC §84.81: records are kept 3 years from the
    last transaction, so nothing is hard-deleted). Requires the current
    password + the literal "DELETE" as a typo-guard. backend/retention.py
    close_account(): ends access and signs out everywhere; keeps every record
    §84.81 / §84.501(e) requires, with the legal name sealed (not anonymised);
    erases data no rule requires (games, XP, settings, sim drives); schedules
    the full purge for last transaction + 3 years + 1 day. The closure is
    audit-logged and is not done if the log write fails."""
    if payload.confirm.strip().upper() != "DELETE":
        raise HTTPException(status_code=422, detail='Type DELETE to confirm.')
    if password_is_usable(user["password_hash"]):
        if not verify_password(payload.password or "", user["password_hash"]):
            raise HTTPException(status_code=401, detail="Incorrect password.")
    else:
        # No password to check (Google-only): a fresh sign-in (< 10 min) plus
        # typing the account email stands in for it.
        with db() as c:
            sess = c.execute("SELECT created_at FROM sessions WHERE token = ?",
                             (hash_session_token(apex_sess or ""),)).fetchone()
        fresh = bool(sess and sess["created_at"]) and \
            datetime.fromisoformat(sess["created_at"]) > datetime.utcnow() - timedelta(minutes=10)
        if not fresh:
            raise HTTPException(status_code=401, detail={"error": "reauth_required",
                                                         "hint": "Sign in again, then delete within 10 minutes."})
        if (payload.email or "").strip().lower() != (user["email"] or "").strip().lower():
            raise HTTPException(status_code=422, detail={"error": "email_mismatch"})
    from backend.retention import close_account
    with db() as c:
        result = close_account(c, user["id"], _client_ip(request))
    response.delete_cookie(SESSION_COOKIE, samesite="lax", secure=SECURE_COOKIE, httponly=True)
    return {"ok": True, "purge_after": result["purge_after"]}


@app.post("/api/logout")
def logout(response: Response, apex_sess: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE)):
    revoke_session(apex_sess)
    # Match the original cookie attributes when deleting so Set-Cookie actually clears it.
    response.delete_cookie(SESSION_COOKIE, samesite="lax", secure=SECURE_COOKIE, httponly=True)
    return {"ok": True}


@app.get("/api/me")
def me(user: sqlite3.Row = Depends(require_user)):
    import backend.billing as _billing
    from backend import legal as _legal
    with db() as c:
        skus = _billing.active_skus(c, user["id"])
        tracks = sorted(_billing.allowed_tracks(c, user["id"]))
        deadline_passed = _billing.course_deadline_passed(c, user["id"])
        needs_legal = _legal.needs_acceptance(c, user["id"])
    # Never include password_hash, google_sub, session or reset tokens here.
    return {
        "user": serialize_user(user),
        "progress": serialize_progress(user["id"]),
        "entitlements": skus,
        "allowedTracks": tracks,
        "courseDeadlinePassed": deadline_passed,
        "emailVerified": bool(user["email_verified_at"]),
        "needsLegalAcceptance": needs_legal,
        "legalVersions": {"terms": _legal.TERMS_VERSION, "privacy": _legal.PRIVACY_VERSION},
        "auth": {
            "hasPassword": password_is_usable(user["password_hash"]),
            "googleLinked": bool(user["google_sub"]),
        },
        # Admin accounts only: TOTP state (role reads 'admin_mfa_pending' until verified).
        "adminMfa": _admin_mfa_status(user),
    }


def _admin_mfa_status(user: sqlite3.Row) -> Optional[dict[str, Any]]:
    if user["account_role"] != "admin":
        return None
    from backend.admin_mfa import status_for
    with db() as c:
        return status_for(c, user)


# ---------- Progress routes ----------

@app.post("/api/progress/lesson")
def complete_lesson(payload: CompleteLessonIn, user: sqlite3.Row = Depends(require_teen)):
    today = datetime.utcnow().date().isoformat()
    # Anti-skip enforcement per 16 TAC SS 84.501: the chapter cannot be marked
    # complete until the student has accumulated the curriculum minimum.
    # Source of truth is chapter_seconds (populated by /api/compliance/timer/tick).
    # Only real chapters can be completed, only in course order, and the
    # minutes/XP recorded are derived on the server — the client's `minutes`
    # and `xp` fields are ignored (kept in the schema for old clients).
    from backend.compliance.timer import unlock_state
    floor_min = _CURRICULUM_MINUTES.get(payload.lesson_id)
    if floor_min is None:
        raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
    with db() as c:
        row = c.execute(
            "SELECT seconds FROM chapter_seconds WHERE user_id = ? AND chapter_id = ?",
            (user["id"], payload.lesson_id),
        ).fetchone()
        # Order, module-assessment gate, course failure (ENGINE: timer.unlock_state).
        lock = unlock_state(c, user["id"], payload.lesson_id)
        already = c.execute(
            "SELECT 1 FROM completed_lessons WHERE user_id = ? AND lesson_id = ?",
            (user["id"], payload.lesson_id),
        ).fetchone() is not None
    if not lock["unlocked"]:
        raise HTTPException(status_code=409, detail={
            "error": "chapter_locked", "reason": lock["reason"], "module": lock["module"]})
    # Identity (16 TAC §84.501(c)): no completing while a check is unanswered,
    # and a module's last chapter can't be completed until the student has
    # answered at least one personal-validation question in that module.
    from backend.compliance.identity import has_pending_challenge, is_seeded, module_validated
    from backend.compliance.timer import chapter_order
    module = payload.lesson_id.split(".", 1)[0]
    module_ids = [cid for cid in chapter_order() if cid.split(".", 1)[0] == module]
    with db() as c:
        pending = has_pending_challenge(c, user["id"])
        needs_validation = (module_ids and module_ids[-1] == payload.lesson_id
                            and not module_validated(c, user["id"], module))
        seeded = is_seeded(c, user["id"])
    if pending:
        raise HTTPException(status_code=409, detail={"error": "identity_check_pending"})
    if needs_validation:
        # A student who never set up their questions can't be asked one; tell
        # the UI to send them to identity-setup.html (then a check is served).
        raise HTTPException(status_code=409, detail={
            "error": "identity_check_required" if seeded else "identity_setup_required"})
    # Required videos (Educ. Code §1001.109, POI-DE 11.1.5(A)): watched first.
    from backend.compliance.multimedia import missing_required_media
    with db() as c:
        missing_media = missing_required_media(c, user["id"], payload.lesson_id)
    if missing_media:
        raise HTTPException(status_code=409, detail={
            "error": "required_video_not_watched", "media": missing_media})
    have_seconds = int(row["seconds"]) if row else 0
    if have_seconds < floor_min * 60:
        raise HTTPException(
            status_code=409,
            detail={
                "error": "minutes_under_floor",
                "required_seconds": floor_min * 60,
                "have_seconds": have_seconds,
            },
        )
    if already:
        return serialize_progress(user["id"])
    # Mastery: the server must have recorded >=70% on this chapter's graded
    # questions (POI-DE / §84.501(d)). Answers are graded in /api/quiz/answer.
    from backend.compliance.quiz import chapter_score
    with db() as c:
        score = chapter_score(c, user["id"], payload.lesson_id)
    if not score["passed"]:
        raise HTTPException(status_code=409, detail={"error": "quiz_not_passed", **score})
    minutes = have_seconds // 60
    with db() as c:
        c.execute(
            "INSERT OR IGNORE INTO completed_lessons (user_id, lesson_id, minutes) VALUES (?, ?, ?)",
            (user["id"], payload.lesson_id, minutes),
        )
        c.execute(
            "INSERT INTO chapter_minutes (user_id, chapter_id, minutes) VALUES (?, ?, ?) "
            "ON CONFLICT(user_id, chapter_id) DO UPDATE SET minutes = excluded.minutes",
            (user["id"], payload.lesson_id, minutes),
        )
        # Not wrapped in try/except: a chapter completion without its audit
        # record must not be saved (16 TAC §84.501(e)). A failure here rolls
        # back the whole completion.
        from backend.compliance.audit import log_event
        log_event(c, user["id"], "chapter_completed", payload.lesson_id,
                  {"credited_seconds": have_seconds, "floor_seconds": floor_min * 60})
        # XP + level + streak
        prev = c.execute("SELECT xp, level, streak, last_active_date FROM progress WHERE user_id = ?", (user["id"],)).fetchone()
        new_xp = prev["xp"] + CHAPTER_XP
        new_level = prev["level"]
        while new_xp >= new_level * 100:
            new_level += 1
        prev_day = prev["last_active_date"]
        if prev_day == today:
            new_streak = prev["streak"]
        elif prev_day == (datetime.utcnow().date() - timedelta(days=1)).isoformat():
            new_streak = prev["streak"] + 1
        else:
            new_streak = 1
        c.execute(
            "UPDATE progress SET xp = ?, level = ?, streak = ?, last_active_date = ? WHERE user_id = ?",
            (new_xp, new_level, new_streak, today, user["id"]),
        )
    return serialize_progress(user["id"])


CHAPTER_XP = 50  # fixed, server-side; awarded once per chapter
# Practice tools (games, sim drives, camera drills) are optional and their
# scores are produced in the browser, so they can't be trusted for big XP.
# Each activity pays a small fixed amount at most once per day; car unlocks
# therefore track real course progress (54 chapters x 50 XP) first.
PRACTICE_XP = 20


def _award_practice_xp(c: sqlite3.Connection, user_id: int, activity: str, amount: int = PRACTICE_XP) -> int:
    day = datetime.utcnow().date().isoformat()
    cur = c.execute("INSERT OR IGNORE INTO practice_xp (user_id, activity, day) VALUES (?, ?, ?)",
                    (user_id, activity, day))
    if cur.rowcount == 0:
        return 0
    prev = c.execute("SELECT xp, level FROM progress WHERE user_id = ?", (user_id,)).fetchone()
    new_xp = prev["xp"] + amount
    new_level = prev["level"]
    while new_xp >= new_level * 100:
        new_level += 1
    c.execute("UPDATE progress SET xp = ?, level = ? WHERE user_id = ?", (new_xp, new_level, user_id))
    return amount


# ---------- Game routes ----------

# Per-game score ceilings — defends against client-side score forging.
# A user submitting a 9999 score for "signs" gets clamped down server-side.
GAME_SCORE_CEILING = {"signs": 1500, "rightofway": 600, "hazard": 300}
# Cap how many XP-awarding game submissions a user can make per day.
_GAME_SUBMISSIONS_PER_DAY = 30

@app.post("/api/games/score")
def submit_game_score(payload: GameScoreIn, user: sqlite3.Row = Depends(require_teen)):
    today = datetime.utcnow().date().isoformat()
    # Clamp score to a sane ceiling for the game.
    ceiling = GAME_SCORE_CEILING.get(payload.game_id, 2000)
    score = max(0, min(payload.score, ceiling))
    with db() as c:
        # Throttle submission rate per user per day.
        today_count = c.execute(
            "SELECT COUNT(*) AS n FROM game_scores WHERE user_id = ? AND DATE(created_at) = ?",
            (user["id"], today),
        ).fetchone()["n"]
        if today_count >= _GAME_SUBMISSIONS_PER_DAY:
            raise HTTPException(status_code=429, detail="Too many game submissions today.")
        c.execute(
            "INSERT INTO game_scores (user_id, game_id, score, accuracy, duration_sec) VALUES (?, ?, ?, ?, ?)",
            (user["id"], payload.game_id, score, payload.accuracy, payload.duration_sec),
        )
        xp_award = _award_practice_xp(c, user["id"], "game:" + payload.game_id) if score > 0 else 0
    return {"ok": True, "xp_awarded": xp_award, "progress": serialize_progress(user["id"])}


@app.get("/api/games/{game_id}/best")
def best_score(game_id: str, user: sqlite3.Row = Depends(require_user)):
    with db() as c:
        row = c.execute(
            "SELECT MAX(score) AS best, COUNT(*) AS plays FROM game_scores WHERE user_id = ? AND game_id = ?",
            (user["id"], game_id),
        ).fetchone()
    return {"best": row["best"] or 0, "plays": row["plays"] or 0}


# ---------- Cars ----------

@app.get("/api/cars")
def list_cars():
    return CAR_CATALOG


@app.get("/api/cars/owned")
def owned_cars(user: sqlite3.Row = Depends(require_user)):
    p = get_or_create_progress(user["id"])
    level = p["level"]
    with db() as c:
        s = c.execute("SELECT selected_car_id FROM user_settings WHERE user_id = ?", (user["id"],)).fetchone()
    selected = s["selected_car_id"] if s else "sedan-base"
    return {
        "level": level,
        "selected": selected,
        "cars": [{**car, "owned": level >= car["level"]} for car in CAR_CATALOG],
    }


@app.post("/api/cars/select")
def select_car(payload: CarSelectIn, user: sqlite3.Row = Depends(require_user)):
    car = CAR_BY_ID.get(payload.car_id)
    if not car:
        raise HTTPException(status_code=404, detail="Unknown car")
    p = get_or_create_progress(user["id"])
    if p["level"] < car["level"]:
        raise HTTPException(status_code=403, detail=f"Locked — requires level {car['level']}")
    with db() as c:
        c.execute(
            "INSERT INTO user_settings (user_id, selected_car_id) VALUES (?, ?) "
            "ON CONFLICT(user_id) DO UPDATE SET selected_car_id = excluded.selected_car_id",
            (user["id"], payload.car_id),
        )
    return {"ok": True, "selected": payload.car_id}


# ---------- Drives ----------

_DRIVES_PER_DAY = 50

@app.post("/api/drives")
def log_drive(payload: DriveIn, user: sqlite3.Row = Depends(require_teen)):
    car = CAR_BY_ID.get(payload.car_id)
    if not car:
        raise HTTPException(status_code=404, detail="Unknown car")
    if get_or_create_progress(user["id"])["level"] < car["level"]:
        raise HTTPException(status_code=403, detail="Car not unlocked yet")
    today = datetime.utcnow().date().isoformat()
    # Sanity-check that checkpoints_hit can't exceed total
    hit = max(0, min(payload.checkpoints_hit, payload.checkpoints_total or payload.checkpoints_hit))
    with db() as c:
        # Daily submission cap — prevents XP farming via /api/drives spam
        today_count = c.execute(
            "SELECT COUNT(*) AS n FROM drives WHERE user_id = ? AND DATE(created_at) = ?",
            (user["id"], today),
        ).fetchone()["n"]
        if today_count >= _DRIVES_PER_DAY:
            raise HTTPException(status_code=429, detail="Too many drive submissions today.")
        c.execute(
            "INSERT INTO drives (user_id, scenario, car_id, duration_sec, distance_m, top_speed, "
            "checkpoints_hit, checkpoints_total, score) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (user["id"], payload.scenario, payload.car_id, payload.duration_sec, payload.distance_m,
             payload.top_speed, hit, payload.checkpoints_total, payload.score),
        )
        xp_award = _award_practice_xp(c, user["id"], "drive:" + payload.scenario) if hit > 0 else 0
    return {"ok": True, "xp_awarded": xp_award, "progress": serialize_progress(user["id"])}


# Behind-the-wheel / in-car log: moved to backend/drivelog.py (/api/drivelog).


# ---------- Shorts ----------

@app.post("/api/shorts/watched")
def watch_short(payload: ShortWatchedIn, user: sqlite3.Row = Depends(require_teen)):
    today = datetime.utcnow().date().isoformat()
    awarded = 0
    with db() as c:
        existing = c.execute(
            "SELECT 1 FROM shorts_watched WHERE user_id = ? AND short_id = ?",
            (user["id"], payload.short_id),
        ).fetchone()
        first_watch = existing is None
        c.execute(
            "INSERT OR IGNORE INTO shorts_watched (user_id, short_id) VALUES (?, ?)",
            (user["id"], payload.short_id),
        )
        if first_watch:
            # Cap XP from shorts at 50/day to prevent farming.
            today_count = c.execute(
                "SELECT COUNT(*) AS n FROM shorts_watched WHERE user_id = ? AND DATE(completed_at) = ?",
                (user["id"], today),
            ).fetchone()["n"]
            if today_count <= 10:
                awarded = 5
                prev = c.execute("SELECT xp, level FROM progress WHERE user_id = ?", (user["id"],)).fetchone()
                new_xp = prev["xp"] + awarded
                new_level = prev["level"]
                while new_xp >= new_level * 100:
                    new_level += 1
                c.execute("UPDATE progress SET xp = ?, level = ? WHERE user_id = ?", (new_xp, new_level, user["id"]))
    return {"ok": True, "first_watch": first_watch, "xp_awarded": awarded, "progress": serialize_progress(user["id"])}


@app.get("/api/shorts/watched")
def list_watched_shorts(user: sqlite3.Row = Depends(require_user)):
    with db() as c:
        rows = c.execute(
            "SELECT short_id FROM shorts_watched WHERE user_id = ? ORDER BY completed_at DESC",
            (user["id"],),
        ).fetchall()
    return [r["short_id"] for r in rows]


@app.get("/api/drives/recent")
def recent_drives(user: sqlite3.Row = Depends(require_user), limit: int = 10):
    with db() as c:
        rows = c.execute(
            "SELECT scenario, car_id, duration_sec, distance_m, top_speed, "
            "checkpoints_hit, checkpoints_total, score, created_at "
            "FROM drives WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
            (user["id"], limit),
        ).fetchall()
    return [dict(r) for r in rows]


# ---------- Camera-graded practice drills (frontend/practice.html) ----------

_PRACTICE_SESSIONS_PER_DAY = 40


@app.post("/api/practice/sessions")
def log_practice_session(payload: PracticeSessionIn, user: sqlite3.Row = Depends(require_teen)):
    """Record one practice-drill result.

    The drill ships inside the PTDE course, so it rides the same entitlement as
    the rest of the teen track. It awards XP but deliberately earns NO 16 TAC
    §84.501 time credit — nothing here writes to chapter_minutes. Practice is
    not TDLR-approved classroom content and must never be counted as if it were.
    """
    clean = min(payload.maneuvers_clean, payload.maneuvers_total)
    if payload.score > payload.max_score:
        raise HTTPException(status_code=422, detail="score cannot exceed max_score")
    pct = round(payload.score / payload.max_score * 100) if payload.max_score else 0
    today = datetime.utcnow().date().isoformat()
    rubric_json = _stdlib_json.dumps([r.model_dump() for r in payload.rubric])

    with db() as c:
        today_count = c.execute(
            "SELECT COUNT(*) AS n FROM practice_sessions WHERE user_id = ? AND DATE(created_at) = ?",
            (user["id"], today),
        ).fetchone()["n"]
        if today_count >= _PRACTICE_SESSIONS_PER_DAY:
            raise HTTPException(status_code=429, detail="Too many practice submissions today.")

        c.execute(
            "INSERT INTO practice_sessions (user_id, drill_id, duration_sec, maneuvers_total, "
            "maneuvers_clean, score, max_score, cv_mode, rubric_json) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (user["id"], payload.drill_id, payload.duration_sec, payload.maneuvers_total,
             clean, payload.score, payload.max_score, payload.cv_mode, rubric_json),
        )

        # XP rewards maneuvers done cleanly, not time spent in front of the
        # camera — idling should never pay.
        xp_award = _award_practice_xp(c, user["id"], "practice") if clean > 0 else 0

        from backend.compliance.audit import log_event
        log_event(c, user["id"], "practice_session", None, {
            "drill_id": payload.drill_id,
            "cv_mode": payload.cv_mode,
            "score": payload.score,
            "max_score": payload.max_score,
            "percent": pct,
            "maneuvers_total": payload.maneuvers_total,
            "maneuvers_clean": clean,
        })

    return {
        "ok": True,
        "xp_awarded": xp_award,
        "percent": pct,
        "progress": serialize_progress(user["id"]),
    }


@app.get("/api/practice/sessions/recent")
def recent_practice_sessions(user: sqlite3.Row = Depends(require_user), limit: int = 10):
    limit = max(1, min(50, limit))
    with db() as c:
        rows = c.execute(
            "SELECT drill_id, duration_sec, maneuvers_total, maneuvers_clean, score, "
            "max_score, cv_mode, created_at FROM practice_sessions "
            "WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
            (user["id"], limit),
        ).fetchall()
    return [dict(r) for r in rows]


def _scrub_leaderboard_name(raw: Optional[str], email: str) -> str:
    """Escape HTML + truncate. Prevents stored-XSS if a user's display name is
    interpolated into HTML client-side (e.g., leaderboard row)."""
    import html
    # Students are minors: show a first name only, never anything derived
    # from the email address.
    first = (raw or "").strip().split(" ")[0] if raw else ""
    return html.escape(first)[:20] or "Student"


@app.get("/api/leaderboard")
def leaderboard(game_id: Optional[str] = None, limit: int = 10,
                user: sqlite3.Row = Depends(require_user)):
    """Auth-gated so we don't leak the full user list to unauthenticated scrapers.
    Names are HTML-escaped in serialization so a hostile display name can't
    inject script into whoever renders the leaderboard."""
    limit = max(1, min(50, limit))
    with db() as c:
        if game_id:
            rows = c.execute(
                "SELECT u.name, u.email, MAX(g.score) AS best "
                "FROM game_scores g JOIN users u ON u.id = g.user_id "
                "WHERE g.game_id = ? AND u.role = 'teen' AND u.deleted_at IS NULL "
                "GROUP BY g.user_id ORDER BY best DESC LIMIT ?",
                (game_id, limit),
            ).fetchall()
        else:
            rows = c.execute(
                "SELECT u.name, u.email, p.xp AS best "
                "FROM progress p JOIN users u ON u.id = p.user_id "
                "WHERE u.role = 'teen' AND u.deleted_at IS NULL "
                "ORDER BY p.xp DESC LIMIT ?",
                (limit,),
            ).fetchall()
    return [{"name": _scrub_leaderboard_name(r["name"], r["email"]),
             "score": r["best"]} for r in rows]


# ---------- Topic progress ----------
# Mirror of the localStorage `apex_topic_progress` per user. Topic IDs are
# the chapter ids (1.1 .. 10.3); we don't enforce a closed enum here so that
# adding a new topic doesn't require a migration. We DO clamp scores and
# require auth — clients can't pretend to be other users.

import json as _json

_TOPIC_ID_RX = __import__("re").compile(r"^\d{1,2}\.\d{1,2}$")


def _topic_row(user_id: int, topic_id: str) -> Optional[sqlite3.Row]:
    with db() as c:
        return c.execute(
            "SELECT * FROM topic_progress WHERE user_id = ? AND topic_id = ?",
            (user_id, topic_id),
        ).fetchone()


def _topic_to_dict(r: sqlite3.Row) -> dict[str, Any]:
    if not r:
        return {}
    try:
        watched = _json.loads(r["shorts_watched"] or "[]")
    except Exception:
        watched = []
    return {
        "topic_id":       r["topic_id"],
        "shorts_watched": watched,
        "article_read":   bool(r["article_read"]),
        "quiz_score":     float(r["quiz_score"] or 0),
        "game_score":     int(r["game_score"] or 0),
        "drive_done":     bool(r["drive_done"]),
        "completed":      bool(r["completed"]),
    }


@app.get("/api/topics/progress")
def all_topic_progress(user: sqlite3.Row = Depends(require_user)):
    with db() as c:
        rows = c.execute(
            "SELECT * FROM topic_progress WHERE user_id = ?",
            (user["id"],),
        ).fetchall()
    return {r["topic_id"]: _topic_to_dict(r) for r in rows}


@app.get("/api/topics/{topic_id}/progress")
def get_topic_progress(topic_id: str, user: sqlite3.Row = Depends(require_user)):
    if not _TOPIC_ID_RX.match(topic_id):
        raise HTTPException(status_code=400, detail="Invalid topic id")
    return _topic_to_dict(_topic_row(user["id"], topic_id))


@app.post("/api/topics/{topic_id}/progress")
def update_topic_progress(
    topic_id: str,
    payload: TopicProgressIn,
    user: sqlite3.Row = Depends(require_teen),
):
    """Merge an asset-completion update for one topic.

    The server clamps numeric scores and refuses to mark a later step done
    without the prior step having a passing value already on record.
    """
    if not _TOPIC_ID_RX.match(topic_id):
        raise HTTPException(status_code=400, detail="Invalid topic id")
    with db() as c:
        row = c.execute(
            "SELECT * FROM topic_progress WHERE user_id = ? AND topic_id = ?",
            (user["id"], topic_id),
        ).fetchone()
        watched = []
        article_read = False
        quiz_score = 0.0
        game_score = 0
        drive_done = False
        if row:
            try: watched = _json.loads(row["shorts_watched"] or "[]")
            except Exception: watched = []
            article_read = bool(row["article_read"])
            quiz_score = float(row["quiz_score"] or 0)
            game_score = int(row["game_score"] or 0)
            drive_done = bool(row["drive_done"])

        # Apply incoming fields
        if payload.short_id and payload.short_id not in watched:
            # cap watched list at 50 ids per topic
            if len(watched) < 50:
                watched.append(payload.short_id)
        if payload.article_read is True:
            article_read = True
        if payload.quiz_score is not None:
            quiz_score = max(quiz_score, float(payload.quiz_score))  # only ratchet up
        if payload.game_score is not None:
            # clamp at the same ceiling we use for game scores
            game_score = max(game_score, max(0, min(int(payload.game_score), 100_000)))
        if payload.drive_done is True:
            # Gate check: TDLR mastery is 70%, set in compliance/mastery.py.
            if not passes_mastery(quiz_score):
                raise HTTPException(
                    status_code=409,
                    detail=f"Quiz must reach {int(MASTERY_THRESHOLD * 100)}% before drive can complete.",
                )
            drive_done = True

        completed = (
            article_read and passes_mastery(quiz_score)
            # game/drive optional per topic - completion is tracked client-side
        )

        c.execute(
            "INSERT INTO topic_progress (user_id, topic_id, shorts_watched, article_read, quiz_score, game_score, drive_done, completed, updated_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) "
            "ON CONFLICT(user_id, topic_id) DO UPDATE SET "
            "  shorts_watched = excluded.shorts_watched, "
            "  article_read   = excluded.article_read, "
            "  quiz_score     = excluded.quiz_score, "
            "  game_score     = excluded.game_score, "
            "  drive_done     = excluded.drive_done, "
            "  completed      = excluded.completed, "
            "  updated_at     = excluded.updated_at",
            (
                user["id"], topic_id,
                _json.dumps(watched),
                1 if article_read else 0,
                quiz_score, game_score,
                1 if drive_done else 0,
                1 if completed else 0,
                datetime.utcnow().isoformat(),
            ),
        )

    return _topic_to_dict(_topic_row(user["id"], topic_id))


# ---------- Static frontend ----------

@app.get("/api/health")
def health():
    return {"status": "ok", "ts": int(time.time())}


# ---------- Compliance engine routers ----------
# Mounted AFTER all helpers (`db`, `require_user`, etc.) are defined and BEFORE
# the static-files catch-all so /api/compliance/* resolves to the routers.
from backend.compliance.config import router as compliance_config_router
from backend.compliance import audit as compliance_audit
from backend.compliance import timer as compliance_timer
from backend.compliance import identity as compliance_identity
from backend.compliance import multimedia as compliance_multimedia
from backend.compliance import lockouts as compliance_lockouts
from backend.compliance import spacedrep as compliance_spacedrep
import backend.billing as billing
app.include_router(compliance_config_router)
compliance_audit.bind_routes(require_user, db)
compliance_timer.bind_routes(require_user, db, require_student=require_teen, require_adult=require_adult)
from backend.compliance import quiz as compliance_quiz
compliance_quiz.bind_routes(require_teen, db, compliance_timer.is_unlocked)
app.include_router(compliance_quiz.router)
from backend.compliance import assessments as compliance_assessments  # ENGINE: graded tests
compliance_assessments.bind_routes(require_teen, require_admin, db)
app.include_router(compliance_assessments.router); app.include_router(compliance_assessments.admin_router)
compliance_identity.bind_routes(require_user, db, require_admin)
from backend.compliance import accommodations as compliance_accommodations
compliance_accommodations.bind_routes(require_admin, db)
app.include_router(compliance_accommodations.admin_router)
compliance_multimedia.bind_routes(require_user, db)
compliance_lockouts.bind_routes(require_user, require_admin, db)
compliance_spacedrep.bind_routes(require_user, db)
billing.bind_routes(require_user, db)
import backend.family as family
import backend.drivelog as drivelog
family.bind_routes(require_user, require_admin, db, _client_ip)
drivelog.bind_routes(require_user, db)
app.include_router(compliance_timer.router)
app.include_router(compliance_identity.router)
app.include_router(compliance_identity.admin_router)
app.include_router(compliance_multimedia.router)
app.include_router(compliance_lockouts.router)
app.include_router(compliance_lockouts.admin_router)
app.include_router(compliance_spacedrep.router)
app.include_router(billing.router)
app.include_router(family.router)
app.include_router(drivelog.router)
from backend.provider_info import router as provider_router
app.include_router(provider_router)
from backend.contact import router as contact_router
app.include_router(contact_router)
from backend import legal as _legal_mod, auth_recovery as _auth_recovery, auth_google as _auth_google
app.include_router(_legal_mod.router); app.include_router(_auth_recovery.router); app.include_router(_auth_google.router)
from backend import admin_mfa as _admin_mfa
app.include_router(_admin_mfa.router)  # /api/admin/2fa/*
# RECORDS: certificates (DEE-964 + Versa), student file, retention purge.
from backend import certificates as _certificates, records as _records, retention as _retention
app.include_router(_certificates.build_router(require_user, require_admin, db, _client_ip))
app.include_router(_records.build_router(require_admin, db))
app.include_router(_retention.build_router(require_admin, db)); _retention.install(app, db)
from backend import payments_stripe as _payments_stripe   # Stripe webhook (inactive without env vars)
app.include_router(_payments_stripe.build_router(db))
from backend import adult as _adult   # adult six-hour online course (16 TAC §84.503)
_adult.bind_routes(require_user, require_adult, require_admin, db, _client_ip)
app.include_router(_adult.router); app.include_router(_adult.admin_router)

# Debug / test-only routers — never expose in production. They accept authed
# writes that would let a normal user manufacture audit events, force-close
# lockouts, or grade fake multimedia clip answers.
if APEX_ENV == "development":  # only an explicit APEX_ENV=development
    compliance_multimedia.bind_debug_routes(require_user, db)
    compliance_lockouts.bind_debug_routes(require_user, db)
    app.include_router(compliance_multimedia.debug_router)
    app.include_router(compliance_lockouts.debug_router)
    app.include_router(compliance_audit.router)  # /_debug/log, /_debug/audit — dev only


# Production-safe chain-verify: TDLR auditors need to prove the audit log
# hasn't been tampered with. Admin-gated so a regular user can't fingerprint
# the head hash to plan an attack.
@app.get("/api/admin/audit/verify")
def admin_audit_verify(limit: Optional[int] = None,
                       user: sqlite3.Row = Depends(require_admin)):
    from backend.compliance.audit import verify_chain
    with db() as c:
        return verify_chain(c, limit=limit)

# Lockout middleware: returns 423 on non-allowlisted routes when user has open lockout.
app.middleware("http")(compliance_lockouts.make_lockout_middleware(db, session_user, SESSION_COOKIE))


# Mount the static frontend AFTER the API routes are defined.
# ---------- Page + content guard ----------
# Page "gating" used to be a JavaScript redirect that ran after the page and
# the full course (curriculum.js, with every quiz answer) had already loaded.
# Now the server decides before anything is sent:
#   * course content files go only to accounts entitled to them; everyone
#     else gets a titles-only outline (backend/compliance/curriculum_outline.js)
#   * signed-in pages redirect to /login.html without a session
#   * admin pages need an admin; unreleased courses / dev tools are hidden.
from starlette.responses import RedirectResponse, Response as _RawResponse

_OUTLINE_PATH = Path(__file__).resolve().parent / "compliance" / "curriculum_outline.js"
_SIGNED_IN_PAGES = {
    "/enroll.html", "/contract.html",
    "/dashboard.html", "/settings.html", "/checkout.html", "/identity-setup.html",
    "/lesson.html", "/read.html", "/topic.html", "/drive.html", "/hazard.html",
    "/garage.html", "/roadmap.html", "/dmv-test.html", "/game-signs.html",
    "/game-rightofway.html", "/shorts.html", "/practice.html", "/parent.html",
    "/parent_learn.html", "/lockout.html", "/beta.html", "/certificate.html",
    "/assessment.html",
}
# Adult course pages (frontend/adult*.html) are signed-in pages; /adult.html
# (if it exists) is the public "about / coming soon" page.
_ADULT_PAGE_RX = re.compile(r"^/adult[_\-][A-Za-z0-9_\-]+\.html$")
_ADMIN_PAGES = {"/admin-lockouts.html", "/admin-student.html", "/admin-certificates.html", "/admin-identity-corrections.html", "/admin-accommodations.html"}
# Not sellable yet ("Coming soon") or dev-only: admins only.
_UNRELEASED = {
    "/defensive_learn.html", "/preview-loop.html",
    "/scripts/adult_topics.js", "/scripts/defensive_topics.js",
}
_TEEN_CONTENT = {"/scripts/curriculum.js", "/scripts/curriculum_es.js"}
_PARENT_CONTENT = {"/scripts/parent_topics.js"}
# Adult unit files carry the knowledge-check answers: adult track only.
_ADULT_CONTENT_RX = re.compile(r"^/scripts/adult/units_[A-Za-z0-9_]+\.js$")


def _session_tracks(request: Request):
    user = session_user(request.cookies.get(SESSION_COOKIE))
    if not user:
        return None, set()
    if user["role"] == "admin":
        return user, {"teen", "parent", "adult", "admin"}
    if _reviewer.is_reviewer(user):
        return user, {"teen", "adult"}
    import backend.billing as _billing
    with db() as c:
        tracks = set(_billing.allowed_tracks(c, user["id"]))
        if "teen" in tracks and _billing.course_deadline_passed(c, user["id"]):
            tracks.discard("teen")  # contract deadline passed: course content closed
    if user["role"] != "teen":
        tracks.discard("teen")  # the student course is for student accounts
    return user, tracks


@app.middleware("http")
async def page_and_content_guard(request: Request, call_next):
    path = request.url.path
    if path.startswith("/api/") or request.method not in ("GET", "HEAD"):
        return await call_next(request)
    adult_content = bool(_ADULT_CONTENT_RX.match(path))
    guarded = (path in _SIGNED_IN_PAGES or path in _ADMIN_PAGES or path in _UNRELEASED
               or path in _TEEN_CONTENT or path in _PARENT_CONTENT or adult_content
               or bool(_ADULT_PAGE_RX.match(path)))
    if not guarded:
        return await call_next(request)
    user, tracks = _session_tracks(request)
    no_store = {"Cache-Control": "no-store"}
    if adult_content:
        if "adult" in tracks:
            resp = await call_next(request)
            resp.headers["Cache-Control"] = "no-store"
            return resp
        return _RawResponse("/* Available with an active Goodlane adult course. */\n",
                            media_type="application/javascript", headers=no_store)
    if path in _TEEN_CONTENT or path in _PARENT_CONTENT:
        needed = "teen" if path in _TEEN_CONTENT else "parent"
        if needed in tracks:
            resp = await call_next(request)
            resp.headers["Cache-Control"] = "no-store"
            return resp
        if path == "/scripts/curriculum.js":
            return _RawResponse(_OUTLINE_PATH.read_text(encoding="utf-8"),
                                media_type="application/javascript", headers=no_store)
        return _RawResponse("/* Available with an active Goodlane course. */\n",
                            media_type="application/javascript", headers=no_store)
    if path in _UNRELEASED or path in _ADMIN_PAGES:
        if "admin" in tracks:
            return await call_next(request)
        if user is None and path in _ADMIN_PAGES:
            return RedirectResponse("/login.html", status_code=302)
        return JSONResponse(status_code=404, content={"detail": "Not Found"})
    if user is None:
        return RedirectResponse("/login.html", status_code=302)
    return await call_next(request)


app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")
