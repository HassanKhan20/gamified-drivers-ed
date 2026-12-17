"""Integration fixes 2026-12-16: identity set-up reachable + bilingual prompts,
server chapter order = curriculum order, required-video tracking."""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from backend.tests.conftest import IDENTITY_ANSWERS, complete_chapter, credit_time, pass_quiz

ROOT = Path(__file__).resolve().parents[2]


def _answer_for(prompt_en: str) -> str:
    from backend.compliance.identity import PROMPT_TEXT_BY_ID
    return {PROMPT_TEXT_BY_ID[k]: v for k, v in IDENTITY_ANSWERS.items()}[prompt_en]


def test_fresh_teen_sets_up_identity_and_passes_end_of_module_1(signed_up_client):
    c = signed_up_client
    st = c.get("/api/compliance/identity/status").json()
    assert st == {"seeded": False, "count": 0, "required": True}
    from backend.compliance.assessments import module_chapters
    chapters = module_chapters(1)
    for cid in chapters[:-1]:
        complete_chapter(c, cid)
    last = chapters[-1]
    credit_time(c, last, 30 * 60)
    pass_quiz(c, last)
    # Without set-up there is no question to ask: the UI is told to send the
    # student to identity-setup.html (and /next says the same).
    r = c.post("/api/progress/lesson", json={"lesson_id": last})
    assert r.status_code == 409 and r.json()["detail"]["error"] == "identity_setup_required"
    n = c.get(f"/api/compliance/identity/next?lesson_id={last}")
    assert n.status_code == 409 and n.json()["detail"]["error"] == "identity_setup_required"
    # Set-up, then the end-of-module check is served (no force) and answered.
    r = c.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": k, "answer": v} for k, v in IDENTITY_ANSWERS.items()]})
    assert r.status_code == 200, r.text
    assert c.get("/api/compliance/identity/status").json()["seeded"] is True
    ch = c.get(f"/api/compliance/identity/next?lesson_id={last}").json()
    assert ch is not None
    r = c.post("/api/compliance/identity/check", json={
        "challenge_id": ch["challenge_id"], "answer": _answer_for(ch["prompt_en"]), "response_ms": 3000})
    assert r.json()["correct"] is True
    r = c.post("/api/progress/lesson", json={"lesson_id": last})
    assert r.status_code == 200, r.text


def test_identity_prompts_bilingual_answers_language_independent(signed_up_client):
    c = signed_up_client
    prompts = c.get("/api/compliance/identity/prompts").json()["prompts"]
    assert all(p["prompt_es"] and p["prompt_es"] != p["prompt"] for p in prompts)
    c.post("/api/compliance/identity/seed", json={"answers": [
        {"prompt": k, "answer": v} for k, v in IDENTITY_ANSWERS.items()]})
    ch = c.get("/api/compliance/identity/next?lesson_id=1.1&force=1&lang=es").json()
    assert ch["prompt"] == ch["prompt_es"] and ch["prompt_es"].startswith("¿")
    # Re-served in English: same challenge; the stored answer matches either way.
    again = c.get("/api/compliance/identity/next?lesson_id=1.2&lang=en").json()
    assert again["challenge_id"] == ch["challenge_id"] and again["prompt"] == ch["prompt_en"]
    r = c.post("/api/compliance/identity/check", json={
        "challenge_id": ch["challenge_id"], "answer": "  " + _answer_for(ch["prompt_en"]).upper(),
        "response_ms": 3000})
    assert r.json()["correct"] is True


def _curriculum_js_order() -> list[str]:
    node = shutil.which("node")
    if not node:
        pytest.skip("node not installed")
    out = subprocess.run(
        [node, "-e", "global.window={};require(process.argv[1]);"
         "process.stdout.write(JSON.stringify(window.APEX_CURRICULUM.modules.flatMap(m=>m.chapters.map(c=>c.id))))",
         str(ROOT / "frontend" / "scripts" / "curriculum.js")],
        capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(out.stdout)


def test_server_chapter_order_equals_curriculum_js_order(client):
    from backend.compliance.timer import chapter_order, previous_chapter
    order = _curriculum_js_order()
    assert chapter_order() == order
    # The new chapters open before their module's checkpoint, as on the course map.
    for new, checkpoint in (("2.5", "2.4"), ("5.6", "5.5"), ("6.6", "6.5"), ("11.6", "11.5"), ("11.7", "11.5")):
        if new in order and checkpoint in order:
            assert order.index(new) < order.index(checkpoint), (new, checkpoint)
    assert previous_chapter(order[1]) == order[0]


# ---------- required videos ----------

VIDEO = {"id": "abcDEF12345", "duration_sec": 600, "title": "Test video"}


@pytest.fixture
def video_on_1_1(signed_up_client, monkeypatch):
    mm = sys.modules["backend.compliance.multimedia"]
    monkeypatch.setattr(mm, "required_media", lambda: {"1.1": [VIDEO]})
    return signed_up_client


def _media(c, path, **extra):
    return c.post(f"/api/compliance/media/{path}", json={"lesson_id": "1.1", "media_id": VIDEO["id"], **extra})


def test_required_video_must_be_watched_before_completion(video_on_1_1):
    c = video_on_1_1
    assert _media(c, "confirm").status_code == 409                        # never started
    st = _media(c, "start").json()
    assert st["started"] and not st["completed"] and st["remaining_seconds"] == 600
    r = _media(c, "confirm")
    assert r.status_code == 409 and r.json()["detail"]["error"] == "video_not_watched"
    credit_time(c, "1.1", 30 * 60)
    pass_quiz(c, "1.1")
    r = c.post("/api/progress/lesson", json={"lesson_id": "1.1"})
    assert r.status_code == 409 and r.json()["detail"] == {
        "error": "required_video_not_watched", "media": [VIDEO["id"]]}
    r = _media(c, "confirm")
    assert r.status_code == 200 and r.json()["completed"] and r.json()["method"] == "confirmed_elapsed"
    assert c.post("/api/progress/lesson", json={"lesson_id": "1.1"}).status_code == 200
    with sys.modules["backend.main"].db() as db:
        row = db.execute("SELECT * FROM media_views").fetchone()
        ev = [r["event_type"] for r in db.execute(
            "SELECT event_type FROM audit_events WHERE event_type LIKE 'required_media_%'")]
    assert row["retain_until"] and row["completed_at"]
    assert ev == ["required_media_started", "required_media_watched"]


def test_required_video_player_progress_is_wall_clock_capped(video_on_1_1):
    c = video_on_1_1
    _media(c, "start")
    # A forged jump to the end earns at most the real time since the last report.
    _media(c, "progress", position_sec=0, playing=True)
    st = _media(c, "progress", position_sec=600, playing=True).json()
    assert st["watched_seconds"] <= 60 and not st["player_watched"]
    pos = 600
    for _ in range(12):                    # FakeClock: 120 s per report
        pos += 60
        st = _media(c, "progress", position_sec=pos, playing=True).json()
    assert st["player_watched"] is True
    r = _media(c, "confirm")
    assert r.status_code == 200 and r.json()["method"] == "player"
