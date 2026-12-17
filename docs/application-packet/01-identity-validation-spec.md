# Specification 01: Identity at enrolment and personal validation during the course

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: describes the code as of 2026-12-16. Anything not built is under "Known gaps".

---

## 1. Rules this document answers

| Requirement | Source | Section |
|---|---|---|
| Reasonable effort to verify the student's identity at enrolment | 16 TAC §84.500(e) | §2 |
| The person taking the course is the enrolled student; participation, not just presence | Educ. Code §1001.2043(a)(3) | §3, §4 |
| Personal-validation questions: at least one per unit, 90-second response window, more than 30 % wrong → lockout | 16 TAC §84.501(c) (safe harbor) | §3, §4 |
| Validation questions and answers kept as records | 16 TAC §84.501(e), §84.81 | §5 |
| Student's legal name on the certificate matches the enrolment | 16 TAC §84.43(b)(5); TDLR certificate FAQ | §2.3 |

---

## 2. Identity at enrolment

### 2.1 The parent (account holder, instructor, signer)

Implemented in `backend/main.py` and `backend/family.py`.

- Account by email + password (`main.py: signup`; PBKDF2-SHA256, 600,000 iterations by
  default, `main.py: hash_password`) or Google sign-in (`backend/auth_google.py`, ID
  token signature and nonce checked in `validate_id_token`).
- Age gate: a parent account must be 18 or older (`main.py: _age_gate`).
- Email must be verified before the contract can be signed (`family.py: sign` →
  `_email_verified`; verification links from `backend/auth_recovery.py`).
- Instructor profile (`family.py: save_instructor`, route `POST /api/family/instructor`):
  legal first and last name, relationship to the student (parent, stepparent, foster
  parent, legal guardian, grandparent, step-grandparent, or designee, per Educ. Code
  §1001.112(b)(1)), driver licence number and state, optional TDLR parent-taught
  designation/receipt number, and one attestation per statutory condition
  (`family.py: ATTESTATIONS`, `DESIGNEE_ATTESTATIONS`), stored with the attestation
  version, time, IP and browser.
- The typed signature on the contract must equal the legal name in the profile
  (`family.py: sign`, error `typed_name_mismatch`).

What is **not** done: no check of a government ID document, no check of the parent's
licence against DPS records, and the designation/receipt number is optional and not
verified (open question for TDLR).

### 2.2 The student

- The parent enters the student's full legal name, date of birth, sex, mailing address
  and phone on the enrolment (`family.py: create_enrollment`, `EnrollmentIn`). The
  student must be 14 to 17 (`STUDENT_MIN_AGE`, `STUDENT_MAX_AGE`).
- The student creates their own account (teen accounts must be at least 14,
  `main.py: _age_gate`) and links it to the enrolment with a single-use invite code
  from the parent (`family.py: create_invite`, `join`):
  - 10 characters, stored only as a SHA-256 hash, expires after 7 days, revoked when a
    new code is issued or the enrolment is cancelled;
  - the student account's date of birth must equal the enrolment's date of birth, or
    the link is refused (`dob_mismatch`, audit-logged);
  - at most 10 failed code attempts per hour per account.
- A parent account cannot take the student course: student routes require a `teen`
  account on an active enrolment (`main.py: _require_track`,
  `backend/billing.py: allowed_tracks`).

### 2.3 Name on the certificate

The DEE-964 uses the student's legal name and date of birth from the enrolment, not
from the account profile (`backend/certificates.py: _common_missing`, `_snapshot`).

---

## 3. Personal-validation questions during the course

Implemented in `backend/compliance/identity.py`; client in
`frontend/scripts/compliance/identity.js`.

### 3.1 Set-up
- The student picks at least 5 (at most 10) of 25 prompts (`CURATED_PROMPTS`) and
  answers them on `frontend/identity-setup.html` (route `POST /api/compliance/identity/seed`).
  The page shows the prompts in English or Spanish.
- Answers are stored normalised (trimmed, lower-case, single spaces;
  `normalize_answer`), not hashed, so staff can read what was stored when reviewing a
  record. They are excluded from the student's own data export
  (`backend/records.py: identity_record(include_answers=False)`).
- Answers can be set once. A second set-up returns 409 (`identity_already_seeded`), so
  the challenge history and the wrong-answer count cannot be reset by re-seeding.

### 3.2 When a question is asked (`identity.py: next_challenge`)
The server decides; the browser asks on chapter entry (`identity.js: maybeChallenge`).
- The **first chapter a student opens in each module always gets a question**, so each
  of the 12 modules has at least one.
- Other chapters get one with 30 % probability.
- At most one question per student per chapter.
- An unanswered question is served again on any chapter until answered; closing the tab
  does not avoid it.

### 3.3 Answering (`identity.py: check`)
- The 90-second window (`IDENTITY_RESPONSE_SECONDS = 90`) is measured on the server
  from the time the question was issued. A late answer counts as wrong.
- An answer is correct only if its normalised form equals the stored answer.
- The dialog shows the time left and announces it to screen readers (`aria-live`).

### 3.4 Effect on the course
- While a question is pending, **no time is credited** (`timer.py:
  apply_participation_rules`) and no chapter can be completed (`main.py:
  complete_lesson`, `identity_check_pending`).
- The last chapter of a module cannot be completed until the student has answered at
  least one validation question in that module (`identity.module_validated`,
  `identity_check_required`).

---

## 4. Lockout

Implemented in `backend/compliance/lockouts.py`.

- After each answer, the server counts all of the student's answered questions. When
  there are at least 10 (`IDENTITY_WARMUP_MIN_TOTAL`) and more than 30 % are wrong
  (`IDENTITY_WRONG_RATE_LOCKOUT = 0.30`), `open_lockout(user, "identity_validation_threshold")`
  opens a lockout.
- While a lockout is open, a middleware (`make_lockout_middleware`) returns HTTP 423 for
  every API call except the student's own status, data export, sign-out, health and
  public config (`LOCKOUT_ALLOWLIST_EXACT`). Account deletion is not allowed while
  locked. The browser redirects to `frontend/lockout.html`
  (`frontend/scripts/compliance/lockout.js`).
- Only staff can close a lockout, with notes:
  - web: `POST /api/admin/lockouts/{id}/close` (page `frontend/admin-lockouts.html`);
  - command line: `python -m backend.admin_unlock unlock <email> --reason "..."`. In
    production it refuses unless `--production` is given and the reason is at least
    15 characters (`backend/admin_unlock.py`).
- Opening and closing are audit-logged (`lockout_opened`, `lockout_closed`) with who
  closed it and why.
- The same lockout is opened by a second wrong answer on a multimedia comprehension
  gate (`multimedia.py: post_view`); no clips are registered today (Specification 03).

---

## 5. Records

| Record | Table / event | Retention |
|---|---|---|
| Prompts chosen and normalised answers | `identity_questions` | kept with the student file; no deletion while records exist (`backend/retention.py: install_delete_guards`) |
| Every question asked, when, answer time (client and server), correct or not | `identity_challenges` (`retain_until` = 3 years) | 3 years |
| Set-up, asked, answered (incl. `timed_out`, `server_ms`) | `audit_events`: `identity_seeded`, `identity_q_asked`, `identity_q_answered` | hash-chained, never purged |
| Lockouts | `lockouts` + `lockout_opened` / `lockout_closed` events | kept with the student file |

All of it appears in the staff student file (`backend/records.py: student_file`,
section `identity_validation` and `lockouts`).

---

## 6. Known gaps

1. **Set-up is not reachable from the course.** No page links to
   `identity-setup.html`, and enrolment does not require it. A student who never sets
   up receives no questions (`next_challenge` returns 409, which the client ignores) and
   is then blocked at the last chapter of Module 1 with "Answer your identity check
   first" and no link to set-up. Set-up must become a required step after the student
   joins.
2. **Spanish.** The challenge dialog shows the prompt text the server sends, which is
   English only (`CURATED_PROMPTS`), even for Spanish-language students.
3. **Lifetime counter.** The 30 % rate is computed over the student's whole history, so
   after staff close a lockout, the next answer can re-open it. There is also a warm-up:
   no lockout is possible before 10 answered questions. Both are design choices to
   confirm with TDLR.
4. **No correction path.** Answers cannot be changed (re-seeding is refused) and no staff
   tool exists to correct a mistyped answer with a recorded reason.
5. **Fixed 90-second window.** There is no per-student extension for a disability
   accommodation (Specification 06).
6. **No document check** of the student's or parent's identity, and the parent's TDLR
   designation/receipt number is optional and unverified (open question).
7. Identity tables set `retain_until` at 3 × 365 days, one day less than the 3 years +
   1 day used elsewhere (`identity.py: RETENTION_DAYS`). Records are not purged early
   in practice, because the purge runs per student from the last transaction
   (Specification 04), but the value should be aligned.
