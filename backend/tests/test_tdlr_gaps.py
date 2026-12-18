"""Application-packet known gaps 15-17 and 20: identity-answer correction,
changed-answer reasons, per-student time accommodation, 3-year + 1-day retention."""
from __future__ import annotations

import json

from fastapi.testclient import TestClient

from backend.tests.conftest import IDENTITY_ANSWERS, complete_module, user_id_of
from backend.tests.records_helpers import login_as, main_mod, make_user


def _admin(client) -> TestClient:
    admin = TestClient(client.app)
    login_as(admin, make_user("admin@example.com", "admin", "Admin"))
    return admin


def _seed_and_challenge(client, lesson_id: str = "1.1") -> dict:
    client.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": k, "answer": v} for k, v in IDENTITY_ANSWERS.items()]})
    nxt = client.get(f"/api/compliance/identity/next?lesson_id={lesson_id}&force=1").json()
    assert nxt and nxt["challenge_id"]
    return nxt


def _audit(event: str) -> list[dict]:
    with main_mod().db() as c:
        return [json.loads(r["payload_json"]) for r in c.execute(
            "SELECT payload_json FROM audit_events WHERE event_type = ? ORDER BY id", (event,))]


def test_admin_corrects_identity_answer_keeping_the_original(engine_student):
    nxt = _seed_and_challenge(engine_student)
    r = engine_student.post("/api/compliance/identity/check", json={
        "challenge_id": nxt["challenge_id"], "answer": "  Bluue ", "response_ms": 4000})
    assert r.json()["correct"] is False
    url = f"/api/admin/identity/challenges/{nxt['challenge_id']}/correction"
    body = {"correct": True, "reason": "Typo: student showed the seeded answer is 'blue'."}
    assert engine_student.post(url, json=body).status_code == 403          # admin only
    admin = _admin(engine_student)
    assert admin.post(url, json={**body, "reason": "typo"}).status_code == 422
    r = admin.post(url, json=body)
    assert r.status_code == 200, r.text
    assert r.json()["original_correct"] == 0 and r.json()["corrected_correct"] is True
    with main_mod().db() as c:
        ch = c.execute("SELECT correct, answer_given FROM identity_challenges WHERE id = ?",
                       (nxt["challenge_id"],)).fetchone()
        corr = c.execute("SELECT * FROM identity_corrections WHERE challenge_id = ?",
                         (nxt["challenge_id"],)).fetchone()
    assert ch["correct"] == 0 and ch["answer_given"] == "bluue"            # original kept
    assert corr["original_answer"] == "bluue" and corr["corrected_correct"] == 1
    assert corr["reason"] == body["reason"] and corr["admin_user_id"] and corr["corrected_at"]
    assert corr["retain_until"] > corr["corrected_at"]
    ev = _audit("identity_answer_corrected")
    assert ev[-1]["reason"] == body["reason"] and ev[-1]["challenge_id"] == nxt["challenge_id"]


def test_changed_test_answer_requires_a_reason(engine_student):
    complete_module(engine_student, 1)
    att = engine_student.post("/api/assessments/start", json={"kind": "module", "module": 1}).json()
    url = f"/api/assessments/attempts/{att['attempt_id']}/answer"
    assert engine_student.post(url, json={"position": 0, "choice": 0}).status_code == 200
    assert engine_student.post(url, json={"position": 0, "choice": 0}).status_code == 200   # same: no change
    r = engine_student.post(url, json={"position": 0, "choice": 1})
    assert r.status_code == 422 and r.json()["detail"]["error"] == "change_reason_required"
    assert engine_student.post(url, json={"position": 0, "choice": 1, "change_reason": "bored"}).status_code == 422
    r = engine_student.post(url, json={"position": 0, "choice": 1, "change_reason": "misread"})
    assert r.status_code == 200, r.text
    with main_mod().db() as c:
        rows = [dict(x) for x in c.execute("SELECT * FROM assessment_answer_changes WHERE attempt_id = ?",
                                           (att["attempt_id"],))]
    assert len(rows) == 1 and rows[0]["reason"] == "misread" and rows[0]["position"] == 0
    assert rows[0]["from_choice"] != rows[0]["to_choice"] and rows[0]["retain_until"] > rows[0]["changed_at"]
    assert _audit("assessment_answer")[-1]["change_reason"] == "misread"


def test_time_accommodation_scales_test_and_identity_windows(engine_student):
    uid = user_id_of(engine_student)
    url = f"/api/admin/accommodations/{uid}"
    body = {"time_multiplier": 1.5, "reason": "Documented processing-speed accommodation."}
    assert engine_student.post(url, json=body).status_code == 403          # admin only
    admin = _admin(engine_student)
    assert admin.post(url, json={**body, "time_multiplier": 2.5}).status_code == 422
    assert admin.post(url, json={**body, "time_multiplier": 0.5}).status_code == 422
    assert admin.post(url, json={**body, "reason": "short"}).status_code == 422
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    assert st["time_limit_seconds"] == 20 * 90
    r = admin.post(url, json=body)
    assert r.status_code == 200 and r.json()["time_multiplier"] == 1.5
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    assert st["seconds_per_question"] == 135 and st["time_limit_seconds"] == 20 * 135
    nxt = _seed_and_challenge(engine_student)
    assert nxt["response_seconds"] == 135
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    answer = {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}[nxt["prompt"]]
    r = engine_student.post("/api/compliance/identity/check", json={
        "challenge_id": nxt["challenge_id"], "answer": answer, "response_ms": 120_000})
    assert r.json()["timed_out"] is False and r.json()["correct"] is True  # 120 s < 135 s
    ev = _audit("accommodation_set")
    assert ev[-1]["time_multiplier"] == 1.5 and ev[-1]["reason"] == body["reason"] and ev[-1]["admin_user_id"]
    assert len(admin.get(url).json()["history"]) == 1


def test_identity_and_media_retention_is_three_years_plus_a_day(engine_student):
    from backend import retention
    from backend.compliance import identity, multimedia
    assert identity.RETENTION_DAYS == multimedia.RETENTION_DAYS == retention.RETENTION_DAYS == 3 * 365 + 1
    nxt = _seed_and_challenge(engine_student)
    with main_mod().db() as c:
        c.execute("UPDATE identity_challenges SET retain_until = '2029-01-01T10:00:00.123456' WHERE id = ?",
                  (nxt["challenge_id"],))
        c.execute("DELETE FROM data_migrations")
        fixed = retention.fix_three_year_retention(c)
        assert fixed["identity_challenges"] >= 1
        assert retention.fix_three_year_retention(c) == {}                   # runs once
        row = c.execute("SELECT retain_until FROM identity_challenges WHERE id = ?",
                        (nxt["challenge_id"],)).fetchone()
    assert row["retain_until"] == "2029-01-02T10:00:00"
