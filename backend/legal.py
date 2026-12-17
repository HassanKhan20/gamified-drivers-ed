"""Server-recorded acceptance of the Terms of Use and Privacy Policy.

A checkbox in the browser proves nothing. Every acceptance is written here
with the document, version, time, IP and user agent, and kept for the
retention period (16 TAC §84.81: 3 years) independently of the account.

When TERMS_VERSION / PRIVACY_VERSION change, /api/me reports
`needsLegalAcceptance: true` for anyone whose latest acceptance is older, and
the app (frontend/scripts/api.js) asks them to accept the new version via
POST /api/legal/accept.
"""
from __future__ import annotations

import sqlite3
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Cookie, HTTPException, Request
from pydantic import BaseModel, Field

# ISO dates, so plain string comparison orders versions correctly.
TERMS_VERSION = "2026-12-16"
PRIVACY_VERSION = "2026-12-16"
DOCS = {"terms": lambda: TERMS_VERSION, "privacy": lambda: PRIVACY_VERSION}
RETENTION_DAYS = 3 * 365 + 1

router = APIRouter(prefix="/api/legal")


def init_legal_schema(c: sqlite3.Connection) -> None:
    # No FK / no ON DELETE CASCADE to users: proof of consent must outlive the
    # account for the retention period.
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS legal_acceptances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            doc TEXT NOT NULL,              -- terms | privacy
            version TEXT NOT NULL,
            accepted_at TEXT NOT NULL,
            ip TEXT,
            user_agent TEXT,
            source TEXT,                    -- signup | google_finish | reaccept
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_legal_acc_user ON legal_acceptances(user_id, doc);
        """
    )


def require_current_acceptance(accept: bool, version: Optional[str]) -> None:
    """422 unless the user ticked the box for the version currently served.
    One `terms_version` field covers both documents: they are versioned
    together and accepted with one checkbox."""
    if not accept:
        raise HTTPException(status_code=422, detail="You must accept the Terms of Use and Privacy Policy.")
    if version != TERMS_VERSION:
        raise HTTPException(status_code=422, detail={"error": "legal_version_mismatch",
                                                     "terms_version": TERMS_VERSION,
                                                     "privacy_version": PRIVACY_VERSION})


def record_acceptance(c: sqlite3.Connection, user_id: int, request: Optional[Request],
                      *, source: str) -> None:
    from backend.compliance.audit import log_event
    now = datetime.utcnow()
    ip = ua = None
    if request is not None:
        import backend.main as m
        ip = m._client_ip(request)
        ua = (request.headers.get("user-agent") or "")[:300] or None
    retain = (now + timedelta(days=RETENTION_DAYS)).isoformat()
    for doc, ver in (("terms", TERMS_VERSION), ("privacy", PRIVACY_VERSION)):
        c.execute(
            "INSERT INTO legal_acceptances (user_id, doc, version, accepted_at, ip, user_agent, source, retain_until) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (user_id, doc, ver, now.isoformat(), ip, ua, source, retain),
        )
    log_event(c, user_id, "legal_accepted", None,
              {"terms": TERMS_VERSION, "privacy": PRIVACY_VERSION, "source": source})


def latest_versions(c: sqlite3.Connection, user_id: int) -> dict[str, Optional[str]]:
    out: dict[str, Optional[str]] = {}
    for doc in DOCS:
        r = c.execute("SELECT MAX(version) AS v FROM legal_acceptances WHERE user_id = ? AND doc = ?",
                      (user_id, doc)).fetchone()
        out[doc] = r["v"] if r else None
    return out


def needs_acceptance(c: sqlite3.Connection, user_id: int) -> bool:
    latest = latest_versions(c, user_id)
    return any((latest[doc] or "") < cur() for doc, cur in DOCS.items())


class AcceptIn(BaseModel):
    accept_terms: bool
    terms_version: str = Field(min_length=1, max_length=20)


@router.get("/versions")
def versions():
    return {"terms": TERMS_VERSION, "privacy": PRIVACY_VERSION}


@router.post("/accept")
def accept(payload: AcceptIn, request: Request,
           apex_sess: Optional[str] = Cookie(default=None, alias="apex_sess")):
    import backend.main as m
    user = m.session_user(apex_sess)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    require_current_acceptance(payload.accept_terms, payload.terms_version)
    with m.db() as c:
        if needs_acceptance(c, user["id"]):
            record_acceptance(c, user["id"], request, source="reaccept")
    return {"ok": True, "terms": TERMS_VERSION, "privacy": PRIVACY_VERSION}
