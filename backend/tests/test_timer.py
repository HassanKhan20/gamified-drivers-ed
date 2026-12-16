def test_timer_tick_accumulates_chapter_seconds(signed_up_client):
    for _ in range(3):
        r = signed_up_client.post("/api/compliance/timer/tick", json={
            "lesson_id": "1.1",
            "seconds": 30,
            "signals": [],
        })
        assert r.status_code == 200, r.text
    # Last response shows total 90s
    assert r.json()["total_seconds"] == 90


def test_timer_tick_rejects_oversize_delta(signed_up_client):
    r = signed_up_client.post("/api/compliance/timer/tick", json={
        "lesson_id": "1.1", "seconds": 600, "signals": [],
    })
    assert r.status_code == 422  # schema ceiling = PER_TICK_CAP_SECONDS


def test_back_to_back_ticks_cannot_exceed_wall_clock(signed_up_client):
    """The forgery that used to work: fire 120s ticks with no real time passing."""
    signed_up_client.clock.step = 0
    for _ in range(20):
        r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 120})
        assert r.status_code == 200
    # First tick of a session may credit one post interval; the rest get only slack.
    assert r.json()["total_seconds"] <= 33 + 19 * 3


def test_credit_bounded_by_elapsed_time(signed_up_client):
    signed_up_client.clock.step = 0
    signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 10})
    signed_up_client.clock.t += 30
    r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 120})
    assert r.json()["credited_seconds"] == 33  # 30 elapsed + 3 slack


def test_unknown_chapter_tick_rejected(signed_up_client):
    r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "not-a-chapter", "seconds": 30})
    assert r.status_code == 422


def test_unpaid_user_cannot_bank_time(unpaid_client):
    r = unpaid_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 30})
    assert r.status_code == 402


def test_timer_event_logs_allowed_type(signed_up_client):
    r = signed_up_client.post("/api/compliance/timer/event", json={
        "event_type": "tab_visibility_change",
        "lesson_id": "1.1",
        "payload": {"hidden": True},
    })
    assert r.status_code == 200


def test_timer_event_rejects_unknown_type(signed_up_client):
    r = signed_up_client.post("/api/compliance/timer/event", json={
        "event_type": "not_an_allowed_event",
        "lesson_id": "1.1",
        "payload": {},
    })
    assert r.status_code == 422


def test_timer_status_for_known_chapter(signed_up_client):
    # Chapter 1.1 floor is 30 min = 1800 seconds
    r = signed_up_client.get("/api/compliance/timer/status?lesson_id=1.1")
    assert r.status_code == 200
    body = r.json()
    assert body["required_seconds"] == 1800
    assert body["accumulated_seconds"] == 0
    assert body["remaining_seconds"] == 1800
    assert body["met"] is False

    # Tick ~10 min. Status should reflect exactly what was credited.
    from backend.tests.conftest import credit_time
    have = credit_time(signed_up_client, "1.1", 600)
    r2 = signed_up_client.get("/api/compliance/timer/status?lesson_id=1.1")
    body2 = r2.json()
    assert body2["accumulated_seconds"] == have
    assert body2["remaining_seconds"] == 1200
    assert body2["met"] is False


def test_timer_status_for_unknown_chapter_reports_met(signed_up_client):
    r = signed_up_client.get("/api/compliance/timer/status?lesson_id=not.a.chapter")
    assert r.status_code == 200
    body = r.json()
    assert body["required_seconds"] == 0
    assert body["met"] is True


def test_tick_returns_503_not_500_when_db_is_busy(signed_up_client, monkeypatch):
    """Under heavy write contention SQLite can still report 'database is locked'
    after the busy timeout. That is transient: answer 503 + Retry-After so the
    client (which re-credits on any 5xx) retries, instead of a 500 crash."""
    import os
    import sqlite3
    import sys
    main = sys.modules["backend.main"]
    monkeypatch.setattr(main, "DB_BUSY_TIMEOUT_SEC", 0.05)
    holder = sqlite3.connect(os.environ["APEX_DB_PATH"], isolation_level=None)
    holder.execute("BEGIN IMMEDIATE")  # another writer holds the lock
    try:
        r = signed_up_client.post("/api/compliance/timer/tick", json={"lesson_id": "1.1", "seconds": 30})
    finally:
        holder.execute("ROLLBACK")
        holder.close()
    assert r.status_code == 503, r.text
    assert r.headers.get("retry-after")
