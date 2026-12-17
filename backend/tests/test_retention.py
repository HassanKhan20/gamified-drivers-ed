"""Records can't be destroyed early, and are purged on time (16 TAC §84.81)."""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta

import pytest

from backend.tests.records_helpers import complete_chapters, login_as, main_mod, make_user


def _db():
    return main_mod().db()


def _seed_records(uid: int) -> None:
    from backend.compliance.audit import log_event
    complete_chapters(uid, ["1.1", "1.2"], 30)
    with _db() as c:
        c.execute("INSERT INTO game_scores (user_id, game_id, score) VALUES (?, 'signs', 900)", (uid,))
        c.execute("INSERT INTO user_settings (user_id, selected_car_id) VALUES (?, 'sedan-base')", (uid,))
        c.execute("INSERT INTO progress (user_id, xp) VALUES (?, 500)", (uid,))
        q = c.execute("INSERT INTO identity_questions (user_id, prompt_id, prompt, answer_norm) "
                      "VALUES (?, 'p', 'Pet?', 'rex')", (uid,)).lastrowid
        c.execute("INSERT INTO identity_challenges (user_id, question_id, lesson_id, correct) VALUES (?, ?, '1.1', 1)",
                  (uid, q))
        log_event(c, uid, "time_tick", "1.1", {"seconds_credited": 60})


def test_user_delete_blocked_while_records_exist(client):
    uid = make_user("t@example.com")
    _seed_records(uid)
    with _db() as c:
        with pytest.raises(sqlite3.DatabaseError, match="records_retained"):
            c.execute("DELETE FROM users WHERE id = ?", (uid,))
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (uid,)).fetchone()[0] == 2
        # a user with no records at all can still be removed (e.g. abandoned signup)
        bare = c.execute("INSERT INTO users (email, password_hash) VALUES ('bare@example.com', 'x')").lastrowid
        c.execute("DELETE FROM users WHERE id = ?", (bare,))


def test_audit_and_identity_history_are_append_only(client):
    uid = make_user("t@example.com")
    _seed_records(uid)
    with _db() as c:
        with pytest.raises(sqlite3.DatabaseError, match="append-only"):
            c.execute("DELETE FROM audit_events WHERE user_id = ?", (uid,))
        with pytest.raises(sqlite3.DatabaseError, match="append-only"):
            c.execute("UPDATE audit_events SET event_type = 'x'")
        with pytest.raises(sqlite3.DatabaseError, match="records_retained"):
            c.execute("DELETE FROM identity_questions WHERE user_id = ?", (uid,))


def test_retain_until_backfilled_on_student_tables(client):
    uid = make_user("t@example.com")
    complete_chapters(uid, ["1.1"], 30, completed_at="2026-01-01T00:00:00")
    from backend import retention
    with _db() as c:
        retention.backfill_retain_until(c)
        for t in ("completed_lessons", "chapter_seconds", "identity_questions", "lockouts", "quiz_responses"):
            cols = [r[1] for r in c.execute(f"PRAGMA table_info({t})")]
            assert "retain_until" in cols, t
        ru = c.execute("SELECT retain_until FROM completed_lessons WHERE user_id = ?", (uid,)).fetchone()[0]
    assert ru.startswith((datetime(2026, 1, 1) + timedelta(days=retention.RETENTION_DAYS)).date().isoformat())


def test_delete_request_closes_account_and_keeps_records(client):
    uid = make_user("t@example.com", name="Display Name")
    _seed_records(uid)
    login_as(client, uid)
    r = client.post("/api/me/delete", json={"password": "correcthorse1", "confirm": "DELETE"})
    assert r.status_code == 200, r.text
    assert client.get("/api/me").status_code == 401                        # signed out
    with _db() as c:
        u = c.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        assert u["email"].startswith("deleted+") and u["password_hash"] == "!" and u["deleted_at"]
        assert c.execute("SELECT COUNT(*) FROM sessions WHERE user_id = ?", (uid,)).fetchone()[0] == 0
        # required records stay
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (uid,)).fetchone()[0] == 2
        assert c.execute("SELECT COUNT(*) FROM identity_challenges WHERE user_id = ?", (uid,)).fetchone()[0] == 1
        # non-required data erased
        for t in ("game_scores", "user_settings", "progress"):
            assert c.execute(f"SELECT COUNT(*) FROM {t} WHERE user_id = ?", (uid,)).fetchone()[0] == 0, t
        cl = c.execute("SELECT * FROM account_closures WHERE user_id = ?", (uid,)).fetchone()
        sealed = json.loads(cl["sealed_identity_json"])
        assert sealed["email"] == "t@example.com" and sealed["name"] == "Display Name"
        purge_after = datetime.fromisoformat(cl["purge_after"])
        assert purge_after > datetime.utcnow() + timedelta(days=3 * 365)
        ev = [r[0] for r in c.execute("SELECT event_type FROM audit_events WHERE user_id = ?", (uid,))]
        assert "account_closure_requested" in ev and "account_closed" in ev


def test_purge_only_after_retention_and_dry_run_by_default(client):
    from backend import retention
    from backend.compliance.audit import verify_chain
    uid = make_user("t@example.com")
    keep = make_user("keep@example.com")
    _seed_records(uid)
    _seed_records(keep)
    with _db() as c:
        retention.close_account(c, uid, "127.0.0.1")
        assert retention.run_purge(c)["count"] == 0                          # not due yet
        future = datetime.utcnow() + timedelta(days=retention.RETENTION_DAYS + 2)
        dry = retention.run_purge(c, now=future)
        assert dry["dry_run"] and dry["count"] == 1
        assert dry["would_purge"][0]["rows"]["completed_lessons"] == 2
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (uid,)).fetchone()[0] == 2
        real = retention.run_purge(c, dry_run=False, now=future)
        assert real["count"] == 1
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (uid,)).fetchone()[0] == 0
        assert c.execute("SELECT COUNT(*) FROM identity_challenges WHERE user_id = ?", (uid,)).fetchone()[0] == 0
        # other students untouched; the chain still verifies (audit rows are never purged)
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (keep,)).fetchone()[0] == 2
        assert verify_chain(c)["ok"]
        u = c.execute("SELECT name, date_of_birth, purged_at FROM users WHERE id = ?", (uid,)).fetchone()
        assert u["purged_at"] and u["name"] is None and u["date_of_birth"] is None
        assert c.execute("SELECT sealed_identity_json FROM account_closures WHERE user_id = ?",
                         (uid,)).fetchone()[0] is None


def test_new_transaction_pushes_purge_back(client):
    from backend import retention
    from backend.compliance.audit import log_event
    uid = make_user("t@example.com")
    _seed_records(uid)
    with _db() as c:
        retention.close_account(c, uid, None)
        just_due = datetime.utcnow() + timedelta(days=retention.RETENTION_DAYS, minutes=5)
        assert retention.run_purge(c, now=just_due)["count"] == 1
    # a later record about the student (e.g. a refund) restarts the 3 years
    with _db() as c:
        c.execute("UPDATE completed_lessons SET completed_at = ? WHERE user_id = ?",
                  ((datetime.utcnow() + timedelta(days=30)).isoformat(), uid))
        assert retention.run_purge(c, now=just_due)["count"] == 0


def test_admin_purge_endpoint(client):
    admin = make_user("admin@example.com", "admin")
    teen = make_user("t@example.com")
    login_as(client, teen)
    assert client.post("/api/admin/retention/purge", json={}).status_code in (401, 403)
    login_as(client, admin)
    r = client.post("/api/admin/retention/purge", json={})
    assert r.status_code == 200 and r.json()["dry_run"] is True
    assert client.post("/api/admin/retention/purge", json={"dry_run": False}).status_code == 422
    assert client.post("/api/admin/retention/purge", json={"dry_run": False, "confirm": "PURGE"}).status_code == 200
    st = client.get("/api/admin/retention/status").json()
    assert st["retention_days"] == 3 * 365 + 1 and st["last_run"]["trigger"] == "admin"


def test_admin_unlock_cli_is_restricted(client, monkeypatch):
    from backend import admin_unlock
    uid = make_user("t@example.com")
    with _db() as c:
        c.execute("INSERT INTO lockouts (user_id, reason) VALUES (?, 'identity_threshold')", (uid,))
    m = main_mod()
    monkeypatch.setenv("APEX_DB_PATH", str(m.DB_PATH))
    # production without the flag + reason: refused
    monkeypatch.setenv("APEX_ENV", "production")
    with pytest.raises(SystemExit) as e:
        admin_unlock.main(["unlock", "t@example.com", "--reason", "short"])
    assert e.value.code == 2
    with pytest.raises(SystemExit):
        admin_unlock.main(["unlock", "t@example.com", "--reason", "short", "--production"])
    assert admin_unlock.main(["unlock", "t@example.com", "--production",
                              "--reason", "verified by phone, ticket 4411"]) == 0
    with _db() as c:
        lo = c.execute("SELECT * FROM lockouts WHERE user_id = ?", (uid,)).fetchone()
        assert lo["closed_at"] and "ticket 4411" in lo["notes"] and lo["closed_by"].startswith("cli:")
        ev = c.execute("SELECT payload_json FROM audit_events WHERE user_id = ? AND event_type = 'lockout_closed'",
                       (uid,)).fetchone()
        assert json.loads(ev[0])["reason"].startswith("verified")
    # the old fabrication paths are gone
    for name in ("credit_seconds", "grant_entitlement", "IDENTITY_SEED", "CHAPTER_IDS"):
        assert not hasattr(admin_unlock, name)


def test_promote_admin_refuses_teen_and_logs(client, monkeypatch):
    from backend import promote_admin
    make_user("t@example.com", "teen")
    make_user("staff@example.com", "parent")
    monkeypatch.setenv("APEX_DB_PATH", str(main_mod().DB_PATH))
    monkeypatch.setenv("APEX_ENV", "development")
    assert promote_admin.main(["t@example.com", "--reason", "testing it"]) == 1
    assert promote_admin.main(["staff@example.com", "--reason", "new support lead"]) == 0
    with _db() as c:
        assert c.execute("SELECT role FROM users WHERE email = 'staff@example.com'").fetchone()[0] == "admin"
        assert c.execute("SELECT COUNT(*) FROM audit_events WHERE event_type = 'admin_role_changed'").fetchone()[0] == 1
    assert promote_admin.main(["staff@example.com", "--revoke", "--reason", "rotation"]) == 0
    with _db() as c:
        assert c.execute("SELECT role FROM users WHERE email = 'staff@example.com'").fetchone()[0] == "parent"


def _enrollment_with_children(teen: int, parent: int) -> int:
    ts = "2026-01-05T10:00:00"
    with _db() as c:
        enr = c.execute(
            "INSERT INTO enrollments (parent_user_id, teen_user_id, status, student_legal_first, student_legal_last, "
            "student_dob, student_address_line1, student_city, student_state, student_zip, student_phone, "
            "created_at, updated_at, retain_until) VALUES (?, ?, 'active', 'Maria', 'Garcia', '2009-03-04', "
            "'1 Main St', 'Austin', 'TX', '78701', '5125550100', ?, ?, '2029-01-06')",
            (parent, teen, ts, ts)).lastrowid
        c.execute("INSERT INTO contract_signatures (enrollment_id, signer_user_id, signer_role, typed_name, consent, "
                  "signed_at, contract_version, contract_language, contract_sha256, contract_text, retain_until) "
                  "VALUES (?, ?, 'parent', 'Ana Garcia', 1, ?, 'v1', 'en', 'abc', 'text', '2029-01-06')",
                  (enr, parent, ts))
        e = c.execute("INSERT INTO drive_log_entries (enrollment_id, category, drive_date, minutes, created_by, "
                      "created_at, updated_at, retain_until) VALUES (?, 'instruction', '2026-01-06', 60, ?, ?, ?, "
                      "'2029-01-06')", (enr, parent, ts, ts)).lastrowid
        c.execute("INSERT INTO drive_log_revisions (entry_id, revision, action, changed_by, changed_at, snapshot_json, "
                  "retain_until) VALUES (?, 1, 'create', ?, ?, '{}', '2029-01-06')", (e, parent, ts))
    return enr


def test_purge_follows_enrollment_links_and_waits_for_both_people(client):
    from backend import retention
    teen = make_user("t@example.com")
    parent = make_user("p@example.com", "parent")
    _seed_records(teen)
    enr = _enrollment_with_children(teen, parent)
    with _db() as c:
        with pytest.raises(sqlite3.DatabaseError, match="records_retained"):
            c.execute("DELETE FROM users WHERE id = ?", (parent,))
        future = datetime.utcnow() + timedelta(days=retention.RETENTION_DAYS + 2)
        retention.close_account(c, teen, None)
        retention.run_purge(c, dry_run=False, now=future)
        # the teen's own rows go; the enrolment (which also names the parent) stays
        assert c.execute("SELECT COUNT(*) FROM completed_lessons WHERE user_id = ?", (teen,)).fetchone()[0] == 0
        assert c.execute("SELECT COUNT(*) FROM enrollments WHERE id = ?", (enr,)).fetchone()[0] == 1
        retention.close_account(c, parent, None)
        res = retention.run_purge(c, dry_run=False, now=future)
        assert res["count"] == 1
        for t, where in (("enrollments", "id"), ("contract_signatures", "enrollment_id"),
                         ("drive_log_entries", "enrollment_id")):
            assert c.execute(f"SELECT COUNT(*) FROM {t} WHERE {where} = ?", (enr,)).fetchone()[0] == 0, t
        assert c.execute("SELECT COUNT(*) FROM drive_log_revisions").fetchone()[0] == 0
        from backend.compliance.audit import verify_chain
        assert verify_chain(c)["ok"]


def test_enrollment_rows_count_as_transactions(client):
    from backend import retention
    teen = make_user("t@example.com")
    parent = make_user("p@example.com", "parent")
    enr = _enrollment_with_children(teen, parent)
    later = (datetime.utcnow() + timedelta(days=400)).replace(microsecond=0).isoformat()
    with _db() as c:
        c.execute("INSERT INTO drive_log_entries (enrollment_id, category, drive_date, minutes, created_by, "
                  "created_at, updated_at, retain_until) VALUES (?, 'practice', ?, 60, ?, ?, ?, '2030-01-01')",
                  (enr, later[:10], parent, later, later))
        assert retention.last_transaction_at(c, teen) >= later[:10]


def test_google_only_account_deletes_with_fresh_session_and_email(client):
    m = main_mod()
    uid = make_user("g@example.com")
    with _db() as c:
        c.execute("UPDATE users SET password_hash = ?, google_sub = 'google-123' WHERE id = ?",
                  (m.unusable_password(), uid))
    login_as(client, uid)
    other = m.create_session(uid)                      # a second device
    assert client.post("/api/me/delete", json={"confirm": "DELETE", "email": "nope@example.com"}).status_code == 422
    # a stale session (> 10 min) is not enough re-authentication
    with _db() as c:
        c.execute("UPDATE sessions SET created_at = ? WHERE user_id = ?",
                  ((datetime.utcnow() - timedelta(minutes=11)).isoformat(), uid))
    r = client.post("/api/me/delete", json={"confirm": "DELETE", "email": "g@example.com"})
    assert r.status_code == 401
    with _db() as c:
        c.execute("UPDATE sessions SET created_at = ? WHERE user_id = ?", (datetime.utcnow().isoformat(), uid))
    r = client.post("/api/me/delete", json={"confirm": "DELETE", "email": "G@example.com"})
    assert r.status_code == 200, r.text
    with _db() as c:
        u = c.execute("SELECT google_sub, deleted_at FROM users WHERE id = ?", (uid,)).fetchone()
        assert u["google_sub"] is None and u["deleted_at"]
        assert c.execute("SELECT COUNT(*) FROM sessions WHERE user_id = ?", (uid,)).fetchone()[0] == 0
    client.cookies.set(m.SESSION_COOKIE, other)
    assert client.get("/api/me").status_code == 401


def test_password_account_still_needs_password(client):
    uid = make_user("t@example.com")
    login_as(client, uid)
    assert client.post("/api/me/delete", json={"confirm": "DELETE", "email": "t@example.com"}).status_code == 401
    assert client.post("/api/me/delete", json={"confirm": "DELETE", "password": "wrong"}).status_code == 401


def test_role_change_drops_sessions(client, monkeypatch):
    from backend import promote_admin
    m = main_mod()
    uid = make_user("staff@example.com", "parent")
    m.create_session(uid)
    m.create_session(uid)
    monkeypatch.setenv("APEX_DB_PATH", str(m.DB_PATH))
    monkeypatch.setenv("APEX_ENV", "development")
    assert promote_admin.main(["staff@example.com", "--reason", "new support lead"]) == 0
    with _db() as c:
        assert c.execute("SELECT COUNT(*) FROM sessions WHERE user_id = ?", (uid,)).fetchone()[0] == 0


def test_cli_unset_apex_env_is_production(client, monkeypatch):
    from backend import admin_unlock
    monkeypatch.delenv("APEX_ENV", raising=False)
    assert admin_unlock.is_production()
    monkeypatch.setenv("APEX_DB_PATH", str(main_mod().DB_PATH))
    make_user("t@example.com")
    with pytest.raises(SystemExit) as e:
        admin_unlock.main(["unlock", "t@example.com", "--reason", "verified by phone, ticket 1"])
    assert e.value.code == 2
