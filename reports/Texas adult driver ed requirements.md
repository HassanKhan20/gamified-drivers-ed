# Reuse the Teen Stack to Win Texas Adults

Goodlane can sell a Texas online adult driver education course by adding one TDLR endorsement and one staffing role, without building a new platform. The online 6-hour adult course is governed by **16 TAC §84.503**, not the teen §84.501 rule. It requires **360 minutes, of which at least 330 are instruction**. It follows the **POI-Adult Six-Hour (May 2026 edition)**, ends with a **30-question highway-sign and traffic-law final** that replaces the DPS written test, and produces an **ADEE-1317** certificate. A TDLR-licensed instructor must sign each certificate, and it must be issued within 15 working days and reported to TDLR through Versa within 15 calendar days. The approval path is an **Online endorsement** on a TDLR Driver Education Provider license: **$500 for the initial license with one endorsement, plus $300 for each additional endorsement**. A Parent-Taught-only license does not cover adult online, so PTDE plus adult costs about **$800 in license fees**, plus a $10,000 bond and **$1 per certificate number**. Goodlane's existing compliance engine already encodes most §84.503 thresholds: 90-second identity window, 30% lockout, 180-second media gates, 30-question final, 70% mastery and three-strike failure. Three things are new: a **licensed instructor in place of the parent**, a condensed **330-minute curriculum with a 150-minute multimedia cap**, and a **two-bank final exam with an adult certificate and upload flow**. The market is commodity-priced. The headline price is $29, but the real price is about $34.95 once the majors add a footnoted $5.95 fee. None of the big three offers a Spanish adult course on its Texas page. A **$29 all-in, Spanish-native course** is therefore a real opening, not a race to the bottom.

## Texas requires a certificate from first-time drivers under 25, but the "6 hours" comes from rule, not statute

The legal hook is **Transportation Code §521.1601**. DPS "may not issue a driver's license to a person who is younger than 25 years of age" unless the applicant submits a driver education certificate. If the applicant is 18 or older, that certificate may come from a TDLR-approved adult course under Education Code §1001.1015 ([texas.public.law §521.1601](https://texas.public.law/statutes/tex._transp._code_section_521.1601)). The only statutory exemption is for holders of a **valid license from another state**. It was added by SB 478 and HB 3645 and took effect September 1, 2023 ([SB 478 enrolled](https://capitol.texas.gov/tlodocs/88R/billtext/html/SB00478F.htm); [HB 3645 enrolled](https://capitol.texas.gov/tlodocs/88R/billtext/html/HB03645F.htm)). DPS describes this as new residents who surrender a valid out-of-state license ([DPS Apply](https://www.dps.texas.gov/section/driver-license/apply-texas-driver-license)). Foreign licenses are not covered by that wording, so 18–24-year-old immigrants holding home-country licenses appear to still need the course. That is an inference: no DPS reciprocity source was checked. Whether an *expired* out-of-state license keeps the exemption is also unknown. One wording mismatch is minor but worth getting right in marketing copy. DPS says people "over the age of 25" are exempt ([DPS Choosing a Course](https://www.dps.texas.gov/section/driver-license/choosing-driver-education-course)), while the statute's cutoff is "younger than 25." Someone who has just turned 25 is already exempt.

Education Code §1001.1015 tells the TDLR Commission to set the curriculum and minimum hours. It mandates instruction on **alcohol and drug awareness, traffic laws, signs, signals and markings, and collision factors**: poor decisions, risk-taking, impairment, distraction, speed, seat belts, night driving, failure to yield and phone use. It also bars approving a **driving safety (defensive driving) course as a driver education course** ([texas.public.law §1001.1015](https://texas.public.law/statutes/tex._educ._code_section_1001.1015)). Two other statutes matter commercially. **Transportation Code §521.167** waives the DPS sign and law tests for a student whose passage is confirmed by a licensed driver education instructor ([texas.public.law §521.167](https://texas.public.law/statutes/tex._transp._code_section_521.167)). That waiver is the "skip the DPS written test" feature every competitor sells. **Education Code §1001.2042** requires TDLR to find that an online provider has adequate instructors and "adequate testing and security measures to validate a student's identity and active participation" before licensing it ([texas.public.law §1001.2042](https://texas.public.law/statutes/tex._educ._code_section_1001.2042)).

The rule sets the age band. A student must be **at least 18 to enroll**, and no ADE-1317 may go to anyone under 18. People aged 18 to under 25 may satisfy the requirement with either the minor-and-adult course or the adult-only course, but "partial completion of either course does not satisfy the requirements" ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). TDLR lists three qualifying routes for 18–24-year-olds: the 6-hour adult course, the 24-hour minor course, or parent-taught DE ([TDLR: Do I need driver ed?](https://www.tdlr.texas.gov/driver/education/students/do-i-need-driver-ed/)). Goodlane's PTDE product is therefore already legally usable by an 18–24-year-old, but at roughly six times the classroom length. Adults 25 and older are not required to take any course. They can still buy it to use the bundled knowledge test, and competitors market it that way ([I Drive Safely FAQ](https://idrivesafely.com/drivers-ed/texas/adult-driver-education/faq)). That widens the market beyond the statutory mandate.

## Section 84.503, not 84.501, governs a 360-minute online course

The rules split by delivery format. **§84.502** covers the in-person adult classroom: instructor physically present, at most 36 students ([16 TAC §84.502](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-502)). **§84.503** is a self-contained rule for the online adult course ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). The teen §84.501 AMI rule does not govern it. Some third-party guides cite §84.502 for online courses, and they are wrong. Goodlane's `backend/compliance/config.py` currently cites "§84.502 adult" for the 70% threshold and §84.501 for everything else. An adult course needs its own §84.503 citations. §84.503 was last amended effective **December 1, 2024**. The April 2026 SB 1366 adoption (effective May 1, 2026) amended §§84.3, 84.500, 84.504, 84.600 and the Program Guides, but not §84.503 ([TDLR adoption notice](https://www.tdlr.texas.gov/news/rulemaking/2026/04/29/commission-adopts-rules-7/)). So the adult rule text is presumably unchanged, while the POI it incorporates was updated. Nobody has confirmed this against the live Secretary of State text, which could not be fetched.

### Time math caps video at 150 minutes and prices text at 180 words per minute

Under §84.503(b), the course "must be six hours in length, which is equal to 360 minutes." **At least 330 minutes must be instruction**, and the other 30 go to breaks or minimum content. Breaks fall after instruction starts and before the final exam. A current Texas Driver Handbook or equivalent must be available, and **no advertising or unrelated material may appear during instructional time**. Instructional time is computed as **written words ÷ 180 words per minute**, plus multimedia time **capped at 150 minutes**, plus **one minute per chart or graph**, plus up to **90 seconds per question**. An alternate methodology may be submitted ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). This is the opposite of the teen AMI rule, which counts up to 720 minutes of multimedia. A video-heavy adult course therefore has to be rebalanced. If Goodlane uses the full 150-minute video budget, the remaining 180 instructional minutes need about **32,400 words of text** (by my arithmetic). Each chart and quiz question offsets that. A text-only course would need about 59,400 words. §84.503 sets **no daily hour cap and no completion deadline**, so an adult can legally finish in one sitting. Goodlane's timer already defaults to a 360-minute daily cap and a 5-minute break after each 60 minutes of continuous instruction (`backend/compliance/config.py`). Over 330 minutes that produces about 25 minutes of breaks, which fits inside the 30-minute allowance.

### Nine POI topics, plus mandated objectives the topic list omits

The **POI-Adult Six-Hour, May 2026 edition** is adopted by reference. It supersedes the May 2022 edition in Goodlane's internal notes. TDLR states plainly that "the POI is not curriculum": providers supply their own curriculum or license one. Lesson lengths are "to be determined by the provider," with **no per-topic minute floors**. All content must use current statistics and law ([POI-Adult Six-Hour](https://www.tdlr.texas.gov/driver/forms/POI-adult-driver-education-6-Hour.pdf)). The nine required topics are:

| # | POI topic | Required content Goodlane must not miss |
|---|---|---|
| 1 | Course introduction | Driving as a privilege; reduced-risk practices |
| 2 | Your license to drive (Handbook ch. 1–3) | Licensing, restrictions, suspensions, Safety Responsibility Act, Texas Drivers with Disabilities Program |
| 3 | Right-of-way (ch. 4) | Intersections, work zones, rail crossings, motorcyclists, **Move Over/Slow Down (Transp. Code §545.157)**, school buses, pedestrians |
| 4 | Traffic control devices (ch. 5) | Signs, signals, markings |
| 5 | Controlling traffic flow (ch. 6–9) | Passing, turning, parking, speed limits incl. beaches, freeways, fatigue, emergencies, **work zones (SB 1366)** |
| 6 | Alcohol and other drugs (ch. 10) | DWI/DUI, minors, open container, ALR and implied consent |
| 7 | Cooperating with other roadway users (ch. 11–14) | Crash-scene duties, traffic stops, **"show and explain" the SB 30 Community Safety Education Act video**, oversize/overweight vehicles, Driving with Disabilities (five required sub-items) |
| 8 | Managing risk | Distractions, **street racing (§545.420)**, seat belts, night driving, texting, **human trafficking indicators and reporting** |
| 9 | Classroom progress assessment | "Required Exam: Texas Department of Public Safety Highway Sign and Traffic Law Examination," mastery 70% |

Source: [POI-Adult Six-Hour](https://www.tdlr.texas.gov/driver/forms/POI-adult-driver-education-6-Hour.pdf). The POI's §3.2 objectives also list **anatomical gifts, litter prevention, recreational water safety, children left unattended in vehicles, child passenger seats and motorcycle awareness**. Most of these do not appear as numbered items under topics 1–9, but each maps to a statute in Education Code chapter 1001, subchapter C ([texas.public.law ch. 1001](https://texas.public.law/statutes/tex._educ._code_chapter_1001)). Cover each of them explicitly somewhere in the 330 minutes. The SB 30 traffic-stop requirement (§1001.109) applies to "each driver education course," and it requires a **demonstration** of proper conduct, plus officer duties, citizen rights, and how to file a complaint or compliment ([texas.public.law §1001.109](https://texas.public.law/statutes/tex._educ._code_section_1001.109)). The teen course probably uses the same video, but nobody has confirmed whether TDLR requires the specific DPS/TCOLE file.

### Testing: participation questions, a two-bank final, and three strikes

§84.503(d) requires **at least two participation questions for each of POI Topics 2–8**, drawn from banks of **at least 10 per topic**. It also requires a final of **at least 30 questions on highway signs and traffic laws, "drawn equally from two separate test banks."** A student who misses more than 30% is retested with **different questions**, and **three failed finals mean course failure** ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). DPS rule 37 TAC §15.64 requires **at least 70% on each** of the Road Signs and Road Rules exams. It lets driver education providers reproduce and administer those exams electronically, in **English and Spanish only**, and forbids reviewing them before the test ([37 TAC §15.64](https://www.law.cornell.edu/regulations/texas/37-Tex-Admin-Code-SS-15-64)). DPS now emails the Class C exams as PDFs to TDLR-licensed schools that request them at TPSTProgram@dps.texas.gov. Schools can ask for English-only or English plus Spanish. The tests must be kept secure and not shared ([DPS Section 23](https://www.dps.texas.gov/node/5515)). The practical design is therefore **at least 15 sign questions plus at least 15 law questions, each scored separately at 70%**. Each bank needs to be deep enough for three distinct attempts. My estimate is roughly 45 or more questions per bank, which is a sizing judgment, not a rule. The rules leave open whether the banks must be the DPS questions verbatim or a provider-built bank that meets §84.503, and this question belongs on the list to ask TDLR. Goodlane's `backend/compliance/assessments.py` already enforces a 30-question final with three-strike failure, but it has **no signs/laws bank split and no per-bank scoring**. That is the main change the adult final needs.

### Identity and content validation: MFA is the cleanest path

§84.503(c) offers three identity methods. The first is **provider-initiated questions**: at least **two random questions per instructional hour**, a **90-second** answer window, and **exclusion after more than 30% wrong**. The second is **third-party data**: at least **12 questions from a bank of 20**, under the same rules. The third is **multifactor or two-factor authentication**. If a student's answer is corrected, both answers and the reason must be logged ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). For content validation, every clip **over 180 seconds** needs a question from a bank of **at least four**. A student who misses it must rewatch and get a different question, and **the correct answer is never shown**. Timers are optional proof of the 330 minutes. The technical requirements in §84.503(j) are: re-entry by username and password, free review of completed material, synchronized audio and video, the **provider name and TDLR license number on the website and on the registration and payment pages**, a **single domain per provider**, and an 18+ certificate bar.

Goodlane's existing thresholds match most of these numbers. One setting does not fit adults. `IDENTITY_WARMUP_MIN_TOTAL = 10` in `backend/compliance/config.py` suppresses lockout until ten challenges have been answered. Two questions per hour over 330 minutes yields only about 11 challenges in the whole course, so the 30% exclusion would effectively never fire. A strict reading has the opposite problem: one early miss is 100% wrong. Two fixes are defensible. One is to ask more often than the two-per-hour floor, which makes the 30% ratio meaningful earlier. The other, simpler one is to use the **MFA option** that §84.503(c) explicitly allows. Either way, the compliance config must become per-course (teen §84.501 vs adult §84.503) rather than global constants.

### Spanish is allowed, with a translation declaration and English road signs

TDLR says providers "may offer courses in languages other than English." It requires that all curriculum "regardless of whether it is in English or Spanish, must meet the same educational standards," and it notes that students must understand road signs written in English ([TDLR Curriculum Standards](https://www.tdlr.texas.gov/driver/education/providers/curriculum-standards.htm)). §84.500(b) requires non-English materials to carry a **written declaration that the translation is true and correct**, plus department approval before use ([16 TAC §84.500](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-500)). That rule sits in the teen and minor-adult section. Applying it to the adult course is an inference, but filing the declaration costs nothing. Because DPS supplies the Class C exams in Spanish, a **fully Spanish adult course with a Spanish final is feasible**. The road-sign test images stay English-language signs.

## An $800 license path with no published approval clock

Texas has one license, the **Driver Education Provider license**. It carries up to three endorsements: **In-Person, Online and Parent-Taught**. Course types are attributes under each endorsement ([TDLR Apply](https://www.tdlr.texas.gov/driver/education/providers/apply.htm)). §84.503(a) approves the online adult course only for a provider that **holds an online driver education provider license**, and only where students receive instruction from a **licensed driver education instructor** ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). TDLR's Versa guide confirms that the Online endorsement "includes the 'Online Exclusively for Adults' course and 'Minor & Adult (14 and Older) Course: Alternative Method of Instruction/Online'" ([Versa Add Endorsement guide](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Add-Endorsement.pdf)). This is strategically important. The same $300 endorsement that unlocks the adult course also unlocks a **non-parent teen online (AMI) course**, a second SKU Goodlane could later build on the same 24-hour content.

The fee schedule in 16 TAC §84.300 (effective June 1, 2023) is short. It has **no line item for adult course approval or curriculum review** ([16 TAC §84.300](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-300)):

| Item | Fee |
|---|---|
| Initial provider license (includes one endorsement) | $500 |
| Each additional endorsement | $300 |
| Annual renewal | $100 |
| Instructor license, initial / annual renewal | $50 / $25 (plus DPS criminal-history fee) |
| ADE-1317 certificate or certificate number | $1.00 each |
| Change of ownership / name / duplicate license | $500 / $50 / $25 |

There are two filing sequences. If Goodlane's first filing is **Parent-Taught**, it then runs Versa's "Add Endorsement" transaction for Online at $300 after approval. If it files **"Initial Online Only"** first, it can select both the adult and teen-AMI attributes and add Parent-Taught later. Either way the total is **$800**. Once Online is held, adding the adult attribute is "at no additional cost," and "there are no required documents for this transaction" ([Versa Add Endorsement guide](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Add-Endorsement.pdf)). Endorsements cannot be added during a renewal ([TDLR Renew](https://www.tdlr.texas.gov/driver/education/providers/renew.htm)). One source conflict needs a call to TDLR. The paper form **DES010N** ("Driver Education Course Exclusively for Adults Application," rev. November 2021) still resolves at its direct URL and lists a **$200 fee** ([DES010N](https://www.tdlr.texas.gov/driver/forms/DriverEducationCourseExclusivelyForAdultsApplication.pdf)). However, it is no longer on TDLR's forms page ([TDLR DE Provider Forms](https://www.tdlr.texas.gov/driver/education/providers/forms.htm)), and it conflicts with both §84.300 and the Versa guide. It is almost certainly superseded. Don't pay it unless TDLR says to.

The prerequisites for the initial application are:

- a **$10,000 surety bond on DES138N**, in the exact school name and physical address, with one bond covering all endorsements;
- a **FEIN** and an assumed-name filing;
- an **ADA accommodation plan** for deaf and hard-of-hearing students;
- a list of all owners, each of whom undergoes a **criminal-history check** (one to six weeks if review is needed);
- at least **one TDLR instructor license number** entered on the application;
- the **$500** non-refundable fee, paid in Versa.

Sources: [TDLR Apply](https://www.tdlr.texas.gov/driver/education/providers/apply.htm); [Versa Online-Only guide](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Initial-Online-Only-Application-Training-Guide.pdf); [TDLR Renew](https://www.tdlr.texas.gov/driver/education/providers/renew.htm).

Online providers face **no pre-course inspection** ([TDLR Apply](https://www.tdlr.texas.gov/driver/education/providers/apply.htm)). TDLR customer service gave Goodlane the same answer on 2026-05-12, though that was informal guidance. Versa still requires a **physical address**, or a Texas registered agent if the address is out of state. No source says whether a home or virtual-office address is acceptable. Curriculum review appears to be self-attested: Versa asks only whether the provider "developed your own curriculum." An Accreditation Specialist can still request materials through the deficiency-email loop. Whether reviewers need demo credentials is not published outside Versa.

TDLR publishes **no processing time**. Applications are worked "in the order received," deficiencies must be cleared before approval, and the license arrives by email and mail ([Versa Online-Only guide](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Initial-Online-Only-Application-Training-Guide.pdf)). Goodlane's internal 4–6-month estimate for a first license has no primary source. Treat it as a planning assumption. An attribute added to an existing endorsement, with no fee and no documents, should move faster, but nothing confirms it. Until approval, §84.80 allows only "Driving School Coming Soon" advertising with a working phone and email: **no provider name, no enrollments, no payments**. After approval, every ad must show the provider name and license number exactly as licensed ([16 TAC §84.80](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-80)).

The biggest structural difference from PTDE is staffing. Under PTDE the parent is the instructor, which is how Goodlane avoided needing an instructor of record. The adult course has no such option. A **TDLR-licensed driver education instructor** must be on the roster, must confirm each completion before the sign and law exam waiver, and must **sign every ADE-1317** ([16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503)). §84.503(i) also requires posted hours when students can reach "an instructor trained in the adult driver education curriculum" and technical help. No minimum number of hours is specified. Instructors need 2 hours of continuing education to renew ([TDLR Certificate FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf)).

## ADEE-1317 issuance runs through Versa at $1 per number

TDLR "no longer sells paper certificates." Providers **buy certificate numbers online in Versa** and fill in the TDLR model **ADEE-1317 template** ([TDLR Ordering Certificates](https://www.tdlr.texas.gov/driver/education/providers/order-certificates.htm)). TDLR sends the template on approval. It may not be altered except for the number, data, signatures and dates: **no logo, and no purple background**. It must be completed either entirely electronically or entirely by hand, and locked by "print to PDF." Dates use month-day-year format. A **digital certificate and a digital instructor signature are acceptable**, which resolves the older "original signature" language in §84.43. Exam results go on the certificate as a number or "**P**" ([TDLR Certificate FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf)).

Under §84.43, numbers are issued in **serial order**. Duplicates reuse the original number, and a reused control number is rejected by DPS. Reconciliation records are kept in ascending order. Unaccounted certificates must be reported within **15 working days**, with findings due within **30 days**. The certificate is a **government record under Penal Code §37.01(2)**, it must show the TDLR complaint phone number, and **an ADE-1317 can never substitute for a DE-964** ([16 TAC §84.43](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-43)). The student's name must match their government ID exactly, or DPS rejects the certificate. A certificate can be withheld only for an unpaid financial obligation ([TDLR Certificate FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf)).

Reporting goes to TDLR, not DPS. Since **August 17, 2026**, providers must upload completion data electronically in Versa **within 15 calendar days of issuance**. Fax, email and paper are refused, and late reporting risks penalties ([TDLR news 2026-05-14](https://www.tdlr.texas.gov/news/2026/05/14/tdlr-rolls-out-new-upload-system-for-driver-education-provider-certificate-completions/); [16 TAC §84.81](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81)). The adult CSV format ([Versa upload guide](https://www.tdlr.texas.gov/driver/files/versa-guides/training-guide-for-uploading-driver-education-certificate-data.pdf)) is:

- file name `<license#><mmddyyyy>.csv`, UTF-8;
- Record Type **`ADE`**; Certificate Type `ADE` or `ADEE`;
- Course Type **`ONLINE ADULT`**; **Classroom Hours = 6**; in-car and observation fields blank;
- the instructor's name and **TDLR license number**;
- 6–8-digit certificate numbers with no leading zeros.

One bad row rejects the whole file. Goodlane's `backend/certificates.py` already treats `ADE`/`ADEE` as allowed types and has serial inventory, voids and 15-day logic. The adult work is to add:

- a single-part certificate, since the teen certificate has a learner half and the adult one does not;
- Road Signs and Road Rules score fields;
- a licensed instructor signer instead of the parent;
- a probable separate number pool. Separate fee lines suggest one, but no source confirms it.

The provider uploads the data. The student carries the signed certificate to DPS.

Records follow §84.81. Keep everything for **at least three years** from the last transaction, all-digital or all-paper, never mixed ([TDLR Certificate FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf)). Each file holds the classroom record, attendance and a copy of the certificate. Release records only to TDLR, a peace officer, under court process, or with written consent ([16 TAC §84.81](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81)). §84.503(e) adds online-specific items:

- **every validation and exam question asked, with the student's responses**;
- the identity of any staff member who comments or grants a retest;
- both answers whenever an answer is changed;
- **time per unit and total instructional time**.

Goodlane's hash-chained audit log covers most of this already. The gaps are a per-unit time ledger and a validation transcript keyed to the adult enrollment. TDLR's sample enrollment contract, **ADE-005-2** (rev. January 2026), sets the commercial frame ([ADE-005-2](https://www.tdlr.texas.gov/driver/forms/ade-005-2-adult-6-hour-enrollment-contract.pdf)):

- a full refund if the student cancels before midnight of the third day (72 hours) after signing;
- after that, a refund by clock hours, with the provider keeping at most $50, paid within 30 days;
- 70% required on both exams;
- the TDLR grievance contacts.

Goodlane's internal policy cites a "3rd business day" cancellation window. The ADE-005-2 sample uses 72 hours. Adopt whichever is longer for the student.

## After the certificate: DPS knowledge credit, ITAD, and a road test Goodlane cannot give

A course-administered pass is credited at DPS in place of the written test. TDLR says the certificates themselves **do not expire**, but "what expires are the exams": a written exam passed with a provider is **valid for two years** ([TDLR Certificate FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf)). No behind-the-wheel training, practice log or parent sign-off is required for adults. That means Goodlane's `backend/drivelog.py` and `backend/family.py` are irrelevant to this SKU.

The applicant then books a DPS appointment and brings:

- the DL-14A application;
- proof of citizenship or lawful presence, Texas residency, identity and SSN;
- insurance or a no-vehicle statement;
- the ADEE-1317;
- an Impact Texas Drivers certificate.

The applicant gives a thumbprint and photo, pays the fee, and passes the vision test, the knowledge test (or presents the course credit) and the skills test. A temporary license is issued and the card arrives in about 2–3 weeks ([DPS Apply](https://www.dps.texas.gov/section/driver-license/apply-texas-driver-license)). The fee for a new Class C license at ages 18–84 is **$33 for eight years**. That figure comes from a search summary of the [DPS fee page](https://www.dps.texas.gov/section/driver-license/driver-license-fees), not a direct fetch. The lawful-presence requirement narrows the reachable immigrant segment.

**Impact Texas Adult Drivers (ITAD)** is a free, roughly one-hour, three-module DPS video. It is required of applicants 18 and older before any skills test, must be completed **no more than 90 days before** that test, and must be **printed** ([ITAD FAQ](https://impacttexasdrivers.dps.texas.gov/ITaD/FAQ.aspx); [DPS ITD](https://www.dps.texas.gov/node/852)). It does not replace the course's distracted-driving content, and Goodlane cannot embed it, only link to it and send reminders. Teens take the separate two-hour ITTD.

The road test happens at DPS or at a **Third Party Skills Testing (TPST)** school. TPST applicants aged 18–24 need a DE-964 or ADE-1317, a "valid restricted driver license" (in practice a learner license) and ITAD. TPST fees are unregulated ([DPS TPST](https://www.dps.texas.gov/node/853)). The DPS TPST page also says "the certificate of completion must be dated within 90 days prior to taking the drive test." That contradicts TDLR's statement that certificates don't expire. The most consistent reading is that the 90 days applies to the ITAD certificate, but it is unverified. Goodlane's UX should still tell students to take the road test soon. TPST certification requires a school licensed for at least a year, with its own vehicles and DPS-approved routes ([DPS TPST non-commercial](https://www.dps.texas.gov/node/5026)). A web-only provider cannot offer it, so referral partnerships are the realistic route. One TPST school charges $85 for the test alone ([MyFirstDrive](https://myfirstdrive.net/Services/Adult-DPS-Road-Test)). DPS gives a Spanish road test only "if a Spanish-speaking specialist is available," and translators may not help during tests ([DPS Testing in Other Languages](https://www.dps.texas.gov/section/driver-license/testing-other-languages)).

Adults face several clocks running in parallel: the two-year knowledge credit, the 90-day ITAD window, a learner license if they use TPST, exact name matching, and scarce DPS appointments. A post-course checklist that tracks these clocks is a cheap, high-value feature that no competitor markets.

## Most of the compliance engine transfers; staffing, curriculum and certificates do not

| Dimension | Teen PTDE (today) | Online adult (§84.503) | Reuse verdict |
|---|---|---|---|
| License and endorsement | Parent-Taught | Online endorsement, +$300 | New filing |
| Instructor | Parent | TDLR-licensed instructor signs every certificate and keeps posted availability | New role and process |
| Classroom time | 34.2 h / 54 chapters | 360 min, at least 330 instruction, multimedia capped at 150 min | Excerpt and condense |
| Identity | 90 s window, 30% lockout, 10-challenge warmup | 2 per hour, or 12 of 20, or MFA; more than 30% wrong means exclusion | Reuse with a per-course profile; fix the warmup or use MFA |
| Media gates | Clips over 180 s | Clips over 180 s, bank of 4 or more, rewatch, answer never shown | Reuse |
| Unit questions | Module banks of 10–20 | 2 per Topic 2–8, banks of 10 or more | Remap to POI topics |
| Final | 30 Q, 70%, 3 strikes | 30 Q or more, **two banks (signs and laws)**, 70% each, different questions on retest | Add bank split and per-bank scoring |
| Certificate | DEE-964 (two parts) | ADEE-1317, single part, P/score fields, instructor signer | Extend `certificates.py` |
| Drive log, parent linking, COPPA | Required | None; 18+ gate instead | Drop |
| Impact Texas | ITTD | ITAD | Change copy and links |
| Records | 3 years | 3 years plus the §84.503(e) transcript and per-unit time | Extend |

Sources: [16 TAC §84.503](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503); [16 TAC §84.501](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-501); [DPS ITD](https://www.dps.texas.gov/node/852); repo files `backend/compliance/config.py`, `backend/compliance/assessments.py`, `backend/certificates.py`.

The bilingual 54-chapter teen content already covers signs, right-of-way, alcohol and drugs, distraction, night driving and seat belts. Cutting it to 330 minutes is mostly editing. The new writing is the adult-specific framing, the SB 1366 work-zone penalties, and an audit against the POI objectives list. Gamified mini-games should stay outside instructional time, or be clearly instructional, because §84.503(b) bans "unrelated" material during instruction. That ban also rules out family-bundle promos inside the course.

## A $29 all-in, Spanish-native course undercuts the majors' $34.95

Pricing has converged on about $29–$35 all-in:

| Provider (TDLR #) | Advertised | Mandatory add-on | Spanish adult course |
|---|---|---|---|
| Aceable (C2839) | $49 sale / $99 "list" | None shown | Not offered; its Spanish-slug URL serves English |
| I Drive Safely (C3249) | $29 / $69 "list" | $5.95 certificate and handling fee | Not stated |
| DriversEd.com (C3244) | $29 / $69.95 "list" | $5.95 certificate and handling fee | Not stated |
| NextDoorDriving (C3424) | $34.95 | $0 | Offered (search snippet) |
| NHSA (C3042) | $28.95 | $0 | Unknown |
| National Driver Training | $38 | "NO hidden fees" | English and Spanish |
| GetDriversEd (C3429) | $68.99; $99.99 "Same-Day Kit" | None shown | Spanish |

Sources: [Aceable](https://www.aceable.com/drivers-ed/texas-adult/); [Aceable "curso" page](https://www.aceable.com/drivers-ed/curso-de-manejo-para-adultos); [I Drive Safely](https://www.idrivesafely.com/drivers-ed/texas/adult-driver-education/); [DriversEd.com](https://www.driversed.com/texas/adult-drivers-ed.aspx); [NextDoorDriving cost table](https://nextdoordriving.com/texas/tx-adult-drivers-ed-cost); [NDT](https://nationaldrivertraining.com/states/TX/TX-Adult.php); [GetDriversEd](https://getdriversed.com/courses-details/adult-drivers-ed-texas/en/es).

Several features are table stakes because everyone has them:

- the built-in DPS knowledge test;
- instant or same-day e-certificates;
- audio read-along;
- money-back guarantees.

The majors also rely on:

- perpetual countdown timers;
- inflated "list" anchors;
- a footnoted $5.95 fee that passes through TDLR's $1 cost;
- a negative-option Allstate Roadside subscription (one month free, then $5/month) offered at checkout ([I Drive Safely](https://www.idrivesafely.com/drivers-ed/texas/adult-driver-education/); [DriversEd.com](https://www.driversed.com/texas/adult-drivers-ed.aspx)).

Some providers charge for faster certificates. GetDriversEd's Same-Day Kit costs $31 more. Bundles that include the road test exist only at local in-car schools, at **$549–$699** ([My First Drive](https://myfirstdrive.net/Package/Min-Adult-Complete-Drivers-Ed-Package)). The leaders' review moat is real: Aceable shows 4.8 from about 45.9K Trustpilot reviews, measured company-wide. The Spanish-capable competitors are small brands with thin pages.

Goodlane should not lead on "no hidden fees" alone, because NDT and NextDoor already claim it. What it can uniquely combine is three things. The first is an **honest $29 all-in price**: no certificate fee, no timers, no subscriptions. The second is a **genuinely Spanish-native course with a Spanish DPS final**. The third is a **post-certificate concierge**: ITAD reminders, knowledge-credit and ITAD clocks, document checklists, and TPST referral partners. The unit economics are thin. After the $1 certificate number, every completion also carries instructor attestation cost, so the instructor contract should be priced per certificate or as a capped retainer. Price below about $25 adds nothing against NHSA's $28.95. A family bundle (teen PTDE plus adult for an older sibling) is a natural cross-sell. No public count of ADE-1317 completions exists. Versa uploads since August 2026 make an open-records request the best route to sizing the market.

## Ordered launch checklist

| # | Step | Cost / gate | Basis |
|---|---|---|---|
| 1 | Confirm Goodlane's current TDLR status and choose the sequence: Initial Online Only (adult and teen-AMI attributes) then add PT, or PT then Add Endorsement (Online) | $800 total either way | [Versa guides](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Add-Endorsement.pdf) |
| 2 | Send TDLR one written question list: DES010N status; physical/virtual address; demo credentials; DPS-verbatim vs provider banks; Spanish final for ADE; MFA acceptance; whether the translation declaration applies; processing time | Free | Gaps noted above |
| 3 | Contract a TDLR-licensed DE instructor trained in the adult curriculum; set posted support hours | Instructor license $50 + $25/yr; per-certificate attestation fee | [§84.503(a)(4), (f), (i)](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503) |
| 4 | Prepare entity items: DES138N $10K bond, FEIN, DBA, ADA deaf/HoH plan, owner background checks | Bond premium; 1–6 weeks for checks | [TDLR Apply](https://www.tdlr.texas.gov/driver/education/providers/apply.htm) |
| 5 | File in Versa with the instructor license number; work through the deficiency emails | $500 or $300 | [Versa Online-Only guide](https://www.tdlr.texas.gov/driver/files/versa-guides/Driver-Education-Provider-Initial-Online-Only-Application-Training-Guide.pdf) |
| 6 | Write the 330-minute EN/ES curriculum mapped to the nine POI-Adult topics plus the §3.2 objectives; SB 30 video; video ≤150 min; word count ÷ 180; translation declaration | Content effort | [POI-Adult May 2026](https://www.tdlr.texas.gov/driver/forms/POI-adult-driver-education-6-Hour.pdf) |
| 7 | Build the per-course §84.503 compliance profile: identity (MFA or a warmup fix), POI-topic participation banks (10 per topic, ask 2), media gates, two-bank 30-question final with per-bank 70%, retest with new questions, 3 strikes | Engineering | [§84.503(c)–(d)](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503) |
| 8 | Site requirements: 18+ enrollment gate, out-of-state exemption messaging, provider name and license # on registration and payment pages, single domain, no ads during instruction, free review of completed units | Engineering | [§84.503(j)](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-503) |
| 9 | Adopt an enrollment contract based on ADE-005-2 (72 h / 3-business-day cancellation, $50 cap, 30-day refunds) | Legal review | [ADE-005-2](https://www.tdlr.texas.gov/driver/forms/ade-005-2-adult-6-hour-enrollment-contract.pdf) |
| 10 | Advertise only "Coming Soon" until approval; take no adult enrollments or payments before then | Compliance | [§84.80](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-80) |
| 11 | On approval: request the DPS Class C exams in EN and ES from TPSTProgram@dps.texas.gov; load them into secure banks | Free | [DPS Section 23](https://www.dps.texas.gov/node/5515) |
| 12 | Receive the ADEE-1317 template; order certificate numbers; wire up serial issuance, instructor e-signature, P/score fields, locked PDF, delivery within 15 working days | $1 per number | [Order Certificates](https://www.tdlr.texas.gov/driver/education/providers/order-certificates.htm); [FAQ](https://www.tdlr.texas.gov/driver/docs/driver-education-provider-certificate-faq.pdf) |
| 13 | Build the Versa CSV export (ADE / ONLINE ADULT / 6 hours); upload within 15 calendar days; validate rows before upload | Ops | [Upload guide](https://www.tdlr.texas.gov/driver/files/versa-guides/training-guide-for-uploading-driver-education-certificate-data.pdf) |
| 14 | Records: 3-year retention, §84.503(e) question transcript and per-unit time, certificate reconciliation ledger | Engineering | [§84.81](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-81); [§84.43](https://www.law.cornell.edu/regulations/texas/16-Tex-Admin-Code-SS-84-43) |
| 15 | Post-course journey: ITAD link and 90-day reminder, two-year knowledge-credit clock, name-match warning, DPS document checklist, TPST partner referrals | Product | [ITAD FAQ](https://impacttexasdrivers.dps.texas.gov/ITaD/FAQ.aspx); [DPS TPST](https://www.dps.texas.gov/node/853) |
| 16 | Launch at $29 all-in with the license # on every ad; then run annual renewal ($100 + DES149N), instructor CE, GovDelivery monitoring for POI changes | Recurring | [TDLR Renew](https://www.tdlr.texas.gov/driver/education/providers/renew.htm) |

## Conclusion

The adult course is easier to build and harder to staff than PTDE. Regulators let Goodlane avoid an instructor of record for the teen product, and that advantage is gone here. Every ADEE-1317 needs a licensed instructor's signature, so the real build decision is commercial, not technical: what one instructor-attestation costs against a $28 margin after the certificate fee. The Online endorsement that enables the adult course also enables a non-parent teen AMI course. That makes the $300 endorsement a platform bet rather than a single SKU.

The few places where Goodlane's code disagrees with §84.503 are informative. The identity warmup, the single-bank final and the global §84.501 constants all show that the compliance engine needs per-course rule profiles before it can carry a second regulated product. Building that abstraction now also prepares it for later SKUs, such as traffic school. Strategically, the open lane is Spanish. The incumbents rank for Spanish queries but serve English pages, and DPS supplies a Spanish knowledge exam. The cheapest way to stand out is to ask TDLR in writing whether a Spanish final is acceptable for an ADE course, and then build around a yes.
