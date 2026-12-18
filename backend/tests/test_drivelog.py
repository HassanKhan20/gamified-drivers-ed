"""In-car driving log (backend/drivelog.py)."""
from datetime import date, timedelta

from backend.drivelog import compute_totals

TODAY = date.today().isoformat()


def _entry(eid, **kw):
    e = {"enrollment_id": eid, "category": "practice", "drive_date": TODAY, "start_time": "17:00",
         "end_time": "18:00", "is_night": False, "skills": ["parking"], "notes": "lot work",
         "supervisor_name": "Maria Lopez", "supervisor_dl_number": "12345678",
         "supervisor_attest_21": True, "supervisor_attest_licensed_1yr": True}
    e.update(kw)
    return e


def test_only_the_parent_writes_teen_reads(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    assert signed_up_client.post("/api/drivelog", json=_entry(eid)).status_code == 403
    r = p.post("/api/drivelog", json=_entry(eid))
    assert r.status_code == 200, r.text
    assert r.json()["entry"]["minutes"] == 60
    view = signed_up_client.get("/api/drivelog").json()
    assert view["can_edit"] is False and len(view["entries"]) == 1
    assert p.get("/api/drivelog").json()["can_edit"] is True


def test_practice_requires_supervisor_and_attestations(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    r = p.post("/api/drivelog", json=_entry(eid, supervisor_name=""))
    assert r.json()["detail"]["error"] == "supervisor_required"
    r = p.post("/api/drivelog", json=_entry(eid, supervisor_attest_21=False))
    assert r.json()["detail"]["error"] == "supervisor_attestation_required"
    # Instruction / observation are given by the parent-instructor: no supervisor fields.
    r = p.post("/api/drivelog", json=_entry(eid, category="observation", supervisor_name=None,
                                            supervisor_attest_21=False, supervisor_attest_licensed_1yr=False))
    assert r.status_code == 200
    assert p.post("/api/drivelog", json=_entry(eid, category="joyride")).status_code == 422
    future = (date.today() + timedelta(days=2)).isoformat()
    assert p.post("/api/drivelog", json=_entry(eid, drive_date=future)).status_code == 422


def test_edit_keeps_revisions_and_void_never_deletes(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    entry = p.post("/api/drivelog", json=_entry(eid)).json()["entry"]
    url = f"/api/drivelog/{entry['id']}"
    assert signed_up_client.put(url, json={**_entry(eid), "reason": "teen edit"}).status_code == 403
    r = p.put(url, json={**_entry(eid, end_time="18:30"), "reason": "wrong end time"})
    assert r.status_code == 200 and r.json()["entry"]["minutes"] == 90 and r.json()["entry"]["revision"] == 2
    assert p.put(url, json=_entry(eid)).status_code == 422            # reason required
    assert signed_up_client.post(url + "/void", json={"reason": "nope"}).status_code == 403
    assert p.post(url + "/void", json={"reason": "duplicate entry"}).status_code == 200
    assert p.post(url + "/void", json={"reason": "again"}).status_code == 409
    assert p.delete(url).status_code == 405                           # no delete route at all
    revs = signed_up_client.get(url + "/revisions").json()["revisions"]
    assert [r["action"] for r in revs] == ["create", "edit", "void"]
    assert revs[0]["snapshot"]["minutes"] == 60 and revs[1]["snapshot"]["minutes"] == 90
    assert revs[1]["reason"] == "wrong end time"
    log = p.get("/api/drivelog").json()
    assert log["entries"][0]["status"] == "voided" and log["totals"]["practice"]["credited_min"] == 0
    import backend.main as m
    with m.db() as c:
        ev = [r["event_type"] for r in c.execute("SELECT event_type FROM audit_events "
                                                  "WHERE event_type LIKE 'drivelog_%' ORDER BY id")]
        assert ev == ["drivelog_entry_created", "drivelog_entry_edited", "drivelog_entry_voided"]


def test_totals_cap_two_hours_per_day_and_count_night_inside_practice():
    e = lambda **kw: {"status": "active", "category": "practice", "drive_date": "2026-05-01",  # noqa: E731
                      "minutes": 60, "is_night": False, **kw}
    t = compute_totals([
        e(minutes=90, is_night=True), e(minutes=90),                       # 180 logged → 120 credited
        e(drive_date="2026-05-02", minutes=60, is_night=True),
        e(category="observation", minutes=200),                            # observation: no daily cap
        e(category="instruction", minutes=150),                            # capped to 120
        e(minutes=500, status="voided"),
    ])
    assert t["practice"]["logged_min"] == 240 and t["practice"]["credited_min"] == 180
    assert t["practice"]["night_credited_min"] == 150
    assert t["observation"]["credited_min"] == 200 and t["instruction"]["credited_min"] == 120
    assert t["practice"]["required_min"] == 1800 and t["practice"]["night_required_min"] == 600
    assert t["instruction"]["required_min"] == 420 and t["complete"] is False


def test_certify_requires_parent_legal_name(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    p.post("/api/drivelog", json=_entry(eid))
    bad = p.post("/api/drivelog/certify", json={"enrollment_id": eid, "typed_name": "Mom", "consent": True})
    assert bad.status_code == 422
    r = p.post("/api/drivelog/certify", json={"enrollment_id": eid, "typed_name": "Maria Lopez", "consent": True})
    assert r.status_code == 200 and len(r.json()["certified"]) == 1
    assert signed_up_client.post("/api/drivelog/certify", json={
        "enrollment_id": eid, "typed_name": "Maria Lopez", "consent": True}).status_code == 403


def test_exports(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    p.post("/api/drivelog", json=_entry(eid, is_night=True, notes="=cmd()"))
    p.post("/api/drivelog", json=_entry(eid, category="instruction"))
    practice = p.get("/api/drivelog/export/practice.csv")
    assert practice.status_code == 200 and practice.headers["content-type"].startswith("text/csv")
    assert "DE-964" not in practice.text and "DES150N" in practice.text
    assert "Ana Sofia Lopez" in practice.text and "'=cmd()" in practice.text
    assert "I certify and endorse" in practice.text
    full = signed_up_client.get("/api/drivelog/export/full.csv")   # teen may read/export
    assert full.status_code == 200 and "instruction" in full.text and "practice" in full.text
    assert "DE-964" not in full.text


def test_legacy_btw_rows_migrate_as_practice(client, monkeypatch):
    import backend.main as m
    import backend.drivelog as dl
    with m.db() as c:
        c.execute("INSERT INTO users (email, password_hash, role) VALUES ('old@example.com', 'x', 'teen')")
        uid = c.execute("SELECT id FROM users WHERE email = 'old@example.com'").fetchone()["id"]
        c.execute("INSERT INTO btw_drives (user_id, date, duration_min, is_night, parent_name) "
                  "VALUES (?, '2026-04-01', 45, 1, 'Dad')", (uid,))
        c.execute("INSERT INTO btw_drives (user_id, date, duration_min) VALUES (?, 'garbage', 30)", (uid,))
        dl.init_drivelog_schema(c)
        dl.init_drivelog_schema(c)   # idempotent
        rows = c.execute("SELECT * FROM drive_log_entries WHERE legacy_user_id = ?", (uid,)).fetchall()
        assert len(rows) == 1
        assert rows[0]["category"] == "practice" and rows[0]["minutes"] == 45 and rows[0]["is_night"] == 1
        assert rows[0]["supervisor_name"] == "Dad"


def test_old_btw_routes_are_gone(signed_up_client):
    assert signed_up_client.parent.post("/api/btw_drives", json={"date": TODAY, "duration_min": 30}).status_code in (404, 405)


def test_in_car_entries_limited_to_5am_11pm(signed_up_client):
    """16 TAC §84.500(b)(2)(C): behind-the-wheel time only 5:00-23:00 local."""
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    for start, end in (("04:30", "05:30"), ("22:30", "23:15"), ("23:30", "00:30"), ("04:59", "05:00")):
        r = p.post("/api/drivelog", json=_entry(eid, start_time=start, end_time=end, is_night=True))
        assert r.status_code == 422, (start, end, r.text)
        d = r.json()["detail"]
        assert d["error"] == "outside_operating_hours" and d["message_en"] and d["message_es"]
    # The edges themselves are allowed.
    assert p.post("/api/drivelog", json=_entry(eid, start_time="05:00", end_time="06:00")).status_code == 200
    assert p.post("/api/drivelog", json=_entry(eid, start_time="22:00", end_time="23:00",
                                               is_night=True)).status_code == 200
    # Edits are checked too.
    entry = p.post("/api/drivelog", json=_entry(eid)).json()["entry"]
    r = p.put(f"/api/drivelog/{entry['id']}", json={**_entry(eid, end_time="23:30"), "reason": "late fix"})
    assert r.status_code == 422 and r.json()["detail"]["error"] == "outside_operating_hours"
