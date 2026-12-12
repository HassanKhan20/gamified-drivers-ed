from backend.tests.conftest import credit_time, pass_quiz, complete_chapter


def _key(chapter="1.1"):
    from backend.compliance.quiz import answer_keys
    k, spec = next(iter(answer_keys()[chapter].items()))
    return k, spec


def test_answer_is_graded_and_recorded(signed_up_client):
    k, spec = _key()
    wrong = (spec["correct"] + 1) % spec["options"]
    r = signed_up_client.post("/api/quiz/answer", json={"key": k, "choice": wrong})
    assert r.status_code == 200
    assert r.json()["correct"] is False
    assert r.json()["correct_index"] == spec["correct"]
    export = signed_up_client.get("/api/me/export").json()
    assert any(e["event_type"] == "quiz_answer" for e in export["audit_events"])


def test_completion_requires_server_recorded_pass(signed_up_client):
    credit_time(signed_up_client, "1.1", 1800)
    r = signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 409
    assert r.json()["detail"]["error"] == "quiz_not_passed"
    assert pass_quiz(signed_up_client, "1.1")["passed"] is True
    assert signed_up_client.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 200


def test_latest_answer_counts_on_retake(signed_up_client):
    k, spec = _key()
    wrong = (spec["correct"] + 1) % spec["options"]
    signed_up_client.post("/api/quiz/answer", json={"key": k, "choice": wrong})
    r = signed_up_client.post("/api/quiz/answer", json={"key": k, "choice": spec["correct"]})
    assert r.json()["chapter"]["correct"] == 1


def test_locked_chapter_questions_rejected(signed_up_client):
    k, spec = _key("2.1")
    r = signed_up_client.post("/api/quiz/answer", json={"key": k, "choice": spec["correct"]})
    assert r.status_code == 409


def test_unknown_question_and_bad_choice(signed_up_client):
    assert signed_up_client.post("/api/quiz/answer", json={"key": "1.1:99", "choice": 0}).status_code == 422
    k, spec = _key()
    assert signed_up_client.post("/api/quiz/answer", json={"key": k, "choice": spec["options"]}).status_code == 422


def test_practice_xp_once_per_activity_per_day(signed_up_client):
    body = {"game_id": "signs", "score": 1500, "accuracy": 1.0, "duration_sec": 60}
    first = signed_up_client.post("/api/games/score", json=body).json()
    second = signed_up_client.post("/api/games/score", json=body).json()
    assert first["xp_awarded"] == 20
    assert second["xp_awarded"] == 0


def test_drive_with_locked_car_rejected(signed_up_client):
    r = signed_up_client.post("/api/drives", json={"scenario": "city", "car_id": "coupe-sport", "duration_sec": 60})
    assert r.status_code == 403


def test_leaderboard_never_shows_email(signed_up_client):
    rows = signed_up_client.get("/api/leaderboard").json()
    assert all("@" not in r["name"] and "teen" != r["name"] for r in rows)
