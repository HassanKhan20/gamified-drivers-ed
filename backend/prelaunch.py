"""The public site before TDLR issues the provider licence.

16 TAC §84.80(d)-(e): an applicant's public advertisement must say "Driving
School Coming Soon" and show a working phone number and email address, and must
not show the provider name or class sessions. So, until GOODLANE_TDLR_LICENSE
is set, the home page is frontend/coming-soon.html and the marketing and
sign-up pages redirect to it. Setting the licence number opens the real site
with no other change.

Still reachable by direct link, marked noindex:
  * Terms, Privacy, Refunds, Contact, Accessibility (legal notices; the payment
    and sign-in providers also require them);
  * sign-in and the signed-in pages, so staff and TDLR can open the course.

Staff preview: with GOODLANE_PREVIEW_KEY set, opening /?preview=<key> once
shows the full site in that browser for 30 days.

Active only in production, or anywhere with GOODLANE_COMING_SOON=1.
"""
from __future__ import annotations

import hashlib
import hmac
import html
import os
import re
from pathlib import Path

from starlette.responses import HTMLResponse, RedirectResponse

from backend import provider_info

HOME = {"/", "/index.html", "/coming-soon.html"}
# Advertising and sign-up pages: closed until licensed.
CLOSED_PAGES = {"/about.html", "/plans.html", "/course_select.html", "/compliance.html",
                "/signup.html", "/adult.html"}
# Public pages that stay reachable by direct link.
OPEN_PAGES = {"/terms.html", "/privacy.html", "/refunds.html", "/contact.html", "/accessibility.html",
              "/login.html", "/forgot.html", "/reset.html", "/verify-email.html", "/finish-account.html",
              "/join.html"}
PREVIEW_COOKIE = "goodlane_preview"
PREVIEW_DAYS = 30


def _preview_token() -> str | None:
    key = os.environ.get("GOODLANE_PREVIEW_KEY", "").strip()
    return hashlib.sha256(("goodlane-preview:" + key).encode()).hexdigest() if len(key) >= 16 else None


def active(is_production: bool) -> bool:
    if provider_info.provider()["tdlr_license_number"]:
        return False
    return is_production or os.environ.get("GOODLANE_COMING_SOON", "").strip() == "1"


def render(static_dir: Path) -> str:
    """coming-soon.html with the phone and email filled in on the server, so
    they are in the page even without JavaScript."""
    p = provider_info.provider()
    page = (static_dir / "coming-soon.html").read_text(encoding="utf-8")
    phone, email = p["phone"], html.escape(p["support_email"], quote=True)
    if phone:
        page = (page.replace("{{PHONE}}", html.escape(phone))
                    .replace("{{PHONE_TEL}}", re.sub(r"[^\d+]", "", phone)))
    else:
        page = re.sub(r"<!-- phone -->.*?<!-- /phone -->", "", page, flags=re.S)
    return page.replace("{{EMAIL}}", email)


def make_middleware(static_dir: Path, is_production: bool):
    static_dir = Path(static_dir)

    async def prelaunch_guard(request, call_next):
        path = request.url.path
        is_page = path == "/" or path.endswith(".html")
        if request.method not in ("GET", "HEAD") or not is_page:
            return await call_next(request)
        if not active(is_production):
            if path == "/coming-soon.html":
                return RedirectResponse("/", status_code=302)
            return await call_next(request)

        token = _preview_token()
        given = request.query_params.get("preview")
        if token and given:
            digest = hashlib.sha256(("goodlane-preview:" + given).encode()).hexdigest()
            if hmac.compare_digest(digest, token):
                resp = RedirectResponse(path, status_code=302)
                resp.set_cookie(PREVIEW_COOKIE, token, max_age=PREVIEW_DAYS * 86400, httponly=True,
                                samesite="lax", secure=is_production, path="/")
                return resp
        previewing = bool(token) and hmac.compare_digest(
            request.cookies.get(PREVIEW_COOKIE, "").encode(), token.encode())

        if not previewing or path == "/coming-soon.html":
            if path in HOME:
                return HTMLResponse(render(static_dir))
            if path in CLOSED_PAGES:
                return RedirectResponse("/", status_code=302)
        resp = await call_next(request)
        resp.headers["X-Robots-Tag"] = "noindex"
        return resp

    return prelaunch_guard
