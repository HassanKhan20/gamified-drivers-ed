# Adult (18–24) six-hour online course — build contract (2026-12-17)

Rules source: `reports/Texas adult driver ed requirements.md` (16 TAC §84.503,
POI-Adult Six-Hour May 2026, 37 TAC §15.64, ADE-005-2, ADEE-1317, Versa guide).
Read it. Same ground rules as `2026-12-16-tdlr-p0-build-contract.md` (own your
files, re-read before edit, no git, bilingual, DESIGN.md, no fake UI, audit via
log_event, retain_until 3y+1d, no cascades). The teen course must keep working:
run all suites before finishing.

## Course shape
- 8 instructional units = POI topics 1–8 (`A1`…`A8`); POI topic 9 = the final.
- ≥ 330 measured instructional minutes total (words ÷ 180 + ≤ 1.5 min per
  knowledge-check question + 1 min per chart + video, video ≤ 150 min total).
  Target ≈ 345. Chapter `minutes` = its measured content, rounded down.
- Must also cover: anatomical gifts, litter, water safety, unattended children,
  child seats, motorcycle awareness, SB 1366 work zones, human trafficking,
  street racing, Move Over, Driving with Disabilities (5 items), CSEA traffic
  stops **with the CSEA video** (reuse the teen `media` entry of chapter 11.4).
- Condensing/adapting teen content (`frontend/scripts/curriculum*.js`) is
  allowed and encouraged — it is our own material; reframe for adults 18–24
  (ITAD, not ITTD; no parent; no GDL teen restrictions except as context).

## Files
| Owner | Files |
|---|---|
| ADULT-C1 (units A1–A4) | `frontend/scripts/adult/units_1_4.js`, `units_1_4_es.js`, `backend/compliance/adult_bank/participation_t2.json` … `t4.json` |
| ADULT-C2 (units A5–A8) | `frontend/scripts/adult/units_5_8.js`, `units_5_8_es.js`, `backend/compliance/adult_bank/participation_t5.json` … `t8.json` |
| ADULT-BANK | `backend/compliance/adult_bank/final_signs.json`, `final_laws.json` |
| ADULT-BACKEND | `backend/adult.py` (+ `backend/compliance/adult_*.py` as needed), tests `backend/tests/test_adult_*.py`; small edits to `main.py`, `billing.py`, `certificates.py`, `records.py`, `compliance/config.py`, `compliance/identity.py`, `compliance/timer.py` |
| ADULT-FRONTEND | `frontend/adult*.html` (new + replace `adult_learn.html`), `frontend/scripts/adult/adult_curriculum.js` (assembler), `frontend/scripts/adult/app.js` |

### Unit file format (EN)
```js
window.APEX_ADULT_UNITS = (window.APEX_ADULT_UNITS || []).concat([
  { id: "A1", num: 1, poiTopic: 1, title: "…", blurb: "…",
    chapters: [ { id: "A1.1", title: "…", minutes: 18, type: "reading",
                  body: ["…"], keyPoints: ["…"], quiz: [{q, options, correct, why}],
                  media: [ /* optional, same shape as teen media[] */ ] } ] }
]);
```
ES file: `window.APEX_ADULT_CURRICULUM_ES = Object.assign(window.APEX_ADULT_CURRICULUM_ES || {}, { "A1.1": {title, body, keyPoints, quiz}, … })` — identical structure and option order.
`frontend/scripts/adult/adult_curriculum.js` sorts `APEX_ADULT_UNITS` by num and exposes `window.APEX_ADULT_CURRICULUM = {course:"adult", units, allChapters, byId, nextChapter}`.

### Server banks (never sent with answers)
Same question shape as `backend/compliance/assessment_bank/mNN.json`
(`id, en{q,options}, es{q,options}, correct, explanation_en/es, source`).
- `participation_tN.json` (N = 2…8): ≥ 12 questions each (rule: ≥ 10).
- `final_signs.json`, `final_laws.json`: ≥ 45 each (15 per attempt × 3 fresh attempts). Signs described in words (no images); English sign wording kept verbatim in the ES version where a sign shows text.

## Backend API (ADULT-BACKEND implements, ADULT-FRONTEND consumes)
All under `/api/adult`, adult track required (`billing.allowed_tracks` contains `adult`).
- `GET  /status` → `{enrollment, units:[{id, unlocked, completed, participation:{required:2, passed}}], minutes:{credited, required:330}, final:{eligible, attempts, passed, signs_pct, laws_pct}, failed, certificate}`
- Chapter time: reuse `/api/compliance/timer/tick` with `lesson_id` = adult chapter id (`A3.2`); adult chapters' floors come from `backend/compliance/adult_minutes.json` (ADULT-BACKEND generates it from the unit files with a script).
- Chapter complete: `POST /api/adult/chapters/{id}/complete` (floor met + knowledge check ≥ 70 % via existing quiz grading or a local equivalent).
- Participation: `POST /api/adult/units/{unit}/participation/start` → 2 questions (no answers); `POST …/submit` `{answers:[{id, choice}]}` → `{passed}` only; wrong → new different questions on retry. Required for units 2–8 before the unit completes.
- Final: `POST /api/adult/final/start` → 15 signs + 15 laws (unseen first, shuffled options); `POST /api/adult/final/submit` → `{signs_pct, laws_pct, passed}` (each ≥ 70 %), 3 failed attempts → course failed. Eligible only after all units complete and ≥ 330 credited instructional minutes.
- Enrollment: `POST /api/adult/enroll` (18+ by DOB, legal name/DOB/address/phone, ADE-005-2 contract items, e-sign hash like family.py) → then checkout sku `adult`. Cancel window = later of 72 h and midnight of the 3rd business day; afterwards refund by clock hours not completed, ≤ $50 admin retained, within 30 days.
- Certificate: ADEE-1317 single part, Road Signs / Road Rules scores ("P" or %), signer = licensed instructor from env `GOODLANE_ADULT_INSTRUCTOR_NAME`, `GOODLANE_ADULT_INSTRUCTOR_LICENSE`; Versa CSV rows Record Type `ADE`, Course Type `ONLINE ADULT`, Classroom Hours 6.
- Availability: plan `adult` purchasable only when `provider_info.enrollment_open()` **and** env `GOODLANE_ADULT_ENABLED=1`. Otherwise UI shows "coming soon" honestly.
- Compliance profile per course: adult = no daily cap, identity ≥ 2 challenges per instructional hour with warm-up suitable for ~12 challenges (document the choice), same 90 s / 30 % rules, breaks allowed within the 30-min allowance.
