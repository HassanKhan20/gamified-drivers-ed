"""The student file: everything TDLR can ask for about one student, in one place.

Basis:
* 16 TAC §84.81(a) records available to the department on request; (b) keep
  3 years from the last transaction; (c) daily attendance incl. make-up;
  (d) a copy of the DE-964; (f)(1) classroom record (provider name, licence,
  address; student name, address, phone, DOB; dates; topics; grades;
  instructor); (f)(2) in-car record; (h) release only to the department, a
  peace officer, a court, or with written consent.
  https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81
* 16 TAC §84.501(e) AMI safe harbor: every question and answer, time per unit
  and in total.
* TDLR certificate FAQ: the student file holds the contract, the classroom log,
  the in-car log and the DEE-964.
  https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf

Admin views are themselves logged (`student_file_viewed`, under the admin's
user id so they do not count as a transaction with the student).
"""
from __future__ import annotations

import html
import json
import sqlite3
from datetime import datetime
from typing import Any, Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse

USER_COLUMNS = ("user_id", "teen_user_id", "student_user_id", "parent_user_id", "legacy_user_id")
_DRIVELOG_HINTS = ("drive_log", "drivelog", "driving_log", "drive_entr", "drive_revision")
_SECRET_USER_COLUMNS = {"password_hash", "google_sub"}


def _tables(c) -> set[str]:
    return {r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'")}


def _cols(c, t: str) -> list[str]:
    return [r[1] for r in c.execute(f'PRAGMA table_info("{t}")')]


def _rows(c, sql: str, args: tuple = ()) -> list[dict]:
    try:
        return [dict(r) for r in c.execute(sql, args).fetchall()]
    except sqlite3.OperationalError:
        return []   # table not there yet (another workstream) - section stays empty


def _related(c, table: str, people: list[int], enrollment_id: Optional[int]) -> list[dict]:
    """Rows of `table` that name one of `people` or the enrolment."""
    cols = _cols(c, table)
    conds, args = [], []
    for col in USER_COLUMNS:
        if col in cols and people:
            conds.append(f'"{col}" IN ({",".join("?" * len(people))})')
            args += people
    if enrollment_id is not None and "enrollment_id" in cols:
        conds.append('"enrollment_id" = ?')
        args.append(enrollment_id)
    if not conds:
        return []
    order = "id" if "id" in cols else "rowid"
    return _rows(c, f'SELECT * FROM "{table}" WHERE {" OR ".join(conds)} ORDER BY {order}', tuple(args))


def _family(c, teen_user_id: int) -> tuple[Optional[dict], Optional[dict]]:
    try:
        from backend import family
        return family.get_enrollment_for_teen(c, teen_user_id), family.get_instructor_for_teen(c, teen_user_id)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        return None, None


def _local_day(ts: str) -> Optional[str]:
    from backend.certificates import _tx_date_of
    d = _tx_date_of(ts)
    return d.isoformat() if d else None


def _floors() -> dict[str, int]:
    try:
        from backend.compliance.timer import _load_curriculum_minutes
        return _load_curriculum_minutes()
    except Exception:
        return {}


def classroom_record(c, teen_user_id: int) -> dict:
    floors = _floors()
    secs = {r["chapter_id"]: r for r in _rows(c, "SELECT chapter_id, seconds, updated_at FROM chapter_seconds "
                                                 "WHERE user_id = ?", (teen_user_id,))}
    done = {r["lesson_id"]: r for r in _rows(c, "SELECT lesson_id, minutes, completed_at FROM completed_lessons "
                                                "WHERE user_id = ?", (teen_user_id,))}
    try:
        from backend.compliance.timer import chapter_order
        order = chapter_order() or sorted(set(secs) | set(done))
    except Exception:
        order = sorted(set(secs) | set(done))
    chapters = []
    for cid in order:
        s = secs.get(cid, {})
        chapters.append({
            "chapter_id": cid, "module": cid.split(".")[0], "floor_minutes": floors.get(cid),
            "credited_seconds": int(s.get("seconds") or 0),
            "credited_minutes": int(s.get("seconds") or 0) // 60,
            "last_credit_at": s.get("updated_at"),
            "completed_at": done.get(cid, {}).get("completed_at"),
        })
    return {"chapters": chapters,
            "total_credited_minutes": sum(ch["credited_minutes"] for ch in chapters),
            "chapters_completed": sum(1 for ch in chapters if ch["completed_at"])}


def daily_attendance(c, teen_user_id: int) -> list[dict]:
    """One row per Texas calendar day: minutes credited, chapters worked,
    chapters completed, first/last credit time (§84.81(c))."""
    days: dict[str, dict] = {}

    def day(d: str) -> dict:
        return days.setdefault(d, {"date": d, "credited_seconds": 0, "chapters": set(),
                                   "chapters_completed": set(), "first_credit_at": None,
                                   "last_credit_at": None})

    for r in _rows(c, "SELECT day, seconds, first_credit_at, last_credit_at FROM daily_instruction "
                      "WHERE user_id = ?", (teen_user_id,)):
        d = day(r["day"])
        d["credited_seconds"] = int(r["seconds"] or 0)
        d["first_credit_at"], d["last_credit_at"] = r.get("first_credit_at"), r.get("last_credit_at")
    have_daily_table = bool(days)
    for r in _rows(c, "SELECT lesson_id, payload_json, occurred_at FROM audit_events WHERE user_id = ? "
                      "AND event_type = 'time_tick' ORDER BY id", (teen_user_id,)):
        try:
            credited = int((json.loads(r["payload_json"] or "{}")).get("seconds_credited") or 0)
        except (ValueError, TypeError):
            credited = 0
        if credited <= 0:
            continue
        ld = _local_day(r["occurred_at"])
        if not ld:
            continue
        d = day(ld)
        d["chapters"].add(r["lesson_id"])
        if not have_daily_table:
            d["credited_seconds"] += credited
            d["first_credit_at"] = d["first_credit_at"] or r["occurred_at"]
            d["last_credit_at"] = r["occurred_at"]
    for r in _rows(c, "SELECT lesson_id, completed_at FROM completed_lessons WHERE user_id = ?", (teen_user_id,)):
        ld = _local_day(r["completed_at"])
        if ld:
            day(ld)["chapters_completed"].add(r["lesson_id"])
    out = []
    for d in sorted(days):
        x = days[d]
        out.append({**x, "minutes": x["credited_seconds"] // 60,
                    "chapters": sorted(c_ for c_ in x["chapters"] if c_),
                    "chapters_completed": sorted(x["chapters_completed"])})
    return out


def identity_record(c, user_id: int, *, include_answers: bool) -> dict:
    q_cols = "id, prompt_id, prompt, created_at" + (", answer_norm" if include_answers else "")
    return {
        "questions": _rows(c, f"SELECT {q_cols} FROM identity_questions WHERE user_id = ? ORDER BY id", (user_id,)),
        "challenges": _rows(c, "SELECT ch.id, ch.question_id, q.prompt, ch.lesson_id, ch.asked_at, ch.answered_at, "
                               "ch.response_ms, ch.correct FROM identity_challenges ch "
                               "LEFT JOIN identity_questions q ON q.id = ch.question_id "
                               "WHERE ch.user_id = ? ORDER BY ch.id", (user_id,)),
    }


def _provider() -> dict:
    try:
        from backend.provider_info import licensed_name, provider
        p = provider()
        return {"licensed_name": licensed_name(), "tdlr_license_number": p.get("tdlr_license_number"),
                "address": p.get("address"), "phone": p.get("phone")}
    except Exception:
        return {}


def _audit(c, user_id: int) -> list[dict]:
    out = _rows(c, "SELECT id, event_type, lesson_id, payload_json, occurred_at, row_hash FROM audit_events "
                   "WHERE user_id = ? ORDER BY id", (user_id,))
    for r in out:
        try:
            r["payload"] = json.loads(r.pop("payload_json") or "null")
        except ValueError:
            r["payload"] = None
    return out


def student_file(c, teen_user_id: int) -> dict:
    """Everything TDLR can ask for about one student, as one JSON document."""
    user = c.execute("SELECT * FROM users WHERE id = ?", (teen_user_id,)).fetchone()
    if user is None:
        raise LookupError("student not found")
    u = {k: user[k] for k in user.keys() if k not in _SECRET_USER_COLUMNS}
    enr, ins = _family(c, teen_user_id)
    enr_id = enr["id"] if enr else None
    parent_id = enr["parent_user_id"] if enr else None
    tables = _tables(c)
    closure = _rows(c, "SELECT * FROM account_closures WHERE user_id = ?", (teen_user_id,))
    for cl in closure:
        for k in ("sealed_identity_json", "erased_json"):
            if cl.get(k):
                cl[k.replace("_json", "")] = json.loads(cl.pop(k))

    enrollment_rows = _rows(c, "SELECT * FROM enrollments WHERE teen_user_id = ? ORDER BY id", (teen_user_id,))
    enr_ids = [e["id"] for e in enrollment_rows]
    sigs = []
    for eid in enr_ids:
        sigs += _rows(c, "SELECT * FROM contract_signatures WHERE enrollment_id = ? ORDER BY id", (eid,))
    payments, refunds = [], []
    for eid in enr_ids:
        payments += _rows(c, "SELECT * FROM payments WHERE enrollment_id = ? ORDER BY id", (eid,))
        refunds += _rows(c, "SELECT * FROM refunds WHERE enrollment_id = ? ORDER BY id", (eid,))
    instructor_profile = (_rows(c, "SELECT * FROM instructor_profiles WHERE user_id = ?", (parent_id,))
                          if parent_id else [])

    # Driving log: FAMILY's drivelog tables (TODO(integration): names not in
    # the contract, so any table that looks like a driving log and names the
    # teen, the parent or the enrolment is included) + the legacy btw_drives.
    driving: dict[str, list] = {}
    people = [p for p in (teen_user_id, parent_id) if p]
    for t in sorted(tables):
        if any(h in t for h in _DRIVELOG_HINTS):
            driving[t] = _related(c, t, people, enr_id)
    # Revisions hang off the entries (entry_id), not off a person.
    entry_ids = [e["id"] for e in driving.get("drive_log_entries", []) if "id" in e]
    if "drive_log_revisions" in tables and entry_ids:
        driving["drive_log_revisions"] = _rows(
            c, f"SELECT * FROM drive_log_revisions WHERE entry_id IN ({','.join('?' * len(entry_ids))}) "
               "ORDER BY entry_id, revision, id", tuple(entry_ids))
    try:
        from backend import drivelog
        driving["totals"] = drivelog.totals_for_enrollment(c, enr_id) if enr_id else None
    except (ImportError, AttributeError, sqlite3.OperationalError):
        driving["totals"] = None
    driving["btw_drives_legacy"] = _rows(c, "SELECT * FROM btw_drives WHERE user_id = ? ORDER BY id", (teen_user_id,))

    try:
        from backend.certificates import certificates_for
        certs = certificates_for(c, teen_user_id)
    except Exception:
        certs = []
    comps = _rows(c, "SELECT * FROM course_completions WHERE teen_user_id = ? ORDER BY id", (teen_user_id,))
    for x in comps:
        x["evidence"] = json.loads(x.pop("evidence_json") or "{}")
    try:
        from backend.compliance import assessments
        history = assessments.assessment_history(c, teen_user_id)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        history = []

    adult_course = None
    try:
        from backend import adult
        if adult.has_adult_record(c, teen_user_id):
            adult_course = adult.adult_record(c, teen_user_id)   # §84.503(e)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        adult_course = None

    out = {
        "generated_at": datetime.utcnow().replace(microsecond=0).isoformat(),
        "basis": "16 TAC §84.81, §84.501(e), §84.503(e), §84.43; TDLR certificate FAQ",
        "provider": _provider(),
        "student": {"account": u, "closure": closure[0] if closure else None},
        "enrollment": {"current": enr, "rows": enrollment_rows},
        "contract": {"signatures": sigs},
        "instructor": {"current": ins, "profile": instructor_profile[0] if instructor_profile else None},
        "payments": payments,
        "refunds": refunds,
        "entitlements": _rows(c, "SELECT * FROM entitlements WHERE user_id IN (?, ?) ORDER BY id",
                              (teen_user_id, parent_id or -1)),
        "legal_acceptances": _rows(c, "SELECT * FROM legal_acceptances WHERE user_id = ? ORDER BY id",
                                   (teen_user_id,)),
        "classroom": classroom_record(c, teen_user_id),
        "daily_attendance": daily_attendance(c, teen_user_id),
        "knowledge_checks": _rows(c, "SELECT chapter_id, question_key, choice, correct, answered_at "
                                     "FROM quiz_responses WHERE user_id = ? ORDER BY id", (teen_user_id,)),
        "assessments": history,
        "identity_validation": identity_record(c, teen_user_id, include_answers=True),
        "lockouts": _rows(c, "SELECT * FROM lockouts WHERE user_id = ? ORDER BY id", (teen_user_id,)),
        "multimedia_checks": _rows(c, "SELECT * FROM clip_views WHERE user_id = ? ORDER BY id", (teen_user_id,)),
        "driving_log": driving,
        "course_completions": comps,
        "certificates": certs,
        "certificate_signatures": _rows(c, "SELECT * FROM certificate_signatures WHERE teen_user_id = ? "
                                           "ORDER BY id", (teen_user_id,)),
        "certificate_holds": _rows(c, "SELECT * FROM certificate_holds WHERE teen_user_id = ? ORDER BY id",
                                   (teen_user_id,)),
        "audit_events": {"student": _audit(c, teen_user_id),
                         "parent_instructor": _audit(c, parent_id) if parent_id else []},
    }
    if adult_course is not None:
        out["adult_course"] = adult_course
    return out


def self_export_extras(c, user_id: int) -> dict:
    """Added to /api/me/export: the student's own graded and identity records.
    Identity answers are left out (a stolen session must not reveal them)."""
    try:
        from backend.certificates import certificates_for
        certs = certificates_for(c, user_id)
    except Exception:
        certs = []
    try:
        from backend.compliance import assessments
        history = assessments.assessment_history(c, user_id)
    except (ImportError, AttributeError, sqlite3.OperationalError):
        history = []
    return {
        "quiz_responses": _rows(c, "SELECT chapter_id, question_key, choice, correct, answered_at "
                                   "FROM quiz_responses WHERE user_id = ? ORDER BY id", (user_id,)),
        # Dates, scores and pass/fail only: per-question ids/choices/correctness
        # would leak the secure assessment bank (ENGINE).
        "assessments": [{k: a.get(k) for k in ("kind", "module_num", "attempt_no", "started_at",
                                               "submitted_at", "score_pct", "passed")} for a in history],
        "identity_validation": identity_record(c, user_id, include_answers=False),
        "lockouts": _rows(c, "SELECT reason, opened_at, closed_at, notes FROM lockouts WHERE user_id = ? "
                             "ORDER BY id", (user_id,)),
        "daily_attendance": daily_attendance(c, user_id),
        "course_completions": _rows(c, "SELECT kind, completed_at, recorded_at FROM course_completions "
                                       "WHERE teen_user_id = ? ORDER BY id", (user_id,)),
        "certificates": certs,
    }


def list_students(c, q: Optional[str] = None, limit: int = 100) -> list[dict]:
    has_enr = "enrollments" in _tables(c)
    sel = ("SELECT u.id, u.email, u.name, u.role, u.created_at, u.deleted_at, "
           + ("e.student_legal_first, e.student_legal_last, e.status AS enrollment_status, e.parent_user_id "
              if has_enr else "NULL AS student_legal_first, NULL AS student_legal_last, "
                              "NULL AS enrollment_status, NULL AS parent_user_id ")
           + "FROM users u "
           + ("LEFT JOIN enrollments e ON e.id = (SELECT MAX(id) FROM enrollments WHERE teen_user_id = u.id) "
              if has_enr else "")
           + "WHERE (u.role = 'teen'" + (" OR e.id IS NOT NULL OR EXISTS (SELECT 1 FROM enrollments a "
                                          "WHERE a.parent_user_id = u.id AND a.sku = 'adult')"
                                          if has_enr else "") + ")")
    args: list[Any] = []
    if q:
        like = f"%{q.strip().lower()}%"
        sel += (" AND (LOWER(u.email) LIKE ? OR LOWER(COALESCE(u.name,'')) LIKE ? OR CAST(u.id AS TEXT) = ?"
                + (" OR LOWER(COALESCE(e.student_legal_first,'') || ' ' || COALESCE(e.student_legal_last,'')) LIKE ?"
                   if has_enr else "") + ")")
        args += [like, like, q.strip()] + ([like] if has_enr else [])
    sel += " ORDER BY u.id DESC LIMIT ?"
    args.append(int(limit))
    return _rows(c, sel, tuple(args))


# ---------------------------------------------------------------- printable HTML

def _e(v: Any) -> str:
    return html.escape("" if v is None else str(v))


def _render(v: Any, depth: int = 0) -> str:
    if isinstance(v, list):
        if not v:
            return '<p class="sf-empty">None</p>'
        if all(isinstance(x, dict) for x in v):
            cols: list[str] = []
            for x in v:
                for k in x:
                    if k not in cols:
                        cols.append(k)
            head = "".join(f"<th>{_e(k)}</th>" for k in cols)
            body = "".join("<tr>" + "".join(f"<td>{_cell(x.get(k))}</td>" for k in cols) + "</tr>" for x in v)
            return f'<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'
        return "<p>" + ", ".join(_e(x) for x in v) + "</p>"
    if isinstance(v, dict):
        rows = "".join(f"<tr><th>{_e(k)}</th><td>{_render(x, depth + 1) if isinstance(x, (dict, list)) else _e(x)}</td></tr>"
                       for k, x in v.items())
        return f'<table class="sf-kv">{rows}</table>'
    return f"<p>{_e(v)}</p>"


def _cell(v: Any) -> str:
    if isinstance(v, (dict, list)):
        return _e(json.dumps(v, default=str, ensure_ascii=False))
    return _e(v)


def render_student_file_html(f: dict) -> str:
    from backend.certificates import render_certificate_html
    titles = {
        "provider": "Provider", "student": "Student", "enrollment": "Enrolment", "contract": "Contract and signatures",
        "instructor": "Parent-taught instructor", "payments": "Payments", "refunds": "Refunds",
        "entitlements": "Entitlements", "legal_acceptances": "Terms and consents",
        "classroom": "Classroom record (time per chapter)", "daily_attendance": "Daily attendance",
        "knowledge_checks": "Knowledge-check answers", "assessments": "Module tests and final exam",
        "identity_validation": "Identity validation", "lockouts": "Lockouts and unlocks",
        "multimedia_checks": "Multimedia checks", "driving_log": "Driving log (in-car record)",
        "course_completions": "Course completion records", "certificate_signatures": "Certificate signatures",
        "certificate_holds": "Certificate holds",
        "adult_course": "Adult six-hour course (§84.503(e)): questions, responses, time per unit",
        "audit_events": "Audit events",
    }
    parts = [f'<h1>Student file</h1><p>Generated {_e(f.get("generated_at"))} &middot; {_e(f.get("basis"))}</p>']
    for key, title in titles.items():
        if key in f:
            parts.append(f'<section><h2>{_e(title)}</h2>{_render(f[key])}</section>')
    certs = f.get("certificates") or []
    parts.append("<section><h2>Certificate copies (DEE-964 / ADEE-1317)</h2>"
                 + ("".join(render_certificate_html(x) for x in certs) or '<p class="sf-empty">None</p>')
                 + "</section>")
    from backend.certificates import CERT_DOCUMENT_CSS
    css = CERT_DOCUMENT_CSS + """
    body{padding:24px;font-size:12px}
    table{border-collapse:collapse;width:100%;margin:6px 0}
    th,td{border:1px solid #000;padding:3px 5px;text-align:left;vertical-align:top;word-break:break-word}
    h1{font-size:20px}h2{font-size:15px;margin-top:22px;border-bottom:2px solid #000}
    .sf-kv th{width:28%}
    @media print{section{break-inside:auto}h2{break-after:avoid}}
    """
    return ("<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Student file</title>"
            "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\">"
            f"<style>{css}</style></head><body>{''.join(parts)}</body></html>")


# ---------------------------------------------------------------- routes

def build_router(require_admin, db_factory) -> APIRouter:
    r = APIRouter(prefix="/api/admin/students")

    def _file(teen_id: int, admin, fmt: str) -> dict:
        from backend.compliance.audit import log_event
        with db_factory() as c:
            try:
                f = student_file(c, teen_id)
            except LookupError:
                raise HTTPException(404, "Not found")
            # Release of records is logged (§84.81(h)) under the admin's id.
            log_event(c, admin["id"], "student_file_viewed", None, {"teen_user_id": teen_id, "format": fmt})
        return f

    @r.get("")
    def search(q: Optional[str] = None, admin=Depends(require_admin)):
        with db_factory() as c:
            return list_students(c, q)

    @r.get("/{teen_id}/file")
    def get_file(teen_id: int, download: int = 0, admin=Depends(require_admin)):
        f = _file(teen_id, admin, "json")
        headers = {"Cache-Control": "no-store"}
        if download:
            headers["Content-Disposition"] = f'attachment; filename="student-file-{teen_id}.json"'
        return JSONResponse(content=json.loads(json.dumps(f, default=str)), headers=headers)

    @r.get("/{teen_id}/file.html")
    def get_file_html(teen_id: int, admin=Depends(require_admin)):
        f = _file(teen_id, admin, "html")
        return HTMLResponse(render_student_file_html(f), headers={"Cache-Control": "no-store"})

    return r
