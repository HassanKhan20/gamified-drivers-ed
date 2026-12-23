"""Content-Security-Policy: no 'unsafe-inline' in script-src.

Inline <script> blocks are allowed by sha256 only, so:
  * every inline script of every page must have its hash in that page's CSP,
  * no page may use inline event-handler attributes (onclick= ...) or
    javascript: URLs, which hashes do not cover.
The extraction here is a plain regex, independent of backend/csp_hashes.py.
"""
from __future__ import annotations

import base64
import hashlib
import re
from pathlib import Path

import pytest

from backend.tests.adult_helpers import make_admin


@pytest.fixture
def admin(client):
    # Signed-in / admin-only pages redirect (no page CSP) without a session.
    return make_admin(client)

FRONTEND = Path(__file__).resolve().parents[2] / "frontend"
# coming-soon.html is only served before the licence (test_prelaunch.py checks it).
PAGES = sorted(p for p in FRONTEND.glob("*.html") if p.name != "coming-soon.html")
_SCRIPT_RX = re.compile(r"<script\b([^>]*)>(.*?)</script\s*>", re.I | re.S)
_SRC_RX = re.compile(r"(?:^|\s)src\s*=", re.I)
# An on*= attribute in markup or in an HTML string built by an inline script.
_HANDLER_RX = re.compile(r"""[\s"'/]on[a-z]+\s*=\s*\\?["'`$]""", re.I)


def _expected_hashes(page: Path) -> list[str]:
    html = page.read_text(encoding="utf-8-sig").replace("\r\n", "\n").replace("\r", "\n")
    out = []
    for m in _SCRIPT_RX.finditer(html):
        if _SRC_RX.search(m.group(1)):
            continue
        d = hashlib.sha256(m.group(2).encode("utf-8")).digest()
        out.append("'sha256-" + base64.b64encode(d).decode() + "'")
    return out


def _script_src(csp: str) -> str:
    for part in csp.split(";"):
        part = part.strip()
        if part.startswith("script-src"):
            return part
    raise AssertionError("no script-src in CSP: " + csp)


def _url(page: Path) -> str:
    return "/" + page.name


def test_pages_found():
    assert len(PAGES) > 20


@pytest.mark.parametrize("path", ["/", "/index.html", "/practice.html", "/login.html",
                                  "/scripts/app.js", "/api/health"])
def test_script_src_has_no_unsafe_inline(admin, path):
    r = admin.get(path, follow_redirects=False)
    src = _script_src(r.headers["content-security-policy"])
    assert "'unsafe-inline'" not in src
    assert "'unsafe-eval'" not in src.replace("'wasm-unsafe-eval'", "")


def test_style_src_and_practice_extras_kept(admin, client):
    csp = admin.get("/practice.html", follow_redirects=False).headers["content-security-policy"]
    assert "'wasm-unsafe-eval'" in _script_src(csp)
    assert "https://cdn.jsdelivr.net" in _script_src(csp)
    csp = client.get("/index.html").headers["content-security-policy"]
    assert "https://unpkg.com" in _script_src(csp) and "https://www.youtube.com" in _script_src(csp)
    assert "style-src  'self' 'unsafe-inline'" in csp


def test_every_inline_script_hash_is_in_its_page_csp(admin):
    missing = []
    total = 0
    for page in PAGES:
        r = admin.get(_url(page), follow_redirects=False)
        # reviewer.html opens only for the TDLR reviewer login; its CSP is sent anyway.
        assert r.status_code == (404 if page.name == "reviewer.html" else 200), (page.name, r.status_code)
        src = _script_src(r.headers["content-security-policy"])
        for h in _expected_hashes(page):
            total += 1
            if h not in src:
                missing.append(f"{page.name} {h}")
    assert total > 50
    assert not missing, missing


def test_root_gets_index_hashes(client):
    src = _script_src(client.get("/").headers["content-security-policy"])
    for h in _expected_hashes(FRONTEND / "index.html"):
        assert h in src


def test_hashes_are_per_page(client):
    # dashboard's hashes don't leak into a page that lacks those scripts.
    dash = set(_expected_hashes(FRONTEND / "dashboard.html"))
    src = _script_src(client.get("/terms.html").headers["content-security-policy"])
    terms = set(_expected_hashes(FRONTEND / "terms.html"))
    assert not ((dash - terms) & set(src.split()))


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.name)
def test_no_inline_event_handlers_or_js_urls(page):
    html = page.read_text(encoding="utf-8-sig")
    hits = [m.group(0) for m in _HANDLER_RX.finditer(html)]
    assert not hits, f"{page.name}: inline handlers {hits[:5]}"
    assert "javascript:" not in html.lower()


def test_no_handler_strings_in_frontend_scripts():
    bad = []
    for js in (FRONTEND / "scripts").rglob("*.js"):
        if "tests" in js.parts:
            continue
        text = js.read_text(encoding="utf-8-sig")
        for m in _HANDLER_RX.finditer(text):
            bad.append(f"{js.relative_to(FRONTEND)}: {m.group(0)}")
        if "javascript:" in text.lower():
            bad.append(f"{js.relative_to(FRONTEND)}: javascript:")
    assert not bad, bad


def test_live_mode_rehashes_and_normalises_crlf(tmp_path):
    from backend.csp_hashes import PageScriptHashes
    page = tmp_path / "p.html"
    page.write_bytes(b"<html><script>\r\nvar a = 1;\r\n</script><script src=x.js></script></html>")
    lf = "'sha256-" + base64.b64encode(hashlib.sha256(b"\nvar a = 1;\n").digest()).decode() + "'"
    live = PageScriptHashes(tmp_path, live=True)
    frozen = PageScriptHashes(tmp_path, live=False)
    assert live.for_path("/p.html") == lf
    assert live.for_path("/") == ""            # no index.html here
    assert live.for_path("/../p.html") == ""   # never outside the static dir
    import os
    page.write_text("<script>var b = 2;</script>", encoding="utf-8")
    st = page.stat()
    os.utime(page, ns=(st.st_atime_ns, st.st_mtime_ns + 5_000_000_000))
    new = "'sha256-" + base64.b64encode(hashlib.sha256(b"var b = 2;").digest()).decode() + "'"
    assert live.for_path("/p.html") == new
    assert frozen.for_path("/p.html") == lf
