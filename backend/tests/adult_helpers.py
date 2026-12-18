"""Shared helpers for the adult-course tests (backend/adult.py).

The adult course reads small fixture files (backend/tests/fixtures/adult/):
4 chapters in 3 units (A1 intro, A2 + A3 with participation banks) and 45-question
final banks, so tests don't depend on the content agents' real files.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from backend.tests.conftest import IDENTITY_ANSWERS, mark_email_verified

FIX = Path(__file__).resolve().parent / "fixtures" / "adult"
ADULT_DOB = "2004-06-01"            # 22 on the test date
INSTRUCTOR = "Rosa Delgado"
INSTRUCTOR_LICENSE = "DI12345"


def adult_env(monkeypatch, *, enabled: bool = True) -> None:
    monkeypatch.setenv("GOODLANE_ADULT_DATA_DIR", str(FIX))
    monkeypatch.setenv("GOODLANE_ADULT_BANK_DIR", str(FIX / "bank"))
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", "C9999")
    monkeypatch.setenv("GOODLANE_ADULT_INSTRUCTOR_NAME", INSTRUCTOR)
    monkeypatch.setenv("GOODLANE_ADULT_INSTRUCTOR_LICENSE", INSTRUCTOR_LICENSE)
    if enabled:
        monkeypatch.setenv("GOODLANE_ADULT_ENABLED", "1")
    else:
        monkeypatch.delenv("GOODLANE_ADULT_ENABLED", raising=False)


def db():
    return sys.modules["backend.main"].db()


def adult_payload(**over) -> dict:
    p = {"student_legal_first": "Luis", "student_legal_middle": "Alberto", "student_legal_last": "Ramos",
         "student_suffix": None, "student_dob": ADULT_DOB, "student_sex": "M",
         "student_address_line1": "200 Main St", "student_address_line2": None, "student_city": "Houston",
         "student_state": "TX", "student_zip": "77002", "student_phone": "7135550100",
         "student_email": "adult@example.com", "language": "en"}
    p.update(over)
    return p


def signup_adult(client, *, email="adult@example.com", dob=ADULT_DOB, role="teen"):
    r = client.post("/api/signup", json={"email": email, "password": "correcthorse1", "name": "Luis",
                                         "role": role, "language": "en", "date_of_birth": dob})
    assert r.status_code == 200, r.text
    mark_email_verified(email)
    return r


def enroll(client, *, pay=True, **over) -> int:
    r = client.post("/api/adult/enroll", json=adult_payload(**over))
    assert r.status_code == 200, r.text
    body = r.json()
    s = client.post("/api/adult/sign", json={"typed_name": "Luis Ramos", "consent": True,
                                             "contract_sha256": body["contract"]["sha256"], "language": "en"})
    assert s.status_code == 200, s.text
    if pay:
        c = client.post("/api/checkout", json={"sku": "adult", "enrollment_id": body["id"]})
        assert c.status_code == 200, c.text
    return body["id"]


def adult_student(client, monkeypatch, **over):
    """Signed-up, enrolled, paid adult with identity questions set up."""
    adult_env(monkeypatch)
    import backend.adult as adult
    monkeypatch.setattr(adult, "REQUIRED_MINUTES", 8)   # fixture course: 4 chapters x 2 min
    signup_adult(client, **over)
    eid = enroll(client)
    r = client.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": k, "answer": v} for k, v in IDENTITY_ANSWERS.items()]})
    assert r.status_code == 200, r.text
    client.enrollment_id = eid
    return client


def answer_pending_identity(client, lesson_id: str, correct: bool = True) -> bool:
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    nxt = client.get(f"/api/compliance/identity/next?lesson_id={lesson_id}").json()
    if not nxt:
        return False
    by_text = {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}
    r = client.post("/api/compliance/identity/check", json={
        "challenge_id": nxt["challenge_id"], "answer": by_text[nxt["prompt"]] if correct else "wrong",
        "response_ms": 3000})
    assert r.status_code == 200, r.text
    return True


def credit(client, lesson_id: str, seconds: int) -> int:
    total = 0
    for _ in range(seconds // 30 + 50):
        if total >= seconds:
            break
        r = client.post("/api/compliance/timer/tick", json={
            "lesson_id": lesson_id, "seconds": min(120, seconds - total), "signals": []})
        assert r.status_code == 200, r.text
        b = r.json()
        total = b["total_seconds"]
        if b.get("identity_pending"):
            answer_pending_identity(client, lesson_id)
        if b.get("break_required"):
            client.clock.t += b.get("break_remaining_seconds", 300) + 1
    return total


def pass_knowledge_check(client, chapter_id: str) -> None:
    keys = json.loads((FIX / "adult_answer_keys.json").read_text(encoding="utf-8"))[chapter_id]
    for key, spec in keys.items():
        r = client.post("/api/adult/quiz/answer", json={"key": key, "choice": spec["correct"]})
        assert r.status_code == 200, r.text


def complete_chapter(client, chapter_id: str) -> dict:
    floors = json.loads((FIX / "adult_minutes.json").read_text(encoding="utf-8"))
    credit(client, chapter_id, floors[chapter_id] * 60)
    pass_knowledge_check(client, chapter_id)
    r = client.post(f"/api/adult/chapters/{chapter_id}/complete")
    if r.status_code == 409 and r.json()["detail"].get("error") == "identity_check_pending":
        answer_pending_identity(client, chapter_id)
        r = client.post(f"/api/adult/chapters/{chapter_id}/complete")
    assert r.status_code == 200, r.text
    return r.json()


def correct_choices(attempt: dict) -> dict[str, int]:
    """public question id -> displayed index of the right option (read server-side)."""
    with db() as c:
        rows = c.execute("SELECT bank, question_id, option_order, correct_index FROM adult_attempt_items "
                         "WHERE attempt_id = ?", (attempt["attempt_id"],)).fetchall()
    return {f'{r["bank"]}:{r["question_id"]}': json.loads(r["option_order"]).index(r["correct_index"])
            for r in rows}


def answers(attempt: dict, *, wrong: set[str] = frozenset(), n_wrong: dict | None = None) -> list[dict]:
    """Right answers except: ids in `wrong`, and the first n_wrong[section] of each section."""
    key = correct_choices(attempt)
    budget = dict(n_wrong or {})
    out = []
    for q in attempt["questions"]:
        right = key[q["id"]]
        sec = q.get("section", "all")
        bad = q["id"] in wrong or budget.get(sec, 0) > 0
        if budget.get(sec, 0) > 0:
            budget[sec] -= 1
        out.append({"id": q["id"], "choice": (right + 1) % len(q["en"]["options"]) if bad else right})
    return out


def pass_participation(client, unit: str) -> None:
    a = client.post(f"/api/adult/units/{unit}/participation/start").json()
    r = client.post(f"/api/adult/units/{unit}/participation/submit", json={"answers": answers(a)})
    assert r.status_code == 200 and r.json() == {"passed": True}, r.text


def finish_units(client) -> None:
    for cid in ("A1.1", "A1.2"):
        complete_chapter(client, cid)
    complete_chapter(client, "A2.1")
    pass_participation(client, "A2")
    complete_chapter(client, "A3.1")
    pass_participation(client, "A3")


def make_admin(client, email="admin@example.com"):
    from fastapi.testclient import TestClient
    admin = TestClient(client.app)
    r = admin.post("/api/signup", json={"email": email, "password": "correcthorse1", "name": "Admin",
                                        "role": "parent", "language": "en", "date_of_birth": "1980-01-01"})
    assert r.status_code == 200, r.text
    with db() as c:
        c.execute("UPDATE users SET role = 'admin' WHERE email = ?", (email,))
    return admin
