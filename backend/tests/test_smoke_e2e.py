"""End-to-end smoke: full TDLR compliance flow.

Covers:
  1. Signup -> identity seed.
  2. Tick 30 minutes onto chapter 1.1 via timer.
  3. Mark chapter complete - succeeds because minute floor met.
  4. Force-open a lockout -> next API call returns 423.
  5. Self-promote to admin and close the lockout.
  6. After close, previously-blocked endpoints respond normally again.
"""


def test_full_compliance_flow(signed_up_client):
    # 1. Seed identity questions
    r = signed_up_client.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": "favorite_color",      "answer": "blue"},
        {"prompt": "first_pet",           "answer": "fluffy"},
        {"prompt": "city_of_birth",       "answer": "dallas"},
        {"prompt": "elementary_school",   "answer": "lakewood"},
        {"prompt": "favorite_food_child", "answer": "tacos"},
    ]})
    assert r.status_code == 200, r.text

    # 2. Credit 30 minutes (1800 sec) of real (fake-clock) time onto lesson 1.1
    from backend.tests.conftest import credit_time, pass_quiz
    assert credit_time(signed_up_client, "1.1", 1800) >= 1800
    pass_quiz(signed_up_client, "1.1")

    # 3. Mark lesson complete - succeeds (1.1 floor = 30 min = 1800 sec)
    rc = signed_up_client.post("/api/progress/lesson", json={
        "lesson_id": "1.1", "minutes": 30, "xp": 50,
    })
    assert rc.status_code == 200, rc.text

    # 4. Promote to admin (dev-only debug route), then force-open a lockout.
    # Admins bypass track gates but NOT the lockout middleware.
    signed_up_client.post("/api/compliance/_debug/set_admin")
    signed_up_client.post("/api/compliance/_debug/open_lockout", json={"reason": "manual"})
    blocked = signed_up_client.post("/api/progress/lesson", json={
        "lesson_id": "1.2", "minutes": 0, "xp": 0,
    })
    assert blocked.status_code == 423

    # 5. Close lockout as admin
    info = signed_up_client.get("/api/compliance/lockouts/me").json()
    lid = info["id"]
    closed = signed_up_client.post(f"/api/admin/lockouts/{lid}/close", json={"notes": "ok"})
    assert closed.status_code == 200

    # 6. After close, previously-blocked endpoint is no longer 423
    after = signed_up_client.post("/api/progress/lesson", json={
        "lesson_id": "1.2", "minutes": 0, "xp": 0,
    })
    assert after.status_code != 423


def test_export_and_soft_delete_keep_records(signed_up_client):
    from backend.tests.conftest import credit_time, pass_quiz
    credit_time(signed_up_client, "1.1", 120)
    r = signed_up_client.get("/api/me/export")
    assert r.status_code == 200, r.text
    assert "chapter_seconds" in r.json()
    d = signed_up_client.post("/api/me/delete", json={"password": "correcthorse1", "confirm": "DELETE"})
    assert d.status_code == 200
    assert signed_up_client.get("/api/me").status_code == 401
    assert signed_up_client.post("/api/login", json={"email": "teen@example.com", "password": "correcthorse1"}).status_code == 401
    # Course records retained (16 TAC §84.81) and the audit chain still verifies.
    import backend.main as m
    with m.db() as c:
        assert c.execute("SELECT COUNT(*) n FROM chapter_seconds").fetchone()["n"] == 1
        from backend.compliance.audit import verify_chain
        assert verify_chain(c)["ok"] is True


def test_parent_taught_purchase_flow_end_to_end(client, monkeypatch):
    """Parent attests eligibility → enrols the student → signs the contract →
    pays → invites; the teen signs up, redeems, studies; the parent sees it."""
    from backend.tests.conftest import (credit_time, enroll, invite, make_parent, signup_teen)
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent)
    code = invite(parent, eid)
    signup_teen(client)
    assert client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 402
    assert client.post("/api/family/join", json={"code": code}).status_code == 200
    assert credit_time(client, "1.1", 600) >= 600
    view = parent.get("/api/family/me").json()["enrollments"][0]
    assert view["status"] == "active" and view["teen"]["credited_minutes"] >= 10
    assert view["refund_quote"]["basis"] == "three_business_day"
    import backend.main as m
    with m.db() as c:
        from backend.compliance.audit import verify_chain
        assert verify_chain(c)["ok"] is True
