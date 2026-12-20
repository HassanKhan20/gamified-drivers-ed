"""Compliance config endpoint - single source of truth for thresholds and windows.

The frontend fetches this once on boot and caches it on window.APEX_COMPLIANCE_CONFIG.
Backend code imports the constants directly.
"""
import os
import re
from typing import Optional

from fastapi import APIRouter

# --- Constants exported to backend code ---
MASTERY_THRESHOLD = 0.70                  # 16 TAC POI-DE; SS 84.502 adult
IDENTITY_RESPONSE_SECONDS = 90            # SS 84.501 personal-validation window
IDENTITY_WARMUP_MIN_TOTAL = 10            # don't lock out before this many challenges
IDENTITY_WRONG_RATE_LOCKOUT = 0.30        # SS 84.501 30% wrong -> lockout
MULTIMEDIA_GATE_MIN_SECONDS = 180         # SS 84.501 clip >180s requires Q
TIMER_IDLE_PAUSE_SECONDS = 60             # tab-blur / no-input pause threshold
# Behind-the-wheel (in-car) instruction may be given only between 5 a.m. and
# 11 p.m. local time: 16 TAC §84.500(b)(2)(C). The window does NOT apply to
# online classroom time, so the course shows no warning and credits classroom
# minutes at any hour; drivelog.py rejects in-car log entries outside it.
OPERATING_HOURS_START = 5                 # §84.500(b)(2)(C): 5 a.m. local (in-car only)
OPERATING_HOURS_END = 23                  # §84.500(b)(2)(C): 11 p.m. local (in-car only)

# Daily classroom cap: 2 hours. 16 TAC §84.50(d) allows up to 6 hours of
# instruction per day, but the parent-taught provider application makes us
# certify a 2-hour classroom day, and TDLR's behind-the-wheel page says 2 hours
# too. 120 satisfies every version. If TDLR confirms 6 h in writing, set
# APEX_DAILY_MAX_INSTRUCTION_MINUTES=360 (the contract text follows the value).
# The day is the Texas local day (America/Chicago).
DAILY_MAX_INSTRUCTION_MINUTES = int(os.environ.get("APEX_DAILY_MAX_INSTRUCTION_MINUTES", "120"))
INSTRUCTION_TIMEZONE = "America/Chicago"
# Breaks: 5 minutes per instructional hour (16 TAC §84.500(b)(1)(B)). After
# 60 minutes of continuous credited instruction the student must take a
# 5-minute break; break time is never credited. A gap of ≥ 5 minutes between
# ticks counts as a break taken.
CONTINUOUS_INSTRUCTION_MAX_MINUTES = 60
BREAK_MINUTES = 5

# Graded assessments (16 TAC §84.501(d) safe harbor; POI mastery 70 %).
ASSESSMENT_PASS_THRESHOLD = MASTERY_THRESHOLD
ASSESSMENT_MODULE1_QUESTIONS = 20
ASSESSMENT_MODULE_QUESTIONS = 10
ASSESSMENT_FINAL_QUESTIONS = 30
ASSESSMENT_MAX_FAILED_ATTEMPTS = 3        # 3rd failure of the same test -> course failed
ASSESSMENT_SECONDS_PER_QUESTION = 90      # §84.501 safe harbor: ≤ 90 s per question

# ---------------------------------------------------------------------------
# Per-course compliance profiles. The constants above are the TEEN course
# (16 TAC §84.501, AMI) and stay its source of truth. The adult course
# (18-24, six hours online) is governed by 16 TAC §84.503 instead
# (reports/Texas adult driver ed requirements.md; build contract 2026-12-17).
#
# Adult identity cadence (§84.503(c)(1): >= 2 provider-initiated questions per
# instructional hour, 90-second window, excluded after > 30 % wrong). At the
# floor (2/h) a 330-minute course asks only ~11 questions, so a teen-style
# warm-up of 10 would make the 30 % rule almost never apply, and no warm-up at
# all would exclude a student for one early typo (1 of 1 = 100 %). Our choice:
#   * ask MORE often than the floor: one question when instruction starts, then
#     one every ADULT_IDENTITY_INTERVAL_MINUTES (20) credited minutes, i.e. 3 per
#     instructional hour, about 17 over 330 minutes (~12 by the 4th hour);
#   * warm-up ADULT_IDENTITY_WARMUP_MIN_TOTAL = 4: the 30 % rule applies from the
#     4th answered question on (from roughly the first instructional hour), so
#     2 misses in the first 4 already exclude, while a single early miss does not.
# Breaks: the teen 5-minutes-per-60 rule is kept; over 330 minutes it uses
# ~25 of the 30 non-instructional minutes §84.503(b) allows. No daily cap and
# no completion deadline (§84.503 sets neither).
# ---------------------------------------------------------------------------
ADULT_REQUIRED_INSTRUCTION_MINUTES = 330    # §84.503(b): >= 330 of the 360 minutes are instruction
ADULT_COURSE_MINUTES = 360                  # §84.503(b): six hours
ADULT_MULTIMEDIA_CAP_MINUTES = 150          # §84.503(b): multimedia counted up to 150 min
ADULT_IDENTITY_MIN_PER_HOUR = 2             # §84.503(c)(1) floor
ADULT_IDENTITY_INTERVAL_MINUTES = 20        # our cadence: 3 per instructional hour
ADULT_IDENTITY_WARMUP_MIN_TOTAL = 4
ADULT_PARTICIPATION_QUESTIONS = 2           # §84.503(d): >= 2 per POI topic 2-8
ADULT_FINAL_QUESTIONS_PER_BANK = 15         # §84.503(d) 30 drawn equally from two banks; 37 TAC §15.64
ADULT_FINAL_MAX_FAILED_ATTEMPTS = 3         # §84.503(d): third failure = course failed

COURSE_PROFILES: dict[str, dict] = {
    "teen": {
        "rule": "16 TAC §84.501",
        "daily_max_instruction_minutes": DAILY_MAX_INSTRUCTION_MINUTES,
        "identity_response_seconds": IDENTITY_RESPONSE_SECONDS,
        "identity_warmup_min_total": IDENTITY_WARMUP_MIN_TOTAL,
        "identity_wrong_rate_lockout": IDENTITY_WRONG_RATE_LOCKOUT,
        "identity_interval_minutes": None,           # one per module + ~30 % of chapters
        "continuous_instruction_max_minutes": CONTINUOUS_INSTRUCTION_MAX_MINUTES,
        "break_minutes": BREAK_MINUTES,
        "mastery_threshold": MASTERY_THRESHOLD,
    },
    "adult": {
        "rule": "16 TAC §84.503",
        "daily_max_instruction_minutes": None,       # §84.503: no daily cap
        "identity_response_seconds": IDENTITY_RESPONSE_SECONDS,      # §84.503(c): 90 s
        "identity_warmup_min_total": ADULT_IDENTITY_WARMUP_MIN_TOTAL,
        "identity_wrong_rate_lockout": IDENTITY_WRONG_RATE_LOCKOUT,  # §84.503(c): > 30 % wrong
        "identity_min_per_hour": ADULT_IDENTITY_MIN_PER_HOUR,
        "identity_interval_minutes": ADULT_IDENTITY_INTERVAL_MINUTES,
        "continuous_instruction_max_minutes": CONTINUOUS_INSTRUCTION_MAX_MINUTES,
        "break_minutes": BREAK_MINUTES,              # within §84.503(b)'s 30-minute allowance
        "mastery_threshold": MASTERY_THRESHOLD,      # 37 TAC §15.64: 70 % on each exam
        "required_instruction_minutes": ADULT_REQUIRED_INSTRUCTION_MINUTES,
        "course_minutes": ADULT_COURSE_MINUTES,
        "multimedia_cap_minutes": ADULT_MULTIMEDIA_CAP_MINUTES,
        "multimedia_gate_min_seconds": MULTIMEDIA_GATE_MIN_SECONDS,  # §84.503(c): clip > 180 s
        "participation_questions": ADULT_PARTICIPATION_QUESTIONS,
        "final_questions_per_bank": ADULT_FINAL_QUESTIONS_PER_BANK,
        "final_max_failed_attempts": ADULT_FINAL_MAX_FAILED_ATTEMPTS,
    },
}

_ADULT_ID_RX = re.compile(r"^A[0-9]+(\.[0-9]+)?$")


def course_for_lesson(lesson_id: Optional[str]) -> str:
    """'adult' for adult unit / chapter ids (A3, A3.2), else 'teen'."""
    return "adult" if lesson_id and _ADULT_ID_RX.match(lesson_id) else "teen"


def profile(course: str) -> dict:
    return COURSE_PROFILES.get(course, COURSE_PROFILES["teen"])


router = APIRouter(prefix="/api/compliance")


@router.get("/config")
def get_config():
    """Public - no auth required. Used to seed frontend constants."""
    return {
        "mastery_threshold": MASTERY_THRESHOLD,
        "identity_response_seconds": IDENTITY_RESPONSE_SECONDS,
        "identity_warmup_min_total": IDENTITY_WARMUP_MIN_TOTAL,
        "identity_wrong_rate_lockout": IDENTITY_WRONG_RATE_LOCKOUT,
        "multimedia_gate_min_seconds": MULTIMEDIA_GATE_MIN_SECONDS,
        "timer_idle_pause_seconds": TIMER_IDLE_PAUSE_SECONDS,
        # In-car (behind-the-wheel) log window only; not classroom time.
        "operating_hours_local": {
            "start_hour": OPERATING_HOURS_START,
            "end_hour": OPERATING_HOURS_END,
            "applies_to": "in_car",
            "rule": "16 TAC §84.500(b)(2)(C)",
        },
        "daily_max_instruction_minutes": DAILY_MAX_INSTRUCTION_MINUTES,
        "continuous_instruction_max_minutes": CONTINUOUS_INSTRUCTION_MAX_MINUTES,
        "break_minutes": BREAK_MINUTES,
        "assessment": {
            "pass_threshold": ASSESSMENT_PASS_THRESHOLD,
            "module1_questions": ASSESSMENT_MODULE1_QUESTIONS,
            "module_questions": ASSESSMENT_MODULE_QUESTIONS,
            "final_questions": ASSESSMENT_FINAL_QUESTIONS,
            "max_failed_attempts": ASSESSMENT_MAX_FAILED_ATTEMPTS,
            "seconds_per_question": ASSESSMENT_SECONDS_PER_QUESTION,
        },
        "courses": COURSE_PROFILES,
    }
