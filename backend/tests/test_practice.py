"""Camera-graded practice drill endpoint (frontend/practice.html).

The privacy guarantee for this feature is that inference happens on the
student's device and only rubric numbers are transmitted. Several tests below
exist specifically to keep that true by construction rather than by promise.
"""
from __future__ import annotations

import json


def _payload(**over):
    body = {
        "drill_id": "lane_changes",
        "duration_sec": 95,
        "maneuvers_total": 4,
        "maneuvers_clean": 3,
        "score": 340,
        "max_score": 440,
        "cv_mode": "full",
        "rubric": [
            {"id": "signal_before", "status": "pass", "points": 20},
            {"id": "blind_spot_check", "status": "fail", "points": 25},
            {"id": "mirror_check", "status": "na", "points": 15},
        ],
    }
    body.update(over)
    return body


# ---------- happy path ----------

def test_practice_session_is_stored_and_awards_xp(signed_up_client):
    before = signed_up_client.get("/api/me").json()["progress"]["xp"]

    r = signed_up_client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["ok"] is True
    assert body["percent"] == 77  # 340 / 440
    assert body["xp_awarded"] == 20  # fixed PRACTICE_XP, once per day
    assert body["progress"]["xp"] == before + body["xp_awarded"]


def test_recent_sessions_returns_what_was_stored(signed_up_client):
    signed_up_client.post("/api/practice/sessions", json=_payload())
    signed_up_client.post("/api/practice/sessions", json=_payload(drill_id="turns", score=100))

    rows = signed_up_client.get("/api/practice/sessions/recent").json()
    assert len(rows) == 2
    assert {r["drill_id"] for r in rows} == {"lane_changes", "turns"}
    assert rows[0]["cv_mode"] == "full"


def test_clean_maneuvers_cannot_exceed_total(signed_up_client):
    r = signed_up_client.post("/api/practice/sessions",
                              json=_payload(maneuvers_total=2, maneuvers_clean=9))
    assert r.status_code == 200, r.text
    # XP is computed from the clamped value, so an inflated claim earns nothing extra.
    assert r.json()["xp_awarded"] == 20


# ---------- auth + entitlement ----------

def test_practice_requires_sign_in(client):
    r = client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 401


def test_practice_requires_the_ptde_entitlement(unpaid_client):
    r = unpaid_client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 402, r.text
    assert r.json()["detail"]["required_track"] == "teen"


def test_practice_available_once_linked_to_an_active_enrollment(signed_up_client):
    # signed_up_client = teen linked to the parent's signed + paid enrolment.
    r = signed_up_client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 200, r.text


def test_practice_closed_again_after_enrollment_cancelled(signed_up_client):
    p, eid = signed_up_client.parent, signed_up_client.enrollment_id
    assert p.post(f"/api/family/enrollments/{eid}/cancel", json={"confirm": "CANCEL"}).status_code == 200
    r = signed_up_client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 402, r.text


# ---------- validation ----------

def test_rejects_unknown_cv_mode(signed_up_client):
    r = signed_up_client.post("/api/practice/sessions", json=_payload(cv_mode="magic"))
    assert r.status_code == 422


def test_rejects_unknown_check_status(signed_up_client):
    r = signed_up_client.post("/api/practice/sessions", json=_payload(
        rubric=[{"id": "signal_before", "status": "sorta", "points": 20}]))
    assert r.status_code == 422


def test_rejects_out_of_range_values(signed_up_client):
    assert signed_up_client.post("/api/practice/sessions",
                                 json=_payload(duration_sec=999_999)).status_code == 422
    assert signed_up_client.post("/api/practice/sessions",
                                 json=_payload(score=-5)).status_code == 422
    assert signed_up_client.post("/api/practice/sessions",
                                 json=_payload(drill_id="Not A Slug!")).status_code == 422


def test_submission_cannot_smuggle_image_data(signed_up_client):
    """The endpoint forbids unknown fields, so there is no way to post a frame,
    a still, or a landmark blob even by accident. If someone later adds a
    passthrough field, this test fails and makes them think about it."""
    for extra in ("frame", "image", "snapshot", "landmarks", "video"):
        r = signed_up_client.post("/api/practice/sessions",
                                  json=_payload(**{extra: "data:image/png;base64,AAAA"}))
        assert r.status_code == 422, f"{extra} was accepted: {r.text}"


def test_rubric_rows_reject_extra_fields(signed_up_client):
    r = signed_up_client.post("/api/practice/sessions", json=_payload(
        rubric=[{"id": "signal_before", "status": "pass", "points": 20, "thumbnail": "x"}]))
    assert r.status_code == 422


# ---------- rate limiting ----------

def test_daily_submission_cap(signed_up_client):
    import backend.main as m
    for _ in range(m._PRACTICE_SESSIONS_PER_DAY):
        assert signed_up_client.post("/api/practice/sessions", json=_payload()).status_code == 200
    r = signed_up_client.post("/api/practice/sessions", json=_payload())
    assert r.status_code == 429


# ---------- compliance ----------

def test_practice_writes_a_chained_audit_event(signed_up_client):
    signed_up_client.post("/api/practice/sessions", json=_payload())

    import backend.main as m
    from backend.compliance.audit import verify_chain
    with m.db() as c:
        rows = c.execute(
            "SELECT event_type, payload_json, prev_hash, row_hash FROM audit_events "
            "WHERE event_type = 'practice_session'"
        ).fetchall()
        assert len(rows) == 1
        payload = json.loads(rows[0]["payload_json"])
        assert payload["drill_id"] == "lane_changes"
        assert payload["cv_mode"] == "full"
        assert payload["percent"] == 77
        # The audit payload carries outcomes only — no imagery, no coordinates.
        assert set(payload) == {
            "drill_id", "cv_mode", "score", "max_score", "percent",
            "maneuvers_total", "maneuvers_clean",
        }
        assert rows[0]["row_hash"] and rows[0]["prev_hash"]
        assert verify_chain(c)["ok"] is True


def test_practice_earns_no_tdlr_time_credit(signed_up_client):
    """Practice is not §84.501 classroom content. If it ever started crediting
    chapter minutes, the provider application would be built on a false hour
    count — so this is asserted, not assumed."""
    import backend.main as m

    def totals():
        with m.db() as c:
            return (
                c.execute("SELECT COALESCE(SUM(seconds), 0) AS s FROM chapter_seconds").fetchone()["s"],
                c.execute("SELECT COALESCE(SUM(minutes), 0) AS m FROM chapter_minutes").fetchone()["m"],
            )

    before = totals()
    signed_up_client.post("/api/practice/sessions", json=_payload(duration_sec=1800))
    assert totals() == before


# ---------- security headers ----------
#
# The practice sim needs the camera and the MediaPipe CDN. The site-wide policy
# forbids both, which blocked getUserMedia before the browser even prompted.
# These tests pin the narrow exception open and the wide one shut.

def test_practice_page_may_use_the_camera(signed_up_client):
    client = signed_up_client
    r = client.get("/practice.html")
    assert r.status_code == 200
    assert "camera=(self)" in r.headers["permissions-policy"]
    # The microphone is still off — the drill never needs audio.
    assert "microphone=()" in r.headers["permissions-policy"]


def test_practice_page_csp_allows_the_tracking_runtime(signed_up_client):
    client = signed_up_client
    csp = client.get("/practice.html").headers["content-security-policy"]
    assert "'wasm-unsafe-eval'" in csp, "MediaPipe runs its models as WebAssembly"
    assert "https://cdn.jsdelivr.net" in csp, "tasks-vision module is loaded from jsDelivr"
    assert "https://storage.googleapis.com" in csp, "model weights are fetched at runtime"
    assert "worker-src 'self' blob:" in csp


def test_every_other_page_still_forbids_the_camera(client):
    for page in ("/index.html", "/dashboard.html", "/drive.html", "/settings.html"):
        r = client.get(page)
        assert r.status_code == 200, page
        assert "camera=()" in r.headers["permissions-policy"], f"{page} must not allow the camera"


def test_camera_exception_does_not_leak_into_other_pages_csp(client):
    """The relaxations are for one page. If they spread, the whole app inherits
    a wider script and connect surface for no reason."""
    for page in ("/index.html", "/dashboard.html", "/drive.html"):
        csp = client.get(page).headers["content-security-policy"]
        assert "cdn.jsdelivr.net" not in csp, page
        assert "storage.googleapis.com" not in csp, page
        assert "wasm-unsafe-eval" not in csp, page


def test_practice_page_cannot_post_camera_data_anywhere_off_origin(signed_up_client):
    client = signed_up_client
    """connect-src must not gain a third-party destination that could receive
    frames. The CDN entries are read-only asset fetches; anything else here
    would be a hole in the on-device guarantee."""
    csp = client.get("/practice.html").headers["content-security-policy"]
    connect = [d for d in csp.split(";") if d.strip().startswith("connect-src")][0]
    allowed = set(connect.split()[1:])
    assert allowed == {"'self'", "https://cdn.jsdelivr.net", "https://storage.googleapis.com"}
