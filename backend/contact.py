"""Public contact form: POST /api/contact.

Stores every message in `contact_messages` (kept 3 years + 1 day, like other
student-facing records, because a refund request or complaint sent here can be
part of a student's file) and forwards it to the support inbox through
`backend.mailer.send_email(kind='contact')` with Reply-To set to the sender.

The response tells the truth: 200 {"ok": true} only when the message was stored
AND handed to the mail transport (or recorded in dev). If the email could not
be sent, the message is still stored and the response is 502 with
`detail="email_not_sent"` so the page can ask the visitor to email support
directly instead of showing a fake "sent".
"""
from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field, field_validator

router = APIRouter(prefix="/api")

RETENTION_DAYS = 3 * 365 + 1

TOPICS = ("refund", "course", "parent", "account", "accessibility", "privacy", "tdlr", "other")
TOPIC_LABELS = {
    "refund": "Refund or cancellation",
    "course": "Course question",
    "parent": "Parent / instructor question",
    "account": "Account or sign-in",
    "accessibility": "Accessibility / accommodation",
    "privacy": "Privacy request",
    "tdlr": "Regulatory / TDLR",
    "other": "Other",
}


def init_contact_schema(c) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            topic TEXT NOT NULL,
            message TEXT NOT NULL,
            language TEXT NOT NULL DEFAULT 'en',
            ip TEXT,
            email_outbox_id INTEGER,
            email_status TEXT,
            created_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_contact_messages_email ON contact_messages(email);
        """
    )


class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    topic: Literal["refund", "course", "parent", "account", "accessibility", "privacy", "tdlr", "other"] = "other"
    message: str = Field(min_length=10, max_length=5000)
    language: Literal["en", "es"] = "en"
    # Honeypot: a field real visitors never see. Bots fill it in.
    website: str = Field(default="", max_length=200)

    @field_validator("name", "message")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v


def _main():
    # backend.main imports this module, so resolve it lazily at request time.
    return sys.modules["backend.main"]


@router.post("/contact")
def submit_contact(payload: ContactIn, request: Request):
    m = _main()
    m._check_rate_limit(request, "contact")

    if payload.website.strip():
        # Bot. Do not store or send; answer like a success so it learns nothing.
        return {"ok": True}

    from backend import mailer
    from backend.provider_info import provider

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    support = provider()["support_email"]
    topic_label = TOPIC_LABELS[payload.topic]
    subject = f"[Goodlane contact] {topic_label} from {payload.name}"[:200]
    body = (
        f"From: {payload.name} <{payload.email}>\n"
        f"Topic: {topic_label}\n"
        f"Language: {payload.language}\n"
        f"Received: {now.isoformat()}Z\n\n"
        f"{payload.message}\n"
    )
    ip = m._client_ip(request)

    with m.db() as c:
        cur = c.execute(
            "INSERT INTO contact_messages (name, email, topic, message, language, ip, created_at, retain_until) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (payload.name, payload.email, payload.topic, payload.message, payload.language, ip,
             now.isoformat(), (now + timedelta(days=RETENTION_DAYS)).isoformat()),
        )
        msg_id = cur.lastrowid
        res = mailer.send_email(c, to=support, subject=subject, text=body, kind="contact",
                                reply_to=payload.email)
        c.execute("UPDATE contact_messages SET email_outbox_id = ?, email_status = ? WHERE id = ?",
                  (res["id"], res["status"], msg_id))

    if not res["ok"]:
        raise HTTPException(status_code=502, detail="email_not_sent")
    return {"ok": True, "id": msg_id}
