# Specification 04: Student records, certificates, and retention

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: describes the code as of 2026-12-16. Anything not built is under "Known gaps".

---

## 1. Rules this document answers

| Requirement | Source | Section |
|---|---|---|
| Records available to TDLR on request; released only to TDLR, a peace officer, a court, or with written consent | 16 TAC §84.81(a), (h) | §4, §5 |
| Keep each student's records at least 3 years from the last transaction | 16 TAC §84.81(b); TDLR certificate FAQ | §6 |
| Daily attendance including make-up | 16 TAC §84.81(c) | §3 |
| Copy of the DE-964 in the student file | 16 TAC §84.81(d) | §7 |
| Classroom record (provider, student, dates, topics, grades, instructor) and in-car record | 16 TAC §84.81(f) | §3, §4 |
| Report each certificate half within 15 calendar days | 16 TAC §84.81(g); Versa upload guide | §7.5 |
| Every question and answer; time per unit and in total | 16 TAC §84.501(e) | §3 |
| Enrolment contract kept; copy to the parent | 16 TAC §84.82(a)–(c) | §3, cover letter §5 |
| Payment records | 16 TAC §84.200(f) | §3 |
| DEE-964: serial order, one control number for both halves, duplicates, voids, reconciliation, unaccounted certificates reported within 15 working days, TDLR complaint contact on the front, parent-instructor signature | 16 TAC §84.43, §84.50(c); Educ. Code §1001.055, §1001.355; TDLR certificate FAQ | §7 |
| Proof-of-completion submission method | Educ. Code §1001.2043(a)(1) | §7 |

---

## 2. Storage

- SQLite in WAL mode, one file (`backend/apex.db`, never committed to source control).
- Every table created for the parent-taught build that holds a student record has a
  `retain_until` column (creation + 3 years + 1 day) and no `ON DELETE CASCADE` to
  users. Older tables that still declare a cascade are protected by the delete guards
  in §6.1.
- Record-changing actions write an audit event through
  `backend/compliance/audit.py: log_event`; no code writes `audit_events` directly.

---

## 3. What is recorded

| Area | Tables | Written by |
|---|---|---|
| Enrolment and student identity | `enrollments` (legal name, DOB, sex, address, phone, dates, status), `enrollment_invites` (hashed codes) | `backend/family.py` |
| Parent-instructor | `instructor_profiles` (legal name, relationship, DL number/state, optional PT designation number, attestations with version/time/IP) | `family.py: save_instructor` |
| Contract | `contract_signatures`: full contract text, SHA-256, version, language, typed name, consent, time, IP, browser, email-copy outbox id and status | `family.py: sign` |
| Terms and privacy acceptance | `legal_acceptances` (document, version, time, IP, browser) | `backend/legal.py` |
| Payments, refunds | `payments`, `refunds` (basis, minutes credited, amount, due date, paid date, proof reference) | `backend/billing.py: record_payment`, `family.py: cancel`, `admin_mark_paid` |
| Classroom time per chapter, per day | `chapter_seconds`, `daily_instruction`, `completed_lessons` | `backend/compliance/timer.py`, `main.py: complete_lesson` (Specification 02) |
| Knowledge checks, graded tests | `quiz_responses`, `assessment_attempts`, `assessment_items`, `assessment_reviews`, `assessment_resets`, `course_failures` | Specification 03 |
| Identity validation, lockouts | `identity_questions`, `identity_challenges`, `lockouts` | Specification 01 |
| Multimedia gate | `clip_views` (empty: no clips registered) | Specification 03 |
| In-car log | `drive_log_entries` (category instruction / observation / practice, date, times, minutes, night, DES150N skills, supervisor name, DL number and 21+/1-year attestations, certification), `drive_log_revisions` (snapshot after every create / edit / void / certify, with reason) | `backend/drivelog.py` |
| Completion | `course_completions` (Module One and full course; evidence snapshot at completion) | `backend/certificates.py: sync_course_completions` |
| Certificates | `certificate_batches`, `certificate_numbers`, `certificate_signatures`, `certificates`, `certificate_holds`, `versa_exports` | §7 |
| Contact messages (may hold a refund request or complaint) | `contact_messages` (3 years + 1 day) | `backend/contact.py` |
| Outgoing email | `email_outbox` (sent / failed / not_sent) | `backend/mailer.py: send_email` |
| Everything above, as events | `audit_events` | §4 |

### In-car log rules (`backend/drivelog.py`)
- Only the linked parent of an active (or completed) enrolment creates, edits, voids or
  certifies entries; the student can read them (`_enrollment_for`, `_writable`).
- Edits require a reason and keep every prior version; nothing is hard-deleted: entries
  are voided with a reason.
- Practice entries require the supervisor's name and the 21+ / licensed-1-year
  attestations (`_validate`).
- Totals (`compute_totals`): 7 h instruction, 7 h observation, 30 h practice with at
  least 10 h at night; instruction and practice count at most 2 h per day
  (DES150N / DE-005-1).
- The parent certifies entries by typing their legal name (`certify`).
- Exports: DES150N-style CSV of the 30 practice hours (`GET /api/drivelog/export/practice.csv`)
  and a full CSV (`/api/drivelog/export/full.csv`).

---

## 4. Audit log (`backend/compliance/audit.py`)

- `log_event` appends a row and chains it: `row_hash = SHA-256(prev_hash | user_id |
  event_type | lesson_id | payload | occurred_at)`. It takes SQLite's write lock
  (`BEGIN IMMEDIATE`) when the caller has no transaction, so two writers cannot chain
  from the same row; a `UNIQUE` index on `prev_hash` makes the database refuse a fork.
- Triggers make the table append-only: any `UPDATE` or `DELETE` on `audit_events` is
  aborted (`trg_audit_events_no_update`, `trg_audit_events_no_delete`).
- `verify_chain` recomputes every hash and reports the first broken row. Staff run it
  through `GET /api/admin/audit/verify` (admin only).
- The development-only routes that could write arbitrary events
  (`/api/compliance/_debug/...`) are mounted only when `APEX_ENV=development`; an unset
  `APEX_ENV` counts as production (`backend/main.py`).

---

## 5. Producing a student's file

`backend/records.py: student_file` assembles, in one JSON document, everything listed in
§3 for one student and their parent-instructor: provider name, licence number and
address; student account and closure record; enrolment(s); contract signatures; the
instructor profile; payments, refunds, legal acceptances; classroom record (time and
completion per chapter, with the floor); daily attendance; knowledge-check answers; every
graded attempt with each question, choice and correctness; identity validation
(including stored answers); lockouts; multimedia checks; the driving log with revisions;
completion records; certificates and signatures; holds; and the audit events of the
student and the parent.

Access (admin accounts only):
- `GET /api/admin/students?q=` search; `GET /api/admin/students/{id}/file` (JSON,
  `?download=1` for a file); `GET /api/admin/students/{id}/file.html` (printable);
  page `frontend/admin-student.html`.
- Every view is audit-logged as `student_file_viewed` under the staff member's id
  (§84.81(h) release record).

The student's own copy: `GET /api/me/export` (Settings → "Download my data") returns
their records without the stored identity answers (`records.self_export_extras`) and is
logged as `data_exported`.

---

## 6. Retention and closure (`backend/retention.py`)

### 6.1 No early deletion
- `install_delete_guards` rebuilds, at every start-up, a `BEFORE DELETE ON users`
  trigger that aborts deleting any user who still has a row in any student-record table,
  so the older `ON DELETE CASCADE` declarations can never fire. The same guard protects
  `identity_questions` while challenge history refers to them.
- `backfill_retain_until` fills `retain_until` on every student-record table from each
  row's own timestamp.

### 6.2 Account closure instead of deletion
`POST /api/me/delete` (password, or a fresh Google sign-in + email, plus typing
`DELETE`) calls `close_account`, which:
- audit-logs the request first (if that write fails, nothing is closed);
- erases data no rule requires (games, XP/progress, settings, simulator drives, practice
  drills, spaced-repetition history, sessions);
- seals the login identity (email, name, DOB, role) in `account_closures`, replaces the
  login email, removes the password and Google link, and signs out every session;
- keeps every required record, with the legal name still in the enrolment;
- sets `purge_after` = last transaction + 3 years + 1 day (`last_transaction_at`).

### 6.3 Purge
- `run_purge` deletes only closed accounts whose last transaction is more than
  3 years + 1 day ago. Dry run by default.
- A daily background job runs it (`start_daily_job`), still as a dry run unless
  `GOODLANE_RETENTION_PURGE=1`.
- Staff: `GET /api/admin/retention/status`, `POST /api/admin/retention/purge`
  (a real run needs `dry_run=false` and `confirm="PURGE"`). Runs are recorded in
  `retention_runs`.
- `audit_events`, the certificate number inventory and the exports log are never purged.

---

## 7. Certificates (DEE-964)

Implemented in `backend/certificates.py`; parent page `frontend/certificate.html`,
staff page `frontend/admin-certificates.html`.

### 7.1 Eligibility
- **Learner (Module One) half** (`learner_half_eligible`): every Module 1 chapter
  complete, at least 360 credited minutes in Module 1, Module 1 test passed, course not
  failed, active enrolment, instructor DL number on file, student legal name, DOB and
  sex (M/F, required by Versa) on file.
- **Driver licence half** (`license_half_eligible`): all chapters complete, at least
  1,440 credited minutes, all 12 module tests and the final exam passed, course not
  failed, plus the in-car log: 7 h instruction, 7 h observation, 30 h practice with
  10 h at night, an in-car completion date, and every active entry certified by the
  parent.

### 7.2 Signing and issuing (`sign_and_issue`, route `POST /api/certificates/sign`)
- Only the linked parent-instructor can sign; they type their legal name and accept a
  bilingual statement that the certificate is a government record (Penal Code §37.01)
  (`CONSENT_TEXT`). Name, time, IP and browser are stored in `certificate_signatures`.
- Issue runs in a write transaction so numbers cannot be taken out of order. The first
  half issued takes the **lowest unissued number** (`_next_number`); the second half uses
  the **same control number** (`student_control_number`).
- Duplicates take a new number, show the original's number, and supersede it; a reason
  is required. Transfers (Module One only for parent-taught) are supported.
- If no number is available the signature waits (`pending_numbers`) and staff issue
  pending ones in order once numbers are imported (`issue_pending`).
- A certificate may be withheld only for an unpaid obligation (`place_hold`,
  `HOLD_REASON = "unpaid_obligation"`; Educ. Code §1001.355).
- The rendered certificate (`render_certificate_html`) shows the TDLR complaint contact
  (`backend/provider_info.py: TDLR_COMPLAINT_CONTACT`), the "Driver Education Provider"
  and "Parent Taught Course" boxes, the provider's licensed name and licence number, and
  the parent's name, DL number, relationship and electronic signature.

### 7.3 Inventory (`import_range`, `inventory_report`, `void_number`)
- Staff import purchased number ranges (6–8 digits). The report shows purchased,
  issued, unissued and void counts and flags: unissued numbers below the highest issued
  number (unaccounted, to report within 15 working days), issued numbers without a
  certificate, certificates without an inventory number, and numbers outside their batch.
- An unissued number can be voided only as `NI` with a reason; an issued certificate is
  voided with `DU`, `NI`, `OS` or `TR` (`void_certificate`).

### 7.4 Delivery
- The parent and the student can view and print the certificate
  (`GET /api/certificates/{id}/document`).
- Email delivery exists but is **off** unless `GOODLANE_CERT_EMAIL=1`
  (`email_enabled`), pending TDLR's answer on whether email delivery is allowed.

### 7.5 Reporting to TDLR (Versa)
- `build_versa_export` produces the 21-column CSV in TDLR's template order, one file per
  record type (`FLLO` learner, `FDLO` driver licence), course type `PARENT-TAUGHT`,
  instructor fields = parent's name and DL number. `validate_versa_row` checks each row;
  failing rows are left out and listed, because one bad row makes Versa reject the file.
- File name `<licence#><mmddyyyy>.csv`, then `A`, `B`… for more files the same day
  (`versa_file_name`).
- Upload to Versa is manual: staff download the file and mark it uploaded
  (`mark_export_uploaded`). `overdue_unreported` lists halves and voids issued more than
  15 calendar days ago and not yet reported.

---

## 8. Known gaps

1. **DEE-964 layout not verified.** TDLR sends the electronic template to providers
   privately. `render_certificate_html` reproduces the verified fields, not TDLR's exact
   layout. Also unverified: certificate type code `DEE` (vs `DE`), whether `DU` rows
   carry the new number in `CertNo`, and where unissued-number voids (`NI`) are filed.
   The template must be approved by TDLR before numbers are bought.
2. **Owner / owner's designee name** is not yet in `provider_info.py` (TODO in
   `certificates.py: _snapshot`); the field prints blank. The road-rules and road-signs
   exam score fields are blank: we do not offer the DPS knowledge test.
3. **No TDLR reviewer login.** Records are produced by staff on request (JSON or
   printable HTML). Admin accounts have no second factor.
4. **Classroom record "instructor" field.** We record the parent's certificate signature
   and drive-log certification, but no per-unit initials; who initials the classroom
   record for a parent-taught course is an open question.
5. **Audit log kept indefinitely.** Rows are never purged (doing so would break the
   hash chain). Each row carries a user id, event names, and for sign-in events an IP
   address.
6. **Retention value inconsistency.** `identity_challenges` and `clip_views` set
   `retain_until` to 3 × 365 days, one day less than elsewhere; purges are driven by the
   per-student date in `account_closures`, not by that column.
7. **Enrolment never marked `completed`.** No code sets the status, so the contract's
   "course completed" refund basis is never used (the pro-rata rule gives the same
   result once 1,440 minutes are credited).
8. **Email.** Without `RESEND_API_KEY`, contract copies are recorded as `not_sent` and
   the parent is told (`family.py: sign` returns `email_sent: false`).
