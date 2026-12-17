"""Admin two-factor authentication: TOTP (RFC 6238) + single-use recovery codes.

Stdlib only (hmac / hashlib / base64 / struct / secrets). No new dependency.

How the gate works
------------------
* sessions.mfa_verified_at is NULL for every new session. For an admin that
  NULL means "mfa_pending": backend.main.session_user() reports the role as
  "admin_mfa_pending" (not "admin"), so every `role == "admin"` check in the
  app fails closed, and require_admin answers 403 `admin_2fa_required`.
* The session becomes "mfa_verified" only through this module: a TOTP code
  (±1 step of 30 s, replay-protected by the last used step) or a recovery
  code (single use, stored as SHA-256). On success the session is ROTATED
  (fresh cookie, privilege change) and the new row carries mfa_verified_at.
* An admin who has not enrolled yet can enrol from the pending state. Once
  enrolled, re-enrolment needs a verified session, so a stolen password alone
  can never replace the authenticator.

Secret at rest
--------------
The TOTP secret is encrypted with an HMAC-SHA256 counter-mode keystream and
authenticated with a separate HMAC-SHA256 tag (encrypt-then-MAC), both keys
derived from a master key. Master key: APEX_MFA_KEY (any string; hashed to
32 bytes), else a random key file next to the DB (<db>.mfa.key, gitignored).
Keep that key out of DB backups; with the env var it never touches disk.

Audit events: admin_2fa_enroll_started, admin_2fa_enrolled, admin_2fa_verified,
admin_2fa_failed, admin_2fa_recovery_code_used, admin_2fa_recovery_codes_regenerated.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
import sqlite3
import struct
import time
import urllib.parse
import warnings
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

TOTP_STEP_SEC = 30
TOTP_DIGITS = 6
TOTP_WINDOW = 1            # accept the previous, current and next step
SECRET_BYTES = 20          # 160 bits, RFC 4226 recommendation
RECOVERY_CODE_COUNT = 10
ISSUER = "Goodlane"
# Per account: 5 code attempts per 5 minutes (a 6-digit code over 3 steps
# gives ~3e-6 odds per guess, so this caps an online attacker hard).
VERIFY_LIMIT, VERIFY_WINDOW_SEC = 5, 300.0

router = APIRouter(prefix="/api/admin/2fa")


def _m():
    import backend.main as m
    return m


# ---------------------------------------------------------------- TOTP core

def hotp(key: bytes, counter: int, digits: int = TOTP_DIGITS, digest=hashlib.sha1) -> str:
    """RFC 4226 HOTP value for `counter`."""
    mac = hmac.new(key, struct.pack(">Q", counter), digest).digest()
    offset = mac[-1] & 0x0F
    binary = struct.unpack(">I", mac[offset:offset + 4])[0] & 0x7FFFFFFF
    return str(binary % (10 ** digits)).zfill(digits)


def totp(key: bytes, at: float, step: int = TOTP_STEP_SEC, digits: int = TOTP_DIGITS,
         digest=hashlib.sha1) -> str:
    """RFC 6238 TOTP value at unix time `at` (T0 = 0)."""
    return hotp(key, int(at // step), digits, digest)


def match_step(key: bytes, code: str, at: float, last_used_step: int,
               window: int = TOTP_WINDOW) -> Optional[int]:
    """Return the time step `code` matches within ±window, or None. Steps at or
    before `last_used_step` are refused (replay protection)."""
    code = (code or "").strip().replace(" ", "")
    if len(code) != TOTP_DIGITS or not code.isdigit():
        return None
    current = int(at // TOTP_STEP_SEC)
    found = None
    for s in range(current - window, current + window + 1):
        # Compare every candidate (no early exit) so timing does not reveal which matched.
        if hmac.compare_digest(hotp(key, s), code) and s > last_used_step and found is None:
            found = s
    return found


def b32_secret(raw: bytes) -> str:
    return base64.b32encode(raw).decode("ascii").rstrip("=")


def b32_decode(secret: str) -> bytes:
    s = secret.strip().replace(" ", "").upper()
    return base64.b32decode(s + "=" * (-len(s) % 8))


def otpauth_uri(secret_b32: str, account: str) -> str:
    label = urllib.parse.quote(f"{ISSUER}:{account}", safe="@:")
    q = urllib.parse.urlencode({"secret": secret_b32, "issuer": ISSUER, "algorithm": "SHA1",
                                "digits": TOTP_DIGITS, "period": TOTP_STEP_SEC})
    return f"otpauth://totp/{label}?{q}"


def _now() -> float:  # patched in tests
    return time.time()


# ------------------------------------------------------- secret encryption

def _key_file() -> Path:
    db_path = Path(_m().DB_PATH)
    return db_path.with_name(db_path.name + ".mfa.key")


def _master_key() -> bytes:
    env = os.environ.get("APEX_MFA_KEY", "").strip()
    if env:
        return hashlib.sha256(env.encode("utf-8")).digest()
    path = _key_file()
    if not path.exists():
        if _m().IS_PRODUCTION:
            warnings.warn("APEX_MFA_KEY is unset: admin TOTP secrets are encrypted with a key "
                          f"file at {path}. Set APEX_MFA_KEY and keep it out of DB backups.",
                          RuntimeWarning)
        path.parent.mkdir(parents=True, exist_ok=True)
        fd = os.open(str(path), os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(secrets.token_hex(32))
    return bytes.fromhex(path.read_text().strip())


def _subkeys() -> tuple[bytes, bytes]:
    mk = _master_key()
    return (hmac.new(mk, b"goodlane-mfa-enc-v1", hashlib.sha256).digest(),
            hmac.new(mk, b"goodlane-mfa-mac-v1", hashlib.sha256).digest())


def _keystream(enc_key: bytes, nonce: bytes, n: int) -> bytes:
    out, ctr = b"", 0
    while len(out) < n:
        out += hmac.new(enc_key, nonce + struct.pack(">Q", ctr), hashlib.sha256).digest()
        ctr += 1
    return out[:n]


def encrypt_secret(raw: bytes) -> str:
    enc_key, mac_key = _subkeys()
    nonce = secrets.token_bytes(16)
    ct = bytes(a ^ b for a, b in zip(raw, _keystream(enc_key, nonce, len(raw))))
    tag = hmac.new(mac_key, b"v1" + nonce + ct, hashlib.sha256).digest()
    return "v1:" + base64.urlsafe_b64encode(nonce + ct + tag).decode("ascii")


def decrypt_secret(blob: str) -> bytes:
    if not blob or not blob.startswith("v1:"):
        raise ValueError("bad mfa secret format")
    data = base64.urlsafe_b64decode(blob[3:].encode("ascii"))
    nonce, ct, tag = data[:16], data[16:-32], data[-32:]
    enc_key, mac_key = _subkeys()
    if not hmac.compare_digest(tag, hmac.new(mac_key, b"v1" + nonce + ct, hashlib.sha256).digest()):
        raise ValueError("mfa secret failed authentication (wrong APEX_MFA_KEY?)")
    return bytes(a ^ b for a, b in zip(ct, _keystream(enc_key, nonce, len(ct))))


# ---------------------------------------------------------- recovery codes

_RC_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"  # no 0/o/1/l/i


def _new_recovery_code() -> str:
    # 16 chars from a 31-symbol alphabet: ~79 bits. Shown as xxxx-xxxx-xxxx-xxxx.
    s = "".join(secrets.choice(_RC_ALPHABET) for _ in range(16))
    return "-".join(s[i:i + 4] for i in range(0, 16, 4))


def _norm_recovery(code: str) -> str:
    return "".join(ch for ch in (code or "").lower() if ch.isalnum())


def _hash_recovery(code: str) -> str:
    return hashlib.sha256(("goodlane-rc-v1:" + _norm_recovery(code)).encode("utf-8")).hexdigest()


# ------------------------------------------------------------------ schema

def init_admin_mfa_schema(c: sqlite3.Connection) -> None:
    try:
        c.execute("ALTER TABLE sessions ADD COLUMN mfa_verified_at TEXT")
    except sqlite3.OperationalError:
        pass
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS admin_mfa (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            secret_enc TEXT,              -- confirmed secret (encrypted), NULL until enrolled
            pending_secret_enc TEXT,      -- secret being enrolled, until confirmed
            enrolled_at TEXT,
            last_used_step INTEGER NOT NULL DEFAULT -1,
            updated_at TEXT
        );
        CREATE TABLE IF NOT EXISTS admin_mfa_recovery_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            code_hash TEXT NOT NULL,
            created_at TEXT NOT NULL,
            used_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_admin_mfa_rc_user ON admin_mfa_recovery_codes(user_id);
        """
    )


# ----------------------------------------------------------------- helpers

def _row(c: sqlite3.Connection, uid: int) -> Optional[sqlite3.Row]:
    return c.execute("SELECT * FROM admin_mfa WHERE user_id = ?", (uid,)).fetchone()


def is_enrolled(c: sqlite3.Connection, uid: int) -> bool:
    r = _row(c, uid)
    return bool(r and r["secret_enc"] and r["enrolled_at"])


def status_for(c: sqlite3.Connection, user) -> dict:
    """Shape reported by GET /api/admin/2fa/status and /api/me (admins only)."""
    remaining = c.execute("SELECT COUNT(*) FROM admin_mfa_recovery_codes "
                          "WHERE user_id = ? AND used_at IS NULL", (user["id"],)).fetchone()[0]
    return {"required": True, "enrolled": is_enrolled(c, user["id"]),
            "verified": bool(user["session_mfa_verified_at"]),
            "recoveryCodesRemaining": remaining}


def _audit(c: sqlite3.Connection, uid: int, event: str, request: Request, **extra) -> None:
    from backend.compliance.audit import log_event
    log_event(c, uid, event, None, {"ip": _m()._client_ip(request), **extra})


def _issue_recovery_codes(c: sqlite3.Connection, uid: int) -> list[str]:
    now = datetime.utcnow().isoformat()
    c.execute("DELETE FROM admin_mfa_recovery_codes WHERE user_id = ?", (uid,))
    codes = [_new_recovery_code() for _ in range(RECOVERY_CODE_COUNT)]
    c.executemany("INSERT INTO admin_mfa_recovery_codes (user_id, code_hash, created_at) VALUES (?, ?, ?)",
                  [(uid, _hash_recovery(x), now) for x in codes])
    return codes


def _mark_session_verified(response: Response, uid: int, old_token: Optional[str]) -> None:
    """Privilege change: rotate the session and mark the NEW one verified."""
    m = _m()
    token = m.rotate_session(response, uid, old_token)
    with m.db() as c:
        c.execute("UPDATE sessions SET mfa_verified_at = ? WHERE token = ?",
                  (datetime.utcnow().isoformat(), m.hash_session_token(token)))


def _throttle(request: Request, uid: int) -> None:
    m = _m()
    m._check_rate_limit(request, "admin_2fa")
    m._check_rate_limit(None, "admin_2fa_acct", limit=VERIFY_LIMIT, window=VERIFY_WINDOW_SEC,
                        subject=str(uid))


def require_admin_account(apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    """An admin ACCOUNT, verified or not (enrol/verify endpoints only)."""
    user = _m().session_user(apex_sess)
    if not user or user["account_role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


def _block_if_enrolled_unverified(c: sqlite3.Connection, user) -> None:
    if is_enrolled(c, user["id"]) and not user["session_mfa_verified_at"]:
        raise HTTPException(status_code=403, detail="admin_2fa_required")


# ------------------------------------------------------------------ routes

class CodeIn(BaseModel):
    code: str = Field(min_length=6, max_length=10)


class VerifyIn(BaseModel):
    code: Optional[str] = Field(default=None, max_length=10)
    recovery_code: Optional[str] = Field(default=None, max_length=40)


@router.get("/status")
def get_status(user=Depends(require_admin_account)):
    with _m().db() as c:
        return status_for(c, user)


@router.post("/enroll/start")
def enroll_start(request: Request, user=Depends(require_admin_account)):
    m = _m()
    raw = secrets.token_bytes(SECRET_BYTES)
    with m.db() as c:
        _block_if_enrolled_unverified(c, user)
        now = datetime.utcnow().isoformat()
        c.execute("INSERT INTO admin_mfa (user_id, pending_secret_enc, updated_at) VALUES (?, ?, ?) "
                  "ON CONFLICT(user_id) DO UPDATE SET pending_secret_enc = excluded.pending_secret_enc, "
                  "updated_at = excluded.updated_at", (user["id"], encrypt_secret(raw), now))
        _audit(c, user["id"], "admin_2fa_enroll_started", request)
    secret = b32_secret(raw)
    return {"secret": secret, "otpauthUri": otpauth_uri(secret, user["email"]),
            "digits": TOTP_DIGITS, "period": TOTP_STEP_SEC}


@router.post("/enroll/confirm")
def enroll_confirm(payload: CodeIn, request: Request, response: Response,
                   apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess"),
                   user=Depends(require_admin_account)):
    m = _m()
    _throttle(request, user["id"])
    with m.db() as c:
        _block_if_enrolled_unverified(c, user)
        row = _row(c, user["id"])
        if not row or not row["pending_secret_enc"]:
            raise HTTPException(status_code=409, detail="no_enrollment_in_progress")
        key = decrypt_secret(row["pending_secret_enc"])
        step = match_step(key, payload.code, _now(), -1)
        if step is None:
            _audit(c, user["id"], "admin_2fa_failed", request, stage="enroll")
            raise HTTPException(status_code=401, detail="invalid_code")
        c.execute("UPDATE admin_mfa SET secret_enc = pending_secret_enc, pending_secret_enc = NULL, "
                  "enrolled_at = ?, last_used_step = ?, updated_at = ? WHERE user_id = ?",
                  (datetime.utcnow().isoformat(), step, datetime.utcnow().isoformat(), user["id"]))
        codes = _issue_recovery_codes(c, user["id"])
        _audit(c, user["id"], "admin_2fa_enrolled", request)
    _mark_session_verified(response, user["id"], apex_sess)
    return {"ok": True, "recoveryCodes": codes}


@router.post("/verify")
def verify(payload: VerifyIn, request: Request, response: Response,
           apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess"),
           user=Depends(require_admin_account)):
    m = _m()
    if bool(payload.code) == bool(payload.recovery_code):
        raise HTTPException(status_code=422, detail="give code or recovery_code")
    _throttle(request, user["id"])
    with m.db() as c:
        row = _row(c, user["id"])
        if not (row and row["secret_enc"] and row["enrolled_at"]):
            raise HTTPException(status_code=409, detail="not_enrolled")
        if payload.code:
            step = match_step(decrypt_secret(row["secret_enc"]), payload.code, _now(),
                              int(row["last_used_step"]))
            if step is None:
                _audit(c, user["id"], "admin_2fa_failed", request, method="totp")
                raise HTTPException(status_code=401, detail="invalid_code")
            # Conditional update: two concurrent requests with one code can't both win.
            cur = c.execute("UPDATE admin_mfa SET last_used_step = ?, updated_at = ? "
                            "WHERE user_id = ? AND last_used_step < ?",
                            (step, datetime.utcnow().isoformat(), user["id"], step))
            if cur.rowcount != 1:
                _audit(c, user["id"], "admin_2fa_failed", request, method="totp", reason="replay")
                raise HTTPException(status_code=401, detail="invalid_code")
            _audit(c, user["id"], "admin_2fa_verified", request, method="totp")
        else:
            h = _hash_recovery(payload.recovery_code)
            cur = c.execute("UPDATE admin_mfa_recovery_codes SET used_at = ? "
                            "WHERE user_id = ? AND code_hash = ? AND used_at IS NULL",
                            (datetime.utcnow().isoformat(), user["id"], h))
            if cur.rowcount != 1:
                _audit(c, user["id"], "admin_2fa_failed", request, method="recovery_code")
                raise HTTPException(status_code=401, detail="invalid_code")
            remaining = c.execute("SELECT COUNT(*) FROM admin_mfa_recovery_codes "
                                  "WHERE user_id = ? AND used_at IS NULL", (user["id"],)).fetchone()[0]
            _audit(c, user["id"], "admin_2fa_recovery_code_used", request, remaining=remaining)
    _mark_session_verified(response, user["id"], apex_sess)
    return {"ok": True}


def _require_admin_verified(apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    return _m().require_admin(apex_sess)


@router.post("/recovery-codes")
def regenerate_recovery_codes(request: Request, user=Depends(_require_admin_verified)):
    with _m().db() as c:
        codes = _issue_recovery_codes(c, user["id"])
        _audit(c, user["id"], "admin_2fa_recovery_codes_regenerated", request)
    return {"ok": True, "recoveryCodes": codes}
