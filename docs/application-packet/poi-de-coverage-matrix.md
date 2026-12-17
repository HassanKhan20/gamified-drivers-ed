# POI-DE coverage matrix

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: checked on 2026-12-16 against the TDLR *Program of Organized Instruction for
Driver Education and Traffic Safety (POI-DE)*, May 2026, classroom phase of each module
(units x.1.y).

---

## 1. Method

- The instructional text of every chapter in `frontend/scripts/curriculum.js` (body,
  key points, scenarios and knowledge-check questions) was searched with a regular
  expression for each POI unit and lettered item checked. The chapter list shows where
  the topic is actually taught (number of matches in brackets where it helps).
- **Covered**: the topic is taught in the chapters listed. **Partial**: some lettered
  items are taught and others are not, or only mentioned in passing. **Not found**: no
  instructional text matches.
- A search hit shows the topic is present, not that it is taught to the depth the POI
  expects. TDLR's reviewer should read the chapters named.
- Our modules are not numbered like the POI's. The POI's per-module classroom
  progress assessments (1.1.8, 2.1.7, 3.1.5, …, 12.1.1) are covered by our 12 server-graded
  module tests and the 30-question final exam, all with 70 % mastery (Specification 03).
- The POI's in-car phases (x.2, x.3) are delivered by the parent-instructor and recorded
  in the driving log (`backend/drivelog.py`, Specification 04), not by the online course.

---

## 2. Matrix

### POI Module One: Traffic Laws (Module 1 must total at least 6 hours; ours: 420-minute floor)

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 1.1.1 | Introduction (HTS, driving as a privilege) | 1.1, 1.2, 1.6 | Covered | |
| 1.1.2 | Your licence to drive (learner licence, classes, restrictions, endorsements, suspension, registration, insurance) | 1.2, 1.6, 1.7, 9.3 | Covered | |
| 1.1.3 | Right-of-way (intersections, railroad crossings, Move Over §545.157, school buses, pedestrians) | 1.8, 4.1, 5.3, 5.4, 5.6, 11.3 | Covered | |
| 1.1.4 | Traffic control devices (signs, signals, markings) | 1.9, 1.10 | Covered | |
| 1.1.5 | Controlling traffic flow (signals incl. hand signals, passing, parking, backing, following interval, oversize vehicles, speed limits incl. beaches, lights, freeways, fatigue, emergencies, work zones) | 1.11, 1.12, 3.2, 4.4, 5.2, 6.6, 9.4, 10.1, 11.3 | Covered | Oversize: 1.11, 5.2. Beaches: 1.12, 9.4. Work zones: 6.6, 11.3 (the 2025 work-zone law, SB 1366, is mentioned once, in 3.2). |
| 1.1.6 | Alcohol and other drugs (intoxication offences, open container, ALR, implied consent, minors) | 1.13, 7.1, 7.2, 7.3 | Covered | |
| 1.1.7 | Cooperating with other roadway users (vulnerable users, Good Samaritan, bicycles, motorcycles, trucks, light rail, NEVs, horses, farm equipment, scooters, open truck beds, law-enforcement stops, false ID, DPS keys to safe driving, cargo, carbon monoxide) | 1.14, 1.15, 5.1, 5.2, 10.3, 11.4 | Covered | |

### POI Module Two: Driver Preparation

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 2.1.1 | Pre-drive tasks | 2.1 | Covered | |
| 2.1.2 | Occupant protection (belts, airbags, child seats, hot cars) | 2.5, 1.15 | Covered | Teen belt-use statistics only in passing (2.5, 9.1). |
| 2.1.3 | Symbols and devices (warning lights, mirrors, glare) | 8.3, 2.1, 2.3 | Covered | |
| 2.1.4 | Starting tasks | 2.1, 8.3 | Partial | "Vehicle operating space" (2.1.4(B)) not found. |
| 2.1.5 | Vehicle operation and control tasks | 2.2, 2.3, 3.1 | Covered | |
| 2.1.6 | Post-drive tasks | 10.1, 2.5 | Partial | Brief. |

### POI Module Three: Vehicle Movements

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 3.1.1 | Visual and mental attention, communication (fields of vision, targeting, roundabouts) | 2.2, 2.3, 4.1 | Partial | Roundabouts: one mention (4.1). |
| 3.1.2 | Reference points | 4.2 | Partial | One mention. |
| 3.1.3 | Vehicle balance (weight transfer) | 3.3 | Partial | Roll / pitch / yaw (3.1.3(E)) not found. |
| 3.1.4 | Vehicle maneuvers (lane change, turnabouts, parking) | 2.3, 4.2, 4.3, 4.4 | Covered | |

### POI Module Four: Driver Readiness

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 4.1.1 | Driving practices | 1.12, 1.15, 12.2 | Partial | Route planning (D, E) and commentary driving (F, G) not found. |
| 4.1.2 | Fatigue | 1.12, 7.2 | Covered | |
| 4.1.3 | Aggressive driving | 1.15 | Partial | Four mentions, one chapter. |
| 4.1.4 | Community Safety Education Act | 11.4 (with the TDLR "Flashing Lights" video), 1.15 | Covered | Taught in our Module 11. |
| 4.1.5 | Texas Driving with Disabilities Program (all five items) | 12.2, 1.6 | Covered | Taught in our Module 12. |

### POI Module Five: Risk Reduction (Management)

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 5.1.1 | Risk factors (incl. street racing §545.420) | 1.2, 1.12, 11.2 | Partial | Top five Texas crash contributing factors (K) and crash rates by age (L) only in passing. |
| 5.1.2 | Space management | 2.2, 5.2, 6.2, 6.3 | Partial | We teach the Smith System and space cushions; the POI's "SEE iT" system is not named. |

### POI Module Six: Environmental Factors

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 6.1.1 | Environmental characteristics (intersections, roadway types) | 1.8, 1.12, 4.1, 4.4 | Covered | |
| 6.1.2 | Environmental risk factors (night, rain, fog, dust, ice) | 6.1, 6.2, 6.3 | Partial | Low / moderate / complex risk environments named once (2.5). |

### POI Module Seven: Distractions

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 7.1.1 | Distractions (phones, texting law, passengers) | 6.4, 9.2, 9.3 | Covered | |
| 7.1.2 | Divided-attention performances | 7.1, 9.2 | Partial | Few mentions. |

### POI Module Eight: Alcohol and Other Drugs

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 8.1.1 | The alcohol and other drugs problem | 1.13, 7.1 | Covered | |
| 8.1.2 | Alcohol-related crash problems | 1.13, 7.1, 7.2 | Partial | Factors behind underage drinking (E) not found. |
| 8.1.3 | Physiological effects (BAC, elimination) | 1.13, 7.1 | Covered | |
| 8.1.4 | Psychological effects | 1.13, 7.2 | Covered | |
| 8.1.5 | Other drugs (incl. combined effects) | 7.2, 1.13 | Covered | |
| 8.1.6 | Zero tolerance | 7.1, 1.13 | Covered | |

### POI Module Nine: Adverse Conditions

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 9.1.1 | Adverse weather and reduced visibility (incl. Turn Around Don't Drown) | 6.1, 6.2, 6.3, 1.12 | Covered | |
| 9.1.2 | Traction loss (hydroplaning, skids) | 6.1, 3.3, 10.1 | Covered | |
| 9.1.3 | Emergencies (crash duties, first aid) | 10.1, 10.2, 10.3 | Covered | |

### POI Module Ten: Vehicle Requirements

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 10.1.1 | Vehicle malfunctions | 8.3, 10.1 | Covered | |
| 10.1.2 | Vehicle maintenance | 8.3 | Covered | |
| 10.1.3 | Trip planning | 1.10 | Not found | One passing mention only. |

### POI Module Eleven: Consumer Responsibilities

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 11.1.1 | Vehicle use and ownership (buying, costs, financing, inspection) | 8.4, 8.2 | Covered | |
| 11.1.2 | Vehicle insurance | 1.7, 8.1 | Partial | Liability, PIP, uninsured/underinsured, collision and comprehensive covered; medical payments not found; towing and rental only in a knowledge-check question (8.1). |
| 11.1.3 | Environmental protection and litter prevention | 11.7 | Covered | |
| 11.1.4 | Anatomical gifts | 12.1 | Covered | |
| 11.1.5 | Recreational water safety (TPWD video) | 11.6 (with the TPWD "Never Happens" video) | Covered | |
| 11.1.6 | Human trafficking | 11.1 | Covered | |

### POI Module Twelve: Personal Responsibilities

| POI unit | Topic | Goodlane chapters | Status | Notes |
|---|---|---|---|---|
| 12.1.1 | Comprehensive classroom progress assessment | Final exam (server test, 30 questions from all 12 banks) | Covered | Specification 03. |
| 12.1.2 | Driver licensing (A–D privilege and responsibility; E documents) | 1.2, 9.3 | Partial | Insurance discount (E), job opportunities incl. becoming a driver education instructor (F), and additional driver education courses (G) not found. |

---

## 3. Items not found or partial (to add before submission)

| POI item | What is missing |
|---|---|
| 2.1.4(B) | Vehicle operating space |
| 3.1.3(E) | Roll, pitch and yaw |
| 4.1.1(D)–(G) | Route planning; commentary driving and how to practise it |
| 5.1.1(K)–(L) | Top Texas crash contributing factors; crash rates by age (passing mentions only) |
| 5.1.2 | The "SEE iT" space management system by name |
| 8.1.2(E) | Factors that influence underage drinking |
| 10.1.3 | Trip planning |
| 11.1.2 | Medical payments coverage; towing and labour, rental reimbursement (only in a quiz) |
| 12.1.2(E)–(G) | Insurance discount; job opportunities in the HTS incl. driver education instructor; additional courses |
| 3.1.1, 3.1.2, 4.1.3, 7.1.2 | Present but thin (roundabouts, reference points, aggressive driving, divided attention) |

These gaps are also listed in `README.md` (Known gaps). The content-time shortfall in
Specification 02 §7 is a separate issue: adding the missing items above would also add
instructional minutes.
