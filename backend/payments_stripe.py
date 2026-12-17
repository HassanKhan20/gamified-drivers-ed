"""Stripe Checkout, webhooks and refunds over Stripe's REST API (no SDK).

Active only when BOTH `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are set
(billing.get_provider()). Otherwise the simulated provider runs in development
and checkout returns 503 in production, as before.

Flow:
  1. POST /api/checkout -> StripeProvider.checkout() creates a Checkout Session
     (price from billing.PLAN_CATALOG, never from the client) and returns its
     URL. Nothing is granted here.
  2. Stripe posts `checkout.session.completed` to
     POST /api/payments/stripe/webhook. The signature is verified (HMAC-SHA256,
     5-minute tolerance), the event id is stored (replays are no-ops), the
     payment row is recorded and the signed enrolment is activated. Only this
     webhook grants access; the success redirect does not.
  3. Refunds: family.admin_mark_paid calls issue_refund() for Stripe payments;
     the Stripe refund id becomes the proof reference. `charge.refunded` keeps
     our records in step when a refund is made in the Stripe dashboard.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
from datetime import datetime, timedelta
from typing import Optional
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException, Request
from starlette.concurrency import run_in_threadpool

API_BASE = "https://api.stripe.com/v1"
SIGNATURE_TOLERANCE_SEC = 300
RETENTION_DAYS = 3 * 365 + 1   # 16 TAC §84.81 / §84.200(f): payment records are student records
REOPEN_MARGIN_SEC = 600        # don't hand out an open session that expires within 10 min

# Tests swap in httpx.MockTransport; None = real network.
HTTP_TRANSPORT: Optional[httpx.BaseTransport] = None


def _env(name: str) -> Optional[str]:
    v = os.environ.get(name, "").strip()
    return v or None


def configured() -> bool:
    return bool(_env("STRIPE_SECRET_KEY") and _env("STRIPE_WEBHOOK_SECRET"))


def _now() -> datetime:
    return datetime.utcnow().replace(microsecond=0)


def _retain(now: datetime) -> str:
    return (now + timedelta(days=RETENTION_DAYS)).isoformat()


def init_stripe_schema(c) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS stripe_checkout_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL UNIQUE,
            enrollment_id INTEGER NOT NULL,
            parent_user_id INTEGER NOT NULL,
            sku TEXT NOT NULL,
            amount_cents INTEGER NOT NULL,
            currency TEXT NOT NULL,
            status TEXT NOT NULL,              -- open | complete | expired
            url TEXT,
            payment_intent TEXT,
            created_at TEXT NOT NULL,
            expires_at TEXT,
            completed_at TEXT,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
        );
        CREATE INDEX IF NOT EXISTS idx_stripe_cs_enr ON stripe_checkout_sessions(enrollment_id);
        -- Every webhook event processed, so a replay changes nothing.
        CREATE TABLE IF NOT EXISTS stripe_events (
            event_id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            object_id TEXT,
            outcome TEXT,
            received_at TEXT NOT NULL,
            retain_until TEXT NOT NULL
        );
        """
    )


# ---------- HTTP ----------

class StripeError(Exception):
    pass


def _flatten(data, prefix: str = "") -> list[tuple[str, str]]:
    """Stripe's bracket form encoding: {"a": {"b": 1}} -> a[b]=1, lists -> a[0]."""
    out: list[tuple[str, str]] = []
    if isinstance(data, dict):
        for k, v in data.items():
            out += _flatten(v, f"{prefix}[{k}]" if prefix else str(k))
    elif isinstance(data, (list, tuple)):
        for i, v in enumerate(data):
            out += _flatten(v, f"{prefix}[{i}]")
    elif isinstance(data, bool):
        out.append((prefix, "true" if data else "false"))
    elif data is not None:
        out.append((prefix, str(data)))
    return out


def stripe_post(path: str, params: dict, *, idempotency_key: str) -> dict:
    sk = _env("STRIPE_SECRET_KEY")
    if not sk:
        raise StripeError("Stripe is not configured")
    headers = {"Authorization": f"Bearer {sk}", "Idempotency-Key": idempotency_key,
               "Content-Type": "application/x-www-form-urlencoded"}
    try:
        with httpx.Client(transport=HTTP_TRANSPORT, timeout=20.0) as client:
            r = client.post(f"{API_BASE}{path}", content=urlencode(_flatten(params)), headers=headers)
    except httpx.HTTPError as e:
        raise StripeError(f"Stripe unreachable: {type(e).__name__}") from e
    try:
        body = r.json()
    except ValueError:
        body = {}
    if r.status_code >= 400:
        msg = (body.get("error") or {}).get("message") if isinstance(body, dict) else None
        raise StripeError(f"Stripe {r.status_code}: {msg or 'error'}")
    return body


# ---------- signature ----------

class SignatureError(Exception):
    pass


def verify_signature(payload: bytes, header: Optional[str], secret: str,
                     now: Optional[float] = None, tolerance: int = SIGNATURE_TOLERANCE_SEC) -> None:
    """Stripe-Signature: t=<unix>,v1=<hex>[,v1=...]. HMAC-SHA256 over b"t.payload"."""
    if not header:
        raise SignatureError("missing header")
    ts, sigs = None, []
    for part in header.split(","):
        k, _, v = part.strip().partition("=")
        if k == "t":
            ts = v
        elif k == "v1" and v:
            sigs.append(v)
    if not ts or not sigs:
        raise SignatureError("malformed header")
    try:
        t = int(ts)
    except ValueError:
        raise SignatureError("bad timestamp")
    if abs((time.time() if now is None else now) - t) > tolerance:
        raise SignatureError("timestamp outside tolerance")
    expected = hmac.new(secret.encode(), ts.encode() + b"." + payload, hashlib.sha256).hexdigest()
    if not any(hmac.compare_digest(expected, s) for s in sigs):
        raise SignatureError("no matching signature")


# ---------- checkout ----------

def _public_base_url() -> str:
    pub = _env("APEX_PUBLIC_URL")
    if pub:
        return pub.rstrip("/")
    if os.environ.get("APEX_ENV", "").strip().lower() == "development":
        return "http://127.0.0.1:8000"
    raise HTTPException(status_code=503, detail="Payment provider not configured. Please try again shortly.")


def create_checkout(db, user_id: int, sku: str, enrollment_id: int) -> dict:
    from backend.billing import PLAN_CATALOG
    from backend.compliance.audit import log_event
    plan = PLAN_CATALOG[sku]
    amount, currency = int(plan["price_cents"]), "usd"
    now = _now()
    # Re-use a still-open session for this enrolment instead of making another.
    row = db.execute(
        "SELECT * FROM stripe_checkout_sessions WHERE enrollment_id = ? AND status = 'open' "
        "AND amount_cents = ? AND url IS NOT NULL AND expires_at > ? ORDER BY id DESC LIMIT 1",
        (enrollment_id, amount, (now + timedelta(seconds=REOPEN_MARGIN_SEC)).isoformat())).fetchone()
    if row:
        return {"ok": True, "provider": "stripe", "redirect_url": row["url"], "session_id": row["session_id"]}
    n = db.execute("SELECT COUNT(*) n FROM stripe_checkout_sessions WHERE enrollment_id = ?",
                   (enrollment_id,)).fetchone()["n"]
    u = db.execute("SELECT language FROM users WHERE id = ?", (user_id,)).fetchone()
    base = _public_base_url()
    meta = {"enrollment_id": enrollment_id, "parent_user_id": user_id, "sku": sku}
    # Deterministic params (no timestamps) so a retried request with the same
    # idempotency key is accepted by Stripe and returns the same session.
    params = {
        "mode": "payment",
        "client_reference_id": str(enrollment_id),
        "payment_method_types": ["card"],   # card confirms synchronously; no async payment events
        "line_items": [{"quantity": 1, "price_data": {
            "currency": currency, "unit_amount": amount, "product_data": {"name": plan["name"]}}}],
        "metadata": meta,
        "payment_intent_data": {"metadata": meta},
        "success_url": f"{base}/checkout.html?enrollment={enrollment_id}&stripe=success",
        "cancel_url": f"{base}/checkout.html?enrollment={enrollment_id}&stripe=cancelled",
        "locale": "es" if u and u["language"] == "es" else "en",
    }
    try:
        s = stripe_post("/checkout/sessions", params,
                        idempotency_key=f"goodlane-checkout-{enrollment_id}-{n}-{amount}")
    except StripeError:
        raise HTTPException(status_code=503, detail="Payment provider not configured. Please try again shortly.")
    exp = s.get("expires_at")
    db.execute(
        "INSERT OR IGNORE INTO stripe_checkout_sessions (session_id, enrollment_id, parent_user_id, sku, "
        "amount_cents, currency, status, url, created_at, expires_at, retain_until) "
        "VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)",
        (s["id"], enrollment_id, user_id, sku, amount, currency, s.get("url"), now.isoformat(),
         datetime.utcfromtimestamp(int(exp)).isoformat() if exp else None, _retain(now)))
    log_event(db, user_id, "stripe_checkout_created", None,
              {"enrollment_id": enrollment_id, "session_id": s["id"], "amount_cents": amount})
    return {"ok": True, "provider": "stripe", "redirect_url": s.get("url"), "session_id": s["id"]}


# ---------- refunds ----------

def issue_refund(*, refund_id: int, enrollment_id: int, payment_intent: str, amount_cents: int) -> str:
    """Refund through Stripe. Returns the Stripe refund id (re_...). Raises StripeError."""
    res = stripe_post("/refunds", {
        "payment_intent": payment_intent, "amount": int(amount_cents),
        "metadata": {"refund_id": refund_id, "enrollment_id": enrollment_id},
    }, idempotency_key=f"goodlane-refund-{refund_id}-{int(amount_cents)}")
    if not res.get("id") or res.get("status") in ("failed", "canceled"):
        raise StripeError(f"refund {res.get('status') or 'not created'}")
    return res["id"]


# ---------- webhook event handlers ----------

def _id_of(v) -> Optional[str]:
    return v.get("id") if isinstance(v, dict) else v


def _on_checkout_completed(c, s: dict) -> str:
    from backend.billing import record_payment
    from backend.compliance.audit import log_event
    if s.get("payment_status") != "paid":
        return "not_paid"
    row = c.execute("SELECT * FROM stripe_checkout_sessions WHERE session_id = ?", (s.get("id"),)).fetchone()
    if not row:
        return "unknown_session"
    eid = row["enrollment_id"]
    meta = s.get("metadata") or {}
    if str(s.get("client_reference_id")) != str(eid) or str(meta.get("enrollment_id")) != str(eid):
        return "reference_mismatch"
    ref = _id_of(s.get("payment_intent")) or s["id"]
    now = _now().isoformat()
    c.execute("UPDATE stripe_checkout_sessions SET status = 'complete', payment_intent = ?, "
              "completed_at = COALESCE(completed_at, ?) WHERE id = ?", (ref, now, row["id"]))
    if c.execute("SELECT 1 FROM payments WHERE provider = 'stripe' AND provider_ref = ?", (ref,)).fetchone():
        return "already_recorded"
    amount = int(s.get("amount_total") or 0)
    enr = c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()
    amount_ok = amount == row["amount_cents"] and (s.get("currency") or "").lower() == row["currency"]
    activate = bool(enr) and enr["status"] == "signed" and amount_ok
    pid = record_payment(c, enrollment_id=eid, payer_user_id=row["parent_user_id"], sku=row["sku"],
                         amount_cents=amount, provider="stripe", provider_ref=ref, activate=activate)
    if not activate:
        # Money arrived but the enrolment is no longer payable (cancelled meanwhile,
        # already paid) or the amount is off: keep the record, flag for an admin.
        log_event(c, row["parent_user_id"], "stripe_payment_needs_review", None,
                  {"enrollment_id": eid, "payment_id": pid, "session_id": s["id"], "amount_cents": amount,
                   "enrollment_status": enr["status"] if enr else None, "amount_ok": amount_ok})
        return "recorded_needs_review"
    return "activated"


def _on_checkout_expired(c, s: dict) -> str:
    from backend.compliance.audit import log_event
    row = c.execute("SELECT * FROM stripe_checkout_sessions WHERE session_id = ?", (s.get("id"),)).fetchone()
    if not row:
        return "unknown_session"
    c.execute("UPDATE stripe_checkout_sessions SET status = 'expired' WHERE id = ? AND status = 'open'", (row["id"],))
    log_event(c, row["parent_user_id"], "stripe_checkout_expired", None,
              {"enrollment_id": row["enrollment_id"], "session_id": row["session_id"]})
    return "expired"


def _on_charge_refunded(c, ch: dict) -> str:
    from backend.compliance.audit import log_event
    from backend.family import set_enrollment_status
    pi = _id_of(ch.get("payment_intent"))
    pay = c.execute("SELECT * FROM payments WHERE provider = 'stripe' AND provider_ref = ?", (pi,)).fetchone() if pi else None
    if not pay:
        return "unknown_payment"
    refunded = int(ch.get("amount_refunded") or 0)
    full = refunded >= int(pay["amount_cents"])
    c.execute("UPDATE payments SET status = ? WHERE id = ?", ("refunded" if full else "partially_refunded", pay["id"]))
    data = (ch.get("refunds") or {}).get("data") or [] if isinstance(ch.get("refunds"), dict) else []
    proof = next((r.get("id") for r in data if isinstance(r, dict) and r.get("id")), None) or ch.get("id")
    enr = c.execute("SELECT status, parent_user_id FROM enrollments WHERE id = ?", (pay["enrollment_id"],)).fetchone()
    log_event(c, enr["parent_user_id"] if enr else pay["payer_user_id"], "stripe_charge_refunded", None,
              {"enrollment_id": pay["enrollment_id"], "payment_id": pay["id"],
               "amount_refunded_cents": refunded, "stripe_ref": proof})
    # A refund made in the Stripe dashboard settles the pending refund on record.
    pend = c.execute("SELECT * FROM refunds WHERE payment_id = ? AND status = 'pending' ORDER BY id LIMIT 1",
                     (pay["id"],)).fetchone()
    if pend and refunded >= int(pend["refund_cents"]):
        c.execute("UPDATE refunds SET status = 'paid', paid_at = ?, proof_ref = ? WHERE id = ? AND status = 'pending'",
                  (_now().isoformat(), proof, pend["id"]))
        log_event(c, enr["parent_user_id"] if enr else pay["payer_user_id"], "refund_paid", None,
                  {"refund_id": pend["id"], "enrollment_id": pay["enrollment_id"],
                   "refund_cents": pend["refund_cents"], "proof_ref": proof, "via": "stripe_webhook"})
        full = True
    if full and enr and enr["status"] in ("signed", "active", "failed", "cancelled"):
        set_enrollment_status(c, pay["enrollment_id"], "refunded", "refunded through Stripe")
    return "refunded" if full else "partially_refunded"


_HANDLERS = {
    "checkout.session.completed": _on_checkout_completed,
    "checkout.session.expired": _on_checkout_expired,
    "charge.refunded": _on_charge_refunded,
}


def process_event(db_factory, event: dict) -> dict:
    """One transaction: store the event id (replay -> no-op), then handle it.
    Any error rolls everything back so Stripe retries."""
    obj = (event.get("data") or {}).get("object") or {}
    now = _now()
    with db_factory() as c:
        c.execute("BEGIN IMMEDIATE")
        try:
            cur = c.execute("INSERT OR IGNORE INTO stripe_events (event_id, type, object_id, received_at, "
                            "retain_until) VALUES (?, ?, ?, ?, ?)",
                            (event["id"], event["type"], obj.get("id"), now.isoformat(), _retain(now)))
            if cur.rowcount == 0:
                c.execute("ROLLBACK")
                return {"ok": True, "duplicate": True}
            handler = _HANDLERS.get(event["type"])
            outcome = handler(c, obj) if handler else "ignored"
            c.execute("UPDATE stripe_events SET outcome = ? WHERE event_id = ?", (outcome, event["id"]))
            c.execute("COMMIT")
        except Exception:
            c.execute("ROLLBACK")
            raise
    return {"ok": True, "outcome": outcome}


def build_router(db_factory) -> APIRouter:
    """Fresh router per app (no shared module-level state across test apps).
    No session cookie; main.py exempts this path from the CSRF Origin check."""
    r = APIRouter(prefix="/api")

    @r.post("/payments/stripe/webhook")
    async def stripe_webhook(request: Request):
        secret = _env("STRIPE_WEBHOOK_SECRET")
        if not (secret and _env("STRIPE_SECRET_KEY")):
            raise HTTPException(status_code=503, detail="stripe_not_configured")
        payload = await request.body()
        try:
            verify_signature(payload, request.headers.get("stripe-signature"), secret)
        except SignatureError:
            raise HTTPException(status_code=400, detail="invalid_signature")
        try:
            event = json.loads(payload)
        except ValueError:
            raise HTTPException(status_code=400, detail="invalid_payload")
        if not isinstance(event, dict) or not event.get("id") or not event.get("type"):
            raise HTTPException(status_code=400, detail="invalid_payload")
        return await run_in_threadpool(process_event, db_factory, event)

    return r
