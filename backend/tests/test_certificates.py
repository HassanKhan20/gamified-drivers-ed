"""DEE-964 certificates: inventory, serial order, shared number, gating,
signatures, duplicates, voids, transfers, holds, Versa CSV, 15-day flag."""
from __future__ import annotations

import csv
import io
import json
from datetime import timedelta

import pytest

from backend.tests.records_helpers import FakeFamily, login_as, main_mod, make_user

LIC = "C1234"


@pytest.fixture
def world(client, monkeypatch):
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", LIC)
    from backend import certificates as certs
    fam = FakeFamily().install(monkeypatch, certs)
    admin = make_user("admin@example.com", "admin", "Admin")
    parent = make_user("ana@example.com", "parent", "Ana")
    teen = make_user("teen@example.com", "teen", "Cool Kid 99")
    fam.enroll(teen, parent)
    return {"client": client, "certs": certs, "fam": fam, "admin": admin, "parent": parent, "teen": teen}


def _import(w, first="100001", last="100010"):
    login_as(w["client"], w["admin"])
    r = w["client"].post("/api/admin/certificates/inventory/import",
                         json={"first": first, "last": last, "purchased_on": "2026-12-01", "reference": "PO-1"})
    assert r.status_code == 200, r.text
    return r.json()


def _sign(w, teen, half="learner", kind="original", name="Ana Garcia", consent=True, reason=None, parent=None):
    login_as(w["client"], parent or w["parent"])
    return w["client"].post("/api/certificates/sign", json={
        "teen_user_id": teen, "half": half, "kind": kind, "typed_name": name, "consent": consent,
        "reason": reason})


def test_gating_lists_missing_items(world):
    w = world
    login_as(w["client"], w["teen"])
    st = w["client"].get("/api/certificates/status").json()
    missing = st["halves"]["learner"]["missing"]
    assert {"module_1_chapters_complete", "module_1_minutes", "module_1_test_passed"} <= set(missing)
    assert not st["halves"]["learner"]["eligible"]
    lic = st["halves"]["license"]["missing"]
    assert {"all_chapters_complete", "module_tests_passed", "final_exam_passed",
            "course_minutes", "driving_log"} <= set(lic)
    _import(w)
    r = _sign(w, w["teen"])
    assert r.status_code == 409
    assert r.json()["detail"]["error"] == "not_eligible"
    assert "module_1_test_passed" in r.json()["detail"]["missing"]


def test_module_one_minutes_floor(world):
    w = world
    from backend.tests.records_helpers import chapters, complete_chapters
    m1 = [c for c in chapters() if c.startswith("1.")]
    complete_chapters(w["teen"], m1, 359 // len(m1))   # just under 360 min in total
    w["fam"].modules_passed[w["teen"]] = {1}
    with main_mod().db() as c:
        res = w["certs"].learner_half_eligible(c, w["teen"])
    assert res["missing"] == ["module_1_minutes"]


def test_serial_order_and_shared_number(world):
    w = world
    teen2 = make_user("teen2@example.com", "teen")
    w["fam"].enroll(teen2, w["parent"], first="Luis", last="Garcia", sex="M", enr_id=900)
    for t in (w["teen"], teen2):
        w["fam"].pass_module_one(t)
    _import(w)
    a = _sign(w, w["teen"]).json()
    b = _sign(w, teen2).json()
    assert a["certificate"]["control_number"] == 100001
    assert b["certificate"]["control_number"] == 100002
    # licence half reuses the student's number [FAQ]
    w["fam"].pass_course(w["teen"])
    lic = _sign(w, w["teen"], half="license").json()
    assert lic["status"] == "issued"
    assert lic["certificate"]["control_number"] == 100001
    rep = w["client"].get("/api/admin/certificates/inventory")
    assert rep.status_code == 403 or rep.status_code == 401  # parent is not admin
    login_as(w["client"], w["admin"])
    rep = w["client"].get("/api/admin/certificates/inventory").json()
    assert (rep["purchased"], rep["issued"], rep["unissued"], rep["void"]) == (10, 2, 8, 0)
    assert rep["next_number"] == 100003
    assert rep["reconciliation"]["ok"] is True


def test_fields_come_from_enrollment_and_instructor(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    cert = _sign(w, w["teen"]).json()["certificate"]
    f = cert["fields"]
    assert f["student"]["first"] == "Maria" and f["student"]["last"] == "Garcia"
    assert f["student"]["middle_initial"] == "E"
    assert f["student"]["dob"] == "2009-03-04"
    assert "Cool Kid" not in json.dumps(f)            # never the display name
    assert f["instructor"]["dl_number"] == "12345678"
    assert f["instructor"]["name"] == "Ana Garcia"
    assert f["parent_taught_course"] and f["driver_education_provider"]
    assert f["classroom_hours"] == 6
    assert f["provider"]["license_number"] == LIC
    assert f["tdlr_complaint_contact"]["phone_toll_free"]


def test_signature_rules(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    assert _sign(w, w["teen"], consent=False).status_code == 422
    r = _sign(w, w["teen"], name="Somebody Else")
    assert r.status_code == 422 and r.json()["detail"]["error"] == "typed_name_mismatch"
    stranger = make_user("x@example.com", "parent")
    assert _sign(w, w["teen"], parent=stranger).status_code == 403
    assert _sign(w, w["teen"], parent=w["teen"]).status_code == 403   # the teen can't sign
    r = _sign(w, w["teen"], name="  ana   GARCIA ")
    assert r.status_code == 200 and r.json()["status"] == "issued"
    with main_mod().db() as c:
        sig = c.execute("SELECT * FROM certificate_signatures").fetchone()
        assert sig["ip"] and sig["signed_at"] and "certify" in sig["consent_text"]
        assert c.execute("SELECT COUNT(*) FROM audit_events WHERE event_type = 'certificate_signed'").fetchone()[0] == 1
    assert _sign(w, w["teen"]).json()["detail"]["error"] == "already_issued"


def test_pending_until_numbers_imported(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    r = _sign(w, w["teen"]).json()
    assert r["status"] == "pending_numbers" and r["certificate"] is None
    res = _import(w)
    assert len(res["issued_pending"]) == 1
    login_as(w["client"], w["teen"])
    st = w["client"].get("/api/certificates/status").json()
    assert st["halves"]["learner"]["certificate"]["control_number"] == 100001


def test_duplicate_references_original_new_number(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    orig = _sign(w, w["teen"]).json()["certificate"]
    assert _sign(w, w["teen"], kind="duplicate").status_code == 422   # reason required
    w["fam"].enrollments[w["teen"]]["student_legal_last"] = "Garcia-Lopez"   # name corrected
    dup = _sign(w, w["teen"], kind="duplicate", reason="last name corrected").json()["certificate"]
    assert dup["control_number"] == 100002
    assert dup["replaces_number"] == orig["control_number"]
    assert dup["fields"]["duplicate_of"] == 100001
    assert dup["fields"]["student"]["last"] == "Garcia-Lopez"
    assert dup["fields"]["classroom_completion_date"] == orig["fields"]["classroom_completion_date"]
    with main_mod().db() as c:
        assert c.execute("SELECT status FROM certificates WHERE id = ?", (orig["id"],)).fetchone()[0] == "superseded"


def test_voids_need_code_and_reason(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    cert = _sign(w, w["teen"]).json()["certificate"]
    login_as(w["client"], w["admin"])
    c = w["client"]
    assert c.post(f"/api/admin/certificates/{cert['id']}/void", json={"code": "XX", "reason": "oops"}).status_code == 422
    assert c.post(f"/api/admin/certificates/{cert['id']}/void", json={"code": "NI", "reason": ""}).status_code == 422
    r = c.post(f"/api/admin/certificates/{cert['id']}/void", json={"code": "NI", "reason": "printed wrong student"})
    assert r.status_code == 200 and r.json()["void_code"] == "NI"
    # unissued number: NI only
    assert c.post("/api/admin/certificates/numbers/100005/void", json={"code": "OS", "reason": "x y z"}).status_code == 422
    assert c.post("/api/admin/certificates/numbers/100005/void",
                  json={"code": "NI", "reason": "spoiled"}).status_code == 200
    rep = c.get("/api/admin/certificates/inventory").json()
    assert rep["void"] == 2 and rep["issued"] == 0
    # 100002..100004 are unissued below the last issued? No: 100001 is void,
    # nothing issued, so no skipped numbers.
    assert rep["reconciliation"]["skipped_unissued_below_last_issued"] == []


def test_hold_only_for_unpaid_obligation(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    login_as(w["client"], w["admin"])
    h = w["client"].post("/api/admin/certificates/holds", json={"teen_user_id": w["teen"], "note": "balance due $29"})
    assert h.status_code == 200 and h.json()["reason_code"] == "unpaid_obligation"
    r = _sign(w, w["teen"])
    assert r.status_code == 409 and r.json()["detail"]["error"] == "withheld_unpaid_obligation"
    with main_mod().db() as c:
        with pytest.raises(Exception):
            c.execute("INSERT INTO certificate_holds (teen_user_id, reason_code, created_by, created_at, retain_until) "
                      "VALUES (?, 'bad_attitude', 1, 'x', 'y')", (w["teen"],))
    login_as(w["client"], w["admin"])
    w["client"].post(f"/api/admin/certificates/holds/{h.json()['hold_id']}/release")
    assert _sign(w, w["teen"]).json()["status"] == "issued"


def test_transfer_is_module_one_only(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    assert _sign(w, w["teen"], half="learner", kind="transfer").status_code == 422
    t = _sign(w, w["teen"], half="license", kind="transfer").json()["certificate"]
    assert t["fields"]["transfer"] is True
    assert t["fields"]["classroom_hours"] == 6
    assert t["fields"]["btw_hours"] == 0 and t["fields"]["observation_hours"] == 0


def _csv_rows(text):
    return list(csv.reader(io.StringIO(text)))


def test_versa_csv_format(world):
    w = world
    certs = w["certs"]
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    _sign(w, w["teen"])
    w["fam"].pass_course(w["teen"])
    _sign(w, w["teen"], half="license")
    login_as(w["client"], w["admin"])
    c = w["client"]
    ex = c.post("/api/admin/certificates/versa/export", json={"record_type": "FLLO"}).json()
    assert ex["row_count"] == 1 and ex["rejected"] == []
    today = certs.tx_today()
    assert ex["file_name"] == f"{LIC}{today.strftime('%m%d%Y')}.csv"
    dl = c.get(f"/api/admin/certificates/versa/{ex['export_id']}/download")
    assert dl.status_code == 200
    assert ex["file_name"] in dl.headers["content-disposition"]
    rows = _csv_rows(dl.content.decode("utf-8"))
    assert rows[0] == certs.VERSA_COLUMNS and len(rows[0]) == 21
    assert rows[0][14] == "Laboratory Completion Date "      # TDLR's header, trailing space kept
    r = dict(zip(rows[0], rows[1]))
    assert r["Record Type"] == "FLLO" and r["Course Type"] == "PARENT-TAUGHT"
    assert r["CertNo"] == "100001" and r["Provider Number"] == LIC
    assert (r["LNAME"], r["FNAME"], r["MINITIAL"], r["DOB"], r["Gender"]) == ("Garcia", "Maria", "E", "03/04/2009", "F")
    assert r["Classroom Hours"] == "6" and r["Classroom Completion Date"] == "11/02/2026"
    assert r["7Hrs_Observation Hours"] == "" and r["7Hrs_Behind_The_Wheel Hours"] == ""
    assert (r["Instructor Last Name"], r["Instructor First Name"], r["Instructor License Number"]) == \
        ("Garcia", "Ana", "12345678")
    assert r["Cert. Issue Date"] == today.strftime("%m/%d/%Y")
    assert certs.validate_versa_row(r) == []
    # FDLO is a separate file; same day -> suffix A
    ex2 = c.post("/api/admin/certificates/versa/export", json={"record_type": "FDLO"}).json()
    assert ex2["file_name"] == f"{LIC}{today.strftime('%m%d%Y')}A.csv"
    rows2 = _csv_rows(c.get(f"/api/admin/certificates/versa/{ex2['export_id']}/download").content.decode())
    d = dict(zip(rows2[0], rows2[1]))
    assert d["Record Type"] == "FDLO" and d["CertNo"] == "100001"        # same number both halves
    assert d["Classroom Hours"] == "24" and d["7Hrs_Observation Hours"] == "7"
    assert d["7Hrs_Behind_The_Wheel Hours"] == "7" and d["Laboratory Completion Date "] == "12/01/2026"
    # nothing leaves the "unreported" state until the upload is confirmed
    again = c.post("/api/admin/certificates/versa/preview", json={"record_type": "FLLO"}).json()
    assert again["row_count"] == 1
    c.post(f"/api/admin/certificates/versa/{ex['export_id']}/uploaded")
    again = c.post("/api/admin/certificates/versa/preview", json={"record_type": "FLLO"}).json()
    assert again["row_count"] == 0


def test_versa_validation_refuses_bad_rows(world):
    certs = world["certs"]
    good = {k: "" for k in certs.VERSA_COLUMNS}
    good.update({"Record Type": "FLLO", "Certificate Type": "DEE", "CertNo": "100001", "Provider Number": LIC,
                 "Course Type": "PARENT-TAUGHT", "LNAME": "Garcia", "FNAME": "Maria", "DOB": "03/04/2009",
                 "Gender": "F", "Classroom Hours": "6", "Classroom Completion Date": "11/02/2026",
                 "Cert. Issue Date": "11/03/2026", "Instructor Last Name": "Garcia",
                 "Instructor First Name": "Ana", "Instructor License Number": "01234567"})
    assert certs.validate_versa_row(good) == []

    def bad(**kw):
        row = dict(good)
        row.update({k.replace("__", " "): v for k, v in kw.items()})
        return certs.validate_versa_row(row)
    assert bad(CertNo="012345")                       # leading zero
    assert bad(CertNo="DEE100001")                    # prefix
    assert bad(DOB="03/04/09")                        # 2-digit year
    assert bad(DOB="2009-03-04")
    assert bad(Gender="X")
    assert bad(LNAME="Garcia, Jr")                    # comma
    assert bad(**{"Provider Number": "1234"})         # no leading C
    assert bad(**{"Classroom Hours": "24"})           # FLLO must be 6
    assert bad(**{"7Hrs_Observation Hours": "7"})     # FLLO leaves in-car blank
    assert bad(**{"Instructor License Number": ""})
    assert bad(**{"Void Code": "DU"})                 # DU needs the replaced number
    assert not bad(**{"Void Code": "DU", "Replaced Certificate Number": "100000"})
    fd = dict(good, **{"Record Type": "FDLO", "Classroom Hours": "24", "7Hrs_Observation Hours": "7",
                       "7Hrs_Behind_The_Wheel Hours": "7"})
    assert any("Laboratory" in e for e in certs.validate_versa_row(fd))
    fd["Laboratory Completion Date "] = "12/01/2026"
    assert certs.validate_versa_row(fd) == []
    ni = {k: "" for k in certs.VERSA_COLUMNS}
    ni.update({"Record Type": "FLLO", "Certificate Type": "DEE", "CertNo": "100009", "Provider Number": LIC,
               "Void Code": "NI"})
    assert certs.validate_versa_row(ni) == []


def test_export_leaves_out_invalid_rows(world):
    w = world
    teen2 = make_user("t2@example.com", "teen")
    w["fam"].enroll(teen2, w["parent"], sex="F", first="Ana", enr_id=901)
    for t in (w["teen"], teen2):
        w["fam"].pass_module_one(t)
    _import(w)
    _sign(w, w["teen"])
    _sign(w, teen2)
    with main_mod().db() as c:   # corrupt one frozen record so Versa would reject it
        row = c.execute("SELECT id, fields_json FROM certificates WHERE teen_user_id = ?", (teen2,)).fetchone()
        f = json.loads(row["fields_json"])
        f["student"]["dob"] = None
        c.execute("UPDATE certificates SET fields_json = ? WHERE id = ?", (json.dumps(f), row["id"]))
    login_as(w["client"], w["admin"])
    ex = w["client"].post("/api/admin/certificates/versa/export", json={"record_type": "FLLO"}).json()
    assert ex["row_count"] == 1
    assert len(ex["rejected"]) == 1 and any("DOB" in e for e in ex["rejected"][0]["errors"])


def test_fifteen_day_unreported_flag(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    cert = _sign(w, w["teen"]).json()["certificate"]
    login_as(w["client"], w["admin"])
    assert w["client"].get("/api/admin/certificates/overdue").json()["items"] == []
    old = (w["certs"].tx_today() - timedelta(days=16)).isoformat()
    with main_mod().db() as c:
        c.execute("UPDATE certificates SET issue_date = ? WHERE id = ?", (old, cert["id"]))
    items = w["client"].get("/api/admin/certificates/overdue").json()["items"]
    assert len(items) == 1 and items[0]["days"] == 16 and items[0]["record_type"] == "FLLO"
    ex = w["client"].post("/api/admin/certificates/versa/export", json={"record_type": "FLLO"}).json()
    w["client"].post(f"/api/admin/certificates/versa/{ex['export_id']}/uploaded")
    assert w["client"].get("/api/admin/certificates/overdue").json()["items"] == []


def test_course_completion_record_written(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    w["fam"].pass_course(w["teen"])
    login_as(w["client"], w["teen"])
    st = w["client"].get("/api/certificates/status").json()
    assert set(st["completions"]) == {"module_one", "course"}
    with main_mod().db() as c:
        row = c.execute("SELECT * FROM course_completions WHERE teen_user_id = ? AND kind = 'course'",
                        (w["teen"],)).fetchone()
    ev = json.loads(row["evidence_json"])
    from backend.tests.records_helpers import chapters
    assert ev["total_minutes"] >= 1440 and len(ev["chapters"]) == len(chapters())
    assert ev["drive_totals"]["instruction_min"] == 420
    assert row["retain_until"] > row["recorded_at"]


def test_certificate_document_and_access(world):
    w = world
    w["fam"].pass_module_one(w["teen"])
    _import(w)
    cert = _sign(w, w["teen"]).json()["certificate"]
    login_as(w["client"], w["teen"])
    r = w["client"].get(f"/api/certificates/{cert['id']}")
    assert r.status_code == 200 and "FOR LEARNER LICENSE ONLY" in r.json()["html"]
    doc = w["client"].get(f"/api/certificates/{cert['id']}/document")
    assert doc.status_code == 200 and "100001" in doc.text
    assert "<img" not in doc.text and "1-800-803-9202" in doc.text
    other = make_user("other@example.com", "teen")
    login_as(w["client"], other)
    assert w["client"].get(f"/api/certificates/{cert['id']}").status_code == 404
    # email is an Ask-TDLR item: off by default
    login_as(w["client"], w["parent"])
    assert w["client"].post(f"/api/certificates/{cert['id']}/email").status_code == 404


def test_drive_totals_from_real_drivelog(client):
    """No fakes: certificates reads FAMILY's drive_log_entries via drivelog."""
    from backend import certificates as certs
    teen = make_user("t@example.com")
    parent = make_user("p@example.com", "parent")
    ts = "2026-01-05T10:00:00"
    with main_mod().db() as c:
        enr = c.execute(
            "INSERT INTO enrollments (parent_user_id, teen_user_id, status, student_legal_first, student_legal_last, "
            "student_dob, student_address_line1, student_city, student_state, student_zip, student_phone, "
            "created_at, updated_at, retain_until) VALUES (?, ?, 'active', 'Maria', 'Garcia', '2009-03-04', "
            "'1 Main St', 'Austin', 'TX', '78701', '5125550100', ?, ?, '2029-01-06')", (parent, teen, ts, ts)).lastrowid
        # 4 days x 2 h instruction (2 h/day cap) and 7 h observation on day 4
        for d in ("2026-02-01", "2026-02-02", "2026-02-03", "2026-02-04"):
            c.execute("INSERT INTO drive_log_entries (enrollment_id, category, drive_date, minutes, created_by, "
                      "created_at, updated_at, retain_until, certified_at) VALUES (?, 'instruction', ?, 120, ?, ?, ?, "
                      "'2029-01-06', ?)", (enr, d, parent, ts, ts, ts))
        c.execute("INSERT INTO drive_log_entries (enrollment_id, category, drive_date, minutes, created_by, "
                  "created_at, updated_at, retain_until) VALUES (?, 'observation', '2026-02-04', 420, ?, ?, ?, "
                  "'2029-01-06')", (enr, parent, ts, ts))
        t = certs._drive_totals(c, teen, {"id": enr})
    assert t["instruction_min"] == 480 and t["observation_min"] == 420
    assert t["incar_completed_on"] == "2026-02-04"
    assert t["uncertified_entries"] == 1
    assert t["practice_min"] == 0


def test_enrollment_marked_completed_when_license_half_eligible(world):
    w = world
    with main_mod().db() as c:
        eid = c.execute(
            "INSERT INTO enrollments (parent_user_id, teen_user_id, status, student_legal_first, "
            "student_legal_last, student_dob, student_address_line1, student_city, student_state, "
            "student_zip, student_phone, created_at, updated_at, retain_until) VALUES "
            "(?, ?, 'active', 'Maria', 'Garcia', '2009-03-04', '1 Main St', 'Austin', 'TX', '78701', "
            "'5125550100', '2026-01-01', '2026-01-01', '2030-01-01')", (w["parent"], w["teen"])).lastrowid
    w["fam"].enroll(w["teen"], w["parent"], enr_id=eid)
    login_as(w["client"], w["teen"])

    def status():
        w["client"].get("/api/certificates/status")
        with main_mod().db() as c:
            return c.execute("SELECT status FROM enrollments WHERE id = ?", (eid,)).fetchone()["status"]

    w["fam"].pass_module_one(w["teen"])
    assert status() == "active"                    # learner half only: still active
    w["fam"].pass_course(w["teen"])
    assert status() == "completed"
    with main_mod().db() as c:
        ev = [json.loads(r["payload_json"]) for r in c.execute(
            "SELECT payload_json FROM audit_events WHERE event_type = 'enrollment_status' ORDER BY id")]
    assert ev[-1]["to"] == "completed" and ev[-1]["enrollment_id"] == eid
    assert status() == "completed"                 # idempotent
