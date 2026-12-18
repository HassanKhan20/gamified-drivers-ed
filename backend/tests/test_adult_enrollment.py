"""Adult course: plan availability, 18+ gate, ADE-005-2 contract, refunds, track gate."""
from __future__ import annotations

from datetime import datetime

from backend.tests.adult_helpers import (adult_env, adult_payload, db, enroll, signup_adult)


# ---------- plan availability ----------

def test_adult_plan_coming_soon_until_enabled_and_licensed(client, monkeypatch):
    adult_env(monkeypatch, enabled=False)
    plans = {p["sku"]: p for p in client.get("/api/plans").json()["plans"]}
    assert plans["adult"]["status"] == "coming_soon" and plans["adult"]["tracks"] == ["adult"]
    monkeypatch.setenv("GOODLANE_ADULT_ENABLED", "1")
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE")
    assert {p["sku"]: p for p in client.get("/api/plans").json()["plans"]}["adult"]["status"] == "coming_soon"
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", "C9999")
    assert {p["sku"]: p for p in client.get("/api/plans").json()["plans"]}["adult"]["status"] == "available"
    # PTDE unaffected
    assert {p["sku"]: p for p in client.get("/api/plans").json()["plans"]}["ptde"]["status"] == "available"


def test_enroll_refused_while_not_available(client, monkeypatch):
    adult_env(monkeypatch, enabled=False)
    signup_adult(client)
    r = client.post("/api/adult/enroll", json=adult_payload())
    assert r.status_code == 409 and r.json()["detail"]["error"] == "adult_course_not_available"


# ---------- 18+ gate ----------

def test_under_18_cannot_enroll(client, monkeypatch):
    adult_env(monkeypatch)
    signup_adult(client, dob="2010-01-01")
    r = client.post("/api/adult/enroll", json=adult_payload(student_dob="2010-01-01"))
    assert r.status_code == 422 and r.json()["detail"]["error"] == "student_under_18"


def test_dob_must_match_account(client, monkeypatch):
    adult_env(monkeypatch)
    signup_adult(client)
    r = client.post("/api/adult/enroll", json=adult_payload(student_dob="2000-01-01"))
    assert r.status_code == 409 and r.json()["detail"]["error"] == "dob_mismatch"


# ---------- contract + payment + track ----------

def test_contract_sign_pay_grants_adult_track_only(client, monkeypatch):
    adult_env(monkeypatch)
    signup_adult(client)
    r = client.post("/api/adult/enroll", json=adult_payload())
    assert r.status_code == 200, r.text
    text = r.json()["contract"]["text"]
    for must in ("ADE-005-2", "C9999", "Luis Alberto Ramos", "72 hours", "third business day",
                 "70%", "$50.00", "within 30 days", "Texas Department of Licensing and Regulation", "ADEE-1317"):
        assert must in text, must
    # Before payment: no adult track, course routes 402.
    assert client.post("/api/adult/final/start").status_code == 402
    # Wrong hash / wrong name refused.
    bad = client.post("/api/adult/sign", json={"typed_name": "Luis Ramos", "consent": True,
                                               "contract_sha256": "0" * 64, "language": "en"})
    assert bad.status_code == 409
    bad = client.post("/api/adult/sign", json={"typed_name": "Somebody Else", "consent": True,
                                               "contract_sha256": r.json()["contract"]["sha256"]})
    assert bad.status_code == 422
    # Paying before signing is refused.
    assert client.post("/api/checkout", json={"sku": "adult", "enrollment_id": r.json()["id"]}).status_code == 409
    s = client.post("/api/adult/sign", json={"typed_name": "Luis Ramos", "consent": True,
                                             "contract_sha256": r.json()["contract"]["sha256"]})
    assert s.status_code == 200, s.text
    # The adult enrolment cannot be paid as PTDE.
    assert client.post("/api/checkout", json={"sku": "ptde", "enrollment_id": r.json()["id"]}).status_code in (403, 409)
    c = client.post("/api/checkout", json={"sku": "adult", "enrollment_id": r.json()["id"]})
    assert c.status_code == 200, c.text
    assert c.json()["allowedTracks"] == ["adult"] and "adult" in c.json()["entitlements"]
    k = client.get("/api/adult/contract").json()
    assert k["signed"] and "ELECTRONIC SIGNATURE RECORD" in k["signature_block"]
    with db() as conn:
        e = conn.execute("SELECT * FROM enrollments WHERE id = ?", (r.json()["id"],)).fetchone()
        assert e["sku"] == "adult" and e["status"] == "active" and e["teen_user_id"] is None
        events = {x["event_type"] for x in conn.execute("SELECT event_type FROM audit_events").fetchall()}
    assert {"adult_enrollment_created", "adult_contract_signed", "payment_recorded", "enrollment_status"} <= events
    # Teen content stays closed to the adult; PTDE family routes don't see the adult enrolment.
    assert client.get("/api/adult/status").json()["enrollment"]["status"] == "active"
    assert client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code in (402, 403)
    assert client.get(f"/api/family/enrollments/{r.json()['id']}/refund-quote").status_code == 404


def test_adult_unit_files_served_only_to_adult_track(client, monkeypatch):
    adult_env(monkeypatch)
    signup_adult(client)
    r = client.get("/scripts/adult/units_1_4.js")
    assert "Available with an active Goodlane adult course" in r.text
    assert client.get("/adult_learn.html", follow_redirects=False).status_code in (200, 404)  # signed in
    enroll(client)
    r = client.get("/scripts/adult/units_1_4.js")
    if r.status_code == 200 and "APEX_ADULT_UNITS" in r.text:   # content file present
        assert r.headers["cache-control"] == "no-store"


def test_adult_pages_need_sign_in(client):
    r = client.get("/adult_learn.html", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "/login.html"


# ---------- refund math (pure) ----------

def test_cancel_window_is_later_of_72h_and_third_business_day():
    from backend.adult import cancel_deadline_utc
    # Thu 2026-12-17 16:00 UTC (10:00 CT). Business days after: Fri 18, Mon 21, Tue 22
    # → midnight ending Tue 12-22 CT = 2026-12-23 06:00 UTC; 72 h = 12-20 16:00 UTC.
    assert cancel_deadline_utc(datetime(2026, 12, 17, 16, 0)) == datetime(2026, 12, 23, 6, 0)
    # Mon 2026-12-21 → Tue 22, Wed 23, (24, 25 holidays) Mon 28 → 12-29 06:00 UTC.
    assert cancel_deadline_utc(datetime(2026, 12, 21, 16, 0)) == datetime(2026, 12, 29, 6, 0)


def test_refund_math():
    from backend.adult import compute_adult_refund
    signed = datetime(2026, 12, 17, 16, 0)
    inside = datetime(2026, 12, 23, 5, 59)
    after = datetime(2026, 12, 23, 6, 0)
    base = dict(amount_paid_cents=3900, signed_at=signed, course_completed=False)
    full = compute_adult_refund(requested_at=inside, credited_minutes=300, admin_fee=5000, **base)
    assert full == {"basis": "cancellation_window", "refund_cents": 3900, "admin_fee_cents": 0}
    # After the window: (paid - fee) x minutes not completed / 330.
    r = compute_adult_refund(requested_at=after, credited_minutes=110, admin_fee=1000, **base)
    assert r["basis"] == "clock_hours" and r["admin_fee_cents"] == 1000
    assert r["refund_cents"] == round(2900 * 220 / 330)
    # Admin fee is capped at $50 even if configured higher.
    r = compute_adult_refund(requested_at=after, credited_minutes=0, admin_fee=9999,
                             **{**base, "amount_paid_cents": 10000})
    assert r["admin_fee_cents"] == 5000 and r["refund_cents"] == 5000
    # Nothing started, no fee configured: full amount.
    assert compute_adult_refund(requested_at=after, credited_minutes=0, admin_fee=0, **base)["refund_cents"] == 3900
    # All instruction done or course completed: nothing.
    assert compute_adult_refund(requested_at=after, credited_minutes=400, admin_fee=0, **base)["refund_cents"] == 0
    assert compute_adult_refund(requested_at=after, credited_minutes=10, admin_fee=0,
                                **{**base, "course_completed": True})["basis"] == "course_completed"


def test_admin_fee_env_capped(monkeypatch):
    from backend.adult import admin_fee_cents
    monkeypatch.setenv("GOODLANE_ADULT_ADMIN_FEE_CENTS", "7500")
    assert admin_fee_cents() == 5000
    monkeypatch.delenv("GOODLANE_ADULT_ADMIN_FEE_CENTS")
    assert admin_fee_cents() == 0


def test_cancel_inside_window_full_refund_due_in_30_days(client, monkeypatch):
    adult_env(monkeypatch)
    signup_adult(client)
    eid = enroll(client)
    r = client.post("/api/adult/cancel", json={"confirm": "CANCEL", "reason": "changed my mind"})
    assert r.status_code == 200, r.text
    ref = r.json()["refund"]
    assert ref["status"] == "pending" and ref["refund_cents"] == ref["amount_paid_cents"] == 3900
    assert ref["basis"] == "cancellation_window"
    due = datetime.fromisoformat(ref["due_by"]) - datetime.fromisoformat(ref["requested_at"])
    assert due.days == 30
    with db() as c:
        assert c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()["status"] == "cancelled"
    assert client.post("/api/adult/final/start").status_code == 402   # track gone
