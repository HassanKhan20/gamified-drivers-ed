# Goodlane TDLR application packet (draft)

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Course: online classroom phase of Parent-Taught Driver Education (PTDE), English and
Spanish.

**Status (2026-12-16): draft, not filed.** Every statement in these documents was
checked against the code on this date and names the file and function it relies on.
Nothing here claims approval, a filing, a bond, or acceptance by any court or agency.

---

## Index

| File | Contents |
|---|---|
| `00-course-description-cover.md` | Cover letter draft: provider identity, course at a glance, enrolment sequence, rule-to-control map, refunds |
| `01-identity-validation-spec.md` | Enrolment identity, personal validation questions, lockouts (16 TAC §84.501) |
| `02-time-on-task-spec.md` | Server-side timer, minute floors, participation rules, daily cap, breaks, attendance; **content-time table** |
| `03-multimedia-comprehension-spec.md` | Knowledge checks, graded module tests and final exam, retests and course failure, required videos |
| `04-records-retention-spec.md` | Records kept, audit log, student file, closure and purge, certificates (DEE-964) and Versa reporting (16 TAC §84.81, §84.43, §84.50) |
| `05-engagement-and-tamper-signals-spec.md` | Browser signals and what the server does with them |
| `06-ada-accommodation-plan.md` | Accessibility features that exist, deaf/hard-of-hearing (§84.48), planned work |
| `curriculum-table-of-contents.md` | All 70 chapters with EN/ES titles and minute floors; required videos |
| `poi-de-coverage-matrix.md` | POI-DE (May 2026) unit → chapters, with partial and missing items |
| `sample-question-bank.md` | Two questions per module from the real banks, EN + ES, answers shown (reviewer-only) |

`_drafts/` is working material and is not part of the packet.

---

## Headline numbers

| Measure | Value |
|---|---|
| Chapters / modules | 70 / 12 |
| Chapter minute floors | 2,400 (Module 1: 420) |
| Minutes required for the certificate | 1,440 (Module 1 half: 360) |
| Measured instructional content (all instructional text at 180 wpm + 1.5 min per knowledge-check question + required video) | **1,749.0 min** |
| With graded tests (1.5 min per question) | **1,330.1 min** |
| Graded question banks | 469 questions |

---

## Known gaps and open questions for TDLR

### A. Must be fixed before filing (blocking)

1. ~~Content below 1,440 minutes~~ **Fixed 2026-12-17:** 1,749.0 min measured content, floors 1,590 min (all floors ≤ measured content; Module One 385 min) (02 §7).
2. **POI-DE items missing or thin**: vehicle operating space; roll/pitch/yaw; route
   planning and commentary driving; SEE iT; underage-drinking factors; trip planning;
   medical-payments, towing and rental coverage; insurance discount; HTS jobs incl.
   driver education instructor; additional courses (matrix §3).
3. ~~Identity set-up not reachable~~ **Fixed 2026-12-16**: course pages, sign-in, join and the dashboard route a teen without questions to `identity-setup.html` (`/api/compliance/identity/status`); prompts EN/ES (`test_integration_fixes.py`).
4. ~~Chapter order~~ **Fixed**: `timer.chapter_order()` follows curriculum.js order (test asserts equality).
5. ~~Chapter titles~~ **Fixed**: 10.4 is "Module 10 checkpoint"; the final exam and module tests are linked from the dashboard course map.
6. **Required videos — partly fixed**: viewing tracked in `media_views` (IFrame API progress or confirmation after the video's length of active time) and required for completion; watching counts as active time. Still no video comprehension question.
7. ~~Refund page vs code~~ **Fixed**: `compute_refund` and contract §7 (`PTDE-2026-12-16.2`) match `refunds.html`.
8. ~~Accessibility page outdated~~ **Fixed**: lists only features verified in code.
9. **No payment processor** in production (simulated provider is development-only).
10. **Provider data not set**: DBA filing, licence number, business address, phone,
    owner/designee name for certificates, representative signing the application.
11. **Statements not prepared**: Spanish "true and correct" declaration (if the
    Spanish course must be filed separately) and the §84.85 Statement of Assurance.

### B. Built but limited (disclose)

12. Tamper signals: a tick carrying one credits 0 s (`test_tamper_signals_are_acted_on`); the client now sends multi-tab, paste and burst signals on the next tick. Devtools is logged only.
13. Fixed: the 5 a.m.–11 p.m. window is cited as 16 TAC §84.500(b)(2)(C) (in-car only) in `compliance/config.py`; the classroom banner is gone; `drivelog.py` rejects in-car entries outside it (422 `outside_operating_hours`, EN/ES).
14. Fixed: after `end_date` (incl. the one `family.py` extension) teen content returns 403 `course_deadline_passed` (`main._require_track`, `billing.course_deadline_passed`, `timer.unlock_state`) and the parent page explains it; `certificates.mark_enrollment_completed` sets `completed` when the licence half is eligible.
15. Partly fixed: admin correction of a validation answer (`POST /api/admin/identity/challenges/{id}/correction`, `identity_corrections`, original kept, reason + admin + time, audit-logged). Still open: lifetime lockout rate after 10 answers; no document check (01 gaps 3–6).
16. Fixed: changing a given test answer requires a reason (misread / reconsidered / misclick / other), stored in `assessment_answer_changes` (`compliance/assessments.py`, `assessment.html`).
17. Partly fixed: admin-set `time_multiplier` 1.0–2.0 (`compliance/accommodations.py`, audit-logged with reason) scales test and identity windows; read-aloud on `read.html`; `accessibility.html` updated. Still open: own captions/transcripts; external audit (06).
18. Fixed: no "+50 XP" / streak messages on chapter completion in `lesson.html` / `read.html`; XP still accrues server-side.
19. Security: admin accounts have no second factor; the Content-Security-Policy allows
    inline scripts (`'unsafe-inline'`).
20. Records: audit log kept indefinitely (cannot be purged without breaking the chain). Fixed: identity and video tables now use 3 years + 1 day; old rows backfilled once (`retention.fix_three_year_retention`) (04 gaps 5–6).
21. Certificates: email delivery off (`GOODLANE_CERT_EMAIL` unset); contract and other
    emails need `RESEND_API_KEY`; road-rules / road-signs score fields blank because we do
    not offer the DPS knowledge test (04 §7.4, gaps 2, 8).

### C. Questions for TDLR

22. Does the parent-taught online endorsement fall under §84.501, and is the content-time
    method in 02 §7 the measure TDLR will use?
23. **Daily cap**: our default is 360 minutes per day (`APEX_DAILY_MAX_INSTRUCTION_MINUTES`,
    configurable); TDLR's parent-taught page says 2 hours per day. Which applies to the
    online classroom?
24. Does the 720-minute multimedia cap count interactive scenarios?
25. Who initials the classroom record for a parent-taught course, and must we verify the
    parent's PT designation receipt (today it is optional and unverified)?
26. May a grandparent, step-grandparent or designee sign the enrolment contract? The code
    records them as instructors but allows only a parent or legal guardian to sign.
27. Certificates: the DEE-964 electronic template and layout; type code `DE` vs `DEE`;
    `DU`/`NI` void conventions in Versa; whether certificates may be emailed and signed
    electronically.
28. Does the 5 a.m.–11 p.m. window apply to online classroom work?
29. Are compulsory 5-minute breaks after 60 minutes acceptable, and how should the POI's
    120-minute remainder be shown?
30. Submission format, and whether the Spanish course needs separate approval.
31. May the site show the brand and a waitlist before approval?
32. Is it acceptable that we do not offer the DPS knowledge test?
33. Are the gamification elements (XP, streaks, optional games, no credit) acceptable?
