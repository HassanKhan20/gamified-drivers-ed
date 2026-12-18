"""Adult-learner account role: signs up only while the adult course is open,
only at 18+, and the account reaches the adult course (not the teen track)."""
from __future__ import annotations

from backend.tests.adult_helpers import ADULT_DOB, adult_env, enroll
from backend.tests.conftest import mark_email_verified


def _signup(client, *, dob=ADULT_DOB, email="learner@example.com"):
    return client.post("/api/signup", json={"email": email, "password": "correcthorse1", "name": "Ana",
                                            "role": "adult", "language": "en", "date_of_birth": dob})


def test_adult_role_refused_while_course_closed(client, monkeypatch):
    adult_env(monkeypatch, enabled=False)
    r = _signup(client)
    assert r.status_code == 409 and "not open" in r.text


def test_adult_role_needs_18(client, monkeypatch):
    adult_env(monkeypatch)
    r = _signup(client, dob="2010-01-01")
    assert r.status_code == 422 and "18 or older" in r.text


def test_adult_account_enrolls_and_gets_adult_track_only(client, monkeypatch):
    adult_env(monkeypatch)
    r = _signup(client)
    assert r.status_code == 200, r.text
    mark_email_verified("learner@example.com")
    me = client.get("/api/me").json()
    assert me["user"]["role"] == "adult" and "teen" not in (me.get("allowedTracks") or [])
    enroll(client)
    tracks = client.get("/api/me").json()["allowedTracks"]
    assert "adult" in tracks and "teen" not in tracks and "parent" not in tracks
    # Teen-only and parent-only surfaces stay closed to the adult learner.
    assert client.post("/api/family/enrollments", json={}).status_code in (403, 404, 405, 422)


def test_admin_role_still_not_self_assignable(client):
    r = client.post("/api/signup", json={"email": "x@example.com", "password": "correcthorse1", "name": "X",
                                         "role": "admin", "language": "en", "date_of_birth": ADULT_DOB})
    assert r.status_code == 422
