"""Pytest fixtures for APEX backend tests.

Each test runs against a fresh SQLite DB at a tmp_path so tests are isolated.
Uses FastAPI's TestClient for HTTP-level testing.
"""
from __future__ import annotations

import importlib
import sys

import pytest


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Fresh TestClient with an isolated SQLite file per test."""
    db_path = tmp_path / "test_apex.db"
    monkeypatch.setenv("APEX_DB_PATH", str(db_path))

    # Drop any cached imports of backend.main / backend.compliance.* so a fresh
    # import picks up the new APEX_DB_PATH and re-runs init_db() against tmp_path.
    for mod_name in list(sys.modules):
        if (mod_name == "backend.main"
                or mod_name == "backend.billing"
                or mod_name.startswith("backend.compliance")):
            del sys.modules[mod_name]

    from fastapi.testclient import TestClient
    import importlib
    main_module = importlib.import_module("backend.main")
    # Deterministic server clock for the anti-forgery timer. Each read of the
    # clock advances it by `clock.step` seconds (default 120 = a realistic gap
    # between ticks); tests that prove forgery is blocked set step = 0.
    timer_mod = importlib.import_module("backend.compliance.timer")
    clock = FakeClock()
    monkeypatch.setattr(timer_mod, "_now", clock)
    tc = TestClient(main_module.app)
    tc.clock = clock
    return tc


class FakeClock:
    def __init__(self, start: float = 1_800_000_000.0, step: float = 120.0):
        self.t = start
        self.step = step

    def __call__(self) -> float:
        self.t += self.step
        return self.t


def credit_time(client, lesson_id: str, seconds: int) -> int:
    """Tick realistic 120-second batches until `seconds` are credited. Returns total."""
    total = 0
    for _ in range(seconds // 30 + 5):
        if total >= seconds:
            break
        r = client.post("/api/compliance/timer/tick", json={
            "lesson_id": lesson_id, "seconds": min(120, seconds - total), "signals": [],
        })
        assert r.status_code == 200, r.text
        total = r.json()["total_seconds"]
    return total


@pytest.fixture
def signed_up_client(client):
    """A signed-in teen user who has ALSO completed checkout for the PTDE plan,
    i.e. a normal paying user with the teen + parent tracks entitled. Content
    endpoints are track-gated, so most tests need this entitlement."""
    r = client.post("/api/signup", json={
        "email": "teen@example.com",
        "password": "correcthorse1",
        "name": "Test Teen",
        "role": "teen",
        "language": "en",
        "date_of_birth": "2008-01-01",  # >14 yrs old, clears COPPA + TX teen-ed gates
    })
    assert r.status_code == 200, r.text
    c = client.post("/api/checkout", json={"sku": "ptde"})
    assert c.status_code == 200, c.text
    return client


@pytest.fixture
def unpaid_client(client):
    """A signed-in user with NO entitlement — used to verify content gating (402)."""
    r = client.post("/api/signup", json={
        "email": "unpaid@example.com",
        "password": "correcthorse1",
        "name": "Unpaid",
        "role": "teen",
        "language": "en",
        "date_of_birth": "2008-01-01",
    })
    assert r.status_code == 200, r.text
    return client


def pass_quiz(client, chapter_id: str) -> dict:
    """Answer every graded question for a chapter correctly via the server."""
    from backend.compliance.quiz import answer_keys
    last = None
    for key, spec in answer_keys()[chapter_id].items():
        r = client.post("/api/quiz/answer", json={"key": key, "choice": spec["correct"]})
        assert r.status_code == 200, r.text
        last = r.json()
    return last["chapter"]


def complete_chapter(client, chapter_id: str) -> None:
    credit_time(client, chapter_id, 3600 * 2)
    pass_quiz(client, chapter_id)
    r = client.post("/api/progress/lesson", json={"lesson_id": chapter_id})
    assert r.status_code == 200, r.text
