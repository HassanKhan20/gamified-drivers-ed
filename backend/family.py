"""Parent-taught (PTDE) family flow: instructor eligibility, enrolment,
enrolment contract + e-signature, teen linking, cancellation and refunds.

Who's who (build contract 2026-12-16): the PARENT is the account holder, the
eligible parent-taught instructor, signs the contract and pays. The TEEN has
their own account, linked to the parent's enrolment with a single-use invite
code. A teen without a linked, *active* enrolment cannot open course content
(`billing.allowed_tracks` reads `enrollments`).

Primary sources (read 2026-12-16):
  * Tex. Educ. Code §1001.112(b): who may teach parent-taught DE, and the
    instructor's licence / conviction conditions.
  * 16 TAC §84.50: PT program (designation application, 7 + 7 + 30 h in-car).
  * 16 TAC §84.82: enrolment contract, executed before any money (a), the 18
    items of (b), copy to the signing parent (c), grievance notice (f).
    Electronic signatures per Tex. Bus. & Com. Code ch. 322.
  * TDLR sample contract DE-005-1 (Rev. 01/2026): the layout and the clauses
    quoted below (notice to parents, cancellation, termination, discontinued
    course, acknowledgment, grievance). Its student signature line is for
    students 18 or older, so a minor's contract is signed by the parent only.
  * Tex. Educ. Code §1001.401: full refund if cancelled before midnight of the
    third day, other than a Saturday, Sunday or legal holiday, after signing.
  * Tex. Educ. Code §1001.402 / 16 TAC §84.200: termination refunds by clock
    hours not provided, at most $50 admin (we keep none), paid within 30 days.

Everything that changes a record goes through audit.log_event.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from backend.compliance import config as _compliance_cfg

router = APIRouter(prefix="/api")

RETENTION_DAYS = 3 * 365 + 1          # 16 TAC §84.81: keep student records 3 years
REQUIRED_CLASSROOM_MINUTES = 1440     # 24 h classroom floor (TDLR PT pages; DE-005-1)
STATUSES = ("draft", "signed", "active", "cancelled", "refunded", "failed", "completed")

# TDLR page where the parent applies for the instructor designation (16 TAC §84.50(a)).
PT_INSTRUCTOR_URL = "https://www.tdlr.texas.gov/driver/education/parent-taught/parent-instructors.htm"

CONTRACT_VERSION = "PTDE-2026-12-19.1"
ELIGIBILITY_VERSION = "PT-ELIG-2026-12-16.1"

# Course timeline stated in the contract (16 TAC §84.82(b)(12)). The rules set
# no number; these are ours. Changing them = new CONTRACT_VERSION.
CLASSROOM_EXPECTED_DAYS = 180
COMPLETION_DEADLINE_DAYS = 730
EXTENSION_DAYS = 365
MAX_EXTENSIONS = 1

FULL_REFUND_DAYS = 14                 # decided 2026-12-15 (contract doc)
REFUND_DUE_DAYS = 30                  # EC §1001.402(b)(5); 16 TAC §84.200(c)
INVITE_TTL_DAYS = 7
STUDENT_MIN_AGE, STUDENT_MAX_AGE = 14, 17   # teen PTDE: a minor, parent signs

# Texas legal holidays for the 3-business-day cancellation window
# (EC §1001.401(1): "other than a Saturday, Sunday, or legal holiday").
# Gov't Code §662.003(a) national + (b) state holidays, plus the federally
# observed weekday when a national holiday falls on a weekend. Optional
# holidays (§662.003(c)) are not included. UPDATE THIS LIST EVERY YEAR
# (add next year by December). Counting extra days only lengthens the
# customer's window, so err on the side of including a day.
TX_LEGAL_HOLIDAYS: frozenset[date] = frozenset(date.fromisoformat(d) for d in (
    # 2026
    "2026-01-01", "2026-01-19", "2026-02-16", "2026-03-02", "2026-04-21",
    "2026-05-25", "2026-06-19", "2026-07-03", "2026-07-04", "2026-08-27",
    "2026-09-07", "2026-11-11", "2026-11-26", "2026-11-27", "2026-12-24",
    "2026-12-25", "2026-12-26",
    # 2027
    "2027-01-01", "2027-01-18", "2027-01-19", "2027-02-15", "2027-03-02",
    "2027-04-21", "2027-05-31", "2027-06-18", "2027-06-19", "2027-07-04",
    "2027-07-05", "2027-08-27", "2027-09-06", "2027-11-11", "2027-11-25",
    "2027-11-26", "2027-12-24", "2027-12-25", "2027-12-26", "2027-12-31",
))

# Tex. Educ. Code §1001.112(b)(1)(A); (B) is the designee.
RELATIONSHIPS = {
    "parent":          ("Parent", "Padre o madre"),
    "stepparent":      ("Stepparent", "Padrastro o madrastra"),
    "foster_parent":   ("Foster parent", "Padre o madre de crianza"),
    "legal_guardian":  ("Legal guardian", "Tutor legal"),
    "grandparent":     ("Grandparent", "Abuelo o abuela"),
    "step_grandparent": ("Step-grandparent", "Abuelastro o abuelastra"),
    "designee":        ("Designated instructor (TDLR form)", "Instructor designado (formulario de TDLR)"),
}
# 16 TAC §84.82(b)(18): a minor's contract carries "the printed name and
# signature of the parent or legal guardian". Other eligible instructors can
# teach but cannot sign for the student (open "Ask TDLR" item).
CONTRACT_SIGNER_RELATIONSHIPS = {"parent", "legal_guardian"}

# Eligibility attestations, one per statutory condition. Text is stored with
# the version + timestamp when the parent attests.
ATTESTATIONS: dict[str, tuple[str, str, str]] = {
    # key: (EN, ES, source)
    "license_3yr": (
        "I have held a valid driver licence for the preceding three years.",
        "He tenido una licencia de conducir válida durante los últimos tres años.",
        "EC §1001.112(b)(2)"),
    "no_suspension_3yr": (
        "In the past three years my licence has not been suspended, revoked or forfeited for an offense that involves the operation of a motor vehicle.",
        "En los últimos tres años mi licencia no ha sido suspendida, revocada ni perdida por un delito relacionado con la operación de un vehículo motorizado.",
        "EC §1001.112(b)(2)"),
    "no_cnh": (
        "I have never been convicted of criminally negligent homicide.",
        "Nunca he sido condenado(a) por homicidio por negligencia criminal.",
        "EC §1001.112(b)(3)(A)"),
    "no_dwi_7yr": (
        "I have not been convicted of driving while intoxicated in the past seven years.",
        "No he sido condenado(a) por conducir en estado de ebriedad en los últimos siete años.",
        "EC §1001.112(b)(3)(B)"),
    "moving_violations_3yr": (
        "In the preceding three years I have not been convicted of three or more moving violations (Transportation Code §542.304), including violations that resulted in a collision, or of two or more such violations that resulted in a collision.",
        "En los últimos tres años no he sido condenado(a) por tres o más infracciones de tránsito en movimiento (Código de Transporte §542.304), incluidas las que causaron un choque, ni por dos o más de esas infracciones que causaron un choque.",
        "EC §1001.112(b)(4)"),
    "no_b_restriction": (
        "My driver licence does not carry the B restriction (corrective lenses are not this restriction).",
        "Mi licencia de conducir no tiene la restricción B.",
        "TDLR parent-taught instructor page"),
    "truthful": (
        "The information I give is true. I understand DPS checks my driving record at the learner and provisional licence applications and can invalidate hours taught after I became ineligible.",
        "La información que doy es verdadera. Entiendo que el DPS revisa mi historial de manejo en las solicitudes de licencia de aprendiz y provisional y puede invalidar las horas enseñadas después de que yo dejara de ser elegible.",
        "TDLR parent-taught instructor page"),
}
DESIGNEE_ATTESTATIONS: dict[str, tuple[str, str, str]] = {
    "designee_form": (
        "A parent or legal guardian of the student, or a judge with jurisdiction over the student, has designated me on the TDLR-prescribed form.",
        "Un padre, madre o tutor legal del estudiante, o un juez con jurisdicción sobre el estudiante, me ha designado en el formulario de TDLR.",
        "EC §1001.112(b)(1)(B)(i)"),
    "designee_age_25": ("I am at least 25 years old.", "Tengo al menos 25 años.", "EC §1001.112(b)(1)(B)(ii)"),
    "designee_no_fee": ("I do not charge a fee for conducting the course.", "No cobro por impartir el curso.", "EC §1001.112(b)(1)(B)(iii)"),
    "designee_7yr": ("I have at least seven years of driving experience.", "Tengo al menos siete años de experiencia manejando.", "EC §1001.112(b)(1)(B)(iv)"),
}


# ---------- time helpers (monkeypatchable) ----------

def _now() -> datetime:
    return datetime.utcnow()


try:
    from zoneinfo import ZoneInfo
    _TX_TZ = ZoneInfo("America/Chicago")
except Exception:  # tzdata missing: fixed CST is close enough (1 h off in summer)
    _TX_TZ = timezone(timedelta(hours=-6))


def tx_date(utc_dt: datetime) -> date:
    """Calendar date in Texas (Central) for a naive-UTC timestamp."""
    return utc_dt.replace(tzinfo=timezone.utc).astimezone(_TX_TZ).date()


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


def _retain(dt: Optional[datetime] = None) -> str:
    return _iso((dt or _now()) + timedelta(days=RETENTION_DAYS))


def is_business_day(d: date) -> bool:
    return d.weekday() < 5 and d not in TX_LEGAL_HOLIDAYS


def three_day_cancel_last_day(signed_on: date) -> date:
    """Last Texas calendar date on which a cancellation still gets the
    statutory full refund: the 3rd day after signing that is not a Saturday,
    Sunday or legal holiday (cancel "before midnight" of it). EC §1001.401(1)."""
    d, n = signed_on, 0
    while n < 3:
        d += timedelta(days=1)
        if is_business_day(d):
            n += 1
    return d


def compute_refund(*, amount_paid_cents: int, signed_on: date, enrolled_on: date,
                   requested_on: date, credited_minutes: int,
                   course_completed: bool, course_failed: bool) -> dict:
    """Pure refund rule (contract §7). Dates are Texas calendar dates.

    Matches frontend/refunds.html (the published policy):
    1. Statutory 3-business-day cancellation (EC §1001.401) → full, always,
       whether the student has started, finished or failed the course.
    2. Within 14 days of enrolment and the course not finished → full. A
       course that ended in failure (3 failed attempts) is not finished.
    3. Otherwise pro rata by classroom minutes not completed, out of 1,440,
       no admin fee (EC §1001.402(b)(3) allows ≤ $50; we keep none).
    `course_failed` no longer changes the result; it is kept in the signature
    so callers and records stay explicit about the state.
    """
    if amount_paid_cents <= 0:
        return {"basis": "nothing_paid", "refund_cents": 0}
    if requested_on <= three_day_cancel_last_day(signed_on):
        return {"basis": "three_business_day", "refund_cents": amount_paid_cents}
    if course_completed:
        return {"basis": "course_completed", "refund_cents": 0}
    if (requested_on - enrolled_on).days <= FULL_REFUND_DAYS:
        return {"basis": "fourteen_day", "refund_cents": amount_paid_cents}
    done = max(0, min(int(credited_minutes), REQUIRED_CLASSROOM_MINUTES))
    cents = (amount_paid_cents * (REQUIRED_CLASSROOM_MINUTES - done) + REQUIRED_CLASSROOM_MINUTES // 2) \
        // REQUIRED_CLASSROOM_MINUTES
    return {"basis": "pro_rata", "refund_cents": int(cents)}


# ---------- schema ----------

def init_family_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS instructor_profiles (
            user_id INTEGER PRIMARY KEY,
            legal_first TEXT NOT NULL,
            legal_last TEXT NOT NULL,
            relationship TEXT NOT NULL,
            dl_number TEXT NOT NULL,
            dl_state TEXT NOT NULL,
            pt_designation_number TEXT,
            attestations_json TEXT NOT NULL,
            attestation_version TEXT NOT NULL,
            eligibility_attested_at TEXT NOT NULL,
            attested_ip TEXT,
            attested_user_agent TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
        CREATE TABLE IF NOT EXISTS enrollments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parent_user_id INTEGER NOT NULL,
            teen_user_id INTEGER,
            sku TEXT NOT NULL DEFAULT 'ptde',
            status TEXT NOT NULL DEFAULT 'draft',
            student_legal_first TEXT NOT NULL,
            student_legal_middle TEXT,
            student_legal_last TEXT NOT NULL,
            student_suffix TEXT,
            student_dob TEXT NOT NULL,
            student_sex TEXT,
            student_address_line1 TEXT NOT NULL,
            student_address_line2 TEXT,
            student_city TEXT NOT NULL,
            student_state TEXT NOT NULL,
            student_zip TEXT NOT NULL,
            student_phone TEXT NOT NULL,
            student_email TEXT,
            parent_phone TEXT,
            signed_at TEXT,
            contract_version TEXT,
            contract_language TEXT,
            contract_sha256 TEXT,
            start_date TEXT,
            classroom_end_date TEXT,
            end_date TEXT,
            extensions INTEGER NOT NULL DEFAULT 0,
            activated_at TEXT,
            ended_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (parent_user_id) REFERENCES users(id),
            FOREIGN KEY (teen_user_id) REFERENCES users(id)
        );
        CREATE INDEX IF NOT EXISTS idx_enrollments_parent ON enrollments(parent_user_id);
        CREATE INDEX IF NOT EXISTS idx_enrollments_teen ON enrollments(teen_user_id);
        CREATE TABLE IF NOT EXISTS contract_signatures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id INTEGER NOT NULL,
            signer_user_id INTEGER NOT NULL,
            signer_role TEXT NOT NULL,           -- parent (minor student)
            typed_name TEXT NOT NULL,
            consent INTEGER NOT NULL,
            signed_at TEXT NOT NULL,
            ip TEXT,
            user_agent TEXT,
            contract_version TEXT NOT NULL,
            contract_language TEXT NOT NULL,
            contract_sha256 TEXT NOT NULL,
            contract_text TEXT NOT NULL,
            email_outbox_id INTEGER,
            email_status TEXT,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id),
            FOREIGN KEY (signer_user_id) REFERENCES users(id)
        );
        CREATE INDEX IF NOT EXISTS idx_contract_sig_enr ON contract_signatures(enrollment_id);
        CREATE TABLE IF NOT EXISTS enrollment_invites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id INTEGER NOT NULL,
            code_hash TEXT NOT NULL UNIQUE,
            created_by INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used_at TEXT,
            used_by INTEGER,
            revoked_at TEXT,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
        );
        CREATE TABLE IF NOT EXISTS refunds (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id INTEGER NOT NULL,
            payment_id INTEGER,
            requested_by INTEGER NOT NULL,
            requested_at TEXT NOT NULL,
            reason TEXT,
            basis TEXT NOT NULL,
            credited_minutes INTEGER NOT NULL,
            required_minutes INTEGER NOT NULL,
            amount_paid_cents INTEGER NOT NULL,
            refund_cents INTEGER NOT NULL,
            status TEXT NOT NULL,                -- pending | paid | not_due
            due_by TEXT NOT NULL,
            paid_at TEXT,
            proof_ref TEXT,
            paid_by INTEGER,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
        );
        CREATE INDEX IF NOT EXISTS idx_refunds_enr ON refunds(enrollment_id);
        """
    )


# ---------- interface used by other workstreams (build contract) ----------

_ENR_KEYS = ("id", "status", "parent_user_id", "teen_user_id", "student_legal_first",
             "student_legal_middle", "student_legal_last", "student_suffix", "student_dob",
             "student_sex", "student_address_line1", "student_address_line2", "student_city",
             "student_state", "student_zip", "student_phone", "student_email", "signed_at",
             "contract_version", "start_date", "end_date")


def _enr_dict(row) -> dict:
    d = {k: row[k] for k in _ENR_KEYS}
    d["classroom_end_date"] = row["classroom_end_date"]
    d["extensions"] = row["extensions"]
    d["activated_at"] = row["activated_at"]
    d["contract_language"] = row["contract_language"]
    d["created_at"] = row["created_at"]
    return d


def get_enrollment_for_teen(c: sqlite3.Connection, teen_user_id: int) -> Optional[dict]:
    """The teen's enrolment (most recent linked one, any status), or None."""
    row = c.execute("SELECT * FROM enrollments WHERE teen_user_id = ? ORDER BY id DESC LIMIT 1",
                    (teen_user_id,)).fetchone()
    return _enr_dict(row) if row else None


def _profile_dict(row) -> dict:
    return {
        "parent_user_id": row["user_id"],
        "legal_first": row["legal_first"], "legal_last": row["legal_last"],
        "legal_name": f'{row["legal_first"]} {row["legal_last"]}',
        "dl_number": row["dl_number"], "dl_state": row["dl_state"],
        "relationship": row["relationship"],
        "pt_designation_number": row["pt_designation_number"],
        "eligibility_attested_at": row["eligibility_attested_at"],
    }


def get_instructor_for_teen(c: sqlite3.Connection, teen_user_id: int) -> Optional[dict]:
    enr = get_enrollment_for_teen(c, teen_user_id)
    if not enr:
        return None
    row = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?",
                    (enr["parent_user_id"],)).fetchone()
    return _profile_dict(row) if row else None


def teens_for_parent(c: sqlite3.Connection, parent_user_id: int) -> list[int]:
    return [r["teen_user_id"] for r in c.execute(
        "SELECT DISTINCT teen_user_id FROM enrollments WHERE parent_user_id = ? "
        "AND teen_user_id IS NOT NULL ORDER BY teen_user_id", (parent_user_id,)).fetchall()]


def is_parent_of(c: sqlite3.Connection, parent_user_id: int, teen_user_id: int) -> bool:
    return c.execute("SELECT 1 FROM enrollments WHERE parent_user_id = ? AND teen_user_id = ? LIMIT 1",
                     (parent_user_id, teen_user_id)).fetchone() is not None


def _audit(c, user_id: int, event: str, payload: dict) -> None:
    from backend.compliance.audit import log_event
    log_event(c, user_id, event, None, payload)


def set_enrollment_status(c: sqlite3.Connection, enrollment_id: int, status: str, reason: str) -> None:
    if status not in STATUSES:
        raise ValueError(f"unknown enrollment status {status!r}")
    row = c.execute("SELECT status, parent_user_id FROM enrollments WHERE id = ?", (enrollment_id,)).fetchone()
    if not row:
        raise ValueError(f"no enrollment {enrollment_id}")
    now = _iso(_now())
    ended = now if status in ("cancelled", "refunded", "failed", "completed") else None
    c.execute("UPDATE enrollments SET status = ?, updated_at = ?, ended_at = CASE WHEN ? = 'active' "
              "THEN NULL ELSE COALESCE(?, ended_at) END WHERE id = ?",
              (status, now, status, ended, enrollment_id))
    _audit(c, row["parent_user_id"], "enrollment_status",
           {"enrollment_id": enrollment_id, "from": row["status"], "to": status, "reason": reason})
    # Uses only the passed connection, no BEGIN/COMMIT: ENGINE calls this from
    # inside its own open transaction.


def reactivate_after_admin_reset(c: sqlite3.Connection, teen_user_id: int, reason: str) -> bool:
    """Coordinator decision 2026-12-16: when an admin resets a course-failed
    assessment because the attempt was recorded in error (reason logged), the
    teen's enrolment goes from 'failed' back to 'active'. Normal 3-failure
    outcomes are otherwise final. Returns True if an enrolment was reactivated.
    Same-connection, no transaction control (called inside ENGINE's)."""
    if not (reason or "").strip():
        raise ValueError("reason required")
    row = c.execute("SELECT id FROM enrollments WHERE teen_user_id = ? AND status = 'failed' "
                    "ORDER BY id DESC LIMIT 1", (teen_user_id,)).fetchone()
    if not row:
        return False
    set_enrollment_status(c, row["id"], "active", f"admin assessment reset: {reason.strip()}")
    _audit(c, teen_user_id, "enrollment_reactivated_after_admin_reset",
           {"enrollment_id": row["id"], "reason": reason.strip()})
    return True


# ---------- helpers ----------

def _student_age(dob: date, on: date) -> int:
    return on.year - dob.year - ((on.month, on.day) < (dob.month, dob.day))


def _email_verified(c, user_id: int) -> bool:
    cols = {r["name"] for r in c.execute("PRAGMA table_info(users)").fetchall()}
    if "email_verified_at" not in cols:
        # TODO(integration): AUTH adds users.email_verified_at. Until it
        # exists we cannot check, so we do not block signing.
        return True
    row = c.execute("SELECT email_verified_at FROM users WHERE id = ?", (user_id,)).fetchone()
    return bool(row and row["email_verified_at"])


def _norm_name(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip()).casefold()


def _require_parent_role(user) -> None:
    if user["role"] != "parent":
        raise HTTPException(status_code=403, detail={"error": "parent_account_required"})


def _own_enrollment(c, user, enrollment_id: int):
    row = c.execute("SELECT * FROM enrollments WHERE id = ?", (enrollment_id,)).fetchone()
    # Adult enrolments (sku 'adult') live in the same table but are managed by
    # backend/adult.py, never by the parent-taught routes.
    if not row or row["parent_user_id"] != user["id"] or row["sku"] == "adult":
        raise HTTPException(status_code=404, detail="Enrollment not found")
    return row


def credited_minutes(c, teen_user_id: Optional[int]) -> int:
    """Classroom minutes the server credited (timer `chapter_seconds`, the
    §84.501 source of truth), summed over chapters. compute_refund caps it at
    the 1,440-minute requirement."""
    if not teen_user_id:
        return 0
    try:
        row = c.execute("SELECT COALESCE(SUM(seconds), 0) AS s FROM chapter_seconds WHERE user_id = ?",
                        (teen_user_id,)).fetchone()
        return int(row["s"]) // 60
    except sqlite3.OperationalError:
        return 0


def _course_failed(c, teen_user_id: Optional[int], status: str) -> bool:
    if status == "failed":
        return True
    if not teen_user_id:
        return False
    try:
        from backend.compliance.assessments import course_failed  # ENGINE
        return bool(course_failed(c, teen_user_id))
    except Exception:
        return False


# ---------- contract rendering ----------

def _lessons() -> tuple[int, int, int, int]:
    """(count, total_minutes, min_lesson, max_lesson) from the §84.501 floor manifest."""
    path = Path(__file__).resolve().parent / "compliance" / "curriculum_minutes.json"
    try:
        m = json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        m = {}
    vals = [int(v) for v in m.values()] or [0]
    return len(m), sum(vals), min(vals), max(vals)


def _money(cents: int) -> str:
    return f"${cents // 100:,}.{cents % 100:02d}"


def _mdy(iso: str) -> str:
    d = date.fromisoformat(iso[:10])
    return f"{d.month:02d}/{d.day:02d}/{d.year}"


def _contract_dates(start: date, extensions: int = 0) -> dict:
    return {
        "start_date": start.isoformat(),
        "classroom_end_date": (start + timedelta(days=CLASSROOM_EXPECTED_DAYS)).isoformat(),
        "end_date": (start + timedelta(days=COMPLETION_DEADLINE_DAYS + EXTENSION_DAYS * extensions)).isoformat(),
    }


def render_contract(c, enr, lang: str = "en", on: Optional[date] = None) -> str:
    """Render the full contract text. Deterministic for a given enrolment,
    provider config, language and date: the SHA-256 of this exact string is
    what the parent signs."""
    from backend import provider_info
    from backend.billing import PLAN_CATALOG
    lang = "es" if lang == "es" else "en"
    p = provider_info.provider()
    lic_name = provider_info.licensed_name()
    tdlr = provider_info.TDLR_COMPLAINT_CONTACT
    prof = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?", (enr["parent_user_id"],)).fetchone()
    puser = c.execute("SELECT email FROM users WHERE id = ?", (enr["parent_user_id"],)).fetchone()
    if enr["signed_at"]:
        dates = {"start_date": enr["start_date"], "classroom_end_date": enr["classroom_end_date"],
                 "end_date": enr["end_date"]}
    else:
        dates = _contract_dates(on or tx_date(_now()))
    price = int(PLAN_CATALOG["ptde"]["price_cents"])
    n, total_min, lmin, lmax = _lessons()
    hours = f"{total_min / 60:.1f}"
    per_lesson = _money((price + n // 2) // n) if n else _money(price)
    student = " ".join(x for x in (enr["student_legal_first"], enr["student_legal_middle"],
                                    enr["student_legal_last"], enr["student_suffix"]) if x)
    addr = ", ".join(x for x in (enr["student_address_line1"], enr["student_address_line2"],
                                  enr["student_city"]) if x) + f', {enr["student_state"]} {enr["student_zip"]}'
    parent_name = f'{prof["legal_first"]} {prof["legal_last"]}' if prof else ""
    rel = RELATIONSHIPS.get(prof["relationship"], ("", ""))[0 if lang == "en" else 1] if prof else ""
    rep = os.environ.get("GOODLANE_PROVIDER_REP_NAME", "").strip()
    ctx = dict(p=p, lic_name=lic_name, tdlr=tdlr, student=student, addr=addr, enr=enr,
               parent_name=parent_name, rel=rel, parent_email=puser["email"] if puser else "",
               pt_no=(prof["pt_designation_number"] if prof else None), price=_money(price),
               n=n, total_min=total_min, hours=hours, lmin=lmin, lmax=lmax, per_lesson=per_lesson,
               start=_mdy(dates["start_date"]), cend=_mdy(dates["classroom_end_date"]),
               deadline=_mdy(dates["end_date"]), rep=rep, dob=_mdy(enr["student_dob"]),
               day_h=f"{_compliance_cfg.DAILY_MAX_INSTRUCTION_MINUTES / 60:g}")
    lines = (_contract_en if lang == "en" else _contract_es)(ctx)
    return "\n".join(lines).strip() + "\n"


def _provider_lines(x, en: bool) -> list[str]:
    p = x["p"]
    out = [("Provider name (as licensed): " if en else "Proveedor (nombre según la licencia): ") + x["lic_name"],
           ("TDLR licence number: " if en else "Número de licencia de TDLR: ") + (p["tdlr_license_number"] or "")]
    if p.get("address"):
        out.append(("Business address: " if en else "Dirección comercial: ") + p["address"])
    if p.get("phone"):
        out.append(("Phone: " if en else "Teléfono: ") + p["phone"])
    out.append(("Email: " if en else "Correo electrónico: ") + p["support_email"])
    out.append(("Website: " if en else "Sitio web: ") + p["website"])
    return out


def _student_lines(x, en: bool) -> list[str]:
    e = x["enr"]
    out = [("Full legal name: " if en else "Nombre legal completo: ") + x["student"],
           ("Date of birth (MM/DD/YYYY): " if en else "Fecha de nacimiento (MM/DD/AAAA): ") + x["dob"]]
    if e["student_sex"]:
        out.append(("Sex: " if en else "Sexo: ") + e["student_sex"])
    out.append(("Mailing address: " if en else "Dirección postal: ") + x["addr"])
    out.append(("Telephone: " if en else "Teléfono: ") + e["student_phone"])
    if e["student_email"]:
        out.append(("Email: " if en else "Correo electrónico: ") + e["student_email"])
    return out


def _parent_lines(x, en: bool) -> list[str]:
    e = x["enr"]
    out = [("Printed full legal name: " if en else "Nombre legal completo: ") + x["parent_name"],
           ("Relationship to the student: " if en else "Relación con el estudiante: ") + x["rel"],
           ("Email: " if en else "Correo electrónico: ") + x["parent_email"]]
    if e["parent_phone"]:
        out.append(("Phone: " if en else "Teléfono: ") + e["parent_phone"])
    if x["pt_no"]:
        out.append(("TDLR parent-taught designation / receipt number: " if en
                    else "Número de designación o recibo de TDLR (enseñanza por los padres): ") + x["pt_no"])
    return out


def _grievance(x, en: bool) -> list[str]:
    t = x["tdlr"]
    if en:
        return [f'Any grievances not resolved by the provider may be forwarded to the {t["name"]}, Driver '
                f'Education and Safety, {t["mail"]}, or by facsimile to {t["fax"]}, or electronically to: '
                f'{t["web"]}. The current telephone numbers of the department are {t["phone_toll_free"]} '
                f'or {t["phone_local"]}.']
    return [f'Cualquier queja que el proveedor no resuelva puede enviarse al Texas Department of Licensing and '
            f'Regulation (Departamento de Licencias y Regulación de Texas), Driver Education and Safety, '
            f'{t["mail"]}, por fax al {t["fax"]}, o en línea en: {t["web"]}. Los teléfonos actuales del '
            f'departamento son {t["phone_toll_free"]} o {t["phone_local"]}.']


def _contract_en(x) -> list[str]:
    p = x["p"]
    rep = (f'Signed electronically on behalf of {x["lic_name"]} by {x["rep"]}, authorized representative, '
           f'on the date the parent signs.') if x["rep"] else \
        (f'Signed electronically on behalf of {x["lic_name"]} by its authorized representative, '
         f'on the date the parent signs.')
    return [
        "DRIVER EDUCATION STUDENT ENROLLMENT CONTRACT",
        "Teen course, parent-taught (classroom online) · For a student 14 to 17 years old",
        f"Contract version {CONTRACT_VERSION} · Modeled on TDLR sample form DE-005-1 (Rev. 01/2026) · 16 TAC §84.82",
        "",
        "1. PROVIDER INFORMATION",
        *_provider_lines(x, True),
        "",
        "2. STUDENT INFORMATION",
        *_student_lines(x, True),
        "",
        "3. PARENT / LEGAL GUARDIAN AND PARENT-TAUGHT INSTRUCTOR",
        *_parent_lines(x, True),
        "",
        "4. COURSE",
        "Course: Texas Parent-Taught Driver Education, teen course (Tex. Educ. Code §1001.112; 16 TAC §84.50).",
        "Delivery method: classroom phase online and self-paced, provided by the provider; "
        "in-car phase taught by the parent-instructor.",
        f'Classroom phase: {x["n"]} lessons (chapters), {x["total_min"]:,} minutes ({x["hours"]} clock hours) in total, '
        f'which meets the Texas minimum of 24 hours (1,440 minutes). Each lesson is {x["lmin"]} to {x["lmax"]} minutes long.',
        "In-car phase: 44 clock hours given by the parent-instructor, not by the provider: 7 hours of "
        "behind-the-wheel instruction, 7 hours of in-car observation, and 30 hours of behind-the-wheel "
        "supervised practice including at least 10 hours at night. Number of in-car lessons given by the provider: 0.",
        "In-car instruction is limited to two (2) hours per day (16 TAC §84.50), and only two (2) hours of supervised practice count per day. "
        "Practice must be done with a person at least 21 years old who has held a valid driver licence for at least "
        "one year, and the 30 hours must be certified by the parent or guardian.",
        f'Daily classroom limit: no more than {x["day_h"]} hours of classroom instruction are credited per day.',
        "Before the course starts (16 TAC §84.50(a)): the parent-instructor must apply to TDLR for the Parent-Taught "
        "Driver Education Instructor Designation ($20 paid to TDLR, one application per student) at "
        f"{PT_INSTRUCTOR_URL}, and read the Parent Taught Program Guide that TDLR emails after the application.",
        "Roles and responsibilities. Provider: the online classroom course, its tests, the student's records, and "
        "the certificate once its requirements are met. Parent-instructor: stay eligible to teach, hold the TDLR "
        "designation, follow the Program Guide, teach the in-car phase, and keep and certify the driving log. "
        "Student: do their own course work and tests, and hold a learner license before any driving.",
        "",
        "5. CHARGES (ITEMIZED) AND TERMS OF PAYMENT",
        f'Course tuition (classroom phase, parent-taught): {x["price"]}',
        "Administrative expenses: $0.00",
        "Additional fees (duplicate certificate, record correction, rescheduling or any other fee): none, $0.00",
        f'Total contract charges: {x["price"]}',
        f'Rate per classroom lesson: not charged separately; the course rate of {x["price"]} covers all '
        f'{x["n"]} lessons (about {x["per_lesson"]} per lesson).',
        "Rate per in-car lesson: not applicable; the provider gives no in-car lessons and charges nothing for them.",
        f'Terms of payment: one payment of {x["price"]}, made online after this contract is signed and before the '
        "course opens. No other payment is ever due to the provider.",
        "Not charged by the provider: the Texas Department of Licensing and Regulation (TDLR) parent-taught "
        "instructor designation application fee, paid by the parent directly to TDLR, and Department of Public "
        "Safety licence fees.",
        "",
        "6. DATES",
        f'Classroom instruction begins {x["start"]} (MM/DD/YYYY), online, at any time of day the student chooses '
        f'once payment is received, and is expected to end {x["cend"]}.',
        f'All classroom instruction, make-up assignments and in-car instruction must be completed by {x["deadline"]}.',
        f"Extension: before that date the parent may ask once, in writing (the \"Request extension\" button on the "
        f"parent page or an email to {p['support_email']}), for a {EXTENSION_DAYS // 365}-year extension at no "
        "charge. The extension is granted if the enrollment is active and the student is still eligible.",
        "",
        "7. CANCELLATION AND REFUND POLICY",
        "(a) Cancellation within three business days (Tex. Educ. Code §1001.401). A full refund of all money paid "
        "is given if the contract is cancelled before midnight (Central Time) of the third day, other than a "
        "Saturday, Sunday or legal holiday, after the day it is signed, whether or not the student has started, finished or failed the course.",
        "(b) Misrepresentation. A full refund of all money paid is given if enrollment was due to misrepresentation "
        "in the provider's advertising or promotional materials, or made by an owner or employee of the provider.",
        f"(c) {FULL_REFUND_DAYS}-day refund. A full refund is given on request within {FULL_REFUND_DAYS} days of "
        "enrollment if the course is not finished. A course that ended because the student failed a test three "
        "times is not finished.",
        f"(d) After {FULL_REFUND_DAYS} days. If the student does not enter the course, withdraws, or is terminated "
        "(including after failing a test three times) before completion, refunds are based on the period of "
        "enrollment, calculated on course time in clock hours: the provider refunds the part of the tuition for the "
        "classroom time not completed, out of the 24-hour (1,440-minute) requirement. "
        f'Refund = {x["price"]} × (1,440 − minutes credited) ÷ 1,440, rounded to the nearest cent. The provider '
        "keeps no administrative expense (the law allows up to $50). There are no extra charges to refund.",
        "(e) The effective date of termination is the earliest of: the last day of attendance, if the provider "
        "terminates the enrollment; the date the provider receives written notice from the parent or student; or "
        "the 10th school day after the last day of attendance.",
        "(f) All refunds are completed before the 30th day after the effective date of termination, and a written "
        "refund request is fulfilled within thirty (30) days after it is received, to the original payment method.",
        "(g) Discontinued course. If the discontinuation of the course prevents the student from completing it, all "
        "tuition and fees paid become refundable.",
        f"(h) How to cancel: the \"Cancel enrollment\" button on the parent page, or written notice by email to "
        f"{p['support_email']}" + (f" or by mail to {p['address']}" if p.get("address") else "") +
        ". Cancelling ends access to the course.",
        "",
        "8. ATTENDANCE, MAKE-UP, GRADING AND CONDUCT",
        "Attendance: classroom time is credited only while the student is actively working in a lesson; time that is "
        "not credited must be made up. The student must assume responsibility to make up any time missed.",
        "Grading: mastery is a prerequisite to awarding a grade of 70 or above. Evidence of mastery: chapter "
        "knowledge checks, one test for each of the 12 modules and a final examination; a passing score is 70% or "
        "higher. Three failed attempts at the same test end the course (refund rule 7(d) applies).",
        "Conduct: the student may be dismissed for having someone else take the course or tests, sharing an "
        "account, or falsifying course or driving records. Falsifying driver education records may be a criminal "
        "offense. Identity checks are part of the course.",
        "Partial completion of the course does not satisfy the requirements of rule or law.",
        "",
        "9. NOTICE TO PARENTS AND GUARDIANS",
        "Texas Transportation Code §521.1601 requires an individual younger than 25 years of age to complete a "
        "driver education course. The teen course must include a minimum of 24 hours of classroom instruction, "
        "seven (7) clock hours of in-car driving instruction and seven (7) clock hours of in-car observation, and "
        "thirty (30) additional clock hours of behind-the-wheel supervised practice, including at least 10 hours of "
        "nighttime practice. The student must complete Module One before a DEE-964 certificate can be issued. "
        "Simulation hours cannot be substituted for behind-the-wheel instruction. If the student transfers to "
        "another provider, timelines may change and credits may not transfer. A licensed provider is prohibited from "
        "issuing a DEE-964 certificate if the student has not met all of the requirements for course completion, "
        "and the student should not accept a DEE-964 under such circumstances.",
        "If you have reason to believe that these minimum requirements are not being met or have a complaint, "
        "please file your complaint online at https://www.tdlr.texas.gov/complaints-and-enforcement/",
        "",
        "10. VEHICLE INSURANCE (16 TAC §84.82(b)(16))",
        "Not applicable: the provider gives no in-car instruction and provides no vehicle. In-car instruction uses a "
        "vehicle supplied by the family, which must be legally operated and insured as Texas law requires "
        "(Transportation Code, Chapter 601).",
        "",
        "11. GRIEVANCES",
        *_grievance(x, True),
        "",
        "12. ENTIRE AGREEMENT AND ACKNOWLEDGMENT",
        "This agreement constitutes the entire contract between the provider and the student, and verbal assurances "
        "or promises not contained herein shall not bind the provider or the student.",
        "I have been furnished a copy of the tuition schedule; cancellation and refund policy; and regulations "
        "pertaining to absence, grading policy, progress, and rules of operation and conduct. I have read the dates "
        "in section 6.",
        "",
        "13. ELECTRONIC SIGNATURE",
        "The parent or legal guardian signs by typing their full legal name and ticking the consent box (Tex. Bus. "
        "& Com. Code ch. 322). The provider records the date and time, IP address, browser, and the SHA-256 "
        "fingerprint of this exact text. A copy is emailed to the parent and kept in the student's record for at "
        "least three years.",
        "",
        "READ ENTIRE CONTRACT BEFORE SIGNING",
        f'Parent / legal guardian (student younger than 18): {x["parent_name"]}, signature recorded below.',
        "Student signature: not required for a student younger than 18.",
        f"Provider representative: {rep}",
    ]


def _contract_es(x) -> list[str]:
    p = x["p"]
    rep = (f'Firmado electrónicamente en nombre de {x["lic_name"]} por {x["rep"]}, representante autorizado, '
           f'en la fecha en que firma el padre o la madre.') if x["rep"] else \
        (f'Firmado electrónicamente en nombre de {x["lic_name"]} por su representante autorizado, '
         f'en la fecha en que firma el padre o la madre.')
    return [
        "CONTRATO DE INSCRIPCIÓN DEL ESTUDIANTE EN EDUCACIÓN VIAL",
        "Curso para adolescentes impartido por los padres (clases en línea) · Para un estudiante de 14 a 17 años",
        f"Versión del contrato {CONTRACT_VERSION} · Basado en el formulario de muestra DE-005-1 de TDLR (rev. 01/2026) · 16 TAC §84.82",
        "Traducción al español. Si hay diferencias, rige la versión en inglés.",
        "",
        "1. INFORMACIÓN DEL PROVEEDOR",
        *_provider_lines(x, False),
        "",
        "2. INFORMACIÓN DEL ESTUDIANTE",
        *_student_lines(x, False),
        "",
        "3. PADRE, MADRE O TUTOR LEGAL E INSTRUCTOR",
        *_parent_lines(x, False),
        "",
        "4. CURSO",
        "Curso: Educación Vial de Texas Impartida por los Padres, curso para adolescentes (Código de Educación de "
        "Texas §1001.112; 16 TAC §84.50).",
        "Modalidad: fase de clases en línea y a su propio ritmo, dada por el proveedor; fase en el carro enseñada "
        "por el padre o la madre instructor.",
        f'Fase de clases: {x["n"]} lecciones (capítulos), {x["total_min"]:,} minutos ({x["hours"]} horas reloj) en '
        f'total, lo que cumple el mínimo de Texas de 24 horas (1,440 minutos). Cada lección dura de {x["lmin"]} a '
        f'{x["lmax"]} minutos.',
        "Fase en el carro: 44 horas reloj dadas por el padre o la madre instructor, no por el proveedor: 7 horas de "
        "instrucción al volante, 7 horas de observación dentro del carro y 30 horas de práctica supervisada al "
        "volante, de las cuales al menos 10 de noche. Número de lecciones en el carro dadas por el proveedor: 0.",
        "La instrucción en el carro se limita a dos (2) horas por día (16 TAC §84.50) y solo cuentan dos (2) horas de práctica supervisada por día. La "
        "práctica debe hacerse con una persona de al menos 21 años que tenga licencia de conducir válida desde hace "
        "al menos un año, y el padre, la madre o el tutor debe certificar las 30 horas.",
        f'Límite diario de clase: no se acreditan más de {x["day_h"]} horas de clase por día.',
        "Antes de empezar el curso (16 TAC §84.50(a)): el padre o la madre instructor debe solicitar a TDLR la "
        "designación de instructor de educación vial impartida por los padres ($20 que se pagan a TDLR, una "
        f"solicitud por estudiante) en {PT_INSTRUCTOR_URL}, y leer la Guía del Programa (Parent Taught Program "
        "Guide) que TDLR envía por correo electrónico después de la solicitud.",
        "Funciones y responsabilidades. Proveedor: el curso de clase en línea, sus exámenes, los registros del "
        "estudiante y el certificado cuando se cumplen sus requisitos. Padre o madre instructor: seguir siendo "
        "elegible para enseñar, tener la designación de TDLR, seguir la Guía del Programa, enseñar la fase en el "
        "carro y llevar y certificar la bitácora de manejo. Estudiante: hacer su propio trabajo y exámenes, y tener "
        "la licencia de aprendiz antes de manejar.",
        "",
        "5. CARGOS (DETALLADOS) Y CONDICIONES DE PAGO",
        f'Matrícula del curso (fase de clases, impartido por los padres): {x["price"]}',
        "Gastos administrativos: $0.00",
        "Cargos adicionales (certificado duplicado, corrección de registros, reprogramación u otro): ninguno, $0.00",
        f'Total de cargos del contrato: {x["price"]}',
        f'Tarifa por lección de clase: no se cobra por separado; la tarifa del curso de {x["price"]} cubre las '
        f'{x["n"]} lecciones (unos {x["per_lesson"]} por lección).',
        "Tarifa por lección en el carro: no aplica; el proveedor no da lecciones en el carro ni cobra por ellas.",
        f'Condiciones de pago: un solo pago de {x["price"]}, en línea, después de firmar este contrato y antes de '
        "que se abra el curso. Nunca se debe ningún otro pago al proveedor.",
        "No los cobra el proveedor: la tarifa de solicitud de designación de instructor (padres) del Texas "
        "Department of Licensing and Regulation (TDLR), que el padre o la madre paga directamente a TDLR, y las "
        "tarifas de licencia del Departamento de Seguridad Pública (DPS).",
        "",
        "6. FECHAS",
        f'Las clases comienzan el {x["start"]} (MM/DD/AAAA), en línea, a cualquier hora que el estudiante elija una '
        f'vez recibido el pago, y se espera que terminen el {x["cend"]}.',
        f'Todas las clases, tareas de recuperación e instrucción en el carro deben completarse a más tardar el '
        f'{x["deadline"]}.',
        f"Prórroga: antes de esa fecha, el padre o la madre puede pedir una vez, por escrito (el botón \"Pedir "
        f"prórroga\" en la página de padres o un correo a {p['support_email']}), una prórroga de "
        f"{EXTENSION_DAYS // 365} año sin costo. Se concede si la inscripción está activa y el estudiante sigue "
        "siendo elegible.",
        "",
        "7. POLÍTICA DE CANCELACIÓN Y REEMBOLSO",
        "(a) Cancelación dentro de tres días hábiles (Código de Educación de Texas §1001.401). Se reembolsa todo el "
        "dinero pagado si el contrato se cancela antes de la medianoche (hora del centro) del tercer día, sin contar "
        "sábados, domingos ni días feriados oficiales, después del día en que se firmó, haya o no empezado, terminado o reprobado el "
        "estudiante el curso.",
        "(b) Información engañosa. Se reembolsa todo el dinero pagado si la inscripción se debió a información "
        "engañosa en la publicidad o materiales promocionales del proveedor, o dada por un dueño o empleado del "
        "proveedor.",
        f"(c) Reembolso de {FULL_REFUND_DAYS} días. Se reembolsa todo si se pide dentro de los {FULL_REFUND_DAYS} "
        "días de la inscripción y el curso no está terminado. Un curso que terminó porque el estudiante reprobó "
        "un examen tres veces no está terminado.",
        f"(d) Después de {FULL_REFUND_DAYS} días. Si el estudiante no empieza el curso, se retira o se le da de "
        "baja (incluso tras reprobar un examen tres veces) antes de terminar, el reembolso se basa en el periodo de "
        "inscripción, calculado en horas reloj: el proveedor reembolsa la parte de la matrícula del tiempo de clase "
        "no completado, sobre el requisito de 24 horas (1,440 minutos). "
        f'Reembolso = {x["price"]} × (1,440 − minutos acreditados) ÷ 1,440, redondeado al centavo. El proveedor no '
        "retiene gastos administrativos (la ley permite hasta $50). No hay cargos adicionales que reembolsar.",
        "(e) La fecha efectiva de la baja es la más temprana entre: el último día de asistencia, si el proveedor da "
        "de baja la inscripción; la fecha en que el proveedor recibe aviso por escrito del padre, la madre o el "
        "estudiante; o el décimo día escolar después del último día de asistencia.",
        "(f) Todo reembolso se completa antes del día 30 después de la fecha efectiva de la baja, y una solicitud de "
        "reembolso por escrito se cumple dentro de los treinta (30) días después de recibida, al método de pago "
        "original.",
        "(g) Curso descontinuado. Si al descontinuarse el curso el estudiante no puede terminarlo, se reembolsan "
        "toda la matrícula y todos los cargos pagados.",
        f"(h) Cómo cancelar: el botón \"Cancelar inscripción\" en la página de padres, o aviso por escrito por correo "
        f"electrónico a {p['support_email']}" + (f" o por correo postal a {p['address']}" if p.get("address") else "") +
        ". Al cancelar termina el acceso al curso.",
        "",
        "8. ASISTENCIA, RECUPERACIÓN, CALIFICACIONES Y CONDUCTA",
        "Asistencia: el tiempo de clase solo se acredita mientras el estudiante trabaja activamente en una lección; "
        "el tiempo no acreditado debe recuperarse. El estudiante es responsable de recuperar el tiempo perdido.",
        "Calificaciones: el dominio del tema es requisito para una calificación de 70 o más. Se demuestra con "
        "repasos de cada capítulo, un examen por cada uno de los 12 módulos y un examen final; se aprueba con 70% o "
        "más. Tres intentos reprobados del mismo examen terminan el curso (aplica la regla de reembolso 7(d)).",
        "Conducta: se puede dar de baja al estudiante si otra persona toma el curso o los exámenes, si comparte la "
        "cuenta o si falsifica registros del curso o de manejo. Falsificar registros de educación vial puede ser un "
        "delito. El curso incluye verificaciones de identidad.",
        "Completar solo parte del curso no cumple los requisitos de la ley ni de las reglas.",
        "",
        "9. AVISO A PADRES Y TUTORES",
        "El Código de Transporte de Texas §521.1601 exige que toda persona menor de 25 años complete un curso de "
        "educación vial. El curso para adolescentes debe incluir al menos 24 horas de clases, siete (7) horas reloj "
        "de instrucción al volante y siete (7) horas reloj de observación en el carro, y treinta (30) horas reloj "
        "adicionales de práctica supervisada al volante, de las cuales al menos 10 de noche. El estudiante debe "
        "completar el Módulo Uno antes de que se pueda emitir un certificado DEE-964. Las horas de simulación no "
        "sustituyen la instrucción al volante. Si el estudiante se cambia a otro proveedor, los plazos pueden "
        "cambiar y los créditos podrían no transferirse. Un proveedor con licencia no puede emitir un certificado "
        "DEE-964 si el estudiante no ha cumplido todos los requisitos del curso, y el estudiante no debe aceptarlo "
        "en esas circunstancias.",
        "Si cree que no se cumplen estos requisitos mínimos o tiene una queja, preséntela en línea en "
        "https://www.tdlr.texas.gov/complaints-and-enforcement/",
        "",
        "10. SEGURO DE VEHÍCULOS (16 TAC §84.82(b)(16))",
        "No aplica: el proveedor no da instrucción en el carro ni proporciona vehículo. La instrucción en el carro "
        "usa un vehículo de la familia, que debe operarse legalmente y estar asegurado según la ley de Texas "
        "(Código de Transporte, capítulo 601).",
        "",
        "11. QUEJAS",
        *_grievance(x, False),
        "",
        "12. ACUERDO COMPLETO Y RECONOCIMIENTO",
        "Este acuerdo constituye el contrato completo entre el proveedor y el estudiante; las promesas verbales que "
        "no estén aquí no obligan al proveedor ni al estudiante.",
        "He recibido una copia de las tarifas; la política de cancelación y reembolso; y las reglas sobre "
        "ausencias, calificaciones, progreso y conducta. He leído las fechas de la sección 6.",
        "",
        "13. FIRMA ELECTRÓNICA",
        "El padre, la madre o el tutor legal firma escribiendo su nombre legal completo y marcando la casilla de "
        "consentimiento (Código de Negocios y Comercio de Texas, cap. 322). El proveedor registra la fecha y hora, "
        "la dirección IP, el navegador y la huella SHA-256 de este texto exacto. Se envía una copia por correo al "
        "padre o la madre y se guarda en el expediente del estudiante al menos tres años.",
        "",
        "LEA TODO EL CONTRATO ANTES DE FIRMAR",
        f'Padre, madre o tutor legal (estudiante menor de 18 años): {x["parent_name"]}, firma registrada abajo.',
        "Firma del estudiante: no se requiere para un estudiante menor de 18 años.",
        f"Representante del proveedor: {rep}",
    ]


def contract_sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def signature_block(sig, lang: str = "en") -> str:
    en = lang != "es"
    return "\n".join([
        "",
        "ELECTRONIC SIGNATURE RECORD" if en else "REGISTRO DE FIRMA ELECTRÓNICA",
        ("Signed by (typed full legal name): " if en else "Firmado por (nombre legal completo escrito): ") + sig["typed_name"],
        ("Consent to sign electronically: yes" if en else "Consentimiento para firmar electrónicamente: sí"),
        ("Signed at (UTC): " if en else "Fecha y hora (UTC): ") + sig["signed_at"],
        ("IP address: " if en else "Dirección IP: ") + (sig["ip"] or ""),
        ("Browser: " if en else "Navegador: ") + (sig["user_agent"] or ""),
        ("Contract SHA-256: " if en else "SHA-256 del contrato: ") + sig["contract_sha256"],
        "",
    ])


# ---------- schemas ----------

_NAME = r"^[A-Za-zÀ-ÖØ-öø-ÿ' .\-]+$"


class InstructorIn(BaseModel):
    legal_first: str = Field(min_length=1, max_length=60, pattern=_NAME)
    legal_last: str = Field(min_length=1, max_length=60, pattern=_NAME)
    relationship: str = Field(pattern="^(" + "|".join(RELATIONSHIPS) + ")$")
    dl_number: str = Field(min_length=4, max_length=20, pattern=r"^[A-Za-z0-9\-]+$")
    dl_state: str = Field(min_length=2, max_length=2, pattern=r"^[A-Za-z]{2}$")
    attestations: dict[str, bool]
    pt_designation_number: Optional[str] = Field(default=None, max_length=40, pattern=r"^[A-Za-z0-9\-]*$")


class EnrollmentIn(BaseModel):
    student_legal_first: str = Field(min_length=1, max_length=60, pattern=_NAME)
    student_legal_middle: Optional[str] = Field(default=None, max_length=60, pattern=_NAME)
    student_legal_last: str = Field(min_length=1, max_length=60, pattern=_NAME)
    student_suffix: Optional[str] = Field(default=None, max_length=10, pattern=r"^[A-Za-z.]*$")
    student_dob: date
    student_sex: str = Field(pattern="^(F|M)$")   # DEE-964 records sex (RECORDS / TDLR)
    student_address_line1: str = Field(min_length=3, max_length=120)
    student_address_line2: Optional[str] = Field(default=None, max_length=120)
    student_city: str = Field(min_length=2, max_length=60)
    student_state: str = Field(min_length=2, max_length=2, pattern=r"^[A-Za-z]{2}$")
    student_zip: str = Field(pattern=r"^\d{5}(-\d{4})?$")
    student_phone: str = Field(min_length=10, max_length=20, pattern=r"^[0-9()+\-. ]+$")
    student_email: Optional[str] = Field(default=None, max_length=120,
                                         pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    parent_phone: Optional[str] = Field(default=None, max_length=20, pattern=r"^[0-9()+\-. ]*$")


class SignIn(BaseModel):
    typed_name: str = Field(min_length=3, max_length=130)
    consent: bool
    contract_sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    language: str = Field(default="en", pattern="^(en|es)$")


class JoinIn(BaseModel):
    code: str = Field(min_length=6, max_length=24)


class CancelIn(BaseModel):
    reason: Optional[str] = Field(default=None, max_length=500)
    confirm: str = Field(pattern="^CANCEL$")


class RefundPaidIn(BaseModel):
    # Required for manual refunds; omitted for Stripe payments, where the
    # Stripe refund id becomes the proof (backend/payments_stripe.py).
    proof_ref: Optional[str] = Field(default=None, min_length=3, max_length=120)


# ---------- invites ----------

_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def _norm_code(code: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", code.upper())


def _code_hash(code: str) -> str:
    return hashlib.sha256(_norm_code(code).encode()).hexdigest()


def new_invite(c, enrollment_id: int, user_id: int) -> tuple[str, str]:
    raw = "".join(secrets.choice(_CODE_ALPHABET) for _ in range(10))
    code = f"{raw[:5]}-{raw[5:]}"
    now = _now()
    exp = _iso(now + timedelta(days=INVITE_TTL_DAYS))
    c.execute("UPDATE enrollment_invites SET revoked_at = ? WHERE enrollment_id = ? "
              "AND used_at IS NULL AND revoked_at IS NULL", (_iso(now), enrollment_id))
    c.execute("INSERT INTO enrollment_invites (enrollment_id, code_hash, created_by, created_at, expires_at) "
              "VALUES (?, ?, ?, ?, ?)", (enrollment_id, _code_hash(code), user_id, _iso(now), exp))
    _audit(c, user_id, "enrollment_invite_created", {"enrollment_id": enrollment_id, "expires_at": exp})
    return code, exp


# ---------- read models ----------

def _payments(c, enrollment_id: int) -> list[dict]:
    try:
        return [dict(r) for r in c.execute(
            "SELECT id, amount_cents, provider, provider_ref, status, created_at FROM payments "
            "WHERE enrollment_id = ? ORDER BY id", (enrollment_id,)).fetchall()]
    except sqlite3.OperationalError:
        return []


def _refunds(c, enrollment_id: int) -> list[dict]:
    return [dict(r) for r in c.execute(
        "SELECT id, requested_at, reason, basis, credited_minutes, required_minutes, amount_paid_cents, "
        "refund_cents, status, due_by, paid_at, proof_ref FROM refunds WHERE enrollment_id = ? ORDER BY id",
        (enrollment_id,)).fetchall()]


def _amount_paid(c, enrollment_id: int) -> tuple[int, Optional[int]]:
    pays = [p for p in _payments(c, enrollment_id) if p["status"] == "paid"]
    return sum(int(p["amount_cents"]) for p in pays), (pays[-1]["id"] if pays else None)


def refund_quote(c, enr, on_utc: Optional[datetime] = None) -> dict:
    on_utc = on_utc or _now()
    paid, _ = _amount_paid(c, enr["id"])
    signed_on = tx_date(datetime.fromisoformat(enr["signed_at"])) if enr["signed_at"] else tx_date(on_utc)
    enrolled_on = tx_date(datetime.fromisoformat(enr["activated_at"])) if enr["activated_at"] else signed_on
    mins = credited_minutes(c, enr["teen_user_id"])
    q = compute_refund(amount_paid_cents=paid, signed_on=signed_on, enrolled_on=enrolled_on,
                       requested_on=tx_date(on_utc), credited_minutes=mins,
                       course_completed=enr["status"] == "completed",
                       course_failed=_course_failed(c, enr["teen_user_id"], enr["status"]))
    q.update({"amount_paid_cents": paid, "credited_minutes": mins,
              "required_minutes": REQUIRED_CLASSROOM_MINUTES,
              "three_day_last_day": three_day_cancel_last_day(signed_on).isoformat()})
    return q


def _teen_progress(c, teen_id: Optional[int]) -> Optional[dict]:
    if not teen_id:
        return None
    u = c.execute("SELECT name, email FROM users WHERE id = ?", (teen_id,)).fetchone()
    done = c.execute("SELECT COUNT(*) n FROM completed_lessons WHERE user_id = ?", (teen_id,)).fetchone()["n"]
    out = {"name": u["name"] if u else None, "email": u["email"] if u else None,
           "chapters_completed": done, "chapters_total": _lessons()[0],
           "credited_minutes": credited_minutes(c, teen_id),
           "required_minutes": REQUIRED_CLASSROOM_MINUTES}
    try:
        from backend.compliance import assessments as A  # ENGINE
        out["modules_passed"] = sum(1 for m in range(1, A.MODULE_COUNT + 1)
                                    if A.module_assessment_passed(c, teen_id, m))
        out["final_exam"] = A.final_exam_status(c, teen_id)
    except Exception:
        pass
    return out


def _enrollment_view(c, row) -> dict:
    d = _enr_dict(row)
    d["contract_sha256"] = row["contract_sha256"]
    d["payments"] = _payments(c, row["id"])
    d["refunds"] = _refunds(c, row["id"])
    d["teen"] = _teen_progress(c, row["teen_user_id"])
    inv = c.execute("SELECT expires_at, used_at FROM enrollment_invites WHERE enrollment_id = ? "
                    "AND revoked_at IS NULL ORDER BY id DESC LIMIT 1", (row["id"],)).fetchone()
    d["invite"] = dict(inv) if inv else None
    if row["status"] in ("active", "failed", "signed"):
        d["refund_quote"] = refund_quote(c, row)
    today = tx_date(_now())
    end = date.fromisoformat(row["end_date"]) if row["end_date"] else None
    d["deadline_passed"] = bool(row["status"] == "active" and end and today > end)
    d["days_to_deadline"] = (end - today).days if (row["status"] == "active" and end) else None
    d["can_extend"] = (row["status"] == "active" and row["extensions"] < MAX_EXTENSIONS
                       and not d["deadline_passed"])
    try:
        from backend.drivelog import totals_for_enrollment
        d["drive_totals"] = totals_for_enrollment(c, row["id"])
    except Exception:
        d["drive_totals"] = None
    return d


# ---------- routes ----------

_join_failures: dict[int, list[float]] = {}


def bind_routes(require_user, require_admin, db_factory, client_ip: Callable[[Request], str]):

    def _meta(request: Request) -> tuple[str, str]:
        try:
            ip = client_ip(request)
        except Exception:
            ip = request.client.host if request.client else ""
        return ip, (request.headers.get("user-agent") or "")[:300]

    @router.get("/family/eligibility")
    def eligibility_terms():
        """Public: the relationship list + attestation texts the form shows."""
        def fmt(d):
            return [{"key": k, "en": v[0], "es": v[1], "source": v[2]} for k, v in d.items()]
        return {"version": ELIGIBILITY_VERSION,
                "relationships": [{"key": k, "en": v[0], "es": v[1]} for k, v in RELATIONSHIPS.items()],
                "contract_signer_relationships": sorted(CONTRACT_SIGNER_RELATIONSHIPS),
                "attestations": fmt(ATTESTATIONS), "designee_attestations": fmt(DESIGNEE_ATTESTATIONS)}

    @router.get("/family/instructor")
    def get_instructor(user=Depends(require_user)):
        _require_parent_role(user)
        with db_factory() as c:
            row = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone()
        return {"profile": _profile_dict(row) if row else None}

    @router.post("/family/instructor")
    def save_instructor(payload: InstructorIn, request: Request, user=Depends(require_user)):
        _require_parent_role(user)
        needed = dict(ATTESTATIONS)
        if payload.relationship == "designee":
            needed.update(DESIGNEE_ATTESTATIONS)
        missing = [k for k in needed if payload.attestations.get(k) is not True]
        if missing:
            raise HTTPException(status_code=422, detail={"error": "not_eligible", "missing": missing})
        if payload.relationship == "designee" and user["date_of_birth"]:
            if _student_age(date.fromisoformat(user["date_of_birth"]), tx_date(_now())) < 25:
                raise HTTPException(status_code=422, detail={"error": "designee_under_25"})
        now = _now()
        ip, ua = _meta(request)
        att = {"version": ELIGIBILITY_VERSION,
               "items": {k: {"text_en": v[0], "source": v[2], "value": True} for k, v in needed.items()}}
        with db_factory() as c:
            exists = c.execute("SELECT 1 FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone()
            vals = (payload.legal_first.strip(), payload.legal_last.strip(), payload.relationship,
                    payload.dl_number.upper(), payload.dl_state.upper(),
                    (payload.pt_designation_number or None), json.dumps(att, sort_keys=True),
                    ELIGIBILITY_VERSION, _iso(now), ip, ua, _iso(now))
            if exists:
                c.execute("UPDATE instructor_profiles SET legal_first=?, legal_last=?, relationship=?, "
                          "dl_number=?, dl_state=?, pt_designation_number=?, attestations_json=?, "
                          "attestation_version=?, eligibility_attested_at=?, attested_ip=?, "
                          "attested_user_agent=?, updated_at=? WHERE user_id=?", vals + (user["id"],))
            else:
                c.execute("INSERT INTO instructor_profiles (legal_first, legal_last, relationship, dl_number, "
                          "dl_state, pt_designation_number, attestations_json, attestation_version, "
                          "eligibility_attested_at, attested_ip, attested_user_agent, updated_at, user_id, "
                          "created_at, retain_until) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                          vals + (user["id"], _iso(now), _retain(now)))
            _audit(c, user["id"], "instructor_eligibility_attested",
                   {"version": ELIGIBILITY_VERSION, "relationship": payload.relationship,
                    "dl_state": payload.dl_state.upper(), "attestations": sorted(needed), "ip": ip})
            row = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone()
        return {"ok": True, "profile": _profile_dict(row)}

    @router.post("/family/enrollments")
    def create_enrollment(payload: EnrollmentIn, user=Depends(require_user)):
        _require_parent_role(user)
        today = tx_date(_now())
        age = _student_age(payload.student_dob, today)
        if not (STUDENT_MIN_AGE <= age <= STUDENT_MAX_AGE):
            raise HTTPException(status_code=422, detail={
                "error": "student_age_ineligible", "min_age": STUDENT_MIN_AGE, "max_age": STUDENT_MAX_AGE})
        now = _iso(_now())
        with db_factory() as c:
            if not c.execute("SELECT 1 FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone():
                raise HTTPException(status_code=409, detail={"error": "instructor_profile_required"})
            d = payload.model_dump()
            d["student_dob"] = payload.student_dob.isoformat()
            d["student_state"] = d["student_state"].upper()
            cols = list(d.keys())
            cur = c.execute(
                f"INSERT INTO enrollments ({', '.join(cols)}, parent_user_id, status, created_at, updated_at, "
                f"retain_until) VALUES ({', '.join('?' * len(cols))}, ?, 'draft', ?, ?, ?)",
                tuple(d[k] for k in cols) + (user["id"], now, now, _retain()))
            eid = cur.lastrowid
            _audit(c, user["id"], "enrollment_created", {"enrollment_id": eid})
        return {"ok": True, "id": eid}

    @router.put("/family/enrollments/{enrollment_id}")
    def update_draft(enrollment_id: int, payload: EnrollmentIn, user=Depends(require_user)):
        _require_parent_role(user)
        age = _student_age(payload.student_dob, tx_date(_now()))
        if not (STUDENT_MIN_AGE <= age <= STUDENT_MAX_AGE):
            raise HTTPException(status_code=422, detail={"error": "student_age_ineligible"})
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            if row["status"] != "draft":
                raise HTTPException(status_code=409, detail={"error": "enrollment_locked"})
            d = payload.model_dump()
            d["student_dob"] = payload.student_dob.isoformat()
            d["student_state"] = d["student_state"].upper()
            c.execute(f"UPDATE enrollments SET {', '.join(k + ' = ?' for k in d)}, updated_at = ? WHERE id = ?",
                      tuple(d.values()) + (_iso(_now()), enrollment_id))
            _audit(c, user["id"], "enrollment_draft_updated", {"enrollment_id": enrollment_id})
        return {"ok": True, "id": enrollment_id}

    @router.get("/family/enrollments/{enrollment_id}/contract")
    def get_contract(enrollment_id: int, lang: str = "en", user=Depends(require_user)):
        from backend import provider_info
        with db_factory() as c:
            row = c.execute("SELECT * FROM enrollments WHERE id = ?", (enrollment_id,)).fetchone()
            allowed = row and row["sku"] != "adult" and (
                row["parent_user_id"] == user["id"] or row["teen_user_id"] == user["id"]
                or user["role"] == "admin")
            if not allowed:
                raise HTTPException(status_code=404, detail="Enrollment not found")
            sig = c.execute("SELECT * FROM contract_signatures WHERE enrollment_id = ? ORDER BY id DESC LIMIT 1",
                            (enrollment_id,)).fetchone()
            if sig:
                return {"signed": True, "text": sig["contract_text"], "sha256": sig["contract_sha256"],
                        "version": sig["contract_version"], "language": sig["contract_language"],
                        "signature": {k: sig[k] for k in ("typed_name", "signed_at", "ip", "user_agent")},
                        "signature_block": signature_block(sig, sig["contract_language"]),
                        "status": row["status"]}
            if not c.execute("SELECT 1 FROM instructor_profiles WHERE user_id = ?",
                             (row["parent_user_id"],)).fetchone():
                raise HTTPException(status_code=409, detail={"error": "instructor_profile_required"})
            if not provider_info.enrollment_open():
                raise HTTPException(status_code=409, detail={"error": "enrollment_not_open"})
            text = render_contract(c, row, lang)
        return {"signed": False, "text": text, "sha256": contract_sha256(text), "version": CONTRACT_VERSION,
                "language": "es" if lang == "es" else "en", "status": row["status"]}

    @router.post("/family/enrollments/{enrollment_id}/sign")
    def sign(enrollment_id: int, payload: SignIn, request: Request, user=Depends(require_user)):
        from backend import provider_info
        from backend.mailer import send_email
        _require_parent_role(user)
        if not provider_info.enrollment_open():
            raise HTTPException(status_code=409, detail={"error": "enrollment_not_open"})
        if not payload.consent:
            raise HTTPException(status_code=422, detail={"error": "consent_required"})
        ip, ua = _meta(request)
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            if row["status"] != "draft":
                raise HTTPException(status_code=409, detail={"error": "already_signed"})
            if not _email_verified(c, user["id"]):
                raise HTTPException(status_code=409, detail={"error": "email_not_verified"})
            prof = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone()
            if not prof:
                raise HTTPException(status_code=409, detail={"error": "instructor_profile_required"})
            if prof["relationship"] not in CONTRACT_SIGNER_RELATIONSHIPS:
                raise HTTPException(status_code=409, detail={"error": "signer_must_be_parent_or_guardian"})
            if _norm_name(payload.typed_name) != _norm_name(f'{prof["legal_first"]} {prof["legal_last"]}'):
                raise HTTPException(status_code=422, detail={"error": "typed_name_mismatch"})
            if _student_age(date.fromisoformat(row["student_dob"]), tx_date(_now())) > STUDENT_MAX_AGE:
                raise HTTPException(status_code=422, detail={"error": "student_age_ineligible"})
            today = tx_date(_now())
            text = render_contract(c, row, payload.language, on=today)
            digest = contract_sha256(text)
            if digest != payload.contract_sha256:
                # The text changed since the parent read it (date rolled over,
                # provider details changed): they must read it again.
                raise HTTPException(status_code=409, detail={"error": "contract_changed"})
            now = _iso(_now())
            dates = _contract_dates(today)
            cur = c.execute(
                "INSERT INTO contract_signatures (enrollment_id, signer_user_id, signer_role, typed_name, consent, "
                "signed_at, ip, user_agent, contract_version, contract_language, contract_sha256, contract_text, "
                "retain_until) VALUES (?, ?, 'parent', ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)",
                (enrollment_id, user["id"], payload.typed_name.strip(), now, ip, ua, CONTRACT_VERSION,
                 payload.language, digest, text, _retain()))
            sig_id = cur.lastrowid
            c.execute("UPDATE enrollments SET signed_at = ?, contract_version = ?, contract_language = ?, "
                      "contract_sha256 = ?, start_date = ?, classroom_end_date = ?, end_date = ?, updated_at = ? "
                      "WHERE id = ?", (now, CONTRACT_VERSION, payload.language, digest, dates["start_date"],
                                       dates["classroom_end_date"], dates["end_date"], now, enrollment_id))
            _audit(c, user["id"], "contract_signed",
                   {"enrollment_id": enrollment_id, "sha256": digest, "version": CONTRACT_VERSION,
                    "language": payload.language, "ip": ip})
            set_enrollment_status(c, enrollment_id, "signed", "contract signed by parent")
            sig = c.execute("SELECT * FROM contract_signatures WHERE id = ?", (sig_id,)).fetchone()
            es = payload.language == "es"
            subject = ("Tu contrato de inscripción de Goodlane (copia)" if es
                       else "Your Goodlane enrollment contract (copy)")
            mail = send_email(c, to=user["email"], subject=subject,
                              text=text + signature_block(sig, payload.language), kind="contract_copy")
            c.execute("UPDATE contract_signatures SET email_outbox_id = ?, email_status = ? WHERE id = ?",
                      (mail.get("id"), mail.get("status"), sig_id))
        return {"ok": True, "status": "signed", "sha256": digest, "email_sent": bool(mail.get("ok")),
                "start_date": dates["start_date"], "end_date": dates["end_date"]}

    @router.post("/family/enrollments/{enrollment_id}/invite")
    def create_invite(enrollment_id: int, user=Depends(require_user)):
        _require_parent_role(user)
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            if row["status"] not in ("signed", "active"):
                raise HTTPException(status_code=409, detail={"error": "enrollment_not_signed"})
            if row["teen_user_id"]:
                raise HTTPException(status_code=409, detail={"error": "already_linked"})
            code, exp = new_invite(c, enrollment_id, user["id"])
        return {"ok": True, "code": code, "expires_at": exp}

    @router.post("/family/join")
    def join(payload: JoinIn, user=Depends(require_user)):
        import time as _t
        if user["role"] != "teen":
            raise HTTPException(status_code=403, detail={"error": "student_account_required"})
        recent = [t for t in _join_failures.get(user["id"], []) if _t.time() - t < 3600]
        if len(recent) >= 10:
            raise HTTPException(status_code=429, detail={"error": "too_many_attempts"})

        def fail(status, err):
            recent.append(_t.time())
            _join_failures[user["id"]] = recent
            raise HTTPException(status_code=status, detail={"error": err})

        with db_factory() as c:
            mine = c.execute("SELECT 1 FROM enrollments WHERE teen_user_id = ? AND status IN "
                             "('signed','active')", (user["id"],)).fetchone()
            if mine:
                raise HTTPException(status_code=409, detail={"error": "already_linked"})
            inv = c.execute("SELECT * FROM enrollment_invites WHERE code_hash = ?",
                            (_code_hash(payload.code),)).fetchone()
            if not inv or inv["revoked_at"]:
                fail(404, "invalid_code")
            if inv["used_at"]:
                fail(409, "code_used")
            if datetime.fromisoformat(inv["expires_at"]) < _now():
                fail(410, "code_expired")
            enr = c.execute("SELECT * FROM enrollments WHERE id = ?", (inv["enrollment_id"],)).fetchone()
            if enr["teen_user_id"] or enr["status"] not in ("signed", "active"):
                fail(409, "enrollment_unavailable")
            if (user["date_of_birth"] or "") != enr["student_dob"]:
                # Code is not consumed: the parent may have typed the DOB wrong.
                _audit(c, user["id"], "enrollment_join_dob_mismatch", {"enrollment_id": enr["id"]})
                fail(409, "dob_mismatch")
            now = _iso(_now())
            c.execute("UPDATE enrollment_invites SET used_at = ?, used_by = ? WHERE id = ?",
                      (now, user["id"], inv["id"]))
            c.execute("UPDATE enrollments SET teen_user_id = ?, updated_at = ? WHERE id = ?",
                      (user["id"], now, enr["id"]))
            _audit(c, user["id"], "enrollment_teen_linked",
                   {"enrollment_id": enr["id"], "parent_user_id": enr["parent_user_id"]})
        return {"ok": True, "enrollment_id": enr["id"], "status": enr["status"]}

    @router.get("/family/me")
    def family_me(user=Depends(require_user)):
        """Teen: the linked enrolment (read-only). Parent: profile + enrolments."""
        with db_factory() as c:
            if user["role"] == "teen":
                row = c.execute("SELECT * FROM enrollments WHERE teen_user_id = ? ORDER BY id DESC LIMIT 1",
                                (user["id"],)).fetchone()
                if not row:
                    return {"role": "teen", "linked": False}
                prof = c.execute("SELECT legal_first, legal_last FROM instructor_profiles WHERE user_id = ?",
                                 (row["parent_user_id"],)).fetchone()
                return {"role": "teen", "linked": True, "enrollment": {
                    "id": row["id"], "status": row["status"], "start_date": row["start_date"],
                    "end_date": row["end_date"],
                    "instructor_name": f'{prof["legal_first"]} {prof["legal_last"]}' if prof else None}}
            prof = c.execute("SELECT * FROM instructor_profiles WHERE user_id = ?", (user["id"],)).fetchone()
            rows = c.execute("SELECT * FROM enrollments WHERE parent_user_id = ? AND sku != 'adult' "
                             "ORDER BY id DESC", (user["id"],)).fetchall()
            return {"role": user["role"], "profile": _profile_dict(prof) if prof else None,
                    "email_verified": _email_verified(c, user["id"]),
                    "enrollments": [_enrollment_view(c, r) for r in rows]}

    @router.post("/family/enrollments/{enrollment_id}/extend")
    def extend(enrollment_id: int, user=Depends(require_user)):
        _require_parent_role(user)
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            if row["status"] != "active" or row["extensions"] >= MAX_EXTENSIONS:
                raise HTTPException(status_code=409, detail={"error": "extension_unavailable"})
            if row["end_date"] and date.fromisoformat(row["end_date"]) < tx_date(_now()):
                raise HTTPException(status_code=409, detail={"error": "deadline_passed"})
            new_end = (date.fromisoformat(row["end_date"]) + timedelta(days=EXTENSION_DAYS)).isoformat()
            c.execute("UPDATE enrollments SET end_date = ?, extensions = extensions + 1, updated_at = ? "
                      "WHERE id = ?", (new_end, _iso(_now()), enrollment_id))
            _audit(c, user["id"], "enrollment_extended",
                   {"enrollment_id": enrollment_id, "from": row["end_date"], "to": new_end})
        return {"ok": True, "end_date": new_end}

    @router.get("/family/enrollments/{enrollment_id}/refund-quote")
    def get_refund_quote(enrollment_id: int, user=Depends(require_user)):
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            return refund_quote(c, row)

    @router.post("/family/enrollments/{enrollment_id}/cancel")
    def cancel(enrollment_id: int, payload: CancelIn, user=Depends(require_user)):
        _require_parent_role(user)
        with db_factory() as c:
            row = _own_enrollment(c, user, enrollment_id)
            if row["status"] not in ("draft", "signed", "active", "failed"):
                raise HTTPException(status_code=409, detail={"error": "not_cancellable"})
            now_dt = _now()
            q = refund_quote(c, row, now_dt)
            _, pay_id = _amount_paid(c, enrollment_id)
            refund = None
            if q["amount_paid_cents"] > 0:
                status = "pending" if q["refund_cents"] > 0 else "not_due"
                cur = c.execute(
                    "INSERT INTO refunds (enrollment_id, payment_id, requested_by, requested_at, reason, basis, "
                    "credited_minutes, required_minutes, amount_paid_cents, refund_cents, status, due_by, "
                    "retain_until) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    (enrollment_id, pay_id, user["id"], _iso(now_dt), payload.reason, q["basis"],
                     q["credited_minutes"], q["required_minutes"], q["amount_paid_cents"], q["refund_cents"],
                     status, _iso(now_dt + timedelta(days=REFUND_DUE_DAYS)), _retain(now_dt)))
                refund = dict(c.execute("SELECT * FROM refunds WHERE id = ?", (cur.lastrowid,)).fetchone())
            _audit(c, user["id"], "enrollment_cancel_requested",
                   {"enrollment_id": enrollment_id, "basis": q["basis"], "refund_cents": q["refund_cents"],
                    "credited_minutes": q["credited_minutes"]})
            set_enrollment_status(c, enrollment_id, "cancelled", "cancelled by parent")
            c.execute("UPDATE enrollment_invites SET revoked_at = ? WHERE enrollment_id = ? AND used_at IS NULL "
                      "AND revoked_at IS NULL", (_iso(now_dt), enrollment_id))
        return {"ok": True, "status": "cancelled", "refund": refund, "quote": q}

    @router.get("/admin/refunds")
    def admin_refunds(status: Optional[str] = None, user=Depends(require_admin)):
        with db_factory() as c:
            q = "SELECT * FROM refunds" + (" WHERE status = ?" if status else "") + " ORDER BY due_by"
            return {"refunds": [dict(r) for r in c.execute(q, (status,) if status else ()).fetchall()]}

    @router.post("/admin/refunds/{refund_id}/paid")
    def admin_mark_paid(refund_id: int, payload: RefundPaidIn, user=Depends(require_admin)):
        with db_factory() as c:
            r = c.execute("SELECT * FROM refunds WHERE id = ?", (refund_id,)).fetchone()
            if not r:
                raise HTTPException(status_code=404, detail="Refund not found")
            if r["status"] != "pending":
                raise HTTPException(status_code=409, detail={"error": "refund_not_pending"})
            proof_ref = payload.proof_ref
            pay = None
            if r["payment_id"]:
                try:
                    pay = c.execute("SELECT provider, provider_ref FROM payments WHERE id = ?",
                                    (r["payment_id"],)).fetchone()
                except sqlite3.OperationalError:
                    pay = None
            if pay is not None and pay["provider"] == "stripe":
                # Paid through Stripe: refund the same way; the Stripe refund id is the proof.
                from backend import payments_stripe
                try:
                    proof_ref = payments_stripe.issue_refund(
                        refund_id=refund_id, enrollment_id=r["enrollment_id"],
                        payment_intent=pay["provider_ref"], amount_cents=r["refund_cents"])
                except payments_stripe.StripeError as e:
                    raise HTTPException(status_code=502, detail={"error": "stripe_refund_failed", "message": str(e)})
            elif not proof_ref:
                raise HTTPException(status_code=422, detail={"error": "proof_ref_required"})
            now = _iso(_now())
            cur = c.execute("UPDATE refunds SET status = 'paid', paid_at = ?, proof_ref = ?, paid_by = ? "
                            "WHERE id = ? AND status = 'pending'", (now, proof_ref, user["id"], refund_id))
            if cur.rowcount == 0:   # the charge.refunded webhook settled it first
                return {"ok": True, "paid_at": now, "proof_ref": proof_ref}
            if r["payment_id"]:
                try:
                    c.execute("UPDATE payments SET status = CASE WHEN ? >= amount_cents THEN 'refunded' "
                              "ELSE 'partially_refunded' END WHERE id = ?", (r["refund_cents"], r["payment_id"]))
                except sqlite3.OperationalError:
                    pass
            _audit(c, user["id"], "refund_paid", {"refund_id": refund_id, "enrollment_id": r["enrollment_id"],
                                                 "refund_cents": r["refund_cents"], "proof_ref": proof_ref})
            set_enrollment_status(c, r["enrollment_id"], "refunded", f"refund {refund_id} paid")
        return {"ok": True, "paid_at": now, "proof_ref": proof_ref}
