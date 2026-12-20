"""DEE-964 certificates for the parent-taught (PTDE) teen course.

Sources (read 2026-12-16; cite these when changing anything below):
  [TAC43] 16 TAC §84.43 Certificates
          https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-43
          (a)(2)(A) issue only for the completed portion; (B) serial order;
          (C) duplicates show the original number; (F) secure; (G) reconcile in
          ascending order; (J) unaccounted certificates reported in 15 working
          days; (M) TDLR complaint contact on the front; (a)(5) government
          record; (b)(2) Learner half after Module One; (b)(3) Driver half at
          completion; (b)(4) transfer on parent request; (b)(5) instructor /
          PT-instructor original signature (digital accepted per FAQ).
  [TAC81] 16 TAC §84.81(d) DE-964 copy in the student file; (g) report each
          phase's certificate data within 15 calendar days of issuance.
          https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81
  [FAQ]   TDLR Driver Education Provider Certificate FAQ (Sept 2026)
          https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf
          One control number per student on both halves; duplicate gets a new
          number and shows the original's; corrections are free; no logo/colour,
          template unaltered; digital signature acceptable; PT: provider checks
          "Driver Education Provider" + "Parent Taught Course", parent adds DL
          number; transfers into/out of PT: Module One only, no driving hours;
          withholding only for an unmet financial obligation (Educ. Code
          §1001.355).
  [UPL]   Versa "Training Guide for Uploading Driver Education Certificate
          Data" (PDF modified 2026-11-11) + TDLR template
          de-certificate-upload-template-with-validations.xlsx
          https://www.tdlr.texas.gov/driver/files/versa-guides/training-guide-for-uploading-driver-education-certificate-data.pdf
          https://www.tdlr.texas.gov/driver/files/de-certificate-upload-template-with-validations.xlsx
          21 columns (verbatim below), CSV UTF-8, no commas in data, one bad
          row rejects the whole file, FLLO and FDLO in separate files, file
          name <licence#><mmddyyyy>.csv (+A, B… for more files that day).
  [NEWS]  https://www.tdlr.texas.gov/news/2026/05/14/tdlr-rolls-out-new-upload-system-for-driver-education-provider-certificate-completions/
          Versa upload mandatory from 2026-08-17; no fax/email/paper.

NOT VERIFIED (flag before production): the official DEE-964 template is sent
to providers privately, so render_certificate_html() reproduces the verified
fields faithfully, not TDLR's exact layout; certificate type "DEE" (vs "DE")
for the electronic template; whether "DU" rows carry the new number in CertNo
(we assume yes, original in "Replaced Certificate Number"); how unissued
voided numbers (NI) are filed (we put them in the FLLO file).
"""
from __future__ import annotations

import base64
import csv
import html
import io
import json
import os
import re
import sqlite3
from datetime import date, datetime, timedelta
from typing import Any, Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse, Response
from pydantic import BaseModel, Field

RETENTION_DAYS = 3 * 365 + 1          # build contract ground rule 4; TAC81(b)

# ---- eligibility (build contract "Certificates & records") ----
MODULE_ONE_MIN_MINUTES = 360          # 6 h Module One; TAC §84.50(c), POI
COURSE_MIN_MINUTES = 1440             # 24 h classroom floor (TDLR PT pages)
MODULE_COUNT = 12
# In-car requirements for the Driver License half (TAC §84.50(k); FAQ):
# 7 h behind-the-wheel instruction + 7 h observation with the parent, plus the
# 30-hour supervised-practice log (≥ 10 h at night) the parent certifies on the
# DEE-964. The FAQ calls waiting for the 30 h a business decision set by the
# enrolment contract; we require it so the certificate's 30-hour statement is
# never signed for hours not logged.
INCAR_INSTRUCTION_MIN = 7 * 60
INCAR_OBSERVATION_MIN = 7 * 60
PRACTICE_MIN = 30 * 60
PRACTICE_NIGHT_MIN = 10 * 60
REQUIRE_PRACTICE_LOG = True

# ---- Versa CSV [UPL] ----
VERSA_COLUMNS = [
    "Record Type", "Certificate Type", "CertNo", "Provider Number", "Course Type",
    "LNAME", "FNAME", "MINITIAL", "DOB", "Gender", "Classroom Hours",
    "Classroom Completion Date", "7Hrs_Observation Hours", "7Hrs_Behind_The_Wheel Hours",
    "Laboratory Completion Date ",   # trailing space is in TDLR's own template header
    "Cert. Issue Date", "Instructor Last Name", "Instructor First Name",
    "Instructor License Number", "Void Code", "Replaced Certificate Number",
]
RECORD_TYPES = {"learner": "FLLO", "license": "FDLO",   # For Learner / Driver License Only
                "adult": "ADE"}                         # adult course (ADEE-1317), single part
CERTIFICATE_TYPE = "DEE"              # electronic DEE-964 (allowed: ADE, ADEE, DE, DEE) - unverified pick
COURSE_TYPE = "PARENT-TAUGHT"
COURSE_TYPES = {"IN-CAR ONLY", "IN-PERSON TEEN", "IN-PERSON ADULT", "ONLINE TEEN",
                "ONLINE ADULT", "PARENT-TAUGHT"}
VOID_CODES = {"DU": "Duplicate", "NI": "Not issued", "OS": "Out of state", "TR": "Transfer"}
CLASSROOM_HOURS_MODULE_ONE = 6
CLASSROOM_HOURS_FULL = 24             # [UPL]: "24 or 32" when all classroom hours are done
REPORT_DEADLINE_DAYS = 15             # calendar days, TAC81(g)

HALVES = ("learner", "license")

# ---- adult course: ADEE-1317, single part (reports/Texas adult driver ed
# requirements.md "ADEE-1317 issuance"; build contract 2026-12-17) ----
# Signed by a TDLR-licensed instructor (16 TAC §84.503; FAQ: digital signature
# acceptable), Road Signs / Road Rules results as "P" or a number [FAQ], issued
# within 15 working days, reported in Versa within 15 calendar days [TAC81(g)].
# Its numbers come from their own inventory pool ("adult"): an ADE-1317 can
# never substitute for a DE-964 [TAC43].
ADULT_HALF = "adult"
ADULT_FORM = "ADEE-1317"
ADULT_RECORD_TYPE = "ADE"
ADULT_CERTIFICATE_TYPE = "ADEE"         # electronic template (allowed: ADE, ADEE) [UPL]
ADULT_COURSE_TYPE = "ONLINE ADULT"
ADULT_CLASSROOM_HOURS = 6
ADULT_SCORE_FORMAT = os.environ.get("GOODLANE_ADULT_SCORE_FORMAT", "percent")   # percent | P
ADULT_ISSUE_WORKING_DAYS = 15
POOLS = ("teen", "adult")
ADULT_CONSENT_TEXT = {
    "en": ("I certify, as a driver education instructor licensed by TDLR, that the student named on this "
           "certificate completed the six-hour adult driver education course and passed the road signs and "
           "road rules examinations with the results shown, and that the information on it is true and "
           "correct. I understand this certificate is a government record (Texas Penal Code §37.01) and that "
           "typing my name here is my signature."),
    "es": ("Certifico, como instructor de educación vial con licencia de TDLR, que el estudiante nombrado en "
           "este certificado completó el curso de educación vial para adultos de seis horas y aprobó los "
           "exámenes de señales y de reglas de tránsito con los resultados indicados, y que la información es "
           "verdadera y correcta. Entiendo que este certificado es un documento gubernamental (Código Penal de "
           "Texas §37.01) y que escribir mi nombre aquí es mi firma."),
}
HOLD_REASON = "unpaid_obligation"     # the only lawful reason to withhold [FAQ]

CONSENT_TEXT = {
    "en": ("I certify, as the student's parent-taught driver education instructor, that the "
           "student named on this certificate completed the portion of the course shown, and that "
           "the information on it is true and correct. I understand this certificate is a "
           "government record (Texas Penal Code §37.01) and that typing my name here is my signature."),
    "es": ("Certifico, como instructor de educación vial impartida por los padres, que el estudiante "
           "nombrado en este certificado completó la parte del curso indicada y que la información es "
           "verdadera y correcta. Entiendo que este certificado es un documento gubernamental (Código "
           "Penal de Texas §37.01) y que escribir mi nombre aquí es mi firma."),
}


def _now() -> datetime:
    return datetime.utcnow()


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


def _retain(dt: Optional[datetime] = None) -> str:
    return _iso((dt or _now()) + timedelta(days=RETENTION_DAYS))


def tx_today(dt: Optional[datetime] = None) -> date:
    """Texas (America/Chicago) calendar date for a UTC datetime."""
    dt = dt or _now()
    try:
        from zoneinfo import ZoneInfo
        from datetime import timezone
        return dt.replace(tzinfo=timezone.utc).astimezone(ZoneInfo("America/Chicago")).date()
    except Exception:
        return (dt - timedelta(hours=6)).date()


def _tx_date_of(ts: Optional[str]) -> Optional[date]:
    if not ts:
        return None
    try:
        return tx_today(datetime.fromisoformat(str(ts).replace("Z", "").replace(" ", "T")[:19]))
    except ValueError:
        return None


def mdy(d: Optional[date | str]) -> str:
    """mm/dd/yyyy, the only date format the Versa upload accepts reliably [UPL]."""
    if not d:
        return ""
    if isinstance(d, str):
        d = date.fromisoformat(d[:10])
    return d.strftime("%m/%d/%Y")


# ---------------------------------------------------------------- schema

def init_certificates_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS certificate_batches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_number INTEGER NOT NULL,
            last_number INTEGER NOT NULL,
            count INTEGER NOT NULL,
            purchased_on TEXT,
            reference TEXT,                       -- TDLR order / receipt number
            imported_by INTEGER,
            imported_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS certificate_numbers (
            number INTEGER PRIMARY KEY,           -- 6-8 digits, no leading zero [UPL]
            batch_id INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'unissued',   -- unissued | issued | void
            teen_user_id INTEGER,                 -- no FK, no cascade (records rule)
            assigned_at TEXT,
            void_code TEXT,
            void_reason TEXT,
            voided_at TEXT,
            voided_by INTEGER,
            void_reported_at TEXT,
            void_report_file TEXT,
            FOREIGN KEY (batch_id) REFERENCES certificate_batches(id)
        );
        CREATE INDEX IF NOT EXISTS idx_certnum_status ON certificate_numbers(status, number);
        CREATE TABLE IF NOT EXISTS certificate_signatures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            teen_user_id INTEGER NOT NULL,
            half TEXT NOT NULL,
            kind TEXT NOT NULL,                   -- original | duplicate | transfer
            replaces_certificate_id INTEGER,
            signer_user_id INTEGER NOT NULL,
            typed_name TEXT NOT NULL,
            consent_text TEXT NOT NULL,
            consent_lang TEXT NOT NULL,
            signed_at TEXT NOT NULL,
            ip TEXT,
            user_agent TEXT,
            reason TEXT,                          -- duplicate: what was corrected
            certificate_id INTEGER,               -- set when issued
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_certsig_teen ON certificate_signatures(teen_user_id);
        CREATE TABLE IF NOT EXISTS certificates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            teen_user_id INTEGER NOT NULL,
            half TEXT NOT NULL,                   -- learner (FLLO) | license (FDLO)
            kind TEXT NOT NULL,                   -- original | duplicate | transfer
            control_number INTEGER NOT NULL,
            replaces_number INTEGER,              -- duplicate: original's number [TAC43(a)(2)(C)]
            replaces_certificate_id INTEGER,
            status TEXT NOT NULL DEFAULT 'issued',    -- issued | superseded | void
            issued_at TEXT NOT NULL,
            issue_date TEXT NOT NULL,             -- Texas calendar date printed / reported
            fields_json TEXT NOT NULL,            -- everything printed, frozen at issue
            signature_id INTEGER NOT NULL,
            reported_at TEXT,
            report_file TEXT,
            void_code TEXT,
            void_reason TEXT,
            voided_at TEXT,
            voided_by INTEGER,
            void_reported_at TEXT,
            void_report_file TEXT,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_cert_teen ON certificates(teen_user_id);
        CREATE INDEX IF NOT EXISTS idx_cert_issue ON certificates(issue_date);
        CREATE TABLE IF NOT EXISTS certificate_holds (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            teen_user_id INTEGER NOT NULL,
            reason_code TEXT NOT NULL CHECK (reason_code = 'unpaid_obligation'),
            note TEXT,
            created_by INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            released_at TEXT,
            released_by INTEGER,
            retain_until TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS course_completions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            teen_user_id INTEGER NOT NULL,
            kind TEXT NOT NULL,                   -- module_one | course
            completed_at TEXT NOT NULL,           -- when the last requirement was met
            recorded_at TEXT NOT NULL,
            evidence_json TEXT NOT NULL,          -- minutes per chapter, tests, timestamps
            retain_until TEXT NOT NULL,
            UNIQUE (teen_user_id, kind)
        );
        CREATE TABLE IF NOT EXISTS versa_exports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL UNIQUE,
            record_type TEXT NOT NULL,
            range_start TEXT,
            range_end TEXT,
            generated_at TEXT NOT NULL,
            generated_by INTEGER,
            row_count INTEGER NOT NULL,
            items_json TEXT NOT NULL,             -- [{"type":"cert"|"cert_void"|"number_void","id":..}]
            rejected_json TEXT NOT NULL,
            csv_text TEXT NOT NULL,
            uploaded_at TEXT,
            uploaded_by INTEGER
        );
        """
    )
    # Separate number pools: DE-964 (teen) and ADE-1317 (adult) numbers.
    for t in ("certificate_batches", "certificate_numbers"):
        try:
            c.execute(f"ALTER TABLE {t} ADD COLUMN pool TEXT NOT NULL DEFAULT 'teen'")
        except sqlite3.OperationalError:
            pass


# ---------------------------------------------------------------- integration adapters
# FAMILY (backend/family.py) and ENGINE (backend/compliance/assessments.py) are
# imported inside functions so this module works before/after they land.
# Tests monkeypatch these adapters.

def _enrollment(c, teen_user_id: int) -> Optional[dict]:
    try:
        from backend import family
        return family.get_enrollment_for_teen(c, teen_user_id)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return None


def _instructor(c, teen_user_id: int) -> Optional[dict]:
    try:
        from backend import family
        return family.get_instructor_for_teen(c, teen_user_id)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return None


def _is_parent_of(c, parent_user_id: int, teen_user_id: int) -> bool:
    try:
        from backend import family
        return bool(family.is_parent_of(c, parent_user_id, teen_user_id))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return False


def _teens_for_parent(c, parent_user_id: int) -> list[int]:
    try:
        from backend import family
        return list(family.teens_for_parent(c, parent_user_id))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return []


def _module_passed(c, teen_user_id: int, module_num: int) -> bool:
    try:
        from backend.compliance import assessments
        return bool(assessments.module_assessment_passed(c, teen_user_id, module_num))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return False


def _final_status(c, teen_user_id: int) -> dict:
    try:
        from backend.compliance import assessments
        return dict(assessments.final_exam_status(c, teen_user_id))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return {"passed": False, "passed_at": None}


def _course_failed(c, teen_user_id: int) -> bool:
    try:
        from backend.compliance import assessments
        return bool(assessments.course_failed(c, teen_user_id))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return False


def _assessment_history(c, teen_user_id: int) -> list[dict]:
    try:
        from backend.compliance import assessments
        return list(assessments.assessment_history(c, teen_user_id))
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return []


def _drive_totals(c, teen_user_id: int, enrollment: Optional[dict]) -> Optional[dict]:
    """Credited minutes per driving-log category + the date the 7 + 7 in-car
    hours were finished, from FAMILY's backend/drivelog.py.

    Returns {instruction_min, observation_min, practice_min,
    practice_night_min, incar_completed_on, uncertified_entries} or None.
    """
    if not enrollment:
        return None
    try:
        from backend import drivelog
        raw = drivelog.totals_for_enrollment(c, enrollment["id"])
    except (ImportError, AttributeError, sqlite3.OperationalError, TypeError, KeyError):
        return None
    if not raw:
        return None
    out = _normalise_drive_totals(raw)
    # Date the in-car (laboratory) part was done: the day the credited
    # instruction AND observation minutes both reached 7 h, using the same
    # per-day caps drivelog applies.
    try:
        caps = getattr(drivelog, "DAILY_CAP_MIN", {})
        rows = c.execute(
            "SELECT category, drive_date, SUM(minutes) AS m FROM drive_log_entries "
            "WHERE enrollment_id = ? AND status = 'active' AND category IN ('instruction', 'observation') "
            "GROUP BY category, drive_date ORDER BY drive_date", (enrollment["id"],)).fetchall()
        run = {"instruction": 0, "observation": 0}
        done_on = None
        for r in rows:
            run[r["category"]] += min(int(r["m"] or 0), caps.get(r["category"], int(r["m"] or 0)))
            if done_on is None and run["instruction"] >= INCAR_INSTRUCTION_MIN \
                    and run["observation"] >= INCAR_OBSERVATION_MIN:
                done_on = r["drive_date"]
        out["incar_completed_on"] = out.get("incar_completed_on") or done_on
        out["uncertified_entries"] = c.execute(
            "SELECT COUNT(*) FROM drive_log_entries WHERE enrollment_id = ? AND status = 'active' "
            "AND certified_at IS NULL", (enrollment["id"],)).fetchone()[0]
    except sqlite3.OperationalError:
        pass
    return out


def _normalise_drive_totals(raw: dict) -> dict:
    """drivelog.compute_totals() shape: {category: {credited_min, ...},
    practice: {night_credited_min}}; flat keys are accepted too."""
    def cat(name: str, key: str = "credited_min") -> int:
        v = raw.get(name)
        if isinstance(v, dict):
            return int(v.get(key) or 0)
        return int(raw.get(f"{name}_min") or 0) if key == "credited_min" else 0
    night = cat("practice", "night_credited_min") or int(raw.get("practice_night_min") or 0)
    return {
        "instruction_min": cat("instruction"),
        "observation_min": cat("observation"),
        "practice_min": cat("practice"),
        "practice_night_min": night,
        "incar_completed_on": raw.get("incar_completed_on"),
    }


def _unpaid_obligation(c, teen_user_id: int) -> bool:
    """True only while an admin-recorded unpaid-obligation hold is open."""
    return c.execute("SELECT 1 FROM certificate_holds WHERE teen_user_id = ? AND released_at IS NULL",
                     (teen_user_id,)).fetchone() is not None


# ---------------------------------------------------------------- progress

def _chapters() -> list[str]:
    try:
        from backend.compliance.timer import chapter_order
        return chapter_order()
    except Exception:
        return []


def _chapter_evidence(c, teen_user_id: int) -> dict[str, dict]:
    secs = {r[0]: int(r[1] or 0) for r in c.execute(
        "SELECT chapter_id, seconds FROM chapter_seconds WHERE user_id = ?", (teen_user_id,))}
    done = {r[0]: r[1] for r in c.execute(
        "SELECT lesson_id, completed_at FROM completed_lessons WHERE user_id = ?", (teen_user_id,))}
    return {cid: {"credited_minutes": secs.get(cid, 0) // 60,
                  "completed_at": done.get(cid)} for cid in _chapters()}


def _test_passed_at(history: list[dict], kind: str, module_num: Optional[int]) -> Optional[str]:
    for a in history:
        if a.get("kind") == kind and (module_num is None or a.get("module_num") == module_num) \
                and a.get("passed"):
            return a.get("submitted_at")
    return None


def _test_summary(history: list[dict]) -> list[dict]:
    return [{k: a.get(k) for k in ("kind", "module_num", "attempt_no", "started_at",
                                   "submitted_at", "score_pct", "passed")} for a in history]


def module_one_progress(c, teen_user_id: int) -> dict:
    ch = _chapter_evidence(c, teen_user_id)
    m1 = {k: v for k, v in ch.items() if k.split(".")[0] == "1"}
    minutes = sum(v["credited_minutes"] for v in m1.values())
    missing = []
    if not m1 or any(not v["completed_at"] for v in m1.values()):
        missing.append("module_1_chapters_complete")
    if minutes < MODULE_ONE_MIN_MINUTES:
        missing.append("module_1_minutes")
    passed = _module_passed(c, teen_user_id, 1)
    if not passed:
        missing.append("module_1_test_passed")
    history = _assessment_history(c, teen_user_id)
    stamps = [v["completed_at"] for v in m1.values() if v["completed_at"]]
    t = _test_passed_at(history, "module", 1)
    if t:
        stamps.append(t)
    return {"complete": not missing, "missing": missing,
            "completed_at": max(stamps) if (stamps and not missing) else None,
            "evidence": {"chapters": m1, "module_1_minutes": minutes,
                         "module_1_test_passed_at": t,
                         "tests": [x for x in _test_summary(history)
                                   if x["kind"] == "module" and x["module_num"] == 1]}}


def course_progress(c, teen_user_id: int) -> dict:
    ch = _chapter_evidence(c, teen_user_id)
    minutes = sum(v["credited_minutes"] for v in ch.values())
    missing = []
    if not ch or any(not v["completed_at"] for v in ch.values()):
        missing.append("all_chapters_complete")
    if minutes < COURSE_MIN_MINUTES:
        missing.append("course_minutes")
    failed_modules = [m for m in range(1, MODULE_COUNT + 1) if not _module_passed(c, teen_user_id, m)]
    if failed_modules:
        missing.append("module_tests_passed")
    final = _final_status(c, teen_user_id)
    if not final.get("passed"):
        missing.append("final_exam_passed")
    if _course_failed(c, teen_user_id):
        missing.append("course_not_failed")
    history = _assessment_history(c, teen_user_id)
    stamps = [v["completed_at"] for v in ch.values() if v["completed_at"]]
    if final.get("passed_at"):
        stamps.append(final["passed_at"])
    return {"complete": not missing, "missing": missing,
            "completed_at": max(stamps) if (stamps and not missing) else None,
            "evidence": {"chapters": ch, "total_minutes": minutes,
                         "modules_not_passed": failed_modules, "final_exam": final,
                         "tests": _test_summary(history)}}


def sync_course_completions(c, teen_user_id: int) -> dict:
    """Write the course_completions row(s) the first time each level is met.
    Idempotent; the first record wins (it is the evidence at completion)."""
    out = {}
    enr = _enrollment(c, teen_user_id)
    enrolled = bool(enr and enr.get("status") in ("active", "completed"))
    for kind, prog in (("module_one", module_one_progress(c, teen_user_id)),
                       ("course", course_progress(c, teen_user_id))):
        row = c.execute("SELECT completed_at FROM course_completions WHERE teen_user_id = ? AND kind = ?",
                        (teen_user_id, kind)).fetchone()
        if row:
            out[kind] = row[0]
            continue
        if prog["complete"] and enrolled:
            now = _now()
            evidence = dict(prog["evidence"])
            if kind == "course":
                evidence["drive_totals"] = _drive_totals(c, teen_user_id, enr)
            evidence["enrollment_id"] = enr.get("id")
            c.execute(
                "INSERT OR IGNORE INTO course_completions (teen_user_id, kind, completed_at, recorded_at, "
                "evidence_json, retain_until) VALUES (?,?,?,?,?,?)",
                (teen_user_id, kind, prog["completed_at"] or _iso(now), _iso(now),
                 json.dumps(evidence, sort_keys=True, default=str), _retain(now)))
            from backend.compliance.audit import log_event
            log_event(c, teen_user_id, f"course_completion_{kind}", None,
                      {"completed_at": prog["completed_at"]})
            out[kind] = prog["completed_at"]
    mark_enrollment_completed(c, teen_user_id, enr)
    return out


def mark_enrollment_completed(c, teen_user_id: int, enr: Optional[dict]) -> bool:
    """Set the enrolment to 'completed' once the Driver License half is
    eligible (every classroom + in-car requirement met). Called wherever
    course_completions is synced. Idempotent; the status change is
    audit-logged by family.set_enrollment_status."""
    if not enr or enr.get("status") != "active" or not enr.get("id"):
        return False
    if not license_half_eligible(c, teen_user_id)["eligible"]:
        return False
    try:
        row = c.execute("SELECT status, teen_user_id FROM enrollments WHERE id = ?", (enr["id"],)).fetchone()
        if not row or row["status"] != "active" or row["teen_user_id"] != teen_user_id:
            return False
        from backend import family
        family.set_enrollment_status(c, enr["id"], "completed",
                                     "course complete: Driver License certificate eligibility met")
        return True
    except (ImportError, sqlite3.OperationalError, ValueError):
        return False


# ---------------------------------------------------------------- eligibility

def _common_missing(c, teen_user_id: int) -> tuple[list[str], Optional[dict], Optional[dict]]:
    missing = []
    enr = _enrollment(c, teen_user_id)
    if not enr or enr.get("status") not in ("active", "completed"):
        missing.append("active_enrollment")
    ins = _instructor(c, teen_user_id)
    if not ins or not (ins.get("dl_number") or "").strip():
        missing.append("instructor_dl_number")
    if enr:
        if not (enr.get("student_legal_first") and enr.get("student_legal_last")):
            missing.append("student_legal_name")
        if not enr.get("student_dob"):
            missing.append("student_dob")
        if (enr.get("student_sex") or "").upper()[:1] not in ("M", "F"):
            # Versa Gender is required and must be M or F [UPL].
            missing.append("student_sex")
    return missing, enr, ins


def learner_half_eligible(c, teen_user_id: int) -> dict:
    """Module One half [TAC43(b)(2)]: module 1 test passed + ≥ 360 credited
    minutes in module 1 chapters + module 1 chapters complete."""
    missing, _, _ = _common_missing(c, teen_user_id)
    prog = module_one_progress(c, teen_user_id)
    missing = prog["missing"] + missing
    if _course_failed(c, teen_user_id):
        missing.append("course_not_failed")
    return {"eligible": not missing, "missing": missing}


def license_half_eligible(c, teen_user_id: int) -> dict:
    """Driver License half [TAC43(b)(3)]: all chapters + 12 module tests + final
    passed + ≥ 1,440 credited minutes + not failed + in-car requirements."""
    missing, enr, _ = _common_missing(c, teen_user_id)
    prog = course_progress(c, teen_user_id)
    missing = prog["missing"] + missing
    totals = _drive_totals(c, teen_user_id, enr)
    if totals is None:
        missing.append("driving_log")
    else:
        if totals["instruction_min"] < INCAR_INSTRUCTION_MIN:
            missing.append("incar_instruction_7h")
        if totals["observation_min"] < INCAR_OBSERVATION_MIN:
            missing.append("incar_observation_7h")
        if REQUIRE_PRACTICE_LOG:
            if totals["practice_min"] < PRACTICE_MIN:
                missing.append("practice_30h")
            if totals["practice_night_min"] < PRACTICE_NIGHT_MIN:
                missing.append("practice_night_10h")
        if not totals.get("incar_completed_on"):
            missing.append("incar_completion_date")
        if totals.get("uncertified_entries"):
            # The parent certifies the log before signing the certificate's
            # 30-hour statement (drivelog certify step).
            missing.append("driving_log_certified")
    return {"eligible": not missing, "missing": missing}


ELIGIBILITY = {"learner": learner_half_eligible, "license": license_half_eligible}


# ---------------------------------------------------------------- inventory

_NUM_RX = re.compile(r"^[1-9][0-9]{5,7}$")


def parse_number(s: Any) -> int:
    s = str(s).strip()
    if not _NUM_RX.match(s):
        raise ValueError("certificate numbers are 6-8 digits with no leading zero and no prefix")
    return int(s)


def import_range(c, first: Any, last: Any, *, purchased_on: Optional[str], reference: Optional[str],
                 actor_id: Optional[int], pool: str = "teen") -> dict:
    if pool not in POOLS:
        raise ValueError("pool must be teen or adult")
    lo, hi = parse_number(first), parse_number(last)
    if hi < lo:
        raise ValueError("last number is below first number")
    if hi - lo + 1 > 100_000:
        raise ValueError("range too large")
    clash = c.execute("SELECT MIN(number) FROM certificate_numbers WHERE number BETWEEN ? AND ?",
                      (lo, hi)).fetchone()[0]
    if clash is not None:
        raise ValueError(f"number {clash} is already in inventory")
    now = _iso(_now())
    cur = c.execute("INSERT INTO certificate_batches (first_number, last_number, count, purchased_on, "
                    "reference, imported_by, imported_at, pool) VALUES (?,?,?,?,?,?,?,?)",
                    (lo, hi, hi - lo + 1, purchased_on, reference, actor_id, now, pool))
    bid = cur.lastrowid
    c.executemany("INSERT INTO certificate_numbers (number, batch_id, pool) VALUES (?, ?, ?)",
                  [(n, bid, pool) for n in range(lo, hi + 1)])
    from backend.compliance.audit import log_event
    log_event(c, actor_id, "certificate_numbers_imported", None,
              {"batch_id": bid, "first": lo, "last": hi, "count": hi - lo + 1,
               "purchased_on": purchased_on, "reference": reference, "pool": pool})
    return {"batch_id": bid, "first": lo, "last": hi, "count": hi - lo + 1, "pool": pool}


def _next_number(c, pool: str = "teen") -> Optional[int]:
    row = c.execute("SELECT MIN(number) FROM certificate_numbers WHERE status = 'unissued' AND pool = ?",
                    (pool,)).fetchone()
    return row[0] if row and row[0] is not None else None


def inventory_report(c) -> dict:
    """Purchased / issued / unissued / void, plus reconciliation [TAC43(a)(2)(G),(J)]."""
    counts = {r[0]: r[1] for r in c.execute("SELECT status, COUNT(*) FROM certificate_numbers GROUP BY status")}
    purchased = sum(counts.values())
    batches = [dict(zip(("id", "first", "last", "count", "purchased_on", "reference", "imported_at"), r))
               for r in c.execute("SELECT id, first_number, last_number, count, purchased_on, reference, "
                                  "imported_at FROM certificate_batches ORDER BY first_number")]
    max_issued = c.execute("SELECT MAX(number) FROM certificate_numbers WHERE status = 'issued'").fetchone()[0]
    # Serial order means nothing unissued may sit below an issued number; such
    # a gap is an unaccounted certificate to report within 15 working days.
    # Per pool: DE-964 and ADE-1317 numbers are separate serial sequences.
    skipped = [r[0] for r in c.execute(
        "SELECT n.number FROM certificate_numbers n WHERE n.status = 'unissued' AND n.number < "
        "(SELECT COALESCE(MAX(m.number), 0) FROM certificate_numbers m WHERE m.status = 'issued' "
        "AND m.pool = n.pool) ORDER BY n.number")]
    # Every issued number must be on a certificate, every certificate on an issued/void number.
    orphan_numbers = [r[0] for r in c.execute(
        "SELECT n.number FROM certificate_numbers n WHERE n.status = 'issued' AND NOT EXISTS "
        "(SELECT 1 FROM certificates x WHERE x.control_number = n.number)")]
    orphan_certs = [r[0] for r in c.execute(
        "SELECT x.id FROM certificates x WHERE NOT EXISTS "
        "(SELECT 1 FROM certificate_numbers n WHERE n.number = x.control_number)")]
    outside = [r[0] for r in c.execute(
        "SELECT n.number FROM certificate_numbers n JOIN certificate_batches b ON b.id = n.batch_id "
        "WHERE n.number < b.first_number OR n.number > b.last_number")]
    total_in_batches = sum(b["count"] for b in batches)
    return {
        "purchased": purchased,
        "issued": counts.get("issued", 0),
        "unissued": counts.get("unissued", 0),
        "void": counts.get("void", 0),
        "next_number": _next_number(c),
        "next_number_adult": _next_number(c, "adult"),
        "batches": batches,
        "reconciliation": {
            "ok": not (skipped or orphan_numbers or orphan_certs or outside)
                  and total_in_batches == purchased,
            "batch_total": total_in_batches,
            "skipped_unissued_below_last_issued": skipped,
            "issued_numbers_without_certificate": orphan_numbers,
            "certificates_without_inventory_number": orphan_certs,
            "numbers_outside_their_batch": outside,
        },
        "unreported_overdue": overdue_unreported(c),
    }


def void_number(c, number: Any, code: str, reason: str, actor_id: Optional[int]) -> dict:
    """Void an unissued number (spoiled, lost) - Versa code NI."""
    n = parse_number(number)
    code = (code or "").upper()
    if code != "NI":
        raise ValueError("an unissued number can only be voided as NI (not issued)")
    if not (reason or "").strip():
        raise ValueError("a void reason is required")
    row = c.execute("SELECT status FROM certificate_numbers WHERE number = ?", (n,)).fetchone()
    if not row:
        raise LookupError("number not in inventory")
    if row[0] != "unissued":
        raise ValueError(f"number is {row[0]}; void the certificate instead")
    c.execute("UPDATE certificate_numbers SET status = 'void', void_code = ?, void_reason = ?, "
              "voided_at = ?, voided_by = ? WHERE number = ?", (code, reason.strip(), _iso(_now()), actor_id, n))
    from backend.compliance.audit import log_event
    log_event(c, actor_id, "certificate_number_voided", None, {"number": n, "code": code, "reason": reason})
    return {"number": n, "status": "void", "void_code": code}


# ---------------------------------------------------------------- holds

def place_hold(c, teen_user_id: int, note: str, actor_id: int) -> int:
    now = _now()
    cur = c.execute("INSERT INTO certificate_holds (teen_user_id, reason_code, note, created_by, created_at, "
                    "retain_until) VALUES (?,?,?,?,?,?)",
                    (teen_user_id, HOLD_REASON, note, actor_id, _iso(now), _retain(now)))
    from backend.compliance.audit import log_event
    log_event(c, teen_user_id, "certificate_hold_placed", None,
              {"hold_id": cur.lastrowid, "reason": HOLD_REASON, "note": note, "by": actor_id})
    return cur.lastrowid


def release_hold(c, hold_id: int, actor_id: int) -> None:
    row = c.execute("SELECT teen_user_id, released_at FROM certificate_holds WHERE id = ?", (hold_id,)).fetchone()
    if not row:
        raise LookupError("hold not found")
    if row[1]:
        return
    c.execute("UPDATE certificate_holds SET released_at = ?, released_by = ? WHERE id = ?",
              (_iso(_now()), actor_id, hold_id))
    from backend.compliance.audit import log_event
    log_event(c, row[0], "certificate_hold_released", None, {"hold_id": hold_id, "by": actor_id})


# ---------------------------------------------------------------- issuance

class CertError(Exception):
    def __init__(self, status: int, code: str, **extra):
        super().__init__(code)
        self.status, self.code, self.extra = status, code, extra


def _norm(s: str) -> str:
    return re.sub(r"[^a-zÀ-ɏ ]", "", re.sub(r"\s+", " ", (s or "").strip()).casefold())


def _current_certificate(c, teen_user_id: int, half: str) -> Optional[sqlite3.Row]:
    return c.execute("SELECT * FROM certificates WHERE teen_user_id = ? AND half = ? AND status = 'issued' "
                     "ORDER BY id DESC LIMIT 1", (teen_user_id, half)).fetchone()


def student_control_number(c, teen_user_id: int) -> Optional[int]:
    """The number this student's halves share [FAQ]: the latest live one."""
    row = c.execute("SELECT control_number FROM certificates WHERE teen_user_id = ? AND status = 'issued' "
                    "ORDER BY id DESC LIMIT 1", (teen_user_id,)).fetchone()
    return row[0] if row else None


def _snapshot(c, teen_user_id: int, half: str, kind: str, enr: dict, ins: dict,
              sig: dict, issue_day: date, original: Optional[sqlite3.Row]) -> dict:
    try:
        from backend.provider_info import (TDLR_COMPLAINT_CONTACT, licensed_name,
                                           owner_or_designee, provider)
        p = provider()
        prov = {"licensed_name": licensed_name(), "license_number": p.get("tdlr_license_number"),
                "address": p.get("address"), "phone": p.get("phone"),
                "owner_or_designee": owner_or_designee()}
        complaint = dict(TDLR_COMPLAINT_CONTACT)
    except Exception:
        prov, complaint = {}, {}
    middle = (enr.get("student_legal_middle") or "").strip()
    mod1 = c.execute("SELECT completed_at FROM course_completions WHERE teen_user_id = ? AND kind = 'module_one'",
                     (teen_user_id,)).fetchone()
    course = c.execute("SELECT completed_at FROM course_completions WHERE teen_user_id = ? AND kind = 'course'",
                       (teen_user_id,)).fetchone()
    f: dict[str, Any] = {
        "form": "DEE-964",
        "half": half,
        "half_title": "FOR LEARNER LICENSE ONLY" if half == "learner" else "FOR DRIVER LICENSE ONLY",
        "kind": kind,
        "record_type": RECORD_TYPES[half],
        "driver_education_provider": True,     # [FAQ] provider checks both boxes for PT
        "parent_taught_course": True,
        "transfer": kind == "transfer",
        "student": {
            "last": enr.get("student_legal_last"), "first": enr.get("student_legal_first"),
            "middle": middle or None, "middle_initial": middle[:1].upper() or None,
            "suffix": enr.get("student_suffix"),
            "dob": enr.get("student_dob"), "sex": (enr.get("student_sex") or "").upper()[:1] or None,
        },
        "provider": prov,
        "instructor": {
            "last": ins.get("legal_last"), "first": ins.get("legal_first"),
            "name": ins.get("legal_name") or f'{ins.get("legal_first", "")} {ins.get("legal_last", "")}'.strip(),
            "dl_number": ins.get("dl_number"), "dl_state": ins.get("dl_state"),
            "relationship": ins.get("relationship"),
        },
        "signature": {"typed_name": sig["typed_name"], "signed_at": sig["signed_at"], "method": "typed electronic"},
        "issue_date": issue_day.isoformat(),
        "tdlr_complaint_contact": complaint,
    }
    if original is not None:
        f["duplicate_of"] = original["control_number"]
    if kind == "transfer":
        # PTDE transfers: Module One classroom hours only, no driving hours [UPL][FAQ].
        f["classroom_hours"] = CLASSROOM_HOURS_MODULE_ONE
        f["classroom_completion_date"] = (_tx_date_of(mod1[0]) or issue_day).isoformat() if mod1 else None
        f["observation_hours"] = 0
        f["btw_hours"] = 0
        f["incar_completion_date"] = None
    elif half == "learner":
        f["classroom_hours"] = CLASSROOM_HOURS_MODULE_ONE
        f["classroom_completion_date"] = _tx_date_of(mod1[0]).isoformat() if mod1 and _tx_date_of(mod1[0]) else None
    else:
        totals = _drive_totals(c, teen_user_id, enr) or {}
        f["classroom_hours"] = CLASSROOM_HOURS_FULL
        f["classroom_completion_date"] = _tx_date_of(course[0]).isoformat() if course and _tx_date_of(course[0]) else None
        f["observation_hours"] = 7
        f["btw_hours"] = 7
        f["incar_completion_date"] = (str(totals.get("incar_completed_on"))[:10]
                                      if totals.get("incar_completed_on") else None)
        f["practice_30h_certified"] = bool(REQUIRE_PRACTICE_LOG)
    if original is not None and kind == "duplicate":
        # Completion dates do not change on a corrected duplicate.
        old = json.loads(original["fields_json"])
        for k in ("classroom_completion_date", "incar_completion_date", "classroom_hours",
                  "observation_hours", "btw_hours"):
            if k in old:
                f[k] = old[k]
    return f


def sign_and_issue(c, *, teen_user_id: int, half: str, signer: Any, typed_name: str, consent: bool,
                   ip: Optional[str] = None, user_agent: Optional[str] = None, lang: str = "en",
                   kind: str = "original", reason: Optional[str] = None) -> dict:
    """The parent-instructor signs; the certificate is issued if a number is
    available. Must run inside a write transaction (BEGIN IMMEDIATE) so the
    serial-order pick cannot race."""
    from backend.compliance.audit import log_event

    if half not in HALVES or kind not in ("original", "duplicate", "transfer"):
        raise CertError(422, "bad_request")
    if kind == "transfer" and half != "license":
        raise CertError(422, "transfer_uses_driver_license_half")
    if not consent:
        raise CertError(422, "consent_required")
    signer_id = signer["id"]
    if not _is_parent_of(c, signer_id, teen_user_id):
        raise CertError(403, "not_the_instructor")
    enr = _enrollment(c, teen_user_id)
    ins = _instructor(c, teen_user_id)
    if not ins or ins.get("parent_user_id") != signer_id:
        raise CertError(403, "not_the_instructor")
    expected = {_norm(ins.get("legal_name") or ""),
                _norm(f'{ins.get("legal_first", "")} {ins.get("legal_last", "")}')}
    if _norm(typed_name) not in expected:
        raise CertError(422, "typed_name_mismatch")
    if _unpaid_obligation(c, teen_user_id):
        raise CertError(409, "withheld_unpaid_obligation")
    sync_course_completions(c, teen_user_id)

    original = None
    if kind == "original":
        if _current_certificate(c, teen_user_id, half):
            raise CertError(409, "already_issued")
        elig = ELIGIBILITY[half](c, teen_user_id)
        if not elig["eligible"]:
            raise CertError(409, "not_eligible", missing=elig["missing"])
    elif kind == "duplicate":
        original = _current_certificate(c, teen_user_id, half)
        if original is None:
            raise CertError(409, "nothing_to_duplicate")
        if not (reason or "").strip():
            raise CertError(422, "duplicate_reason_required")
        common, _, _ = _common_missing(c, teen_user_id)
        common = [m for m in common if m != "active_enrollment"]  # a finished course may be 'completed'
        if common:
            raise CertError(409, "not_eligible", missing=common)
    else:  # transfer (Module One only for PT) [FAQ][TAC43(b)(4)]
        if _current_certificate(c, teen_user_id, "license"):
            raise CertError(409, "already_issued")
        prog = module_one_progress(c, teen_user_id)
        common, _, _ = _common_missing(c, teen_user_id)
        common = [m for m in common if m != "active_enrollment"]
        if not prog["complete"] or common:
            raise CertError(409, "not_eligible", missing=prog["missing"] + common)

    now = _now()
    cur = c.execute(
        "INSERT INTO certificate_signatures (teen_user_id, half, kind, replaces_certificate_id, signer_user_id, "
        "typed_name, consent_text, consent_lang, signed_at, ip, user_agent, reason, retain_until) "
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (teen_user_id, half, kind, original["id"] if original is not None else None, signer_id,
         typed_name.strip(), CONSENT_TEXT.get(lang, CONSENT_TEXT["en"]), lang, _iso(now), ip,
         (user_agent or "")[:300], reason, _retain(now)))
    sig_id = cur.lastrowid
    log_event(c, teen_user_id, "certificate_signed", None,
              {"signature_id": sig_id, "half": half, "kind": kind, "signer": signer_id, "ip": ip})
    issued = _issue_from_signature(c, sig_id)
    return {"signature_id": sig_id, "issued": issued is not None,
            "status": "issued" if issued else "pending_numbers", "certificate": issued}


def _issue_from_signature(c, sig_id: int) -> Optional[dict]:
    from backend.compliance.audit import log_event

    sig = c.execute("SELECT * FROM certificate_signatures WHERE id = ?", (sig_id,)).fetchone()
    if sig is None or sig["certificate_id"]:
        return None
    if sig["half"] == ADULT_HALF:
        return _issue_adult_from_signature(c, sig)
    teen, half, kind = sig["teen_user_id"], sig["half"], sig["kind"]
    if _unpaid_obligation(c, teen):
        return None
    original = None
    if sig["replaces_certificate_id"]:
        original = c.execute("SELECT * FROM certificates WHERE id = ?", (sig["replaces_certificate_id"],)).fetchone()
        if original is None or original["status"] != "issued":
            return None
    # Number: the student's shared number for an original/transfer half when
    # one exists; a fresh number for the first half and for every duplicate.
    number = None if kind == "duplicate" else student_control_number(c, teen)
    if number is None:
        number = _next_number(c)
        if number is None:
            return None
        c.execute("UPDATE certificate_numbers SET status = 'issued', teen_user_id = ?, assigned_at = ? "
                  "WHERE number = ? AND status = 'unissued'", (teen, _iso(_now()), number))
    enr = _enrollment(c, teen) or {}
    ins = _instructor(c, teen) or {}
    now = _now()
    day = tx_today(now)
    fields = _snapshot(c, teen, half, kind, enr, ins, dict(sig), day, original)
    fields["control_number"] = number
    cur = c.execute(
        "INSERT INTO certificates (teen_user_id, half, kind, control_number, replaces_number, "
        "replaces_certificate_id, status, issued_at, issue_date, fields_json, signature_id, retain_until) "
        "VALUES (?,?,?,?,?,?, 'issued', ?,?,?,?,?)",
        (teen, half, kind, number, original["control_number"] if original is not None else None,
         original["id"] if original is not None else None, _iso(now), day.isoformat(),
         json.dumps(fields, sort_keys=True, default=str), sig_id, _retain(now)))
    cert_id = cur.lastrowid
    if original is not None:
        c.execute("UPDATE certificates SET status = 'superseded' WHERE id = ?", (original["id"],))
    c.execute("UPDATE certificate_signatures SET certificate_id = ? WHERE id = ?", (cert_id, sig_id))
    log_event(c, teen, "certificate_issued", None,
              {"certificate_id": cert_id, "half": half, "kind": kind, "control_number": number,
               "replaces_number": original["control_number"] if original is not None else None})
    return certificate_view(c, cert_id)


def issue_pending(c) -> list[int]:
    """Issue every signed-but-unnumbered certificate, oldest signature first."""
    out = []
    for r in c.execute("SELECT id FROM certificate_signatures WHERE certificate_id IS NULL ORDER BY id").fetchall():
        done = _issue_from_signature(c, r[0])
        if done:
            out.append(done["id"])
    return out


def void_certificate(c, cert_id: int, code: str, reason: str, actor_id: Optional[int]) -> dict:
    from backend.compliance.audit import log_event

    code = (code or "").upper()
    if code not in VOID_CODES:
        raise ValueError(f"void code must be one of {sorted(VOID_CODES)}")
    if not (reason or "").strip():
        raise ValueError("a void reason is required")
    row = c.execute("SELECT * FROM certificates WHERE id = ?", (cert_id,)).fetchone()
    if not row:
        raise LookupError("certificate not found")
    if row["status"] == "void":
        raise ValueError("already void")
    c.execute("UPDATE certificates SET status = 'void', void_code = ?, void_reason = ?, voided_at = ?, "
              "voided_by = ? WHERE id = ?", (code, reason.strip(), _iso(_now()), actor_id, cert_id))
    # The number goes void only when no other live certificate uses it.
    live = c.execute("SELECT 1 FROM certificates WHERE control_number = ? AND status != 'void' AND id != ?",
                     (row["control_number"], cert_id)).fetchone()
    if not live:
        c.execute("UPDATE certificate_numbers SET status = 'void', void_code = ?, void_reason = ?, voided_at = ?, "
                  "voided_by = ?, void_reported_at = 'n/a: reported with certificate' WHERE number = ?",
                  (code, reason.strip(), _iso(_now()), actor_id, row["control_number"]))
    log_event(c, row["teen_user_id"], "certificate_voided", None,
              {"certificate_id": cert_id, "code": code, "reason": reason, "by": actor_id})
    return {"id": cert_id, "status": "void", "void_code": code}


# ---------------------------------------------------------------- adult ADEE-1317

def adult_instructor() -> dict:
    """The licensed instructor who signs ADEE-1317s (env). Name "First Last"."""
    name = re.sub(r"\s+", " ", os.environ.get("GOODLANE_ADULT_INSTRUCTOR_NAME", "").strip())
    lic = os.environ.get("GOODLANE_ADULT_INSTRUCTOR_LICENSE", "").strip()
    parts = name.split(" ") if name else []
    return {"name": name or None, "first": " ".join(parts[:-1]) or None, "last": parts[-1] if parts else None,
            "license_number": lic or None}


def _adult_score(pct: Optional[int]) -> Optional[str]:
    if pct is None:
        return None
    return "P" if ADULT_SCORE_FORMAT.upper() == "P" else str(pct)


def _working_days_since(start: date, end: date) -> int:
    from backend.family import is_business_day
    n, d = 0, start
    while d < end:
        d += timedelta(days=1)
        if is_business_day(d):
            n += 1
    return n


def adult_certificate_status(c, user_id: int) -> Optional[dict]:
    """None until the course is complete; then the certificate or what's pending."""
    from backend import adult
    comp = adult.completion_for(c, user_id)
    if comp is None:
        return None
    cur = _current_certificate(c, user_id, ADULT_HALF)
    pending = c.execute("SELECT id FROM certificate_signatures WHERE teen_user_id = ? AND half = ? "
                        "AND certificate_id IS NULL ORDER BY id DESC LIMIT 1", (user_id, ADULT_HALF)).fetchone()
    done = date.fromisoformat(comp["completion_date"])
    withheld = _unpaid_obligation(c, user_id)
    # status: issued | pending_numbers (signed, waiting for a number) |
    # pending_signature (the licensed instructor hasn't signed yet) | withheld
    status = ("issued" if cur else "withheld" if withheld
              else "pending_numbers" if pending else "pending_signature")
    return {"form": ADULT_FORM, "status": status, "issued": cur is not None,
            "eligible": not withheld, "missing": ["unpaid_obligation"] if withheld else [],
            "number": cur["control_number"] if cur else None,
            "issued_at": cur["issue_date"] if cur else None,
            "url": f"/api/certificates/{cur['id']}/document" if cur else None,
            "completion_date": comp["completion_date"],
            "road_signs": _adult_score(comp["signs_pct"]), "road_rules": _adult_score(comp["laws_pct"]),
            "certificate": ({"id": cur["id"], "control_number": cur["control_number"],
                             "issue_date": cur["issue_date"]} if cur else None),
            "pending_signature_id": pending["id"] if pending else None,
            "withheld": withheld,
            "working_days_since_completion": _working_days_since(done, tx_today()),
            "issue_deadline_working_days": ADULT_ISSUE_WORKING_DAYS}


def issue_adult_certificate(c, *, user_id: int, signer: Any, typed_name: str, consent: bool,
                            ip: Optional[str] = None, user_agent: Optional[str] = None,
                            lang: str = "en") -> dict:
    """The licensed instructor (an admin session, typing the instructor's name
    from GOODLANE_ADULT_INSTRUCTOR_NAME) confirms the completion and signs; the
    certificate is issued if an adult-pool number is available. Run inside
    BEGIN IMMEDIATE (serial order)."""
    from backend import adult
    from backend.compliance.audit import log_event
    if not consent:
        raise CertError(422, "consent_required")
    ins = adult_instructor()
    if not ins["name"] or not ins["license_number"]:
        raise CertError(409, "adult_instructor_not_configured")
    if _norm(typed_name) != _norm(ins["name"]):
        raise CertError(422, "typed_name_mismatch")
    if adult.completion_for(c, user_id) is None:
        raise CertError(409, "not_eligible", missing=["final_exam_passed"])
    if adult.adult_enrollment(c, user_id) is None:
        raise CertError(409, "not_eligible", missing=["adult_enrollment"])
    if _unpaid_obligation(c, user_id):
        raise CertError(409, "withheld_unpaid_obligation")
    if _current_certificate(c, user_id, ADULT_HALF):
        raise CertError(409, "already_issued")
    if c.execute("SELECT 1 FROM certificate_signatures WHERE teen_user_id = ? AND half = ? "
                 "AND certificate_id IS NULL", (user_id, ADULT_HALF)).fetchone():
        raise CertError(409, "already_signed_pending_numbers")
    now = _now()
    cur = c.execute(
        "INSERT INTO certificate_signatures (teen_user_id, half, kind, replaces_certificate_id, signer_user_id, "
        "typed_name, consent_text, consent_lang, signed_at, ip, user_agent, reason, retain_until) "
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (user_id, ADULT_HALF, "original", None, signer["id"], typed_name.strip(),
         ADULT_CONSENT_TEXT.get(lang, ADULT_CONSENT_TEXT["en"]), lang, _iso(now), ip, (user_agent or "")[:300],
         f'instructor licence {ins["license_number"]}', _retain(now)))
    sig_id = cur.lastrowid
    log_event(c, user_id, "certificate_signed", None,
              {"signature_id": sig_id, "half": ADULT_HALF, "kind": "original", "signer": signer["id"],
               "instructor_license": ins["license_number"], "ip": ip})
    issued = _issue_from_signature(c, sig_id)
    return {"signature_id": sig_id, "issued": issued is not None,
            "status": "issued" if issued else "pending_numbers", "certificate": issued}


def _issue_adult_from_signature(c, sig) -> Optional[dict]:
    from backend import adult
    from backend.compliance.audit import log_event
    uid = sig["teen_user_id"]
    if _unpaid_obligation(c, uid):
        return None
    comp = adult.completion_for(c, uid)
    enr = adult.adult_enrollment(c, uid)
    if comp is None or enr is None:
        return None
    number = _next_number(c, "adult")
    if number is None:
        return None
    c.execute("UPDATE certificate_numbers SET status = 'issued', teen_user_id = ?, assigned_at = ? "
              "WHERE number = ? AND status = 'unissued'", (uid, _iso(_now()), number))
    try:
        from backend.provider_info import TDLR_COMPLAINT_CONTACT, licensed_name, provider
        p = provider()
        prov = {"licensed_name": licensed_name(), "license_number": p.get("tdlr_license_number"),
                "address": p.get("address"), "phone": p.get("phone")}
        complaint = dict(TDLR_COMPLAINT_CONTACT)
    except Exception:
        prov, complaint = {}, {}
    ins = adult_instructor()
    middle = (enr["student_legal_middle"] or "").strip()
    now = _now()
    day = tx_today(now)
    fields = {
        "form": ADULT_FORM, "half": ADULT_HALF, "kind": "original", "record_type": ADULT_RECORD_TYPE,
        "course_type": ADULT_COURSE_TYPE,
        "student": {"last": enr["student_legal_last"], "first": enr["student_legal_first"],
                    "middle": middle or None, "middle_initial": middle[:1].upper() or None,
                    "suffix": enr["student_suffix"], "dob": enr["student_dob"],
                    "sex": (enr["student_sex"] or "").upper()[:1] or None},
        "provider": prov,
        "instructor": {"name": ins["name"], "first": ins["first"], "last": ins["last"],
                       "license_number": ins["license_number"]},
        "signature": {"typed_name": sig["typed_name"], "signed_at": sig["signed_at"], "method": "typed electronic"},
        "classroom_hours": ADULT_CLASSROOM_HOURS,
        "classroom_completion_date": comp["completion_date"],
        "road_signs_score": _adult_score(comp["signs_pct"]),
        "road_rules_score": _adult_score(comp["laws_pct"]),
        "issue_date": day.isoformat(),
        "tdlr_complaint_contact": complaint,
        "control_number": number,
    }
    cur = c.execute(
        "INSERT INTO certificates (teen_user_id, half, kind, control_number, replaces_number, "
        "replaces_certificate_id, status, issued_at, issue_date, fields_json, signature_id, retain_until) "
        "VALUES (?,?,?,?,NULL,NULL,'issued',?,?,?,?,?)",
        (uid, ADULT_HALF, "original", number, _iso(now), day.isoformat(),
         json.dumps(fields, sort_keys=True, default=str), sig["id"], _retain(now)))
    cert_id = cur.lastrowid
    c.execute("UPDATE certificate_signatures SET certificate_id = ? WHERE id = ?", (cert_id, sig["id"]))
    log_event(c, uid, "certificate_issued", None,
              {"certificate_id": cert_id, "half": ADULT_HALF, "form": ADULT_FORM, "control_number": number})
    return certificate_view(c, cert_id)


def certificate_view(c, cert_id: int) -> Optional[dict]:
    r = c.execute("SELECT * FROM certificates WHERE id = ?", (cert_id,)).fetchone()
    if not r:
        return None
    return {
        "id": r["id"], "teen_user_id": r["teen_user_id"], "half": r["half"], "kind": r["kind"],
        "control_number": r["control_number"], "replaces_number": r["replaces_number"],
        "status": r["status"], "issued_at": r["issued_at"], "issue_date": r["issue_date"],
        "reported_at": r["reported_at"], "report_file": r["report_file"],
        "void_code": r["void_code"], "void_reason": r["void_reason"], "voided_at": r["voided_at"],
        "fields": json.loads(r["fields_json"]),
    }


def certificates_for(c, teen_user_id: int) -> list[dict]:
    return [certificate_view(c, r[0]) for r in c.execute(
        "SELECT id FROM certificates WHERE teen_user_id = ? ORDER BY id", (teen_user_id,)).fetchall()]


def status_for(c, teen_user_id: int) -> dict:
    sync_course_completions(c, teen_user_id)
    halves = {}
    for half in HALVES:
        cur = _current_certificate(c, teen_user_id, half)
        pending = c.execute("SELECT id, kind, signed_at FROM certificate_signatures WHERE teen_user_id = ? "
                            "AND half = ? AND certificate_id IS NULL ORDER BY id DESC LIMIT 1",
                            (teen_user_id, half)).fetchone()
        elig = ELIGIBILITY[half](c, teen_user_id)
        halves[half] = {
            "eligible": elig["eligible"], "missing": elig["missing"],
            "certificate": ({"id": cur["id"], "control_number": cur["control_number"],
                             "issue_date": cur["issue_date"], "kind": cur["kind"]} if cur else None),
            "pending_signature_id": pending["id"] if pending else None,
        }
    comp = {r[0]: r[1] for r in c.execute(
        "SELECT kind, completed_at FROM course_completions WHERE teen_user_id = ?", (teen_user_id,))}
    return {"teen_user_id": teen_user_id, "halves": halves, "completions": comp,
            "withheld": _unpaid_obligation(c, teen_user_id), "email_enabled": email_enabled(),
            "control_number": student_control_number(c, teen_user_id)}


# ---------------------------------------------------------------- Versa CSV

def _clean(v: Any) -> str:
    """No commas anywhere in the data [UPL]; collapse whitespace."""
    return re.sub(r"\s+", " ", str(v if v is not None else "").replace(",", " ")).strip()


def _adult_cert_row(r: sqlite3.Row, f: dict, *, void: bool) -> dict:
    """Versa ADE row [UPL]: Record Type ADE, Course Type ONLINE ADULT,
    Classroom Hours 6, in-car fields blank, the instructor's TDLR licence."""
    s, ins, p = f.get("student") or {}, f.get("instructor") or {}, f.get("provider") or {}
    last = s.get("last") or ""
    if s.get("suffix"):
        last = f"{last} {s['suffix']}"
    row = {k: "" for k in VERSA_COLUMNS}
    row.update({
        "Record Type": ADULT_RECORD_TYPE, "Certificate Type": ADULT_CERTIFICATE_TYPE,
        "CertNo": str(r["control_number"]), "Provider Number": p.get("license_number") or _license_number() or "",
        "Course Type": ADULT_COURSE_TYPE,
        "LNAME": last, "FNAME": s.get("first") or "", "MINITIAL": s.get("middle_initial") or "",
        "DOB": mdy(s.get("dob")), "Gender": s.get("sex") or "",
        "Classroom Hours": str(f.get("classroom_hours", ADULT_CLASSROOM_HOURS)),
        "Classroom Completion Date": mdy(f.get("classroom_completion_date")),
        "Cert. Issue Date": mdy(r["issue_date"]),
        "Instructor Last Name": ins.get("last") or "", "Instructor First Name": ins.get("first") or "",
        "Instructor License Number": ins.get("license_number") or "",
    })
    if void:
        row["Void Code"] = r["void_code"] or ""
    return {k: _clean(v) for k, v in row.items()}


def _cert_row(c, r: sqlite3.Row, *, void: bool = False) -> dict:
    f = json.loads(r["fields_json"])
    if r["half"] == ADULT_HALF:
        return _adult_cert_row(r, f, void=void)
    p = f.get("provider") or {}
    s = f.get("student") or {}
    ins = f.get("instructor") or {}
    half, kind = r["half"], r["kind"]
    lic = p.get("license_number") or _license_number()
    last = s.get("last") or ""
    if s.get("suffix"):
        last = f"{last} {s['suffix']}"
    row = {k: "" for k in VERSA_COLUMNS}
    row.update({
        "Record Type": RECORD_TYPES[half],
        "Certificate Type": CERTIFICATE_TYPE,
        "CertNo": str(r["control_number"]),
        "Provider Number": lic or "",
        "Course Type": COURSE_TYPE,
        "LNAME": last, "FNAME": s.get("first") or "", "MINITIAL": s.get("middle_initial") or "",
        "DOB": mdy(s.get("dob")), "Gender": s.get("sex") or "",
        "Classroom Hours": str(f.get("classroom_hours", "")),
        "Classroom Completion Date": mdy(f.get("classroom_completion_date")),
        "Cert. Issue Date": mdy(r["issue_date"]),
        "Instructor Last Name": ins.get("last") or "", "Instructor First Name": ins.get("first") or "",
        "Instructor License Number": ins.get("dl_number") or "",
    })
    if half == "license":
        row["7Hrs_Observation Hours"] = str(f.get("observation_hours", ""))
        row["7Hrs_Behind_The_Wheel Hours"] = str(f.get("btw_hours", ""))
        row["Laboratory Completion Date "] = mdy(f.get("incar_completion_date"))
    if kind == "transfer":
        row["Void Code"] = "TR"
    if kind == "duplicate":
        row["Void Code"] = "DU"
        row["Replaced Certificate Number"] = str(r["replaces_number"] or "")
    if void:
        row["Void Code"] = r["void_code"] or ""
    return {k: _clean(v) for k, v in row.items()}


def _number_void_row(n: sqlite3.Row) -> dict:
    row = {k: "" for k in VERSA_COLUMNS}
    adult_pool = n["pool"] == "adult"
    row.update({"Record Type": ADULT_RECORD_TYPE if adult_pool else "FLLO",
                "Certificate Type": ADULT_CERTIFICATE_TYPE if adult_pool else CERTIFICATE_TYPE,
                "CertNo": str(n["number"]),
                "Provider Number": _license_number() or "", "Void Code": n["void_code"] or "NI"})
    return {k: _clean(v) for k, v in row.items()}


def _license_number() -> Optional[str]:
    try:
        from backend.provider_info import provider
        return provider().get("tdlr_license_number")
    except Exception:
        return None


_DATE_RX = re.compile(r"^(0[1-9]|1[0-2])/(0[1-9]|[12][0-9]|3[01])/[0-9]{4}$")


def validate_versa_row(row: dict, today: Optional[date] = None) -> list[str]:
    """Every check the upload guide / template validations imply [UPL].
    Returns problems; an empty list means Versa should accept the row."""
    today = today or tx_today()
    errs: list[str] = []
    for k in VERSA_COLUMNS:
        if "," in (row.get(k) or ""):
            errs.append(f"{k}: contains a comma")
    rt, vc = row.get("Record Type"), row.get("Void Code") or ""
    if rt not in ("FLLO", "FDLO", ADULT_RECORD_TYPE):
        errs.append("Record Type: must be FLLO, FDLO or ADE")
    if rt == ADULT_RECORD_TYPE:
        if row.get("Certificate Type") not in ("ADE", "ADEE"):
            errs.append("Certificate Type: must be ADE or ADEE for the adult course")
    elif row.get("Certificate Type") not in ("DE", "DEE"):
        errs.append("Certificate Type: must be DE or DEE for a teen course")
    if not _NUM_RX.match(row.get("CertNo") or ""):
        errs.append("CertNo: 6-8 digits, no leading zero, no prefix")
    if not re.match(r"^C[0-9]+$", row.get("Provider Number") or ""):
        errs.append("Provider Number: TDLR licence number with the leading C")
    if vc and vc not in VOID_CODES:
        errs.append("Void Code: must be DU, NI, OS or TR")
    if vc == "NI":
        return errs
    for k in ("Course Type", "LNAME", "FNAME", "DOB", "Gender", "Classroom Hours", "Cert. Issue Date",
              "Instructor Last Name", "Instructor First Name", "Instructor License Number"):
        if not row.get(k):
            errs.append(f"{k}: required")
    if row.get("Course Type") and row["Course Type"] not in COURSE_TYPES:
        errs.append("Course Type: not an allowed value")
    if row.get("Gender") and row["Gender"] not in ("M", "F"):
        errs.append("Gender: must be M or F")
    if row.get("MINITIAL") and not re.match(r"^[A-Za-z]$", row["MINITIAL"]):
        errs.append("MINITIAL: one letter")
    for k in ("DOB", "Classroom Completion Date", "Laboratory Completion Date ", "Cert. Issue Date"):
        v = row.get(k) or ""
        if v and not _DATE_RX.match(v):
            errs.append(f"{k}: must be mm/dd/yyyy")
        elif v:
            try:
                d = datetime.strptime(v, "%m/%d/%Y").date()
                if d > today:
                    errs.append(f"{k}: in the future")
                if k == "DOB" and (today.year - d.year) > 99:
                    errs.append("DOB: older than 99 years")
            except ValueError:
                errs.append(f"{k}: not a real date")
    hours = row.get("Classroom Hours") or ""
    obs, btw = row.get("7Hrs_Observation Hours") or "", row.get("7Hrs_Behind_The_Wheel Hours") or ""
    lab = row.get("Laboratory Completion Date ") or ""
    if rt == ADULT_RECORD_TYPE:
        if vc in ("TR", "OS"):
            errs.append("ADE: transfer / out-of-state codes do not apply")
        if row.get("Course Type") and row["Course Type"] != ADULT_COURSE_TYPE:
            errs.append("Course Type: ONLINE ADULT for this course")
        if hours != str(ADULT_CLASSROOM_HOURS):
            errs.append("Classroom Hours: 6 for the adult course")
        if obs or btw or lab:
            errs.append("ADE: leave observation / behind-the-wheel / lab date blank")
        if not row.get("Classroom Completion Date"):
            errs.append("Classroom Completion Date: required")
    elif vc == "TR":
        if rt != "FDLO":
            errs.append("TR: transfers use the FDLO record")
        if not hours.isdigit() or not (6 <= int(hours) < CLASSROOM_HOURS_FULL):
            errs.append("Classroom Hours: transfer needs at least 6 and less than the full course")
        if obs not in ("", "0") or btw not in ("", "0") or lab:
            errs.append("PTDE driving hours are not transferable: 0 hours, no lab date")
    elif rt == "FLLO":
        if hours != str(CLASSROOM_HOURS_MODULE_ONE):
            errs.append("Classroom Hours: 6 for a learner-licence (FLLO) record")
        if obs or btw or lab:
            errs.append("FLLO: leave observation / behind-the-wheel / lab date blank")
        if not row.get("Classroom Completion Date"):
            errs.append("Classroom Completion Date: required")
    elif rt == "FDLO":
        if hours not in ("24", "32"):
            errs.append("Classroom Hours: 24 or 32 for a completed course")
        if obs != "7" or btw != "7":
            errs.append("FDLO: 7 observation and 7 behind-the-wheel hours")
        if not lab:
            errs.append("Laboratory Completion Date: required on FDLO")
        if not row.get("Classroom Completion Date"):
            errs.append("Classroom Completion Date: required")
    if vc == "DU" and not _NUM_RX.match(row.get("Replaced Certificate Number") or ""):
        errs.append("Replaced Certificate Number: required for DU")
    return errs


def versa_file_name(c, license_number: str, on: Optional[date] = None) -> str:
    """<licence#><mmddyyyy>.csv, then A, B, ... for more files that day [UPL]."""
    on = on or tx_today()
    base = f"{license_number}{on.strftime('%m%d%Y')}"
    used = {r[0] for r in c.execute("SELECT file_name FROM versa_exports WHERE file_name LIKE ?", (base + "%",))}
    if f"{base}.csv" not in used:
        return f"{base}.csv"
    for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        if f"{base}{ch}.csv" not in used:
            return f"{base}{ch}.csv"
    raise ValueError("too many files today")


def build_versa_export(c, record_type: str, start: Optional[str], end: Optional[str], *,
                       include_reported: bool = False, today: Optional[date] = None) -> dict:
    """Rows for halves issued (and voids made) in [start, end]. Rows that fail
    validation are left out and listed in `rejected` - one bad row would make
    Versa reject the whole file."""
    if record_type not in ("FLLO", "FDLO", ADULT_RECORD_TYPE):
        raise ValueError("record_type must be FLLO, FDLO or ADE")
    half = {"FLLO": "learner", "FDLO": "license", ADULT_RECORD_TYPE: ADULT_HALF}[record_type]
    start = start or "0000-01-01"
    end = end or "9999-12-31"
    items, rows, rejected = [], [], []
    rep = "" if include_reported else " AND reported_at IS NULL"
    for r in c.execute(f"SELECT * FROM certificates WHERE half = ? AND status IN ('issued', 'superseded') "
                       f"AND issue_date BETWEEN ? AND ?{rep} "
                       "ORDER BY control_number, id", (half, start, end)).fetchall():
        row = _cert_row(c, r)
        errs = validate_versa_row(row, today)
        (rejected.append({"type": "cert", "id": r["id"], "CertNo": row["CertNo"], "errors": errs})
         if errs else (rows.append(row), items.append({"type": "cert", "id": r["id"]})))
    vrep = "" if include_reported else " AND void_reported_at IS NULL"
    for r in c.execute(f"SELECT * FROM certificates WHERE half = ? AND status = 'void' AND voided_at IS NOT NULL "
                       f"AND substr(voided_at,1,10) BETWEEN ? AND ?{vrep} ORDER BY control_number",
                       (half, start, end)).fetchall():
        row = _cert_row(c, r, void=True)
        errs = validate_versa_row(row, today)
        (rejected.append({"type": "cert_void", "id": r["id"], "CertNo": row["CertNo"], "errors": errs})
         if errs else (rows.append(row), items.append({"type": "cert_void", "id": r["id"]})))
    if record_type in ("FLLO", ADULT_RECORD_TYPE):
        pool = "adult" if record_type == ADULT_RECORD_TYPE else "teen"
        for n in c.execute(f"SELECT * FROM certificate_numbers WHERE status = 'void' AND void_code = 'NI' "
                           f"AND pool = ? AND substr(voided_at,1,10) BETWEEN ? AND ?{vrep} ORDER BY number",
                           (pool, start, end)).fetchall():
            row = _number_void_row(n)
            errs = validate_versa_row(row, today)
            (rejected.append({"type": "number_void", "id": n["number"], "CertNo": row["CertNo"], "errors": errs})
             if errs else (rows.append(row), items.append({"type": "number_void", "id": n["number"]})))
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=VERSA_COLUMNS, lineterminator="\r\n", quoting=csv.QUOTE_MINIMAL)
    w.writeheader()
    w.writerows(rows)
    return {"record_type": record_type, "rows": rows, "items": items, "rejected": rejected,
            "csv": buf.getvalue()}


def create_versa_export(c, record_type: str, start: Optional[str], end: Optional[str], *,
                        actor_id: Optional[int], include_reported: bool = False) -> dict:
    lic = _license_number()
    if not lic:
        raise CertError(409, "no_tdlr_license_number")
    data = build_versa_export(c, record_type, start, end, include_reported=include_reported)
    if not data["rows"]:
        return {"export_id": None, "file_name": None, "row_count": 0, "rejected": data["rejected"]}
    name = versa_file_name(c, lic)
    now = _iso(_now())
    cur = c.execute("INSERT INTO versa_exports (file_name, record_type, range_start, range_end, generated_at, "
                    "generated_by, row_count, items_json, rejected_json, csv_text) VALUES (?,?,?,?,?,?,?,?,?,?)",
                    (name, record_type, start, end, now, actor_id, len(data["rows"]),
                     json.dumps(data["items"]), json.dumps(data["rejected"]), data["csv"]))
    from backend.compliance.audit import log_event
    log_event(c, actor_id, "versa_export_generated", None,
              {"export_id": cur.lastrowid, "file_name": name, "rows": len(data["rows"]),
               "rejected": len(data["rejected"])})
    return {"export_id": cur.lastrowid, "file_name": name, "row_count": len(data["rows"]),
            "rejected": data["rejected"]}


def mark_export_uploaded(c, export_id: int, actor_id: Optional[int]) -> dict:
    """Admin confirms the file was accepted in Versa: stamp reported_at."""
    ex = c.execute("SELECT * FROM versa_exports WHERE id = ?", (export_id,)).fetchone()
    if not ex:
        raise LookupError("export not found")
    if ex["uploaded_at"]:
        return {"export_id": export_id, "already": True}
    now = _iso(_now())
    for it in json.loads(ex["items_json"]):
        if it["type"] == "cert":
            c.execute("UPDATE certificates SET reported_at = ?, report_file = ? WHERE id = ? AND reported_at IS NULL",
                      (now, ex["file_name"], it["id"]))
        elif it["type"] == "cert_void":
            c.execute("UPDATE certificates SET void_reported_at = ?, void_report_file = ? WHERE id = ?",
                      (now, ex["file_name"], it["id"]))
        else:
            c.execute("UPDATE certificate_numbers SET void_reported_at = ?, void_report_file = ? WHERE number = ?",
                      (now, ex["file_name"], it["id"]))
    c.execute("UPDATE versa_exports SET uploaded_at = ?, uploaded_by = ? WHERE id = ?", (now, actor_id, export_id))
    from backend.compliance.audit import log_event
    log_event(c, actor_id, "versa_reported", None, {"export_id": export_id, "file_name": ex["file_name"]})
    return {"export_id": export_id, "uploaded_at": now}


def overdue_unreported(c, today: Optional[date] = None) -> list[dict]:
    """Anything issued/voided more than 15 calendar days ago and not yet
    reported in Versa [TAC81(g)]."""
    today = today or tx_today()
    cutoff = (today - timedelta(days=REPORT_DEADLINE_DAYS)).isoformat()
    out = []
    for r in c.execute("SELECT id, half, control_number, issue_date FROM certificates "
                       "WHERE reported_at IS NULL AND status != 'void' AND issue_date < ? ORDER BY issue_date", (cutoff,)):
        out.append({"type": "certificate", "id": r[0], "record_type": RECORD_TYPES[r[1]],
                    "control_number": r[2], "date": r[3],
                    "days": (today - date.fromisoformat(r[3])).days})
    for r in c.execute("SELECT id, half, control_number, voided_at FROM certificates WHERE status = 'void' "
                       "AND void_reported_at IS NULL AND substr(voided_at,1,10) < ?", (cutoff,)):
        out.append({"type": "certificate_void", "id": r[0], "record_type": RECORD_TYPES[r[1]],
                    "control_number": r[2], "date": r[3][:10],
                    "days": (today - date.fromisoformat(r[3][:10])).days})
    for r in c.execute("SELECT number, voided_at FROM certificate_numbers WHERE status = 'void' "
                       "AND void_reported_at IS NULL AND substr(voided_at,1,10) < ?", (cutoff,)):
        out.append({"type": "number_void", "id": r[0], "record_type": "FLLO", "control_number": r[0],
                    "date": r[1][:10], "days": (today - date.fromisoformat(r[1][:10])).days})
    return out


# ---------------------------------------------------------------- rendering

def _e(v: Any) -> str:
    return html.escape("" if v is None else str(v))


def _box(checked: bool) -> str:
    return "&#9746;" if checked else "&#9744;"   # ballot box with X / empty


def render_certificate_html(cert: dict) -> str:
    """HTML fragment for one half, in DEE-964 field order (as far as TDLR's
    public material describes it - see module docstring). Plain black on white,
    no logo, no colour; classes are styled by certificate.html / the document
    wrapper below."""
    if cert.get("half") == ADULT_HALF:
        return render_adult_certificate_html(cert)
    f = cert["fields"]
    s, p, i = f.get("student", {}), f.get("provider", {}), f.get("instructor", {})
    sig = f.get("signature", {})
    cc = f.get("tdlr_complaint_contact", {})
    is_license = cert["half"] == "license"
    void = cert["status"] == "void"
    rows = []

    def field(label: str, value: Any, wide: bool = False) -> str:
        return (f'<div class="dee-field{" dee-wide" if wide else ""}"><span class="dee-label">{_e(label)}</span>'
                f'<span class="dee-value">{_e(value) if value not in (None, "") else "&nbsp;"}</span></div>')

    rows.append('<div class="dee-head">'
                '<div class="dee-agency">TEXAS DEPARTMENT OF LICENSING AND REGULATION<br>'
                'DRIVER EDUCATION CERTIFICATE OF COMPLETION &middot; DEE-964</div>'
                f'<div class="dee-control">No. <strong>{_e(cert["control_number"])}</strong></div></div>')
    rows.append(f'<div class="dee-half-title">{_e(f.get("half_title"))}</div>')
    if void:
        rows.append(f'<div class="dee-void">VOID &middot; {_e(cert.get("void_code"))}</div>')
    rows.append('<div class="dee-boxes">'
                f'<span>{_box(f.get("driver_education_provider"))} Driver Education Provider</span>'
                f'<span>{_box(f.get("parent_taught_course"))} Parent Taught Course</span>'
                f'<span>{_box(f.get("transfer"))} Transfer</span></div>')
    rows.append(field("Duplicate of certificate no.", f.get("duplicate_of")))
    rows.append('<div class="dee-grid">'
                + field("Student last name", (s.get("last") or "") + (f' {s["suffix"]}' if s.get("suffix") else ""))
                + field("First name", s.get("first"))
                + field("Middle initial", s.get("middle_initial"))
                + field("Date of birth", mdy(s.get("dob")))
                + field("Gender", s.get("sex")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Classroom hours" + (" (transfer)" if f.get("transfer") else ""), f.get("classroom_hours"))
                + field("Classroom completion date", mdy(f.get("classroom_completion_date"))) + "</div>")
    if is_license:
        rows.append('<div class="dee-grid">'
                    + field("In-car observation hours", f.get("observation_hours"))
                    + field("Behind-the-wheel hours", f.get("btw_hours"))
                    + field("In-car (laboratory) completion date", mdy(f.get("incar_completion_date"))) + "</div>")
        if f.get("practice_30h_certified"):
            rows.append('<p class="dee-statement">The parent or legal guardian certifies that the student has '
                        'completed at least 30 hours of behind-the-wheel practice, including at least 10 hours '
                        'at night, in addition to the instruction above.</p>')
    rows.append('<div class="dee-grid">'
                + field("Driver education provider (as licensed)", p.get("licensed_name"), wide=True)
                + field("Provider licence no.", p.get("license_number"))
                + field("Provider owner or owner's designee", p.get("owner_or_designee")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Parent-taught instructor", i.get("name"), wide=True)
                + field("Instructor driver licence no.", i.get("dl_number"))
                + field("Relationship", i.get("relationship")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Instructor signature (electronic)", f"/s/ {sig.get('typed_name', '')}", wide=True)
                + field("Date signed", mdy((sig.get("signed_at") or "")[:10]))
                + field("Date issued", mdy(f.get("issue_date"))) + "</div>")
    if is_license:
        rows.append('<div class="dee-grid">'
                    + field("Road rules exam score", None) + field("Road signs exam score", None) + "</div>")
    rows.append('<p class="dee-legal">This certificate is a government record (Texas Penal Code &sect;37.01). '
                'Altering it or using it falsely is a crime.</p>')
    if cc:
        rows.append('<p class="dee-complaint">Complaints about this driver education provider: '
                    f'{_e(cc.get("name"))}, {_e(cc.get("mail"))}; toll-free {_e(cc.get("phone_toll_free"))}; '
                    f'{_e(cc.get("phone_local"))}; {_e(cc.get("web"))}</p>')
    return f'<section class="dee964{" dee-is-void" if void else ""}" aria-label="DEE-964">{"".join(rows)}</section>'


def render_adult_certificate_html(cert: dict) -> str:
    """ADEE-1317, single part: plain black on white, no logo, no colour [FAQ]."""
    f = cert["fields"]
    s, p, i = f.get("student", {}), f.get("provider", {}), f.get("instructor", {})
    sig, cc = f.get("signature", {}), f.get("tdlr_complaint_contact", {})
    void = cert["status"] == "void"

    def field(label: str, value: Any, wide: bool = False) -> str:
        return (f'<div class="dee-field{" dee-wide" if wide else ""}"><span class="dee-label">{_e(label)}</span>'
                f'<span class="dee-value">{_e(value) if value not in (None, "") else "&nbsp;"}</span></div>')

    rows = ['<div class="dee-head"><div class="dee-agency">TEXAS DEPARTMENT OF LICENSING AND REGULATION<br>'
            'ADULT DRIVER EDUCATION CERTIFICATE OF COMPLETION &middot; ADEE-1317</div>'
            f'<div class="dee-control">No. <strong>{_e(cert["control_number"])}</strong></div></div>']
    if void:
        rows.append(f'<div class="dee-void">VOID &middot; {_e(cert.get("void_code"))}</div>')
    rows.append('<div class="dee-grid">'
                + field("Student last name", (s.get("last") or "") + (f' {s["suffix"]}' if s.get("suffix") else ""))
                + field("First name", s.get("first")) + field("Middle initial", s.get("middle_initial"))
                + field("Date of birth", mdy(s.get("dob"))) + field("Gender", s.get("sex")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Course", "Six-hour adult driver education, online", wide=True)
                + field("Classroom hours", f.get("classroom_hours"))
                + field("Course completion date", mdy(f.get("classroom_completion_date"))) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Road signs exam", f.get("road_signs_score"))
                + field("Road rules exam", f.get("road_rules_score")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Driver education provider (as licensed)", p.get("licensed_name"), wide=True)
                + field("Provider licence no.", p.get("license_number")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Licensed instructor", i.get("name"), wide=True)
                + field("Instructor TDLR licence no.", i.get("license_number")) + "</div>")
    rows.append('<div class="dee-grid">'
                + field("Instructor signature (electronic)", f"/s/ {sig.get('typed_name', '')}", wide=True)
                + field("Date signed", mdy((sig.get("signed_at") or "")[:10]))
                + field("Date issued", mdy(f.get("issue_date"))) + "</div>")
    rows.append('<p class="dee-legal">This certificate is a government record (Texas Penal Code &sect;37.01). '
                'Altering it or using it falsely is a crime.</p>')
    if cc:
        rows.append('<p class="dee-complaint">Complaints about this driver education provider: '
                    f'{_e(cc.get("name"))}, {_e(cc.get("mail"))}; toll-free {_e(cc.get("phone_toll_free"))}; '
                    f'{_e(cc.get("phone_local"))}; {_e(cc.get("web"))}</p>')
    return f'<section class="dee964{" dee-is-void" if void else ""}" aria-label="ADEE-1317">{"".join(rows)}</section>'


CERT_DOCUMENT_CSS = """
body{margin:0;background:#fff;color:#000;font-family:'Manrope',system-ui,sans-serif}
.dee964{max-width:780px;margin:24px auto;padding:24px;border:1px solid #000;font-size:12px;line-height:1.4}
.dee-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;font-weight:700}
.dee-control{font-size:16px;white-space:nowrap}
.dee-half-title{text-align:center;font-weight:700;font-size:14px;margin:12px 0;letter-spacing:.08em}
.dee-void{text-align:center;font-weight:700;font-size:18px;border:2px solid #000;margin:8px 0;padding:4px}
.dee-boxes{display:flex;gap:20px;margin:8px 0}
.dee-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px 12px;margin:8px 0}
.dee-field{display:flex;flex-direction:column;border-bottom:1px solid #000;padding-bottom:2px}
.dee-wide{grid-column:span 2}
.dee-label{font-size:10px;text-transform:uppercase}
.dee-value{font-size:13px;min-height:16px}
.dee-statement,.dee-legal,.dee-complaint{margin:8px 0}
.dee-complaint{font-weight:700}
@media print{.dee964{border:0;margin:0}}
"""


def render_document(cert: dict) -> str:
    """Standalone printable / PDF-ready document (print to PDF from the browser)."""
    return ("<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">"
            f"<title>{_e(cert['fields'].get('form') or 'DEE-964')} {_e(cert['control_number'])}</title>"
            "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\">"
            f"<style>{CERT_DOCUMENT_CSS}</style></head><body>{render_certificate_html(cert)}</body></html>")


# ---------------------------------------------------------------- email (off by default)

def email_enabled() -> bool:
    """Emailing certificates is an open "Ask TDLR" item (the FAQ neither allows
    nor forbids it), so it is off unless GOODLANE_CERT_EMAIL=1."""
    return os.environ.get("GOODLANE_CERT_EMAIL", "").strip() == "1"


# ---------------------------------------------------------------- routes

class SignIn(BaseModel):
    teen_user_id: int
    half: str = Field(pattern="^(learner|license)$")
    kind: str = Field(default="original", pattern="^(original|duplicate|transfer)$")
    typed_name: str = Field(min_length=2, max_length=120)
    consent: bool
    lang: str = Field(default="en", pattern="^(en|es)$")
    reason: Optional[str] = Field(default=None, max_length=300)


class ImportIn(BaseModel):
    first: str = Field(min_length=6, max_length=8)
    last: str = Field(min_length=6, max_length=8)
    pool: str = Field(default="teen", pattern="^(teen|adult)$")   # DE-964 or ADE-1317 numbers
    purchased_on: Optional[str] = Field(default=None, max_length=10)
    reference: Optional[str] = Field(default=None, max_length=80)


class VoidIn(BaseModel):
    code: str = Field(min_length=2, max_length=2)
    reason: str = Field(min_length=3, max_length=300)


class HoldIn(BaseModel):
    teen_user_id: int
    note: str = Field(min_length=3, max_length=300)


class ExportIn(BaseModel):
    record_type: str = Field(pattern="^(FLLO|FDLO|ADE)$")
    start: Optional[str] = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    end: Optional[str] = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    include_reported: bool = False


def _http(e: Exception) -> HTTPException:
    if isinstance(e, CertError):
        return HTTPException(e.status, detail={"error": e.code, **e.extra})
    if isinstance(e, LookupError):
        return HTTPException(404, detail={"error": str(e)})
    return HTTPException(422, detail={"error": str(e)})


def _txn(c):
    class _T:
        def __enter__(self):
            c.execute("BEGIN IMMEDIATE")
            return c

        def __exit__(self, et, ev, tb):
            c.execute("COMMIT" if et is None else "ROLLBACK")
            return False
    return _T()


def build_router(require_user, require_admin, db_factory, client_ip: Callable[[Request], str]) -> APIRouter:
    """Fresh router per app instance (tests re-import main with a new DB)."""
    r = APIRouter()

    def _can_view(c, user, teen_user_id: int) -> bool:
        return (user["role"] == "admin" or user["id"] == teen_user_id
                or _is_parent_of(c, user["id"], teen_user_id))

    @r.get("/api/certificates/status")
    def get_status(teen_user_id: Optional[int] = None, user=Depends(require_user)):
        with db_factory() as c:
            if teen_user_id is None:
                if user["role"] == "parent":
                    teens = _teens_for_parent(c, user["id"])
                    with _txn(c):
                        return {"teens": [status_for(c, t) for t in teens],
                                "consent_text": CONSENT_TEXT}
                teen_user_id = user["id"]
            if not _can_view(c, user, teen_user_id):
                raise HTTPException(404, "Not found")
            with _txn(c):
                out = status_for(c, teen_user_id)
            out["consent_text"] = CONSENT_TEXT
            return out

    @r.post("/api/certificates/sign")
    def sign(payload: SignIn, request: Request, user=Depends(require_user)):
        with db_factory() as c:
            try:
                with _txn(c):
                    res = sign_and_issue(c, teen_user_id=payload.teen_user_id, half=payload.half,
                                         signer=user, typed_name=payload.typed_name, consent=payload.consent,
                                         ip=client_ip(request), user_agent=request.headers.get("user-agent"),
                                         lang=payload.lang, kind=payload.kind, reason=payload.reason)
            except (CertError, ValueError, LookupError) as e:
                raise _http(e)
        return res

    @r.get("/api/certificates/{cert_id}")
    def get_cert(cert_id: int, user=Depends(require_user)):
        with db_factory() as c:
            cert = certificate_view(c, cert_id)
            if not cert or not _can_view(c, user, cert["teen_user_id"]):
                raise HTTPException(404, "Not found")
        return {**cert, "html": render_certificate_html(cert)}

    @r.get("/api/certificates/{cert_id}/document")
    def get_document(cert_id: int, user=Depends(require_user)):
        with db_factory() as c:
            cert = certificate_view(c, cert_id)
            if not cert or not _can_view(c, user, cert["teen_user_id"]):
                raise HTTPException(404, "Not found")
            from backend.compliance.audit import log_event
            log_event(c, cert["teen_user_id"], "certificate_downloaded", None,
                      {"certificate_id": cert_id, "by": user["id"]})
        return HTMLResponse(render_document(cert), headers={
            "Content-Disposition": f'inline; filename="{cert["fields"].get("form") or "DEE-964"}-{cert["control_number"]}-{cert["half"]}.html"',
            "Cache-Control": "no-store"})

    @r.post("/api/certificates/{cert_id}/email")
    def email_cert(cert_id: int, user=Depends(require_user)):
        if not email_enabled():
            raise HTTPException(404, "Not found")
        with db_factory() as c:
            cert = certificate_view(c, cert_id)
            if not cert or not (user["role"] == "admin" or _is_parent_of(c, user["id"], cert["teen_user_id"])):
                raise HTTPException(404, "Not found")
            from backend.mailer import send_email
            doc = render_document(cert)
            res = send_email(c, to=user["email"], subject=f"DEE-964 certificate {cert['control_number']}",
                             text="Your Goodlane DEE-964 certificate is attached. Print it in black and white.",
                             kind="certificate",
                             attachments=[{"filename": f"DEE-964-{cert['control_number']}.html",
                                           "content": base64.b64encode(doc.encode()).decode()}])
            from backend.compliance.audit import log_event
            log_event(c, cert["teen_user_id"], "certificate_emailed", None,
                      {"certificate_id": cert_id, "to_user": user["id"], "status": res["status"]})
        if not res["ok"]:
            raise HTTPException(502, detail={"error": "email_not_sent"})
        return {"ok": True}

    # ---------- admin ----------

    @r.get("/api/admin/certificates/inventory")
    def admin_inventory(admin=Depends(require_admin)):
        with db_factory() as c:
            return inventory_report(c)

    @r.post("/api/admin/certificates/inventory/import")
    def admin_import(payload: ImportIn, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    res = import_range(c, payload.first, payload.last, purchased_on=payload.purchased_on,
                                       reference=payload.reference, actor_id=admin["id"], pool=payload.pool)
                    res["issued_pending"] = issue_pending(c)
            except (ValueError, LookupError) as e:
                raise _http(e)
        return res

    @r.post("/api/admin/certificates/numbers/{number}/void")
    def admin_void_number(number: str, payload: VoidIn, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    return void_number(c, number, payload.code, payload.reason, admin["id"])
            except (ValueError, LookupError) as e:
                raise _http(e)

    @r.get("/api/admin/certificates")
    def admin_list(teen_user_id: Optional[int] = None, admin=Depends(require_admin)):
        with db_factory() as c:
            q = "SELECT id FROM certificates" + (" WHERE teen_user_id = ?" if teen_user_id else "") + \
                " ORDER BY id DESC LIMIT 500"
            ids = [x[0] for x in c.execute(q, (teen_user_id,) if teen_user_id else ())]
            return [certificate_view(c, i) for i in ids]

    @r.post("/api/admin/certificates/{cert_id}/void")
    def admin_void(cert_id: int, payload: VoidIn, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    return void_certificate(c, cert_id, payload.code, payload.reason, admin["id"])
            except (ValueError, LookupError) as e:
                raise _http(e)

    @r.post("/api/admin/certificates/issue-pending")
    def admin_issue_pending(admin=Depends(require_admin)):
        with db_factory() as c:
            with _txn(c):
                return {"issued": issue_pending(c)}

    @r.post("/api/admin/certificates/holds")
    def admin_hold(payload: HoldIn, admin=Depends(require_admin)):
        with db_factory() as c:
            with _txn(c):
                return {"hold_id": place_hold(c, payload.teen_user_id, payload.note, admin["id"]),
                        "reason_code": HOLD_REASON}

    @r.post("/api/admin/certificates/holds/{hold_id}/release")
    def admin_release(hold_id: int, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    release_hold(c, hold_id, admin["id"])
                    issued = issue_pending(c)
            except LookupError as e:
                raise _http(e)
        return {"ok": True, "issued_pending": issued}

    @r.get("/api/admin/certificates/overdue")
    def admin_overdue(admin=Depends(require_admin)):
        with db_factory() as c:
            return {"deadline_days": REPORT_DEADLINE_DAYS, "items": overdue_unreported(c)}

    @r.post("/api/admin/certificates/versa/preview")
    def admin_versa_preview(payload: ExportIn, admin=Depends(require_admin)):
        with db_factory() as c:
            d = build_versa_export(c, payload.record_type, payload.start, payload.end,
                                   include_reported=payload.include_reported)
            lic = _license_number()
            return {"file_name": versa_file_name(c, lic) if lic else None, "columns": VERSA_COLUMNS,
                    "row_count": len(d["rows"]), "rows": d["rows"], "rejected": d["rejected"]}

    @r.post("/api/admin/certificates/versa/export")
    def admin_versa_export(payload: ExportIn, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    return create_versa_export(c, payload.record_type, payload.start, payload.end,
                                               actor_id=admin["id"], include_reported=payload.include_reported)
            except (CertError, ValueError) as e:
                raise _http(e)

    @r.get("/api/admin/certificates/versa/exports")
    def admin_versa_list(admin=Depends(require_admin)):
        with db_factory() as c:
            return [dict(x) for x in c.execute(
                "SELECT id, file_name, record_type, range_start, range_end, generated_at, row_count, "
                "uploaded_at FROM versa_exports ORDER BY id DESC LIMIT 200")]

    @r.get("/api/admin/certificates/versa/{export_id}/download")
    def admin_versa_download(export_id: int, admin=Depends(require_admin)):
        with db_factory() as c:
            ex = c.execute("SELECT file_name, csv_text FROM versa_exports WHERE id = ?", (export_id,)).fetchone()
        if not ex:
            raise HTTPException(404, "Not found")
        return Response(ex["csv_text"].encode("utf-8"), media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{ex["file_name"]}"'})

    @r.post("/api/admin/certificates/versa/{export_id}/uploaded")
    def admin_versa_uploaded(export_id: int, admin=Depends(require_admin)):
        with db_factory() as c:
            try:
                with _txn(c):
                    return mark_export_uploaded(c, export_id, admin["id"])
            except LookupError as e:
                raise _http(e)

    return r
