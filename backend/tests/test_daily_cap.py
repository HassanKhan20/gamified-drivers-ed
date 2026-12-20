"""ENGINE: daily instruction cap, required breaks and participation rules (timer.py).

16 TAC §84.50(d) daily cap (config; 2 h vs 6 h is an open Ask-TDLR item),
16 TAC §84.500(b)(1)(B) breaks, EC §1001.2043(a)(3) participation (audit P1
#9, #11, #12).
"""
from __future__ import annotations

import sys
from datetime import datetime, timezone

from backend.tests.conftest import credit_time, validate_identity


def _tick(client, seconds=120, lesson="1.1", signals=None):
    r = client.post("/api/compliance/timer/tick",
                    json={"lesson_id": lesson, "seconds": seconds, "signals": signals or []})
    assert r.status_code == 200, r.text
    return r.json()


def _epoch(y, mo, d, h, mi=0) -> float:
    return datetime(y, mo, d, h, mi, tzinfo=timezone.utc).timestamp()


def test_default_cap_is_two_hours_and_published(client):
    from backend.compliance import config
    assert config.DAILY_MAX_INSTRUCTION_MINUTES == 120
    cfg = client.get("/api/compliance/config").json()
    assert cfg["daily_max_instruction_minutes"] == 120
    assert cfg["break_minutes"] == 5 and cfg["continuous_instruction_max_minutes"] == 60


def test_local_day_is_texas_time():
    from backend.compliance import timer
    # 05:30 UTC in January = 23:30 CST the previous day.
    assert timer.local_day(_epoch(2027, 1, 15, 5, 30)) == "2027-01-14"
    assert timer.local_day(_epoch(2027, 1, 15, 6, 30)) == "2027-01-15"
    # 04:30 UTC in July = 23:30 CDT the previous day.
    assert timer.local_day(_epoch(2027, 7, 1, 4, 30)) == "2027-06-30"
    assert timer.local_day(_epoch(2027, 7, 1, 5, 30)) == "2027-07-01"
    # The no-tzdata fallback agrees.
    for e in (_epoch(2027, 1, 15, 5, 30), _epoch(2027, 7, 1, 4, 30), _epoch(2027, 3, 14, 8, 30),
              _epoch(2027, 11, 7, 6, 30)):
        naive = datetime.fromtimestamp(e, tz=timezone.utc).replace(tzinfo=None)
        assert (naive + timer._central_offset(naive)).date().isoformat() == timer.local_day(e)


def test_no_credit_past_the_daily_cap_until_the_next_local_day(engine_student, monkeypatch):
    from backend.compliance import config
    monkeypatch.setattr(config, "DAILY_MAX_INSTRUCTION_MINUTES", 10)
    c = engine_student
    # Start at 23:00 Chicago (05:00 UTC, January) so the next local day is near.
    c.clock.t = _epoch(2027, 1, 15, 5, 0) - c.clock.step
    for _ in range(10):
        body = _tick(c)
        if body["daily_cap_reached"]:
            break
    assert body["total_seconds"] == 600 and body["daily_cap_reached"] is True
    assert body["daily"]["used_seconds"] == 600 and body["daily"]["remaining_seconds"] == 0
    for _ in range(3):
        body = _tick(c)
        assert body["credited_seconds"] == 0 and body["daily_cap_reached"] is True
    st = c.get("/api/compliance/timer/status?lesson_id=1.1").json()
    assert st["daily"]["cap_reached"] is True and st["accumulated_seconds"] == 600
    # After local midnight (06:00 UTC) the new Texas day credits again.
    c.clock.t = _epoch(2027, 1, 15, 6, 5)
    body = _tick(c)
    assert body["credited_seconds"] > 0 and body["daily"]["day"] == "2027-01-15"
    with sys.modules["backend.main"].db() as db:
        rows = db.execute("SELECT day, seconds, retain_until FROM daily_instruction ORDER BY day").fetchall()
    assert [r["day"] for r in rows] == ["2027-01-14", "2027-01-15"] and rows[0]["seconds"] == 600
    assert all(r["retain_until"] for r in rows)


def test_break_required_after_an_hour_and_not_credited(engine_student):
    c = engine_student
    total = 0
    body = None
    for _ in range(40):
        body = _tick(c)
        total = body["total_seconds"]
        if body["break_required"]:
            break
    assert total == 3600 and body["break_required"] and body["break_remaining_seconds"] == 300
    st = c.get("/api/compliance/timer/status?lesson_id=1.1").json()
    assert st["break_required"] is True
    # Ticks during the 5-minute break earn nothing (the status read above
    # already moved the fake clock 2 minutes into the break).
    c.clock.step = 60
    for _ in range(2):
        b = _tick(c)
        assert b["credited_seconds"] == 0 and b["break_required"] is True
    c.clock.t += 120
    b = _tick(c)
    assert b["break_required"] is False and b["credited_seconds"] > 0
    assert b["total_seconds"] == 3600 + b["credited_seconds"]


def test_a_natural_five_minute_gap_counts_as_the_break(engine_student):
    c = engine_student
    for _ in range(25):                      # 50 minutes
        _tick(c)
    c.clock.t += 600                          # student stepped away 10 minutes
    for _ in range(10):                       # another 20 minutes: no break needed yet
        b = _tick(c)
        assert b["break_required"] is False


def test_no_credit_while_identity_challenge_pending(engine_student):
    c = engine_student
    validate_identity(c, "1.1")               # seed + answer one
    nxt = c.get("/api/compliance/identity/next?lesson_id=1.2&force=1").json()
    assert nxt and nxt["challenge_id"]
    b = _tick(c)
    assert b["credited_seconds"] == 0 and b["identity_pending"] is True
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    from backend.tests.conftest import IDENTITY_ANSWERS
    ans = {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}[nxt["prompt"]]
    c.post("/api/compliance/identity/check",
           json={"challenge_id": nxt["challenge_id"], "answer": ans, "response_ms": 3000})
    assert _tick(c)["credited_seconds"] > 0


def test_server_side_pause_on_hidden_tab_and_resume(engine_student):
    c = engine_student
    _tick(c)
    c.clock.step = 0
    c.clock.t += 20
    c.post("/api/compliance/timer/event", json={"event_type": "tab_visibility_change",
                                                "lesson_id": "1.1", "payload": {"hidden": True}})
    c.clock.t += 100
    b = _tick(c)                              # only the 20 s before the pause count
    assert b["paused"] is True and b["credited_seconds"] == 23
    c.clock.t += 60
    assert _tick(c)["credited_seconds"] == 0  # still paused: a client that keeps ticking gets nothing
    c.post("/api/compliance/timer/event", json={"event_type": "time_resume", "lesson_id": "1.1"})
    c.clock.t += 30
    b = _tick(c, seconds=30)
    assert b["paused"] is False and b["credited_seconds"] == 30


def test_stale_pause_does_not_block_a_new_session(engine_student):
    c = engine_student
    _tick(c)
    c.post("/api/compliance/timer/event", json={"event_type": "time_pause", "lesson_id": "1.1",
                                                "payload": {"reason": "idle"}})
    c.clock.t += 3600                         # came back an hour later; resume signal was lost
    b = _tick(c, seconds=30)
    assert b["paused"] is False and b["credited_seconds"] == 30


def test_tamper_signals_are_acted_on(engine_student):
    c = engine_student
    _tick(c)
    b = _tick(c, signals=["tab_multi_detected"])
    assert b["credited_seconds"] == 0 and b["flagged"] == ["tab_multi_detected"]
    r = c.post("/api/compliance/timer/event", json={"event_type": "devtools_open_suspected",
                                                    "lesson_id": "1.1", "payload": {"gap": 300}})
    assert r.status_code == 200
    with sys.modules["backend.main"].db() as db:
        flags = db.execute("SELECT COUNT(*) n FROM audit_events WHERE event_type = 'participation_flag'"
                           ).fetchone()["n"]
        count = db.execute("SELECT flag_count FROM instruction_session").fetchone()["flag_count"]
    assert flags == 2 and count == 2


def test_credit_time_helper_spans_days_and_breaks(engine_student, monkeypatch):
    """A 7-hour credit takes two Texas days and several breaks — like a real student."""
    from backend.compliance import config
    monkeypatch.setattr(config, "DAILY_MAX_INSTRUCTION_MINUTES", 120)
    total = credit_time(engine_student, "1.1", 3 * 3600)
    assert total == 3 * 3600
    with sys.modules["backend.main"].db() as db:
        days = db.execute("SELECT seconds FROM daily_instruction ORDER BY day").fetchall()
    assert len(days) == 2 and all(d["seconds"] <= 7200 for d in days)
