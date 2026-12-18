"""Server contracts the frontend now relies on instead of client-side numbers.

The QA pass removed every client-invented counter: lesson.html's time pill,
the games' "+XP" screens, the hazard drill's local counter and the roadmap's
hazard node. Each now reads a server answer; these tests pin those answers.
"""


def test_timer_status_and_tick_expose_server_totals(signed_up_client):
    # lesson.html paints its time pill from status.accumulated_seconds, then
    # from each accepted tick's total_seconds (apex:timer-credited).
    st = signed_up_client.get("/api/compliance/timer/status?lesson_id=1.1")
    assert st.status_code == 200, st.text
    assert st.json()["accumulated_seconds"] == 0
    r = signed_up_client.post("/api/compliance/timer/tick",
                              json={"lesson_id": "1.1", "seconds": 60, "signals": []})
    assert r.status_code == 200, r.text
    total = r.json()["total_seconds"]
    assert total > 0
    st2 = signed_up_client.get("/api/compliance/timer/status?lesson_id=1.1").json()
    assert st2["accumulated_seconds"] == total


def test_hazard_drill_is_saved_and_xp_comes_from_server(signed_up_client):
    # hazard.html submits score*60 (5 hazards -> 300, the server ceiling) and
    # shows xp_awarded; roadmap.html reads plays from /api/games/hazard/best.
    body = {"game_id": "hazard", "score": 5 * 60, "accuracy": 1.0}
    first = signed_up_client.post("/api/games/score", json=body)
    assert first.status_code == 200, first.text
    assert first.json()["xp_awarded"] == 20
    second = signed_up_client.post("/api/games/score", json={**body, "score": 99999}).json()
    assert second["xp_awarded"] == 0  # once a day: the page must not promise more
    best = signed_up_client.get("/api/games/hazard/best").json()
    assert best == {"best": 300, "plays": 2}  # forged 99999 clamped to the ceiling


def test_drive_response_carries_server_xp(signed_up_client):
    r = signed_up_client.post("/api/drives", json={
        "scenario": "city", "car_id": "sedan-base", "duration_sec": 60,
        "checkpoints_hit": 1, "checkpoints_total": 3, "score": 100,
    })
    assert r.status_code == 200, r.text
    assert isinstance(r.json()["xp_awarded"], int)


def test_google_button_is_hidden_without_credentials(client, monkeypatch):
    # auth-ui.js renders the Google button only when providers says so; a
    # direct hit on /start falls back to a login page with a bilingual error.
    monkeypatch.delenv("GOOGLE_CLIENT_ID", raising=False)
    monkeypatch.delenv("GOOGLE_CLIENT_SECRET", raising=False)
    assert client.get("/api/auth/providers").json() == {"google": False}
    r = client.get("/api/auth/google/start?next=//evil.example", follow_redirects=False)
    assert r.status_code == 303
    assert r.headers["location"] == "/login.html?error=google_unavailable"


def test_safe_next_rejects_whitespace_smuggled_hosts(client):
    # Browsers strip tab/newline from URLs: '/\t/evil' would become '//evil'.
    from backend.auth_google import safe_next
    for bad in ["//evil.example", "/\\evil.example", "/\t/evil.example", "/\n/evil.example",
                "https://evil.example", "javascript:alert(1)"]:
        assert safe_next(bad) is None, bad
    assert safe_next("/dashboard.html?x=1") == "/dashboard.html?x=1"
