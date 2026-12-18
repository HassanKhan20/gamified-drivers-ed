"""Pytest fixtures for APEX backend tests.

Each test runs against a fresh SQLite DB at a tmp_path so tests are isolated.
Uses FastAPI's TestClient for HTTP-level testing.
"""
from __future__ import annotations

import importlib
import sys
from pathlib import Path

import pytest

FIXTURE_BANK_DIR = Path(__file__).resolve().parent / "fixtures" / "assessment_bank"


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Fresh TestClient with an isolated SQLite file per test."""
    db_path = tmp_path / "test_apex.db"
    monkeypatch.setenv("APEX_DB_PATH", str(db_path))
    # APEX_ENV defaults to production (fail closed); tests opt in to dev
    # explicitly. Must be set BEFORE backend.main is imported.
    monkeypatch.setenv("APEX_ENV", "development")
    # ENGINE: graded assessments read small fixture banks, not the real ones.
    monkeypatch.setenv("APEX_ASSESSMENT_BANK_DIR", str(FIXTURE_BANK_DIR))

    # Drop any cached imports of backend.main / backend.compliance.* so a fresh
    # import picks up the new APEX_DB_PATH and re-runs init_db() against tmp_path.
    for mod_name in list(sys.modules):
        if (mod_name == "backend.main"
                or mod_name == "backend.billing"
                or mod_name in ("backend.family", "backend.drivelog")  # module-level routers
                or mod_name in ("backend.legal", "backend.auth_recovery", "backend.auth_google",
                                "backend.admin_mfa")
                or mod_name.startswith("backend.compliance")):
            del sys.modules[mod_name]

    from fastapi.testclient import TestClient
    import importlib
    main_module = importlib.import_module("backend.main")
    # Admin TOTP 2FA gate: off for tests of other features so they can act as
    # an admin without enrolling; test_admin_2fa.py turns it back on.
    main_module.ADMIN_MFA_REQUIRED = False
    # Deterministic server clock for the anti-forgery timer. Each read of the
    # clock advances it by `clock.step` seconds (default 120 = a realistic gap
    # between ticks); tests that prove forgery is blocked set step = 0.
    timer_mod = importlib.import_module("backend.compliance.timer")
    clock = FakeClock()
    monkeypatch.setattr(timer_mod, "_now", clock)
    tc = TestClient(main_module.app)
    tc.clock = clock
    _auto_accept_legal(monkeypatch, TestClient)
    return tc


def _auto_accept_legal(monkeypatch, client_cls) -> None:
    """/api/signup requires server-recorded acceptance of the current Terms +
    Privacy (backend/legal.py). So that every workstream's tests keep signing
    up with a minimal payload, every TestClient in the test adds
    `accept_terms: true` + the current `terms_version` when a signup payload
    doesn't mention them. Tests of the legal gate itself set
    `client.auto_accept_terms = False` on their client."""
    from backend.legal import TERMS_VERSION
    orig_post = client_cls.post

    def post(self, url, *args, **kwargs):
        body = kwargs.get("json")
        if (getattr(self, "auto_accept_terms", True) and str(url).split("?")[0] == "/api/signup"
                and isinstance(body, dict) and "accept_terms" not in body):
            kwargs["json"] = {**body, "accept_terms": True, "terms_version": TERMS_VERSION}
        return orig_post(self, url, *args, **kwargs)

    monkeypatch.setattr(client_cls, "post", post)


class FakeClock:
    def __init__(self, start: float = 1_800_000_000.0, step: float = 120.0):
        self.t = start
        self.step = step

    def __call__(self) -> float:
        self.t += self.step
        return self.t


def credit_time(client, lesson_id: str, seconds: int) -> int:
    """Tick realistic 120-second batches until `seconds` are credited. Returns total.

    Behaves like a real student: takes the required 5-minute break after an
    hour of instruction and comes back the next day once the daily cap is
    reached (timer.py). Stops early while an identity check is pending."""
    total = 0
    for _ in range(seconds // 30 + 200):
        if total >= seconds:
            break
        r = client.post("/api/compliance/timer/tick", json={
            "lesson_id": lesson_id, "seconds": min(120, seconds - total), "signals": [],
        })
        assert r.status_code == 200, r.text
        body = r.json()
        total = body["total_seconds"]
        if body.get("identity_pending"):
            break  # nothing accrues until the challenge is answered
        if body.get("break_required"):
            client.clock.t += body.get("break_remaining_seconds", 300) + 1
        elif body.get("daily_cap_reached"):
            client.clock.t += 24 * 3600
    return total


# ---------- Family (parent-taught) helpers ----------
# The parent is the account holder + instructor: eligibility, contract, payment.
# The teen has their own account, linked to the enrolment by an invite code.

TEST_STUDENT_DOB = "2010-03-15"   # 16 on the test date: inside the 14-to-17 PTDE window
TEST_LICENSE = "C9999"            # makes provider_info.enrollment_open() True

PARENT_PROFILE = {
    "legal_first": "Maria", "legal_last": "Lopez", "relationship": "parent",
    "dl_number": "12345678", "dl_state": "TX",
    "attestations": {k: True for k in (
        "license_3yr", "no_suspension_3yr", "no_cnh", "no_dwi_7yr",
        "moving_violations_3yr", "no_b_restriction", "truthful")},
}


def student_payload(**over) -> dict:
    p = {
        "student_legal_first": "Ana", "student_legal_middle": "Sofia", "student_legal_last": "Lopez",
        "student_suffix": None, "student_dob": TEST_STUDENT_DOB, "student_sex": "F",
        "student_address_line1": "100 Congress Ave", "student_address_line2": None,
        "student_city": "Austin", "student_state": "TX", "student_zip": "78701",
        "student_phone": "5125550100", "student_email": "teen@example.com",
        "parent_phone": "5125550101",
    }
    p.update(over)
    return p


def mark_email_verified(email: str) -> None:
    """AUTH owns verification (users.email_verified_at). Tests mark it directly;
    tolerate the column not existing yet."""
    import sqlite3 as _sq
    from datetime import datetime as _dt
    m = sys.modules["backend.main"]
    with m.db() as c:
        try:
            c.execute("UPDATE users SET email_verified_at = ? WHERE LOWER(email) = ?",
                      (_dt.utcnow().isoformat(), email.lower()))
        except _sq.OperationalError:
            pass


def make_parent(client, monkeypatch, *, email="parent@example.com", profile=None,
                verify=True):
    """A second TestClient (own cookie jar) signed in as an eligible parent."""
    from fastapi.testclient import TestClient
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", TEST_LICENSE)
    parent = TestClient(client.app)
    parent.clock = getattr(client, "clock", None)
    r = parent.post("/api/signup", json={
        "email": email, "password": "correcthorse1", "name": "Maria",
        "role": "parent", "language": "en", "date_of_birth": "1980-05-05",
    })
    assert r.status_code == 200, r.text
    if verify:
        mark_email_verified(email)
    if profile is not False:
        r = parent.post("/api/family/instructor", json=profile or PARENT_PROFILE)
        assert r.status_code == 200, r.text
    return parent


def sign_contract(parent, enrollment_id: int, typed_name: str = "Maria Lopez", lang: str = "en"):
    k = parent.get(f"/api/family/enrollments/{enrollment_id}/contract?lang={lang}")
    assert k.status_code == 200, k.text
    return parent.post(f"/api/family/enrollments/{enrollment_id}/sign", json={
        "typed_name": typed_name, "consent": True,
        "contract_sha256": k.json()["sha256"], "language": lang,
    })


def enroll(parent, *, pay=True, **student_over) -> int:
    """Create + sign (+ pay) an enrolment. Returns the enrolment id."""
    r = parent.post("/api/family/enrollments", json=student_payload(**student_over))
    assert r.status_code == 200, r.text
    eid = r.json()["id"]
    s = sign_contract(parent, eid)
    assert s.status_code == 200, s.text
    if pay:
        c = parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid})
        assert c.status_code == 200, c.text
    return eid


def invite(parent, enrollment_id: int) -> str:
    r = parent.post(f"/api/family/enrollments/{enrollment_id}/invite")
    assert r.status_code == 200, r.text
    return r.json()["code"]


def signup_teen(client, *, email="teen@example.com", dob=TEST_STUDENT_DOB):
    r = client.post("/api/signup", json={
        "email": email, "password": "correcthorse1", "name": "Test Teen",
        "role": "teen", "language": "en", "date_of_birth": dob,
    })
    assert r.status_code == 200, r.text
    return r


@pytest.fixture
def signed_up_client(client, monkeypatch):
    """A signed-in teen with course access, built the real way: an eligible
    parent (on `client.parent`, its own TestClient) signs the contract, pays
    (simulated), invites; the teen signs up on `client` and redeems the code.
    `client.enrollment_id` is the active enrolment."""
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent)
    code = invite(parent, eid)
    signup_teen(client)
    j = client.post("/api/family/join", json={"code": code})
    assert j.status_code == 200, j.text
    client.parent = parent
    client.enrollment_id = eid
    return client


@pytest.fixture
def unpaid_client(client):
    """A signed-in user with NO entitlement — used to verify content gating (402)."""
    r = client.post("/api/signup", json={
        "email": "unpaid@example.com",
        "password": "correcthorse1",
        "name": "Unpaid",
        "role": "teen",
        "language": "en",
        "date_of_birth": "2008-01-01",
    })
    assert r.status_code == 200, r.text
    return client


def pass_quiz(client, chapter_id: str) -> dict:
    """Answer every knowledge-check question for a chapter correctly via the server.
    (Retired checkpoint exam[] keys are not graded any more.)"""
    from backend.compliance.quiz import knowledge_check_keys
    last = None
    for key, spec in knowledge_check_keys(chapter_id).items():
        r = client.post("/api/quiz/answer", json={"key": key, "choice": spec["correct"]})
        assert r.status_code == 200, r.text
        last = r.json()
    if last is None:
        r = client.get(f"/api/quiz/status/{chapter_id}")
        assert r.status_code == 200, r.text
        return r.json()
    return last["chapter"]


def watch_required_media_start(client, chapter_id: str) -> int:
    """Open the chapter's required videos (multimedia.py). Returns the longest
    duration so the caller credits at least that much chapter time."""
    from backend.compliance.multimedia import required_media
    longest = 0
    for m in required_media().get(chapter_id, []):
        r = client.post("/api/compliance/media/start", json={"lesson_id": chapter_id, "media_id": m["id"]})
        assert r.status_code == 200, r.text
        longest = max(longest, int(m["duration_sec"]))
    return longest


def watch_required_media_confirm(client, chapter_id: str) -> None:
    from backend.compliance.multimedia import required_media
    for m in required_media().get(chapter_id, []):
        r = client.post("/api/compliance/media/confirm", json={"lesson_id": chapter_id, "media_id": m["id"]})
        assert r.status_code == 200, r.text


def complete_chapter(client, chapter_id: str) -> None:
    from backend.compliance.timer import _load_curriculum_minutes
    video = watch_required_media_start(client, chapter_id)
    credit_time(client, chapter_id, max(_load_curriculum_minutes()[chapter_id] * 60, video))
    watch_required_media_confirm(client, chapter_id)
    pass_quiz(client, chapter_id)
    r = client.post("/api/progress/lesson", json={"lesson_id": chapter_id})
    assert r.status_code == 200, r.text


# ---------- ENGINE: identity, module assessments, final exam ----------

IDENTITY_ANSWERS = {
    "favorite_color": "blue", "first_pet": "fluffy", "city_of_birth": "dallas",
    "elementary_school": "lakewood", "favorite_food_child": "tacos",
}


def _db():
    return sys.modules["backend.main"].db()


def user_id_of(client) -> int:
    r = client.get("/api/me")
    assert r.status_code == 200, r.text
    return r.json()["user"]["id"]


def validate_identity(client, lesson_id: str) -> None:
    """Seed identity answers (once) and answer a challenge for `lesson_id` correctly."""
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    client.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": k, "answer": v} for k, v in IDENTITY_ANSWERS.items()]})  # 409 once seeded
    nxt = client.get(f"/api/compliance/identity/next?lesson_id={lesson_id}&force=1").json()
    if nxt:
        by_text = {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}
        r = client.post("/api/compliance/identity/check", json={
            "challenge_id": nxt["challenge_id"], "answer": by_text[nxt["prompt"]], "response_ms": 4000})
        assert r.status_code == 200 and r.json()["correct"], r.text


def complete_module(client, n: int) -> None:
    """Complete every chapter of module `n` (identity check, seat time, knowledge checks)."""
    from backend.compliance.assessments import module_chapters
    chapters = module_chapters(n)
    uid = user_id_of(client)
    with _db() as c:
        done = {r["lesson_id"] for r in c.execute(
            "SELECT lesson_id FROM completed_lessons WHERE user_id = ?", (uid,))}
    if all(cid in done for cid in chapters):
        return
    validate_identity(client, chapters[0])
    for cid in chapters:
        if cid not in done:
            complete_chapter(client, cid)


def attempt_answer_key(attempt_id: int) -> dict[int, int]:
    """position -> displayed index of the correct option, read server-side
    (the bank's `correct`, mapped through the attempt's option shuffle)."""
    import json as _json
    with _db() as c:
        rows = c.execute("SELECT position, option_order, correct_index FROM assessment_items "
                         "WHERE attempt_id = ?", (attempt_id,)).fetchall()
    return {r["position"]: _json.loads(r["option_order"]).index(r["correct_index"]) for r in rows}


def answer_attempt(client, attempt: dict, n_correct: int | None = None) -> None:
    """Answer an open attempt: the first `n_correct` positions right, the rest wrong."""
    key = attempt_answer_key(attempt["attempt_id"])
    n_correct = len(attempt["questions"]) if n_correct is None else n_correct
    for q in attempt["questions"]:
        pos, right = q["position"], key[q["position"]]
        choice = right if pos < n_correct else (right + 1) % len(q["en"]["options"])
        r = client.post(f"/api/assessments/attempts/{attempt['attempt_id']}/answer",
                        json={"position": pos, "choice": choice, "change_reason": "reconsidered"})
        assert r.status_code == 200, r.text


def take_assessment(client, kind: str, module: int | None, n_correct: int | None = None) -> dict:
    """Start (or resume) a test, answer it, submit. Returns the public result."""
    r = client.post("/api/assessments/start", json={"kind": kind, "module": module})
    assert r.status_code == 200, r.text
    att = r.json()
    answer_attempt(client, att, n_correct)
    s = client.post(f"/api/assessments/attempts/{att['attempt_id']}/submit")
    assert s.status_code == 200, s.text
    return s.json()


def pass_module_assessment(client, n: int) -> dict:
    """Complete module `n` if needed, then pass its assessment with the bank's answers."""
    complete_module(client, n)
    res = take_assessment(client, "module", n)
    assert res["passed"] is True, res
    return res


def pass_final(client) -> dict:
    """Pass all 12 module assessments (completing every chapter), then the final exam."""
    from backend.compliance.assessments import MODULE_COUNT, module_assessment_passed
    uid = user_id_of(client)
    for n in range(1, MODULE_COUNT + 1):
        with _db() as c:
            done = module_assessment_passed(c, uid, n)
        if not done:
            pass_module_assessment(client, n)
    res = take_assessment(client, "final", None)
    assert res["passed"] is True, res
    return res


@pytest.fixture
def engine_student(client, monkeypatch):
    """A signed-in teen with the course track, independent of the enrolment
    flow (ENGINE tests exercise grading/gating, not purchase)."""
    billing = sys.modules["backend.billing"]
    monkeypatch.setattr(billing, "allowed_tracks", lambda c, uid: {"teen"})
    r = client.post("/api/signup", json={
        "email": "student@example.com", "password": "correcthorse1", "name": "Student",
        "role": "teen", "language": "en", "date_of_birth": "2010-03-15",
    })
    assert r.status_code == 200, r.text
    return client
