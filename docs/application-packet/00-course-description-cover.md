# Course description and cover letter (DRAFT)

**Status: draft, not filed.** The provider application has not been submitted to TDLR, the
provider does not hold a TDLR licence, and no enrolment or payment is taken. Facts below
describe the code as of 2026-12-19; open items are in `README.md`.

---

## 1. Provider

Taken from `backend/provider_info.py: provider()`, which reads them from the hosting
environment. "Copy from the filing" means the value must match the Versa application letter
for letter before this letter is signed.

| Item | Value |
|---|---|
| Legal name | Munawar Limited Company |
| Brand (assumed name) | Goodlane. Copy the assumed name exactly from the Secretary of State filing (`GOODLANE_DBA`) |
| TDLR provider licence number | Pending (`GOODLANE_TDLR_LICENSE` unset) |
| Business address, phone | Copy from the filing (`GOODLANE_ADDRESS`, `GOODLANE_PHONE`) |
| Owner / owner's designee (prints on certificates) | Copy from the filing (`GOODLANE_OWNER_NAME`) |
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
| Structure | 12 modules, 73 chapters | `curriculum-table-of-contents.md` |
| Classroom time | Chapter floors total 1,590 minutes (Module 1: 385); certificate requires at least 1,440 credited minutes (Module 1 half: 360). At most 2 hours count per day | Specification 02 |
| Instructional content | 1,755.8 min measured content against 1,590 min of floors (Module One: 397.7 against 385) | Specification 02 §7 |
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
4. The parent signs the enrolment contract (version `PTDE-2026-12-19.1`) by typing their
   legal name; only a parent or legal guardian may sign (`CONTRACT_SIGNER_RELATIONSHIPS`).
   The full text and its SHA-256 are stored and a copy is emailed (§84.82)
   (`family.py: sign`); without an email key configured the copy is recorded as not
   sent and the parent is told.
   The contract and the enrolment page tell the parent, before the course starts, to apply
   for TDLR's parent-taught instructor designation and read the Parent Taught Program Guide
   (§84.50(a)), and state the daily limit and each party's roles and responsibilities.
5. The parent pays $29 by card (`billing.py`, `payments_stripe.py`); the enrolment becomes
   `active`.
6. The parent gives the student a one-time code (valid 7 days); the student creates an
   account and joins by confirming their date of birth (`family.py: join`).
7. The student takes the course; the parent keeps the driving log and, at the end,
   signs the certificate halves (Specification 04 §7).

**Pre-approval gate.** Steps 4 and 5 are refused until a TDLR licence number is
configured (`provider_info.py: enrollment_open`). Until then the public home page is only
the "Driving School Coming Soon" notice with a phone number and an email address, and no
provider name, prices, courses or sign-up (16 TAC §84.80(d)-(e); `backend/prelaunch.py`,
`frontend/coming-soon.html`). The marketing, plan and sign-up pages redirect to it. Payments
use Stripe once its keys are set (`payments_stripe.py`); without them production refuses
payment (503).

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
   refund, always, even if the student has started, finished or failed the course
   (Educ. Code §1001.401(1)).
2. Within 14 days of enrolment, course not finished: full refund. A course that ended
   after three failed attempts at a test is not finished.
3. Otherwise, pro rata by classroom minutes not completed out of 1,440, with no
   administrative fee.
4. Refunds are due within 30 days; staff record payment with a proof reference
   (`admin_mark_paid`).

The public refund page (`frontend/refunds.html`), the contract and the code apply the same
rules (`backend/tests/test_refunds.py`).

---

## 6. Signature

Representative name and title: ______________________

Signature: ______________________ Date: ____________

Not to be signed until every item in `README.md` section A is ticked.
