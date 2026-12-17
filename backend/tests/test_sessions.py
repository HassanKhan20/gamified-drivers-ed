"""Sessions, fail-closed env, CSRF and the leak checks on the auth surface."""
from __future__ import annotations

import hashlib
import importlib
import sys

import pytest

PW = "correcthorse1"


def _signup(client, email="s@example.com", role="teen", dob="2008-01-01", **extra):
    r = client.post("/api/signup", json={"email": email, "password": PW, "name": "Sam",
                                         "role": role, "date_of_birth": dob, **extra})
    assert r.status_code == 200, r.text
    return r


def _main():
    return sys.modules["backend.main"]


def _session_rows(user_email=None):
    m = _main()
    with m.db() as c:
        return [dict(r) for r in c.execute("SELECT * FROM sessions").fetchall()]


# ---------- hashed tokens ----------

def test_only_the_sha256_of_the_token_is_stored(client):
    _signup(client)
    raw = client.cookies.get("apex_sess")
    assert raw
    rows = _session_rows()
    assert len(rows) == 1
    assert rows[0]["token"] == hashlib.sha256(raw.encode()).hexdigest()
    assert raw not in str(rows)
    assert client.get("/api/me").status_code == 200


def test_legacy_plaintext_sessions_are_deleted_on_startup(client):
    m = _main()
    with m.db() as c:
        uid = c.execute("INSERT INTO users (email, password_hash) VALUES ('old@example.com', 'x')").lastrowid
        c.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, '2999-01-01')",
                  ("A" * 43, uid))
        m._init_auth_schema(c)
        assert c.execute("SELECT COUNT(*) FROM sessions WHERE user_id = ?", (uid,)).fetchone()[0] == 0
    # A legacy raw token in a cookie no longer authenticates.
    client.cookies.set("apex_sess", "A" * 43)
    assert client.get("/api/me").status_code == 401


def test_login_rotates_the_session(client):
    _signup(client)
    old = client.cookies.get("apex_sess")
    r = client.post("/api/login", json={"email": "s@example.com", "password": PW})
    assert r.status_code == 200
    new = client.cookies.get("apex_sess")
    assert new and new != old
    from fastapi.testclient import TestClient
    stale = TestClient(client.app)
    stale.cookies.set("apex_sess", old)
    assert stale.get("/api/me").status_code == 401
    assert client.get("/api/me").status_code == 200


def test_session_cookie_flags(client):
    r = client.post("/api/signup", json={"email": "f@example.com", "password": PW, "role": "teen",
                                         "date_of_birth": "2008-01-01"})
    sc = r.headers["set-cookie"].lower()
    assert "httponly" in sc and "samesite=lax" in sc


def test_password_change_revokes_every_session_and_rotates(client):
    from fastapi.testclient import TestClient
    _signup(client)
    other = TestClient(client.app)
    assert other.post("/api/login", json={"email": "s@example.com", "password": PW}).status_code == 200
    before = client.cookies.get("apex_sess")
    r = client.post("/api/me/password", json={"current_password": PW, "new_password": "newpassword22"})
    assert r.status_code == 200, r.text
    assert other.get("/api/me").status_code == 401          # other device out
    assert client.cookies.get("apex_sess") != before         # this one rotated
    assert client.get("/api/me").status_code == 200
    stale = TestClient(client.app)
    stale.cookies.set("apex_sess", before)
    assert stale.get("/api/me").status_code == 401


def test_logout_revokes(client):
    _signup(client)
    raw = client.cookies.get("apex_sess")
    client.post("/api/logout")
    from fastapi.testclient import TestClient
    t = TestClient(client.app)
    t.cookies.set("apex_sess", raw)
    assert t.get("/api/me").status_code == 401
    assert _session_rows() == []


# ---------- login leaks ----------

def test_login_errors_are_generic(client):
    _signup(client)
    a = client.post("/api/login", json={"email": "nobody@example.com", "password": PW})
    b = client.post("/api/login", json={"email": "s@example.com", "password": "wrongpassword9"})
    assert a.status_code == b.status_code == 401
    assert a.json() == b.json()


def test_login_does_full_work_for_accounts_without_a_password(client, monkeypatch):
    m = _main()
    with m.db() as c:
        c.execute("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'teen')",
                  ("g@example.com", m.unusable_password()))
    assert m.verify_password("anything12", m.unusable_password()) is False
    calls = []
    real = m.verify_password
    monkeypatch.setattr(m, "verify_password", lambda pw, stored: calls.append(stored) or real(pw, stored))
    r = client.post("/api/login", json={"email": "g@example.com", "password": "anything12"})
    assert r.status_code == 401
    assert m._dummy_hash() in calls   # PBKDF2 ran, same as for a real account


def test_login_per_account_throttle(client):
    _signup(client)
    codes = []
    for i in range(12):
        # different "IPs" can't be simulated with TestClient; the per-account
        # limit (10 / 5 min) trips at the same point as the per-IP one here,
        # so just prove a 429 appears and the error stays generic before it.
        codes.append(client.post("/api/login", json={"email": "s@example.com", "password": "wrongpass99"}).status_code)
    assert codes[0] == 401 and 429 in codes


def test_me_never_returns_secrets(client):
    _signup(client)
    raw = client.cookies.get("apex_sess")
    body = client.get("/api/me").json()
    text = str(body)
    assert "password" not in str(body["user"]).lower()
    assert "pbkdf2" not in text and raw not in text and "google_sub" not in text
    assert body["emailVerified"] is False
    assert body["needsLegalAcceptance"] is False
    assert body["auth"] == {"hasPassword": True, "googleLinked": False}


def test_admin_role_cannot_be_self_assigned(client):
    r = client.post("/api/signup", json={"email": "a@example.com", "password": PW, "role": "admin",
                                         "date_of_birth": "1990-01-01"})
    assert r.status_code == 422
    _signup(client, email="b@example.com")
    client.post("/api/me/profile", json={"name": "x", "role": "admin"})
    assert client.get("/api/me").json()["user"]["role"] == "teen"


def test_security_headers_present(client):
    r = client.get("/api/health")
    for h in ("x-frame-options", "x-content-type-options", "referrer-policy", "content-security-policy"):
        assert h in r.headers


# ---------- CSRF ----------

def test_cross_site_origin_is_refused(client):
    _signup(client)
    r = client.post("/api/me/profile", json={"name": "Eve"}, headers={"Origin": "https://evil.example"})
    assert r.status_code == 403
    assert r.json()["detail"] == "cross_site_request_blocked"
    r = client.post("/api/logout", headers={"Referer": "https://evil.example/page"})
    assert r.status_code == 403
    r = client.post("/api/logout", headers={"Origin": "null"})
    assert r.status_code == 403
    assert client.get("/api/me").status_code == 200


def test_same_origin_and_allowed_origins_pass(client):
    _signup(client)
    assert client.post("/api/me/profile", json={"name": "A"},
                       headers={"Origin": "http://testserver"}).status_code == 200
    assert client.post("/api/me/profile", json={"name": "B"},
                       headers={"Referer": "http://testserver/settings.html"}).status_code == 200
    assert client.post("/api/me/profile", json={"name": "C"},
                       headers={"Origin": "http://127.0.0.1:8000"}).status_code == 200  # dev allow-list
    assert client.post("/api/me/profile", json={"name": "D"}).status_code == 200      # no header


# ---------- fail closed ----------

def _fresh_main(monkeypatch, tmp_path, env_value):
    monkeypatch.setenv("APEX_DB_PATH", str(tmp_path / "prod.db"))
    if env_value is None:
        monkeypatch.delenv("APEX_ENV", raising=False)
    else:
        monkeypatch.setenv("APEX_ENV", env_value)
    for name in list(sys.modules):
        if name.startswith("backend.") and not name.startswith("backend.tests"):
            del sys.modules[name]
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return importlib.import_module("backend.main")


@pytest.mark.parametrize("env_value", [None, "", "staging", "Production"])
def test_apex_env_defaults_to_production(monkeypatch, tmp_path, env_value):
    from fastapi.testclient import TestClient
    m = _fresh_main(monkeypatch, tmp_path, env_value)
    assert m.IS_PRODUCTION is True
    import os
    assert os.environ["APEX_ENV"] == "production"
    t = TestClient(m.app)
    assert t.get("/docs").status_code == 404
    assert t.get("/openapi.json").status_code == 404
    t.post("/api/signup", json={"email": "p@example.com", "password": PW, "role": "teen",
                                "date_of_birth": "2008-01-01", "accept_terms": True,
                                "terms_version": sys.modules["backend.legal"].TERMS_VERSION})
    for path in ("/api/compliance/_debug/set_admin", "/api/compliance/_debug/log",
                 "/api/compliance/_debug/open_lockout"):
        assert t.post(path, json={}).status_code in (404, 405), path
    # Simulated payment provider refuses in production.
    assert t.post("/api/checkout", json={"sku": "ptde"}).status_code != 200
    # Google redirect URI is never built from the Host header in production.
    import backend.auth_google as ag
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "cid")
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "sec")
    monkeypatch.delenv("GOOGLE_REDIRECT_URI", raising=False)
    monkeypatch.delenv("APEX_PUBLIC_URL", raising=False)
    assert t.get("/api/auth/providers").json() == {"google": False}


def test_explicit_development_enables_dev_tools(monkeypatch, tmp_path):
    from fastapi.testclient import TestClient
    m = _fresh_main(monkeypatch, tmp_path, "development")
    assert m.IS_PRODUCTION is False
    assert TestClient(m.app).get("/openapi.json").status_code == 200
