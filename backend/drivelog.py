"""In-car driving log for a parent-taught enrolment (replaces /api/btw_drives).

Requirements (read 2026-12-16):
  * 16 TAC §84.50(k): 7 h behind-the-wheel instruction with the parent-
    instructor, 7 h in-car observation, 30 h supervised practice including at
    least 10 h at night, certified/endorsed by a parent or legal guardian.
  * 16 TAC §84.50(h) + Transp. Code §521.222(d)(2), restated on the TDLR
    parent-taught Behind-the-Wheel page and DE-005-1: the practice supervisor
    is at least 21 and has held a valid licence for at least one year.
  * DES150N (TDLR 30-hour behind-the-wheel log, rev. 12/2024) and DE-005-1:
    only two (2) hours of behind-the-wheel instruction, and two of supervised
    practice, count per day. DES150N columns: date, time, daytime / nighttime
    hours, practice session, adult's signature and DL #; the parent certifies
    and endorses the 30 hours.

Rules here: only the linked parent of the enrolment creates, edits, voids or
certifies entries; the teen reads. Edits keep every prior version
(`drive_log_revisions`). Nothing is hard-deleted: entries are voided with a
reason. Every change is audit-logged.
"""
from __future__ import annotations

import json
import re
import sqlite3
from datetime import date, datetime, timedelta
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api")

RETENTION_DAYS = 3 * 365 + 1
CATEGORIES = ("instruction", "observation", "practice")
REQUIRED_MIN = {"instruction": 7 * 60, "observation": 7 * 60, "practice": 30 * 60}
REQUIRED_NIGHT_MIN = 10 * 60          # inside the practice hours
DAILY_CAP_MIN = {"instruction": 120, "practice": 120}   # DES150N / DE-005-1: 2 h per day count

# DES150N practice sessions (lesson times on the form).
SKILLS = {
    "getting_ready":  ("Getting ready, starting, placing the vehicle in motion, and stopping", "Preparación, arranque, poner el vehículo en movimiento y detenerse"),
    "moving_steering": ("Moving, stopping, steering, knowing where you are", "Avanzar, detenerse, girar el volante, saber dónde estás"),
    "backing":        ("Backing", "Reversa"),
    "turning":        ("Turning, lane position, and visual skills", "Vueltas, posición en el carril y destrezas visuales"),
    "searching":      ("Searching intended path of travel", "Búsqueda en la trayectoria de viaje"),
    "parking":        ("Parking", "Estacionamiento"),
    "turnabouts":     ("Turnabouts", "Cambios de sentido"),
    "multi_lane":     ("Multiple lane roadways", "Vías de varios carriles"),
    "city":           ("City driving", "Manejo en la ciudad"),
    "expressway":     ("Expressway / freeway driving", "Manejo en autopista"),
}


def _now() -> datetime:
    return datetime.utcnow()


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


def init_drivelog_schema(c: sqlite3.Connection) -> None:
    c.executescript(
        """
        CREATE TABLE IF NOT EXISTS drive_log_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id INTEGER,               -- NULL only for migrated legacy rows
            legacy_user_id INTEGER,              -- owner of a migrated btw_drives row
            legacy_btw_id INTEGER UNIQUE,
            category TEXT NOT NULL,              -- instruction | observation | practice
            drive_date TEXT NOT NULL,
            start_time TEXT,
            end_time TEXT,
            minutes INTEGER NOT NULL,
            is_night INTEGER NOT NULL DEFAULT 0,
            skills_json TEXT NOT NULL DEFAULT '[]',
            notes TEXT,
            supervisor_name TEXT,
            supervisor_dl_number TEXT,
            supervisor_attest_21 INTEGER NOT NULL DEFAULT 0,
            supervisor_attest_licensed_1yr INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'active',   -- active | voided
            void_reason TEXT,
            voided_at TEXT,
            voided_by INTEGER,
            certified_at TEXT,
            certified_by INTEGER,
            certified_name TEXT,
            created_by INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            revision INTEGER NOT NULL DEFAULT 1,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
        );
        CREATE INDEX IF NOT EXISTS idx_drive_log_enr ON drive_log_entries(enrollment_id);
        CREATE TABLE IF NOT EXISTS drive_log_revisions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entry_id INTEGER NOT NULL,
            revision INTEGER NOT NULL,
            action TEXT NOT NULL,                -- create | edit | void | certify
            changed_by INTEGER NOT NULL,
            changed_at TEXT NOT NULL,
            reason TEXT,
            snapshot_json TEXT NOT NULL,         -- the entry AFTER this action
            retain_until TEXT NOT NULL,
            FOREIGN KEY (entry_id) REFERENCES drive_log_entries(id)
        );
        CREATE INDEX IF NOT EXISTS idx_drive_rev_entry ON drive_log_revisions(entry_id);
        """
    )
    _migrate_btw_drives(c)


def _migrate_btw_drives(c: sqlite3.Connection) -> None:
    """Copy legacy btw_drives rows in as `practice` entries (idempotent; a bad
    row is skipped, never fatal). They have no enrolment, so they are shown to
    their original owner read-only and never counted toward an enrolment."""
    try:
        rows = c.execute("SELECT * FROM btw_drives WHERE id NOT IN "
                         "(SELECT legacy_btw_id FROM drive_log_entries WHERE legacy_btw_id IS NOT NULL)").fetchall()
    except sqlite3.OperationalError:
        return
    now = _now()
    for r in rows:
        try:
            keys = r.keys()
            mins = max(0, min(int(r["duration_min"] or 0), 1440))
            d = str(r["date"] or "")[:10]
            date.fromisoformat(d)
            c.execute(
                "INSERT INTO drive_log_entries (enrollment_id, legacy_user_id, legacy_btw_id, category, drive_date, "
                "start_time, end_time, minutes, is_night, notes, supervisor_name, supervisor_dl_number, "
                "created_by, created_at, updated_at, retain_until) "
                "VALUES (NULL, ?, ?, 'practice', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (r["user_id"], r["id"], d, r["start_time"], r["end_time"], mins, 1 if r["is_night"] else 0,
                 (r["notes"] if "notes" in keys else None),
                 (r["parent_name"] if "parent_name" in keys else None),
                 (r["parent_license"] if "parent_license" in keys else None),
                 r["user_id"], str(r["created_at"] or _iso(now)), _iso(now),
                 _iso(now + timedelta(days=RETENTION_DAYS))))
        except Exception:
            continue


# ---------- totals ----------

def compute_totals(entries: list[dict]) -> dict:
    """Credited minutes per category from active entries. Instruction and
    practice count at most 2 h per day (DES150N / DE-005-1); night minutes are
    a subset of practice and capped by that day's credited practice."""
    by_day: dict[tuple[str, str], dict[str, int]] = {}
    for e in entries:
        if e.get("status", "active") != "active":
            continue
        k = (e["category"], e["drive_date"])
        slot = by_day.setdefault(k, {"min": 0, "night": 0})
        slot["min"] += int(e["minutes"] or 0)
        if e["is_night"]:
            slot["night"] += int(e["minutes"] or 0)
    out = {cat: {"logged_min": 0, "credited_min": 0, "required_min": REQUIRED_MIN[cat]} for cat in CATEGORIES}
    night = 0
    for (cat, _d), s in by_day.items():
        if cat not in out:
            continue
        credited = min(s["min"], DAILY_CAP_MIN.get(cat, s["min"]))
        out[cat]["logged_min"] += s["min"]
        out[cat]["credited_min"] += credited
        if cat == "practice":
            night += min(s["night"], credited)
    out["practice"]["night_credited_min"] = night
    out["practice"]["night_required_min"] = REQUIRED_NIGHT_MIN
    total = sum(min(out[c]["credited_min"], REQUIRED_MIN[c]) for c in CATEGORIES)
    out["complete"] = all(out[c]["credited_min"] >= REQUIRED_MIN[c] for c in CATEGORIES) and \
        night >= REQUIRED_NIGHT_MIN
    out["total_credited_toward_44h_min"] = total
    # Read by certificates.license_half_eligible (it also queries
    # drive_log_entries.certified_at directly): every active entry certified.
    out["uncertified_entries"] = sum(1 for e in entries
                                     if e.get("status", "active") == "active" and not e.get("certified_at"))
    return out


def _entries(c, enrollment_id: int) -> list[dict]:
    rows = c.execute("SELECT * FROM drive_log_entries WHERE enrollment_id = ? "
                     "ORDER BY drive_date DESC, start_time DESC, id DESC", (enrollment_id,)).fetchall()
    return [_entry_dict(r) for r in rows]


def _entry_dict(r) -> dict:
    d = dict(r)
    d["skills"] = json.loads(d.pop("skills_json") or "[]")
    d["is_night"] = bool(d["is_night"])
    d["supervisor_attest_21"] = bool(d["supervisor_attest_21"])
    d["supervisor_attest_licensed_1yr"] = bool(d["supervisor_attest_licensed_1yr"])
    return d


def totals_for_enrollment(c, enrollment_id: int) -> dict:
    return compute_totals(_entries(c, enrollment_id))


# ---------- access ----------

def _enrollment_for(c, user, enrollment_id: Optional[int]):
    """(enrollment row, can_write). Parent of the enrolment writes; linked teen reads."""
    if enrollment_id is None:
        if user["role"] == "teen":
            row = c.execute("SELECT * FROM enrollments WHERE teen_user_id = ? ORDER BY id DESC LIMIT 1",
                            (user["id"],)).fetchone()
        else:
            row = c.execute("SELECT * FROM enrollments WHERE parent_user_id = ? AND sku != 'adult' AND status NOT IN ('draft') "
                            "ORDER BY (status = 'active') DESC, id DESC LIMIT 1", (user["id"],)).fetchone()
    else:
        row = c.execute("SELECT * FROM enrollments WHERE id = ?", (enrollment_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "no_enrollment"})
    if row["parent_user_id"] == user["id"] and user["role"] == "parent":
        return row, row["status"] in ("active", "completed")
    if row["teen_user_id"] == user["id"] or user["role"] == "admin":
        return row, False
    raise HTTPException(status_code=404, detail={"error": "no_enrollment"})


def _writable(c, user, enrollment_id: int):
    row, can_write = _enrollment_for(c, user, enrollment_id)
    if not can_write:
        raise HTTPException(status_code=403, detail={"error": "parent_instructor_only"})
    return row


def _audit(c, user_id: int, event: str, payload: dict) -> None:
    from backend.compliance.audit import log_event
    log_event(c, user_id, event, None, payload)


def _revision(c, entry_id: int, action: str, user_id: int, reason: Optional[str]) -> None:
    row = c.execute("SELECT * FROM drive_log_entries WHERE id = ?", (entry_id,)).fetchone()
    now = _now()
    c.execute("INSERT INTO drive_log_revisions (entry_id, revision, action, changed_by, changed_at, reason, "
              "snapshot_json, retain_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
              (entry_id, row["revision"], action, user_id, _iso(now), reason,
               json.dumps(dict(row), sort_keys=True), _iso(now + timedelta(days=RETENTION_DAYS))))


# ---------- schemas ----------

_TIME = r"^([01]?\d|2[0-3]):[0-5]\d$"


class EntryIn(BaseModel):
    category: str = Field(pattern="^(instruction|observation|practice)$")
    drive_date: date
    start_time: str = Field(pattern=_TIME)
    end_time: str = Field(pattern=_TIME)
    is_night: bool = False
    skills: list[str] = Field(default_factory=list, max_length=len(SKILLS))
    notes: Optional[str] = Field(default=None, max_length=500)
    supervisor_name: Optional[str] = Field(default=None, max_length=80)
    supervisor_dl_number: Optional[str] = Field(default=None, max_length=20, pattern=r"^[A-Za-z0-9\-]*$")
    supervisor_attest_21: bool = False
    supervisor_attest_licensed_1yr: bool = False


class EntryCreateIn(EntryIn):
    enrollment_id: int


class EntryEditIn(EntryIn):
    reason: str = Field(min_length=3, max_length=300)


class VoidIn(BaseModel):
    reason: str = Field(min_length=3, max_length=300)


class CertifyIn(BaseModel):
    enrollment_id: int
    typed_name: str = Field(min_length=3, max_length=130)
    consent: bool
    entry_ids: Optional[list[int]] = Field(default=None, max_length=500)


def _minutes(start: str, end: str) -> int:
    sh, sm = map(int, start.split(":"))
    eh, em = map(int, end.split(":"))
    m = (eh * 60 + em) - (sh * 60 + sm)
    return m + 1440 if m <= 0 else m


def _clock_min(hhmm: str) -> int:
    h, m = map(int, hhmm.split(":"))
    return h * 60 + m


def outside_operating_hours(start: str, end: str) -> bool:
    """True if a drive starts or ends outside 5:00-23:00 local time, or runs
    past midnight. Behind-the-wheel instruction is limited to 5 a.m.-11 p.m.
    (16 TAC §84.500(b)(2)(C)); times on the log are the family's local time."""
    from backend.compliance.config import OPERATING_HOURS_END, OPERATING_HOURS_START
    lo, hi = OPERATING_HOURS_START * 60, OPERATING_HOURS_END * 60
    s, e = _clock_min(start), _clock_min(end)
    return not (lo <= s <= hi and lo <= e <= hi and e > s)


def _validate(p: EntryIn, enr) -> dict:
    if outside_operating_hours(p.start_time, p.end_time):
        raise HTTPException(status_code=422, detail={
            "error": "outside_operating_hours", "start_hour": 5, "end_hour": 23,
            "message_en": "In-car driving can only be logged between 5:00 a.m. and 11:00 p.m. "
                          "(Texas rule 16 TAC §84.500(b)(2)(C)).",
            "message_es": "La práctica en el carro solo se puede registrar entre las 5:00 a. m. y las "
                          "11:00 p. m. (regla de Texas 16 TAC §84.500(b)(2)(C)).",
        })
    mins = _minutes(p.start_time, p.end_time)
    if mins > 600:
        raise HTTPException(status_code=422, detail={"error": "duration_out_of_range"})
    today = datetime.utcnow().date()
    if p.drive_date > today:
        raise HTTPException(status_code=422, detail={"error": "date_in_future"})
    if enr["start_date"] and p.drive_date.isoformat() < enr["start_date"]:
        raise HTTPException(status_code=422, detail={"error": "before_enrollment"})
    bad = [s for s in p.skills if s not in SKILLS]
    if bad:
        raise HTTPException(status_code=422, detail={"error": "unknown_skill", "skills": bad})
    if p.category == "practice":
        if not (p.supervisor_name or "").strip():
            raise HTTPException(status_code=422, detail={"error": "supervisor_required"})
        if not (p.supervisor_attest_21 and p.supervisor_attest_licensed_1yr):
            raise HTTPException(status_code=422, detail={"error": "supervisor_attestation_required"})
    return {
        "category": p.category, "drive_date": p.drive_date.isoformat(), "start_time": p.start_time,
        "end_time": p.end_time, "minutes": mins, "is_night": 1 if p.is_night else 0,
        "skills_json": json.dumps(sorted(set(p.skills))), "notes": p.notes,
        "supervisor_name": (p.supervisor_name or "").strip() or None,
        "supervisor_dl_number": (p.supervisor_dl_number or "").upper() or None,
        "supervisor_attest_21": 1 if p.supervisor_attest_21 else 0,
        "supervisor_attest_licensed_1yr": 1 if p.supervisor_attest_licensed_1yr else 0,
    }


# ---------- export ----------

def _esc(v) -> str:
    if v is None:
        return ""
    s = str(v)
    if s[:1] in ("=", "+", "-", "@"):      # spreadsheet formula injection
        s = "'" + s
    if any(ch in s for ch in [',', '"', '\n', '\r']):
        s = '"' + s.replace('"', '""') + '"'
    return s


def _student_name(enr) -> str:
    return " ".join(x for x in (enr["student_legal_first"], enr["student_legal_middle"],
                                enr["student_legal_last"], enr["student_suffix"]) if x)


def _h(m: int) -> str:
    return f"{m / 60:.2f}"


def practice_csv(c, enr) -> str:
    """DES150N-style export of the 30 practice hours (no DE-964 wording)."""
    from backend import provider_info
    entries = [e for e in _entries(c, enr["id"]) if e["category"] == "practice" and e["status"] == "active"]
    entries.sort(key=lambda e: (e["drive_date"], e["start_time"] or "", e["id"]))
    t = compute_totals(entries)["practice"]
    day_credited = t["credited_min"] - t["night_credited_min"]
    p = provider_info.provider()
    lines = [
        "# Driver Education 30-Hour Behind-the-Wheel Practice Log (DES150N format)",
        f"# Student,{_esc(_student_name(enr))}",
        f"# Provider,{_esc(provider_info.licensed_name())}" + (f" (TDLR licence {p['tdlr_license_number']})" if p["tdlr_license_number"] else ""),
        f"# Practice hours credited,{_h(t['credited_min'])} of 30 required",
        f"# Daytime hours credited,{_h(day_credited)} (20 minimum)",
        f"# Nighttime hours credited,{_h(t['night_credited_min'])} of 10 required",
        "# Only two (2) hours of behind-the-wheel practice per day count toward the 30 hours.",
        "# Supervising adult: at least 21 years old and licensed at least one year (Transp. Code 521.222(d)(2)).",
        "",
        "Date,Start,End,Minutes,Daytime minutes,Nighttime minutes,Practice session(s),Supervising adult,"
        "Adult DL #,Adult 21+ and licensed 1+ yr,Certified by parent,Certified at,Notes",
    ]
    for e in entries:
        night = e["minutes"] if e["is_night"] else 0
        lines.append(",".join([
            _esc(e["drive_date"]), _esc(e["start_time"]), _esc(e["end_time"]), str(e["minutes"]),
            str(e["minutes"] - night), str(night),
            _esc("; ".join(SKILLS[s][0] for s in e["skills"] if s in SKILLS)),
            _esc(e["supervisor_name"]), _esc(e["supervisor_dl_number"]),
            "Yes" if (e["supervisor_attest_21"] and e["supervisor_attest_licensed_1yr"]) else "No",
            _esc(e["certified_name"]) if e["certified_at"] else "", _esc(e["certified_at"]), _esc(e["notes"]),
        ]))
    lines += [
        "",
        "# I certify and endorse that the above record is true and correct and my student has completed 30 hours "
        "of guided practice which includes at least 10 hours at nighttime.",
        "# Parent/Guardian signature: ______________________   Date: ____________",
    ]
    return "\n".join(lines) + "\n"


def full_csv(c, enr) -> str:
    entries = _entries(c, enr["id"])
    entries.sort(key=lambda e: (e["drive_date"], e["start_time"] or "", e["id"]))
    t = compute_totals(entries)
    lines = [
        "# Parent-taught in-car log (instruction, observation, practice)",
        f"# Student,{_esc(_student_name(enr))}",
        f"# Behind-the-wheel instruction,{_h(t['instruction']['credited_min'])} of 7 h",
        f"# In-car observation,{_h(t['observation']['credited_min'])} of 7 h",
        f"# Supervised practice,{_h(t['practice']['credited_min'])} of 30 h (night {_h(t['practice']['night_credited_min'])} of 10 h)",
        "",
        "Entry,Category,Date,Start,End,Minutes,Night,Skills,Supervising adult,Adult DL #,Notes,Status,"
        "Void reason,Certified at,Revision",
    ]
    for e in entries:
        lines.append(",".join([
            str(e["id"]), e["category"], _esc(e["drive_date"]), _esc(e["start_time"]), _esc(e["end_time"]),
            str(e["minutes"]), "Yes" if e["is_night"] else "No",
            _esc("; ".join(SKILLS[s][0] for s in e["skills"] if s in SKILLS)),
            _esc(e["supervisor_name"]), _esc(e["supervisor_dl_number"]), _esc(e["notes"]),
            "VOID" if e["status"] == "voided" else "Active", _esc(e["void_reason"]), _esc(e["certified_at"]),
            str(e["revision"]),
        ]))
    return "\n".join(lines) + "\n"


# ---------- routes ----------

def bind_routes(require_user, db_factory):

    @router.get("/drivelog/skills")
    def skills():
        return {"skills": [{"key": k, "en": v[0], "es": v[1]} for k, v in SKILLS.items()],
                "required_min": REQUIRED_MIN, "required_night_min": REQUIRED_NIGHT_MIN,
                "daily_cap_min": DAILY_CAP_MIN}

    @router.get("/drivelog")
    def list_log(enrollment_id: Optional[int] = None, user=Depends(require_user)):
        with db_factory() as c:
            try:
                enr, can_write = _enrollment_for(c, user, enrollment_id)
            except HTTPException:
                enr, can_write = None, False
            legacy = [_entry_dict(r) for r in c.execute(
                "SELECT * FROM drive_log_entries WHERE enrollment_id IS NULL AND legacy_user_id = ? "
                "ORDER BY drive_date DESC", (user["id"],)).fetchall()]
            if not enr:
                return {"enrollment_id": None, "entries": [], "totals": compute_totals([]),
                        "can_edit": False, "legacy_entries": legacy}
            entries = _entries(c, enr["id"])
        return {"enrollment_id": enr["id"], "entries": entries, "totals": compute_totals(entries),
                "can_edit": can_write, "legacy_entries": legacy}

    @router.post("/drivelog")
    def create_entry(payload: EntryCreateIn, user=Depends(require_user)):
        now = _iso(_now())
        with db_factory() as c:
            enr = _writable(c, user, payload.enrollment_id)
            v = _validate(payload, enr)
            cols = list(v)
            cur = c.execute(
                f"INSERT INTO drive_log_entries ({', '.join(cols)}, enrollment_id, created_by, created_at, "
                f"updated_at, retain_until) VALUES ({', '.join('?' * len(cols))}, ?, ?, ?, ?, ?)",
                tuple(v[k] for k in cols) + (enr["id"], user["id"], now, now,
                                             _iso(_now() + timedelta(days=RETENTION_DAYS))))
            eid = cur.lastrowid
            _revision(c, eid, "create", user["id"], None)
            _audit(c, user["id"], "drivelog_entry_created",
                   {"entry_id": eid, "enrollment_id": enr["id"], "category": v["category"], "minutes": v["minutes"]})
            row = c.execute("SELECT * FROM drive_log_entries WHERE id = ?", (eid,)).fetchone()
        return {"ok": True, "entry": _entry_dict(row)}

    def _own_entry(c, user, entry_id: int):
        row = c.execute("SELECT * FROM drive_log_entries WHERE id = ?", (entry_id,)).fetchone()
        if not row or row["enrollment_id"] is None:
            raise HTTPException(status_code=404, detail="Entry not found")
        enr = _writable(c, user, row["enrollment_id"])
        return row, enr

    @router.put("/drivelog/{entry_id}")
    def edit_entry(entry_id: int, payload: EntryEditIn, user=Depends(require_user)):
        with db_factory() as c:
            row, enr = _own_entry(c, user, entry_id)
            if row["status"] != "active":
                raise HTTPException(status_code=409, detail={"error": "entry_voided"})
            v = _validate(payload, enr)
            # An edit invalidates the earlier certification; the parent re-certifies.
            c.execute(f"UPDATE drive_log_entries SET {', '.join(k + ' = ?' for k in v)}, updated_at = ?, "
                      "revision = revision + 1, certified_at = NULL, certified_by = NULL, certified_name = NULL "
                      "WHERE id = ?", tuple(v.values()) + (_iso(_now()), entry_id))
            _revision(c, entry_id, "edit", user["id"], payload.reason)
            _audit(c, user["id"], "drivelog_entry_edited",
                   {"entry_id": entry_id, "enrollment_id": enr["id"], "reason": payload.reason})
            new = c.execute("SELECT * FROM drive_log_entries WHERE id = ?", (entry_id,)).fetchone()
        return {"ok": True, "entry": _entry_dict(new)}

    @router.post("/drivelog/{entry_id}/void")
    def void_entry(entry_id: int, payload: VoidIn, user=Depends(require_user)):
        with db_factory() as c:
            row, enr = _own_entry(c, user, entry_id)
            if row["status"] == "voided":
                raise HTTPException(status_code=409, detail={"error": "already_voided"})
            c.execute("UPDATE drive_log_entries SET status = 'voided', void_reason = ?, voided_at = ?, "
                      "voided_by = ?, revision = revision + 1, updated_at = ? WHERE id = ?",
                      (payload.reason, _iso(_now()), user["id"], _iso(_now()), entry_id))
            _revision(c, entry_id, "void", user["id"], payload.reason)
            _audit(c, user["id"], "drivelog_entry_voided",
                   {"entry_id": entry_id, "enrollment_id": enr["id"], "reason": payload.reason})
        return {"ok": True}

    @router.post("/drivelog/certify")
    def certify(payload: CertifyIn, user=Depends(require_user)):
        if not payload.consent:
            raise HTTPException(status_code=422, detail={"error": "consent_required"})
        with db_factory() as c:
            enr = _writable(c, user, payload.enrollment_id)
            prof = c.execute("SELECT legal_first, legal_last FROM instructor_profiles WHERE user_id = ?",
                             (user["id"],)).fetchone()
            legal = f'{prof["legal_first"]} {prof["legal_last"]}' if prof else ""
            norm = lambda s: re.sub(r"\s+", " ", (s or "").strip()).casefold()  # noqa: E731
            if not prof or norm(payload.typed_name) != norm(legal):
                raise HTTPException(status_code=422, detail={"error": "typed_name_mismatch"})
            q = ("SELECT id FROM drive_log_entries WHERE enrollment_id = ? AND status = 'active' "
                 "AND certified_at IS NULL")
            ids = [r["id"] for r in c.execute(q, (enr["id"],)).fetchall()]
            if payload.entry_ids is not None:
                ids = [i for i in ids if i in set(payload.entry_ids)]
            now = _iso(_now())
            for i in ids:
                c.execute("UPDATE drive_log_entries SET certified_at = ?, certified_by = ?, certified_name = ?, "
                          "revision = revision + 1, updated_at = ? WHERE id = ?",
                          (now, user["id"], legal, now, i))
                _revision(c, i, "certify", user["id"], None)
            _audit(c, user["id"], "drivelog_certified",
                   {"enrollment_id": enr["id"], "entry_ids": ids, "typed_name": payload.typed_name})
        return {"ok": True, "certified": ids, "certified_at": now}

    @router.get("/drivelog/{entry_id}/revisions")
    def revisions(entry_id: int, user=Depends(require_user)):
        with db_factory() as c:
            row = c.execute("SELECT enrollment_id FROM drive_log_entries WHERE id = ?", (entry_id,)).fetchone()
            if not row or row["enrollment_id"] is None:
                raise HTTPException(status_code=404, detail="Entry not found")
            _enrollment_for(c, user, row["enrollment_id"])   # read access check
            revs = c.execute("SELECT revision, action, changed_by, changed_at, reason, snapshot_json "
                             "FROM drive_log_revisions WHERE entry_id = ? ORDER BY id", (entry_id,)).fetchall()
        return {"revisions": [{**{k: r[k] for k in ("revision", "action", "changed_by", "changed_at", "reason")},
                               "snapshot": json.loads(r["snapshot_json"])} for r in revs]}

    def _csv(text: str, name: str) -> Response:
        return Response(content=text, media_type="text/csv",
                        headers={"Content-Disposition": f'attachment; filename="{name}"',
                                 "Cache-Control": "no-store"})

    @router.get("/drivelog/export/practice.csv")
    def export_practice(enrollment_id: Optional[int] = None, user=Depends(require_user)):
        with db_factory() as c:
            enr, _ = _enrollment_for(c, user, enrollment_id)
            text = practice_csv(c, enr)
        return _csv(text, f"goodlane-30-hour-practice-log-{enr['id']}.csv")

    @router.get("/drivelog/export/full.csv")
    def export_full(enrollment_id: Optional[int] = None, user=Depends(require_user)):
        with db_factory() as c:
            enr, _ = _enrollment_for(c, user, enrollment_id)
            text = full_csv(c, enr)
        return _csv(text, f"goodlane-in-car-log-{enr['id']}.csv")
