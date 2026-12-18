"""Plans, checkout and contract-driven course access.

Access is no longer "whoever paid": the parent signs the enrolment contract,
pays, and invites the teen. See backend/family.py and backend/billing.py."""
from backend.tests.conftest import (enroll, invite, make_parent, signup_teen, student_payload,
                                    sign_contract)


def test_plans_catalog_shape(client):
    r = client.get("/api/plans")
    assert r.status_code == 200
    plans = {p["sku"]: p for p in r.json()["plans"]}
    assert set(plans) == {"ptde", "teen", "adult", "defensive"}
    assert plans["ptde"]["status"] == "available"
    assert plans["ptde"]["price_cents"] == 2900
    assert plans["ptde"]["tracks"] == ["teen", "parent"]
    for sku in ("teen", "adult", "defensive"):
        assert plans[sku]["status"] == "coming_soon"


def test_checkout_after_signed_contract_activates_enrollment(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent, pay=False)
    r = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
    assert r.status_code == 200, r.text
    assert r.json()["entitlements"] == ["ptde"]
    assert r.json()["allowedTracks"] == ["parent"]          # never "teen" for a parent
    me = parent.get("/api/me").json()
    assert me["allowedTracks"] == ["parent"]
    import backend.main as m
    with m.db() as c:
        pay = c.execute("SELECT * FROM payments WHERE enrollment_id = ?", (eid,)).fetchone()
        assert pay["amount_cents"] == 2900 and pay["status"] == "paid" and pay["provider"] == "simulated"
        assert pay["retain_until"] > pay["created_at"]
        assert c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()["status"] == "active"
    # Paying twice is refused.
    assert parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid}).status_code == 409


def test_checkout_requires_signed_contract(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    r = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "signed_enrollment_required"
    r = parent.post("/api/checkout", json={"sku": "ptde"})
    assert r.status_code == 409


def test_checkout_refused_while_enrollment_closed(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent, pay=False)
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE")
    r = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "enrollment_not_open"


def test_checkout_parent_only(unpaid_client, monkeypatch):
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", "C9999")
    r = unpaid_client.post("/api/checkout", json={"sku": "ptde", "enrollment_id": 1})
    assert r.status_code == 403


def test_checkout_rejects_coming_soon(unpaid_client):
    r = unpaid_client.post("/api/checkout", json={"sku": "teen"})
    assert r.status_code == 409, r.text


def test_checkout_rejects_unknown(unpaid_client):
    r = unpaid_client.post("/api/checkout", json={"sku": "nope"})
    assert r.status_code == 404


def test_simulated_provider_refused_outside_development(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent, pay=False)
    monkeypatch.setenv("APEX_ENV", "production")
    r = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
    assert r.status_code == 503


def test_content_gated_402_without_entitlement(unpaid_client):
    r = unpaid_client.post("/api/progress/lesson", json={"lesson_id": "999.999", "minutes": 0, "xp": 0})
    assert r.status_code == 402, r.text
    assert r.json()["detail"]["required_track"] == "teen"


def test_linked_teen_reaches_content(signed_up_client):
    # Entitled: the request reaches the handler (409 = floor not met yet), not 402.
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 409, r.text
    assert r.json()["detail"]["error"] == "minutes_under_floor"
    me = signed_up_client.get("/api/me").json()
    assert me["allowedTracks"] == ["teen"]


def test_teen_linked_to_unpaid_enrollment_has_no_access(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent, pay=False)
    code = invite(parent, eid)
    signup_teen(client)
    assert client.post("/api/family/join", json={"code": code}).status_code == 200
    assert client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 402
    parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
    assert client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 409


def test_parent_account_cannot_take_teen_course(signed_up_client):
    r = signed_up_client.parent.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 403


def test_minor_cannot_sign_up_as_parent(client):
    r = client.post("/api/signup", json={"email": "kid@example.com", "password": "correcthorse1",
                                         "role": "parent", "date_of_birth": "2012-06-01"})
    assert r.status_code == 422


def test_me_without_entitlement_shows_empty(unpaid_client):
    me = unpaid_client.get("/api/me").json()
    assert me["entitlements"] == []
    assert me["allowedTracks"] == []


def test_course_content_served_only_to_entitled_students(signed_up_client):
    # An anonymous / unentitled visitor gets the titles-only outline.
    from fastapi.testclient import TestClient
    anon = TestClient(signed_up_client.app)
    r = anon.get("/scripts/curriculum.js")
    assert r.status_code == 200
    assert "locked" in r.text and '"correct"' not in r.text and '"body"' not in r.text
    full = signed_up_client.get("/scripts/curriculum.js")
    assert '"correct"' in full.text
    # The parent gets the parent track content, not the student course.
    assert '"correct"' not in signed_up_client.parent.get("/scripts/curriculum.js").text


def test_app_pages_need_sign_in_and_unreleased_hidden(client):
    r = client.get("/dashboard.html", follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"].startswith("/login.html")
    assert client.get("/index.html").status_code == 200
    # Adult course pages are released as signed-in pages (2026-12-17 adult contract);
    # defensive driving is still unreleased.
    assert client.get("/adult_learn.html", follow_redirects=False).status_code == 302
    assert client.get("/defensive_learn.html", follow_redirects=False).status_code == 404
    assert client.get("/admin-lockouts.html", follow_redirects=False).status_code == 302
    assert client.get("/enroll.html", follow_redirects=False).status_code == 302
