"""Shared helpers for the RECORDS tests (certificates, records, retention).

Users are created straight in the test DB and signed in by session cookie, so
these tests don't depend on the signup / checkout / enrolment flows other
workstreams are rewriting. FAMILY and ENGINE are faked at the adapter seam in
backend/certificates.py (the functions it imports them through).
"""
from __future__ import annotations

import sys
from typing import Optional


def main_mod():
    return sys.modules["backend.main"]


def make_user(email: str, role: str = "teen", name: Optional[str] = None,
              dob: str = "2009-03-04") -> int:
    m = main_mod()
    with m.db() as c:
        cur = c.execute("INSERT INTO users (email, password_hash, name, role, date_of_birth) "
                        "VALUES (?, ?, ?, ?, ?)", (email, m.hash_password("correcthorse1"), name, role, dob))
        return cur.lastrowid


def login_as(client, user_id: int) -> None:
    m = main_mod()
    client.cookies.set(m.SESSION_COOKIE, m.create_session(user_id))


def chapters() -> list[str]:
    from backend.compliance.timer import chapter_order
    return chapter_order()


def complete_chapters(teen_id: int, ids: list[str], minutes_each: int,
                      completed_at: str = "2026-11-02T15:00:00") -> None:
    m = main_mod()
    with m.db() as c:
        for cid in ids:
            c.execute("INSERT OR REPLACE INTO chapter_seconds (user_id, chapter_id, seconds) VALUES (?,?,?)",
                      (teen_id, cid, minutes_each * 60))
            c.execute("INSERT OR REPLACE INTO completed_lessons (user_id, lesson_id, minutes, completed_at) "
                      "VALUES (?,?,?,?)", (teen_id, cid, minutes_each, completed_at))


class FakeFamily:
    """Stands in for FAMILY + ENGINE behind backend.certificates' adapters."""

    def __init__(self):
        self.enrollments: dict[int, dict] = {}
        self.instructors: dict[int, dict] = {}
        self.modules_passed: dict[int, set] = {}
        self.final_passed: set = set()
        self.failed: set = set()
        self.drive: dict[int, dict] = {}

    def enroll(self, teen: int, parent: int, *, first="Maria", middle="Elena", last="Garcia",
               dob="2009-03-04", sex="F", status="active", p_first="Ana", p_last="Garcia",
               dl="12345678", enr_id: Optional[int] = None):
        self.enrollments[teen] = {
            "id": enr_id or teen, "status": status, "parent_user_id": parent, "teen_user_id": teen,
            "student_legal_first": first, "student_legal_middle": middle, "student_legal_last": last,
            "student_suffix": None, "student_dob": dob, "student_sex": sex,
        }
        self.instructors[teen] = {
            "parent_user_id": parent, "legal_first": p_first, "legal_last": p_last,
            "legal_name": f"{p_first} {p_last}", "dl_number": dl, "dl_state": "TX",
            "relationship": "parent", "pt_designation_number": None,
            "eligibility_attested_at": "2026-10-01T00:00:00",
        }

    def pass_module_one(self, teen: int):
        complete_chapters(teen, [c for c in chapters() if c.startswith("1.")], 80)
        self.modules_passed.setdefault(teen, set()).add(1)

    def pass_course(self, teen: int, incar_done: str = "2026-12-01"):
        complete_chapters(teen, [c for c in chapters() if c.startswith("1.")], 80)
        complete_chapters(teen, [c for c in chapters() if not c.startswith("1.")], 40)
        self.modules_passed[teen] = set(range(1, 13))
        self.final_passed.add(teen)
        self.drive[teen] = {"instruction_min": 420, "observation_min": 420, "practice_min": 1800,
                            "practice_night_min": 600, "incar_completed_on": incar_done}

    def install(self, monkeypatch, certs):
        f = self
        monkeypatch.setattr(certs, "_enrollment", lambda c, t: f.enrollments.get(t))
        monkeypatch.setattr(certs, "_instructor", lambda c, t: f.instructors.get(t))
        monkeypatch.setattr(certs, "_is_parent_of",
                            lambda c, p, t: (f.enrollments.get(t) or {}).get("parent_user_id") == p)
        monkeypatch.setattr(certs, "_teens_for_parent",
                            lambda c, p: [t for t, e in f.enrollments.items() if e["parent_user_id"] == p])
        monkeypatch.setattr(certs, "_module_passed", lambda c, t, n: n in f.modules_passed.get(t, set()))
        monkeypatch.setattr(certs, "_final_status",
                            lambda c, t: {"passed": t in f.final_passed,
                                          "passed_at": "2026-11-20T10:00:00" if t in f.final_passed else None})
        monkeypatch.setattr(certs, "_course_failed", lambda c, t: t in f.failed)
        monkeypatch.setattr(certs, "_assessment_history", lambda c, t: [])
        monkeypatch.setattr(certs, "_drive_totals", lambda c, t, e: f.drive.get(t))
        return self
