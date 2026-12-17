"""Admin TOTP two-factor authentication (backend/admin_mfa.py)."""
from __future__ import annotations

import hashlib
import json
import sys

import pytest

from backend.tests.records_helpers import make_user


# ------------------------------------------------ RFC 6238 Appendix B vectors

SEED_SHA1 = b"12345678901234567890"
SEED_SHA256 = b"12345678901234567890123456789012"
SEED_SHA512 = b"1234567890123456789012345678901234567890123456789012345678901234"

RFC6238_VECTORS = [
    (59,          "94287082", "46119246", "90693936"),
    (1111111109,  "07081804", "68084774", "25091201"),
    (1111111111,  "14050471", "67062674", "99943326"),
    (1234567890,  "89005924", "91819424", "93441116"),
    (2000000000,  "69279037", "90698825", "38618901"),
    (20000000000, "65353130", "77737706", "47863826"),
]


@pytest.mark.parametrize("t,sha1,sha256,sha512", RFC6238_VECTORS)
def test_totp_rfc6238_vectors(t, sha1, sha256, sha512):
    from backend.admin_mfa import totp
    assert totp(SEED_SHA1, t, digits=8, digest=hashlib.sha1) == sha1
    assert totp(SEED_SHA256, t, digits=8, digest=hashlib.sha256) == sha256
    assert totp(SEED_SHA512, t, digits=8, digest=hashlib.sha512) == sha512


def test_match_step_window_and_replay():
    from backend.admin_mfa import match_step, totp
    t = 1_800_000_000.0
    cur = int(t // 30)
    assert match_step(SEED_SHA1, totp(SEED_SHA1, t), t, -1) == cur
    assert match_step(SEED_SHA1, totp(SEED_SHA1, t - 30), t, -1) == cur - 1   # -1 step ok
    assert match_step(SEED_SHA1, totp(SEED_SHA1, t + 30), t, -1) == cur + 1   # +1 step ok
    assert match_step(SEED_SHA1, totp(SEED_SHA1, t - 60), t, -1) is None      # -2 refused
    assert match_step(SEED_SHA1, totp(SEED_SHA1, t), t, cur) is None          # replay refused
    assert match_step(SEED_SHA1, "12a456", t, -1) is None


def test_secret_encryption_roundtrip_and_tamper(client):
    from backend.admin_mfa import decrypt_secret, encrypt_secret
    blob = encrypt_secret(b"\x01" * 20)
    assert decrypt_secret(blob) == b"\x01" * 20
    assert "AQEB" not in blob  # not plain base64 of the secret
    bad = blob[:-4] + ("AAAA" if not blob.endswith("AAAA") else "BBBB")
    with pytest.raises(ValueError):
        decrypt_secret(bad)


# ---------------------------------------------------------------- HTTP flow

@pytest.fixture
def admin(client):
    m = sys.modules["backend.main"]
    m.ADMIN_MFA_REQUIRED = True
    import backend.admin_mfa as mfa
    clock = {"t": 1_800_000_000.0}
    mfa._now = lambda: clock["t"]
    uid = make_user("boss@example.com", "admin", "Boss")
    r = client.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    assert r.status_code == 200
    client.clock2fa = clock
    client.admin_id = uid
    return client


def _code(secret_b32: str, t: float) -> str:
    from backend.admin_mfa import b32_decode, totp
    return totp(b32_decode(secret_b32), t)


def _events(uid: int) -> list[str]:
    m = sys.modules["backend.main"]
    with m.db() as c:
        return [r[0] for r in c.execute(
            "SELECT event_type FROM audit_events WHERE user_id = ? ORDER BY id", (uid,))]


def _enrol(client) -> tuple[str, list[str]]:
    start = client.post("/api/admin/2fa/enroll/start").json()
    r = client.post("/api/admin/2fa/enroll/confirm",
                    json={"code": _code(start["secret"], client.clock2fa["t"])})
    assert r.status_code == 200, r.text
    return start["secret"], r.json()["recoveryCodes"]


def test_admin_routes_need_2fa_until_enrolled_and_verified(admin):
    r = admin.get("/api/admin/audit/verify")
    assert r.status_code == 403 and r.json()["detail"] == "admin_2fa_required"
    me = admin.get("/api/me").json()
    assert me["user"]["role"] == "admin_mfa_pending"
    assert me["adminMfa"] == {"required": True, "enrolled": False, "verified": False,
                              "recoveryCodesRemaining": 0}

    start = admin.post("/api/admin/2fa/enroll/start").json()
    assert start["otpauthUri"].startswith("otpauth://totp/Goodlane:boss@example.com?secret=")
    assert len(start["secret"]) == 32
    # Wrong code: refused, logged.
    assert admin.post("/api/admin/2fa/enroll/confirm", json={"code": "000000"}).status_code == 401
    assert admin.get("/api/admin/audit/verify").status_code == 403
    r = admin.post("/api/admin/2fa/enroll/confirm",
                   json={"code": _code(start["secret"], admin.clock2fa["t"])})
    assert r.status_code == 200
    codes = r.json()["recoveryCodes"]
    assert len(codes) == 10 and len(set(codes)) == 10
    # Session was rotated and marked verified: admin routes open now.
    assert admin.get("/api/admin/audit/verify").status_code == 200
    me = admin.get("/api/me").json()
    assert me["user"]["role"] == "admin" and me["adminMfa"]["verified"] is True
    assert me["adminMfa"]["recoveryCodesRemaining"] == 10

    # Secret is stored encrypted, recovery codes hashed.
    m = sys.modules["backend.main"]
    with m.db() as c:
        row = c.execute("SELECT * FROM admin_mfa WHERE user_id = ?", (admin.admin_id,)).fetchone()
        hashes = [r[0] for r in c.execute("SELECT code_hash FROM admin_mfa_recovery_codes")]
    assert start["secret"] not in json.dumps(dict(row)) and row["secret_enc"].startswith("v1:")
    assert not any(code in hashes for code in codes)

    ev = _events(admin.admin_id)
    assert "admin_2fa_failed" in ev and "admin_2fa_enrolled" in ev


def test_new_login_is_pending_and_totp_verify_with_replay_protection(admin):
    secret, _ = _enrol(admin)
    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    assert admin.get("/api/admin/audit/verify").json()["detail"] == "admin_2fa_required"
    # Enrolled but unverified: can't re-enrol (stolen password can't swap the authenticator).
    assert admin.post("/api/admin/2fa/enroll/start").status_code == 403

    admin.clock2fa["t"] += 90  # a later step than the enrolment code
    code = _code(secret, admin.clock2fa["t"])
    assert admin.post("/api/admin/2fa/verify", json={"code": code}).status_code == 200
    assert admin.get("/api/admin/audit/verify").status_code == 200

    # Same code again in a fresh session: replay refused.
    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    r = admin.post("/api/admin/2fa/verify", json={"code": code})
    assert r.status_code == 401
    # A code from the previous step (older than the last used one) is refused too.
    assert admin.post("/api/admin/2fa/verify",
                      json={"code": _code(secret, admin.clock2fa["t"] - 30)}).status_code == 401
    # Next step works.
    admin.clock2fa["t"] += 30
    assert admin.post("/api/admin/2fa/verify",
                      json={"code": _code(secret, admin.clock2fa["t"])}).status_code == 200
    ev = _events(admin.admin_id)
    assert ev.count("admin_2fa_verified") == 2 and "admin_2fa_failed" in ev


def test_verify_is_rate_limited(admin):
    _enrol(admin)
    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    statuses = [admin.post("/api/admin/2fa/verify", json={"code": "000000"}).status_code
                for _ in range(7)]
    assert statuses[:4] == [401] * 4 and 429 in statuses


def test_recovery_codes_are_single_use(admin):
    m = sys.modules["backend.main"]
    secret, codes = _enrol(admin)
    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    assert admin.post("/api/admin/2fa/verify", json={"recovery_code": "aaaa-bbbb-cccc-dddd"}).status_code == 401
    assert admin.post("/api/admin/2fa/verify", json={"recovery_code": codes[0].upper()}).status_code == 200
    assert admin.get("/api/admin/audit/verify").status_code == 200
    assert admin.get("/api/me").json()["adminMfa"]["recoveryCodesRemaining"] == 9

    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    assert admin.post("/api/admin/2fa/verify", json={"recovery_code": codes[0]}).status_code == 401
    assert "admin_2fa_recovery_code_used" in _events(admin.admin_id)

    # Regenerating needs a verified session, and replaces the old set.
    assert admin.post("/api/admin/2fa/recovery-codes").status_code == 403
    assert admin.post("/api/admin/2fa/verify", json={"recovery_code": codes[1]}).status_code == 200
    new = admin.post("/api/admin/2fa/recovery-codes").json()["recoveryCodes"]
    assert len(new) == 10
    m._rate_limit_buckets.clear()  # every attempt counts toward the 5-per-5-min limit
    admin.post("/api/logout")
    admin.post("/api/login", json={"email": "boss@example.com", "password": "correcthorse1"})
    assert admin.post("/api/admin/2fa/verify", json={"recovery_code": codes[2]}).status_code == 401


def test_pending_admin_loses_role_based_bypasses_and_non_admins_unaffected(admin):
    m = sys.modules["backend.main"]
    # Pending admin: admin pages are not served, the role-based content bypass is off.
    assert admin.get("/admin-lockouts.html", follow_redirects=False).status_code == 404
    # Non-admins can't touch the 2FA endpoints.
    teen = make_user("kid@example.com", "teen", "Kid")
    admin.cookies.set(m.SESSION_COOKIE, m.create_session(teen))
    assert admin.post("/api/admin/2fa/enroll/start").status_code == 403
    assert admin.get("/api/me").json()["adminMfa"] is None
    assert admin.get("/api/me").json()["user"]["role"] == "teen"
