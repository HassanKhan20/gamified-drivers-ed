import test from 'node:test';
import assert from 'node:assert/strict';

import { runFrames } from '../gestures.js';
import { gradeManeuver, gradeSession, toSubmission, handsDuty, CV_MODE, CHECKS } from '../rubric.js';
import { cleanLaneChange, buildFrames, check, statusOf } from './helpers.js';

function grade(overrides = {}, opts = {}) {
  const { frames, maneuver } = cleanLaneChange(overrides);
  const { events } = runFrames(frames);
  return { graded: gradeManeuver(maneuver, events, frames, opts), events, frames, maneuver };
}

test('a textbook lane change passes every check', () => {
  const { graded } = grade();
  const failures = graded.checks.filter((c) => c.status !== 'pass');
  assert.deepEqual(failures.map((c) => `${c.id}:${c.status}`), []);
  assert.equal(graded.clean, true);
  assert.equal(graded.earned, graded.possible);
});

test('signalling after the move fails both the signal and the sequence', () => {
  // Signal comes at 4.2s — the car started moving at 4.0s.
  const { graded } = grade({ signalAt: [4200, 4500], cancelAt: null });

  assert.equal(statusOf(graded, 'signal_before'), 'fail');
  assert.equal(statusOf(graded, 'order_correct'), 'fail');
  // The looking was still done, and still gets credit.
  assert.equal(statusOf(graded, 'mirror_check'), 'pass');
  assert.equal(statusOf(graded, 'blind_spot_check'), 'pass');
});

test('signalling too close to the move fails on timing, and says by how much', () => {
  const { graded } = grade({ signalAt: [3500, 3800] });
  const c = check(graded, 'signal_before');
  assert.equal(c.status, 'fail');
  assert.match(c.detail_en, /0\.5s before/);
  assert.match(c.detail_es, /0\.5s antes/);
});

test('a mirror glance does not satisfy the blind-spot check, and the card says why', () => {
  const { graded } = grade({ blindAt: null, mirrorAt: [3000, 3400], mirrorDeg: -20 });
  const c = check(graded, 'blind_spot_check');
  assert.equal(c.status, 'fail');
  assert.match(c.detail_en, /Mirror only/);
});

test('doing everything in the wrong order fails only the order check', () => {
  // Shoulder check first, then the mirror, then the signal — all before the
  // move, so each individual check passes and only the sequence is wrong.
  const { graded } = grade({
    signalAt: [3500, 3800], blindAt: [1000, 1400], mirrorAt: [2000, 2400],
  }, {});
  assert.equal(statusOf(graded, 'mirror_check'), 'pass');
  assert.equal(statusOf(graded, 'order_correct'), 'fail');
  assert.equal(check(graded, 'order_correct').detail_en, 'Right actions, wrong order');
});

test('a check that happened too long before the move does not count', () => {
  // Shoulder check at 0.4s, move at 4.0s — a 3.6s gap. Traffic changes in that
  // time; the lookback window is what makes the check mean anything.
  const { graded } = grade({ blindAt: [200, 400] });
  assert.equal(statusOf(graded, 'blind_spot_check'), 'fail');
});

test('leaving the signal on after the maneuver fails the cancel check', () => {
  const { graded } = grade({ cancelAt: null });
  assert.equal(statusOf(graded, 'signal_cancel'), 'fail');
});

test('hands off the wheel for most of the maneuver fails the duty cycle', () => {
  const { frames, maneuver } = cleanLaneChange({ signalAt: [1000, 5500] });
  const { events } = runFrames(frames);
  const graded = gradeManeuver(maneuver, events, frames, {});
  const c = check(graded, 'hands_on_wheel');
  assert.equal(c.status, 'fail');
  assert.match(c.detail_en, /keep both hands up/);
});

test('reduced-mobility mode accepts a mirror check for the blind spot, and labels it', () => {
  const { graded } = grade({ blindAt: null, mirrorAt: [3000, 3400], mirrorDeg: -20 },
    { reducedMobility: true });
  const c = check(graded, 'blind_spot_check');
  assert.equal(c.status, 'pass');
  assert.equal(c.substituted, true);
  assert.match(c.label_en, /mirror/i);
  assert.match(c.detail_en, /reduced-mobility/i);
});

test('reduced-mobility mode still fails a student who checked nothing', () => {
  const { graded } = grade({ blindAt: null, mirrorAt: null }, { reducedMobility: true });
  assert.equal(statusOf(graded, 'blind_spot_check'), 'fail');
});

test('keyboard mode marks camera checks n/a — never a free pass', () => {
  const { graded } = grade({}, { cvMode: CV_MODE.KEYBOARD });
  for (const id of ['mirror_check', 'blind_spot_check', 'order_correct', 'hands_on_wheel', 'eyes_on_road']) {
    assert.equal(statusOf(graded, id), 'na', `${id} should be n/a without a camera`);
  }
  assert.equal(statusOf(graded, 'signal_before'), 'pass');
});

test('n/a checks are excluded from the score denominator, not counted against', () => {
  const { graded: full } = grade({}, { cvMode: CV_MODE.FULL });
  const { graded: kb } = grade({}, { cvMode: CV_MODE.KEYBOARD });

  assert.ok(kb.possible < full.possible, 'n/a checks must leave the denominator');
  assert.equal(kb.earned, kb.possible, 'a clean keyboard run is still 100%');
  assert.equal(kb.failed, 0);
  assert.ok(kb.na > 0);
});

test('pose-only mode grades the body but not the head', () => {
  const { graded } = grade({}, { cvMode: CV_MODE.POSE_ONLY });
  assert.equal(statusOf(graded, 'hands_on_wheel'), 'pass');
  assert.equal(statusOf(graded, 'mirror_check'), 'na');
  assert.equal(statusOf(graded, 'blind_spot_check'), 'na');
});

test('the timeline places each mark where it actually happened', () => {
  const { graded } = grade();
  const tl = graded.timeline;
  assert.ok(tl.signal < tl.mirror, 'signal precedes the mirror check');
  assert.ok(tl.mirror < tl.blindSpot, 'mirror precedes the shoulder check');
  assert.ok(tl.blindSpot < tl.moveStart, 'shoulder check precedes the move');
  assert.ok(tl.moveEnd <= 1.0);
});

test('the timeline shows a late signal landing after the move', () => {
  const { graded } = grade({ signalAt: [4200, 4500], cancelAt: null });
  assert.equal(graded.timeline.signal, null, 'a signal after the move is not a qualifying signal');
});

// ---------- session level ----------

function session(extra = {}) {
  const { frames, maneuver } = cleanLaneChange();
  const { events } = runFrames(frames);
  return gradeSession({
    drillId: 'lane_changes', maneuvers: [maneuver], events, frames,
    durationSec: 8, collisions: 0, speedViolations: 0, ...extra,
  });
}

test('a clean session scores 100% and reports no focus area', () => {
  const r = session();
  assert.equal(r.percent, 100);
  assert.equal(r.focus, null);
  assert.equal(r.maneuversClean, 1);
  assert.equal(r.maneuversTotal, 1);
});

test('collisions and speeding are graded at the session level', () => {
  const r = session({ collisions: 2, speedViolations: 1 });
  const ids = r.sessionChecks.filter((c) => c.status === 'fail').map((c) => c.id);
  assert.deepEqual(ids.sort(), ['no_collision', 'within_limit']);
  assert.ok(r.percent < 100);
});

test('a long stretch with no scanning fails the cadence check', () => {
  const frames = buildFrames({ duration: 20000, yaw: [[1000, 1400, -20]] });
  const { events } = runFrames(frames);
  const r = gradeSession({ maneuvers: [], events, frames, durationSec: 20 });
  const cadence = r.sessionChecks.find((c) => c.id === 'scan_cadence');
  assert.equal(cadence.status, 'fail');
  assert.match(cadence.detail_en, /without a check/);
});

test('the focus area is the most valuable thing the student missed', () => {
  const { frames, maneuver } = cleanLaneChange({ blindAt: null, signalAt: null, cancelAt: null });
  const { events } = runFrames(frames);
  const r = gradeSession({ maneuvers: [maneuver], events, frames, durationSec: 8 });
  // blind_spot_check (25) outranks signal_before (20).
  assert.equal(r.focus.id, 'blind_spot_check');
  assert.ok(r.focus.label_es.length > 0, 'focus must carry Spanish copy too');
});

test('every check ships with both English and Spanish copy', () => {
  for (const [id, def] of Object.entries(CHECKS)) {
    assert.ok(def.label_en && def.label_en.length, `${id} missing label_en`);
    assert.ok(def.label_es && def.label_es.length, `${id} missing label_es`);
    assert.notEqual(def.label_en, def.label_es, `${id} Spanish label looks untranslated`);
  }
});

test('every graded check carries Spanish detail copy alongside English', () => {
  const r = session({ collisions: 1, speedViolations: 2 });
  const all = [...r.maneuvers.flatMap((m) => m.checks), ...r.sessionChecks];
  for (const c of all) {
    if (!c.detail_en) continue;
    assert.ok(c.detail_es && c.detail_es.length, `${c.id} has English detail but no Spanish`);
  }
});

test('the submission payload carries numbers only — no landmarks, no frames', () => {
  const r = session();
  const body = toSubmission(r);

  assert.deepEqual(Object.keys(body).sort(), [
    'cv_mode', 'drill_id', 'duration_sec', 'maneuvers_clean',
    'maneuvers_total', 'max_score', 'rubric', 'score',
  ]);
  const serialized = JSON.stringify(body);
  for (const banned of ['yaw', 'pitch', 'landmark', 'frame', 'image', 'video', 'handsOnWheel']) {
    assert.ok(!serialized.includes(banned), `submission leaked "${banned}"`);
  }
  for (const item of body.rubric) {
    assert.deepEqual(Object.keys(item).sort(), ['id', 'points', 'status']);
  }
});

// ---------- signal_before only accepts a signal for THIS maneuver ----------

test('a signal left over from before the cue does not count', () => {
  // Signal on at 0.2s, cue at 0.5s, move at 4.0s. It is "on" at the move, but
  // it was not given for this lane change.
  const { graded } = grade({ signalAt: [200, 400] });
  assert.equal(statusOf(graded, 'signal_before'), 'fail');
});

test('a signal switched off before moving does not count', () => {
  // On at 1.0s, off again at 2.5s, move at 4.0s.
  const { frames, maneuver } = cleanLaneChange({ cancelAt: [2500, 2800] });
  const { events } = runFrames(frames);
  const graded = gradeManeuver(maneuver, events, frames, {});
  const c = check(graded, 'signal_before');
  assert.equal(c.status, 'fail');
  assert.match(c.detail_en, /switched off before you moved/);
  assert.ok(c.detail_es.length > 0);
});

test('the old cancel-arms-the-other-side bug cannot pass a later right lane change', () => {
  // Left lane change, cancelled by lifting the stalk back up. Under the old
  // tracker that lift armed a RIGHT signal, which then "satisfied" the next,
  // right, lane change without the student ever signalling it.
  const frames = buildFrames({
    duration: 16000,
    stalk: [[1000, 1300, 'below'], [6200, 6500, 'above']],
    yaw: [[2000, 2400, -20], [3000, 3400, -55], [10000, 10400, 20], [11000, 11400, 55]],
  });
  const { events } = runFrames(frames);
  const right = { id: 'm2', type: 'lane_change_right', side: 'right', cueT: 8000, moveStartT: 12000, moveEndT: 14000 };
  const graded = gradeManeuver(right, events, frames, {});
  assert.equal(statusOf(graded, 'signal_before'), 'fail');
});

test('cancelling the signal during the move counts as cancelling it', () => {
  // Move 4.0s → 6.0s; cancelled at 5.5s, while still settling into the lane.
  const { graded } = grade({ cancelAt: [5500, 5800] });
  assert.equal(statusOf(graded, 'signal_cancel'), 'pass');
});

// ---------- head checks timed from when they started ----------

test('a shoulder check that starts before the move counts, even if it ends after', () => {
  const { graded } = grade({ blindAt: [3600, 4300] });
  assert.equal(statusOf(graded, 'blind_spot_check'), 'pass');
  assert.equal(check(graded, 'blind_spot_check').atT, 3600);
});

test('a mirror-then-shoulder sweep earns the mirror, the shoulder check, and the order', () => {
  const frames = buildFrames({
    duration: 8000,
    stalk: [[1000, 1300, 'below'], [6200, 6500, 'below']],
    yaw: [[2600, 3100, -20], [3100, 3600, -55]],
  });
  const { events } = runFrames(frames);
  const m = { id: 'lc1', type: 'lane_change_left', side: 'left', cueT: 500, moveStartT: 4000, moveEndT: 6000 };
  const graded = gradeManeuver(m, events, frames, {});
  assert.equal(statusOf(graded, 'mirror_check'), 'pass');
  assert.equal(statusOf(graded, 'blind_spot_check'), 'pass');
  assert.equal(statusOf(graded, 'order_correct'), 'pass');
});

// ---------- the signal gesture is not held against hands-on-wheel ----------

test('the reach for the stalk is excluded from the hands-on-wheel duty cycle', () => {
  // A 1 s signal gesture in a 5.5 s maneuver window is 18% off the wheel —
  // enough to fail 85% if it counted. It is the required action, so it doesn't.
  const { graded } = grade({ signalAt: [1000, 2000] });
  assert.equal(statusOf(graded, 'hands_on_wheel'), 'pass');
});

test('a hand parked on the stalk past the grace period still counts as off the wheel', () => {
  assert.equal(handsDuty(buildFrames({ duration: 6000, stalk: [[1000, 5000, 'below']] }), 0, 6000) < 0.85, true);
});

// ---------- no evidence is never a pass ----------

test('declining every cue is an incomplete run, not 100%', () => {
  const frames = buildFrames({ duration: 60000, yaw: [] });
  const { events } = runFrames(frames);
  const r = gradeSession({ maneuvers: [], events, frames, durationSec: 60 });
  assert.equal(r.incomplete, true);
  assert.equal(r.status, 'incomplete');
  assert.equal(r.percent, null);
  assert.equal(r.score, 0);
  assert.equal(r.maxScore, 0);
  const body = toSubmission(r);
  assert.equal(body.score, 0);
  assert.equal(body.maneuvers_total, 0);
});

test('the scanning check is not attempted when no frames were seen', () => {
  const r = gradeSession({ maneuvers: [], events: [], frames: [], cvMode: CV_MODE.FULL });
  const c = r.sessionChecks.find((x) => x.id === 'scan_cadence');
  assert.equal(c.status, 'na');
  assert.equal(c.notAttempted, true);
  assert.ok(c.detail_es.length > 0);
});

test('eyes on the road is not a pass when the face was never tracked', () => {
  const { frames, maneuver } = cleanLaneChange({ faceLost: [[0, 8000, true]] });
  const { events } = runFrames(frames);
  const graded = gradeManeuver(maneuver, events, frames, {});
  assert.equal(statusOf(graded, 'eyes_on_road'), 'na');
  assert.equal(check(graded, 'eyes_on_road').notAttempted, true);
});

test('an abandoned lane change is graded as an attempt, and is never clean', () => {
  const { frames, maneuver } = cleanLaneChange();
  const { events } = runFrames(frames);
  const r = gradeSession({
    maneuvers: [{ ...maneuver, aborted: true }], events, frames, durationSec: 8,
  });
  assert.equal(r.incomplete, false);
  assert.equal(r.maneuversTotal, 1);
  assert.equal(r.maneuversAborted, 1);
  assert.equal(r.maneuvers[0].aborted, true);
  assert.equal(r.maneuvers[0].clean, false);
  assert.equal(r.maneuversClean, 0);
});
