# TDLR P0 build: shared contract for parallel workstreams (2026-12-16)

The audit is `docs/tdlr-approval-audit-2026-12-15.md`. Nine workstreams build
its six P0 steps at the same time in **one working tree**. This file is the
contract between them: who owns which files, and the exact functions and data
formats they share. If you need something from another workstream that is not
here, code against the interface below and leave a `# TODO(integration):` note.
Do not invent a different shape.

Read `CLAUDE.md` and `DESIGN.md` first. They are binding: vanilla HTML/CSS/JS,
Manrope only, colour tokens only, bilingual strings (`data-en`/`data-es` or
`T()`), no framework, no new top-border card stripes.

## Ground rules for working in a shared tree

1. **Only edit files you own** (table below). For a shared file, make small,
   local edits and **re-read the region right before each Edit**. Never use
   Write on a file someone else also edits. Never reformat a shared file.
2. **Never** run `git checkout`, `git stash`, `git reset`, `git clean`, `git
   commit` or anything that changes other people's work. No commits at all.
3. Put new backend code in **new modules** with an `init_*_schema(c)` function
   and a `router` (see `backend/billing.py`, `backend/compliance/quiz.py`).
   Wiring into `backend/main.py` is a two-line edit near the other routers /
   inside `init_db()`.
4. Every new table that holds student records gets `retain_until` (3 years +
   1 day from the record's creation, `RETENTION_DAYS = 3*365+1`) and **no
   `ON DELETE CASCADE`** to `users`.
5. Record-changing actions go through `backend.compliance.audit.log_event`,
   never direct writes to `audit_events`.
6. Tests: add your own test files under `backend/tests/` (backend) or next to
   the JS module (`node --test`). Run the full suite before you finish:
   `PYTHONIOENCODING=utf-8 python -m pytest backend/tests/ -q`,
   `node --test frontend/scripts/cv/tests/*.test.js`,
   `node --test frontend/scripts/drive/tests/*.test.js`.
   Other workstreams are mid-edit: if a failure is clearly in someone else's
   area, re-run once after a short pause, then report it rather than fix it.
7. No placeholders shown to users ("[address]", `example.com`, lorem). If a
   value is unknown, read it from `/api/provider` and omit it when null.
8. No fake UI: a button either works end to end or is not rendered.
9. Bilingual: every new user-visible string has EN and ES.

## File ownership

| Workstream | Owns (create/edit freely) | Shared (small edits only) |
|---|---|---|
| **CLEANUP** (step 1) | `frontend/{index,about,plans,adult_learn,course_select,privacy,terms,contact,compliance,roadmap,beta}.html`, new `frontend/refunds.html`, `frontend/accessibility.html`, `backend/contact.py`, `backend/tests/test_contact.py`, `frontend/scripts/provider.js` | `backend/main.py` (wire router), `frontend/styles/app.css` (append only) |
| **AUTH** (step 3a) | `frontend/{login,signup,settings}.html`, new `frontend/{forgot,reset,verify-email,finish-account}.html`, `backend/auth_google.py`, `backend/auth_recovery.py`, `backend/legal.py`, their tests | `backend/main.py` (env/session/signup/login/me regions), `backend/tests/conftest.py`, `frontend/scripts/api.js` |
| **FAMILY** (steps 3b + 4) | `backend/family.py`, `backend/drivelog.py`, `backend/billing.py`, `frontend/{parent,checkout}.html`, new `frontend/{enroll,join,contract}.html`, `frontend/scripts/parent_topics.js` (claims only), tests incl. updating `test_billing.py` / `test_smoke_e2e.py` for the new purchase flow | `backend/main.py` (btw_drives region → move to drivelog.py, `_require_track`), `backend/tests/conftest.py` (helpers), `frontend/dashboard.html` |
| **RECORDS** (step 5) | `backend/records.py`, `backend/certificates.py`, `backend/retention.py`, `backend/admin_unlock.py`, `backend/compliance/audit.py`, new `frontend/admin-*.html` pages, `frontend/certificate.html`, tests | `backend/main.py` (`delete_my_account`, `export_my_data`, `init_db` FKs), `frontend/dashboard.html` |
| **ENGINE** (step 2) | `backend/compliance/assessments.py`, `backend/compliance/quiz.py`, `backend/compliance/timer.py` (daily cap), `frontend/lesson.html`, `frontend/read.html`, new `frontend/assessment.html`, `frontend/scripts/compliance/*`, tests | `backend/main.py` (`complete_lesson`, router wiring), `backend/compliance/config.py` |
| **BANK-A** | `backend/compliance/assessment_bank/m01.json` … `m06.json` | — |
| **BANK-B** | `backend/compliance/assessment_bank/m07.json` … `m12.json` | — |
| **CONTENT-M1** | Module 1 inside `frontend/scripts/curriculum.js` and `curriculum_es.js`, `backend/compliance/curriculum_minutes.json`, `backend/compliance/curriculum_outline.js` | `scripts/*.js` build tools (run, don't rewrite) |
| **CONTENT-REST** | Modules 2–12 inside the same two curriculum files | same |

`backend/provider_info.py` (provider identity, `/api/provider`) and
`backend/mailer.py` (`send_email`) already exist. Use them; do not fork them.

## Shared decisions (already made, do not relitigate)

- **Who's who.** The **parent** (eligible PT instructor) is the account
  holder, signs the contract and pays. The **teen** has their own account,
  linked to the parent's enrolment by an invite code. A teen account
  without a linked, active enrolment cannot open course content.
  Roles stay `teen | parent | admin` in `users.role`.
- **Graded vs practice.** The graded tests are the **module assessments**
  (one per module, 12) and the **final exam**. They are served by the
  server from `assessment_bank/`, never ship answers to the browser and never
  reveal the correct answer. Chapter quizzes in `curriculum.js` are formative
  **knowledge checks**: feedback is allowed, they still gate chapter
  completion at 70 %.
- **Assessment rules (16 TAC §84.501(d) safe harbor, POI mastery 70 %).**
  Module 1 test = 20 questions; modules 2–12 = 10 questions; final = 30
  questions drawn across all modules. Pass = ≥ 70 % (i.e. fail = > 30 %
  wrong). Each retake draws **questions the student has not seen** in that
  module's earlier attempts. After a failed module test the student must
  review the module before retesting (re-open its chapters; each chapter's
  knowledge check passed again). **3 failed attempts of the same test →
  course failed** (state recorded, audit-logged, enrolment ends; refund rules
  apply). Module N+1 opens only after module N's test is passed.
- **Refund policy (decided 2026-12-15).** Full refund on request within 14
  days of enrolment if the course is not finished. After 14 days: refund for
  the classroom hours not completed, pro rata, less no admin fee. Refunds paid
  within 30 days. Plus the statutory right: full refund if cancelled before
  midnight of the **3rd business day** after the contract is signed (EC
  §1001.401). Price $29 one-time.
- **Enrolment gate.** `provider_info.enrollment_open()` is False until the
  TDLR licence number env var is set. While False, contract signing and
  checkout return 409 `enrollment_not_open` and the UI says enrolment opens
  after TDLR approval. Dev/test can set `GOODLANE_TDLR_LICENSE` to test.
- **Production fails closed.** AUTH changes the default of `APEX_ENV` to
  `production`; local dev and tests set `APEX_ENV=development` explicitly
  (`conftest.py` does it). `mailer.py` already assumes that default.
- **Pre-approval advertising** (TAC §84.80(e)): no public promotion of the
  name before licensing. CLEANUP does not add marketing; the landing page
  states enrolment opens after TDLR approval.

## Interfaces

### `backend/family.py` (FAMILY)
```python
def get_enrollment_for_teen(c, teen_user_id: int) -> dict | None
# keys: id, status ('draft'|'signed'|'active'|'cancelled'|'refunded'|'failed'|'completed'),
#   parent_user_id, teen_user_id, student_legal_first, student_legal_middle,
#   student_legal_last, student_suffix, student_dob ('YYYY-MM-DD'),
#   student_sex (str|None), student_address_line1, student_address_line2,
#   student_city, student_state, student_zip, student_phone, student_email,
#   signed_at, contract_version, start_date, end_date (course deadline)
def get_instructor_for_teen(c, teen_user_id: int) -> dict | None
# keys: parent_user_id, legal_first, legal_last, legal_name, dl_number, dl_state,
#   relationship, pt_designation_number (str|None), eligibility_attested_at
def teens_for_parent(c, parent_user_id: int) -> list[int]
def is_parent_of(c, parent_user_id: int, teen_user_id: int) -> bool
def set_enrollment_status(c, enrollment_id: int, status: str, reason: str) -> None  # audit-logged
```
`billing.allowed_tracks(c, user_id)` returns `{"teen"}` for a teen linked to
an `active` enrolment, `{"parent"}` for that enrolment's parent, nothing
otherwise (admins bypass in `_require_track` as today).

### `backend/compliance/assessments.py` (ENGINE)
```python
MODULE_COUNT = 12
def module_assessment_passed(c, user_id: int, module_num: int) -> bool
def final_exam_status(c, user_id: int) -> dict   # {passed, best_pct, attempts, passed_at}
def course_failed(c, user_id: int) -> bool
def assessment_history(c, user_id: int) -> list[dict]
# each: {kind:'module'|'final', module_num|None, attempt_no, started_at,
#        submitted_at, score_pct, passed, questions:[{id, choice, correct}]}
```
ENGINE calls `family.set_enrollment_status(c, enr_id, 'failed', ...)` on the
third failure when an enrolment exists (import inside the function, tolerate
`ImportError`/None).

### Assessment bank files (BANK-A / BANK-B write, ENGINE reads)
`backend/compliance/assessment_bank/mNN.json`, one per module (`m01` … `m12`):
```json
{
  "module": 1,
  "title_en": "…", "title_es": "…",
  "questions": [
    {
      "id": "M01-001",
      "chapter": "1.2",
      "en": {"q": "…", "options": ["…", "…", "…", "…"]},
      "es": {"q": "…", "options": ["…", "…", "…", "…"]},
      "correct": 2,
      "explanation_en": "…", "explanation_es": "…",
      "source": "Texas Driver Handbook DL-7 ch. 4 / Transp. Code §545.351"
    }
  ]
}
```
Pool sizes: **module 1 ≥ 60**, **modules 2–12 ≥ 30 each** (3 attempts of
fresh questions). 3–4 options, exactly one correct, correct position
varied, no "all of the above", no trick wording, Texas-accurate. Explanations
are stored for staff review only. ENGINE never sends `correct` or
`explanation_*` to the browser.

### Certificates & records (RECORDS)
```python
# backend/certificates.py
def learner_half_eligible(c, teen_user_id) -> dict   # {eligible: bool, missing: [str]}
def license_half_eligible(c, teen_user_id) -> dict
# backend/records.py
def student_file(c, teen_user_id) -> dict  # everything TDLR can ask for, one JSON
```
Module One half: module 1 test passed + ≥ 360 credited minutes in module 1
chapters + module 1 chapters complete. Licence half: all chapters complete +
all 12 module tests + final passed + ≥ 1,440 credited minutes total + not
failed (+ in-car requirements as researched against the TDLR FAQ).

### Driving log (FAMILY)
Entries have `category` ∈ `instruction` (7 h), `observation` (7 h),
`practice` (30 h, of which ≥ 10 h `is_night`). Totals 44 h. Only the linked
parent creates, edits or signs entries; edits keep history; nothing is
hard-deleted (void with reason). DES150N-style export for the 30 practice h.

## Ownership of the follow-up
After all workstreams finish, the coordinator merges, re-runs
`scripts/build_answer_keys.js` and `scripts/sync_curriculum_minutes.py`,
runs every test suite, rewrites `docs/application-packet/` to match the
code, and updates the test counts in `CLAUDE.md`.
