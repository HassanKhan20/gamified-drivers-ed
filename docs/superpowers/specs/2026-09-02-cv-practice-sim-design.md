# Goodlane Practice Sim — camera-graded driving habits

**Date:** 2026-09-02
**Status:** approved, implementing
**Scope:** new subsystem — `frontend/practice.html`, `frontend/scripts/cv/*`,
one backend table + two routes.

---

## 1. What it is

A drill where the student sits at their laptop, holds an imaginary steering
wheel in the air, and drives a 3D road scene **with their hands**. The webcam
watches them and grades the habits that actually matter for a beginner:

- hands on the wheel at 9-and-3
- signal before the maneuver, not during it
- mirror check on the target side
- shoulder check into the blind spot before crossing a line
- eyes on the road between checks
- signal cancelled after the maneuver

It is aimed at the student who has never sat in a driver's seat and is nervous
about it. The point is muscle memory and scan habits, not vehicle dynamics.

### Decisions taken (locked)

| Question | Decision |
|---|---|
| CV fidelity | Real, live. MediaPipe in the browser. |
| Setup | Desk + laptop webcam. No wheel, no car. |
| Format | Live 3D road scene; maneuvers are cued but performed unprompted. |
| Controls | Hands steer; keyboard for throttle/brake. |
| Privacy | 100% on-device inference. No frames, no landmarks leave the browser. |
| Packaging | Bundled free inside the $29 PTDE SKU. |

### Explicit non-goals

- **No TDLR hour credit.** This is practice, not §84.501 classroom content. It
  writes to its own table and never touches `chapter_seconds`. Counting it
  would put the provider application at risk.
- **No video storage.** Not now, not opt-in. See §7.
- **No replacement for behind-the-wheel.** Copy must never imply it is.
- **Not a gate.** Failing a drill blocks nothing. It is a mirror, not a wall.

---

## 2. Perception layer

MediaPipe Tasks Vision, loaded from CDN as an ES module. Two models:

| Model | Gives us | Used for |
|---|---|---|
| `PoseLandmarker` (lite) | 33 body landmarks | wheel angle, hands-up, signal reach, posture |
| `FaceLandmarker` (+ `outputFacialTransformationMatrixes`) | 4x4 head-pose matrix | yaw/pitch in **degrees** |

The face matrix is the load-bearing part. A mirror glance and a shoulder check
differ only in how far the head turns; guessing that from ear-spacing is mush.
The transformation matrix gives real angles, so the threshold table is
defensible rather than vibes.

`HandLandmarker` (grip, hand-over-hand) is deliberately **not** loaded. Third
model, ~45% more per-frame cost, and grip is the least important habit for
someone who has never driven. The detector interface leaves a slot for it.

### Frame output

The detector emits one normalized `Perception` object per processed frame:

```
{ t, faceOk, poseOk, yawDeg, pitchDeg, rollDeg,
  handsOnWheel, wheelAngleDeg, leftHandZone, rightHandZone, quality }
```

Everything downstream consumes only this. The detector is swappable and the
grading logic never sees a landmark.

### Angles are relative to calibrated neutral

All yaw/pitch are reported as **deltas from the student's captured neutral
pose**, which makes the exact Euler convention non-critical and absorbs camera
angle, seat height, and posture differences.

### Degradation ladder

1. Both models running → full grading.
2. Face model fails or runs slow → yaw approximated from pose ear/nose
   asymmetry; blind-spot vs. mirror discrimination marked `low_confidence`.
3. Pose only → steering + hands-on-wheel graded, head checks `n/a`.
4. No camera / denied / declined → keyboard driving, all CV items `n/a`.

`n/a` is never scored as a pass **or** a fail. Per `DESIGN.md` §8, a pass is
only ever written when the student actually did the thing.

---

## 3. Calibration (~20s, once, re-runnable)

| Step | Prompt | Captures |
|---|---|---|
| 1 | "Sit how you'd sit in a car. Look straight ahead." | neutral yaw/pitch, shoulder width, face scale |
| 2 | "Hands up like you're holding the wheel at 9 and 3." | wheel-zone box, neutral wrist-line angle, hand separation |
| 3 | "Now look over your left shoulder, like a blind-spot check." | personal max yaw |

Blind-spot threshold is set to **60% of the student's own measured max yaw**,
floored at 30°. This is the accessibility mechanism: a student with limited
neck rotation is graded against their own range, not an able-bodied default.
A **reduced-mobility mode** goes further — it substitutes a mirror check for
the shoulder check and says so plainly on the report card.

Calibration is stored in `localStorage` per user, versioned, and invalidated
if the camera resolution changes.

### Threshold table (deltas from neutral, after calibration scaling)

| Event | Condition | Dwell |
|---|---|---|
| mirror glance (side) | 12° ≤ abs(yaw) < 35° toward that side | ≥ 120 ms |
| rearview check | pitch up ≥ 8° and abs(yaw) < 12° | ≥ 120 ms |
| blind-spot check | abs(yaw) ≥ `bsThreshold` toward that side | ≥ 200 ms |
| eyes off road | abs(yaw) > 12° or face lost | > 2.0 s |

Enter/exit thresholds are separated by 7° of hysteresis so a head hovering on
the boundary doesn't strobe the event stream.

---

## 4. Controls

**Steering** is the angle of the left-wrist → right-wrist vector, minus the
calibrated neutral, EMA-smoothed (α = 0.35), with a ±5° deadzone and full lock
at ±40° of hand tilt. Hands leaving the wheel zone decays steering toward
centre and raises a live "hands on the wheel" cue — it does not snap the wheel
straight, which would feel broken and grade unfairly.

**Turn signal** uses the real-world stalk motion, which is the nice part: in a
US car you push the stalk **down for left, up for right**. So the left hand
leaving the wheel zone downward arms the left signal; upward arms the right.
The student learns the actual motion, not an invented gesture. The hand must
return to the wheel within 1.5 s or `hands_on_wheel` starts accruing against
them.

**Throttle/brake** stay on `W`/`S` — feet aren't in frame, and inventing a
gesture for "brake" would teach a motion that transfers to nothing.

---

## 5. Grading

The scene emits maneuver events (`lane_change_left`, `turn_right`, …). Each
opens a **grading window** that closes when the car finishes the move. The
rubric mirrors `drive.html`'s existing `addCheck`/`markCheck` shape so the
report card and the drive end-card stay visually and conceptually the same.

Per maneuver:

| Check | Passes when |
|---|---|
| `signal_before` | signal on ≥ 1.5 s before movement starts |
| `mirror_check` | side-mirror glance within 6 s before the move |
| `blind_spot_check` | shoulder check to the target side within 3 s before |
| `order_correct` | signal → mirror → blind spot → move, in that order |
| `hands_on_wheel` | ≥ 85% of the window with both hands up |
| `eyes_on_road` | no look-away > 2.0 s inside the window |
| `signal_cancel` | signal off within 3 s of completing |

Session-level: `scan_cadence` (a mirror check at least every 8 s while
cruising), `no_collision`, `within_limit`.

Scoring is the sum of passed point values, same as the drive sim. The report
card shows a **timeline per maneuver** — a horizontal track with the signal,
mirror, and shoulder-check marks placed where they actually happened relative
to the move. That timeline is the teaching artifact; the score is secondary.

`order_correct` is the check most students will fail first, and it is the one
that matters: nearly everyone eventually signals and eventually looks, but
doing it *after* starting to move is exactly the habit that causes merge
collisions.

---

## 6. Files

```
frontend/practice.html              page: scene + camera + HUD + report card
frontend/scripts/cv/detector.js     MediaPipe wrapper → Perception frames
frontend/scripts/cv/calibration.js  3-step baseline capture + persistence
frontend/scripts/cv/gestures.js     pure: Perception stream → discrete events
frontend/scripts/cv/rubric.js       pure: events + maneuvers → graded rubric
frontend/scripts/cv/package.json    {"type":"module"} — lets `node --test` run
frontend/scripts/cv/tests/*.test.js
```

`gestures.js` and `rubric.js` are **pure functions over plain objects** — no
DOM, no MediaPipe, no clock. That is what makes the grading logic testable
without a camera, which is the only way to trust it.

`drive.html` is deliberately **not refactored**. It is a 2488-line file whose
rubric `DESIGN.md` §8 calls production-critical; extracting its scene to share
with the practice sim would put that at risk for no user-visible gain today.
The practice sim gets its own smaller scene (straight multi-lane road with
moving traffic; no intersections needed for v1). The duplication is real and
is the accepted cost. If a third scene ever appears, extract then.

The `package.json` is a two-line file declaring `type: module` so Node's
built-in test runner resolves the ES modules. It is not a build step, adds no
dependency, and ships nothing to the browser.

---

## 7. Privacy

- Inference runs in-browser via WASM/WebGL. No frame, image, or landmark is
  transmitted, stored, or written to disk.
- The `<video>` element is `muted` and `playsinline`, and its stream tracks are
  explicitly stopped on drill end, page hide, and `beforeunload`.
- The camera panel shows a live "on-device" indicator with a one-click kill
  switch that ends the stream immediately and drops to keyboard mode.
- The backend receives only the numeric rubric result. The submission is
  schema-validated and bounded; there is no field that could carry an image.
- Copy states this in plain language *before* the permission prompt, because
  the audience includes minors and their parents, and the prompt is the moment
  they decide whether to trust us.

This is why opt-in clip saving was rejected: it would mean storing video of
minors, with retention, deletion, encryption, and consent obligations
attached, in exchange for a feature nobody has asked for yet.

---

## 8. Backend

New table `practice_sessions`, rubric numbers only:

```sql
id, user_id, drill_id, duration_sec, maneuvers_total, maneuvers_clean,
score, cv_mode, rubric_json, created_at
```

`cv_mode` is one of `full | pose_only | keyboard`, so we can later tell whether
a low score meant a shaky driver or a bad webcam.

- `POST /api/practice/sessions` — `Depends(require_teen)` (PTDE entitlement),
  daily submission cap, XP award, `log_event()` audit row.
- `GET /api/practice/sessions/recent` — history for the dashboard.

Audit rows go through `compliance/audit.log_event()`, never a direct insert —
the hash chain is what makes the log tamper-evident.

---

## 9. Testing

**Backend (`pytest`):** auth required, 402 without entitlement, field bounds,
happy path, audit row written and chained, daily cap enforced.

**Frontend (`node --test frontend/scripts/cv/tests/`):** synthetic Perception
streams driven through `gestures.js` and `rubric.js`:

- a clean lane change passes every check
- signalling *after* the move fails `signal_before` and `order_correct`
- a mirror glance is not accepted as a blind-spot check
- a blind-spot check below the dwell threshold doesn't count
- hysteresis: a head oscillating on the boundary emits one event, not twelve
- `n/a` propagates as neither pass nor fail into the score
- reduced-mobility mode substitutes the mirror check and flags it

**Manual:** light and dark mode; camera denied; camera unplugged mid-drill;
`python scripts/design_lint.py` clean.
