"""Compliance config endpoint - single source of truth for thresholds and windows.

The frontend fetches this once on boot and caches it on window.APEX_COMPLIANCE_CONFIG.
Backend code imports the constants directly.
"""
import os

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

# Daily instruction cap. 16 TAC §84.50(d) allows up to 6 hours of instruction
# per day. TDLR's parent-taught web page instead says 2 hours/day (classroom
# included, ≥ 15 days). That conflict is an open "Ask TDLR" item (audit P1 #9,
# Ask-TDLR #2), so the cap is a config value: set APEX_DAILY_MAX_INSTRUCTION_MINUTES=120
# if TDLR answers "2 h". The day is the Texas local day (America/Chicago).
DAILY_MAX_INSTRUCTION_MINUTES = int(os.environ.get("APEX_DAILY_MAX_INSTRUCTION_MINUTES", "360"))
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
    }
