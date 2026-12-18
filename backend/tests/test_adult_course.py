"""Adult course: timer + identity cadence, chapters, participation, two-bank final, 3 strikes."""
from __future__ import annotations

from backend.tests.adult_helpers import (adult_student, answers, complete_chapter, credit, db, finish_units,
                                          pass_participation)


def test_timer_credits_adult_chapters_without_daily_cap(client, monkeypatch):
    adult_student(client, monkeypatch)
    from backend.compliance import config
    monkeypatch.setattr(config, "DAILY_MAX_INSTRUCTION_MINUTES", 1)   # teen cap must not apply
    assert credit(client, "A1.1", 240) >= 240
    st = client.get("/api/compliance/timer/status?lesson_id=A1.1").json()
    assert st["required_seconds"] == 120 and st["met"] and st["daily"]["cap_seconds"] is None
    # Unknown adult id and locked chapter are refused.
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A9.9", "seconds": 30, "signals": []})
    assert r.status_code == 422
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A2.1", "seconds": 30, "signals": []})
    assert r.status_code == 409 and r.json()["detail"]["reason"] == "previous_chapter"


def test_identity_cadence_first_tick_issues_challenge(client, monkeypatch):
    adult_student(client, monkeypatch)
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A1.1", "seconds": 30, "signals": []})
    assert r.json()["identity_pending"] is True
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A1.1", "seconds": 30, "signals": []})
    assert r.json()["credited_seconds"] == 0      # nothing accrues until answered
    from backend.compliance.identity import adult_challenges_required
    from backend.tests.adult_helpers import answer_pending_identity
    assert answer_pending_identity(client, "A1.1")
    with db() as c:
        uid = c.execute("SELECT id FROM users WHERE email = 'adult@example.com'").fetchone()["id"]
        c.execute("INSERT INTO chapter_seconds (user_id, chapter_id, seconds) VALUES (?, 'A1.2', 2400)", (uid,))
        assert adult_challenges_required(c, uid) == 1 + (2400 + 30) // 1200


def test_adult_identity_lockout_uses_adult_warmup(client, monkeypatch):
    adult_student(client, monkeypatch)
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    from backend.tests.conftest import IDENTITY_ANSWERS
    with db() as c:
        uid = c.execute("SELECT id FROM users WHERE email = 'adult@example.com'").fetchone()["id"]
    # Two wrong of the first four → lockout (warm-up 4, > 30 %); teen warm-up is 10.
    results = []
    for i in range(4):
        with db() as c:
            c.execute("INSERT OR REPLACE INTO chapter_seconds (user_id, chapter_id, seconds) VALUES (?, 'A1.1', ?)",
                      (uid, 1200 * i))
        nxt = client.get("/api/compliance/identity/next?lesson_id=A1.1").json()
        assert nxt, i
        right = {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}[nxt["prompt"]]
        r = client.post("/api/compliance/identity/check", json={
            "challenge_id": nxt["challenge_id"], "answer": "nope" if i < 2 else right, "response_ms": 1000})
        assert r.json()["correct"] is (i >= 2)
        results.append(r.json()["lockout_opened"])
    assert results[-1] is True and not any(results[:3])


def test_chapter_completion_gates(client, monkeypatch):
    adult_student(client, monkeypatch)
    r = client.post("/api/adult/chapters/A1.1/complete")
    assert r.status_code == 409   # identity check due / minutes under floor
    credit(client, "A1.1", 120)
    r = client.post("/api/adult/chapters/A1.1/complete")
    assert r.status_code == 409 and r.json()["detail"]["error"] == "quiz_not_passed"
    q = client.post("/api/adult/quiz/answer", json={"key": "A1.1:0", "choice": 1}).json()
    assert q["correct"] is True
    client.post("/api/adult/quiz/answer", json={"key": "A1.1:1", "choice": 0})
    r = client.post("/api/adult/chapters/A1.1/complete")
    assert r.status_code == 200, r.text
    with db() as c:
        ev = [x["event_type"] for x in c.execute("SELECT event_type FROM audit_events").fetchall()]
    assert "adult_chapter_completed" in ev


def test_participation_never_reveals_answers_and_retry_differs(client, monkeypatch):
    adult_student(client, monkeypatch)
    for cid in ("A1.1", "A1.2"):
        complete_chapter(client, cid)
    assert client.post("/api/adult/units/A2/participation/start").json()["detail"]["error"] == \
        "unit_chapters_incomplete"
    complete_chapter(client, "A2.1")
    # A3 is locked until A2's participation is passed.
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A3.1", "seconds": 30, "signals": []})
    assert r.status_code == 409 and r.json()["detail"]["reason"] == "unit_participation"
    a = client.post("/api/adult/units/A2/participation/start").json()
    assert len(a["questions"]) == 2
    blob = str(a)
    assert "correct" not in blob and "explanation" not in blob
    # Resuming returns the same open attempt.
    assert client.post("/api/adult/units/A2/participation/start").json()["attempt_id"] == a["attempt_id"]
    first_ids = {q["id"] for q in a["questions"]}
    r = client.post("/api/adult/units/A2/participation/submit",
                    json={"answers": answers(a, wrong={a["questions"][0]["id"]})})
    assert r.json() == {"passed": False}
    b = client.post("/api/adult/units/A2/participation/start").json()
    assert not ({q["id"] for q in b["questions"]} & first_ids)
    r = client.post("/api/adult/units/A2/participation/submit", json={"answers": answers(b)})
    assert r.json() == {"passed": True}
    with db() as c:
        items = c.execute("SELECT choice, correct, shown_json FROM adult_attempt_items").fetchall()
    assert len(items) == 4 and all(i["choice"] is not None for i in items)


def _final_ready(client, monkeypatch):
    adult_student(client, monkeypatch)
    finish_units(client)


def test_final_eligibility_and_per_bank_scoring(client, monkeypatch):
    adult_student(client, monkeypatch)
    r = client.post("/api/adult/final/start")
    assert r.status_code == 409 and r.json()["detail"]["error"] == "not_eligible"
    finish_units(client)
    st = client.get("/api/adult/status").json()
    assert all(u["completed"] for u in st["units"]) and st["final"]["eligible"]
    a = client.post("/api/adult/final/start").json()
    secs = [q["section"] for q in a["questions"]]
    assert secs.count("signs") == 15 and secs.count("laws") == 15
    assert "correct" not in str(a)
    # Content is closed while the final is open.
    r = client.post("/api/compliance/timer/tick", json={"lesson_id": "A1.1", "seconds": 30, "signals": []})
    assert r.status_code == 409 and r.json()["detail"]["reason"] == "assessment_in_progress"
    # Signs 15/15, laws 10/15 (67 %) → failed although 25/30 = 83 % overall.
    res = client.post("/api/adult/final/submit", json={"answers": answers(a, n_wrong={"laws": 5})}).json()
    assert res["passed"] is False and res["signs_pct"] == 100 and res["laws_pct"] == 67
    assert set(res) >= {"signs_pct", "laws_pct", "passed"} and "questions" not in res
    # Retake: unseen questions only (45-question fixture banks).
    b = client.post("/api/adult/final/start").json()
    assert not ({q["id"] for q in a["questions"]} & {q["id"] for q in b["questions"]})
    # Signs 11/15 (73 %) and laws 11/15 → pass.
    res = client.post("/api/adult/final/submit", json={"answers": answers(b, n_wrong={"signs": 4, "laws": 4})})
    assert res.json() == {"signs_pct": 73, "laws_pct": 73, "passed": True, "expired": False,
                          "attempts_remaining": 2, "course_failed": False}
    st = client.get("/api/adult/status").json()
    assert st["final"]["passed"] and st["enrollment"]["status"] == "completed" and not st["failed"]
    assert client.post("/api/adult/final/start").json()["detail"]["error"] == "already_passed"


def test_three_failed_finals_fail_the_course(client, monkeypatch):
    _final_ready(client, monkeypatch)
    seen: set[str] = set()
    for i in range(3):
        a = client.post("/api/adult/final/start").json()
        ids = {q["id"] for q in a["questions"]}
        assert not (ids & seen)
        seen |= ids
        res = client.post("/api/adult/final/submit", json={"answers": answers(a, n_wrong={"signs": 15})}).json()
        assert res["passed"] is False
    assert res["course_failed"] is True and res["attempts_remaining"] == 0
    st = client.get("/api/adult/status").json()
    assert st["failed"] is True
    r = client.post("/api/adult/final/start")
    assert r.status_code in (402, 409)   # enrolment failed → track closed
    with db() as c:
        assert c.execute("SELECT status FROM enrollments WHERE sku = 'adult'").fetchone()["status"] == "failed"
        ev = {x["event_type"] for x in c.execute("SELECT event_type FROM audit_events").fetchall()}
    assert "adult_course_failed" in ev


def test_status_shape(client, monkeypatch):
    adult_student(client, monkeypatch)
    st = client.get("/api/adult/status").json()
    assert [u["id"] for u in st["units"]] == ["A1", "A2", "A3"]
    assert st["units"][0]["participation"]["required"] == 0
    assert st["units"][1]["participation"] == {"required": 2, "passed": False, "available": False}
    assert st["minutes"]["required"] == 8 and st["final"]["attempts"] == 0 and st["certificate"] is None
