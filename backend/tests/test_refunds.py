"""Cancellation + refund rules (EC §1001.401/.402, 16 TAC §84.200, contract §7)."""
from datetime import date, datetime, timedelta

from backend.family import (TX_LEGAL_HOLIDAYS, compute_refund, is_business_day,
                            three_day_cancel_last_day)


def test_holiday_list_dates_are_sane():
    assert date(2026, 12, 25) in TX_LEGAL_HOLIDAYS and date(2027, 1, 1) in TX_LEGAL_HOLIDAYS
    assert date(2026, 11, 26).weekday() == 3    # Thanksgiving is a Thursday
    assert date(2027, 1, 18).weekday() == 0     # MLK Day is a Monday


def test_three_business_days_plain_week():
    # Signed Monday 2026-03-09 → Tue, Wed, Thu → last day Thursday.
    assert three_day_cancel_last_day(date(2026, 3, 9)) == date(2026, 3, 12)


def test_three_business_days_skip_weekend():
    # Signed Thursday 2026-03-12 → Fri 13, (Sat, Sun skipped) Mon 16, Tue 17.
    assert three_day_cancel_last_day(date(2026, 3, 12)) == date(2026, 3, 17)


def test_three_business_days_skip_holidays():
    # Signed Wed 2026-12-23: Dec 24, 25 (holidays), 26 (Sat + holiday), 27 (Sun)
    # → Mon 28, Tue 29, Wed 30.
    assert three_day_cancel_last_day(date(2026, 12, 23)) == date(2026, 12, 30)
    # Signed Tue 2026-11-24: Wed 25, (Thanksgiving 26 + day after 27, weekend) Mon 30, Tue Dec 1.
    assert three_day_cancel_last_day(date(2026, 11, 24)) == date(2026, 12, 1)
    assert not is_business_day(date(2026, 4, 21))   # San Jacinto Day


def _refund(**kw):
    base = dict(amount_paid_cents=2900, signed_on=date(2026, 3, 2), enrolled_on=date(2026, 3, 2),
                requested_on=date(2026, 3, 3), credited_minutes=0,
                course_completed=False, course_failed=False)
    base.update(kw)
    return compute_refund(**base)


def test_full_refund_inside_three_day_window():
    assert _refund() == {"basis": "three_business_day", "refund_cents": 2900}


def test_full_refund_within_14_days_if_not_finished():
    r = _refund(requested_on=date(2026, 3, 16), credited_minutes=900)
    assert r == {"basis": "fourteen_day", "refund_cents": 2900}


def test_pro_rata_after_14_days():
    r = _refund(requested_on=date(2026, 3, 17), credited_minutes=360)
    # 29.00 × (1440 − 360) / 1440 = 21.75
    assert r == {"basis": "pro_rata", "refund_cents": 2175}
    assert _refund(requested_on=date(2026, 6, 1), credited_minutes=1)["refund_cents"] == 2898
    assert _refund(requested_on=date(2026, 6, 1), credited_minutes=5000)["refund_cents"] == 0
    assert _refund(requested_on=date(2026, 6, 1), credited_minutes=0)["refund_cents"] == 2900


def test_failed_course_keeps_three_day_and_fourteen_day_refunds():
    """refunds.html §4: a failed course is refunded under §§1-3. The statutory
    3-business-day right always applies, and a failed course is not finished,
    so the 14-day full refund applies too; pro rata only after 14 days."""
    assert _refund(course_failed=True, credited_minutes=720) == {
        "basis": "three_business_day", "refund_cents": 2900}
    assert _refund(course_failed=True, credited_minutes=720, requested_on=date(2026, 3, 16)) == {
        "basis": "fourteen_day", "refund_cents": 2900}
    assert _refund(course_failed=True, credited_minutes=720, requested_on=date(2026, 3, 17)) == {
        "basis": "pro_rata", "refund_cents": 1450}


def test_completed_course_no_refund_after_three_day_window():
    assert _refund(course_completed=True, requested_on=date(2026, 3, 10))["refund_cents"] == 0
    # The statutory cancellation right applies regardless of completion.
    assert _refund(course_completed=True)["basis"] == "three_business_day"


# ---------- endpoints ----------

def test_cancel_records_refund_and_ends_access(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    q = p.get(f"/api/family/enrollments/{eid}/refund-quote").json()
    assert q["basis"] == "three_business_day" and q["refund_cents"] == 2900
    assert p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "nope"}).status_code == 422
    assert signed_up_client.post(f"/api/family/enrollments/{eid}/cancel",
                                 json={"confirm": "CANCEL"}).status_code in (403, 404)  # teen can't
    r = p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "CANCEL", "reason": "changed plans"})
    assert r.status_code == 200, r.text
    ref = r.json()["refund"]
    assert ref["status"] == "pending" and ref["refund_cents"] == 2900
    due = datetime.fromisoformat(ref["due_by"]) - datetime.fromisoformat(ref["requested_at"])
    assert due == timedelta(days=30)
    assert signed_up_client.get("/api/me").json()["allowedTracks"] == []
    assert signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 402
    import backend.main as m
    with m.db() as c:
        ev = {r["event_type"] for r in c.execute("SELECT event_type FROM audit_events")}
        assert {"enrollment_cancel_requested", "enrollment_status"} <= ev


def test_cancel_after_14_days_is_pro_rata(signed_up_client, monkeypatch):
    import backend.family as fam
    from backend.tests.conftest import credit_time
    credit_time(signed_up_client, "1.1", 1800)   # 30 credited minutes
    later = datetime.utcnow() + timedelta(days=20)
    monkeypatch.setattr(fam, "_now", lambda: later)
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    r = p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "CANCEL"}).json()
    mins = r["refund"]["credited_minutes"]
    assert r["refund"]["basis"] == "pro_rata" and mins >= 30
    assert r["refund"]["refund_cents"] == (2900 * (1440 - mins) + 720) // 1440


def test_admin_marks_refund_paid_with_proof(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    rid = p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "CANCEL"}).json()["refund"]["id"]
    assert p.post(f"/api/admin/refunds/{rid}/paid", json={"proof_ref": "re_123"}).status_code == 403
    p.post("/api/compliance/_debug/set_admin")
    assert p.get("/api/admin/refunds").json()["refunds"][0]["id"] == rid
    r = p.post(f"/api/admin/refunds/{rid}/paid", json={"proof_ref": "re_123"})
    assert r.status_code == 200, r.text
    assert p.post(f"/api/admin/refunds/{rid}/paid", json={"proof_ref": "re_123"}).status_code == 409
    import backend.main as m
    with m.db() as c:
        ref = c.execute("SELECT * FROM refunds WHERE id = ?", (rid,)).fetchone()
        assert ref["paid_at"] and ref["proof_ref"] == "re_123"
        assert c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()["status"] == "refunded"
        assert c.execute("SELECT status FROM payments WHERE enrollment_id = ?", (eid,)).fetchone()["status"] == "refunded"
