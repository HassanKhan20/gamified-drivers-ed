from backend.tests.conftest import credit_time, pass_quiz


def test_completion_fails_when_under_minute_floor(signed_up_client):
    # Chapter 1.1 floor = 30 min = 1800 sec. Credit only 60 sec.
    have = credit_time(signed_up_client, "1.1", 60)
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 409, r.text
    detail = r.json()["detail"]
    assert detail["error"] == "minutes_under_floor"
    assert detail["required_seconds"] == 1800
    assert detail["have_seconds"] == have


def test_completion_succeeds_when_floor_met(signed_up_client):
    credit_time(signed_up_client, "1.1", 1800)
    pass_quiz(signed_up_client, "1.1")
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 200, r.text


def test_unknown_lesson_id_is_rejected(signed_up_client):
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "999.999"})
    assert r.status_code == 422


def test_client_minutes_and_xp_are_ignored(signed_up_client):
    credit_time(signed_up_client, "1.1", 1800)
    pass_quiz(signed_up_client, "1.1")
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1", "minutes": 120, "xp": 200})
    body = r.json()
    assert body["xp"] == 50
    assert body["chapterMinutes"]["1.1"] == 30
    # Repeat completion awards nothing extra.
    again = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1", "xp": 200}).json()
    assert again["xp"] == 50


def test_chapters_must_be_completed_in_order(signed_up_client):
    r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.2", "seconds": 30})
    assert r.status_code == 409
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "12.3"})
    assert r.status_code == 409
    assert r.json()["detail"]["error"] == "chapter_locked"
    credit_time(signed_up_client, "1.1", 1800)
    pass_quiz(signed_up_client, "1.1")
    assert signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 200
    r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.2", "seconds": 30})
    assert r.status_code == 200
