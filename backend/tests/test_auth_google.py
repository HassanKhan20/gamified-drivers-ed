"""Sign in with Google (backend/auth_google.py).

Google is never contacted: the token exchange and the JWKS fetch are
monkeypatched. ID tokens are really RS256-signed with a key generated here, so
the signature check runs for real.
"""
from __future__ import annotations

import base64
import functools
import hashlib
import json
import random
import sys
import time
import urllib.parse

import pytest

CLIENT_ID = "test-client.apps.googleusercontent.com"
PW = "correcthorse1"


# ---------- tiny RSA for tests (pure Python) ----------

_SMALL_PRIMES = [p for p in range(3, 2000, 2) if all(p % d for d in range(3, int(p ** 0.5) + 1, 2))]


def _probable_prime(n: int, rng: random.Random) -> bool:
    for p in _SMALL_PRIMES:
        if n % p == 0:
            return n == p
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2; s += 1
    for _ in range(24):
        x = pow(rng.randrange(2, n - 1), d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def _prime(bits: int, rng: random.Random) -> int:
    while True:
        c = rng.getrandbits(bits) | (1 << (bits - 1)) | (1 << (bits - 2)) | 1
        if _probable_prime(c, rng):
            return c


@functools.lru_cache(maxsize=2)
def rsa_key(seed: int = 7):
    rng = random.Random(seed)
    e = 65537
    while True:
        p, q = _prime(1024, rng), _prime(1024, rng)
        phi = (p - 1) * (q - 1)
        if p != q and phi % e:
            n = p * q
            return n, e, pow(e, -1, phi)


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def _int_b64(i: int) -> str:
    return _b64(i.to_bytes((i.bit_length() + 7) // 8, "big"))


def sign_jwt(claims: dict, *, kid="k1", alg="RS256", key_seed=7) -> str:
    n, e, d = rsa_key(key_seed)
    h = _b64(json.dumps({"alg": alg, "kid": kid, "typ": "JWT"}).encode())
    p = _b64(json.dumps(claims).encode())
    k = (n.bit_length() + 7) // 8
    t = bytes.fromhex("3031300d060960864801650304020105000420") + hashlib.sha256(f"{h}.{p}".encode()).digest()
    em = b"\x00\x01" + b"\xff" * (k - len(t) - 3) + b"\x00" + t
    s = pow(int.from_bytes(em, "big"), d, n).to_bytes(k, "big")
    return f"{h}.{p}.{_b64(s)}"


def jwks():
    n, e, _ = rsa_key()
    return {"keys": [{"kty": "RSA", "kid": "k1", "alg": "RS256", "use": "sig",
                      "n": _int_b64(n), "e": _int_b64(e)}]}


# ---------- fixtures / helpers ----------

@pytest.fixture
def g(client, monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", CLIENT_ID)
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "test-secret")
    monkeypatch.delenv("GOOGLE_REDIRECT_URI", raising=False)
    monkeypatch.delenv("APEX_PUBLIC_URL", raising=False)
    import backend.auth_google as ag
    monkeypatch.setattr(ag, "_fetch_jwks", jwks)
    ag.exchanged = []
    ag.next_claims = {}
    ag.token_override = None

    def fake_exchange(code, verifier, redirect):
        ag.exchanged.append({"code": code, "verifier": verifier, "redirect": redirect})
        if ag.token_override is not None:
            return {"id_token": ag.token_override}
        return {"id_token": sign_jwt(ag.next_claims)}
    monkeypatch.setattr(ag, "_exchange_code", fake_exchange)
    return ag


def _db():
    return sys.modules["backend.main"].db()


def claims(nonce, **over):
    now = int(time.time())
    c = {"iss": "https://accounts.google.com", "aud": CLIENT_ID, "azp": CLIENT_ID,
         "sub": "1000001", "email": "gina@example.com", "email_verified": True,
         "given_name": "Gina", "iat": now, "exp": now + 3600, "nonce": nonce}
    c.update(over)
    return c


def start(client, **params):
    r = client.get("/api/auth/google/start", params=params, follow_redirects=False)
    assert r.status_code == 302, r.text
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(r.headers["location"]).query))
    return r, q


def run(client, g, *, code="authcode", mode=None, next=None, tamper_state=False, **claim_over):
    params = {}
    if mode:
        params["mode"] = mode
    if next:
        params["next"] = next
    _, q = start(client, **params)
    g.next_claims = claims(q["nonce"], **claim_over)
    state = q["state"] + ("x" if tamper_state else "")
    return client.get("/api/auth/google/callback", params={"code": code, "state": state},
                      follow_redirects=False)


def finish(client, **over):
    from backend.legal import TERMS_VERSION
    body = {"role": "parent", "name": "Gina", "date_of_birth": "1980-04-04", "language": "en",
            "accept_terms": True, "terms_version": TERMS_VERSION}
    body.update(over)
    return client.post("/api/auth/google/finish", json=body)


# ---------- providers / start ----------

def test_providers_reflects_config(client, monkeypatch):
    monkeypatch.delenv("GOOGLE_CLIENT_ID", raising=False)
    monkeypatch.delenv("GOOGLE_CLIENT_SECRET", raising=False)
    assert client.get("/api/auth/providers").json() == {"google": False}
    monkeypatch.setenv("GOOGLE_CLIENT_ID", CLIENT_ID)
    assert client.get("/api/auth/providers").json() == {"google": False}   # secret missing
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "s")
    assert client.get("/api/auth/providers").json() == {"google": True}


def test_start_when_disabled_does_not_redirect_to_google(client, monkeypatch):
    monkeypatch.delenv("GOOGLE_CLIENT_ID", raising=False)
    r = client.get("/api/auth/google/start", follow_redirects=False)
    assert r.status_code == 303 and r.headers["location"].startswith("/login.html?error=google_unavailable")


def test_start_uses_pkce_state_nonce_and_bound_cookie(client, g):
    r, q = start(client, next="/join.html?code=ABC")
    assert r.headers["location"].startswith("https://accounts.google.com/o/oauth2/v2/auth?")
    assert q["client_id"] == CLIENT_ID and q["response_type"] == "code"
    assert q["code_challenge_method"] == "S256" and len(q["code_challenge"]) == 43
    assert q["scope"] == "openid email profile"
    assert q["redirect_uri"] == "http://testserver/api/auth/google/callback"
    sc = r.headers["set-cookie"].lower()
    assert "gl_oauth=" in sc and "httponly" in sc and "samesite=lax" in sc and "max-age=600" in sc
    with _db() as c:
        row = c.execute("SELECT * FROM oauth_flows WHERE state = ?", (q["state"],)).fetchone()
    assert row["nonce"] == q["nonce"] and row["next_path"] == "/join.html?code=ABC"
    expect = base64.urlsafe_b64encode(hashlib.sha256(row["code_verifier"].encode()).digest()).rstrip(b"=").decode()
    assert q["code_challenge"] == expect
    assert row["binding_hash"] != client.cookies.get("gl_oauth")    # stored hashed


def test_redirect_uri_prefers_env(client, g, monkeypatch):
    monkeypatch.setenv("APEX_PUBLIC_URL", "https://goodlanedriving.com")
    _, q = start(client)
    assert q["redirect_uri"] == "https://goodlanedriving.com/api/auth/google/callback"
    monkeypatch.setenv("GOOGLE_REDIRECT_URI", "https://auth.goodlanedriving.com/cb")
    _, q = start(client)
    assert q["redirect_uri"] == "https://auth.goodlanedriving.com/cb"


def test_start_rejects_unsafe_next(client, g):
    for bad in ("//evil.example", "https://evil.example", "/\\evil.example", "javascript:alert(1)", "x"):
        _, q = start(client, next=bad)
        with _db() as c:
            assert c.execute("SELECT next_path FROM oauth_flows WHERE state = ?", (q["state"],)).fetchone()[0] is None


def test_safe_next_unit(g):
    assert g.safe_next("/join.html?code=AB12") == "/join.html?code=AB12"
    for bad in (None, "", "//x", "/\\x", "http://x", "x/y", "/a\nb", "/a\\b"):
        assert g.safe_next(bad) is None


# ---------- new identity -> finish-account ----------

def test_new_identity_goes_to_finish_and_creates_verified_account(client, g):
    r = run(client, g, next="/join.html?code=Q1")
    assert r.status_code == 303 and r.headers["location"] == "/finish-account.html"
    assert g.exchanged[0]["code"] == "authcode"
    with _db() as c:
        assert c.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0   # not yet
    assert client.get("/api/me").status_code == 401
    p = client.get("/api/auth/google/pending").json()
    assert p == {"email": "gina@example.com", "given_name": "Gina"}

    # Same gates as normal signup.
    assert finish(client, accept_terms=False).status_code == 422
    assert finish(client, role="parent", date_of_birth="2010-01-01").status_code == 422   # minor parent
    assert finish(client, role="teen", date_of_birth="2014-06-01").status_code == 422     # under 14
    assert finish(client, role="admin").status_code == 422

    r = finish(client)
    assert r.status_code == 200, r.text
    assert r.json()["next"] == "/join.html?code=Q1"
    me = client.get("/api/me").json()
    assert me["user"]["email"] == "gina@example.com" and me["user"]["role"] == "parent"
    assert me["emailVerified"] is True
    assert me["auth"] == {"hasPassword": False, "googleLinked": True}
    assert me["needsLegalAcceptance"] is False
    with _db() as c:
        u = c.execute("SELECT * FROM users").fetchone()
        assert u["google_sub"] == "1000001" and u["password_hash"].startswith("!")
    # Pending step is single-use.
    assert finish(client).status_code == 400
    # Google-only account: password login always fails, generically.
    assert client.post("/api/login", json={"email": "gina@example.com", "password": "whatever123"}).status_code == 401


def test_known_sub_signs_in_and_rotates(client, g):
    run(client, g)
    assert finish(client).status_code == 200
    first = client.cookies.get("apex_sess")
    client.post("/api/logout")
    r = run(client, g, next="/parent.html")
    assert r.status_code == 303
    assert r.headers["location"] == "/login.html?continue=1&next=%2Fparent.html"
    assert client.get("/api/me").json()["user"]["email"] == "gina@example.com"
    assert client.cookies.get("apex_sess") != first


def test_existing_email_is_not_auto_linked(client, g):
    client.post("/api/signup", json={"email": "gina@example.com", "password": PW, "role": "parent",
                                     "date_of_birth": "1980-01-01"})
    client.post("/api/logout")
    r = run(client, g)
    assert r.headers["location"] == "/login.html?error=google_email_exists"
    with _db() as c:
        assert c.execute("SELECT google_sub FROM users").fetchone()[0] is None
    assert client.get("/api/me").status_code == 401


# ---------- rejection cases ----------

@pytest.mark.parametrize("over,expected", [
    ({"nonce": "not-the-nonce"}, "google_failed"),
    ({"aud": "someone-else"}, "google_failed"),
    ({"iss": "https://evil.example"}, "google_failed"),
    ({"exp": 1000}, "google_failed"),
    ({"iat": int(time.time()) + 3600}, "google_failed"),
    ({"email_verified": False}, "google_unverified"),
    ({"aud": [CLIENT_ID, "other"], "azp": "other"}, "google_failed"),
])
def test_bad_id_token_claims_are_rejected(client, g, over, expected):
    _, q = start(client)
    c = claims(q["nonce"])
    c.update(over)
    g.next_claims = c
    r = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == f"/login.html?error={expected}"
    assert client.get("/api/me").status_code == 401


def test_bad_signature_and_alg_rejected(client, g):
    _, q = start(client)
    good = sign_jwt(claims(q["nonce"]))
    h, p, s = good.split(".")
    forged_payload = base64.urlsafe_b64encode(json.dumps(claims(q["nonce"], sub="999")).encode()).rstrip(b"=").decode()
    g.token_override = f"{h}.{forged_payload}.{s}"
    r = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == "/login.html?error=google_failed"

    _, q = start(client)
    hn = base64.urlsafe_b64encode(json.dumps({"alg": "none", "kid": "k1"}).encode()).rstrip(b"=").decode()
    pn = base64.urlsafe_b64encode(json.dumps(claims(q["nonce"])).encode()).rstrip(b"=").decode()
    g.token_override = f"{hn}.{pn}."
    r = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == "/login.html?error=google_failed"


def test_state_must_match_cookie_and_is_single_use(client, g):
    r = run(client, g, tamper_state=True)
    assert r.headers["location"] == "/login.html?error=google_state"

    # Right state, missing binding cookie (e.g. link opened in another browser).
    _, q = start(client)
    g.next_claims = claims(q["nonce"])
    client.cookies.delete("gl_oauth", path="/api/auth/google")
    r = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == "/login.html?error=google_state"

    # Replay.
    _, q = start(client)
    g.next_claims = claims(q["nonce"])
    cookie = client.cookies.get("gl_oauth")
    first = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert first.headers["location"] == "/finish-account.html"
    client.cookies.set("gl_oauth", cookie, path="/api/auth/google")
    again = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert again.headers["location"] == "/login.html?error=google_state"


def test_expired_flow_rejected(client, g):
    _, q = start(client)
    g.next_claims = claims(q["nonce"])
    with _db() as c:
        c.execute("UPDATE oauth_flows SET expires_at = '2000-01-01T00:00:00'")
    r = client.get("/api/auth/google/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == "/login.html?error=google_state"


def test_user_cancel(client, g):
    _, q = start(client)
    r = client.get("/api/auth/google/callback", params={"error": "access_denied", "state": q["state"]},
                   follow_redirects=False)
    assert r.headers["location"] == "/login.html?error=google_cancelled"


# ---------- settings: connect / disconnect ----------

def test_connect_and_disconnect_from_settings(client, g):
    client.post("/api/signup", json={"email": "pat@example.com", "password": PW, "role": "parent",
                                     "date_of_birth": "1980-01-01"})
    r = run(client, g, mode="link", email="pat.other@gmail.com", sub="2002")
    assert r.headers["location"] == "/settings.html?google=linked"
    assert client.get("/api/me").json()["auth"]["googleLinked"] is True
    # Now Google signs this account in.
    client.post("/api/logout")
    r = run(client, g, sub="2002", email="pat.other@gmail.com")
    assert r.headers["location"] == "/login.html?continue=1"
    assert client.get("/api/me").json()["user"]["email"] == "pat@example.com"
    # Disconnect (has a password) works.
    assert client.post("/api/auth/google/disconnect").json() == {"ok": True, "changed": True}
    assert client.get("/api/me").json()["auth"]["googleLinked"] is False


def test_link_requires_sign_in_and_rejects_sub_owned_by_other(client, g):
    r = client.get("/api/auth/google/start", params={"mode": "link"}, follow_redirects=False)
    assert r.headers["location"].startswith("/login.html")
    # Account A owns sub 1000001 via Google sign-up.
    run(client, g)
    assert finish(client).status_code == 200
    client.post("/api/logout")
    client.post("/api/signup", json={"email": "b@example.com", "password": PW, "role": "parent",
                                     "date_of_birth": "1980-01-01"})
    r = run(client, g, mode="link")
    assert r.headers["location"] == "/settings.html?google=google_linked_elsewhere"


def test_google_only_user_cannot_disconnect_but_can_set_password_via_reset(client, g):
    run(client, g)
    assert finish(client).status_code == 200
    r = client.post("/api/auth/google/disconnect")
    assert r.status_code == 409 and r.json()["detail"] == "set_password_first"
    assert client.post("/api/me/password", json={"current_password": "x", "new_password": "brandnewpass7"}).status_code == 409
    client.post("/api/auth/password/forgot", json={"email": "gina@example.com"})
    import re
    with _db() as c:
        body = c.execute("SELECT body_text FROM email_outbox WHERE kind = 'password_reset'").fetchone()[0]
    tok = re.search(r"#token=([A-Za-z0-9_\-]+)", body).group(1)
    assert client.post("/api/auth/password/reset", json={"token": tok, "new_password": "brandnewpass7"}).status_code == 200
    assert client.post("/api/login", json={"email": "gina@example.com", "password": "brandnewpass7"}).status_code == 200
    assert client.get("/api/me").json()["auth"] == {"hasPassword": True, "googleLinked": True}


def test_rsa_verifier_rejects_short_keys_and_wrong_sizes(g):
    n, e, _ = rsa_key()
    assert g.rsa_verify_rs256(n, e, b"x", b"\x00" * 10) is False
    assert g.rsa_verify_rs256(n % (1 << 1024) | 1, e, b"x", b"\x00" * 128) is False
