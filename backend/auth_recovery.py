"""Account recovery and email verification.

  POST /api/auth/password/forgot        {email}            -> always the same generic answer
  POST /api/auth/password/reset/check   {token}            -> {valid}
  POST /api/auth/password/reset         {token, new_password}
  POST /api/auth/email/verify           {token}
  POST /api/auth/email/resend           (signed in)

Tokens are 256-bit random values. Only SHA-256(token) is stored; each is
single-use and short-lived (reset 30 min, verify 48 h). Links put the token in
the URL *fragment* (`reset.html#token=...`) so it is never sent to our server
in a page request, never written to access logs and never leaks in a Referer.

The link base is APEX_PUBLIC_URL. In development only, it falls back to the
request's own base URL; production never trusts the Host header for links.
"""
from __future__ import annotations

import hashlib
import os
import secrets
import sqlite3
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Cookie, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/api/auth")

RESET_TTL = timedelta(minutes=30)
VERIFY_TTL = timedelta(hours=48)

GENERIC_FORGOT = {
    "ok": True,
    "message": "If an account exists for that email, we sent a link to reset the password. "
               "It works once and expires in 30 minutes.",
}


def init_auth_recovery_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            purpose TEXT NOT NULL,           -- password_reset | verify_email
            token_hash TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL,             -- address the link was sent to
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_auth_tokens_user ON auth_tokens(user_id, purpose);
        """
    )


# ---------- helpers ----------

def _m():
    import backend.main as m
    return m


def _hash(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def public_base_url(request: Optional[Request]) -> Optional[str]:
    """Base URL for links in emails. None when it can't be built safely."""
    pub = os.environ.get("APEX_PUBLIC_URL", "").strip().rstrip("/")
    if pub:
        return pub
    if _m().APEX_ENV == "development" and request is not None:
        return str(request.base_url).rstrip("/")
    return None


def issue_token(c: sqlite3.Connection, user_id: int, purpose: str, email: str, ttl: timedelta) -> str:
    now = datetime.utcnow()
    # One live token per purpose: a new request supersedes older links.
    c.execute("DELETE FROM auth_tokens WHERE user_id = ? AND purpose = ? AND used_at IS NULL",
              (user_id, purpose))
    raw = secrets.token_urlsafe(32)
    c.execute(
        "INSERT INTO auth_tokens (user_id, purpose, token_hash, email, created_at, expires_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, purpose, _hash(raw), email, now.isoformat(), (now + ttl).isoformat()),
    )
    return raw


def peek_token(c: sqlite3.Connection, raw: str, purpose: str) -> Optional[sqlite3.Row]:
    if not raw or len(raw) > 200:
        return None
    return c.execute(
        "SELECT * FROM auth_tokens WHERE token_hash = ? AND purpose = ? AND used_at IS NULL "
        "AND expires_at > ?",
        (_hash(raw), purpose, datetime.utcnow().isoformat()),
    ).fetchone()


def consume_token(c: sqlite3.Connection, raw: str, purpose: str) -> Optional[sqlite3.Row]:
    """Atomically mark a live token used. Returns its row, or None."""
    if not raw or len(raw) > 200:
        return None
    now = datetime.utcnow().isoformat()
    cur = c.execute(
        "UPDATE auth_tokens SET used_at = ? WHERE token_hash = ? AND purpose = ? "
        "AND used_at IS NULL AND expires_at > ?",
        (now, _hash(raw), purpose, now),
    )
    if cur.rowcount != 1:
        return None
    return c.execute("SELECT * FROM auth_tokens WHERE token_hash = ?", (_hash(raw),)).fetchone()


def _is_es(user: sqlite3.Row) -> bool:
    return (user["language"] or "en") == "es"


def _reset_email(user: sqlite3.Row, link: str) -> tuple[str, str]:
    if _is_es(user):
        return ("Restablece tu contraseña de Goodlane",
                "Hola:\n\nRecibimos una solicitud para restablecer (o crear) la contraseña de tu cuenta de Goodlane.\n\n"
                f"Abre este enlace para elegir una contraseña nueva:\n{link}\n\n"
                "El enlace funciona una sola vez y vence en 30 minutos. Al cambiarla se cerrará tu sesión en todos los dispositivos.\n\n"
                "Si no lo pediste tú, ignora este correo: tu contraseña no cambia.\n\n— Goodlane")
    return ("Reset your Goodlane password",
            "Hi,\n\nWe received a request to reset (or set) the password for your Goodlane account.\n\n"
            f"Open this link to choose a new password:\n{link}\n\n"
            "The link works once and expires in 30 minutes. Changing your password signs you out on every device.\n\n"
            "If you didn't ask for this, ignore this email: your password stays the same.\n\n— Goodlane")


def _verify_email(user: sqlite3.Row, link: str) -> tuple[str, str]:
    if _is_es(user):
        return ("Confirma tu correo de Goodlane",
                "Hola:\n\nConfirma que este correo es tuyo para terminar de configurar tu cuenta de Goodlane:\n"
                f"{link}\n\nEl enlace vence en 48 horas. Si no creaste una cuenta, ignora este correo.\n\n— Goodlane")
    return ("Confirm your Goodlane email",
            "Hi,\n\nPlease confirm this email address to finish setting up your Goodlane account:\n"
            f"{link}\n\nThe link expires in 48 hours. If you didn't create an account, ignore this email.\n\n— Goodlane")


def send_verification_email(user_id: int, request: Optional[Request]) -> dict:
    """Issue a verify token and email it. Never raises; returns mailer result
    (ok False when it couldn't be sent, e.g. production without APEX_PUBLIC_URL
    or without RESEND_API_KEY)."""
    from backend.mailer import send_email
    m = _m()
    base = public_base_url(request)
    try:
        with m.db() as c:
            user = c.execute("SELECT * FROM users WHERE id = ? AND deleted_at IS NULL", (user_id,)).fetchone()
            if not user or user["email_verified_at"]:
                return {"ok": True, "status": "already_verified"}
            if not base:
                return {"ok": False, "status": "no_public_url"}
            raw = issue_token(c, user_id, "verify_email", user["email"], VERIFY_TTL)
            subject, text = _verify_email(user, f"{base}/verify-email.html#token={raw}")
            return send_email(c, to=user["email"], subject=subject, text=text, kind="verify_email")
    except sqlite3.Error:
        return {"ok": False, "status": "error"}


def _send_reset(email: str, base: Optional[str]) -> None:
    """Background task. Does nothing (silently) for unknown/deleted emails."""
    from backend.mailer import send_email
    m = _m()
    if not base:
        return
    with m.db() as c:
        user = c.execute("SELECT * FROM users WHERE LOWER(email) = ? AND deleted_at IS NULL",
                         (email,)).fetchone()
        # Reviewer logins are reset only by backend/reviewer_access.py.
        if not user or user["role"] == "tdlr_reviewer":
            return
        raw = issue_token(c, user["id"], "password_reset", user["email"], RESET_TTL)
        subject, text = _reset_email(user, f"{base}/reset.html#token={raw}")
        send_email(c, to=user["email"], subject=subject, text=text, kind="password_reset")
        from backend.compliance.audit import log_event
        log_event(c, user["id"], "auth_password_reset_requested", None, None)


# ---------- routes ----------

class ForgotIn(BaseModel):
    email: EmailStr


class TokenIn(BaseModel):
    token: str = Field(min_length=10, max_length=200)


class ResetIn(BaseModel):
    token: str = Field(min_length=10, max_length=200)
    new_password: str = Field(min_length=10, max_length=128)


@router.post("/password/forgot")
def forgot(payload: ForgotIn, request: Request, background: BackgroundTasks):
    """Same response whether or not the account exists, and the lookup + send
    run after the response is produced, so timing doesn't tell either."""
    m = _m()
    m._check_rate_limit(request, "pw_forgot", limit=5, window=60.0)
    email = payload.email.lower().strip()
    try:
        # Per-address throttle: stops mail-bombing one inbox. Over the limit we
        # still answer generically and simply don't send.
        m._check_rate_limit(None, "pw_forgot_acct", limit=3, window=900.0, subject=email)
    except HTTPException:
        return GENERIC_FORGOT
    background.add_task(_send_reset, email, public_base_url(request))
    return GENERIC_FORGOT


@router.post("/password/reset/check")
def reset_check(payload: TokenIn, request: Request):
    m = _m()
    m._check_rate_limit(request, "pw_reset_check", limit=20, window=60.0)
    with m.db() as c:
        return {"valid": peek_token(c, payload.token, "password_reset") is not None}


@router.post("/password/reset")
def reset(payload: ResetIn, request: Request, response: Response):
    m = _m()
    m._check_rate_limit(request, "pw_reset", limit=10, window=60.0)
    # Validate the new password BEFORE consuming the token, so a rejected weak
    # password doesn't burn the link.
    err = m._password_check(payload.new_password)
    if err:
        raise HTTPException(status_code=422, detail=err)
    new_hash = m.hash_password(payload.new_password)
    from backend.compliance.audit import log_event
    with m.db() as c:
        tok = consume_token(c, payload.token, "password_reset")
        user = tok and c.execute("SELECT * FROM users WHERE id = ? AND deleted_at IS NULL",
                                 (tok["user_id"],)).fetchone()
        if (not tok or not user or user["email"].lower() != tok["email"].lower()
                or user["role"] == "tdlr_reviewer"):
            raise HTTPException(status_code=400, detail="reset_link_invalid")
        c.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, user["id"]))
        # The link reached this inbox, which proves the address.
        if not user["email_verified_at"]:
            c.execute("UPDATE users SET email_verified_at = ? WHERE id = ?",
                      (datetime.utcnow().isoformat(), user["id"]))
        # Every other outstanding reset link dies too.
        c.execute("DELETE FROM auth_tokens WHERE user_id = ? AND purpose = 'password_reset' AND used_at IS NULL",
                  (user["id"],))
        m.revoke_all_sessions(c, user["id"])
        log_event(c, user["id"], "auth_password_reset", None, {"ip": m._client_ip(request)})
    response.delete_cookie(m.SESSION_COOKIE, samesite="lax", secure=m.SECURE_COOKIE, httponly=True)
    return {"ok": True}


@router.post("/email/verify")
def verify_email(payload: TokenIn, request: Request):
    m = _m()
    m._check_rate_limit(request, "email_verify", limit=20, window=60.0)
    from backend.compliance.audit import log_event
    with m.db() as c:
        tok = consume_token(c, payload.token, "verify_email")
        user = tok and c.execute("SELECT * FROM users WHERE id = ? AND deleted_at IS NULL",
                                 (tok["user_id"],)).fetchone()
        # The link only verifies the address it was sent to.
        if not tok or not user or user["email"].lower() != tok["email"].lower():
            raise HTTPException(status_code=400, detail="verify_link_invalid")
        if not user["email_verified_at"]:
            c.execute("UPDATE users SET email_verified_at = ? WHERE id = ?",
                      (datetime.utcnow().isoformat(), user["id"]))
            log_event(c, user["id"], "auth_email_verified", None, {"method": "link"})
    return {"ok": True}


@router.post("/email/resend")
def resend_verification(request: Request,
                        apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    m = _m()
    m._check_rate_limit(request, "email_resend", limit=5, window=60.0)
    user = m.session_user(apex_sess)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    if user["email_verified_at"]:
        return {"ok": True, "already": True}
    m._check_rate_limit(None, "email_resend_acct", limit=3, window=900.0, subject=str(user["id"]))
    res = send_verification_email(user["id"], request)
    if not res.get("ok"):
        raise HTTPException(status_code=503, detail="email_not_sent")
    return {"ok": True}
