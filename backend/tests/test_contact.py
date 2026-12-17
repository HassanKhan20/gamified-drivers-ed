"""POST /api/contact: stores the message, emails support, reports the truth."""
from __future__ import annotations

import sqlite3

VALID = {
    "name": "Ana Parent",
    "email": "ana@example.com",
    "topic": "refund",
    "message": "I would like to cancel my enrollment, please.",
    "language": "en",
    "website": "",
}


def _rows(sql, *args):
    import os
    conn = sqlite3.connect(os.environ["APEX_DB_PATH"])
    conn.row_factory = sqlite3.Row
    try:
        return conn.execute(sql, args).fetchall()
    finally:
        conn.close()


def test_contact_stores_and_records_email(client, monkeypatch):
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    monkeypatch.setenv("APEX_ENV", "development")
    monkeypatch.setenv("GOODLANE_SUPPORT_EMAIL", "help@goodlanedriving.com")
    r = client.post("/api/contact", json=VALID)
    assert r.status_code == 200, r.text
    assert r.json()["ok"] is True

    msgs = _rows("SELECT * FROM contact_messages")
    assert len(msgs) == 1
    m = msgs[0]
    assert m["email"] == "ana@example.com"
    assert m["topic"] == "refund"
    assert m["retain_until"] > m["created_at"]
    assert m["email_status"] == "not_sent"

    out = _rows("SELECT * FROM email_outbox WHERE kind = 'contact'")
    assert len(out) == 1
    assert out[0]["to_addr"] == "help@goodlanedriving.com"
    assert "I would like to cancel" in out[0]["body_text"]
    assert out[0]["id"] == m["email_outbox_id"]


def test_contact_reports_failure_when_email_cannot_be_sent(client, monkeypatch):
    # Production with no mail transport: message is kept, but the visitor is
    # told it was not sent rather than shown a fake success.
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    monkeypatch.setenv("APEX_ENV", "production")
    r = client.post("/api/contact", json=VALID)
    assert r.status_code == 502
    assert r.json()["detail"] == "email_not_sent"
    assert len(_rows("SELECT * FROM contact_messages")) == 1


def test_contact_honeypot_is_not_stored(client, monkeypatch):
    monkeypatch.setenv("APEX_ENV", "development")
    r = client.post("/api/contact", json={**VALID, "website": "http://spam"})
    assert r.status_code == 200
    assert _rows("SELECT * FROM contact_messages") == []
    assert _rows("SELECT * FROM email_outbox WHERE kind = 'contact'") == []


def test_contact_validation(client):
    assert client.post("/api/contact", json={**VALID, "email": "not-an-email"}).status_code == 422
    assert client.post("/api/contact", json={**VALID, "message": "short"}).status_code == 422
    assert client.post("/api/contact", json={**VALID, "name": "   "}).status_code == 422
    assert client.post("/api/contact", json={**VALID, "topic": "hack"}).status_code == 422
    assert client.post("/api/contact", json={**VALID, "message": "x" * 5001}).status_code == 422


def test_contact_rate_limited(client, monkeypatch):
    monkeypatch.setenv("APEX_ENV", "development")
    codes = [client.post("/api/contact", json=VALID).status_code for _ in range(12)]
    assert codes[:10] == [200] * 10
    assert 429 in codes[10:]
