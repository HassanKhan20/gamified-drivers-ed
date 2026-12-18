"""Adult course: ADEE-1317 single-part certificate, Versa ADE rows, student-file records."""
from __future__ import annotations

from backend.tests.adult_helpers import (INSTRUCTOR, INSTRUCTOR_LICENSE, adult_student, answers, db,
                                          finish_units, make_admin)


def _passed_student(client, monkeypatch):
    adult_student(client, monkeypatch)
    finish_units(client)
    assert client.get("/api/adult/status").json()["certificate"] is None
    a = client.post("/api/adult/final/start").json()
    r = client.post("/api/adult/final/submit", json={"answers": answers(a, n_wrong={"laws": 2})})
    assert r.json()["passed"] is True
    cert = client.get("/api/adult/status").json()["certificate"]
    assert cert["status"] == "pending_signature" and cert["issued"] is False and cert["number"] is None
    with db() as c:
        return c.execute("SELECT id FROM users WHERE email = 'adult@example.com'").fetchone()["id"]


def test_adult_certificate_issue_and_versa_row(client, monkeypatch):
    uid = _passed_student(client, monkeypatch)
    admin = make_admin(client)
    # Separate number pools: a teen (DE-964) range does not serve the adult certificate.
    r = admin.post("/api/admin/certificates/inventory/import", json={"first": "100000", "last": "100004"})
    assert r.status_code == 200, r.text
    bad = admin.post("/api/admin/adult/certificates/issue",
                     json={"user_id": uid, "typed_name": "Wrong Person", "consent": True})
    assert bad.status_code == 422
    r = admin.post("/api/admin/adult/certificates/issue",
                   json={"user_id": uid, "typed_name": INSTRUCTOR, "consent": True})
    assert r.status_code == 200 and r.json()["status"] == "pending_numbers", r.text
    assert client.get("/api/adult/status").json()["certificate"]["status"] == "pending_numbers"
    r = admin.post("/api/admin/certificates/inventory/import",
                   json={"first": "500000", "last": "500004", "pool": "adult"})
    assert r.json()["issued_pending"], r.text
    st = client.get("/api/adult/status").json()["certificate"]
    assert st["status"] == "issued" and st["issued"] and st["number"] == 500000 and st["eligible"]
    assert client.get(st["url"]).status_code == 200 and "ADEE-1317" in client.get(st["url"]).text
    assert st["certificate"]["control_number"] == 500000 and st["road_signs"] == "100" and st["road_rules"] == "87"
    cert = client.get(f"/api/certificates/{st['certificate']['id']}").json()   # the student can view it
    f = cert["fields"]
    assert f["form"] == "ADEE-1317" and f["half"] == "adult" and "learner" not in str(f.get("half_title"))
    assert f["instructor"]["license_number"] == INSTRUCTOR_LICENSE and f["classroom_hours"] == 6
    assert "ADEE-1317" in cert["html"] and "Road signs exam" in cert["html"]
    inv = admin.get("/api/admin/certificates/inventory").json()
    assert inv["next_number"] == 100000 and inv["next_number_adult"] == 500001
    assert inv["reconciliation"]["ok"] is True

    prev = admin.post("/api/admin/certificates/versa/preview", json={"record_type": "ADE"}).json()
    assert prev["rejected"] == [] and prev["row_count"] == 1
    row = prev["rows"][0]
    assert row["Record Type"] == "ADE" and row["Certificate Type"] == "ADEE"
    assert row["Course Type"] == "ONLINE ADULT" and row["Classroom Hours"] == "6"
    assert row["7Hrs_Observation Hours"] == "" and row["7Hrs_Behind_The_Wheel Hours"] == ""
    assert row["Laboratory Completion Date "] == ""
    assert row["Instructor Last Name"] == "Delgado" and row["Instructor License Number"] == INSTRUCTOR_LICENSE
    assert row["CertNo"] == "500000" and row["Gender"] == "M" and row["LNAME"] == "Ramos"
    # The teen files don't pick it up.
    assert admin.post("/api/admin/certificates/versa/preview", json={"record_type": "FDLO"}).json()["row_count"] == 0
    ex = admin.post("/api/admin/certificates/versa/export", json={"record_type": "ADE"}).json()
    csv_text = admin.get(f"/api/admin/certificates/versa/{ex['export_id']}/download").text
    assert ex["file_name"].startswith("C9999") and "ADE,ADEE,500000" in csv_text
    # Second issue refused.
    again = admin.post("/api/admin/adult/certificates/issue",
                       json={"user_id": uid, "typed_name": INSTRUCTOR, "consent": True})
    assert again.status_code == 409


def test_adult_certificate_needs_completion(client, monkeypatch):
    adult_student(client, monkeypatch)
    admin = make_admin(client)
    with db() as c:
        uid = c.execute("SELECT id FROM users WHERE email = 'adult@example.com'").fetchone()["id"]
    r = admin.post("/api/admin/adult/certificates/issue",
                   json={"user_id": uid, "typed_name": INSTRUCTOR, "consent": True})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "not_eligible"


def test_validate_versa_ade_row():
    from backend.certificates import validate_versa_row, VERSA_COLUMNS
    row = {k: "" for k in VERSA_COLUMNS}
    row.update({"Record Type": "ADE", "Certificate Type": "ADEE", "CertNo": "500001", "Provider Number": "C9999",
                "Course Type": "ONLINE ADULT", "LNAME": "Ramos", "FNAME": "Luis", "DOB": "06/01/2004",
                "Gender": "M", "Classroom Hours": "6", "Classroom Completion Date": "12/01/2026",
                "Cert. Issue Date": "12/02/2026", "Instructor Last Name": "Delgado",
                "Instructor First Name": "Rosa", "Instructor License Number": "DI12345"})
    assert validate_versa_row(row) == []
    assert validate_versa_row({**row, "Classroom Hours": "24"})
    assert validate_versa_row({**row, "Certificate Type": "DEE"})
    assert validate_versa_row({**row, "7Hrs_Behind_The_Wheel Hours": "7"})


def test_student_file_has_adult_record(client, monkeypatch):
    uid = _passed_student(client, monkeypatch)
    admin = make_admin(client)
    f = admin.get(f"/api/admin/students/{uid}/file").json()
    ad = f["adult_course"]
    assert ad["enrollments"][0]["sku"] == "adult" and ad["contract_signatures"] and ad["payments"]
    assert ad["time"]["per_unit_minutes"] == {"A1": 4, "A2": 2, "A3": 2}
    assert ad["time"]["total_instruction_minutes"] == 8
    kinds = [a["kind"] for a in ad["participation_and_final"]]
    assert kinds.count("participation") == 2 and kinds.count("final") == 1
    final = [a for a in ad["participation_and_final"] if a["kind"] == "final"][0]
    assert len(final["items"]) == 30
    assert all(i["question"] and i["response"] and i["correct_answer"] for i in final["items"])
    assert ad["identity_validation"]["challenges"]
    assert ad["completion"]["laws_pct"] == 87
    html = admin.get(f"/api/admin/students/{uid}/file.html").text
    assert "Adult six-hour course" in html
    listed = admin.get("/api/admin/students?q=adult@example.com").json()
    assert any(s["id"] == uid for s in listed)
