"""The adult course must not change the teen (PTDE, §84.501) course."""
from __future__ import annotations

from backend.tests.adult_helpers import adult_env, db, enroll, signup_adult
from backend.tests.conftest import credit_time


def test_teen_profile_unchanged():
    from backend.compliance import config
    t = config.profile("teen")
    assert t["rule"] == "16 TAC §84.501" and t["identity_warmup_min_total"] == 10
    assert t["daily_max_instruction_minutes"] == config.DAILY_MAX_INSTRUCTION_MINUTES
    a = config.profile("adult")
    assert a["rule"] == "16 TAC §84.503" and a["daily_max_instruction_minutes"] is None
    assert config.course_for_lesson("A3.2") == "adult" and config.course_for_lesson("3.2") == "teen"
    assert config.course_for_lesson("11.4") == "teen"


def test_teen_daily_cap_still_applies(signed_up_client, monkeypatch):
    from backend.compliance import config
    monkeypatch.setattr(config, "DAILY_MAX_INSTRUCTION_MINUTES", 2)
    client = signed_up_client
    from backend.tests.conftest import validate_identity
    validate_identity(client, "1.1")
    r = None
    for _ in range(4):
        r = client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 60, "signals": []})
    assert r.json()["daily_cap_reached"] is True and r.json()["daily"]["cap_seconds"] == 120


def test_teen_cannot_use_adult_routes_and_adult_chapter_ids(signed_up_client):
    client = signed_up_client
    assert client.post("/api/adult/final/start").status_code == 402
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A1.1", "seconds": 30, "signals": []})
    assert r.status_code == 402
    assert credit_time(client, "1.1", 60) > 0   # teen chapters still credit


def test_parent_family_view_ignores_own_adult_enrollment(client, monkeypatch):
    """A parent account (18+) may also take the adult course; the PTDE views
    must not show it and the parent must not gain the 'parent' track."""
    adult_env(monkeypatch)
    signup_adult(client, email="p@example.com", dob="1998-02-02", role="parent")
    enroll(client, student_dob="1998-02-02", student_email="p@example.com")
    me = client.get("/api/family/me").json()
    assert me["enrollments"] == []
    tracks = client.get("/api/me").json()
    with db() as c:
        import backend.billing as billing
        uid = c.execute("SELECT id FROM users WHERE email = 'p@example.com'").fetchone()["id"]
        assert billing.allowed_tracks(c, uid) == {"adult"}
    assert tracks
