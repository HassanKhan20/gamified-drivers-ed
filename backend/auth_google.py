"""Sign in with Google: server-side OAuth 2.0 authorization-code flow + OIDC.

No third-party auth service, no new dependency (stdlib urllib + hashlib).

Flow
  GET  /api/auth/providers               -> {"google": bool}
  GET  /api/auth/google/start?next=&mode=signin|link
         creates a single-use row (state, nonce, PKCE S256 verifier, 10-min
         expiry) bound to a random value in a short-lived HttpOnly cookie,
         then 302s to Google.
  GET  /api/auth/google/callback?code&state
         checks state + cookie binding + expiry + single use, exchanges the
         code (with the PKCE verifier) at Google's token endpoint, validates
         the ID token, then:
           known google_sub            -> signed in (session rotated)
           email matches an account    -> NOT linked; user is told to sign in
                                          with the password and connect Google
                                          in Settings
           new identity                -> /finish-account.html (role, name,
                                          DOB, Terms); the account is created
                                          only when that step is done
  GET  /api/auth/google/pending          -> {email, given_name} for that page
  POST /api/auth/google/finish           -> creates the account (email verified)
  POST /api/auth/google/disconnect       -> unlink (only if a password is set)

ID-token validation
  The token comes straight from Google's token endpoint over TLS, which OIDC
  Core §3.1.3.7 accepts in place of signature checking. We verify the RS256
  signature against Google's published JWKS anyway (pure-Python PKCS#1 v1.5
  check below, fail closed if the keys can't be fetched), and validate iss,
  aud (= our client id; azp when several audiences), exp, iat, nonce and
  email_verified = true.

Redirect URI
  GOOGLE_REDIRECT_URI, else APEX_PUBLIC_URL + /api/auth/google/callback. Only
  in APEX_ENV=development does it fall back to the request's base URL; in
  production it is never built from the Host header (Google is reported as
  unavailable instead).
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta
from typing import Any, Optional

from fastapi import APIRouter, Cookie, HTTPException, Request, Response
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/auth")

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs"
GOOGLE_ISSUERS = {"https://accounts.google.com", "accounts.google.com"}
CALLBACK_PATH = "/api/auth/google/callback"
FLOW_COOKIE = "gl_oauth"
PENDING_COOKIE = "gl_gpend"
COOKIE_PATH = "/api/auth/google"
FLOW_TTL = timedelta(minutes=10)
PENDING_TTL = timedelta(minutes=30)
CLOCK_SKEW = 120  # seconds


class GoogleAuthError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


# ---------- schema ----------

def init_auth_google_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS oauth_flows (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            state TEXT NOT NULL UNIQUE,
            binding_hash TEXT NOT NULL,     -- SHA-256 of the HttpOnly cookie value
            nonce TEXT NOT NULL,
            code_verifier TEXT NOT NULL,
            redirect_uri TEXT NOT NULL,
            next_path TEXT,
            mode TEXT NOT NULL,             -- signin | link
            link_user_id INTEGER,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used_at TEXT
        );
        CREATE TABLE IF NOT EXISTS google_pending_signups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            token_hash TEXT NOT NULL UNIQUE,
            google_sub TEXT NOT NULL,
            email TEXT NOT NULL,
            given_name TEXT,
            next_path TEXT,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used_at TEXT
        );
        """
    )
    now = datetime.utcnow().isoformat()
    c.execute("DELETE FROM oauth_flows WHERE expires_at < ?", (now,))
    c.execute("DELETE FROM google_pending_signups WHERE expires_at < ?", (now,))


# ---------- config ----------

def _m():
    import backend.main as m
    return m


def _client_id() -> str:
    return os.environ.get("GOOGLE_CLIENT_ID", "").strip()


def _client_secret() -> str:
    return os.environ.get("GOOGLE_CLIENT_SECRET", "").strip()


def redirect_uri(request: Optional[Request]) -> Optional[str]:
    explicit = os.environ.get("GOOGLE_REDIRECT_URI", "").strip()
    if explicit:
        return explicit
    pub = os.environ.get("APEX_PUBLIC_URL", "").strip().rstrip("/")
    if pub:
        return pub + CALLBACK_PATH
    if _m().APEX_ENV == "development" and request is not None:
        return str(request.base_url).rstrip("/") + CALLBACK_PATH
    return None


def google_enabled(request: Optional[Request] = None) -> bool:
    return bool(_client_id() and _client_secret() and redirect_uri(request))


def safe_next(value: Optional[str]) -> Optional[str]:
    """Only same-site relative paths: '/x...'. Never '//host', '/\\host', a
    scheme, or control characters. Anything else -> None."""
    if not value or len(value) > 512:
        return None
    if not value.startswith("/") or value.startswith("//") or value.startswith("/\\"):
        return None
    if "\\" in value or any(ord(ch) < 0x20 or ord(ch) == 0x7F for ch in value):
        return None
    p = urllib.parse.urlsplit(value)
    if p.scheme or p.netloc:
        return None
    return value


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(s: str) -> bytes:
    if not isinstance(s, str):
        raise GoogleAuthError("bad_token")
    try:
        return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
    except (ValueError, TypeError):
        raise GoogleAuthError("bad_token")


def _sha256_hex(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def _set_cookie(resp: Response, name: str, value: str, max_age: int) -> None:
    resp.set_cookie(name, value, max_age=max_age, path=COOKIE_PATH, httponly=True,
                    samesite="lax", secure=_m().SECURE_COOKIE)


def _clear_cookie(resp: Response, name: str) -> None:
    resp.delete_cookie(name, path=COOKIE_PATH, httponly=True, samesite="lax",
                       secure=_m().SECURE_COOKIE)


# ---------- Google HTTP (monkeypatched in tests) ----------

def _exchange_code(code: str, code_verifier: str, redirect: str) -> dict:
    data = urllib.parse.urlencode({
        "code": code,
        "client_id": _client_id(),
        "client_secret": _client_secret(),
        "redirect_uri": redirect,
        "grant_type": "authorization_code",
        "code_verifier": code_verifier,
    }).encode("ascii")
    req = urllib.request.Request(GOOGLE_TOKEN_URL, data=data, method="POST", headers={
        "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        raise GoogleAuthError("token_exchange_failed")


def _fetch_jwks() -> dict:
    req = urllib.request.Request(GOOGLE_JWKS_URL, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        raise GoogleAuthError("jwks_unavailable")


_JWKS_CACHE: dict[str, Any] = {"keys": {}, "fetched": 0.0}
_JWKS_TTL = 3600.0
_JWKS_MIN_REFETCH = 60.0


def _jwk_for(kid: str) -> dict:
    now = time.time()
    stale = now - _JWKS_CACHE["fetched"] > _JWKS_TTL
    unknown = kid not in _JWKS_CACHE["keys"]
    if stale or (unknown and now - _JWKS_CACHE["fetched"] > _JWKS_MIN_REFETCH):
        doc = _fetch_jwks()
        _JWKS_CACHE["keys"] = {k.get("kid"): k for k in doc.get("keys", []) if isinstance(k, dict)}
        _JWKS_CACHE["fetched"] = now
    key = _JWKS_CACHE["keys"].get(kid)
    if not key:
        raise GoogleAuthError("unknown_key")
    return key


# ---------- RS256 (RSASSA-PKCS1-v1_5 + SHA-256) verification, stdlib only ----------

_SHA256_DIGESTINFO = bytes.fromhex("3031300d060960864801650304020105000420")


def rsa_verify_rs256(n: int, e: int, signing_input: bytes, signature: bytes) -> bool:
    """Verify by re-encoding the expected EMSA-PKCS1-v1_5 block and comparing
    the whole thing (no parsing of the decrypted block, so no padding-oracle /
    lenient-parser forgeries)."""
    if n.bit_length() < 2048 or e < 3 or e % 2 == 0:
        return False
    k = (n.bit_length() + 7) // 8
    if len(signature) != k:
        return False
    s = int.from_bytes(signature, "big")
    if s >= n:
        return False
    em = pow(s, e, n).to_bytes(k, "big")
    t = _SHA256_DIGESTINFO + hashlib.sha256(signing_input).digest()
    if k < len(t) + 11:
        return False
    expected = b"\x00\x01" + b"\xff" * (k - len(t) - 3) + b"\x00" + t
    return hmac.compare_digest(em, expected)


def validate_id_token(id_token: str, *, nonce: str, client_id: str,
                      now: Optional[float] = None) -> dict:
    if not isinstance(id_token, str) or id_token.count(".") != 2:
        raise GoogleAuthError("bad_token")
    h_b64, p_b64, s_b64 = id_token.split(".")
    try:
        header = json.loads(_b64url_decode(h_b64))
        claims = json.loads(_b64url_decode(p_b64))
    except ValueError:
        raise GoogleAuthError("bad_token")
    if not isinstance(header, dict) or not isinstance(claims, dict):
        raise GoogleAuthError("bad_token")
    if header.get("alg") != "RS256" or not isinstance(header.get("kid"), str):
        raise GoogleAuthError("bad_alg")
    jwk = _jwk_for(header["kid"])
    if jwk.get("kty") != "RSA":
        raise GoogleAuthError("bad_key")
    n = int.from_bytes(_b64url_decode(jwk.get("n", "")), "big")
    e = int.from_bytes(_b64url_decode(jwk.get("e", "")), "big")
    if not rsa_verify_rs256(n, e, f"{h_b64}.{p_b64}".encode("ascii"), _b64url_decode(s_b64)):
        raise GoogleAuthError("bad_signature")

    now = time.time() if now is None else now
    if claims.get("iss") not in GOOGLE_ISSUERS:
        raise GoogleAuthError("bad_iss")
    aud = claims.get("aud")
    auds = aud if isinstance(aud, list) else [aud]
    if not client_id or client_id not in auds:
        raise GoogleAuthError("bad_aud")
    if len(auds) > 1 and claims.get("azp") != client_id:
        raise GoogleAuthError("bad_azp")
    exp, iat = claims.get("exp"), claims.get("iat")
    if not isinstance(exp, (int, float)) or not isinstance(iat, (int, float)):
        raise GoogleAuthError("bad_time")
    if now > exp + CLOCK_SKEW or iat > now + CLOCK_SKEW or now - iat > 600 + CLOCK_SKEW:
        raise GoogleAuthError("expired")
    tok_nonce = claims.get("nonce")
    if not isinstance(tok_nonce, str) or not hmac.compare_digest(tok_nonce, nonce):
        raise GoogleAuthError("bad_nonce")
    if claims.get("email_verified") not in (True, "true"):
        raise GoogleAuthError("email_unverified")
    if not isinstance(claims.get("sub"), str) or not claims["sub"] or len(claims["sub"]) > 255:
        raise GoogleAuthError("bad_sub")
    if not isinstance(claims.get("email"), str) or "@" not in claims["email"]:
        raise GoogleAuthError("bad_email")
    return claims


# ---------- routes ----------

@router.get("/providers")
def providers(request: Request):
    return {"google": google_enabled(request)}


def _login_redirect(error: str) -> RedirectResponse:
    return RedirectResponse(f"/login.html?error={urllib.parse.quote(error)}", status_code=303)


def _settings_redirect(result: str) -> RedirectResponse:
    return RedirectResponse(f"/settings.html?google={urllib.parse.quote(result)}", status_code=303)


@router.get("/google/start")
def google_start(request: Request, next: Optional[str] = None, mode: str = "signin",
                 apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    m = _m()
    m._check_rate_limit(request, "google_start", limit=20, window=60.0)
    if mode not in ("signin", "link"):
        mode = "signin"
    if not google_enabled(request):
        return _login_redirect("google_unavailable")
    link_user_id = None
    if mode == "link":
        user = m.session_user(apex_sess)
        if not user:
            return RedirectResponse("/login.html?next=%2Fsettings.html", status_code=303)
        link_user_id = user["id"]
    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)  # 86 chars, within RFC 7636's 43..128
    challenge = _b64url(hashlib.sha256(verifier.encode("ascii")).digest())
    binding = secrets.token_urlsafe(32)
    redirect = redirect_uri(request)
    now = datetime.utcnow()
    with m.db() as c:
        c.execute(
            "INSERT INTO oauth_flows (state, binding_hash, nonce, code_verifier, redirect_uri, next_path, "
            "mode, link_user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (state, _sha256_hex(binding), nonce, verifier, redirect, safe_next(next), mode,
             link_user_id, now.isoformat(), (now + FLOW_TTL).isoformat()),
        )
    params = {
        "client_id": _client_id(),
        "redirect_uri": redirect,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "nonce": nonce,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
        "prompt": "select_account",
    }
    resp = RedirectResponse(GOOGLE_AUTH_URL + "?" + urllib.parse.urlencode(params), status_code=302)
    _set_cookie(resp, FLOW_COOKIE, binding, int(FLOW_TTL.total_seconds()))
    return resp


def _take_flow(c: sqlite3.Connection, state: Optional[str], binding: Optional[str]) -> Optional[sqlite3.Row]:
    if not state or not binding or len(state) > 200 or len(binding) > 200:
        return None
    row = c.execute("SELECT * FROM oauth_flows WHERE state = ?", (state,)).fetchone()
    if not row or not hmac.compare_digest(row["binding_hash"], _sha256_hex(binding)):
        return None
    now = datetime.utcnow().isoformat()
    cur = c.execute("UPDATE oauth_flows SET used_at = ? WHERE id = ? AND used_at IS NULL AND expires_at > ?",
                    (now, row["id"], now))
    return row if cur.rowcount == 1 else None


@router.get("/google/callback")
def google_callback(request: Request, code: Optional[str] = None, state: Optional[str] = None,
                    error: Optional[str] = None,
                    gl_oauth: Optional[str] = Cookie(default=None, alias=FLOW_COOKIE),
                    apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    m = _m()
    m._check_rate_limit(request, "google_callback", limit=20, window=60.0)
    from backend.compliance.audit import log_event
    with m.db() as c:
        flow = _take_flow(c, state, gl_oauth)
    link_mode = bool(flow and flow["mode"] == "link")

    def fail(code_: str) -> RedirectResponse:
        r = _settings_redirect(code_) if link_mode else _login_redirect(code_)
        _clear_cookie(r, FLOW_COOKIE)
        return r

    if not flow:
        return fail("google_state")
    if error or not code:
        return fail("google_cancelled")
    if not google_enabled(request):
        return fail("google_unavailable")
    try:
        tokens = _exchange_code(code[:2048], flow["code_verifier"], flow["redirect_uri"])
        claims = validate_id_token(tokens.get("id_token", ""), nonce=flow["nonce"], client_id=_client_id())
    except GoogleAuthError as exc:
        return fail("google_unverified" if exc.code == "email_unverified" else "google_failed")

    sub, email = claims["sub"], claims["email"].lower().strip()
    next_path = flow["next_path"]

    # ---- Settings -> Connect Google ----
    if link_mode:
        user = m.session_user(apex_sess)
        if not user or user["id"] != flow["link_user_id"]:
            return fail("google_failed")
        with m.db() as c:
            other = c.execute("SELECT id FROM users WHERE google_sub = ?", (sub,)).fetchone()
            if other and other["id"] != user["id"]:
                return fail("google_linked_elsewhere")
            c.execute("UPDATE users SET google_sub = ? WHERE id = ?", (sub, user["id"]))
            log_event(c, user["id"], "auth_google_linked", None, {"ip": m._client_ip(request)})
        r = _settings_redirect("linked")
        _clear_cookie(r, FLOW_COOKIE)
        m.rotate_session(r, user["id"], apex_sess)  # sign-in methods changed
        return r

    # ---- Sign in / sign up ----
    with m.db() as c:
        user = c.execute("SELECT * FROM users WHERE google_sub = ?", (sub,)).fetchone()
        if user:
            if user["deleted_at"]:
                return fail("google_failed")
            r = RedirectResponse("/login.html?continue=1" + (
                "&next=" + urllib.parse.quote(next_path, safe="") if next_path else ""), status_code=303)
            _clear_cookie(r, FLOW_COOKIE)
            log_event(c, user["id"], "auth_login_ok", None, {"ip": m._client_ip(request), "method": "google"})
        else:
            existing = c.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
            if existing:
                # Never auto-link: the owner proves the password first, then
                # connects Google from Settings.
                return fail("google_email_exists")
            raw = secrets.token_urlsafe(32)
            now = datetime.utcnow()
            given = claims.get("given_name") if isinstance(claims.get("given_name"), str) else None
            c.execute(
                "INSERT INTO google_pending_signups (token_hash, google_sub, email, given_name, next_path, "
                "created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (_sha256_hex(raw), sub, email, (given or "")[:80] or None, next_path,
                 now.isoformat(), (now + PENDING_TTL).isoformat()),
            )
            r = RedirectResponse("/finish-account.html", status_code=303)
            _clear_cookie(r, FLOW_COOKIE)
            _set_cookie(r, PENDING_COOKIE, raw, int(PENDING_TTL.total_seconds()))
            return r
    m.rotate_session(r, user["id"], apex_sess)
    return r


def _pending(c: sqlite3.Connection, raw: Optional[str]) -> Optional[sqlite3.Row]:
    if not raw or len(raw) > 200:
        return None
    return c.execute(
        "SELECT * FROM google_pending_signups WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?",
        (_sha256_hex(raw), datetime.utcnow().isoformat()),
    ).fetchone()


@router.get("/google/pending")
def google_pending(gl_gpend: Optional[str] = Cookie(default=None, alias=PENDING_COOKIE)):
    with _m().db() as c:
        p = _pending(c, gl_gpend)
    if not p:
        raise HTTPException(status_code=404, detail="no_pending_google_signup")
    return {"email": p["email"], "given_name": p["given_name"]}


class FinishIn(BaseModel):
    role: str = Field(pattern="^(teen|parent|adult)$")
    name: str = Field(min_length=1, max_length=80)
    date_of_birth: date
    language: Optional[str] = Field(default="en", pattern="^(en|es)$")
    accept_terms: bool = False
    terms_version: Optional[str] = Field(default=None, max_length=20)


@router.post("/google/finish")
def google_finish(payload: FinishIn, request: Request,
                  gl_gpend: Optional[str] = Cookie(default=None, alias=PENDING_COOKIE),
                  apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    m = _m()
    m._check_rate_limit(request, "signup")
    from backend import legal
    from backend.compliance.audit import log_event
    with m.db() as c:
        if not _pending(c, gl_gpend):
            raise HTTPException(status_code=400, detail="google_signup_expired")
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="Name cannot be empty.")
    legal.require_current_acceptance(payload.accept_terms, payload.terms_version)
    m._age_gate(payload.date_of_birth, payload.role)
    now = datetime.utcnow().isoformat()
    with m.db() as c:
        p = _pending(c, gl_gpend)
        cur = p and c.execute("UPDATE google_pending_signups SET used_at = ? WHERE id = ? AND used_at IS NULL",
                              (now, p["id"]))
        if not p or cur.rowcount != 1:
            raise HTTPException(status_code=400, detail="google_signup_expired")
        clash = c.execute("SELECT id FROM users WHERE LOWER(email) = ? OR google_sub = ?",
                          (p["email"], p["google_sub"])).fetchone()
        if clash:
            raise HTTPException(status_code=409, detail="Could not create account.")
        uid = c.execute(
            "INSERT INTO users (email, password_hash, name, role, language, date_of_birth, "
            "email_verified_at, google_sub) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (p["email"], m.unusable_password(), name, payload.role, payload.language or "en",
             payload.date_of_birth.isoformat(), now, p["google_sub"]),
        ).lastrowid
        c.execute("INSERT INTO progress (user_id) VALUES (?)", (uid,))
        legal.record_acceptance(c, uid, request, source="google_finish")
        log_event(c, uid, "auth_signup", None, {"ip": m._client_ip(request), "method": "google"})
        user = c.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        next_path = p["next_path"]
    resp = JSONResponse({"user": m.serialize_user(user), "progress": m.serialize_progress(uid),
                         "next": next_path})
    _clear_cookie(resp, PENDING_COOKIE)
    m.rotate_session(resp, uid, apex_sess)
    return resp


@router.post("/google/disconnect")
def google_disconnect(request: Request,
                      apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    m = _m()
    user = m.session_user(apex_sess)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    if not user["google_sub"]:
        return {"ok": True, "changed": False}
    if not m.password_is_usable(user["password_hash"]):
        # Unlinking would leave no way to sign in.
        raise HTTPException(status_code=409, detail="set_password_first")
    from backend.compliance.audit import log_event
    with m.db() as c:
        c.execute("UPDATE users SET google_sub = NULL WHERE id = ?", (user["id"],))
        log_event(c, user["id"], "auth_google_unlinked", None, {"ip": m._client_ip(request)})
    return {"ok": True, "changed": True}
