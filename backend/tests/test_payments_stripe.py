"""Stripe provider: checkout session, signed webhook, replay, refunds.
Stripe's HTTP is mocked with httpx.MockTransport; nothing leaves the machine."""
import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl

import httpx
import pytest

from backend.tests.conftest import enroll, make_parent, user_id_of

WHSEC = "whsec_test_secret"
WEBHOOK = "/api/payments/stripe/webhook"


def _sign(body: bytes, t: int | None = None, secret: str = WHSEC) -> str:
    t = int(time.time()) if t is None else t
    sig = hmac.new(secret.encode(), f"{t}.".encode() + body, hashlib.sha256).hexdigest()
    return f"t={t},v1={sig}"


def _post_event(client, event: dict, *, t=None, secret=WHSEC):
    body = json.dumps(event).encode()
    # A cross-site Origin proves the webhook is exempt from the CSRF check.
    return client.post(WEBHOOK, content=body, headers={
        "Stripe-Signature": _sign(body, t, secret), "Content-Type": "application/json",
        "Origin": "https://stripe.example"})


@pytest.fixture
def stripe(client, monkeypatch):
    import backend.payments_stripe as ps
    monkeypatch.setenv("STRIPE_SECRET_KEY", "sk_test_123")
    monkeypatch.setenv("STRIPE_WEBHOOK_SECRET", WHSEC)
    calls = []

    def handler(req: httpx.Request) -> httpx.Response:
        form = dict(parse_qsl(req.content.decode()))
        calls.append({"path": req.url.path, "form": form, "headers": req.headers})
        if req.url.path == "/v1/checkout/sessions":
            return httpx.Response(200, json={"id": "cs_test_1", "url": "https://checkout.stripe.com/c/pay/cs_test_1",
                                             "expires_at": int(time.time()) + 86400})
        if req.url.path == "/v1/refunds":
            return httpx.Response(200, json={"id": "re_test_1", "status": "succeeded"})
        return httpx.Response(404, json={"error": {"message": "no route"}})

    monkeypatch.setattr(ps, "HTTP_TRANSPORT", httpx.MockTransport(handler))
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent, pay=False)
    r = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid, "price_cents": 1})
    assert r.status_code == 200, r.text
    return {"client": client, "parent": parent, "eid": eid, "calls": calls,
            "checkout": r.json(), "parent_id": user_id_of(parent)}


def _completed(s, evt="evt_1", amount=2900):
    eid = s["eid"]
    return {"id": evt, "type": "checkout.session.completed", "data": {"object": {
        "id": "cs_test_1", "object": "checkout.session", "payment_status": "paid",
        "amount_total": amount, "currency": "usd", "client_reference_id": str(eid),
        "metadata": {"enrollment_id": str(eid), "parent_user_id": str(s["parent_id"])},
        "payment_intent": "pi_test_1"}}}


def _status(eid):
    import backend.main as m
    with m.db() as c:
        return c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()["status"]


def test_session_uses_server_price_and_redirect_grants_nothing(stripe):
    call = stripe["calls"][0]
    assert call["path"] == "/v1/checkout/sessions"
    f = call["form"]
    assert f["line_items[0][price_data][unit_amount]"] == "2900"       # PLAN_CATALOG, not the client's 1
    assert f["client_reference_id"] == str(stripe["eid"])
    assert f["metadata[enrollment_id]"] == str(stripe["eid"])
    assert f["metadata[parent_user_id]"] == str(stripe["parent_id"])
    assert call["headers"].get("idempotency-key")
    assert stripe["checkout"]["result"]["redirect_url"].startswith("https://checkout.stripe.com/")
    # Returning from Stripe (the success page) changes nothing; only the webhook grants access.
    p = stripe["parent"]
    assert p.get(f"/checkout.html?enrollment={stripe['eid']}&stripe=success").status_code == 200
    assert _status(stripe["eid"]) == "signed"
    assert p.get("/api/me").json()["allowedTracks"] == []


def test_bad_signature_and_old_timestamp_rejected(stripe):
    c, ev = stripe["client"], _completed(stripe)
    assert _post_event(c, ev, secret="whsec_wrong").status_code == 400
    assert _post_event(c, ev, t=int(time.time()) - 301).status_code == 400
    assert c.post(WEBHOOK, content=json.dumps(ev).encode()).status_code == 400   # no header
    assert _status(stripe["eid"]) == "signed"


def test_completed_event_activates_and_replay_is_noop(stripe):
    c, eid = stripe["client"], stripe["eid"]
    r = _post_event(c, _completed(stripe))
    assert r.status_code == 200 and r.json()["outcome"] == "activated", r.text
    assert _status(eid) == "active"
    assert stripe["parent"].get("/api/me").json()["allowedTracks"] == ["parent"]
    import backend.main as m
    with m.db() as db:
        before = (db.execute("SELECT COUNT(*) n FROM payments").fetchone()["n"],
                  db.execute("SELECT COUNT(*) n FROM audit_events").fetchone()["n"])
        pay = db.execute("SELECT * FROM payments WHERE enrollment_id = ?", (eid,)).fetchone()
        assert pay["provider"] == "stripe" and pay["provider_ref"] == "pi_test_1" and pay["amount_cents"] == 2900
    r2 = _post_event(c, _completed(stripe))
    assert r2.status_code == 200 and r2.json().get("duplicate") is True
    with m.db() as db:
        after = (db.execute("SELECT COUNT(*) n FROM payments").fetchone()["n"],
                 db.execute("SELECT COUNT(*) n FROM audit_events").fetchone()["n"])
    assert after == before


def test_refund_goes_through_stripe_and_stores_id(stripe):
    c, eid, p = stripe["client"], stripe["eid"], stripe["parent"]
    assert _post_event(c, _completed(stripe)).status_code == 200
    ref = p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "CANCEL"}).json()["refund"]
    assert ref["status"] == "pending" and ref["refund_cents"] > 0
    p.post("/api/compliance/_debug/set_admin")
    r = p.post(f"/api/admin/refunds/{ref['id']}/paid", json={})
    assert r.status_code == 200, r.text
    call = [x for x in stripe["calls"] if x["path"] == "/v1/refunds"][-1]
    assert call["form"]["payment_intent"] == "pi_test_1"
    assert call["form"]["amount"] == str(ref["refund_cents"])
    assert call["headers"].get("idempotency-key")
    import backend.main as m
    with m.db() as db:
        row = db.execute("SELECT * FROM refunds WHERE id = ?", (ref["id"],)).fetchone()
        assert row["status"] == "paid" and row["proof_ref"] == "re_test_1"
    assert _status(eid) == "refunded"
