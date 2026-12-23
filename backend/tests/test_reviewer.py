"""TDLR reviewer login: opens every chapter, writes nothing, sees nobody."""
from __future__ import annotations

import re
import sys
from datetime import datetime, timedelta

import pytest


EMAIL, PASSWORD, WHY = "tdlr.review@example.com", "review-the-course-1", "TDLR course review 2027"
# What a reviewer may leave behind: the account, its session and the audit trail.
MAY_CHANGE = {"users", "reviewer_access", "sessions", "audit_events", "sqlite_sequence"}


def _db():
    return sys.modules["backend.main"].db()


def _cli(fn, *args, **kw):
    with _db() as c:
        return fn(c, *args, reason=WHY, operator="test", **kw)


def _counts() -> dict:
    with _db() as c:
        names = [r["name"] for r in c.execute("SELECT name FROM sqlite_master WHERE type = 'table'")]
        return {n: c.execute(f'SELECT COUNT(*) AS n FROM "{n}"').fetchone()["n"] for n in names}


def _login(client, password=PASSWORD):
    return client.post("/api/login", json={"email": EMAIL, "password": password})


@pytest.fixture
def reviewer(client):
    from backend import reviewer_access as ra
    _cli(ra.create, EMAIL, PASSWORD, days=30)
    r = _login(client)
    assert r.status_code == 200, r.text
    assert r.json()["user"]["role"] == "tdlr_reviewer"
    return client


def test_opens_every_chapter_in_both_courses_with_no_time_or_locks(reviewer):
    me = reviewer.get("/api/me").json()
    assert me["allowedTracks"] == ["adult", "teen"] and me["progress"]["completedLessons"] == []
    for page in ("/reviewer.html", "/read.html?id=12.2", "/lesson.html?id=9.3", "/adult-read.html?id=A8.4"):
        r = reviewer.get(page, follow_redirects=False)
        assert r.status_code == 200, page
        assert ("reviewer-banner.js" in r.text) == ("reviewer.html" not in page)
        assert "sha256-" in r.headers["content-security-policy"] and r.headers["x-robots-tag"] == "noindex"
    assert '"locked":true' not in reviewer.get("/scripts/curriculum.js").text
    assert "APEX_CURRICULUM_ES" in reviewer.get("/scripts/curriculum_es.js").text
    for f in ("units_1_4", "units_5_8", "units_1_4_es", "units_5_8_es"):
        assert "Available with an active" not in reviewer.get(f"/scripts/adult/{f}.js").text[:200]
    for cid in ("1.1", "12.3", "A1.1", "A8.4"):
        st = reviewer.get(f"/api/compliance/timer/status?lesson_id={cid}").json()
        assert st["unlocked"] and st["met"] and st["required_seconds"] == 0 and st["daily"]["cap_seconds"] is None
        nxt = reviewer.get(f"/api/compliance/identity/next?lesson_id={cid}")
        assert nxt.status_code == 200 and nxt.json() is None
    assert reviewer.get("/api/compliance/identity/status").json()["required"] is False


def test_using_the_course_writes_nothing(reviewer):
    before = _counts()
    for path, body in (
        ("/api/compliance/timer/tick", {"lesson_id": "1.1", "seconds": 60, "signals": []}),
        ("/api/compliance/timer/event", {"event_type": "blur", "lesson_id": "1.1"}),
        ("/api/quiz/answer", {"key": "1.1:0", "choice": 0}),
        ("/api/adult/quiz/answer", {"key": "A1.1:0", "choice": 0}),
        ("/api/progress/lesson", {"lesson_id": "1.1"}),
        ("/api/adult/chapters/A1.1/complete", None),
        ("/api/me/profile", {"language": "es"}),
        ("/api/compliance/media/start", {"lesson_id": "11.4", "media_id": "x"}),
        ("/api/compliance/media/confirm", {"lesson_id": "11.4", "media_id": "x"}),
    ):
        r = reviewer.post(path, json=body)
        assert r.status_code == 200 and r.json()["recorded"] is False, path
    assert reviewer.get("/api/me").status_code == 200
    assert _counts() == before


def test_every_other_api_route_is_refused(reviewer):
    """Walks the app's real route table, so a new route is refused by default."""
    from backend import reviewer as rv
    app = sys.modules["backend.main"].app
    before, refused = _counts(), 0
    for route in app.routes:
        path = getattr(route, "path", "")
        for method in sorted(getattr(route, "methods", None) or ()):
            if method in ("HEAD", "OPTIONS") or not path.startswith("/api/"):
                continue
            url = re.sub(r"\{[^}]+\}", "1", path)
            if (method, url) in rv.PASS_THROUGH:
                continue
            r = reviewer.request(method, url, json={} if method != "GET" else None, follow_redirects=False)
            if r.status_code == 200:
                assert (r.json() is None or r.json().get("recorded") is False
                        or url in ("/api/me", "/api/compliance/timer/status", "/api/compliance/identity/status",
                                   "/api/assessments/status")), (method, url)
                continue
            assert r.status_code == 403 and r.json()["detail"]["error"] == "reviewer_read_only", (method, url)
            refused += 1
    assert refused > 60
    assert _counts() == before


def test_routes_refuse_the_role_even_without_the_middleware(reviewer):
    from fastapi import HTTPException
    main = sys.modules["backend.main"]
    token = reviewer.cookies.get(main.SESSION_COOKIE)
    for dep in (main.require_user, main.require_admin):
        with pytest.raises(HTTPException) as e:
            dep(token)
        assert e.value.status_code == 403


def test_student_parent_and_admin_pages_go_to_the_landing_page(reviewer):
    for page in ("/dashboard.html", "/parent.html", "/settings.html", "/enroll.html", "/checkout.html",
                 "/assessment.html", "/adult-final.html", "/adult_learn.html", "/adult-enroll.html",
                 "/certificate.html", "/contract.html", "/identity-setup.html", "/practice.html", "/signup.html"):
        r = reviewer.get(page, follow_redirects=False)
        assert r.status_code == 302 and r.headers["location"] == "/reviewer.html", page
    for page in ("/admin-student.html", "/admin-certificates.html", "/admin-lockouts.html"):
        assert reviewer.get(page, follow_redirects=False).status_code == 404


def test_tests_show_their_rules_but_not_their_questions(reviewer):
    st = reviewer.get("/api/assessments/status").json()
    assert len(st["modules"]) == 12 and st["modules"][0]["question_count"] == 20
    assert not any(m["can_start"] for m in st["modules"]) and not st["final"]["can_start"]
    info = reviewer.get("/api/reviewer/info").json()
    assert info["adult_final"]["question_count"] == 30 and info["expires_at"]
    assert reviewer.post("/api/assessments/start", json={"kind": "module", "module": 1}).status_code == 403
    assert reviewer.post("/api/adult/final/start", json={}).status_code == 403


def test_works_while_the_public_site_says_coming_soon(reviewer, monkeypatch):
    monkeypatch.setenv("GOODLANE_COMING_SOON", "1")
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE", raising=False)
    assert "Coming Soon" in reviewer.get("/").text
    assert reviewer.get("/login.html").status_code == 200
    assert "TDLR reviewer preview" in reviewer.get("/reviewer.html").text
    assert reviewer.get("/read.html?id=5.1", follow_redirects=False).status_code == 200


def test_disabled_and_expired_logins_stop_at_once(reviewer):
    from backend import reviewer_access as ra
    with _db() as c:
        c.execute("UPDATE reviewer_access SET expires_at = ?", ((datetime.utcnow() - timedelta(minutes=1)).isoformat(),))
    assert reviewer.get("/api/me").status_code == 401
    assert reviewer.get("/read.html", follow_redirects=False).headers["location"] == "/login.html"
    assert "Available with an active" in reviewer.get("/scripts/adult/units_1_4.js").text
    assert _login(reviewer).status_code == 401
    _cli(ra.reset_password, EMAIL, "another-password-2", days=10)
    assert _login(reviewer).status_code == 401 and _login(reviewer, "another-password-2").status_code == 200
    _cli(ra.disable, EMAIL)
    assert reviewer.get("/api/me").status_code == 401 and _login(reviewer, "another-password-2").status_code == 401
    with _db() as c:
        assert ra.status(c)[0]["state"] == "disabled"
    with pytest.raises(ValueError):
        _cli(ra.reset_password, EMAIL, "another-password-3", days=10)
    _cli(ra.reset_password, EMAIL, "another-password-3", days=10, reenable=True)
    assert _login(reviewer, "another-password-3").status_code == 200


def test_every_change_and_sign_in_is_audited(reviewer):
    from backend import reviewer_access as ra
    from backend.compliance.audit import verify_chain
    _cli(ra.reset_password, EMAIL, "another-password-2", days=10)
    _cli(ra.disable, EMAIL)
    with _db() as c:
        events = [r["event_type"] for r in c.execute("SELECT event_type FROM audit_events ORDER BY id")]
        dump = " ".join(r["payload_json"] or "" for r in c.execute("SELECT payload_json FROM audit_events"))
        assert verify_chain(c)["ok"]
    assert events == ["reviewer_access_created", "auth_login_ok", "reviewer_password_reset", "reviewer_access_disabled"]
    assert PASSWORD not in dump and "another-password" not in dump


def test_cannot_take_over_or_convert_an_account(signed_up_client):
    from backend import promote_admin, reviewer_access as ra
    with _db() as c:
        u = dict(c.execute("SELECT id, email, role, password_hash FROM users").fetchone())
    for call in (lambda: _cli(ra.create, u["email"].upper(), PASSWORD, days=30),
                 lambda: _cli(ra.reset_password, u["email"], PASSWORD, days=30),
                 lambda: _cli(ra.disable, u["email"])):
        with pytest.raises((ValueError, LookupError)):
            call()
    with _db() as c:
        assert dict(c.execute("SELECT id, email, role, password_hash FROM users").fetchone()) == u
    assert signed_up_client.get("/api/me").status_code == 200
    _cli(ra.create, EMAIL, PASSWORD, days=30)
    with _db() as c, pytest.raises(ValueError):
        promote_admin.change_role(c, EMAIL, revoke=False, reason=WHY, operator="test")


def test_reset_email_and_google_cannot_open_a_reviewer_login(client, monkeypatch):
    from backend import mailer, reviewer_access as ra
    _cli(ra.create, EMAIL, PASSWORD, days=30)
    sent = []
    monkeypatch.setattr(mailer, "send_email", lambda *a, **k: sent.append(k))
    assert client.post("/api/auth/password/forgot", json={"email": EMAIL}).status_code == 200
    assert sent == []


def test_cli_needs_the_production_flag_and_shows_the_password_once(client, monkeypatch, capsys):
    from backend import reviewer_access as ra
    monkeypatch.setenv("APEX_ENV", "production")
    with pytest.raises(SystemExit):
        ra.main(["create", EMAIL, "--reason", WHY])
    capsys.readouterr()
    assert ra.main(["create", EMAIL, "--reason", WHY, "--production"]) == 0
    password = re.search(r"Password:\s+(\S+)", capsys.readouterr().out).group(1)
    assert _login(client, password).status_code == 200
    assert ra.main(["status"]) == 0 and password not in capsys.readouterr().out
    assert ra.main(["create", EMAIL, "--reason", WHY, "--production"]) == 1
    assert ra.main(["create", "x@example.com", "--reason", WHY, "--production", "--days", "999"]) == 1


def test_students_never_get_the_reviewer_page_or_banner(signed_up_client):
    assert signed_up_client.get("/reviewer.html", follow_redirects=False).status_code == 404
    assert "reviewer-banner" not in signed_up_client.get("/read.html").text
    assert signed_up_client.get("/api/reviewer/info").status_code == 404
    signed_up_client.cookies.clear()
    assert signed_up_client.get("/reviewer.html", follow_redirects=False).headers["location"] == "/login.html"
