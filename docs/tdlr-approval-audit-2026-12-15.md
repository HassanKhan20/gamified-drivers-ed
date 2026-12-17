# Goodlane — TDLR approval audit (software + course) — 2026-12-15

Scope: everything TDLR can check about the **software and the course** for an
online Parent-Taught Driver Education (PTDE) provider. Business filings (LLC/DBA,
$10k bond, $500 fee, FEIN) are out of scope.

Method: (1) a requirements checklist built from 16 TAC ch. 84, Texas Education
Code ch. 1001, POI-DE (May 2026) and TDLR PT/certificate pages; (2) a read-only
audit of this repo against it, with the most serious findings re-verified by hand.

**This is not a guarantee of approval.** Several rules are ambiguous for online
PT (see "Ask TDLR"), and the mirrors used for rule text lag the official TAC —
pull the current official text before filing.

Legend: ✅ done · ⚠️ partial · ❌ missing · 🟥 a page or packet doc claims something the code doesn't do · ❓ ask TDLR

Citation keys: TAC = 16 Tex. Admin. Code ch. 84 · EC = Tex. Educ. Code ch. 1001 ·
POI = TDLR POI-DE (rev. May 2026) · FAQ = TDLR provider certificate FAQ (Sep 2026) ·
UPL = TDLR Versa certificate-upload guide.

---

## P0 — blockers (TDLR would reject or the course can't legally operate)

### 1. Certificates (DEE-964) — ❌ nothing exists
Required:
- Use TDLR's DEE-964 electronic template unaltered (no logo/colour); template approved before buying numbers (FAQ; descerts page).
- Learner half after Module One (≥ 6 h); driver-licence half at course completion; **both halves share one control number** (TAC §84.43(b), §84.50(c); FAQ).
- Issue in serial order; inventory reconciliation (purchased / issued / unissued); duplicates reference the original number; report unaccounted certificates within 15 working days (TAC §84.43(a)(2); EC §1001.055).
- TDLR complaint contact printed on the front (TAC §84.43(a)(2)(M)).
- Name must match government ID; provider checks "Driver Education Provider" + "Parent Taught Course"; parent signs (digital OK) and adds their DL number (TAC §84.43(b)(5); FAQ).
- Report each half within **15 calendar days** by CSV upload in Versa: `<license#><mmddyyyy>.csv`, course type PARENT-TAUGHT, record types FLLO/FDLO, instructor fields = parent name + DL number, void codes DU/NI/OS/TR; one bad row rejects the file (TAC §84.81(g); UPL).
- Free corrected duplicate; transfer certificate on request (Module One only) (FAQ; TAC §84.43(b)(4)).
- May withhold only for unpaid obligations (EC §1001.355).

Repo: no certificate route, table, template, number inventory, course-completion record, or Versa export. 🟥 `privacy.html:61`, `checkout.html`, `about.html:121`, `plans.html:153`, CSV header `main.py:1309` call the driving-log CSV a "DE-964 export".

### 2. Course time vs content — ❌ Module One too short; content too thin
- Module One must be **≥ 360 min** (POI; TAC §84.50(c)). Repo: Module 1 floors total **200 min** (verified). Chapter 1.1 text claims "Module One covers the first six hours".
- Total floors 2,055 min ✅ (≥ 1,440).
- Using the AMI safe-harbor content-time formula (TAC §84.501: words ÷ 180 + multimedia 90–720 min + 1 min/chart + ≤ 90 s/question), the English course (~34k words, 351 questions, no multimedia) supports roughly **700 min** — about half of the 1,440 a reviewer will look for. Timers alone pad seat time; the content must fill it.
- Breaks: 5 min per instructional hour, max 10 per 2 h (TAC §84.500(b)(1)(B)) — ❌ not tracked.
- PT multimedia cap: ≤ 720 min counts toward classroom hours (TAC §84.51(a)).

### 3. Assessments — ⚠️ can't actually be failed
- Module-end Classroom Progress Assessment, mastery ≥ 70% (POI). AMI safe harbor: bank ≥ 20 Qs for Module One, ≥ 10 per other module; >30% wrong → repeat module, retest with **different** questions; final exam >30% wrong → retest with different questions; **3 failures → course fail**; never reveal the correct answer (TAC §84.501(d)).
- Repo: server grading ✅, but `quiz.py:111` returns `correct_index` (verified), UI reveals the answer, the latest attempt overwrites, answers ship in `curriculum.js`. Final exam = fixed 16 Qs in chapter 10.4. No pools, no different-questions retake, no 3-fail rule. 11 chapters have only 3 questions.
- 🟥 Cover letter claims a 200+ bank with random 30-question finals.

### 4. Parent-as-instructor model — ❌ the teen account is the "parent"
- Eligible instructor (parent, step-, foster, guardian, grandparent, or ≥25 designee), licence held 3 yrs clean, no DWI in 7 yrs, etc. (EC §1001.112(b)). Parent obtains TDLR PT designation ($20) before instruction (TAC §84.50(a)–(b)) — ❓ whether we must verify the receipt.
- 44 h in-car: 7 BTW instruction + 7 observation + 30 practice incl. 10 night; practice supervisor 21+ with 1 yr licensed; certified/endorsed by parent; log the 30 on DES150N (TAC §84.50(h),(k); PT pages).
- Repo: PTDE grants both `teen` and `parent` tracks to the buying account (`billing.py:28`, verified) → the teen can log and delete their own hours. No parent↔teen link, no eligibility capture, no parent DL number, no designation receipt. Log has no instruction/observation/practice categories; `required_hours: 30` hardcoded (`main.py:1285`); no audit row on add/delete; any user hard-deletes entries. 🟥 Terms (`terms.html:78`) and `parent_topics.js:57` claim the parent e-signs each drive.

### 5. Enrollment contract, fees, refunds — ❌
- No enrolment or payment before licence (TAC §84.80(e)). Electronic contract signed **before any money** (TAC §84.82(a)); 18 required items incl. student legal name, address, phone, DOB; provider legal name + licence #; itemised charges; refund policy; start/end/deadline dates; parent printed name + signature for minors; grievance notice with TDLR P.O. Box 12157 Austin 78711, fax (512) 463-9468, tdlr.texas.gov/help, 800-803-9202 / 512-463-6599 (TAC §84.82(b),(f)). Copy to the parent; keep in file. Model: TDLR form DE-005-1.
- Refunds: full refund if cancelled before midnight of the **3rd business day** after signing (EC §1001.401); termination refunds by clock hours not provided, ≤ $50 admin, within 30 days (EC §1001.402; TAC §84.200); proof on file within 75 days; 10%/yr interest if late.
- Repo: signup collects first name, DOB, email, role only; terms checkbox is client-side only; no contract, no payment/refund records (`billing.py` simulated). 🟥 Three contradictory refund policies (terms 7 d/<25 %; contact/compliance/plans 14 d even after completion and "$59"; index FAQ). **Decided 2026-12-15:** 14-day full refund if the course isn't finished; after that, pro-rata by unfinished hours; paid within 30 days — plus the statutory 3-business-day cancellation.

### 6. Student records & retention — ⚠️
- Keep ≥ 3 years from last transaction (TAC §84.81(b); FAQ); daily attendance incl. make-up (§84.81(c)); classroom record: provider name/licence/address, student name/address/phone/DOB, dates, topics, unit grades, instructor initials/signature (§84.81(f)) ❓ for a parent instructor. Student file = contract + classroom log + in-car log + DEE-964 copy. Available to TDLR on request; confidentiality rules (§84.81(a),(h)). AMI safe harbor: every Q&A, changed answers with reasons, time per unit and total (§84.501(e)).
- Repo: hash-chained audit ✅ with admin verify ✅; per-chapter time ✅; quiz answers ✅. Gaps: `ON DELETE CASCADE` on nearly every compliance table; `retain_until` only on some tables; no purge job; no admin/TDLR view or export of a student's full file (self-export omits quiz/identity/lockouts); no course-level completion record; anonymising soft-delete strips the name the records must keep; `admin_unlock.py` can wipe identity history and fabricate completions/hours; `log_event` read-then-insert can fork the chain under concurrent writes; several `log_event` calls swallow errors (`main.py:1089`).

### 7. Website, advertising, disclosures — ⚠️/🟥
- Provider name + TDLR licence # on the website and on every registration/payment/enrolment page (TAC §84.51(d)–(e)). All advertising (incl. meta tags) shows name + licence # exactly as licensed (TAC §84.80(f)). TDLR complaint contact on the website (TAC §84.84). Privacy policy available (TAC §84.43(a)(2)(L)). Never imply a licence/certificate is guaranteed (TAC §84.40(j)).
- **Before approval: ads must say "Driving School Coming Soon" with a working phone + email and must NOT include the provider name or sessions (TAC §84.80(d)–(e)).** ❓ whether the Goodlane name/domain may appear at all; whether a waitlist is allowed.
- Repo 🟥: "Court-accepted statewide" (`plans.html:229`), "TDLR-APPROVED" (`adult_learn.html:132`), "Filed Q1 / $10,000 surety bond / 4 course types filed" (`about.html:108-117`), "certificate the day you finish" (`course_select.html`), "auto-submit to your insurer" (`plans.html:231`); placeholder emails (`support@apex.example`, `privacy@goodlane.example`, `support@apexdrivers.example`, `hello@apexdriving.co`); "APEX" in Terms; "[TX address on file with TDLR]"; contact form fakes success (`contact.html:159`); hours contradictions (30 vs 44; 32 vs 24 vs 34).

### 8. Production safety affecting record integrity — ⚠️
- `APEX_ENV` defaults to development → if unset, `/_debug/set_admin` and `/_debug/log` (forge audit events) go live. Session tokens stored in plaintext. Admins have no 2FA. CSP allows `unsafe-inline`.

---

## P1 — required, smaller

| # | Requirement | Cite | Repo |
|---|---|---|---|
| 9 | Daily instruction cap — 6 h/day (rule) vs PT page "2 h/day incl. classroom, ≥ 15 days" | TAC §84.50(d), §84.46(b); PT page | ❌ none ❓ |
| 10 | Missed time made up; finish within contract timeline; extension needs parent's written OK | TAC §84.46 | ❌ |
| 11 | Identity: reasonable effort to verify identity at enrolment; participation validation (§84.501 personal-validation as safe harbor: ≥ 1/unit, 90 s, >30 % wrong → lockout, corrected answers logged with reason) | TAC §84.500(e); EC §1001.2043(a)(3); TAC §84.501 | ✅ mostly; ⚠️ time accrues while a challenge is pending; prompts English-only for ES; lifetime 30 % counter re-locks after unlock |
| 12 | Participation, not just presence | EC §1001.2043(a)(3) | ⚠️ idle/tab pause is client-only; tamper signals logged but never acted on |
| 13 | Required topics (§84.500(a)) + POI items: CSEA traffic stops, human trafficking, Driving with Disabilities (POI 4.1.5's 5 items), litter, anatomical gifts, oversize vehicles, Move Over, street racing, children in vehicles, distraction, motorcycles, alcohol, **recreational water safety incl. the TPWD video (POI 11.1.5(A))**, child seats, SB 1366 work zones (Modules 3 & 6, courses completed ≥ 2026-09-01) | TAC §84.500(a); POI; EC §1001.1102 | ✅ most present (thin, ~250 words for 15-min chapters); ❌ TPWD water-safety video; ❌ railroad crossings (0 mentions — check POI) |
| 14 | Students have access to the current Texas Driver Handbook DL-7 / DL-7S | TAC §84.500(b)(1)(I) | ❌ check/link |
| 15 | Statement of Assurance that materials reflect latest law | TAC §84.85 | ❌ (business doc, content-dependent) |
| 16 | Spanish course: "true and correct" translation declaration; materials approved before use | TAC §84.500(b) | ⚠️ ES curriculum structurally complete; reader quizzes + identity prompts English; about/contact/compliance/course_select English-only |
| 17 | Deaf/hard-of-hearing accommodation plan (with application) | TAC §84.48 | 🟥 `06-ada-accommodation-plan.md` describes features that don't exist (captions default, distraction-reduction mode, text chat, 180 s identity window, accommodations on profile) |
| 18 | No advertising / unrelated distracting material during instruction; edited grammar/spelling | TAC §84.501(b) (safe harbor) | ⚠️ confetti during lessons (`lesson.html:1000`); XP/cars/leaderboard ❓ |
| 19 | Publish instructor/tech-support hours | TAC §84.501 (safe harbor) | ❌ |
| 20 | Accessible markup: `lang` switches with language, labels/ARIA on reader + lesson | (ADA good practice) | ⚠️ |
| 21 | Proof-of-completion submission method | EC §1001.2043(a)(1) | ❌ (covered by certificates) |

## P2 — optional but valuable

- **DPS knowledge test inside the course** (highway signs + traffic law; valid 2 years at DPS; score on the certificate) — EC §1001.112(e); Transp. Code §521.1655. A strong selling point; needs a large bank, EN/ES, and security. ❓ proctoring rules.
- Admin 2FA; hashed session tokens; rate limits on quiz/identity endpoints.

## Application packet — rewrite before filing (🟥)
Specs 01–04, 06 and the cover letter describe behaviour the code doesn't have (70 % random identity schedule; 1,920 min / 32 h / 30 h figures; clip bank + "existing video assets"; events never emitted; admin bulk audit access; ADA features; 200-Q randomised final; "no enrolment or payment before licensing" while signup + checkout are live). Re-base everything on what the code really does once P0 is built.

## Ask TDLR (email Education & Examination / Accreditation)
1. Does the PT endorsement alone cover internet delivery? Which identity/participation controls will the Accreditation Specialist accept — is §84.501 the yardstick?
2. Daily cap: 6 h/day (§84.50(d)) or 2 h/day including classroom with a 15-day minimum (PT web page)?
3. How is a PT course submitted (format, cross-reference form)? Separate step for the Spanish version?
4. Does the 720-min multimedia cap include interactive/animated content (simulators, games)?
5. Who initials the classroom record and certifies mastery when the parent is the instructor? Must we verify the parent's designation receipt?
6. Pre-approval marketing: may "Goodlane" / goodlanedriving.com appear (§84.80(e)(3))? Is a waitlist / email capture allowed?
7. Does the 5 a.m.–11 p.m. window apply to parent-led behind-the-wheel?
8. Online DPS knowledge test: any proctoring/security standard or DPS approval?
9. Can the DEE-964 be delivered by email or must it be portal download? Can the parent e-sign inside our app?
10. Do XP, badges, unlockable cars and leaderboards count as "distracting material" during instructional time?

## Sources
- 16 TAC ch. 84 (mirror): https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-200 (substitute section number)
- Tex. Educ. Code ch. 1001 (mirror): https://texas.public.law/statutes/tex._educ._code_section_1001.112
- POI-DE (May 2026): https://www.tdlr.texas.gov/driver/forms/des-adopt-poi-teen-de-guide.pdf
- Provider certificate FAQ: https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf
- Versa certificate upload guide: https://www.tdlr.texas.gov/driver/files/versa-guides/training-guide-for-uploading-driver-education-certificate-data.pdf
- Provider application: https://www.tdlr.texas.gov/driver/education/providers/apply.htm
- Parent-taught pages: https://www.tdlr.texas.gov/driver/education/parent-taught/
- Sample teen enrolment contract DE-005-1: https://www.tdlr.texas.gov/driver/forms/de-005-1-teen-student-enrollment-contract.pdf
- SB 1366 notice: https://www.tdlr.texas.gov/news/2026/06/09/sb-1366-information-relating-to-operating-vehicles-in-construction-or-maintenance-work-zones/
- Certificate upload rollout: https://www.tdlr.texas.gov/news/2026/05/14/tdlr-rolls-out-new-upload-system-for-driver-education-provider-certificate-completions/
