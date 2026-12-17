"""Outbound email. One function, send_email(), used by contact form, password
reset, email verification, enrolment-contract copies and certificate delivery.

Transport:
  * RESEND_API_KEY set  -> sends through Resend's HTTPS API.
  * otherwise           -> nothing leaves the machine; the message is written
                           to the `email_outbox` table with status 'not_sent'
                           (dev / tests read it from there).

Every attempt is recorded in `email_outbox` (status sent / failed / not_sent),
so a record exists that e.g. the enrolment contract copy was sent to the parent.
In production without RESEND_API_KEY, send_email() returns ok=False: callers
must surface that ("we couldn't send the email") rather than pretend success.
"""
from __future__ import annotations

import json
import os
import sqlite3
import urllib.error
import urllib.request
from datetime import datetime
from typing import Optional

RESEND_ENDPOINT = "https://api.resend.com/emails"


def init_mailer_schema(db: sqlite3.Connection) -> None:
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS email_outbox (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            to_addr TEXT NOT NULL,
            subject TEXT NOT NULL,
            body_text TEXT NOT NULL,
            kind TEXT NOT NULL,
            status TEXT NOT NULL,          -- sent | failed | not_sent
            provider_id TEXT,
            error TEXT,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_email_outbox_to ON email_outbox(to_addr);
        """
    )


def _from_addr() -> str:
    return os.environ.get("GOODLANE_MAIL_FROM", "Goodlane <no-reply@goodlanedriving.com>")


def _send_resend(api_key: str, to: str, subject: str, text: str,
                 reply_to: Optional[str], attachments: Optional[list[dict]]) -> str:
    body: dict = {"from": _from_addr(), "to": [to], "subject": subject, "text": text}
    if reply_to:
        body["reply_to"] = reply_to
    if attachments:
        # [{"filename": "...", "content": "<base64>"}]
        body["attachments"] = attachments
    req = urllib.request.Request(
        RESEND_ENDPOINT,
        data=json.dumps(body).encode("utf-8"),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        payload = json.loads(resp.read().decode("utf-8") or "{}")
    return str(payload.get("id", ""))


def send_email(db: sqlite3.Connection, *, to: str, subject: str, text: str, kind: str,
               reply_to: Optional[str] = None,
               attachments: Optional[list[dict]] = None) -> dict:
    """Send (or record) one email. Returns {"ok": bool, "status": str, "id": int}.

    Never raises for transport errors; the caller decides what to tell the user.
    """
    api_key = os.environ.get("RESEND_API_KEY", "").strip()
    status, provider_id, error = "not_sent", None, None
    if api_key:
        try:
            provider_id = _send_resend(api_key, to, subject, text, reply_to, attachments)
            status = "sent"
        except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
            status, error = "failed", str(exc)[:300]
    cur = db.execute(
        "INSERT INTO email_outbox (to_addr, subject, body_text, kind, status, provider_id, error, created_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (to, subject, text, kind, status, provider_id, error, datetime.utcnow().isoformat()),
    )
    is_prod = os.environ.get("APEX_ENV", "production").strip().lower() == "production"
    ok = status == "sent" or (status == "not_sent" and not is_prod)
    return {"ok": ok, "status": status, "id": cur.lastrowid}
