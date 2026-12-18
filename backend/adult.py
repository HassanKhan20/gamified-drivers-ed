"""Adult (18 and older) six-hour online driver education course.

Build contract: docs/superpowers/specs/2026-12-17-adult-course-contract.md.
Rules: reports/Texas adult driver ed requirements.md, which reads
  * 16 TAC §84.503 (online adult course): 360 minutes, >= 330 instruction;
    identity validation (c); >= 2 participation questions for each of POI
    topics 2-8 from banks of >= 10 (d); a final of >= 30 questions drawn
    equally from a highway-sign and a traffic-law bank, retest with different
    questions, three failed finals = course failed (d); records of every
    validation and exam question with the student's response, time per unit
    and total time (e); 18+ certificate bar (j).
  * 37 TAC §15.64: >= 70 % on EACH of the Road Signs and Road Rules exams; no
    review of the exam before it is taken.
  * TDLR sample contract ADE-005-2 (rev. 01/2026): full refund before midnight
    of the third day (72 hours) after signing; afterwards a refund by clock
    hours not completed, at most $50 kept as an administrative fee, paid
    within 30 days; 70 % on both exams; TDLR grievance contacts.
    Goodlane policy cites a 3rd-business-day window (Educ. Code §1001.401);
    we use whichever ends LATER for the student.

Reuse, not copies: enrolments, contract signatures, payments and refunds use
the parent-taught tables (backend/family.py, billing.py) with sku 'adult'.
For an adult enrolment the STUDENT is the account holder, signer and payer,
stored in enrollments.parent_user_id; teen_user_id stays NULL so no teen
query ever sees it. Chapter time is the shared timer (chapter_seconds via
/api/compliance/timer/tick); knowledge-check answers go to quiz_responses.

Every record-changing action is audit-logged through audit.log_event.
"""
from __future__ import annotations

import json
import os
import random
import re
import sqlite3
from datetime import date, datetime, time as dtime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from backend.compliance import config as _cfg

router = APIRouter(prefix="/api/adult")
admin_router = APIRouter(prefix="/api/admin/adult")

SKU = "adult"
RETENTION_DAYS = 3 * 365 + 1            # 16 TAC §84.81: 3 years (+1 day)
CONTRACT_VERSION = "ADE-2026-12-17.1"   # modelled on TDLR ADE-005-2 (rev. 01/2026)
STUDENT_MIN_AGE = 18                    # §84.503(j); ADEE-1317 is for students 18+
CANCEL_HOURS = 72                       # ADE-005-2
REFUND_DUE_DAYS = 30                    # ADE-005-2; Educ. Code §1001.402
MAX_ADMIN_FEE_CENTS = 5000              # ADE-005-2 / §1001.402(b): at most $50
PASS = _cfg.MASTERY_THRESHOLD           # 70 % (37 TAC §15.64; POI)
PARTICIPATION_N = _cfg.ADULT_PARTICIPATION_QUESTIONS
FINAL_PER_BANK = _cfg.ADULT_FINAL_QUESTIONS_PER_BANK
FINAL_MAX_FAILED = _cfg.ADULT_FINAL_MAX_FAILED_ATTEMPTS
REQUIRED_MINUTES = _cfg.ADULT_REQUIRED_INSTRUCTION_MINUTES
FINAL_BANKS = ("signs", "laws")
SUBMIT_GRACE_SECONDS = 30

_rng = random.SystemRandom()
_ROOT = Path(__file__).resolve().parent
DATA_DIR_ENV = "GOODLANE_ADULT_DATA_DIR"    # adult_minutes.json, adult_answer_keys.json, adult_required_media.json
BANK_DIR_ENV = "GOODLANE_ADULT_BANK_DIR"    # participation_tN.json, final_signs.json, final_laws.json


def admin_fee_cents() -> int:
    """Administrative fee kept on a clock-hour refund. Default $0 (we keep
    none, like the teen course); configurable, capped at $50 by law."""
    try:
        v = int(os.environ.get("GOODLANE_ADULT_ADMIN_FEE_CENTS", "0") or 0)
    except ValueError:
        v = 0
    return max(0, min(v, MAX_ADMIN_FEE_CENTS))


# ---------------------------------------------------------------- time helpers

def _now() -> datetime:
    return datetime.utcnow()


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


def _retain(dt: Optional[datetime] = None) -> str:
    return _iso((dt or _now()) + timedelta(days=RETENTION_DAYS))


# ---------------------------------------------------------------- course data (generated files)

def data_dir() -> Path:
    return Path(os.environ.get(DATA_DIR_ENV) or (_ROOT / "compliance"))


def bank_dir() -> Path:
    return Path(os.environ.get(BANK_DIR_ENV) or (_ROOT / "compliance" / "adult_bank"))


def _load_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        return None


def chapter_floors() -> dict[str, int]:
    """{chapter_id: floor minutes} in course order (scripts/sync_adult_minutes.py)."""
    return {k: int(v) for k, v in (_load_json(data_dir() / "adult_minutes.json") or {}).items()}


def chapter_order() -> list[str]:
    return list(chapter_floors().keys())


def answer_keys() -> dict[str, dict[str, dict]]:
    return _load_json(data_dir() / "adult_answer_keys.json") or {}


def required_media() -> dict[str, list[dict]]:
    return _load_json(data_dir() / "adult_required_media.json") or {}


def unit_of(chapter_id: str) -> str:
    return chapter_id.split(".", 1)[0]


def unit_num(unit: str) -> int:
    return int(unit[1:])


def units() -> list[str]:
    out: list[str] = []
    for cid in chapter_order():
        u = unit_of(cid)
        if u not in out:
            out.append(u)
    return out


def unit_chapters(unit: str) -> list[str]:
    return [cid for cid in chapter_order() if unit_of(cid) == unit]


def participation_required(unit: str) -> bool:
    """§84.503(d): POI topics 2-8 (units A2-A8; A1 is the course introduction)."""
    return 2 <= unit_num(unit) <= 8


def load_bank(name: str) -> list[dict]:
    """Usable questions of a server bank (same shape as assessment_bank/mNN.json).
    Accepts {"questions": [...]} or a bare list."""
    from backend.compliance.assessments import question_problems
    data = _load_json(bank_dir() / f"{name}.json")
    qs = data.get("questions") if isinstance(data, dict) else data
    return [q for q in (qs or []) if not question_problems(q)]


# ---------------------------------------------------------------- schema

def init_adult_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        -- Participation questions (§84.503(d)) and final-exam attempts. Every
        -- question asked is stored with what was shown and the student's
        -- response (§84.503(e)). No FK cascade (records rule).
        CREATE TABLE IF NOT EXISTS adult_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            enrollment_id INTEGER,
            kind TEXT NOT NULL,                  -- participation | final
            unit TEXT,                           -- participation: A2..A8
            attempt_no INTEGER NOT NULL,
            lang TEXT NOT NULL DEFAULT 'en',
            started_at TEXT NOT NULL,
            expires_at TEXT,
            submitted_at TEXT,
            status TEXT NOT NULL DEFAULT 'open', -- open | passed | failed
            expired INTEGER NOT NULL DEFAULT 0,
            correct INTEGER, total INTEGER,
            signs_correct INTEGER, signs_total INTEGER,
            laws_correct INTEGER, laws_total INTEGER,
            retain_until TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_adult_att_user ON adult_attempts(user_id, kind, unit);
        CREATE TABLE IF NOT EXISTS adult_attempt_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            attempt_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            bank TEXT NOT NULL,                  -- participation_t2 … | signs | laws
            question_id TEXT NOT NULL,
            shown_json TEXT NOT NULL,            -- {en:{q,options}, es:{q,options}} as displayed
            option_order TEXT NOT NULL,          -- displayed index -> bank index
            correct_index INTEGER NOT NULL,      -- bank index
            choice INTEGER,                      -- displayed index chosen
            correct INTEGER,
            answered_at TEXT,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (attempt_id) REFERENCES adult_attempts(id)
        );
        CREATE INDEX IF NOT EXISTS idx_adult_items_att ON adult_attempt_items(attempt_id);
        """
    )


def _audit(c, user_id: Optional[int], event: str, lesson_id: Optional[str], payload: dict) -> None:
    from backend.compliance.audit import log_event
    log_event(c, user_id, event, lesson_id, payload)


# ---------------------------------------------------------------- enrolment

def adult_enrollment(c, user_id: int, live_only: bool = False) -> Optional[sqlite3.Row]:
    """The user's latest adult enrolment (any status unless live_only)."""
    q = "SELECT * FROM enrollments WHERE sku = 'adult' AND parent_user_id = ?"
    if live_only:
        q += " AND status IN ('draft', 'signed', 'active', 'completed', 'failed')"
    return c.execute(q + " ORDER BY id DESC LIMIT 1", (user_id,)).fetchone()


def _age(dob: date, on: date) -> int:
    return on.year - dob.year - ((on.month, on.day) < (dob.month, dob.day))


def cancel_deadline_utc(signed_at: datetime) -> datetime:
    """Last moment (naive UTC) for a full refund: the LATER of 72 hours after
    signing (ADE-005-2) and midnight ending the 3rd business day after
    signing, Texas time (Educ. Code §1001.401; family.three_day_cancel_last_day)."""
    from backend.family import _TX_TZ, three_day_cancel_last_day, tx_date
    by_hours = signed_at + timedelta(hours=CANCEL_HOURS)
    last = three_day_cancel_last_day(tx_date(signed_at))
    midnight = datetime.combine(last + timedelta(days=1), dtime(0), tzinfo=_TX_TZ)
    by_days = midnight.astimezone(timezone.utc).replace(tzinfo=None)
    return max(by_hours, by_days)


def compute_adult_refund(*, amount_paid_cents: int, signed_at: datetime, requested_at: datetime,
                         credited_minutes: int, course_completed: bool,
                         admin_fee: Optional[int] = None) -> dict:
    """Pure refund rule (ADE-005-2). Datetimes are naive UTC.

    1. Before the cancellation deadline (cancel_deadline_utc): full refund.
    2. Course completed: nothing due.
    3. Otherwise by instruction not completed: (paid - admin fee) x minutes not
       completed / 330, the admin fee at most $50 (admin_fee_cents()).
    """
    if amount_paid_cents <= 0:
        return {"basis": "nothing_paid", "refund_cents": 0, "admin_fee_cents": 0}
    if requested_at < cancel_deadline_utc(signed_at):
        return {"basis": "cancellation_window", "refund_cents": amount_paid_cents, "admin_fee_cents": 0}
    if course_completed:
        return {"basis": "course_completed", "refund_cents": 0, "admin_fee_cents": 0}
    fee = admin_fee_cents() if admin_fee is None else admin_fee
    fee = max(0, min(int(fee), MAX_ADMIN_FEE_CENTS, amount_paid_cents))
    done = max(0, min(int(credited_minutes), REQUIRED_MINUTES))
    cents = ((amount_paid_cents - fee) * (REQUIRED_MINUTES - done) + REQUIRED_MINUTES // 2) // REQUIRED_MINUTES
    return {"basis": "clock_hours", "refund_cents": int(cents), "admin_fee_cents": fee}


def credited_minutes(c, user_id: int) -> int:
    """Credited adult instructional minutes (chapter_seconds of adult chapters)."""
    ids = chapter_order()
    if not ids:
        return 0
    row = c.execute(f"SELECT COALESCE(SUM(seconds), 0) AS s FROM chapter_seconds WHERE user_id = ? "
                    f"AND chapter_id IN ({','.join('?' * len(ids))})", (user_id, *ids)).fetchone()
    return int(row["s"]) // 60


def refund_quote(c, enr, on: Optional[datetime] = None) -> dict:
    from backend.family import _amount_paid
    on = on or _now()
    paid, _ = _amount_paid(c, enr["id"])
    signed = datetime.fromisoformat(enr["signed_at"]) if enr["signed_at"] else on
    mins = credited_minutes(c, enr["parent_user_id"])
    q = compute_adult_refund(amount_paid_cents=paid, signed_at=signed, requested_at=on,
                             credited_minutes=mins, course_completed=enr["status"] == "completed")
    q.update({"amount_paid_cents": paid, "credited_minutes": mins, "required_minutes": REQUIRED_MINUTES,
              "cancel_deadline_utc": _iso(cancel_deadline_utc(signed)) if enr["signed_at"] else None,
              "refund_due_days": REFUND_DUE_DAYS})
    return q


# ---------------------------------------------------------------- contract (ADE-005-2)

def _instructor_env() -> dict:
    name = os.environ.get("GOODLANE_ADULT_INSTRUCTOR_NAME", "").strip()
    lic = os.environ.get("GOODLANE_ADULT_INSTRUCTOR_LICENSE", "").strip()
    return {"name": name or None, "license": lic or None}


def render_contract(c, enr, lang: str = "en", on: Optional[date] = None) -> str:
    """Deterministic contract text for this enrolment, provider config, language
    and date: the SHA-256 of this exact string is what the student signs."""
    from backend import provider_info
    from backend.billing import PLAN_CATALOG
    from backend.family import _mdy, _money, three_day_cancel_last_day, tx_date, _provider_lines, _grievance
    en = lang != "es"
    p = provider_info.provider()
    x = {"p": p, "lic_name": provider_info.licensed_name(), "tdlr": provider_info.TDLR_COMPLAINT_CONTACT,
         "rep": os.environ.get("GOODLANE_PROVIDER_REP_NAME", "").strip()}
    signed_on = tx_date(datetime.fromisoformat(enr["signed_at"])) if enr["signed_at"] else (on or tx_date(_now()))
    last_day = _mdy(three_day_cancel_last_day(signed_on).isoformat())
    price = _money(int(PLAN_CATALOG[SKU]["price_cents"]))
    fee = admin_fee_cents()
    ins = _instructor_env()
    student = " ".join(v for v in (enr["student_legal_first"], enr["student_legal_middle"],
                                   enr["student_legal_last"], enr["student_suffix"]) if v)
    addr = ", ".join(v for v in (enr["student_address_line1"], enr["student_address_line2"],
                                 enr["student_city"]) if v) + f', {enr["student_state"]} {enr["student_zip"]}'
    L: list[str] = []
    if en:
        L += ["ADULT DRIVER EDUCATION ENROLLMENT CONTRACT: SIX-HOUR ONLINE COURSE",
              f"Contract version {CONTRACT_VERSION}. Follows TDLR sample contract ADE-005-2 and 16 TAC §84.503.",
              "", "1. PROVIDER"]
    else:
        L += ["CONTRATO DE INSCRIPCIÓN DE EDUCACIÓN VIAL PARA ADULTOS: CURSO EN LÍNEA DE SEIS HORAS",
              f"Versión del contrato {CONTRACT_VERSION}. Sigue el contrato modelo ADE-005-2 de TDLR y 16 TAC §84.503.",
              "", "1. PROVEEDOR"]
    L += _provider_lines(x, en)
    if en:
        L += ["", "2. STUDENT",
              f"Legal name: {student}", f"Date of birth: {_mdy(enr['student_dob'])}",
              f"Address: {addr}", f"Phone: {enr['student_phone']}", f"Email: {enr['student_email'] or ''}",
              "The student is at least 18 years old and signs this contract personally.",
              "", "3. COURSE",
              "Texas adult driver education, six-hour online course (16 TAC §84.503): 360 minutes, of which at "
              "least 330 minutes are instruction, covering the TDLR Program of Instruction for the adult "
              "six-hour course (topics 1-9). There is no daily limit and no completion deadline. You sign in "
              "with your own username and password and may review completed material at no charge. The "
              "Texas Driver Handbook is available throughout the course.",
              "Licensed instructor: " + (f"{ins['name']}, TDLR instructor licence {ins['license']}" if ins["name"]
                                          else "a TDLR-licensed driver education instructor") +
              f". Instructor and technical help: {p['support_hours']}, {p['support_email']}.",
              "", "4. TUITION",
              f"Total course price: {price}, paid once. There are no other fees.",
              "", "5. VALIDATION AND EXAMS",
              "During the course you answer personal validation questions (90 seconds each; more than 30% wrong "
              "stops the course until we review it) and at least two participation questions for each of "
              "topics 2-8. The final exam has 30 questions: 15 on highway signs and 15 on traffic laws, drawn "
              "from two separate question banks. You must score at least 70% on EACH part. If you do not, you "
              "may retake it with different questions. After three failed final exams the course is failed "
              "and must be taken again. Exam questions and answers are never shown before or after the exam.",
              "", "6. CERTIFICATE",
              "On completion a TDLR-licensed instructor signs your ADEE-1317 certificate, showing your road "
              "signs and road rules results, within 15 working days, and we report it to TDLR. DPS accepts "
              "these results in place of its written knowledge test (TDLR: exam results are valid for two "
              "years). You must still complete Impact Texas Adult Drivers (ITAD) and the DPS driving test. A "
              "certificate may be withheld only for an unpaid amount owed under this contract.",
              "", "7. CANCELLATION AND REFUNDS",
              f"You may cancel for a full refund until the later of 72 hours after you sign and midnight "
              f"(Central Time) of the third business day after you sign (not counting Saturdays, Sundays or "
              f"legal holidays). If you sign today, that is midnight at the end of {last_day} or 72 hours after "
              f"signing, whichever is later.",
              f"After that, if you cancel or we end your enrolment before you finish, you are refunded for "
              f"the clock hours of instruction you have not completed: (amount paid minus an administrative "
              f"fee of {_money(fee)}, never more than $50.00) multiplied by the share of the 330 instructional "
              f"minutes not completed. No refund is due once the course is completed.",
              f"Refunds are paid within {REFUND_DUE_DAYS} days of the cancellation or termination, to the "
              f"original payment method. If we cancel or stop offering the course before you finish, you "
              f"receive a full refund.",
              "", "8. COMPLAINTS"]
    else:
        L += ["", "2. ESTUDIANTE",
              f"Nombre legal: {student}", f"Fecha de nacimiento: {_mdy(enr['student_dob'])}",
              f"Dirección: {addr}", f"Teléfono: {enr['student_phone']}", f"Correo: {enr['student_email'] or ''}",
              "El estudiante tiene al menos 18 años y firma este contrato personalmente.",
              "", "3. CURSO",
              "Educación vial para adultos en Texas, curso en línea de seis horas (16 TAC §84.503): 360 "
              "minutos, de los cuales al menos 330 son de instrucción, que cubren el Programa de Instrucción "
              "de TDLR para el curso de adultos de seis horas (temas 1-9). No hay límite diario ni fecha límite "
              "para terminar. Usted entra con su propio usuario y contraseña y puede repasar sin costo el "
              "material terminado. El Manual del Conductor de Texas está disponible durante todo el curso.",
              "Instructor con licencia: " + (f"{ins['name']}, licencia de instructor de TDLR {ins['license']}"
                                              if ins["name"] else "un instructor de educación vial con licencia de TDLR") +
              f". Ayuda del instructor y técnica: {p['support_hours_es']}, {p['support_email']}.",
              "", "4. COSTO",
              f"Precio total del curso: {price}, en un solo pago. No hay otros cargos.",
              "", "5. VALIDACIÓN Y EXÁMENES",
              "Durante el curso responde preguntas personales de validación (90 segundos cada una; más del 30% "
              "incorrectas detiene el curso hasta que lo revisemos) y al menos dos preguntas de participación en "
              "cada uno de los temas 2-8. El examen final tiene 30 preguntas: 15 de señales de tránsito y 15 de "
              "leyes de tránsito, tomadas de dos bancos de preguntas distintos. Debe sacar al menos 70% en CADA "
              "parte. Si no, puede repetirlo con preguntas diferentes. Después de tres exámenes finales "
              "reprobados el curso queda reprobado y debe tomarse de nuevo. Las preguntas y respuestas del "
              "examen nunca se muestran antes ni después del examen.",
              "", "6. CERTIFICADO",
              "Al terminar, un instructor con licencia de TDLR firma su certificado ADEE-1317, con sus "
              "resultados de señales y de leyes de tránsito, dentro de 15 días hábiles, y lo reportamos a TDLR. "
              "El DPS acepta estos resultados en lugar de su examen escrito (TDLR: los resultados valen por dos "
              "años). Aún debe completar Impact Texas Adult Drivers (ITAD) y el examen de manejo del DPS. Un "
              "certificado solo puede retenerse por un monto impago bajo este contrato.",
              "", "7. CANCELACIÓN Y REEMBOLSOS",
              f"Puede cancelar con reembolso total hasta lo que ocurra más tarde: 72 horas después de firmar o "
              f"la medianoche (hora del centro) del tercer día hábil después de firmar (sin contar sábados, "
              f"domingos ni días feriados). Si firma hoy, es la medianoche al final del {last_day} o 72 horas "
              f"después de firmar, lo que ocurra más tarde.",
              f"Después, si usted cancela o terminamos su inscripción antes de que termine, se le reembolsan las "
              f"horas reloj de instrucción no completadas: (monto pagado menos un cargo administrativo de "
              f"{_money(fee)}, nunca más de $50.00) multiplicado por la parte de los 330 minutos de instrucción "
              f"no completados. No hay reembolso una vez terminado el curso.",
              f"Los reembolsos se pagan dentro de {REFUND_DUE_DAYS} días de la cancelación o terminación, al "
              f"método de pago original. Si cancelamos o dejamos de ofrecer el curso antes de que termine, "
              f"recibe un reembolso total.",
              "", "8. QUEJAS"]
    L += _grievance(x, en)
    if en:
        L += ["", "9. ACKNOWLEDGMENT",
              "I am at least 18 years old. I have read this contract, I understand it, and I will receive a copy "
              "by email. I agree to sign it electronically by typing my full legal name.",
              f"Course: Adult Driver Education, six hours online. Price: {price}."]
    else:
        L += ["", "9. RECONOCIMIENTO",
              "Tengo al menos 18 años. He leído este contrato, lo entiendo y recibiré una copia por correo "
              "electrónico. Acepto firmarlo electrónicamente escribiendo mi nombre legal completo.",
              f"Curso: Educación vial para adultos, seis horas en línea. Precio: {price}."]
    return "\n".join(L).strip() + "\n"


# ---------------------------------------------------------------- progress

def _completed(c, user_id: int) -> set[str]:
    return {r["lesson_id"] for r in c.execute(
        "SELECT lesson_id FROM completed_lessons WHERE user_id = ? AND lesson_id GLOB 'A[0-9]*'", (user_id,))}


def participation_passed(c, user_id: int, unit: str) -> bool:
    return c.execute("SELECT 1 FROM adult_attempts WHERE user_id = ? AND kind = 'participation' AND unit = ? "
                     "AND status = 'passed' LIMIT 1", (user_id, unit)).fetchone() is not None


def unit_complete(c, user_id: int, unit: str, done: Optional[set] = None) -> bool:
    done = _completed(c, user_id) if done is None else done
    chs = unit_chapters(unit)
    if not chs or any(cid not in done for cid in chs):
        return False
    return (not participation_required(unit)) or participation_passed(c, user_id, unit)


def final_failed_attempts(c, user_id: int) -> int:
    return c.execute("SELECT COUNT(*) AS n FROM adult_attempts WHERE user_id = ? AND kind = 'final' "
                     "AND status = 'failed'", (user_id,)).fetchone()["n"]


def final_passed_attempt(c, user_id: int) -> Optional[sqlite3.Row]:
    return c.execute("SELECT * FROM adult_attempts WHERE user_id = ? AND kind = 'final' AND status = 'passed' "
                     "ORDER BY id LIMIT 1", (user_id,)).fetchone()


def course_failed(c, user_id: int) -> bool:
    return final_failed_attempts(c, user_id) >= FINAL_MAX_FAILED


def _open_attempt(c, user_id: int, kind: str, unit: Optional[str] = None) -> Optional[sqlite3.Row]:
    return c.execute("SELECT * FROM adult_attempts WHERE user_id = ? AND kind = ? AND unit IS ? "
                     "AND status = 'open' ORDER BY id DESC LIMIT 1", (user_id, kind, unit)).fetchone()


def unlock_state(c, user_id: int, chapter_id: str) -> dict:
    """{unlocked, reason, module} for an adult chapter (timer.py calls this).
    Chapters open in course order; a unit's first chapter needs the previous
    unit complete (its participation questions passed). Nothing opens after
    the course is failed or while the final exam is open."""
    if course_failed(c, user_id):
        return {"unlocked": False, "reason": "course_failed", "module": None}
    if _open_attempt(c, user_id, "final") is not None:
        return {"unlocked": False, "reason": "assessment_in_progress", "module": None}
    order = chapter_order()
    if chapter_id not in order:
        return {"unlocked": False, "reason": "unknown_chapter", "module": None}
    i = order.index(chapter_id)
    if i == 0:
        return {"unlocked": True, "reason": None, "module": None}
    prev = order[i - 1]
    done = _completed(c, user_id)
    if prev not in done:
        return {"unlocked": False, "reason": "previous_chapter", "module": None}
    if unit_of(prev) != unit_of(chapter_id) and not unit_complete(c, user_id, unit_of(prev), done):
        return {"unlocked": False, "reason": "unit_participation", "module": unit_of(prev)}
    return {"unlocked": True, "reason": None, "module": None}


def time_per_unit(c, user_id: int) -> dict[str, int]:
    """Credited seconds per unit (§84.503(e): time per unit)."""
    secs = {r["chapter_id"]: int(r["seconds"] or 0) for r in c.execute(
        "SELECT chapter_id, seconds FROM chapter_seconds WHERE user_id = ? AND chapter_id GLOB 'A[0-9]*'",
        (user_id,))}
    out = {u: 0 for u in units()}
    for cid, s in secs.items():
        out[unit_of(cid)] = out.get(unit_of(cid), 0) + s
    return out


def final_eligibility(c, user_id: int) -> dict:
    done = _completed(c, user_id)
    missing = [u for u in units() if not unit_complete(c, user_id, u, done)]
    mins = credited_minutes(c, user_id)
    reasons = ([f"unit_{u}" for u in missing] + (["instruction_minutes"] if mins < REQUIRED_MINUTES else [])
               + (["no_units"] if not units() else []))
    return {"eligible": not reasons, "missing": reasons, "credited_minutes": mins}


def _pct(n: Optional[int], d: Optional[int]) -> Optional[int]:
    return None if not d else int(round(100 * (n or 0) / d))


def chapter_score(c, user_id: int, chapter_id: str) -> dict:
    """Knowledge check (formative, like quiz.chapter_score): latest answer per
    question; passed at 70 %."""
    keys = answer_keys().get(chapter_id, {})
    total = len(keys)
    if total == 0:
        return {"correct": 0, "answered": 0, "total": 0, "pct": 1.0, "passed": True}
    rows = c.execute(
        "SELECT question_key, correct FROM quiz_responses r WHERE user_id = ? AND chapter_id = ? "
        "AND id = (SELECT MAX(id) FROM quiz_responses r2 WHERE r2.user_id = r.user_id "
        "AND r2.question_key = r.question_key)", (user_id, chapter_id)).fetchall()
    rows = [r for r in rows if r["question_key"] in keys]
    correct = sum(1 for r in rows if r["correct"])
    pct = correct / total
    return {"correct": correct, "answered": len(rows), "total": total, "pct": round(pct, 4),
            "passed": pct + 1e-9 >= PASS}


def completion_for(c, user_id: int) -> Optional[dict]:
    """The passed final + course evidence, or None if the course isn't complete."""
    att = final_passed_attempt(c, user_id)
    if att is None:
        return None
    from backend.family import tx_date
    return {"attempt_id": att["id"], "completed_at": att["submitted_at"],
            "completion_date": tx_date(datetime.fromisoformat(att["submitted_at"])).isoformat(),
            "signs_pct": _pct(att["signs_correct"], att["signs_total"]),
            "laws_pct": _pct(att["laws_correct"], att["laws_total"]),
            "credited_minutes": credited_minutes(c, user_id)}


def _enrollment_view(c, enr) -> Optional[dict]:
    if enr is None:
        return None
    from backend.family import _payments, _refunds
    d = {k: enr[k] for k in ("id", "status", "student_legal_first", "student_legal_middle", "student_legal_last",
                             "student_suffix", "student_dob", "student_sex", "student_address_line1",
                             "student_address_line2", "student_city", "student_state", "student_zip",
                             "student_phone", "student_email", "signed_at", "contract_version",
                             "contract_language", "contract_sha256", "activated_at", "created_at")}
    d["sku"] = SKU
    d["payments"] = _payments(c, enr["id"])
    d["refunds"] = _refunds(c, enr["id"])
    if enr["status"] in ("signed", "active", "failed"):
        d["refund_quote"] = refund_quote(c, enr)
    return d


def status_for(c, user_id: int) -> dict:
    from backend.billing import adult_plan_available
    from backend.compliance.identity import has_pending_challenge, is_seeded
    enr = adult_enrollment(c, user_id)
    done = _completed(c, user_id)
    out_units = []
    for u in units():
        chs = unit_chapters(u)
        first = unlock_state(c, user_id, chs[0]) if chs else {"unlocked": False}
        req = PARTICIPATION_N if participation_required(u) else 0
        out_units.append({
            "id": u, "unlocked": bool(first["unlocked"]) or u in {unit_of(x) for x in done},
            "completed": unit_complete(c, user_id, u, done),
            "chapters": [{"id": cid, "completed": cid in done, "floor_minutes": chapter_floors()[cid]}
                         for cid in chs],
            "participation": {"required": req, "passed": participation_passed(c, user_id, u) if req else True,
                              "available": bool(req) and all(cid in done for cid in chs)},
        })
    last = c.execute("SELECT * FROM adult_attempts WHERE user_id = ? AND kind = 'final' AND status != 'open' "
                     "ORDER BY id DESC LIMIT 1", (user_id,)).fetchone()
    passed = final_passed_attempt(c, user_id)
    shown = passed or last
    elig = final_eligibility(c, user_id)
    n_att = c.execute("SELECT COUNT(*) AS n FROM adult_attempts WHERE user_id = ? AND kind = 'final'",
                      (user_id,)).fetchone()["n"]
    failed = course_failed(c, user_id)
    cert = None
    try:
        from backend.certificates import adult_certificate_status
        cert = adult_certificate_status(c, user_id)
    except (ImportError, AttributeError):
        cert = None
    return {
        "plan_available": adult_plan_available(),
        "enrollment": _enrollment_view(c, enr),
        "units": out_units,
        "minutes": {"credited": elig["credited_minutes"], "required": REQUIRED_MINUTES,
                    "per_unit_seconds": time_per_unit(c, user_id)},
        "final": {"eligible": elig["eligible"] and not failed and passed is None, "missing": elig["missing"],
                  "attempts": n_att, "failed_attempts": final_failed_attempts(c, user_id),
                  "max_failed_attempts": FINAL_MAX_FAILED, "passed": passed is not None,
                  "open": _open_attempt(c, user_id, "final") is not None,
                  "signs_pct": _pct(shown["signs_correct"], shown["signs_total"]) if shown else None,
                  "laws_pct": _pct(shown["laws_correct"], shown["laws_total"]) if shown else None},
        "failed": failed,
        "identity": {"seeded": is_seeded(c, user_id), "pending": has_pending_challenge(c, user_id)},
        "certificate": cert,
    }


# ---------------------------------------------------------------- question attempts

def _seen(c, user_id: int, kind: str, unit: Optional[str], bank: Optional[str] = None) -> dict[str, int]:
    q = ("SELECT i.question_id AS qid, MAX(a.id) AS last FROM adult_attempt_items i "
         "JOIN adult_attempts a ON a.id = i.attempt_id WHERE a.user_id = ? AND a.kind = ? AND a.unit IS ?")
    args: list[Any] = [user_id, kind, unit]
    if bank:
        q += " AND i.bank = ?"
        args.append(bank)
    return {r["qid"]: r["last"] for r in c.execute(q + " GROUP BY i.question_id", tuple(args)).fetchall()}


def _add_item(c, attempt_id: int, position: int, bank: str, q: dict, now: datetime) -> None:
    n = len(q["en"]["options"])
    order = list(range(n))
    _rng.shuffle(order)
    shown = {lang: {"q": q[lang]["q"], "options": [q[lang]["options"][i] for i in order]} for lang in ("en", "es")}
    c.execute("INSERT INTO adult_attempt_items (attempt_id, position, bank, question_id, shown_json, option_order, "
              "correct_index, retain_until) VALUES (?,?,?,?,?,?,?,?)",
              (attempt_id, position, bank, q["id"], json.dumps(shown, ensure_ascii=False), json.dumps(order),
               int(q["correct"]), _retain(now)))


def _item_public_id(it) -> str:
    return f'{it["bank"]}:{it["question_id"]}'


def attempt_payload(c, att) -> dict:
    """What the student sees: questions with shuffled options, never answers."""
    items = c.execute("SELECT * FROM adult_attempt_items WHERE attempt_id = ? ORDER BY position",
                      (att["id"],)).fetchall()
    qs = []
    for it in items:
        shown = json.loads(it["shown_json"])
        q = {"id": _item_public_id(it), "position": it["position"], "en": shown["en"], "es": shown["es"]}
        if att["kind"] == "final":
            q["section"] = it["bank"]
        qs.append(q)
    out = {"attempt_id": att["id"], "kind": att["kind"], "attempt_no": att["attempt_no"], "questions": qs}
    if att["kind"] == "participation":
        out["unit"] = att["unit"]
    if att["expires_at"]:
        out["expires_at"] = att["expires_at"]
        out["seconds_remaining"] = max(0, int((datetime.fromisoformat(att["expires_at"]) - _now()).total_seconds()))
    return out


def _new_attempt(c, user_id: int, kind: str, unit: Optional[str], lang: str,
                 picks: list[tuple[str, dict]], expires: Optional[datetime]) -> sqlite3.Row:
    now = _now()
    enr = adult_enrollment(c, user_id)
    n = c.execute("SELECT COUNT(*) AS n FROM adult_attempts WHERE user_id = ? AND kind = ? AND unit IS ?",
                  (user_id, kind, unit)).fetchone()["n"]
    cur = c.execute("INSERT INTO adult_attempts (user_id, enrollment_id, kind, unit, attempt_no, lang, started_at, "
                    "expires_at, retain_until) VALUES (?,?,?,?,?,?,?,?,?)",
                    (user_id, enr["id"] if enr else None, kind, unit, n + 1, lang, _iso(now),
                     _iso(expires) if expires else None, _retain(now)))
    aid = cur.lastrowid
    for pos, (bank, q) in enumerate(picks):
        _add_item(c, aid, pos, bank, q, now)
    _audit(c, user_id, f"adult_{kind}_started", unit,
           {"attempt_id": aid, "attempt_no": n + 1, "questions": [f"{b}:{q['id']}" for b, q in picks]})
    return c.execute("SELECT * FROM adult_attempts WHERE id = ?", (aid,)).fetchone()


def _grade(c, att, answers: dict[str, int], expired: bool = False) -> dict:
    """Record each response (§84.503(e)) and score the attempt."""
    now = _now()
    items = c.execute("SELECT * FROM adult_attempt_items WHERE attempt_id = ? ORDER BY position",
                      (att["id"],)).fetchall()
    tally: dict[str, list[int]] = {}
    log = []
    for it in items:
        choice = None if expired else answers.get(_item_public_id(it))
        order = json.loads(it["option_order"])
        ok = choice is not None and 0 <= choice < len(order) and order[choice] == it["correct_index"]
        c.execute("UPDATE adult_attempt_items SET choice = ?, correct = ?, answered_at = ? WHERE id = ?",
                  (choice, 1 if ok else 0, _iso(now) if choice is not None else None, it["id"]))
        key = it["bank"] if att["kind"] == "final" else "all"
        t = tally.setdefault(key, [0, 0])
        t[0] += 1 if ok else 0
        t[1] += 1
        log.append({"question": _item_public_id(it), "choice": choice, "correct": ok})
    return {"tally": tally, "log": log, "now": now}


class AnswerItem(BaseModel):
    id: str = Field(min_length=1, max_length=80)
    choice: int = Field(ge=0, le=9)


class SubmitIn(BaseModel):
    answers: list[AnswerItem] = Field(default_factory=list, max_length=60)
    attempt_id: Optional[int] = None


class StartIn(BaseModel):
    lang: str = Field(default="en", pattern="^(en|es)$")


def _finish_final(c, att, answers: dict[str, int], expired: bool) -> dict:
    from backend.family import set_enrollment_status
    g = _grade(c, att, answers, expired)
    s = g["tally"].get("signs", [0, 0])
    l_ = g["tally"].get("laws", [0, 0])
    passed = (not expired and s[1] > 0 and l_[1] > 0
              and s[0] / s[1] + 1e-9 >= PASS and l_[0] / l_[1] + 1e-9 >= PASS)
    c.execute("UPDATE adult_attempts SET submitted_at = ?, status = ?, expired = ?, correct = ?, total = ?, "
              "signs_correct = ?, signs_total = ?, laws_correct = ?, laws_total = ? WHERE id = ?",
              (_iso(g["now"]), "passed" if passed else "failed", 1 if expired else 0, s[0] + l_[0],
               s[1] + l_[1], s[0], s[1], l_[0], l_[1], att["id"]))
    uid = att["user_id"]
    _audit(c, uid, "adult_final_submitted", None,
           {"attempt_id": att["id"], "attempt_no": att["attempt_no"], "expired": expired,
            "signs": f"{s[0]}/{s[1]}", "laws": f"{l_[0]}/{l_[1]}", "passed": passed, "responses": g["log"]})
    enr = adult_enrollment(c, uid)
    failed_n = final_failed_attempts(c, uid)
    if passed:
        comp = completion_for(c, uid)
        evidence = {"enrollment_id": enr["id"] if enr else None, "final_attempt_id": att["id"],
                    "signs_pct": comp["signs_pct"], "laws_pct": comp["laws_pct"],
                    "credited_minutes": comp["credited_minutes"], "per_unit_seconds": time_per_unit(c, uid)}
        c.execute("INSERT OR IGNORE INTO course_completions (teen_user_id, kind, completed_at, recorded_at, "
                  "evidence_json, retain_until) VALUES (?, 'adult_course', ?, ?, ?, ?)",
                  (uid, comp["completed_at"], _iso(g["now"]), json.dumps(evidence, sort_keys=True), _retain()))
        _audit(c, uid, "adult_course_completed", None, evidence)
        if enr and enr["status"] == "active":
            set_enrollment_status(c, enr["id"], "completed", "adult final exam passed")
    elif failed_n >= FINAL_MAX_FAILED:
        _audit(c, uid, "adult_course_failed", None, {"failed_attempts": failed_n})
        if enr and enr["status"] == "active":
            set_enrollment_status(c, enr["id"], "failed", f"{failed_n} failed final exams (16 TAC §84.503(d))")
    return {"signs_pct": _pct(s[0], s[1]), "laws_pct": _pct(l_[0], l_[1]), "passed": passed,
            "expired": expired, "attempts_remaining": max(0, FINAL_MAX_FAILED - failed_n),
            "course_failed": failed_n >= FINAL_MAX_FAILED}


def _expired(att) -> bool:
    return bool(att["expires_at"]) and _now() > datetime.fromisoformat(att["expires_at"]) + timedelta(
        seconds=SUBMIT_GRACE_SECONDS)


# ---------------------------------------------------------------- schemas

_NAME = r"^[A-Za-zÀ-ÖØ-öø-ÿ' .\-]+$"


class EnrollIn(BaseModel):
    student_legal_first: str = Field(min_length=1, max_length=60, pattern=_NAME)
    student_legal_middle: Optional[str] = Field(default=None, max_length=60, pattern=_NAME)
    student_legal_last: str = Field(min_length=1, max_length=60, pattern=_NAME)
    student_suffix: Optional[str] = Field(default=None, max_length=10, pattern=r"^[A-Za-z.]*$")
    student_dob: date
    student_sex: str = Field(pattern="^(F|M)$")      # Versa ADE row "Gender"
    student_address_line1: str = Field(min_length=3, max_length=120)
    student_address_line2: Optional[str] = Field(default=None, max_length=120)
    student_city: str = Field(min_length=2, max_length=60)
    student_state: str = Field(min_length=2, max_length=2, pattern=r"^[A-Za-z]{2}$")
    student_zip: str = Field(pattern=r"^\d{5}(-\d{4})?$")
    student_phone: str = Field(min_length=10, max_length=20, pattern=r"^[0-9()+\-. ]+$")
    student_email: Optional[str] = Field(default=None, max_length=120, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    language: str = Field(default="en", pattern="^(en|es)$")


class SignIn(BaseModel):
    typed_name: str = Field(min_length=3, max_length=130)
    consent: bool
    contract_sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    language: str = Field(default="en", pattern="^(en|es)$")


class CancelIn(BaseModel):
    reason: Optional[str] = Field(default=None, max_length=500)
    confirm: str = Field(pattern="^CANCEL$")


class QuizAnswerIn(BaseModel):
    key: str = Field(min_length=5, max_length=24, pattern=r"^A[0-9]+\.[0-9]+:[0-9]+$")
    choice: int = Field(ge=0, le=9)


class CertIssueIn(BaseModel):
    user_id: int
    typed_name: str = Field(min_length=2, max_length=120)
    consent: bool
    lang: str = Field(default="en", pattern="^(en|es)$")


# ---------------------------------------------------------------- routes

def bind_routes(require_user, require_adult, require_admin, db_factory, client_ip: Callable[[Request], str]):
    # Fresh routers per app instance (tests re-import main with a new DB).
    global router, admin_router
    router = APIRouter(prefix="/api/adult")
    admin_router = APIRouter(prefix="/api/admin/adult")

    def _meta(request: Request) -> tuple[str, str]:
        try:
            ip = client_ip(request)
        except Exception:
            ip = request.client.host if request.client else ""
        return ip, (request.headers.get("user-agent") or "")[:300]

    def _require_open():
        from backend.billing import adult_plan_available
        if not adult_plan_available():
            raise HTTPException(status_code=409, detail={"error": "adult_course_not_available"})

    def _not_admin(user):
        if user["role"] == "admin":
            raise HTTPException(status_code=403, detail={"error": "student_account_required"})

    @router.get("/status")
    def get_status(user=Depends(require_user)):
        with db_factory() as c:
            return status_for(c, user["id"])

    # ----- enrolment + contract (any signed-in non-admin account; 18+) -----

    @router.post("/enroll")
    def enroll(payload: EnrollIn, user=Depends(require_user)):
        from backend.family import tx_date
        _not_admin(user)
        _require_open()
        today = tx_date(_now())
        if _age(payload.student_dob, today) < STUDENT_MIN_AGE:
            raise HTTPException(status_code=422, detail={"error": "student_under_18", "min_age": STUDENT_MIN_AGE})
        if user["date_of_birth"] and user["date_of_birth"] != payload.student_dob.isoformat():
            raise HTTPException(status_code=409, detail={"error": "dob_mismatch"})
        d = payload.model_dump(exclude={"language"})
        d["student_dob"] = payload.student_dob.isoformat()
        d["student_state"] = d["student_state"].upper()
        now = _iso(_now())
        with db_factory() as c:
            cur_enr = adult_enrollment(c, user["id"], live_only=True)
            if cur_enr is not None and cur_enr["status"] != "draft":
                raise HTTPException(status_code=409, detail={"error": "already_enrolled",
                                                              "status": cur_enr["status"]})
            if cur_enr is not None:
                c.execute(f"UPDATE enrollments SET {', '.join(k + ' = ?' for k in d)}, updated_at = ? WHERE id = ?",
                          tuple(d.values()) + (now, cur_enr["id"]))
                eid = cur_enr["id"]
                _audit(c, user["id"], "adult_enrollment_draft_updated", None, {"enrollment_id": eid})
            else:
                cols = list(d.keys())
                cur = c.execute(
                    f"INSERT INTO enrollments ({', '.join(cols)}, parent_user_id, sku, status, created_at, "
                    f"updated_at, retain_until) VALUES ({', '.join('?' * len(cols))}, ?, 'adult', 'draft', ?, ?, ?)",
                    tuple(d[k] for k in cols) + (user["id"], now, now, _retain()))
                eid = cur.lastrowid
                _audit(c, user["id"], "adult_enrollment_created", None, {"enrollment_id": eid})
            row = c.execute("SELECT * FROM enrollments WHERE id = ?", (eid,)).fetchone()
            text = render_contract(c, row, payload.language, on=today)
        from backend.family import contract_sha256
        return {"ok": True, "id": eid, "status": "draft",
                "contract": {"text": text, "sha256": contract_sha256(text), "version": CONTRACT_VERSION,
                             "language": payload.language}}

    @router.get("/contract")
    def get_contract(lang: str = "en", user=Depends(require_user)):
        from backend.family import contract_sha256, signature_block
        lang = "es" if lang == "es" else "en"
        with db_factory() as c:
            enr = adult_enrollment(c, user["id"])
            if enr is None:
                raise HTTPException(status_code=404, detail={"error": "no_adult_enrollment"})
            sig = c.execute("SELECT * FROM contract_signatures WHERE enrollment_id = ? ORDER BY id DESC LIMIT 1",
                            (enr["id"],)).fetchone()
            if sig:
                return {"signed": True, "enrollment_id": enr["id"], "text": sig["contract_text"],
                        "sha256": sig["contract_sha256"], "version": sig["contract_version"],
                        "language": sig["contract_language"], "status": enr["status"],
                        "signature_block": signature_block(sig, sig["contract_language"])}
            _require_open()
            text = render_contract(c, enr, lang)
        return {"signed": False, "enrollment_id": enr["id"], "text": text, "sha256": contract_sha256(text),
                "version": CONTRACT_VERSION, "language": lang, "status": enr["status"]}

    @router.post("/sign")
    def sign(payload: SignIn, request: Request, user=Depends(require_user)):
        from backend.family import _email_verified, _norm_name, contract_sha256, signature_block, \
            set_enrollment_status, tx_date
        from backend.mailer import send_email
        _not_admin(user)
        _require_open()
        if not payload.consent:
            raise HTTPException(status_code=422, detail={"error": "consent_required"})
        ip, ua = _meta(request)
        with db_factory() as c:
            enr = adult_enrollment(c, user["id"])
            if enr is None or enr["status"] != "draft":
                raise HTTPException(status_code=409, detail={"error": "no_draft_enrollment"})
            if not _email_verified(c, user["id"]):
                raise HTTPException(status_code=409, detail={"error": "email_not_verified"})
            legal = " ".join(v for v in (enr["student_legal_first"], enr["student_legal_middle"],
                                         enr["student_legal_last"], enr["student_suffix"]) if v)
            short = f'{enr["student_legal_first"]} {enr["student_legal_last"]}'
            if _norm_name(payload.typed_name) not in {_norm_name(legal), _norm_name(short)}:
                raise HTTPException(status_code=422, detail={"error": "typed_name_mismatch"})
            today = tx_date(_now())
            if _age(date.fromisoformat(enr["student_dob"]), today) < STUDENT_MIN_AGE:
                raise HTTPException(status_code=422, detail={"error": "student_under_18"})
            text = render_contract(c, enr, payload.language, on=today)
            digest = contract_sha256(text)
            if digest != payload.contract_sha256:
                raise HTTPException(status_code=409, detail={"error": "contract_changed"})
            now = _iso(_now())
            cur = c.execute(
                "INSERT INTO contract_signatures (enrollment_id, signer_user_id, signer_role, typed_name, consent, "
                "signed_at, ip, user_agent, contract_version, contract_language, contract_sha256, contract_text, "
                "retain_until) VALUES (?, ?, 'adult_student', ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)",
                (enr["id"], user["id"], payload.typed_name.strip(), now, ip, ua, CONTRACT_VERSION,
                 payload.language, digest, text, _retain()))
            sig_id = cur.lastrowid
            c.execute("UPDATE enrollments SET signed_at = ?, contract_version = ?, contract_language = ?, "
                      "contract_sha256 = ?, start_date = ?, updated_at = ? WHERE id = ?",
                      (now, CONTRACT_VERSION, payload.language, digest, today.isoformat(), now, enr["id"]))
            _audit(c, user["id"], "adult_contract_signed", None,
                   {"enrollment_id": enr["id"], "sha256": digest, "version": CONTRACT_VERSION,
                    "language": payload.language, "ip": ip})
            set_enrollment_status(c, enr["id"], "signed", "adult contract signed by student")
            sig = c.execute("SELECT * FROM contract_signatures WHERE id = ?", (sig_id,)).fetchone()
            es = payload.language == "es"
            mail = send_email(c, to=user["email"],
                              subject=("Tu contrato de inscripción de Goodlane (copia)" if es
                                       else "Your Goodlane enrollment contract (copy)"),
                              text=text + signature_block(sig, payload.language), kind="contract_copy")
            c.execute("UPDATE contract_signatures SET email_outbox_id = ?, email_status = ? WHERE id = ?",
                      (mail.get("id"), mail.get("status"), sig_id))
            deadline = _iso(cancel_deadline_utc(datetime.fromisoformat(now)))
        return {"ok": True, "status": "signed", "enrollment_id": enr["id"], "sha256": digest,
                "email_sent": bool(mail.get("ok")), "cancel_deadline_utc": deadline,
                "checkout": {"sku": SKU, "enrollment_id": enr["id"]}}

    @router.get("/refund-quote")
    def get_refund_quote(user=Depends(require_user)):
        with db_factory() as c:
            enr = adult_enrollment(c, user["id"])
            if enr is None:
                raise HTTPException(status_code=404, detail={"error": "no_adult_enrollment"})
            return refund_quote(c, enr)

    @router.post("/cancel")
    def cancel(payload: CancelIn, user=Depends(require_user)):
        from backend.family import _amount_paid, set_enrollment_status
        with db_factory() as c:
            enr = adult_enrollment(c, user["id"])
            if enr is None or enr["status"] not in ("draft", "signed", "active", "failed"):
                raise HTTPException(status_code=409, detail={"error": "not_cancellable"})
            now = _now()
            q = refund_quote(c, enr, now)
            _, pay_id = _amount_paid(c, enr["id"])
            refund = None
            if q["amount_paid_cents"] > 0:
                st = "pending" if q["refund_cents"] > 0 else "not_due"
                cur = c.execute(
                    "INSERT INTO refunds (enrollment_id, payment_id, requested_by, requested_at, reason, basis, "
                    "credited_minutes, required_minutes, amount_paid_cents, refund_cents, status, due_by, "
                    "retain_until) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    (enr["id"], pay_id, user["id"], _iso(now), payload.reason, q["basis"], q["credited_minutes"],
                     REQUIRED_MINUTES, q["amount_paid_cents"], q["refund_cents"], st,
                     _iso(now + timedelta(days=REFUND_DUE_DAYS)), _retain(now)))
                refund = dict(c.execute("SELECT * FROM refunds WHERE id = ?", (cur.lastrowid,)).fetchone())
            _audit(c, user["id"], "adult_enrollment_cancel_requested", None,
                   {"enrollment_id": enr["id"], "basis": q["basis"], "refund_cents": q["refund_cents"],
                    "admin_fee_cents": q.get("admin_fee_cents"), "credited_minutes": q["credited_minutes"]})
            set_enrollment_status(c, enr["id"], "cancelled", "cancelled by adult student")
        return {"ok": True, "status": "cancelled", "refund": refund, "quote": q}

    # ----- course (adult track required) -----

    def _chapter_or_422(chapter_id: str) -> int:
        floor = chapter_floors().get(chapter_id)
        if floor is None:
            raise HTTPException(status_code=422, detail={"error": "unknown_chapter"})
        return floor

    @router.post("/quiz/answer")
    def quiz_answer(payload: QuizAnswerIn, user=Depends(require_adult)):
        chapter_id = payload.key.split(":", 1)[0]
        spec = answer_keys().get(chapter_id, {}).get(payload.key)
        if spec is None:
            raise HTTPException(status_code=422, detail={"error": "unknown_question"})
        if payload.choice >= int(spec["options"]):
            raise HTTPException(status_code=422, detail={"error": "invalid_choice"})
        ok = payload.choice == int(spec["correct"])
        now = _now()
        with db_factory() as c:
            if not unlock_state(c, user["id"], chapter_id)["unlocked"]:
                raise HTTPException(status_code=409, detail={"error": "chapter_locked"})
            c.execute("INSERT INTO quiz_responses (user_id, chapter_id, question_key, choice, correct, answered_at, "
                      "retain_until) VALUES (?, ?, ?, ?, ?, ?, ?)",
                      (user["id"], chapter_id, payload.key, payload.choice, 1 if ok else 0, _iso(now), _retain(now)))
            _audit(c, user["id"], "quiz_answer", chapter_id,
                   {"key": payload.key, "choice": payload.choice, "correct": ok})
            score = chapter_score(c, user["id"], chapter_id)
        # Knowledge checks are formative: the right answer may be shown.
        return {"correct": ok, "correct_index": int(spec["correct"]), "chapter": score}

    @router.get("/quiz/status/{chapter_id}")
    def quiz_status(chapter_id: str, user=Depends(require_adult)):
        _chapter_or_422(chapter_id)
        with db_factory() as c:
            return chapter_score(c, user["id"], chapter_id)

    @router.post("/chapters/{chapter_id}/complete")
    def complete_chapter(chapter_id: str, user=Depends(require_adult)):
        from backend.compliance.identity import has_pending_challenge, is_seeded, issue_adult_challenge_if_due
        from backend.compliance.multimedia import missing_required_media
        from backend.compliance.timer import chapter_seconds_for
        floor = _chapter_or_422(chapter_id)
        with db_factory() as c:
            lock = unlock_state(c, user["id"], chapter_id)
            if not lock["unlocked"]:
                raise HTTPException(status_code=409, detail={"error": "chapter_locked", "reason": lock["reason"],
                                                             "unit": lock["module"]})
            if chapter_id in _completed(c, user["id"]):
                return {"ok": True, "already": True, "status": status_for(c, user["id"])}
            if not is_seeded(c, user["id"]):
                raise HTTPException(status_code=409, detail={"error": "identity_setup_required"})
            if has_pending_challenge(c, user["id"]) or issue_adult_challenge_if_due(c, user["id"], chapter_id):
                raise HTTPException(status_code=409, detail={"error": "identity_check_pending"})
            missing = missing_required_media(c, user["id"], chapter_id)
            if missing:
                raise HTTPException(status_code=409, detail={"error": "required_video_not_watched",
                                                             "media": missing})
            have = chapter_seconds_for(c, user["id"], chapter_id)
            if have < floor * 60:
                raise HTTPException(status_code=409, detail={"error": "minutes_under_floor",
                                                             "required_seconds": floor * 60, "have_seconds": have})
            score = chapter_score(c, user["id"], chapter_id)
            if not score["passed"]:
                raise HTTPException(status_code=409, detail={"error": "quiz_not_passed", **score})
            c.execute("INSERT OR IGNORE INTO completed_lessons (user_id, lesson_id, minutes) VALUES (?, ?, ?)",
                      (user["id"], chapter_id, have // 60))
            _audit(c, user["id"], "adult_chapter_completed", chapter_id,
                   {"credited_seconds": have, "floor_seconds": floor * 60, "knowledge_check": score})
            unit = unit_of(chapter_id)
            if unit_complete(c, user["id"], unit):
                _audit(c, user["id"], "adult_unit_completed", unit, {"unit": unit})
            return {"ok": True, "already": False, "status": status_for(c, user["id"])}

    @router.post("/units/{unit}/participation/start")
    def participation_start(unit: str, payload: Optional[StartIn] = None, user=Depends(require_adult)):
        lang = payload.lang if payload else "en"
        if unit not in units():
            raise HTTPException(status_code=422, detail={"error": "unknown_unit"})
        if not participation_required(unit):
            raise HTTPException(status_code=409, detail={"error": "participation_not_required"})
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")
            try:
                if course_failed(c, user["id"]):
                    raise HTTPException(status_code=409, detail={"error": "course_failed"})
                if participation_passed(c, user["id"], unit):
                    raise HTTPException(status_code=409, detail={"error": "already_passed"})
                done = _completed(c, user["id"])
                if any(cid not in done for cid in unit_chapters(unit)):
                    raise HTTPException(status_code=409, detail={"error": "unit_chapters_incomplete"})
                att = _open_attempt(c, user["id"], "participation", unit)
                if att is None:
                    from backend.compliance.assessments import pick_questions
                    bank = f"participation_t{unit_num(unit)}"
                    pool = load_bank(bank)
                    if len(pool) < PARTICIPATION_N:
                        raise HTTPException(status_code=409, detail={"error": "bank_unavailable"})
                    picks = pick_questions(pool, PARTICIPATION_N, _seen(c, user["id"], "participation", unit))
                    att = _new_attempt(c, user["id"], "participation", unit, lang,
                                       [(bank, q) for q in picks], None)
                out = attempt_payload(c, att)
                c.execute("COMMIT")
            except BaseException:
                if c.in_transaction:
                    c.execute("ROLLBACK")
                raise
        return out

    @router.post("/units/{unit}/participation/submit")
    def participation_submit(unit: str, payload: SubmitIn, user=Depends(require_adult)):
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")
            try:
                att = _open_attempt(c, user["id"], "participation", unit)
                if att is None:
                    raise HTTPException(status_code=409, detail={"error": "no_open_attempt"})
                g = _grade(c, att, {a.id: a.choice for a in payload.answers})
                ok_n, total = g["tally"].get("all", [0, 0])
                passed = total > 0 and ok_n / total + 1e-9 >= PASS
                c.execute("UPDATE adult_attempts SET submitted_at = ?, status = ?, correct = ?, total = ? "
                          "WHERE id = ?", (_iso(g["now"]), "passed" if passed else "failed", ok_n, total, att["id"]))
                _audit(c, user["id"], "adult_participation_submitted", unit,
                       {"attempt_id": att["id"], "attempt_no": att["attempt_no"], "passed": passed,
                        "correct": ok_n, "total": total, "responses": g["log"]})
                if passed and unit_complete(c, user["id"], unit):
                    _audit(c, user["id"], "adult_unit_completed", unit, {"unit": unit})
                c.execute("COMMIT")
            except BaseException:
                if c.in_transaction:
                    c.execute("ROLLBACK")
                raise
        # Never reveal which answer was right (§84.503(d)): pass/fail only.
        return {"passed": passed}

    @router.post("/final/start")
    def final_start(payload: Optional[StartIn] = None, user=Depends(require_adult)):
        from backend.compliance.accommodations import time_multiplier
        from backend.compliance.assessments import pick_questions
        lang = payload.lang if payload else "en"
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")
            try:
                att = _open_attempt(c, user["id"], "final")
                if att is not None and _expired(att):
                    _finish_final(c, att, {}, expired=True)
                    att = None
                if att is None:
                    if course_failed(c, user["id"]):
                        raise HTTPException(status_code=409, detail={"error": "course_failed"})
                    if final_passed_attempt(c, user["id"]):
                        raise HTTPException(status_code=409, detail={"error": "already_passed"})
                    elig = final_eligibility(c, user["id"])
                    if not elig["eligible"]:
                        raise HTTPException(status_code=409, detail={"error": "not_eligible",
                                                                     "missing": elig["missing"]})
                    picks: list[tuple[str, dict]] = []
                    for bank in FINAL_BANKS:
                        pool = load_bank(f"final_{bank}")
                        if len(pool) < FINAL_PER_BANK:
                            raise HTTPException(status_code=409, detail={"error": "bank_unavailable"})
                        picks += [(bank, q) for q in pick_questions(
                            pool, FINAL_PER_BANK, _seen(c, user["id"], "final", None, bank))]
                    secs = int(round(len(picks) * _cfg.ASSESSMENT_SECONDS_PER_QUESTION
                                     * time_multiplier(c, user["id"])))
                    att = _new_attempt(c, user["id"], "final", None, lang, picks,
                                       _now() + timedelta(seconds=secs))
                out = attempt_payload(c, att)
                c.execute("COMMIT")
            except BaseException:
                if c.in_transaction:
                    c.execute("ROLLBACK")
                raise
        return out

    @router.post("/final/submit")
    def final_submit(payload: SubmitIn, user=Depends(require_adult)):
        with db_factory() as c:
            c.execute("BEGIN IMMEDIATE")
            try:
                att = _open_attempt(c, user["id"], "final")
                if att is None or (payload.attempt_id and payload.attempt_id != att["id"]):
                    raise HTTPException(status_code=409, detail={"error": "no_open_attempt"})
                res = _finish_final(c, att, {a.id: a.choice for a in payload.answers}, expired=_expired(att))
                c.execute("COMMIT")
            except BaseException:
                if c.in_transaction:
                    c.execute("ROLLBACK")
                raise
        # Scores per bank only; questions and right answers are never shown.
        return res

    # ----- admin: completions awaiting the licensed instructor's signature -----

    @admin_router.get("/completions")
    def admin_completions(admin=Depends(require_admin)):
        from backend.certificates import adult_certificate_status
        with db_factory() as c:
            rows = c.execute("SELECT DISTINCT user_id FROM adult_attempts WHERE kind = 'final' "
                             "AND status = 'passed' ORDER BY user_id").fetchall()
            out = []
            for r in rows:
                comp = completion_for(c, r["user_id"])
                enr = adult_enrollment(c, r["user_id"])
                out.append({"user_id": r["user_id"], "completion": comp,
                            "student": {k: enr[k] for k in ("student_legal_first", "student_legal_last",
                                                            "student_dob")} if enr else None,
                            "certificate": adult_certificate_status(c, r["user_id"])})
        return {"completions": out}

    @admin_router.post("/certificates/issue")
    def admin_issue(payload: CertIssueIn, request: Request, admin=Depends(require_admin)):
        from backend.certificates import CertError, _http, _txn, issue_adult_certificate
        ip, ua = _meta(request)
        with db_factory() as c:
            try:
                with _txn(c):
                    return issue_adult_certificate(c, user_id=payload.user_id, signer=admin,
                                                   typed_name=payload.typed_name, consent=payload.consent,
                                                   ip=ip, user_agent=ua, lang=payload.lang)
            except (CertError, ValueError, LookupError) as e:
                raise _http(e)


# ---------------------------------------------------------------- records (§84.503(e))

def has_adult_record(c, user_id: int) -> bool:
    return (adult_enrollment(c, user_id) is not None
            or c.execute("SELECT 1 FROM adult_attempts WHERE user_id = ? LIMIT 1", (user_id,)).fetchone() is not None)


def adult_record(c, user_id: int) -> dict:
    """The adult-course part of the student file: enrolment, contract, money,
    every validation and exam question with the response, time per unit and
    total instructional time."""
    def rows(q: str, args: tuple) -> list[dict]:
        return [dict(r) for r in c.execute(q, args).fetchall()]

    enrs = rows("SELECT * FROM enrollments WHERE sku = 'adult' AND parent_user_id = ? ORDER BY id", (user_id,))
    ids = [e["id"] for e in enrs]
    sigs, pays, refs = [], [], []
    for eid in ids:
        sigs += rows("SELECT * FROM contract_signatures WHERE enrollment_id = ? ORDER BY id", (eid,))
        pays += rows("SELECT * FROM payments WHERE enrollment_id = ? ORDER BY id", (eid,))
        refs += rows("SELECT * FROM refunds WHERE enrollment_id = ? ORDER BY id", (eid,))
    attempts = rows("SELECT * FROM adult_attempts WHERE user_id = ? ORDER BY id", (user_id,))
    for a in attempts:
        items = rows("SELECT position, bank, question_id, shown_json, option_order, correct_index, choice, correct, "
                     "answered_at FROM adult_attempt_items WHERE attempt_id = ? ORDER BY position", (a["id"],))
        for it in items:
            shown = json.loads(it.pop("shown_json"))
            order = json.loads(it.pop("option_order"))
            lang = a.get("lang") or "en"
            it["question"] = shown[lang]["q"]
            it["options_shown"] = shown[lang]["options"]
            it["response"] = (shown[lang]["options"][it["choice"]] if it["choice"] is not None
                              and 0 <= it["choice"] < len(order) else None)
            it["correct_answer"] = shown[lang]["options"][order.index(it["correct_index"])]
        a["items"] = items
    per_unit = time_per_unit(c, user_id)
    validation = rows(
        "SELECT ch.id, ch.lesson_id, q.prompt, ch.asked_at, ch.answered_at, ch.response_ms, ch.correct, "
        "ch.answer_given FROM identity_challenges ch LEFT JOIN identity_questions q ON q.id = ch.question_id "
        "WHERE ch.user_id = ? AND ch.lesson_id GLOB 'A[0-9]*' ORDER BY ch.id", (user_id,))
    corrections = rows("SELECT * FROM identity_corrections WHERE user_id = ? ORDER BY id", (user_id,))
    return {
        "basis": "16 TAC §84.503(e), §84.81",
        "enrollments": enrs, "contract_signatures": sigs, "payments": pays, "refunds": refs,
        "time": {"per_unit_seconds": per_unit, "per_unit_minutes": {u: s // 60 for u, s in per_unit.items()},
                 "total_instruction_minutes": credited_minutes(c, user_id), "required_minutes": REQUIRED_MINUTES,
                 "per_chapter": rows("SELECT chapter_id, seconds, updated_at FROM chapter_seconds WHERE user_id = ? "
                                     "AND chapter_id GLOB 'A[0-9]*' ORDER BY chapter_id", (user_id,))},
        "chapters_completed": rows("SELECT lesson_id, minutes, completed_at FROM completed_lessons WHERE user_id = ? "
                                   "AND lesson_id GLOB 'A[0-9]*' ORDER BY completed_at", (user_id,)),
        "knowledge_checks": rows("SELECT chapter_id, question_key, choice, correct, answered_at FROM quiz_responses "
                                 "WHERE user_id = ? AND chapter_id GLOB 'A[0-9]*' ORDER BY id", (user_id,)),
        "identity_validation": {"challenges": validation, "corrections": corrections},
        "participation_and_final": attempts,
        "completion": completion_for(c, user_id),
    }
