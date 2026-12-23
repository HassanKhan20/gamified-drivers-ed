# Goodlane TDLR application packet (draft)

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Course: online classroom phase of Parent-Taught Driver Education (PTDE), English and
Spanish.

**Status (2026-12-19): draft, not filed.** Every statement in these documents was
checked against the code on this date and names the file and function it relies on.
Nothing here claims approval, a filing, or acceptance by any court or agency.

The Versa application for a parent-taught provider has **no upload for these documents**.
The provider certifies that the course meets the minimum curriculum and must give TDLR the
course material within 90 days if asked. This packet is kept ready for that request.

---

## A. Filing checklist (parent-taught provider, Versa)

Have ready, and make sure the **name, assumed name (DBA), address and owner are written
exactly the same** on every one:

- [ ] Legal entity name and EIN
- [ ] Secretary of State assumed-name document
- [ ] Original $10,000 provider bond (TDLR form DES138N), with the same legal name and DBA
- [ ] A phone number that is answered, and an email address
- [ ] Instructor roster and licence number, if the form asks for it ("if applicable")
- [ ] $500 application fee, non-refundable; it includes the first endorsement
- [ ] TDLR's written answers to questions 1 and 2 in section C, **before paying**: they decide
      whether the Online endorsement ($300) is also needed

Before going public:

- [ ] `GOODLANE_LEGAL_NAME`, `GOODLANE_DBA`, `GOODLANE_ADDRESS`, `GOODLANE_PHONE`,
      `GOODLANE_OWNER_NAME`, `GOODLANE_PROVIDER_REP_NAME` set in the hosting dashboard
      (`docs/deploy.md`)
- [ ] The public home page shows "Driving School Coming Soon" with that phone and email
- [ ] A TDLR reviewer login created (`docs/deploy.md` §2a) and its details given to TDLR. It
      works while the public site says "Coming Soon"
- [ ] After the licence is issued: set `GOODLANE_TDLR_LICENSE`. The full site and
      enrolment open, with the provider name and number on the website and registration page

### What the applicant certifies, and where it is true

| Certification | Where |
|---|---|
| Inform the student about the Parent Taught Program Guide before the course starts (§84.50(a)) | Contract section 4 (`family.py`), enrolment page (`enroll.html`), enrolment guide (`onboarding.js`) |
| Inform them of parent-taught roles and responsibilities | Contract section 4 |
| Give each DE-964 portion only after Module One / full completion (§84.50(d)) | `certificates.py: learner_half_eligible`, `license_half_eligible` |
| Inform the student that classroom is limited to 2 hours a day and in-car to 2 hours a day | Contract section 4, lesson 1.1, enrolment guide. Enforced: `config.py: DAILY_MAX_INSTRUCTION_MINUTES` = 120, `drivelog.py: compute_totals` |
| Show the provider name and licence number on the website and registration page (§84.51) | `provider_info.py`; shown once `GOODLANE_TDLR_LICENSE` is set |
| Meet the minimum curriculum (Educ. Code §1001.112, §84.51, POI-DE) | `poi-de-coverage-matrix.md`, `02` §7 |
| Provide course material within 90 days if requested | This packet; course files |
| Written notice to TDLR within 30 days of a change; allow unannounced audits; no fee to Department employees | **The owner's duty**, not a website feature |

---

## B. Index and headline numbers

| File | Contents |
|---|---|
| `00-course-description-cover.md` | Cover letter draft: provider identity, course at a glance, enrolment sequence, rule-to-control map, refunds |
| `01-identity-validation-spec.md` | Enrolment identity, personal validation questions, lockouts (16 TAC §84.501) |
| `02-time-on-task-spec.md` | Server-side timer, minute floors, participation rules, daily cap, breaks, attendance; **content-time table** |
| `03-multimedia-comprehension-spec.md` | Knowledge checks, graded module tests and final exam, retests and course failure, required videos |
| `04-records-retention-spec.md` | Records kept, audit log, student file, closure and purge, certificates (DEE-964) and Versa reporting (16 TAC §84.81, §84.43, §84.50) |
| `05-engagement-and-tamper-signals-spec.md` | Browser signals and what the server does with them |
| `06-ada-accommodation-plan.md` | Accessibility features that exist, deaf/hard-of-hearing (§84.48), planned work |
| `curriculum-table-of-contents.md` | All 73 chapters with EN/ES titles and minute floors; required videos |
| `poi-de-coverage-matrix.md` | POI-DE (May 2026) unit → chapters |
| `sample-question-bank.md` | Two questions per module from the real banks, EN + ES, answers shown (reviewer-only) |

`_drafts/` is working material and is not part of the packet.

| Measure | Value |
|---|---|
| Chapters / modules | 73 / 12 |
| Chapter minute floors | 1,590 (Module 1: 385) |
| Minutes required for the certificate | 1,440 (Module 1 half: 360) |
| Daily limit | 120 minutes (at least 12 days) |
| Measured instructional content (text at 180 wpm + 1.5 min per knowledge-check question + required video) | **1,755.8 min** |
| Knowledge-check questions | 764 |
| Graded question banks | 469 questions |

---

## C. Questions for TDLR

Ask before paying:

1. **Online endorsement.** Does a parent-taught course delivered on a website also need the
   Online endorsement (and fall under §84.501), or is the Parent-Taught endorsement enough?
2. **Daily limit.** The application certifies classroom is limited to 2 hours a day; §84.50(d)
   says 6. We apply 2. Is that right for an online course?

Can follow later:

3. Is the content-time method in `02` §7 the measure TDLR will use? Does the 720-minute
   multimedia cap count interactive scenarios?
4. Who initials the classroom record for a parent-taught course, and must we verify the
   parent's PT designation receipt (today it is optional and unverified)?
5. May a grandparent, step-grandparent or designee sign the enrolment contract? The code
   records them as instructors but allows only a parent or legal guardian to sign.
6. Certificates: the DEE-964 electronic template and layout; type code `DE` vs `DEE`;
   `DU`/`NI` void conventions in Versa; whether certificates may be emailed and signed
   electronically.
7. Are compulsory 5-minute breaks after 60 minutes acceptable, and how should the POI's
   120-minute remainder be shown?
8. Does the Spanish course need separate approval or a "true and correct" declaration?
9. The coming-soon page omits the brand as §84.80(e) requires, but the web address and the
   support email contain it. Is that acceptable?
10. Is it acceptable that we do not offer the DPS knowledge test, and that optional games, XP
    and streaks exist without any course credit?

---

## D. Known limits (disclose if asked)

1. The two required videos are tracked and required, but have no comprehension question
   (`03` §7), and rely on YouTube's captions (`06` §3).
2. The DEE-964 layout must be matched to TDLR's template before the first certificate
   (`04` §8).
3. The identity wrong-answer rate is counted over the whole course, after 10 answers; no
   identity document is checked (`01` §6).
4. The audit log is kept indefinitely, because purging it would break its hash chain (`04` §8).
5. No external accessibility audit yet (`06` §6).
6. The adult (18+) six-hour course is a separate product: it falls under the Online
   endorsement, needs at least one licensed instructor, and is not described in this packet.
