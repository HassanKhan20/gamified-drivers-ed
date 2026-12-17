"""Password reset + email verification (backend/auth_recovery.py)."""
from __future__ import annotations

import re
import sys

PW = "correcthorse1"


def _m():
    return sys.modules["backend.main"]


def _rows(sql, *args):
    with _m().db() as c:
        return [dict(r) for r in c.execute(sql, args).fetchall()]


def _signup(client, email="r@example.com", lang="en"):
    r = client.post("/api/signup", json={"email": email, "password": PW, "name": "Rae", "role": "teen",
                                         "language": lang, "date_of_birth": "2008-01-01"})
    assert r.status_code == 200, r.text


def _token_from_outbox(kind, to):
    rows = _rows("SELECT body_text FROM email_outbox WHERE kind = ? AND to_addr = ? ORDER BY id DESC", kind, to)
    assert rows, f"no {kind} email to {to}"
    m = re.search(r"#token=([A-Za-z0-9_\-]+)", rows[0]["body_text"])
    assert m
    return m.group(1)


# ---------- forgot ----------

def test_forgot_is_generic_and_only_mails_real_accounts(client):
    _signup(client)
    a = client.post("/api/auth/password/forgot", json={"email": "R@Example.com"})
    b = client.post("/api/auth/password/forgot", json={"email": "ghost@example.com"})
    assert a.status_code == b.status_code == 200
    assert a.json() == b.json()
    assert len(_rows("SELECT * FROM email_outbox WHERE kind = 'password_reset'")) == 1
    body = _rows("SELECT body_text FROM email_outbox WHERE kind = 'password_reset'")[0]["body_text"]
    assert "http://testserver/reset.html#token=" in body   # dev: request base URL; token in fragment
    tok = _token_from_outbox("password_reset", "r@example.com")
    assert tok not in str(_rows("SELECT * FROM auth_tokens"))   # stored hashed


def test_forgot_uses_public_url(client, monkeypatch):
    monkeypatch.setenv("APEX_PUBLIC_URL", "https://goodlanedriving.com")
    _signup(client)
    client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
    body = _rows("SELECT body_text FROM email_outbox WHERE kind = 'password_reset'")[0]["body_text"]
    assert "https://goodlanedriving.com/reset.html#token=" in body


def test_forgot_is_rate_limited(client):
    codes = [client.post("/api/auth/password/forgot", json={"email": f"x{i}@example.com"}).status_code
             for i in range(7)]
    assert codes[:5] == [200] * 5 and 429 in codes[5:]


def test_forgot_per_address_limit_stays_generic(client):
    _signup(client)
    for _ in range(5):  # within the per-IP limit (5/min), over the per-address one (3/15 min)
        r = client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
        assert r.status_code == 200
        assert r.json()["ok"] is True
    assert len(_rows("SELECT * FROM email_outbox WHERE kind = 'password_reset'")) == 3


# ---------- reset ----------

def test_reset_flow_revokes_sessions_and_is_single_use(client):
    from fastapi.testclient import TestClient
    _signup(client)
    other = TestClient(client.app)
    other.post("/api/login", json={"email": "r@example.com", "password": PW})
    client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
    tok = _token_from_outbox("password_reset", "r@example.com")
    assert client.post("/api/auth/password/reset/check", json={"token": tok}).json() == {"valid": True}

    # A weak password is rejected and does NOT burn the link.
    assert client.post("/api/auth/password/reset", json={"token": tok, "new_password": "aaaaaaaaaaaa"}).status_code == 422
    r = client.post("/api/auth/password/reset", json={"token": tok, "new_password": "brandnewpass7"})
    assert r.status_code == 200, r.text
    assert client.get("/api/me").status_code == 401
    assert other.get("/api/me").status_code == 401
    assert client.post("/api/login", json={"email": "r@example.com", "password": PW}).status_code == 401
    assert client.post("/api/login", json={"email": "r@example.com", "password": "brandnewpass7"}).status_code == 200
    # Single use.
    assert client.post("/api/auth/password/reset", json={"token": tok, "new_password": "anotherpass8"}).status_code == 400
    assert client.post("/api/auth/password/reset/check", json={"token": tok}).json() == {"valid": False}
    assert _rows("SELECT * FROM audit_events WHERE event_type = 'auth_password_reset'")
    # Reaching the inbox proves the address.
    assert client.get("/api/me").json()["emailVerified"] is True


def test_reset_token_expires(client):
    _signup(client)
    client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
    tok = _token_from_outbox("password_reset", "r@example.com")
    with _m().db() as c:
        c.execute("UPDATE auth_tokens SET expires_at = '2000-01-01T00:00:00'")
    assert client.post("/api/auth/password/reset", json={"token": tok, "new_password": "brandnewpass7"}).status_code == 400


def test_new_reset_request_supersedes_old_link(client):
    _signup(client)
    client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
    first = _token_from_outbox("password_reset", "r@example.com")
    client.post("/api/auth/password/forgot", json={"email": "r@example.com"})
    second = _token_from_outbox("password_reset", "r@example.com")
    assert first != second
    assert client.post("/api/auth/password/reset", json={"token": first, "new_password": "brandnewpass7"}).status_code == 400
    assert client.post("/api/auth/password/reset", json={"token": second, "new_password": "brandnewpass7"}).status_code == 200


def test_garbage_token_rejected(client):
    r = client.post("/api/auth/password/reset", json={"token": "x" * 43, "new_password": "brandnewpass7"})
    assert r.status_code == 400


# ---------- email verification ----------

def test_signup_sends_verification_and_link_verifies(client):
    _signup(client, lang="es")
    assert client.get("/api/me").json()["emailVerified"] is False
    row = _rows("SELECT * FROM email_outbox WHERE kind = 'verify_email'")[0]
    assert "Confirma" in row["subject"]           # user's language
    tok = _token_from_outbox("verify_email", "r@example.com")
    r = client.post("/api/auth/email/verify", json={"token": tok})
    assert r.status_code == 200
    assert client.get("/api/me").json()["emailVerified"] is True
    assert _rows("SELECT email_verified_at FROM users")[0]["email_verified_at"]
    assert client.post("/api/auth/email/verify", json={"token": tok}).status_code == 400


def test_resend_requires_session_and_is_rate_limited(client):
    assert client.post("/api/auth/email/resend").status_code == 401
    _signup(client)
    codes = [client.post("/api/auth/email/resend").status_code for _ in range(5)]
    assert codes[:3] == [200] * 3 and 429 in codes[3:]
    # Only the newest link works.
    tok = _token_from_outbox("verify_email", "r@example.com")
    assert client.post("/api/auth/email/verify", json={"token": tok}).status_code == 200
    _m()._rate_limit_buckets.clear()
    assert client.post("/api/auth/email/resend").json() == {"ok": True, "already": True}


def test_resend_reports_failure_in_production_without_mail(client, monkeypatch):
    _signup(client)
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    monkeypatch.setenv("APEX_ENV", "production")   # mailer: not_sent counts as failure
    r = client.post("/api/auth/email/resend")
    assert r.status_code == 503 and r.json()["detail"] == "email_not_sent"
