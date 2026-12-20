"""Local test copy of Goodlane with BOTH courses open.

    python scripts/test_server.py            # start (creates the accounts once)
    python scripts/test_server.py --reset    # wipe progress, start as new users

Development only: uses its own database (backend/test-courses.db), a made-up
license number and simulated payments. Never touches backend/apex.db or the
live site. The accounts go through the real signup / contract / checkout /
invite endpoints; only the email-verification click is filled in directly.
"""
from __future__ import annotations

import os
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "backend" / "test-courses.db"
PORT = 8000
PASSWORD = "goodlane-test-1"
TEEN, PARENT, ADULT = "teen@test.example.com", "parent@test.example.com", "adult@test.example.com"

os.environ.update({
    "APEX_ENV": "development", "APEX_DB_PATH": str(DB), "APEX_SECURE_COOKIE": "0",
    "APEX_PUBLIC_URL": f"http://127.0.0.1:{PORT}",
    "GOODLANE_TDLR_LICENSE": "TEST-ONLY", "GOODLANE_ADULT_ENABLED": "1",
    "GOODLANE_ADULT_INSTRUCTOR_NAME": "Test Instructor",
    "GOODLANE_ADULT_INSTRUCTOR_LICENSE": "TEST-ONLY",
})
# Never let real credentials in the shell reach a test run.
for k in ("STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "RESEND_API_KEY", "SENTRY_DSN",
          "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"):
    os.environ.pop(k, None)
sys.path.insert(0, str(ROOT))


def ok(r):
    if r.status_code != 200:
        raise SystemExit(f"setup failed: {r.request.method} {r.request.url.path} -> {r.status_code} {r.text}")
    return r.json()


def seed(main) -> None:
    from fastapi.testclient import TestClient
    from backend.legal import TERMS_VERSION

    def signup(email, name, role, dob):
        c = TestClient(main.app)
        ok(c.post("/api/signup", json={
            "email": email, "password": PASSWORD, "name": name, "role": role, "language": "en",
            "date_of_birth": dob, "accept_terms": True, "terms_version": TERMS_VERSION}))
        with main.db() as db:
            db.execute("UPDATE users SET email_verified_at = ? WHERE email = ?",
                       (datetime.utcnow().isoformat(), email))
        return c

    def person(first, last, dob, email):
        return {"student_legal_first": first, "student_legal_middle": None, "student_legal_last": last,
                "student_suffix": None, "student_dob": dob, "student_sex": "F",
                "student_address_line1": "100 Test St", "student_address_line2": None,
                "student_city": "Austin", "student_state": "TX", "student_zip": "78701",
                "student_phone": "5125550100", "student_email": email}

    year = datetime.now().year
    teen_dob, adult_dob = f"{year - 16}-01-15", f"{year - 20}-01-15"

    parent = signup(PARENT, "Pat", "parent", "1980-05-05")
    ok(parent.post("/api/family/instructor", json={
        "legal_first": "Pat", "legal_last": "Tester", "relationship": "parent",
        "dl_number": "12345678", "dl_state": "TX",
        "attestations": {k: True for k in (
            "license_3yr", "no_suspension_3yr", "no_cnh", "no_dwi_7yr",
            "moving_violations_3yr", "no_b_restriction", "truthful")}}))
    eid = ok(parent.post("/api/family/enrollments", json={
        **person("Terry", "Tester", teen_dob, TEEN), "parent_phone": "5125550101"}))["id"]
    sha = ok(parent.get(f"/api/family/enrollments/{eid}/contract?lang=en"))["sha256"]
    ok(parent.post(f"/api/family/enrollments/{eid}/sign", json={
        "typed_name": "Pat Tester", "consent": True, "contract_sha256": sha, "language": "en"}))
    ok(parent.post("/api/checkout", json={"sku": "ptde", "enrollment_id": eid}))
    code = ok(parent.post(f"/api/family/enrollments/{eid}/invite"))["code"]
    teen = signup(TEEN, "Terry", "teen", teen_dob)
    ok(teen.post("/api/family/join", json={"code": code}))

    adult = signup(ADULT, "Alex", "adult", adult_dob)
    enr = ok(adult.post("/api/adult/enroll", json={
        **person("Alex", "Tester", adult_dob, ADULT), "language": "en"}))
    ok(adult.post("/api/adult/sign", json={
        "typed_name": "Alex Tester", "consent": True,
        "contract_sha256": enr["contract"]["sha256"], "language": "en"}))
    ok(adult.post("/api/checkout", json={"sku": "adult", "enrollment_id": enr["id"]}))

    for c, track in ((teen, "teen"), (adult, "adult")):
        tracks = ok(c.get("/api/me"))["allowedTracks"]
        if track not in tracks:
            raise SystemExit(f"setup failed: {track} account has tracks {tracks}")


if __name__ == "__main__":
    if "--reset" in sys.argv:
        for f in (DB, Path(f"{DB}-wal"), Path(f"{DB}-shm")):
            f.unlink(missing_ok=True)
    import backend.main as main
    with main.db() as _c:
        have = _c.execute("SELECT COUNT(*) FROM users WHERE email IN (?, ?, ?)",
                          (TEEN, PARENT, ADULT)).fetchone()[0]
    if have == 0:
        seed(main)
    elif have != 3:
        raise SystemExit("Half-finished test database. Run again with --reset.")
    print(f"\nTest site: http://127.0.0.1:{PORT}/login.html\nPassword for all: {PASSWORD}\n"
          f"  Teen course:  {TEEN}\n  Adult course: {ADULT}\n  Parent:       {PARENT}\n"
          "Ctrl+C to stop.\n", flush=True)
    import uvicorn
    uvicorn.run(main.app, host="127.0.0.1", port=PORT, log_level="warning")
