"""Parent-taught family flow: eligibility, enrolment, contract + e-signature,
invite / linking, track gating. See backend/family.py."""
import hashlib
from datetime import datetime, timedelta

from backend.tests.conftest import (PARENT_PROFILE, TEST_STUDENT_DOB, enroll, invite, make_parent,
                                    sign_contract, signup_teen, student_payload)


def _db():
    import backend.main as m
    return m.db()


# ---------- eligibility ----------

def test_eligibility_terms_are_public_and_bilingual(client):
    r = client.get("/api/family/eligibility").json()
    keys = {a["key"] for a in r["attestations"]}
    assert {"license_3yr", "no_suspension_3yr", "no_cnh", "no_dwi_7yr", "moving_violations_3yr"} <= keys
    assert all(a["en"] and a["es"] and a["source"] for a in r["attestations"])
    rels = {x["key"] for x in r["relationships"]}
    assert rels == {"parent", "stepparent", "foster_parent", "legal_guardian", "grandparent",
                    "step_grandparent", "designee"}


def test_eligibility_requires_every_attestation(client, monkeypatch):
    parent = make_parent(client, monkeypatch, profile=False)
    bad = {**PARENT_PROFILE, "attestations": {**PARENT_PROFILE["attestations"], "no_dwi_7yr": False}}
    r = parent.post("/api/family/instructor", json=bad)
    assert r.status_code == 422 and r.json()["detail"]["missing"] == ["no_dwi_7yr"]
    assert parent.post("/api/family/instructor", json={**PARENT_PROFILE, "relationship": "uncle"}).status_code == 422
    # A designee must also attest the designee conditions.
    r = parent.post("/api/family/instructor", json={**PARENT_PROFILE, "relationship": "designee"})
    assert r.status_code == 422 and "designee_form" in r.json()["detail"]["missing"]


def test_eligibility_is_stored_with_version_and_audited(client, monkeypatch):
    make_parent(client, monkeypatch)
    with _db() as c:
        row = c.execute("SELECT * FROM instructor_profiles").fetchone()
        assert row["attestation_version"].startswith("PT-ELIG-")
        assert row["eligibility_attested_at"] and row["retain_until"] > row["created_at"]
        assert "license_3yr" in row["attestations_json"]
        assert c.execute("SELECT COUNT(*) n FROM audit_events WHERE event_type = "
                         "'instructor_eligibility_attested'").fetchone()["n"] == 1


def test_teen_cannot_create_instructor_profile(unpaid_client):
    assert unpaid_client.post("/api/family/instructor", json=PARENT_PROFILE).status_code == 403


# ---------- enrolment ----------

def test_enrollment_requires_profile_and_eligible_age(client, monkeypatch):
    parent = make_parent(client, monkeypatch, profile=False)
    assert parent.post("/api/family/enrollments", json=student_payload()).status_code == 409
    parent.post("/api/family/instructor", json=PARENT_PROFILE)
    today = datetime.utcnow().date()
    too_young = today.replace(year=today.year - 13).isoformat()
    too_old = (today.replace(year=today.year - 18) - timedelta(days=2)).isoformat()  # UTC vs Texas date
    for dob in (too_young, too_old):
        r = parent.post("/api/family/enrollments", json=student_payload(student_dob=dob))
        assert r.status_code == 422 and r.json()["detail"]["error"] == "student_age_ineligible"
    assert parent.post("/api/family/enrollments", json=student_payload()).status_code == 200


# ---------- contract ----------

def test_contract_has_every_required_item(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    k = parent.get(f"/api/family/enrollments/{eid}/contract").json()
    t = k["text"]
    for needle in (
        "Ana Sofia Lopez", "03/15/2010", "100 Congress Ave", "Austin, TX 78701", "5125550100",  # (b)(1)-(4)
        "Munawar Limited Company", "C9999",                                                     # (b)(5)
        "Parent-Taught Driver Education",                                                       # (b)(6)
        "Course tuition", "$29.00", "Total contract charges", "Administrative expenses: $0.00",  # (b)(7)
        "Terms of payment",                                                                     # (b)(8)
        "lessons (chapters)", "minutes long",                                                   # (b)(9)-(10)
        "three business days", "14-day refund", "30th day",                                     # (b)(11)
        "Classroom instruction begins", "must be completed by", "Extension",                    # (b)(12)
        "Number of in-car lessons given by the provider: 0",                                    # (b)(13)
        "Rate per classroom lesson", "Rate per in-car lesson",                                  # (b)(14)-(15)
        "VEHICLE INSURANCE",                                                                    # (b)(16)
        "Provider representative",                                                              # (b)(17)
        "Parent / legal guardian (student younger than 18): Maria Lopez",                       # (b)(18)
        "P.O. Box 12157, Austin, Texas 78711", "512-463-9468", "1-800-803-9202",                 # (f)
        "https://www.tdlr.texas.gov/help/",
    ):
        assert needle in t, needle
    assert k["sha256"] == hashlib.sha256(t.encode("utf-8")).hexdigest()
    es = parent.get(f"/api/family/enrollments/{eid}/contract?lang=es").json()
    assert "POLÍTICA DE CANCELACIÓN" in es["text"] and es["sha256"] != k["sha256"]


def test_contract_signing_stores_hash_ip_ua_and_emails_copy(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    k = parent.get(f"/api/family/enrollments/{eid}/contract").json()
    r = parent.post(f"/api/family/enrollments/{eid}/sign", headers={"user-agent": "pytest-UA"},
                    json={"typed_name": "  maria   LOPEZ ", "consent": True, "contract_sha256": k["sha256"]})
    assert r.status_code == 200, r.text
    with _db() as c:
        sig = c.execute("SELECT * FROM contract_signatures WHERE enrollment_id = ?", (eid,)).fetchone()
        assert sig["contract_sha256"] == k["sha256"]
        assert hashlib.sha256(sig["contract_text"].encode()).hexdigest() == sig["contract_sha256"]
        assert sig["user_agent"] == "pytest-UA" and sig["ip"] and sig["consent"] == 1
        enr = c.execute("SELECT * FROM enrollments WHERE id = ?", (eid,)).fetchone()
        assert enr["status"] == "signed" and enr["start_date"] and enr["end_date"] > enr["start_date"]
        mail = c.execute("SELECT * FROM email_outbox WHERE kind = 'contract_copy'").fetchone()
        assert mail["to_addr"] == "parent@example.com" and k["sha256"] in mail["body_text"]
    # The signed copy is what the contract endpoint now returns (printable page).
    signed = parent.get(f"/api/family/enrollments/{eid}/contract").json()
    assert signed["signed"] and signed["sha256"] == k["sha256"] and "SHA-256" in signed["signature_block"]
    # Can't sign twice.
    assert sign_contract(parent, eid).status_code == 409


def test_sign_rejects_wrong_hash_name_or_no_consent(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    h = parent.get(f"/api/family/enrollments/{eid}/contract").json()["sha256"]
    url = f"/api/family/enrollments/{eid}/sign"
    assert parent.post(url, json={"typed_name": "Maria Lopez", "consent": True,
                                  "contract_sha256": "0" * 64}).json()["detail"]["error"] == "contract_changed"
    assert parent.post(url, json={"typed_name": "Someone Else", "consent": True,
                                  "contract_sha256": h}).json()["detail"]["error"] == "typed_name_mismatch"
    assert parent.post(url, json={"typed_name": "Maria Lopez", "consent": False,
                                  "contract_sha256": h}).status_code == 422


def test_sign_refused_while_enrollment_closed(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    h = parent.get(f"/api/family/enrollments/{eid}/contract").json()["sha256"]
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE")
    r = parent.post(f"/api/family/enrollments/{eid}/sign",
                    json={"typed_name": "Maria Lopez", "consent": True, "contract_sha256": h})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "enrollment_not_open"


def test_sign_requires_verified_email_when_column_exists(client, monkeypatch):
    parent = make_parent(client, monkeypatch, email="unverified@example.com", verify=False)
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    with _db() as c:
        has_col = any(r["name"] == "email_verified_at" for r in c.execute("PRAGMA table_info(users)"))
    r = sign_contract(parent, eid)
    if has_col:
        assert r.status_code == 409 and r.json()["detail"]["error"] == "email_not_verified"
    else:
        assert r.status_code == 200


def test_non_guardian_instructor_cannot_sign_for_minor(client, monkeypatch):
    parent = make_parent(client, monkeypatch, profile={**PARENT_PROFILE, "relationship": "grandparent"})
    eid = parent.post("/api/family/enrollments", json=student_payload()).json()["id"]
    r = sign_contract(parent, eid)
    assert r.status_code == 409 and r.json()["detail"]["error"] == "signer_must_be_parent_or_guardian"


# ---------- invites + linking ----------

def test_invite_links_teen_once_and_requires_matching_dob(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent)
    code = invite(parent, eid)
    with _db() as c:  # stored hashed, never in clear
        row = c.execute("SELECT code_hash FROM enrollment_invites").fetchone()
        assert code not in row["code_hash"] and len(row["code_hash"]) == 64
    signup_teen(client, dob="2010-03-16")
    r = client.post("/api/family/join", json={"code": code})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "dob_mismatch"
    # Code not consumed by the mismatch: the right teen can still use it.
    from fastapi.testclient import TestClient
    teen = TestClient(client.app)
    signup_teen(teen, email="real-teen@example.com")
    assert teen.post("/api/family/join", json={"code": code.lower()}).status_code == 200
    r = client.post("/api/family/join", json={"code": code})
    assert r.status_code in (409, 404)
    me = teen.get("/api/family/me").json()
    assert me["linked"] and me["enrollment"]["instructor_name"] == "Maria Lopez"


def test_invite_expires_after_7_days(client, monkeypatch):
    import backend.family as fam
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent)
    code = invite(parent, eid)
    later = datetime.utcnow() + timedelta(days=7, minutes=1)
    monkeypatch.setattr(fam, "_now", lambda: later)
    signup_teen(client)
    r = client.post("/api/family/join", json={"code": code})
    assert r.status_code == 410 and r.json()["detail"]["error"] == "code_expired"


def test_new_invite_revokes_old_and_parent_cannot_join(client, monkeypatch):
    parent = make_parent(client, monkeypatch)
    eid = enroll(parent)
    old, new = invite(parent, eid), invite(parent, eid)
    assert parent.post("/api/family/join", json={"code": new}).status_code == 403
    signup_teen(client)
    assert client.post("/api/family/join", json={"code": old}).status_code == 404
    assert client.post("/api/family/join", json={"code": new}).status_code == 200


def test_tracks_follow_the_contract(signed_up_client):
    teen, parent = signed_up_client, signed_up_client.parent
    assert teen.get("/api/me").json()["allowedTracks"] == ["teen"]
    assert parent.get("/api/me").json()["allowedTracks"] == ["parent"]
    with _db() as c:
        import backend.family as fam
        tid = teen.get("/api/me").json()["user"]["id"]
        pid = parent.get("/api/me").json()["user"]["id"]
        assert fam.get_enrollment_for_teen(c, tid)["student_dob"] == TEST_STUDENT_DOB
        assert fam.get_instructor_for_teen(c, tid)["legal_name"] == "Maria Lopez"
        assert fam.teens_for_parent(c, pid) == [tid] and fam.is_parent_of(c, pid, tid)
        fam.set_enrollment_status(c, signed_up_client.enrollment_id, "failed", "test")
    assert teen.get("/api/me").json()["allowedTracks"] == []
    assert parent.get("/api/me").json()["allowedTracks"] == []


def test_parent_overview_shows_teen_progress_contract_and_payments(signed_up_client):
    from backend.tests.conftest import credit_time
    credit_time(signed_up_client, "1.1", 600)
    ov = signed_up_client.parent.get("/api/family/me").json()
    e = ov["enrollments"][0]
    assert e["status"] == "active" and e["contract_sha256"]
    assert e["payments"][0]["amount_cents"] == 2900
    assert e["teen"]["credited_minutes"] >= 10 and e["teen"]["required_minutes"] == 1440
    assert e["drive_totals"]["practice"]["required_min"] == 1800
    # The teen sees their own enrolment read-only; not the parent's overview.
    assert signed_up_client.get("/api/family/me").json()["role"] == "teen"


def test_extension_once(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    before = p.get("/api/family/me").json()["enrollments"][0]["end_date"]
    r = p.post(f"/api/family/enrollments/{eid}/extend")
    assert r.status_code == 200 and r.json()["end_date"] > before
    assert p.post(f"/api/family/enrollments/{eid}/extend").status_code == 409


def test_reactivate_after_admin_reset(signed_up_client):
    import backend.family as fam
    tid = signed_up_client.get("/api/me").json()["user"]["id"]
    with _db() as c:
        assert fam.reactivate_after_admin_reset(c, tid, "attempt recorded in error") is False
        fam.set_enrollment_status(c, signed_up_client.enrollment_id, "failed", "3 failed attempts")
    assert signed_up_client.get("/api/me").json()["allowedTracks"] == []
    with _db() as c:
        assert fam.reactivate_after_admin_reset(c, tid, "attempt recorded in error") is True
        ev = [r["event_type"] for r in c.execute("SELECT event_type FROM audit_events ORDER BY id DESC LIMIT 3")]
        assert "enrollment_reactivated_after_admin_reset" in ev
    assert signed_up_client.get("/api/me").json()["allowedTracks"] == ["teen"]


def test_course_content_closes_after_deadline(signed_up_client):
    """Contract deadline (end_date incl. any extension) passed -> 403 course_deadline_passed."""
    teen, p, eid = signed_up_client, signed_up_client.parent, signed_up_client.enrollment_id
    assert teen.get("/api/assessments/status").status_code == 200
    e = p.get("/api/family/me").json()["enrollments"][0]
    assert e["deadline_passed"] is False and e["can_extend"] is True and e["days_to_deadline"] > 700
    full_js = teen.get("/scripts/curriculum.js").text
    with _db() as c:
        c.execute("UPDATE enrollments SET end_date = '2020-01-01' WHERE id = ?", (eid,))
    r = teen.get("/api/assessments/status")
    assert r.status_code == 403 and r.json()["detail"] == {"error": "course_deadline_passed",
                                                           "end_date": "2020-01-01"}
    st = teen.get("/api/compliance/timer/status?lesson_id=1.1").json()
    assert st["unlocked"] is False and st["locked_reason"] == "course_deadline_passed"
    assert teen.get("/api/me").json()["courseDeadlinePassed"] == "2020-01-01"
    assert teen.get("/scripts/curriculum.js").text != full_js        # outline only
    # The parent sees why, and the extension (which must come before the deadline) is closed.
    e = p.get("/api/family/me").json()["enrollments"][0]
    assert e["deadline_passed"] is True and e["can_extend"] is False
    r = p.post(f"/api/family/enrollments/{eid}/extend")
    assert r.status_code == 409 and r.json()["detail"]["error"] == "deadline_passed"
    # An extension granted in time moves end_date, and the course is open again.
    with _db() as c:
        c.execute("UPDATE enrollments SET end_date = '2999-01-01' WHERE id = ?", (eid,))
    assert teen.get("/api/assessments/status").status_code == 200
