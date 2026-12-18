# Course description and cover letter (DRAFT)

**Status: draft, not filed.** This packet has not been submitted to TDLR. The course is
not approved, the provider does not hold a TDLR licence, and no enrolment or payment is
taken. Facts below describe the code as of 2026-12-16; open items are in `README.md`.

---

## 1. Provider

Taken from `backend/provider_info.py: provider()`. Blank items are not yet set.

| Item | Value |
|---|---|
| Legal name | Munawar Limited Company |
| Brand (assumed name) | Goodlane. The DBA filing is not recorded yet (`GOODLANE_DBA` unset). |
| TDLR provider licence number | Pending (`GOODLANE_TDLR_LICENSE` unset) |
| Business address, phone | Not yet set |
| Owner / owner's designee (prints on certificates) | Not yet set |
| Website | https://goodlanedriving.com |
| Support | support@goodlanedriving.com, Monday–Friday 9 a.m.–5 p.m. Central |
| Privacy | privacy@goodlanedriving.com |
| TDLR complaint contact shown to students | P.O. Box 12157, Austin, TX 78711; 1-800-803-9202; 512-463-6599; fax 512-463-9468; tdlr.texas.gov/help (`TDLR_COMPLAINT_CONTACT`) |

---

## 2. Course at a glance

| Item | Value | Source |
|---|---|---|
| Delivery | Online classroom phase of the Parent-Taught Driver Education (PTDE) program; in-car phase by the parent-instructor | `backend/billing.py: PLAN`, `backend/drivelog.py` |
| Students | Ages 14–17 at enrolment (teen accounts from 14; under-13 sign-ups refused) | `backend/family.py`, `backend/main.py: _age_gate` |
| Language | English and Spanish throughout | `curriculum.js`, `curriculum_es.js` |
| Structure | 12 modules, 70 chapters | `curriculum-table-of-contents.md` |
| Classroom time | Chapter floors total 2,400 minutes (Module 1: 420); certificate requires at least 1,440 credited minutes (Module 1 half: 360) | Specification 02 |
| Instructional content | 1,749.0 min measured content, floors 1,590 min (all floors ≤ measured content; Module One 385 min) | Specification 02 §7 |
| Graded tests | 12 module tests (Module 1: 20 questions; others: 10) and a 30-question final; 70 % to pass; 3 failures of the same test fail the course | Specification 03 |
| Banks | 469 questions, English and Spanish | `sample-question-bank.md` |
| Required videos | TDLR "Flashing Lights" (11.4); TPWD "Never Happens" (11.6) | `curriculum-table-of-contents.md` §2 |
| In-car | 7 h instruction, 7 h observation, 30 h practice (10 h at night), logged and certified by the parent | `backend/drivelog.py` |
| Price | $29, one time | `backend/billing.py: PLAN` |

---

## 3. Enrolment sequence (as built)

1. The parent creates an account (18 or older; email verification required before
   signing) and accepts the Terms and Privacy Policy (`backend/legal.py`).
2. The parent completes the instructor profile: legal name, relationship, Texas driver
   licence, optional PT designation number, and the eligibility attestations of
   Educ. Code §1001.112(b) (`family.py: ATTESTATIONS`, `DESIGNEE_ATTESTATIONS`).
3. The parent enters the student's legal name, date of birth, sex and address
   (`enrollments`).
4. The parent signs the enrolment contract (version `PTDE-2026-12-16.1`) by typing their
   legal name; only a parent or legal guardian may sign (`CONTRACT_SIGNER_RELATIONSHIPS`).
   The full text and its SHA-256 are stored and a copy is emailed (§84.82)
   (`family.py: sign`); without an email key configured the copy is recorded as not
   sent and the parent is told.
5. The parent pays $29 (`billing.py`); the enrolment becomes `active`.
6. The parent gives the student a one-time code (valid 7 days); the student creates an
   account and joins by confirming their date of birth (`family.py: join`).
7. The student takes the course; the parent keeps the driving log and, at the end,
   signs the certificate halves (Specification 04 §7).

**Pre-approval gate.** Steps 4 and 5 are refused until a TDLR licence number is
configured (`provider_info.py: enrollment_open`). The public site says approval is
pending and enrolment opens after approval (`frontend/index.html`). No payment processor
is connected: the simulated provider works only in development, and production returns
503 (`billing.py`).

---

## 4. How the course meets the rules

| Rule | Control | Document |
|---|---|---|
| 16 TAC §84.501: identity validation | Personal validation questions, 90 s, lockout above 30 % wrong | 01 |
| 16 TAC §84.501: time on task, active participation, daily limit | Server-side timer, floors, wall-clock limit, idle/hidden pause, daily cap, breaks | 02, 05 |
| 16 TAC §84.501: comprehension, records of every question and answer | Knowledge checks, server-graded tests, attempt records | 03 |
| Educ. Code §1001.109 (CSEA), POI-DE 11.1.5 | Required videos in 11.4 and 11.6 | 03, TOC |
| POI-DE content | Topic-by-topic mapping with gaps | `poi-de-coverage-matrix.md` |
| 16 TAC §84.81 records; 3-year retention | Student file, hash-chained audit log, closure instead of deletion, guarded purge | 04 |
| 16 TAC §84.82 contract | Stored signed contract, copy by email | 04 §3, this §3 |
| 16 TAC §84.43, §84.50; Educ. Code §1001.055, §1001.355 (certificates) | DEE-964 numbering, control number, duplicates, voids, inventory, Versa export | 04 §7 |
| 16 TAC §84.48 (deaf / hard of hearing), ADA | Text-based course; accommodation requests | 06 |

---

## 5. Refunds (contract §7; `family.py: compute_refund`)

1. Cancellation within 3 business days of signing (Texas holidays excluded): full
   refund, unless the course was completed or failed (Educ. Code §1001.401(1)).
2. Within 14 days of enrolment, course not completed or failed: full refund.
3. Otherwise, pro rata by classroom minutes not completed out of 1,440, with no
   administrative fee.
4. Refunds are due within 30 days; staff record payment with a proof reference
   (`admin_mark_paid`).

The public refund page (`frontend/refunds.html` §4) says rules 1–3 apply after a failed
course; the code applies only rule 3. One of them must be corrected (README, Known gaps).

---

## 6. Signature

Representative name and title: ______________________

Signature: ______________________ Date: ____________

Not to be signed until the items in `README.md` "Known gaps" marked as blocking are
resolved.
