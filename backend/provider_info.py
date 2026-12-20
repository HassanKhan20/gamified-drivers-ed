"""Single source of truth for the licensed provider's identity.

16 TAC §84.51(d)-(e) and §84.80(f) require the provider name and TDLR licence
number, exactly as licensed, on the website, every registration / payment /
enrolment page, the enrolment contract (§84.82(b)) and the DEE-964. Every page,
contract and certificate reads them from here, never from hardcoded copy.

Values come from environment variables so production can be filled in without
a code change. Anything not yet known is None and the UI must OMIT it rather
than print a placeholder.

`enrollment_open()` is False until a TDLR licence number is configured:
TAC §84.80(e) forbids enrolment or payment before the provider is licensed.
"""
from __future__ import annotations

import os
from typing import Optional

from fastapi import APIRouter

router = APIRouter(prefix="/api")

# TDLR complaint / grievance contact (TAC §84.43(a)(2)(M), §84.82(f), §84.84).
TDLR_COMPLAINT_CONTACT = {
    "name": "Texas Department of Licensing and Regulation",
    "mail": "P.O. Box 12157, Austin, Texas 78711",
    "phone_toll_free": "1-800-803-9202",
    "phone_local": "512-463-6599",
    "fax": "512-463-9468",
    "web": "https://www.tdlr.texas.gov/help/",
}


def _env(name: str) -> Optional[str]:
    v = os.environ.get(name, "").strip()
    return v or None


def provider() -> dict:
    return {
        "brand": "Goodlane",
        "legal_name": _env("GOODLANE_LEGAL_NAME") or "Munawar Limited Company",
        "dba": _env("GOODLANE_DBA"),                       # e.g. "Goodlane Driving" once the assumed name is filed
        "tdlr_license_number": _env("GOODLANE_TDLR_LICENSE"),  # None until TDLR issues it
        "address": _env("GOODLANE_ADDRESS"),               # physical/mailing address on file with TDLR
        "phone": _env("GOODLANE_PHONE"),
        "support_email": _env("GOODLANE_SUPPORT_EMAIL") or "support@goodlanedriving.com",
        "privacy_email": _env("GOODLANE_PRIVACY_EMAIL") or "privacy@goodlanedriving.com",
        "support_hours": _env("GOODLANE_SUPPORT_HOURS") or "Monday–Friday, 9 a.m.–5 p.m. Central Time",
        "support_hours_es": _env("GOODLANE_SUPPORT_HOURS_ES") or "Lunes a viernes, 9 a.m.–5 p.m., hora del centro",
        "website": _env("GOODLANE_WEBSITE") or "https://goodlanedriving.com",
    }


def licensed_name() -> str:
    """Name exactly as it should appear next to the licence number."""
    p = provider()
    return f'{p["legal_name"]} d/b/a {p["dba"]}' if p["dba"] else p["legal_name"]


def owner_or_designee() -> Optional[str]:
    """Printed on certificates only; kept out of provider() because that is public."""
    return _env("GOODLANE_OWNER_NAME") or _env("GOODLANE_PROVIDER_REP_NAME")


def enrollment_open() -> bool:
    return provider()["tdlr_license_number"] is not None


@router.get("/provider")
def get_provider():
    """Public. Pages render provider identity, licence status and the TDLR
    complaint contact from this instead of hardcoding them."""
    p = provider()
    return {
        **p,
        "licensed_name": licensed_name(),
        "enrollment_open": enrollment_open(),
        "tdlr_complaint_contact": TDLR_COMPLAINT_CONTACT,
    }
