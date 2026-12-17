"""Server-recorded Terms / Privacy acceptance (backend/legal.py)."""
from __future__ import annotations

import sys

PW = "correcthorse1"
BASE = {"email": "l@example.com", "password": PW, "name": "Lu", "role": "parent",
        "date_of_birth": "1985-02-02"}


def _rows(sql, *args):
    m = sys.modules["backend.main"]
    with m.db() as c:
        return [dict(r) for r in c.execute(sql, args).fetchall()]


def test_signup_requires_acceptance(client):
    from backend.legal import TERMS_VERSION
    client.auto_accept_terms = False
    assert client.post("/api/signup", json=BASE).status_code == 422
    assert client.post("/api/signup", json={**BASE, "accept_terms": False,
                                            "terms_version": TERMS_VERSION}).status_code == 422
    r = client.post("/api/signup", json={**BASE, "accept_terms": True, "terms_version": "2020-01-01"})
    assert r.status_code == 422
    assert r.json()["detail"]["error"] == "legal_version_mismatch"
    assert _rows("SELECT * FROM users") == []


def test_acceptance_is_recorded_with_context(client):
    from backend.legal import TERMS_VERSION, PRIVACY_VERSION
    client.auto_accept_terms = False
    r = client.post("/api/signup", json={**BASE, "accept_terms": True, "terms_version": TERMS_VERSION},
                    headers={"User-Agent": "pytest-ua"})
    assert r.status_code == 200, r.text
    rows = _rows("SELECT * FROM legal_acceptances ORDER BY doc")
    assert [(x["doc"], x["version"]) for x in rows] == [("privacy", PRIVACY_VERSION), ("terms", TERMS_VERSION)]
    for x in rows:
        assert x["user_agent"] == "pytest-ua" and x["ip"] and x["source"] == "signup"
        assert x["retain_until"] > x["accepted_at"]
    assert client.get("/api/me").json()["needsLegalAcceptance"] is False
    assert _rows("SELECT * FROM audit_events WHERE event_type = 'legal_accepted'")


def test_no_cascade_to_users(client):
    assert _rows("PRAGMA foreign_key_list(legal_acceptances)") == []


def test_new_version_prompts_and_reaccept(client, monkeypatch):
    client.post("/api/signup", json=BASE)
    import backend.legal as legal
    monkeypatch.setattr(legal, "TERMS_VERSION", "2027-03-01")
    me = client.get("/api/me").json()
    assert me["needsLegalAcceptance"] is True
    assert me["legalVersions"]["terms"] == "2027-03-01"
    assert client.post("/api/legal/accept", json={"accept_terms": True,
                                                  "terms_version": "2026-12-16"}).status_code == 422
    r = client.post("/api/legal/accept", json={"accept_terms": True, "terms_version": "2027-03-01"})
    assert r.status_code == 200, r.text
    assert client.get("/api/me").json()["needsLegalAcceptance"] is False
    assert len(_rows("SELECT * FROM legal_acceptances WHERE source = 'reaccept'")) == 2


def test_legacy_user_without_rows_is_prompted(client):
    client.post("/api/signup", json=BASE)
    m = sys.modules["backend.main"]
    with m.db() as c:
        c.execute("DELETE FROM legal_acceptances")
    assert client.get("/api/me").json()["needsLegalAcceptance"] is True


def test_accept_requires_session(client):
    from backend.legal import TERMS_VERSION
    r = client.post("/api/legal/accept", json={"accept_terms": True, "terms_version": TERMS_VERSION})
    assert r.status_code == 401
