# Plan 06: Accessibility and accommodation

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: describes the code as of 2026-12-16. Section 2 lists only what is built;
section 5 lists what is planned and not built.

---

## 1. Rules

| Requirement | Source |
|---|---|
| Reasonable accommodation for students with disabilities | Americans with Disabilities Act (42 U.S.C. §12101 et seq.) |
| Instruction for deaf and hard-of-hearing students | 16 TAC §84.48 |
| Identity validation and time rules still apply to every student | 16 TAC §84.501 |

---

## 2. What the course has today

| Feature | Where in the code |
|---|---|
| Whole course in English and Spanish: all 70 chapter texts, knowledge checks (Spanish shown when the Spanish question set lines up with the English one) and all 469 graded test questions; switch at any time | `frontend/scripts/curriculum.js`, `curriculum_es.js`; `scripts/lang-toggle.js`; banks store `*_es` fields (`backend/compliance/assessments.py`) |
| Classroom chapters are text and multiple-choice questions; 68 of 70 chapters have no audio or video | `curriculum.js` (`media` only on 11.4 and 11.6) |
| Read-aloud button using the device's speech engine, on interactive lesson pages | `frontend/lesson.html` via `scripts/i18n.js` (`speechSynthesis`) |
| Visible keyboard focus outline | `frontend/styles/app.css` (`:focus-visible`) |
| No maximum time on chapters; the timer counts only active time and pauses (it never subtracts) when the tab is hidden, the window loses focus, or after 60 s without input | `frontend/scripts/compliance/timer.js`; Specification 02 |
| Reduced motion honoured | `@media (prefers-reduced-motion)` in `styles/app.css`, `index.html`, `scripts/onboarding.js` |
| Identity question dialog: modal dialog, time left in an `aria-live="polite"` region, bilingual instructions | `frontend/scripts/compliance/identity.js` |
| Graded tests: clock exposed as `role="timer"`, status messages in a `role="status"` live region | `frontend/assessment.html` |
| Optional camera practice usable from the keyboard, with a reduced-mobility mode (mirror check accepted in place of a shoulder check); it earns no course credit | `frontend/scripts/cv/*` |
| Accommodation requests: contact form topic "Accessibility / accommodation", or support email; reply target one business day in support hours (Mon–Fri 9 a.m.–5 p.m. Central) | `backend/contact.py: TOPICS`; `backend/provider_info.py`; `frontend/accessibility.html` |
| Public accessibility statement, EN and ES | `frontend/accessibility.html` |

---

## 3. Deaf and hard-of-hearing students (16 TAC §84.48)

- The classroom course is delivered as written text and questions; a student does not
  need to hear anything for 68 of the 70 chapters, the knowledge checks, the graded
  tests, or identity validation.
- The two required videos (11.4 "Flashing Lights", TDLR; 11.6 "Never Happens", TPWD) are
  embedded from YouTube (`youtube-nocookie.com`). Any captions are those YouTube
  provides for the published video; we do not supply our own captions or transcripts.
  See gap 1.
- The parent-instructor delivers the in-car instruction; we do not provide interpreters
  for it.

---

## 4. How a request is handled today

1. The parent or student writes in (contact form topic "accessibility" or support email).
   The message is stored in `contact_messages` (Specification 04).
2. Staff reply and agree what can change within the Texas rules.
3. What staff can change today without code: nothing student-specific. Every time limit
   (identity 90 s, test 90 s per question) and the daily cap are global settings in
   `backend/compliance/config.py`. Staff can close an identity lockout or reset a
   course failure with a recorded reason (`backend/compliance/lockouts.py`,
   `assessments.py: admin_reset`), but cannot extend a time limit for one student.

---

## 5. Planned, not built

1. Captions and a written transcript (EN and ES) for the two required videos, hosted by
   us, so §84.48 does not depend on YouTube's captions.
2. Per-student extended time for identity questions and graded tests, set by staff with
   a recorded reason.
3. Read-aloud on the reading page (`read.html`), where most chapter text is read; today
   it is only on `lesson.html`.
4. An external accessibility audit (WCAG 2.1 AA) of the course pages.
5. Update `frontend/accessibility.html`: it says the classroom chapters "don't depend on
   audio or video", which is no longer true of chapters 11.4 and 11.6.

---

## 6. Known gaps

1. Required videos rely on YouTube captions (§3).
2. No per-student time accommodation (§4).
3. The optional 3D simulator and games are visual and timing-based and may not work with
   screen readers (stated on `accessibility.html`); they earn no credit.
4. Identity validation prompts are shown in English only (Specification 01, Known gaps).
5. No external audit yet.
