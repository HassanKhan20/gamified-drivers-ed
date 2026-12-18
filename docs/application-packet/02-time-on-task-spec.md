# Specification 02: Classroom time, attendance and content time

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Course: Texas teen driver education, parent-taught (PTDE), classroom phase online.
Status of this document: describes the code as of 2026-12-16. Every control below
names the file and function that implements it. Anything not built is listed under
"Known gaps", not described as a feature.

---

## 1. Rules this document answers

| Requirement | Source | Where it is handled |
|---|---|---|
| 24 h (1,440 min) of classroom instruction; POI module minimums total 1,320 min, the remaining 120 min go to content or breaks | POI-DE (May 2026), Introduction; TDLR parent-taught pages | §2, §7 |
| Module One is at least 6 hours and is the prerequisite to the learner licence | POI-DE Module One; 16 TAC §84.43(b)(2), §84.50(c) | §2, `backend/certificates.py: module_one_progress` |
| Time must be the student's own, active participation | 16 TAC §84.501 (safe harbor); Educ. Code §1001.2043(a)(3) | §3, §4 |
| Daily instruction cap | 16 TAC §84.50(d) (6 h/day); TDLR PT web page (2 h/day, classroom included, at least 15 days) | §4.4. **Open question**, see §8 |
| Breaks: 5 minutes per instructional hour | 16 TAC §84.500(b)(1)(B) | §4.5 |
| Daily attendance record, including make-up | 16 TAC §84.81(c) | §5 |
| Time per unit and in total kept as a record | 16 TAC §84.501(e) | §5 |
| Content must support the time claimed (words ÷ 180 + ≤ 90 s per question + multimedia) | 16 TAC §84.501 (safe harbor) | §7 |

---

## 2. Minute floors

- Every chapter has a minimum active time. The floors live in
  `backend/compliance/curriculum_minutes.json` (70 chapters) and match the
  `minutes` field of each chapter in `frontend/scripts/curriculum.js`
  (checked 2026-12-16: no differences).
- Total of the floors: **2,400 minutes (40 h)**. Module One floors: **420 minutes**
  (16 chapters, ≥ 360 required).
- The floors are a seat-time minimum. Section 7 shows that the course content does
  not yet support that much time under the §84.501 formula.

Per-module floors are in `curriculum-table-of-contents.md`.

---

## 3. How active time is measured

### 3.1 In the browser (`frontend/scripts/compliance/timer.js`)

- `startTimer(lessonId)` runs on every chapter page (`frontend/read.html` for reading
  chapters, `frontend/lesson.html` for scenario and module-review chapters).
- `localTick()` adds one second only while the page is visible, the window has focus,
  no break or daily-cap hold is active, and the student has given deliberate input
  (key, pointer press, wheel, scroll, touch) within the last 60 seconds
  (`TIMER_IDLE_PAUSE_SECONDS = 60` in `backend/compliance/config.py`). Mouse movement
  alone does not count.
- `pause()` / `maybeResume()` post `time_pause` / `time_resume` events to the server
  when the page is hidden, loses focus or goes idle.
- `flush()` posts the pending seconds to `POST /api/compliance/timer/tick` every 30 s
  and on page unload.

The browser's count is a request, not a credit. The server decides.

### 3.2 On the server (`backend/compliance/timer.py`)

`tick` (route `POST /api/compliance/timer/tick`, student accounts only, via
`main.require_teen`) does the following inside one `BEGIN IMMEDIATE` transaction:

1. Rejects an unknown chapter id (422) and a chapter the student may not open yet
   (409 `chapter_locked`, see `unlock_state`).
2. `wall_clock_credit`: credits at most the real time elapsed since this student's
   previous tick on any chapter or tab, plus 3 s of network slack; at most 33 s for
   the first tick of a session; at most 120 s per tick. Summed over a session, credited
   time cannot exceed wall-clock time, however many tabs or scripted requests are used.
3. `apply_participation_rules` then reduces the credit (section 4).
4. `credit_seconds` adds the result to `chapter_seconds` (the record of time per
   chapter).
5. `log_event(..., "time_tick", ...)` writes an audit row with seconds requested,
   seconds credited, and the reasons (identity pending, paused, break, daily cap).

---

## 4. Participation rules applied to every tick

All in `backend/compliance/timer.py: apply_participation_rules`.

### 4.1 Identity check pending
No seconds are credited while the student has an unanswered personal-validation
question (`identity.has_pending_challenge`). See Specification 01.

### 4.2 Server-side pause
When the browser reports `time_pause` or `tab_visibility_change {hidden: true}`
(`timer.py: event`), the server stores `paused_at`. Until a resume arrives, a tick can
only be credited for the seconds before the pause. A client that keeps ticking while
paused gets nothing for it.

### 4.3 Tamper signal on the tick
If a tick carries a tamper signal (`tab_multi_detected`, `devtools_open_suspected`,
`paste_into_quiz`, `rapid_input_burst`) in its `signals` list, that tick is credited
zero and a `participation_flag` audit row is written. See Specification 05 for what
the shipped client actually sends.

### 4.4 Daily cap
- Credit stops when the student reaches `DAILY_MAX_INSTRUCTION_MINUTES` for the
  Texas local day (America/Chicago, `timer.py: local_day`).
- **Default: 360 minutes/day** (16 TAC §84.50(d), 6 hours). It is an environment
  setting, `APEX_DAILY_MAX_INSTRUCTION_MINUTES`. TDLR's parent-taught web page says
  2 hours per day including classroom, over at least 15 days. If TDLR confirms the 2 h
  figure, we set the value to 120; no code change is needed. **This is an open
  question for TDLR.**
- At 360 min/day the 2,400 floor minutes take at least 7 days; at 120 min/day, at least
  20 days.
- The UI shows the cap and the time left (`frontend/scripts/compliance/limits-notice.js`).

### 4.5 Required breaks
- After 60 minutes of continuous credited instruction the student must take a
  5-minute break (`CONTINUOUS_INSTRUCTION_MAX_MINUTES = 60`, `BREAK_MINUTES = 5`).
  During the break nothing is credited; the timer page shows a countdown
  (`limits-notice.js: showBreak`).
- A gap of 5 minutes or more between ticks counts as a break taken.
- This is stricter than the rule, which allows breaks; we require one each hour.
  Break time is never credited.

### 4.6 Chapters open in order
`timer.py: unlock_state` opens a chapter only when:
- the course has not been failed (3 failed attempts of one test, Specification 03),
- no graded test attempt is open (`assessments.content_lock_reason`),
- the previous chapter is complete, and
- when crossing into a new module, the previous module's test is passed.

The order is numeric by chapter id (`timer.py: chapter_order`). See Known gap 3.

---

## 5. Completing a chapter, and the attendance record

`backend/main.py: complete_lesson` (route `POST /api/progress/lesson`) marks a chapter
complete only if **all** of these hold:

1. the chapter id is in the floor manifest;
2. `unlock_state` says it is open;
3. no identity question is pending, and, for the last chapter of a module, the student
   has answered at least one identity question in that module
   (`identity.module_validated`);
4. credited seconds in `chapter_seconds` are at least the floor;
5. the chapter's knowledge check is passed at 70 % on the server
   (`backend/compliance/quiz.py: chapter_score`).

The client's `minutes` and `xp` fields are ignored. The completion row stores the
credited minutes, and `log_event(..., "chapter_completed", ...)` is written in the
same transaction; if the audit write fails, the completion is not saved.

Records produced (all kept at least 3 years, see Specification 04):

| Record | Table | Written by |
|---|---|---|
| Time per chapter | `chapter_seconds` | `timer.py: credit_seconds` |
| Credited time per Texas day (attendance) | `daily_instruction` (`first_credit_at`, `last_credit_at`, `retain_until`) | `timer.py: apply_participation_rules` |
| Every tick, credited or not, with reason | `audit_events` (`time_tick`) | `timer.py: tick` |
| Chapter completions | `completed_lessons` + `audit_events` (`chapter_completed`) | `main.py: complete_lesson` |
| Daily attendance view, incl. chapters worked and completed | assembled on request | `backend/records.py: daily_attendance` |

Make-up: time that is not credited (paused, idle, over the cap, during a break) is
simply not counted, so the student makes it up by working longer. There is no separate
"make-up session" record; the daily attendance view shows every day on which time was
credited.

Time spent in a graded test is **not** credited as classroom time: the test page does
not run the timer, and course content stays locked while an attempt is open.

---

## 6. Operating hours

The 5 a.m.–11 p.m. window applies to behind-the-wheel instruction (16 TAC
§84.500(b)(2)(C)), not online classroom work. `backend/drivelog.py` rejects in-car
log entries outside 05:00–23:00 local time; the classroom shows no hours warning.

---

## 7. Content time (§84.501-style), per module

### 7.1 Method
Measured content per chapter = words of all instructional text the student reads
(body, key points, worked examples, scenarios and their outcomes, rule cards) ÷ 180
wpm + 1.5 min per knowledge-check question + required video duration. Checkpoint
chapters count the module key-point review they display. Graded module tests and
the final exam are **not** counted.

### 7.2 Results (2026-12-17)
After the December 2026 content expansion every chapter's minute floor was set to
**no more than its measured content** (floor = min(previous floor, measured
content, rounded down)), so no chapter's timer exceeds what its material supports.

| Module | Chapters | Floor (min) | Measured content (min) |
|---|---|---|---|
| 1 | 16 | 385 | 395.0 |
| 2 | 5 | 125 | 128.5 |
| 3 | 4 | 89 | 91.2 |
| 4 | 5 | 92 | 106.7 |
| 5 | 6 | 142 | 145.0 |
| 6 | 6 | 142 | 144.6 |
| 7 | 4 | 86 | 88.2 |
| 8 | 5 | 113 | 123.8 |
| 9 | 5 | 106 | 116.8 |
| 10 | 4 | 78 | 87.9 |
| 11 | 7 | 113 | 176.7 |
| 12 | 6 | 119 | 144.6 |
| **Total** | 73 | **1590** | **1749.0** |

### 7.3 What this means
- Total floors: **1590 min** (≥ 1,440 required, 16 TAC §84.500(b)(1)(A)(i)).
- Module One floors: **385 min** (≥ 360 required for the learner-licence half).
- Floors are all ≤ measured content; the course is not padded by timers.
- The measure is an estimate in the spirit of the §84.501 safe harbor; whether TDLR
  applies it to a parent-taught online course is open question C-22.

## 8. Known gaps and open questions

1. **Content support below 1,440 minutes** (section 7). Modules 2–12 need roughly
   350 more minutes of instructional content (or multimedia, up to the 720-minute
   parent-taught cap of 16 TAC §84.51(a)) before the floors are backed by content.
2. **Daily cap value.** 360 min/day by default vs 2 h/day on the TDLR parent-taught
   page. Configurable (`APEX_DAILY_MAX_INSTRUCTION_MINUTES`). Ask TDLR.
3. **Chapter order.** The server opens chapters in numeric order
   (`timer.py: chapter_order`), but the curriculum lists the later-added chapters 2.5,
   5.6, 6.6, 11.6 and 11.7 after their module review (2.4, 5.5, 6.5, 11.5). So the
   review chapter must be completed before 2.5 / 5.6 / 6.6 / 11.6 open, while the page
   and dashboard show them in the other order. Needs renumbering or an explicit order.
4. **Chapter 10.4 is titled "Final exam"**, but it is the Module 10 review; the graded
   final exam is the server test that opens after all 12 module tests are passed.
   12.3 is titled "Module 12 final checkpoint". Titles should be corrected.
5. **Operating hours** (section 6) are a warning by device clock, not enforced. Ask
   TDLR whether the 5 a.m.–11 p.m. window applies to online classroom work, and verify
   the §84.600 citation.
6. **Breaks are compulsory** after 60 continuous minutes. Confirm this is acceptable and
   how breaks relate to the POI's 120-minute remainder.
7. **Course deadline not enforced.** The contract states a completion deadline
   (`family.py: _contract_dates`, 730 days, one 365-day extension on the parent's
   request via `family.py: extend`), but access is not cut off when it passes, and no
   code sets an enrolment to `completed`.
