"""CSP hash sources for the inline <script> blocks of each frontend page.

The Content-Security-Policy has no 'unsafe-inline' in script-src, so every
inline <script> (classic, type="module", type="importmap") is allowed by its
sha256 instead. The hash is over the script's text exactly as the browser sees
it: UTF-8, whitespace untouched, and CR/CRLF folded to LF (the HTML parser
normalises newlines before the script text exists, so a CRLF file on disk still
hashes as LF).

Inline event-handler attributes (onclick= ...) are not covered by hashes and
must not be used; backend/tests/test_csp.py enforces that.
"""
from __future__ import annotations

import base64
import hashlib
from html.parser import HTMLParser
from pathlib import Path
from typing import Optional


class _InlineScripts(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.scripts: list[str] = []
        self._buf: Optional[list[str]] = None

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            has_src = any(name == "src" for name, _ in attrs)
            self._buf = None if has_src else []

    def handle_data(self, data):
        if self._buf is not None:
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script":
            if self._buf is not None:
                self.scripts.append("".join(self._buf))
            self._buf = None


def inline_scripts(html: str) -> list[str]:
    """Text of every inline (no src) <script> element, newline-normalised."""
    html = html.replace("\r\n", "\n").replace("\r", "\n")
    p = _InlineScripts()
    p.feed(html)
    p.close()
    return p.scripts


def script_hash_sources(html: str) -> list[str]:
    """CSP source expressions ('sha256-...') for a page's inline scripts."""
    out: list[str] = []
    for text in inline_scripts(html):
        digest = hashlib.sha256(text.encode("utf-8")).digest()
        src = "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
        if src not in out:
            out.append(src)
    return out


class PageScriptHashes:
    """URL path -> space-joined hash sources for that page's inline scripts.

    Every page is hashed once at construction (startup). With live=True
    (development) a page is re-hashed whenever its file's mtime/size changes,
    so editing an inline script never needs a server restart.
    """

    def __init__(self, static_dir: Path, live: bool = False) -> None:
        self.root = Path(static_dir).resolve()
        self.live = live
        self._cache: dict[Path, tuple[int, int, str]] = {}
        for f in self.root.rglob("*.html"):
            self._load(f)

    def _file_for(self, url_path: str) -> Optional[Path]:
        if url_path == "" or url_path.endswith("/"):
            url_path += "index.html"
        if not url_path.endswith(".html"):
            return None
        f = (self.root / url_path.lstrip("/")).resolve()
        if self.root not in f.parents:
            return None
        return f

    def _load(self, f: Path) -> str:
        try:
            st = f.stat()
            html = f.read_text(encoding="utf-8-sig")
        except (OSError, UnicodeDecodeError):
            self._cache.pop(f, None)
            return ""
        joined = " ".join(script_hash_sources(html))
        self._cache[f] = (st.st_mtime_ns, st.st_size, joined)
        return joined

    def for_path(self, url_path: str) -> str:
        f = self._file_for(url_path)
        if f is None:
            return ""
        hit = self._cache.get(f)
        if hit is not None and not self.live:
            return hit[2]
        if hit is not None:
            try:
                st = f.stat()
            except OSError:
                return ""
            if (st.st_mtime_ns, st.st_size) == hit[:2]:
                return hit[2]
        return self._load(f)
