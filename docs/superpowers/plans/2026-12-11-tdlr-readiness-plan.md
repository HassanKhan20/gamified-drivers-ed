# Goodlane — TDLR Course-Readiness Plan (2026-12-11)

Sources: TDLR/16 TAC research, competitor review (Aceable, DriversEd.com, I Drive
Safely, Virtual Drive, Safe2Drive, Next Door, SafeMotorist), live API attack
walkthrough on an isolated server, and code audits of security, simulators and
content. Status markers: [x] done this session · [ ] to do · [?] needs a decision.

## 0. Regulatory facts that change the plan

| Topic | What we assumed | What the current rules say |
|---|---|---|
| Classroom minimum | 32 h / 1,920 min | **24 h / 1,440 min** (content ≥1,320 + ≤120 min breaks), HB 1560, eff. 2024-12-01 — §84.500(b)(1)(A)(i), §84.501(b)(4), POI-DE May 2026. Longer is allowed. |
| AMI rules for PTDE | §84.501 binding | Online PTDE is **mostly exempt** from §84.501 curriculum rules (Ed. Code §1001.2043(b)) but must have "adequate testing and security measures" for identity + participation. Keep §84.501 controls as a safe harbor. |
| 5am–11pm | Applies to course | Applies to **behind-the-wheel only** (§84.500(b)(2)(C)). |
| Learner-license half of DE-964 | After Module 1 (200 min) | Module 1 must be **≥6 h (360 min)** before the learner certificate. |
| Driving hours | 30 | PTDE = **44 h**: 7 BTW instruction + 7 observation + 30 practice (10 night). Plus **ITTD** within 90 days before the road test. |
| Licence that runs a course | Instructor licence "under" the course | A course runs only under a **Driver Education Provider licence** (Parent-Taught endorsement). An instructor licence can't be attached to a course. |
| Certificates | — | DEE-964 TDLR template mandatory since 2025-07-15; completions uploaded via Versa since 2026-08-17, within 15 days. |
| Daily cap | none | Conflict: §84.50(d) says 6 h/day (≤2 h BTW); TDLR PT page says 2 h/day incl. classroom, ≥15 days. Ask TDLR. |

**Questions to send TDLR (Education & Examination webform):** separate course-approval
filing/fee under the endorsement model (is DES0013N/$9,750 retired?); which
security measures count as "adequate" for online PTDE; the daily cap conflict;
DPS knowledge-test passing score and online proctoring for PT providers.

## Phase 1 — Integrity: make time, progress and grading real (backend)

- [x] Timer credit bounded by server wall-clock, per user across all tabs/chapters (`timer.py` `wall_clock_credit`); tick schema ≤120 s.
- [x] Ticks only for real chapters in the floor manifest, only if unlocked, only for paid student accounts.
- [x] Chapter completion: manifest-only, in course order, minutes derived from `chapter_seconds`, fixed server XP awarded once; client `minutes`/`xp` ignored.
- [x] Lockout escape closed: delete + `_debug` removed from the lockout allowlist (exact-path allowlist).
- [x] Identity: seed once (re-seed reset the 30% counter); 90 s window timed on the server from `asked_at`.
- [x] Account delete → anonymize (soft delete). Course records and the audit hash chain survive (§84.81).
- [x] `/api/me/export` 500 fixed (wrong column names).
- [x] Parent accounts must be 18+; teen track requires a student account.
- [x] Login timing equalized for unknown emails.
- [x] Server-side grading: every answer graded + recorded by `POST /api/quiz/answer` (3-yr retention); full `curriculum.js` (with answers) served only to entitled students, others get a titles-only outline; completion needs a server-recorded ≥70%. Still open: completion requires a recorded ≥70% pass. Final exam: different questions on retake, 3 fails → course fail (§84.501(d)).
- [x] Server decides when an identity challenge is due (≥1 per module, not 70% random); completion refused while one is outstanding.
- [ ] Drop `ON DELETE CASCADE` from `audit_events` and compliance tables (table rebuild migration); retention purge job by `retain_until`, logging a `pruned` event.
- [ ] Fail closed: production unless `APEX_ENV=development`; remove `_debug/set_admin`; refuse to start in prod without Secure cookie + HSTS. Hash session tokens.
- [x] Practice XP fixed (20) and once per activity per day; locked cars rejected on `/api/drives`; practice `score > max_score` rejected. Was: XP from verified server events only (`/api/drives`, `/api/games/score`, `/api/practice/sessions`, `/api/shorts/watched`): allowlist ids, recompute scores, reject `score > max_score`.
- [x] Leaderboard: students only, first name only, never derived from email. (Opt-in toggle still to add.)
- [x] Rate-limit IP from the rightmost trusted `X-Forwarded-For` hop.

## Phase 2 — Access control (content is public today)

- [x] (partial) Course content files served only to entitled accounts (outline for others). Still open: per-chapter content API so locked chapters' text isn't in the entitled bundle — `GET /api/content/chapter/{id}` behind `require_teen` + unlock check; remove the bulk `curriculum.js`/`curriculum_es.js` from public static.
- [x] Server-side page guard middleware: app pages redirect to `/login.html` without a session; `admin-lockouts.html` admin-only; `preview-loop.html`, `adult_learn.html`, `defensive_learn.html` 404 in production.
- [?] **Household model**: one parent account (the PTDE instructor, 18+, eligibility attestation per Ed. Code §1001.112) linked to 1+ student accounts. The parent's purchase grants the linked teen `teen`; only the parent signs the 30-hour log and the DE-964. Today one account holds both tracks, so a teen can sign their own driving log.

## Phase 3 — One clear learner path + onboarding

Problem today: three overlapping systems (dashboard/read, roadmap/topic checklist,
journey), shorts required in one and "optional" in another, no onboarding (`onboarding.js` is loaded nowhere and is off-brand/wrong).

- [x] (dashboard) **Course outline** on the dashboard, back links → dashboard, `?done=1` handled. Still open: fully retire roadmap/topic. Was: **Course page** replaces dashboard/roadmap/beta as home: 12 modules → chapters, each done / current / locked with its minimum time; sticky "Continue: Chapter X.Y".
- [ ] **One chapter player** for all 54 chapters (step bar: Read → Scenario → Check → Next; breadcrumb "Module N · Chapter X.Y · step k/4"); retry quiz without reload; all back links → Course.
- [ ] Retire `roadmap.html`, `topic.html`, `journey.js` from the learner path.
- [x] Shorts become **optional review** after a chapter ("doesn't count toward your hours"), bilingual, slower, with pause.
- [x] **Onboarding** (6 screens, DESIGN.md tokens, bilingual, no emoji, replayable from Settings): 1) what Goodlane/PTDE is and who the instructor is; 2) the road to a licence timeline (PT Program Guide $20 → 6 h → learner cert → permit test → 6-month hold → course done → 44 driving hours → ITTD → DPS road test); 3) how chapters + the timer work (pauses when idle/hidden); 4) identity checks (90 s, >30% wrong → lockout, progress is never wiped); 5) parent setup + driving log; 6) Start Chapter 1.1.
- [x] `read.html` (29 chapters) moved onto the shared timer + tamper + identity + lockout bootstrap; shows "Paused" honestly.
- [ ] Every page with required content runs the timer and shows a consistent remaining-time pill (`aria-live`); hub pages don't run it.
- [x] Add `:focus-visible`, `prefers-reduced-motion`, mobile breakpoints on reader pages; load Fraunces on dashboard/reader.

## Phase 4 — Content accuracy and time honesty

Content is ~48k words (~4 h of reading) against 34 h of floors — the root of the
"fake timer" feeling. Fill time with real material; never pad.

- [?] **Re-base floors on 1,440 min** (or keep 2,055 deliberately). Recommended: target ~1,500 min, Module 1 ≥360 min, and grow real content (worked examples, Texas Driver Handbook sections, diagrams, scenarios, retrieval practice from the question bank) until content ≈ 70% of each floor.
- [x] Fix errors: learner-cert gate (≥6 h); GDL rules (12-month curfew/passenger limits, under-18 wireless ban incl. permit holders, supervisor 21+ with 1 yr licensed); 30 → 44 h; add ITTD; DE-964 is the completion certificate, not the driving log; stopping distances in 1.4 (40 mph ≈ 165 ft; 65 mph dry ≈ 340 ft); remove repealed Driver Responsibility surcharges (11.2); source the SB 1366 statistic; "DMV" → DPS; 1.1 sales pitch → real POI content; remove "APEX" brand.
- [ ] Spanish: quizzes in the reader still English-only; hard-coded English labels; English titles on Spanish dashboard. Prepare the "true and correct translation" declaration (§84.500(b)).
- [ ] Add required topics: SB 1366 work zones (Modules 3 & 6), Texas Driving with Disabilities, human trafficking (POI 11.1.6); Dallas examples (NTTA tolls/TollTag, I-635 TEXpress, frontage roads).
- [x] Remove false claims before any submission: "TDLR-approved" (index trust strip, plans table), "Instant cert download", "leagues", "Top 12% of new drivers", unsourced stats.

## Phase 5 — Simulators: honest grading, easier to drive

- [ ] `drive.html`: unresolved checks = "not attempted", never pass; end runs only after all steps in order; enforce checkpoint order (road test passes after 2/7 today).
- [ ] Brake at 0 mph holds the car (reverse on its own key) — holding S currently reverses and fails the 3-second stop.
- [ ] Stop zone = visible rectangle behind the line measured at the front bumper; >1 mph = rolling stop.
- [ ] Signal check tied to the turn (reset per maneuver; ~100 ft per Transp. Code §545.104).
- [ ] Oriented collision boxes; collidable curbs/cones (parallel parking always fails today).
- [ ] Beginner help: speed governor at the posted limit in graded scenarios, no time bonus, ungraded practice toggle, scenarios unlock in order, touch controls or a clear "desktop only" notice, blur the scenario picker.
- [x] `practice.html`: AI traffic brakes and never drives through the student; only student-caused collisions count; fix cancel-signal guide; signal search only after the cue; 0-maneuver run = incomplete; wrap steering angle to ±180° (verify live with a camera).
- [ ] `game-rightofway.html`: `rightOf` mapping is wrong (teaches the opposite rule).
- [ ] Cars: server-awarded XP only; "New car unlocked" modal; garage handles 403 and is bilingual; graded scenarios cap speed so unlocks don't make tests harder.
- [ ] Add node tests for drive grading (pure functions extracted, like `cv/rubric.js`).

## Phase 6 — Professional polish (what competitors have that we don't)

- [ ] Provider name + TDLR licence number on every page footer and every registration/payment page (§84.501(f), §84.51(d)), linked to TDLR's license search.
- [ ] "How it works" numbered path with every state fee next to our $29 ($20 PT guide, $16 permit, $16 provisional).
- [ ] Two certificate milestones with stated e-delivery turnaround + status tracker; name/DOB confirmation before issue; free reissue.
- [ ] 44-hour driving log with night count, printable to match DES150N; parent "next step" notifications; multiple teens per parent.
- [ ] Written refund policy with numbers; support hours + phone/email; WCAG 2.1 AA accessibility statement + contact; 12–17 question FAQ.
- [ ] Visual: no emoji in UI copy, no decorative SVG clouds, no confetti during instruction (TDLR "distracting material"), fix 593 raw-hex lint warnings; one icon set; real photos or none.
- [ ] Copy contradiction sweep: one number for each rule everywhere (hours, days, certificate timing).

## Phase 7 — Application packet corrections (before filing)

- [ ] Spec 02 (time-on-task) claimed a 2-minute forgery ceiling and no multi-tab double credit. Both were false until this session; rewrite against the wall-clock design and attach the new tests as evidence.
- [ ] Re-base the cover letter, TOC and POI matrix on 1,440 min; Module 1 ≥360 min; fix the learner-cert milestone.
- [ ] Build the Cross-Reference Form (POI unit → location, min/actual time, multimedia time, word count) and a reviewer demo login.
- [ ] DEE-964 using the TDLR template; Versa completion upload process.

## Verification

- Backend: `PYTHONIOENCODING=utf-8 python -m pytest backend/tests/ -q` → **80 passed** (was 65; new tests cover wall-clock forgery, chapter order, client XP/minutes ignored, unknown chapters, unpaid ticks, lockout escape, parent age/role, export + soft-delete keeping the audit chain valid).
- CV sim: `node --test frontend/scripts/cv/tests/*.test.js` → **71/71**.
- Live attack replay (isolated server): forged ticks, out-of-order completion, fake chapter ids, unpaid time banking, 13-year-old parent signup → all refused; export 200; delete keeps records.
