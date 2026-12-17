# Specification 05: Engagement and tamper signals

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: describes the code as of 2026-12-16. Anything not built is under "Known gaps".

---

## 1. Purpose and rules

16 TAC §84.501 requires that time be credited only while the student is actively
participating, and that the course record each student's time and answers. The controls
that decide credit are in Specification 02 (timer) and Specification 01 (identity
validation). This document covers the browser signals that feed them and what the server
does with each one.

Signals are **evidence, not proof**. They come from the student's browser and a modified
browser could suppress them. The hard limits do not depend on them: the server never
credits more than the real time between two requests (`backend/compliance/timer.py:
wall_clock_credit`), plus the daily cap, forced breaks and identity rules
(`apply_participation_rules`).

---

## 2. Where the signals are collected

| Script | Loaded by | Purpose |
|---|---|---|
| `frontend/scripts/compliance/timer.js` (`startTimer`) | `read.html`, `lesson.html`, `topic.html` | counts active seconds, pauses, posts ticks |
| `frontend/scripts/compliance/tamper.js` (`startTamperWatch`) | the same three pages | tamper signals |
| `frontend/scripts/compliance/hours-banner.js` | pages that load `scripts/compliance/bootstrap.js` (including `read.html`, `lesson.html`, `topic.html`, `assessment.html`) | outside-hours notice (Specification 02) |

Graded tests (`assessment.html`) do not load these scripts; their limits are enforced by
the server (Specification 03).

---

## 3. Signal inventory

All are posted to `POST /api/compliance/timer/event`. The server refuses any event type
not in `ALLOWED_EVENT_TYPES` (HTTP 422) and writes every accepted event to the audit log
with the chapter id and payload (`event`, via `log_event`).

| Event | Sent when (browser) | Server effect |
|---|---|---|
| `time_pause` | 60 s with no deliberate input (`keydown`, `pointerdown`, `wheel`, `scroll`, `touchstart`; mouse movement does not count), or the window loses focus (`blur`) | Sets `instruction_session.paused_at`. Until a resume, the next tick can credit only the seconds before the pause. |
| `tab_visibility_change` | tab hidden or shown | `hidden: true` pauses as above; `hidden: false` resumes |
| `time_resume` | page opened, focus or input returns | Clears the pause |
| `tab_multi_detected` | a second course tab answers this tab's `BroadcastChannel` hello | Tamper signal (below) |
| `devtools_open_suspected` | window outer-minus-inner width crosses 200 px | Tamper signal |
| `paste_into_quiz` | paste into an `input` or `textarea` | Tamper signal |
| `rapid_input_burst` | more than 15 key presses within 3 s | Tamper signal |
| `outside_hours_session_started` | the device clock is outside 5:00 a.m.–11:00 p.m. | Logged only |

The browser also stops counting locally while hidden, paused, idle, or while the server
has told the page that a break or the daily cap is in force (`window.APEX_TIMER_HOLD`).

### Tamper signals (`TAMPER_SIGNALS` in `timer.py`)
- Sent as an **event**: `flag_count` in `instruction_session` goes up by one and a
  `participation_flag` audit event is written (`{"signals": [...], "source": "event"}`).
  Credit is **not** reduced.
- Sent **inside a tick** (`signals` list): that tick credits zero seconds and a
  `participation_flag` event is written (`"source": "tick"`). The current browser code
  always sends `signals: []`, so this path is not used today.

No signal by itself locks an account or changes a grade. Lockouts come only from the
identity validation rule (Specification 01); course failure only from graded tests
(Specification 03).

---

## 4. Records

- Each event: `audit_events` (hash-chained, Specification 04 §4).
- Flags per student: `instruction_session.flag_count` (operational counter) and the
  `participation_flag` audit events.
- Both appear in the student file (`backend/records.py: student_file`, audit section).

---

## 5. Known gaps

1. **Tamper flags do not change credit.** A tamper event is logged and counted, but the
   seconds are still credited; there is no rule that turns repeated flags into a review
   or a lockout.
2. **Tick-borne signals unused.** The zero-credit rule for tamper signals inside a tick
   exists on the server but the browser never sends any.
3. **Videos and idle pause.** Watching the two required YouTube videos (chapters 11.4 and
   11.6) involves no keyboard or pointer input, and clicking into the embedded player
   blurs the page; either pauses the timer. Time spent watching is therefore mostly not
   credited. There is no video-specific rule (Specification 03, Known gaps).
4. **False positives.** Normal fast typing can exceed 15 keys in 3 s; a docked or resized
   window can trip the devtools heuristic. Since flags do not reduce credit, this only
   affects the log.
5. **Trust in the browser.** Pause and resume come from the client; a modified client
   could send resumes. The wall-clock limit, daily cap, breaks and identity challenges
   still apply.
