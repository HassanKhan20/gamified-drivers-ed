"""Student file for TDLR (16 TAC §84.81) + self-export."""
from __future__ import annotations

import json

import pytest

from backend.tests.records_helpers import FakeFamily, complete_chapters, login_as, main_mod, make_user


@pytest.fixture
def setup(client, monkeypatch):
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", "C1234")
    from backend import certificates as certs
    fam = FakeFamily().install(monkeypatch, certs)
    admin = make_user("admin@example.com", "admin")
    parent = make_user("ana@example.com", "parent")
    teen = make_user("teen@example.com", "teen", "Cool Kid")
    fam.enroll(teen, parent)
    from backend.compliance.audit import log_event
    complete_chapters(teen, ["1.1", "1.2"], 30, completed_at="2026-11-02T15:00:00")
    with main_mod().db() as c:
        log_event(c, teen, "time_tick", "1.1", {"seconds_credited": 120})
        log_event(c, teen, "time_tick", "1.2", {"seconds_credited": 60})
        log_event(c, teen, "time_tick", "1.2", {"seconds_credited": 0})
        c.execute("INSERT INTO quiz_responses (user_id, chapter_id, question_key, choice, correct, answered_at, "
                  "retain_until) VALUES (?, '1.1', '1.1:q1', 2, 1, '2026-11-02T15:00:00', '2029-11-03')", (teen,))
        q = c.execute("INSERT INTO identity_questions (user_id, prompt_id, prompt, answer_norm) "
                      "VALUES (?, 'pet', 'First pet?', 'rex')", (teen,)).lastrowid
        c.execute("INSERT INTO identity_challenges (user_id, question_id, lesson_id, correct, answered_at) "
                  "VALUES (?, ?, '1.1', 0, '2026-11-02T15:01:00')", (teen, q))
        c.execute("INSERT INTO lockouts (user_id, reason, closed_at, closed_by, notes) "
                  "VALUES (?, 'identity_threshold', '2026-11-03', 'admin@example.com', 'verified by phone')", (teen,))
    return {"client": client, "admin": admin, "parent": parent, "teen": teen, "fam": fam}


def test_student_file_sections(setup):
    from backend.records import student_file
    with main_mod().db() as c:
        f = student_file(c, setup["teen"])
    for key in ("provider", "student", "enrollment", "contract", "instructor", "payments", "refunds",
                "classroom", "daily_attendance", "knowledge_checks", "assessments", "identity_validation",
                "lockouts", "driving_log", "course_completions", "certificates", "audit_events"):
        assert key in f, key
    assert "password_hash" not in f["student"]["account"]
    assert f["provider"]["tdlr_license_number"] == "C1234"
    ch = {x["chapter_id"]: x for x in f["classroom"]["chapters"]}
    assert ch["1.1"]["credited_minutes"] == 30 and ch["1.1"]["completed_at"]
    from backend.tests.records_helpers import chapters
    assert len(f["classroom"]["chapters"]) == len(chapters())
    assert f["knowledge_checks"][0]["question_key"] == "1.1:q1"
    assert f["identity_validation"]["questions"][0]["answer_norm"] == "rex"     # staff view keeps answers
    assert f["identity_validation"]["challenges"][0]["prompt"] == "First pet?"
    assert f["lockouts"][0]["notes"] == "verified by phone"
    ev = [e["event_type"] for e in f["audit_events"]["student"]]
    assert ev.count("time_tick") == 3


def test_daily_attendance(setup):
    from backend.records import daily_attendance
    with main_mod().db() as c:
        days = daily_attendance(c, setup["teen"])
    tick_days = [d for d in days if d["chapters"]]
    assert tick_days and set(tick_days[-1]["chapters"]) == {"1.1", "1.2"}
    assert sum(d["credited_seconds"] for d in tick_days) == 180          # the 0-second tick is ignored
    done = [d for d in days if d["chapters_completed"]]
    assert done[0]["date"] == "2026-11-02" and done[0]["chapters_completed"] == ["1.1", "1.2"]


def test_admin_endpoints(setup):
    cl = setup["client"]
    login_as(cl, setup["teen"])
    assert cl.get("/api/admin/students").status_code in (401, 403)
    assert cl.get(f"/api/admin/students/{setup['teen']}/file").status_code in (401, 403)
    login_as(cl, setup["admin"])
    found = cl.get("/api/admin/students", params={"q": "teen@"}).json()
    assert [s["id"] for s in found] == [setup["teen"]]
    r = cl.get(f"/api/admin/students/{setup['teen']}/file", params={"download": 1})
    assert r.status_code == 200 and "attachment" in r.headers["content-disposition"]
    assert r.json()["student"]["account"]["email"] == "teen@example.com"
    h = cl.get(f"/api/admin/students/{setup['teen']}/file.html")
    assert h.status_code == 200 and "Student file" in h.text and "Daily attendance" in h.text
    assert cl.get("/api/admin/students/99999/file").status_code == 404
    with main_mod().db() as c:
        rows = c.execute("SELECT user_id, payload_json FROM audit_events WHERE event_type = 'student_file_viewed'").fetchall()
    assert len(rows) == 2 and all(r[0] == setup["admin"] for r in rows)
    assert json.loads(rows[0][1])["teen_user_id"] == setup["teen"]


def test_self_export_includes_quiz_identity_lockouts(setup):
    cl = setup["client"]
    login_as(cl, setup["teen"])
    r = cl.get("/api/me/export")
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["quiz_responses"][0]["question_key"] == "1.1:q1"
    assert d["identity_validation"]["challenges"][0]["correct"] == 0
    assert "answer_norm" not in d["identity_validation"]["questions"][0]          # never exported to the browser
    assert d["lockouts"][0]["reason"] == "identity_threshold"
    assert "daily_attendance" in d and "certificates" in d


def test_assessments_full_for_staff_scores_only_for_student(setup, monkeypatch):
    from backend.compliance import assessments
    hist = [{"attempt_id": 1, "kind": "module", "module_num": 1, "attempt_no": 1, "started_at": "2026-11-02T10:00:00",
             "submitted_at": "2026-11-02T10:20:00", "submit_reason": "submitted", "score_pct": 85.0, "passed": True,
             "questions": [{"id": "M01-001", "choice": 2, "correct": True}]}]
    monkeypatch.setattr(assessments, "assessment_history", lambda c, uid: hist)
    from backend.records import student_file
    with main_mod().db() as c:
        f = student_file(c, setup["teen"])
    assert f["assessments"][0]["questions"][0]["id"] == "M01-001"
    cl = setup["client"]
    login_as(cl, setup["teen"])
    d = cl.get("/api/me/export").json()
    a = d["assessments"][0]
    assert a["score_pct"] == 85.0 and a["passed"] is True and a["submitted_at"]
    assert "questions" not in a and "M01-001" not in json.dumps(d)
