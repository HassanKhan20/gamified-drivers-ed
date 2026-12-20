"""Before the TDLR licence: 'Driving School Coming Soon' (16 TAC §84.80(d)-(e))."""
from __future__ import annotations

import re
from pathlib import Path

import pytest

from backend import prelaunch

FRONTEND = Path(__file__).resolve().parents[2] / "frontend"


@pytest.fixture
def soon(client, monkeypatch):
    monkeypatch.setenv("GOODLANE_COMING_SOON", "1")
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE", raising=False)
    monkeypatch.setenv("GOODLANE_PHONE", "(512) 555-0100")
    return client


def test_home_is_the_required_notice_without_the_provider_name(soon):
    for path in ("/", "/index.html", "/coming-soon.html"):
        r = soon.get(path, follow_redirects=False)
        assert r.status_code == 200, path
        visible = re.sub(r"(?s)<!--.*?-->|<[^>]+>", " ", r.text)
        assert "Driving School Coming Soon" in visible
        assert "(512) 555-0100" in visible and 'href="tel:5125550100"' in r.text
        assert "support@goodlanedriving.com" in visible
        without_email = visible.replace("support@goodlanedriving.com", "").lower()
        assert "goodlane" not in without_email and "munawar" not in without_email
        assert "{{" not in r.text and "$29" not in r.text
        assert "Content-Security-Policy" in r.headers


def test_missing_phone_leaves_no_placeholder(soon, monkeypatch):
    monkeypatch.delenv("GOODLANE_PHONE")
    t = soon.get("/").text
    assert "tel:" not in t and "{{" not in t and "mailto:" in t


def test_marketing_and_signup_redirect_home(soon):
    for path in prelaunch.CLOSED_PAGES:
        r = soon.get(path, follow_redirects=False)
        assert r.status_code == 302 and r.headers["location"] == "/", path


def test_legal_and_sign_in_pages_stay_reachable_but_unindexed(soon):
    for path in prelaunch.OPEN_PAGES:
        r = soon.get(path, follow_redirects=False)
        assert r.status_code == 200 and r.headers["X-Robots-Tag"] == "noindex", path


def test_every_public_page_is_classified(soon):
    """A new public page must be put in OPEN_PAGES or CLOSED_PAGES."""
    for f in FRONTEND.glob("*.html"):
        path = "/" + f.name
        if path in prelaunch.HOME | prelaunch.OPEN_PAGES | prelaunch.CLOSED_PAGES:
            continue
        r = soon.get(path, follow_redirects=False)
        assert r.status_code in (302, 404), f"{path} is public before the licence"


def test_preview_key_opens_the_full_site(soon, monkeypatch):
    monkeypatch.setenv("GOODLANE_PREVIEW_KEY", "a-long-enough-preview-key")
    assert "Coming Soon" in soon.get("/?preview=wrong-key-wrong-key").text
    r = soon.get("/?preview=a-long-enough-preview-key", follow_redirects=False)
    assert r.status_code == 302 and "a-long-enough" not in r.headers["set-cookie"]
    assert "Goodlane" in soon.get("/").text
    assert soon.get("/signup.html", follow_redirects=False).status_code == 200


def test_short_preview_key_is_ignored(soon, monkeypatch):
    monkeypatch.setenv("GOODLANE_PREVIEW_KEY", "short")
    assert "Driving School Coming Soon" in soon.get("/?preview=short").text


def test_licence_number_opens_the_site(soon, monkeypatch):
    monkeypatch.setenv("GOODLANE_TDLR_LICENSE", "C1234")
    assert "Goodlane" in soon.get("/").text
    assert "X-Robots-Tag" not in soon.get("/").headers
    assert soon.get("/signup.html", follow_redirects=False).status_code == 200
    assert soon.get("/coming-soon.html", follow_redirects=False).headers["location"] == "/"


def test_production_without_licence_is_active(monkeypatch):
    monkeypatch.delenv("GOODLANE_TDLR_LICENSE", raising=False)
    monkeypatch.delenv("GOODLANE_COMING_SOON", raising=False)
    assert prelaunch.active(True) is True and prelaunch.active(False) is False


def test_contract_states_daily_limit_and_parent_steps(client):
    """What the parent-taught application makes the provider certify."""
    import inspect
    from backend import family
    for fn in (family._contract_en, family._contract_es):
        src = inspect.getsource(fn)
        assert ("limited to two (2) hours per day" in src) or ("se limita a dos (2) horas por día" in src)
        assert 'x["day_h"]' in src and "PT_INSTRUCTOR_URL" in src and "Program" in src


def test_owner_name_is_for_certificates_not_the_public_api(client, monkeypatch):
    from backend import provider_info
    monkeypatch.delenv("GOODLANE_OWNER_NAME", raising=False)
    monkeypatch.setenv("GOODLANE_PROVIDER_REP_NAME", "Rep Example")
    assert provider_info.owner_or_designee() == "Rep Example"
    monkeypatch.setenv("GOODLANE_OWNER_NAME", "Owner Example")
    assert provider_info.owner_or_designee() == "Owner Example"
    body = client.get("/api/provider").text
    assert "Owner Example" not in body and "Rep Example" not in body


def test_lessons_state_the_enforced_daily_limit():
    for name, old, new in (
        ("curriculum.js", r"(six|6) hours (a|per) day", "up to two hours of class"),
        ("curriculum_es.js", r"(seis|6) horas (al|por) d", "hasta dos horas de clase"),
    ):
        text = (FRONTEND / "scripts" / name).read_text(encoding="utf-8")
        assert not re.search(old, text), name
        assert new in text, name
