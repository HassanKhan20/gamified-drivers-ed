"""ENGINE: graded module assessments + final exam (16 TAC §84.501(d) safe harbor).

Runs against the fixture banks in backend/tests/fixtures/assessment_bank
(APEX_ASSESSMENT_BANK_DIR, set in conftest). The real banks are validated by
test_real_banks_are_valid_when_present.
"""
from __future__ import annotations

import json
import sys
import types
from datetime import timedelta
from pathlib import Path

import pytest

from backend.tests.conftest import (
    answer_attempt, complete_module, pass_final, pass_module_assessment, pass_quiz,
    take_assessment, user_id_of,
)

FORBIDDEN_KEYS = {"correct", "correct_index", "explanation_en", "explanation_es",
                  "explanation", "source", "is_correct"}


def _db():
    return sys.modules["backend.main"].db()


def _keys(obj, out=None):
    out = set() if out is None else out
    if isinstance(obj, dict):
        for k, v in obj.items():
            out.add(k)
            _keys(v, out)
    elif isinstance(obj, list):
        for v in obj:
            _keys(v, out)
    return out


def _no_leak(body) -> None:
    leaked = _keys(body) & FORBIDDEN_KEYS
    assert not leaked, f"response leaks {leaked}: {body}"
    assert "questions" not in body or body.get("status") == "open"


def _start(client, kind="module", module=1):
    return client.post("/api/assessments/start", json={"kind": kind, "module": module})


def _ids(attempt_id: int) -> list[str]:
    with _db() as c:
        return [r["question_id"] for r in c.execute(
            "SELECT question_id FROM assessment_items WHERE attempt_id = ? ORDER BY position", (attempt_id,))]


def _review(client, module: int) -> None:
    """Re-pass every knowledge check in the module (no extra seat time)."""
    from backend.compliance.assessments import module_chapters
    for cid in module_chapters(module):
        pass_quiz(client, cid)


def _fail(client, module=1, n_correct=0) -> dict:
    res = take_assessment(client, "module", module, n_correct=n_correct)
    assert res["passed"] is False
    return res


def _tick(client, lesson_id):
    return client.post("/api/compliance/timer/tick", json={"lesson_id": lesson_id, "seconds": 30})


# --------------------------------------------------------------------------- bank

def test_bank_dir_is_configurable_and_fixture_banks_load(client):
    from backend.compliance import assessments as a
    assert Path(a.bank_dir()).name == "assessment_bank"
    assert "fixtures" in str(a.bank_dir())
    assert len(a.load_bank(1)["questions"]) == 60
    assert all(a.validate_bank(a.load_bank(m), m) == [] for m in range(1, 13))


def test_real_banks_are_valid_when_present():
    from backend.compliance import assessments as a
    present = [m for m in range(1, 13) if (a.DEFAULT_BANK_DIR / f"m{m:02d}.json").exists()]
    if not present:
        pytest.skip("assessment_bank/ not written yet (BANK-A / BANK-B)")
    problems = {}
    for m in present:
        data = json.loads((a.DEFAULT_BANK_DIR / f"m{m:02d}.json").read_text(encoding="utf-8"))
        p = a.validate_bank(data, m)
        if p:
            problems[m] = p[:5]
    assert not problems, problems


# --------------------------------------------------------------------------- gating

def test_module_test_needs_module_chapters_complete(engine_student):
    st = engine_student.get("/api/assessments/status").json()
    m1 = st["modules"][0]
    assert m1["question_count"] == 20 and st["modules"][1]["question_count"] == 10
    assert st["final"]["question_count"] == 30
    assert m1["can_start"] is False and m1["blocked_reason"] == "chapters_incomplete"
    assert m1["attempts_remaining"] == 3 and m1["max_failed_attempts"] == 3
    r = _start(engine_student)
    assert r.status_code == 409 and r.json()["detail"]["error"] == "chapters_incomplete"


def test_next_module_locked_until_module_test_passed(engine_student):
    complete_module(engine_student, 1)
    r = _tick(engine_student, "2.1")
    assert r.status_code == 409
    assert r.json()["detail"] == {"error": "chapter_locked", "reason": "module_assessment", "module": 1}
    st = engine_student.get("/api/compliance/timer/status?lesson_id=2.1").json()
    assert st["unlocked"] is False and st["locked_reason"] == "module_assessment"
    res = pass_module_assessment(engine_student, 1)
    assert res["next_step"] == {"action": "next_module", "module": 2, "chapter": "2.1"}
    assert _tick(engine_student, "2.1").status_code == 200


def test_final_opens_only_after_all_modules_and_chapters(engine_student):
    st = engine_student.get("/api/assessments/status").json()["final"]
    assert st["can_start"] is False and st["blocked_reason"] == "modules_not_passed"
    assert _start(engine_student, "final", None).status_code == 409
    res = pass_final(engine_student)
    assert res["question_count"] == 30 and res["next_step"] == {"action": "course_complete"}
    from backend.compliance.assessments import final_exam_status, assessment_history
    with _db() as c:
        uid = user_id_of(engine_student)
        fs = final_exam_status(c, uid)
        hist = assessment_history(c, uid)
    assert fs["passed"] is True and fs["attempts"] == 1 and fs["best_pct"] == 100.0
    assert len(hist) == 13 and all(len(h["questions"]) == h_n for h, h_n in
                                   zip(hist, [20] + [10] * 11 + [30]))
    # Final draws across all modules.
    with _db() as c:
        mods = {r["bank_module"] for r in c.execute(
            "SELECT bank_module FROM assessment_items WHERE attempt_id = ?", (hist[-1]["attempt_id"],))}
    assert mods == set(range(1, 13))


# --------------------------------------------------------------------------- serving

def test_correct_answers_never_leak(engine_student):
    complete_module(engine_student, 1)
    r = _start(engine_student)
    assert r.status_code == 200
    att = r.json()
    _no_leak(att)
    assert len(att["questions"]) == 20
    q0 = att["questions"][0]
    assert set(q0) == {"position", "en", "es", "answer"} and q0["es"]["q"].startswith("¿")
    # Options are a per-attempt shuffle of the bank's options, in both languages.
    from backend.compliance.assessments import load_bank
    bank = {q["id"]: q for q in load_bank(1)["questions"]}
    ids = _ids(att["attempt_id"])
    for q, qid in zip(att["questions"], ids):
        assert sorted(q["en"]["options"]) == sorted(bank[qid]["en"]["options"])
        assert sorted(q["es"]["options"]) == sorted(bank[qid]["es"]["options"])
    a = engine_student.post(f"/api/assessments/attempts/{att['attempt_id']}/answer",
                            json={"position": 0, "choice": 1})
    _no_leak(a.json())
    _no_leak(engine_student.get(f"/api/assessments/attempts/{att['attempt_id']}").json())
    _no_leak(engine_student.get("/api/assessments/status").json())
    answer_attempt(engine_student, att, n_correct=15)
    res = engine_student.post(f"/api/assessments/attempts/{att['attempt_id']}/submit").json()
    _no_leak(res)
    assert set(res) >= {"score_pct", "passed", "next_step", "attempts_remaining"}
    _no_leak(engine_student.get(f"/api/assessments/attempts/{att['attempt_id']}").json())
    for h in engine_student.get("/api/assessments/history").json():
        _no_leak(h)
    # Audit rows are exported to the student: no correctness on assessment events.
    export = engine_student.get("/api/me/export").json()
    for e in export.get("audit_events", []):
        if str(e.get("event_type", "")).startswith("assessment_"):
            payload = e.get("payload_json") or e.get("payload") or {}
            payload = json.loads(payload) if isinstance(payload, str) else payload
            assert "correct" not in payload and "correct_index" not in payload, e


def test_retake_gets_unseen_questions_within_pool(engine_student):
    """Module 1: pool 60, 20 per attempt -> 3 attempts never repeat a question."""
    complete_module(engine_student, 1)
    seen: list[str] = []
    for i in range(3):
        r = _start(engine_student)
        assert r.status_code == 200, r.text
        att = r.json()
        ids = _ids(att["attempt_id"])
        assert len(set(ids)) == 20 and not set(ids) & set(seen)
        seen += ids
        if i < 2:
            answer_attempt(engine_student, att, n_correct=0)
            engine_student.post(f"/api/assessments/attempts/{att['attempt_id']}/submit")
            _review(engine_student, 1)
    assert len(set(seen)) == 60


def test_small_pool_falls_back_to_least_recently_seen(engine_student, tmp_path, monkeypatch):
    from backend.tests.conftest import FIXTURE_BANK_DIR
    data = json.loads((FIXTURE_BANK_DIR / "m01.json").read_text(encoding="utf-8"))
    data["questions"] = data["questions"][:25]
    small = tmp_path / "bank"
    small.mkdir()
    (small / "m01.json").write_text(json.dumps(data), encoding="utf-8")
    monkeypatch.setenv("APEX_ASSESSMENT_BANK_DIR", str(small))
    complete_module(engine_student, 1)
    a1 = _start(engine_student).json()
    ids1 = set(_ids(a1["attempt_id"]))
    answer_attempt(engine_student, a1, n_correct=0)
    engine_student.post(f"/api/assessments/attempts/{a1['attempt_id']}/submit")
    _review(engine_student, 1)
    a2 = _start(engine_student).json()
    ids2 = set(_ids(a2["attempt_id"]))
    pool = {q["id"] for q in data["questions"]}
    assert (pool - ids1) <= ids2            # all 5 unseen questions are used first
    answer_attempt(engine_student, a2, n_correct=0)
    engine_student.post(f"/api/assessments/attempts/{a2['attempt_id']}/submit")
    _review(engine_student, 1)
    a3 = _start(engine_student).json()
    ids3 = set(_ids(a3["attempt_id"]))
    assert (ids1 - ids2) <= ids3            # least-recently-seen (only in attempt 1) come back first


def test_resume_returns_same_attempt_and_one_test_at_a_time(engine_student):
    complete_module(engine_student, 1)
    a = _start(engine_student).json()
    b = _start(engine_student).json()
    assert a["attempt_id"] == b["attempt_id"] and a["questions"] == b["questions"]
    with _db() as c:
        n = c.execute("SELECT COUNT(*) n FROM assessment_attempts").fetchone()["n"]
    assert n == 1


# --------------------------------------------------------------------------- grading

def test_seventy_percent_boundary(engine_student):
    complete_module(engine_student, 1)
    res = _fail(engine_student, 1, n_correct=13)          # 13/20 = 65 %
    assert res["score_pct"] == 65.0 and res["attempts_remaining"] == 2
    assert res["next_step"]["action"] == "review"
    _review(engine_student, 1)
    res = take_assessment(engine_student, "module", 1, n_correct=14)   # 14/20 = 70 %
    assert res["passed"] is True and res["score_pct"] == 70.0
    assert res["attempts_remaining"] == 0
    # Once passed, the test can't be retaken.
    r = _start(engine_student)
    assert r.status_code == 409 and r.json()["detail"]["error"] == "already_passed"


def test_every_question_choice_and_correctness_is_stored(engine_student):
    complete_module(engine_student, 1)
    res = _fail(engine_student, 1, n_correct=5)
    with _db() as c:
        rows = c.execute("SELECT * FROM assessment_items WHERE attempt_id = ?", (res["attempt_id"],)).fetchall()
        att = c.execute("SELECT * FROM assessment_attempts WHERE id = ?", (res["attempt_id"],)).fetchone()
        events = [r["event_type"] for r in c.execute("SELECT event_type FROM audit_events")]
    assert len(rows) == 20 and sum(r["correct"] for r in rows) == 5
    assert all(r["choice"] is not None and r["retain_until"] for r in rows)
    assert att["retain_until"] > att["started_at"] and att["submit_reason"] == "submitted"
    assert {"assessment_started", "assessment_answer", "assessment_submitted",
            "assessment_review_required"} <= set(events)


def test_review_required_before_retest(engine_student):
    complete_module(engine_student, 1)
    _fail(engine_student, 1)
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    # Checkpoint chapters have no knowledge check: nothing to re-pass there.
    # Derived from the answer keys so adding Module 1 chapters doesn't break this test.
    from backend.compliance.assessments import module_chapters
    keys = json.loads((Path(__file__).resolve().parents[1] / "compliance" / "answer_keys.json")
                      .read_text(encoding="utf-8"))
    graded = [cid for cid in module_chapters(1)
              if any(k.split(":", 1)[1].isdigit() for k in keys.get(cid, {}))]
    assert graded[:4] == ["1.1", "1.2", "1.3", "1.4"]
    assert st["blocked_reason"] == "review_required"
    assert st["review_required"] == graded
    r = _start(engine_student)
    assert r.status_code == 409 and r.json()["detail"]["error"] == "review_required"
    # Answers from before the failure don't count; passing 1.1 again clears 1.1 only.
    r = engine_student.post("/api/quiz/answer", json={"key": "1.1:0", "choice": 0})
    assert r.status_code == 200
    out = pass_quiz(engine_student, "1.1")
    assert out["passed"] is True
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    assert st["review_required"] == graded[1:]
    for cid in graded[1:]:
        pass_quiz(engine_student, cid)
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    assert st["can_start"] is True and st["review_required"] == []
    assert st["attempts_remaining"] == 2


def test_third_failure_fails_the_course(engine_student, monkeypatch):
    calls = []
    fake = types.ModuleType("backend.family")
    fake.get_enrollment_for_teen = lambda c, uid: {"id": 77, "status": "active"}
    fake.set_enrollment_status = lambda c, eid, status, reason: calls.append((eid, status, reason))
    monkeypatch.setitem(sys.modules, "backend.family", fake)
    import backend
    monkeypatch.setattr(backend, "family", fake, raising=False)

    complete_module(engine_student, 1)
    _fail(engine_student)
    _review(engine_student, 1)
    _fail(engine_student)
    _review(engine_student, 1)
    res = _fail(engine_student)
    assert res["course_failed"] is True and res["attempts_remaining"] == 0
    assert res["next_step"] == {"action": "course_failed"}
    assert calls and calls[0][:2] == (77, "failed")
    with _db() as c:
        uid = user_id_of(engine_student)
        from backend.compliance.assessments import course_failed
        assert course_failed(c, uid)
        ev = c.execute("SELECT payload_json FROM audit_events WHERE event_type = 'course_failed'").fetchone()
    assert json.loads(ev["payload_json"])["enrollment_id"] == 77
    # A course-failed student can open nothing.
    r = _tick(engine_student, "1.1")
    assert r.status_code == 409 and r.json()["detail"]["reason"] == "course_failed"
    assert engine_student.post("/api/quiz/answer", json={"key": "1.1:0", "choice": 1}).status_code == 409
    assert engine_student.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 409
    r = _start(engine_student)
    assert r.status_code == 409 and r.json()["detail"]["error"] == "course_failed"
    st = engine_student.get("/api/assessments/status").json()
    assert st["course_failed"] is True


def test_final_fail_allows_retake_without_review(engine_student, monkeypatch):
    from backend.compliance import assessments as a
    # Skip the full course: pretend every module test + chapter is done.
    monkeypatch.setattr(a, "module_assessment_passed", lambda c, uid, n: True)
    monkeypatch.setattr(a, "_completed", lambda c, uid: set(a.module_chapters(1)) | {
        cid for m in range(1, 13) for cid in a.module_chapters(m)})
    r1 = take_assessment(engine_student, "final", None, n_correct=20)    # 66.7 %
    assert r1["passed"] is False and r1["next_step"] == {"action": "retake"}
    ids1 = set(_ids(r1["attempt_id"]))
    r2 = take_assessment(engine_student, "final", None, n_correct=21)    # 70 %
    assert r2["passed"] is True
    assert not ids1 & set(_ids(r2["attempt_id"]))


# --------------------------------------------------------------------------- timeouts

def test_abandoned_attempt_expires_and_counts_unanswered_wrong(engine_student, monkeypatch):
    from backend.compliance import assessments as a
    complete_module(engine_student, 1)
    att = _start(engine_student).json()
    assert 0 < att["seconds_remaining"] <= 20 * 90
    answer_attempt(engine_student, {**att, "questions": att["questions"][:12]})   # 12 right, 8 blank
    # Content is closed while the attempt is open (no looking answers up).
    r = _tick(engine_student, "1.1")
    assert r.status_code == 409 and r.json()["detail"]["reason"] == "assessment_in_progress"
    real = a._utcnow
    monkeypatch.setattr(a, "_utcnow", lambda: real() + timedelta(seconds=20 * 90 + 5))
    r = engine_student.post(f"/api/assessments/attempts/{att['attempt_id']}/answer",
                            json={"position": 19, "choice": 0})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "attempt_closed"
    res = engine_student.get(f"/api/assessments/attempts/{att['attempt_id']}").json()
    assert res["status"] == "submitted" and res["submit_reason"] == "expired"
    assert res["score_pct"] == 60.0 and res["passed"] is False
    # Restarting doesn't give a free new attempt: review comes first, and it counted.
    st = engine_student.get("/api/assessments/status").json()["modules"][0]
    assert st["failed_attempts"] == 1 and st["blocked_reason"] == "review_required"
    assert _tick(engine_student, "1.1").status_code == 200


# --------------------------------------------------------------------------- admin

def test_admin_view_and_reset_need_a_reason_and_are_audited(engine_student, monkeypatch):
    from fastapi.testclient import TestClient
    complete_module(engine_student, 1)
    for _ in range(2):
        _fail(engine_student)
        _review(engine_student, 1)
    _fail(engine_student)
    uid = user_id_of(engine_student)

    assert engine_student.get(f"/api/admin/assessments/users/{uid}").status_code == 403
    admin = TestClient(engine_student.app)
    r = admin.post("/api/signup", json={"email": "admin@example.com", "password": "correcthorse1",
                                        "name": "Admin", "role": "parent", "language": "en",
                                        "date_of_birth": "1980-01-01"})
    assert r.status_code == 200, r.text
    with _db() as c:
        c.execute("UPDATE users SET role = 'admin' WHERE email = 'admin@example.com'")

    view = admin.get(f"/api/admin/assessments/users/{uid}").json()
    assert view["course_failed"] is True and len(view["attempts"]) == 3
    assert all("correct" in q for q in view["attempts"][0]["questions"])

    assert admin.post(f"/api/admin/assessments/users/{uid}/reset",
                      json={"kind": "module", "module": 1}).status_code == 422
    assert admin.post(f"/api/admin/assessments/users/{uid}/reset",
                      json={"kind": "module", "module": 1, "reason": "   short   "}).status_code == 422
    r = admin.post(f"/api/admin/assessments/users/{uid}/reset", json={
        "kind": "module", "module": 1, "reason": "Power outage during attempts; approved by director."})
    assert r.status_code == 200, r.text
    assert r.json()["status"]["attempts_remaining"] == 3
    with _db() as c:
        ev = c.execute("SELECT user_id, payload_json FROM audit_events WHERE event_type = 'assessment_reset'"
                       ).fetchone()
        from backend.compliance.assessments import course_failed
        assert not course_failed(c, uid)
    payload = json.loads(ev["payload_json"])
    assert ev["user_id"] == uid and "Power outage" in payload["reason"] and payload["admin_user_id"]
    # History is kept, never deleted.
    assert len(admin.get(f"/api/admin/assessments/users/{uid}").json()["attempts"]) == 3
    _review(engine_student, 1)
    assert _start(engine_student).status_code == 200


# --------------------------------------------------------------------------- knowledge checks

def test_checkpoint_exam_keys_are_no_longer_graded(engine_student):
    from backend.compliance.quiz import knowledge_check_keys, answer_keys
    if not any(":e" in k for k in answer_keys().get("1.5", {})):
        pytest.skip("curriculum no longer has checkpoint exam[] keys")
    assert knowledge_check_keys("1.5") == {}
    r = engine_student.post("/api/quiz/answer", json={"key": "1.5:e0", "choice": 0})
    assert r.status_code == 422
