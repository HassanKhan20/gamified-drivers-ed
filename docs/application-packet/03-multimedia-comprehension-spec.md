# Specification 03: Comprehension: knowledge checks, graded tests, and multimedia

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: describes the code as of 2026-12-19. Anything not built is under "Known gaps".

---

## 1. Rules this document answers

| Requirement | Source | Section |
|---|---|---|
| Classroom Progress Assessment for each module, mastery = 70 % or above | POI-DE (May 2026), e.g. 1.1.8, 2.1.7 … 12.1.1 | §3 |
| Bank of at least 20 questions for Module One and 10 per other module; more than 30 % wrong → repeat the module and retest with **different** questions; final exam retest with different questions; 3 failures → course failed; the correct answer is never revealed | 16 TAC §84.501(d) (safe harbor) | §3, §4 |
| Every question and answer kept, including changed answers | 16 TAC §84.501(e) | §5 |
| Required videos: CSEA traffic-stop video; TPWD recreational water safety video | Educ. Code §1001.109 / POI-DE 4.1.4; POI-DE 11.1.5(A) | §6 |
| A multimedia segment longer than 180 s is followed by a comprehension question | 16 TAC §84.501 (safe harbor); `config.py: MULTIMEDIA_GATE_MIN_SECONDS = 180` | §6, Known gap 1 |
| Parent-taught multimedia counts toward classroom hours up to 720 min | 16 TAC §84.51(a) | §6 |

---

## 2. Two kinds of questions

| | Knowledge checks | Graded tests |
|---|---|---|
| Where | Inside each chapter (`quiz[]` in `frontend/scripts/curriculum.js`) | Module tests (12) and the final exam |
| Purpose | Formative; gate chapter completion | Mastery evidence for the module and the course |
| Grading | Server, against `backend/compliance/answer_keys.json` (`quiz.py: answer`) | Server, against `backend/compliance/assessment_bank/mNN.json` (`assessments.py: _grade`) |
| Feedback | The right answer and an explanation are shown | Score, pass/fail and next step only; never which answers were right |
| Pass | 70 % of the chapter's questions (latest answer per question) | 70 % |
| Retakes | Unlimited | Up to 3 failed attempts per test, fresh questions each time |

The answer key for knowledge checks is built from the curriculum by
`scripts/build_answer_keys.js`; on 2026-12-19 every chapter's key count matched its
question count (764 questions). Module-review ("checkpoint") chapters have no
knowledge check; their retired `exam[]` items are neither shown for credit nor graded
(`quiz.py: knowledge_check_keys` drops them).

---

## 3. Graded tests

Implemented in `backend/compliance/assessments.py`; page `frontend/assessment.html`.

### 3.1 Banks and pool sizes

`load_bank` reads one file per module, drops malformed questions and duplicates;
`validate_bank` checks shape and pool size (used by tests and staff tooling). Every
question has English and Spanish text, 3–4 options (in practice 4, one bank item has 3),
exactly one correct option, an explanation for staff, and a source citation. The correct
position is spread evenly across A–D.

| Bank | Questions | Required (3 attempts of fresh questions) |
|---|---:|---:|
| m01 | 98 | ≥ 60 (20 per attempt) |
| m02 | 35 | ≥ 30 |
| m03 | 30 | ≥ 30 |
| m04 | 32 | ≥ 30 |
| m05 | 37 | ≥ 30 |
| m06 | 36 | ≥ 30 |
| m07 | 31 | ≥ 30 |
| m08 | 33 | ≥ 30 |
| m09 | 32 | ≥ 30 |
| m10 | 30 | ≥ 30 |
| m11 | 45 | ≥ 30 |
| m12 | 30 | ≥ 30 |
| **Total** | **469** | |

`validate_bank` reported no problems for any bank on 2026-12-16.

### 3.2 Test sizes (`backend/compliance/config.py`)
- Module 1: 20 questions (`ASSESSMENT_MODULE1_QUESTIONS`).
- Modules 2–12: 10 questions (`ASSESSMENT_MODULE_QUESTIONS`).
- Final exam: 30 questions (`ASSESSMENT_FINAL_QUESTIONS`), drawn across all 12 banks:
  `_select` gives each module 2 or 3 questions (30 ÷ 12), shuffles the order.
- Time limit: 90 s × number of questions (`ASSESSMENT_SECONDS_PER_QUESTION`), i.e.
  30 min for Module 1, 15 min for the others, 45 min for the final.

### 3.3 Selection rules (`pick_questions`, `_select`)
- Questions the student has **not seen in earlier attempts of the same test** come
  first, chosen at random. Module 1's pool allows 4 full attempts of unseen questions,
  every other pool at least 3.
- Only if the unseen questions run out are previously seen ones used, oldest first.
- For the final exam, "seen" means seen in earlier final-exam attempts; a final-exam
  question may have appeared in that module's test.
- The order of the options is shuffled for each attempt (`_create_attempt`) and mapped
  back on the server.

### 3.4 What the browser receives (`attempt_payload`)
Question text and options in English and Spanish, and the student's current choice.
Never `correct`, never the explanation. The answer route (`answer`) and the result
(`_grade`, `attempt_result`) return no per-question correctness. The student's own
history (`GET /api/assessments/history`) shows scores only.

### 3.5 When a test can be started (`test_status`)
- Module N: all of module N's chapters complete, module N−1's test passed, no pending
  review, a large enough pool.
- Final exam: all 12 module tests passed and every chapter complete.
- Only one attempt may be open at a time, and all course content stays locked while it
  is open (`content_lock_reason`), so answers cannot be looked up in the chapters.
- An attempt that runs out of time, or is abandoned, is graded with unanswered
  questions wrong (`finalize_expired`); restarting does not give new questions.

### 3.6 Failing and retesting
- Pass = at least 70 % (`ASSESSMENT_PASS_THRESHOLD = 0.70`), i.e. fail = more than
  30 % wrong.
- After a failed **module** test, every chapter of that module with a knowledge check
  is marked "review required" (`_require_review`). The retest opens only after the
  student has passed each of those knowledge checks again, counting only answers given
  after the failure (`quiz.py: chapter_score(after_id=…)`,
  `assessments.clear_reviews_if_passed`).
- After a failed **final exam**, the student may retest (with unseen questions) without
  a module review.
- The **3rd failed attempt of the same test fails the course** (`_fail_course`): a
  `course_failures` row, a `course_failed` audit event, and the enrolment is set to
  `failed` (`family.set_enrollment_status`). All course content closes; the refund
  rules of the contract apply (cover letter, §6).
- Module N+1's chapters stay locked until module N's test is passed
  (`timer.py: unlock_state`).
- Staff can grant a new set of attempts for one test only with a written reason of at
  least 10 characters (`admin_reset`, route `POST /api/admin/assessments/users/{id}/reset`);
  the reset is a separate record and is audit-logged, and earlier attempts are kept.

---

## 4. Knowledge checks

`backend/compliance/quiz.py`.
- `answer` (route `POST /api/quiz/answer`, students only) grades one answer, refuses
  answers for chapters the student may not open, stores it in `quiz_responses` and
  audit-logs it (`quiz_answer`).
- `chapter_score` uses the latest answer per question; a chapter completes only at
  ≥ 70 % (`main.py: complete_lesson`).
- Spanish students see the Spanish questions when the translated set lines up with the
  English one (same number of options, same correct index; `frontend/read.html`).

---

## 5. Records of questions and answers

| What | Table | Notes |
|---|---|---|
| Each knowledge-check answer | `quiz_responses` (`retain_until` 3 years + 1 day) | every attempt kept, not overwritten |
| Each graded attempt | `assessment_attempts` | kind, module, attempt no., language, start, expiry, submit time and reason, score, pass |
| Each question in an attempt | `assessment_items` | question id, text snapshot (EN + ES), option order, correct index, choice, time answered, number of answer changes |
| Each changed answer, with the reason | `assessment_answer_changes` | the student must pick misread / reconsidered / misclick / other |
| Reviews required / cleared | `assessment_reviews` | |
| Course failures, staff resets | `course_failures`, `assessment_resets` | reset reason and admin id |
| Events | `audit_events`: `assessment_started` (with question ids), `assessment_answer` (with `changed` flag), `assessment_submitted`, `assessment_review_required`, `assessment_review_cleared`, `course_failed`, `assessment_reset` | hash-chained |

Staff view: `GET /api/admin/assessments/users/{id}` (`admin_view`) and the student file
(`backend/records.py: student_file`, section `assessments`).

---

## 6. Multimedia

### 6.1 Required videos

Both are embedded on the chapter page (`frontend/read.html`) from YouTube's
privacy-enhanced domain, with the title, provider, length and a link to the source.

| Chapter | Video | Provider | Length | Source | Requirement |
|---|---|---|---:|---|---|
| 11.4 Traffic stops (CSEA) | "Flashing Lights" | TDLR (with DPS, TCOLE, TEA) | 16:05 (965 s) | https://youtu.be/wn9NegqFqlk | Educ. Code §1001.109; POI-DE 4.1.4 |
| 11.6 Recreational water safety | "Never Happens: True Stories from Texas Boaters and Swimmers" | Texas Parks and Wildlife Department | 10:36 (636 s) | https://youtu.be/-qZJXEPh6PA | POI-DE 11.1.5(A) |

Total required multimedia: 26.7 minutes, far below the 720-minute parent-taught cap.

### 6.2 What is enforced for the videos

- The chapter's minute floor and knowledge check apply as for any chapter.
- **The chapter cannot be completed until each required video is recorded as watched**
  (`multimedia.py: missing_required_media`; `media_views`). The server accepts "I watched
  the whole video" only after the player reported at least 90 % watched, or after at least
  the video's length of active time in the chapter since it was started.
- Watching counts as active time (`frontend/scripts/compliance/required-media.js`); a hidden
  tab still pauses the timer.
- There is no question about the video itself. The knowledge checks of 11.4 and 11.6 cover
  the chapter text.

### 6.3 The comprehension-gate engine (built, not in use)

`backend/compliance/multimedia.py` implements the §84.501 clip gate: a registered clip
longer than 180 s has at least 4 questions; one is served at random
(`GET /api/compliance/clips/{id}`); a wrong answer requires a replay; a second wrong
answer opens a lockout (`post_view`); every view is stored in `clip_views`.
`frontend/scripts/compliance/clip-gate.js` is the client.
**No clips are registered, no page loads `clip-gate.js`, and clips can only be
registered through a development-only route.** So the gate does not apply to the two
required videos today.

### 6.4 Figures, practice rounds and interactive content
Every text chapter has section headings, at least two figures (diagrams, step lists or
number cards; `frontend/scripts/adult/figures.js`, `frontend/scripts/teen/visuals_*.js`)
and real-text captions in English and Spanish. Figures are still images, not multimedia
clips: they carry no minutes of their own and are not counted toward any minute total.

A student who passes a chapter's knowledge check before the chapter's minimum time is
reached can keep reading or open **practice rounds** on the same page
(`frontend/scripts/teen/practice.js`): matching that chapter's ideas to their meaning,
matching road signs to their meaning, and working out who goes first at an all-way stop.
Module review pages offer the same rounds for the whole module. The rounds are on-topic
review: they have no score, timer, reward or leaderboard, nothing is recorded, and they do
not shorten or replace the minimum time. The normal chapter clock, idle pause, breaks and
2-hour daily limit apply while a student practices.

The 13 scenario chapters (decision exercises in `frontend/lesson.html`) are text-based
and timed like reading chapters. The optional 3D simulator, games and camera practice
earn **no course credit** and are not part of completion.

---

## 7. Known gaps

1. **No video comprehension question.** The two required videos are longer than 180 s;
   viewing is tracked and required, but no question is asked about the video itself.
2. **Chapter 11.4's floor (15 min) is shorter than its video (16 min 5 s).** The video must
   still be watched to complete the chapter, so the chapter takes longer than its floor.
3. **Captions and transcripts** depend on what YouTube provides for those uploads; we
   do not supply transcripts (Specification 06).
4. **Ask TDLR:** whether the 720-minute cap counts interactive scenarios, and whether
   our test sizes, time limits and "fresh questions" rule are acceptable for a
   parent-taught course.
