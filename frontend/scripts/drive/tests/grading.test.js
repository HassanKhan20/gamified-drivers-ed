import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STOP_MPH, SIGNAL_MIN_DIST_M,
  angleDiff, degToRad,
  carBox, frontBumper, boxOverlap, resolveCollisions, boxInsideRect,
  makeStopZone, stopZoneWhere, createStopState, stepStop,
  createSignalLog, signalChanged, evaluateSignal,
  advanceCheckpoint, gateReached,
  finalizeRubric, scoreRubric, runScore, governedTopMph, isSpeeding, stepSpeed,
} from '../grading.js';
import { SCENARIOS, SCENARIO_IDS, LANE } from '../scenarios.js';

const CAR_LEN = 4.6, CAR_W = 1.85;

// ---------------------------------------------------------------------------
// Helpers: drive a scripted path through a scenario's steps, exactly the way
// drive.html does each frame (stop machine first, then the in-order gate).
// ---------------------------------------------------------------------------
function simulate(scn, frames, { trafficPassed = false } = {}) {
  let step = 0, stop = createStopState(), fwd = 0, rev = 0, odo = 0, prev = null, now = 0;
  const startHeading = scn.spawn.rot;
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    if (prev) {
      const d = Math.hypot(f.x - prev.x, f.z - prev.z);
      odo += d;
      if ((f.dir || 1) > 0) fwd += d; else rev += d;
    }
    prev = f; now += f.dtMs || 100;
    if (scn.stopZone) {
      const bumper = frontBumper(f.x, f.z, f.rot, CAR_LEN);
      stop = stepStop(stop, { where: stopZoneWhere(scn.stopZone, bumper), mph: f.mph, now, holdMs: scn.stopZone.holdMs }).state;
    }
    const ctx = {
      x: f.x, z: f.z, heading: f.rot, startHeading, mph: f.mph,
      carBox: carBox(f.x, f.z, f.rot, CAR_LEN, CAR_W),
      stepForwardM: fwd, stepReverseM: rev, odo,
      stopResult: stop.result, trafficPassed, skidActive: false,
    };
    while (scn.steps && step < scn.steps.length && gateReached(scn.steps[step].gate, ctx)) {
      step += 1; fwd = 0; rev = 0;
    }
    if (scn.steps && step === scn.steps.length) return { completed: true, frame: i, f, stop, step };
  }
  return { completed: false, stop, step };
}

// Hold W in a straight line from the spawn, at the governed top speed.
function straightLine(scn, toZ = 160) {
  const mph = governedTopMph(400, scn.limitMph, true);
  const out = [];
  for (let z = scn.spawn.z; z <= toZ; z += 0.5) out.push({ x: scn.spawn.x, z, rot: scn.spawn.rot, mph });
  return out;
}

// ---------------------------------------------------------------------------
// 1. End-of-run grading
// ---------------------------------------------------------------------------
test('pending event checks become "not attempted", never a pass', () => {
  const rubric = [
    { id: 'signaled_left', points: 30, status: 'pending' },
    { id: 'full_stop_at_bar', points: 40, status: 'pending' },
    { id: 'within_limit', points: 15, status: 'pending', invariant: true },
    { id: 'no_collision', points: 15, status: 'fail', invariant: true },
  ];
  const out = finalizeRubric(rubric, { completed: true });
  assert.equal(out[0].status, 'na');
  assert.equal(out[1].status, 'na');
  assert.equal(out[2].status, 'pass', 'surviving a completed run passes an invariant check');
  assert.equal(out[3].status, 'fail', 'fails stay failed');
  const s = scoreRubric(out);
  assert.deepEqual(s, { earned: 15, max: 100, passed: 1, failed: 1, notAttempted: 2 });
});

test('invariant checks are not attempted when the run was not completed', () => {
  const out = finalizeRubric([{ id: 'within_limit', points: 10, status: 'pending', invariant: true }], { completed: false });
  assert.equal(out[0].status, 'na');
});

test('score has no time bonus: rushing never helps', () => {
  assert.equal(runScore({ progressHit: 3, rubricEarned: 50 }), 3 * 100 + 50 * 4);
  assert.equal(runScore.length, 1, 'runScore takes no duration');
});

// ---------------------------------------------------------------------------
// 2. Run ends only when steps are done in order, never before the graded zone
// ---------------------------------------------------------------------------
test('holding W straight cannot finish the tutorial, lane change, 3-point turn or parallel park', () => {
  for (const id of ['freedrive', 'lane_change', 'three_point', 'parallel_park']) {
    const r = simulate(SCENARIOS[id], straightLine(SCENARIOS[id]), { trafficPassed: true });
    assert.equal(r.completed, false, id + ' must not complete on a straight line');
  }
});

test('stop-line scenarios cannot end before the car reaches the stop zone', () => {
  for (const id of ['yellow', 'four_way', 'pedestrian']) {
    const scn = SCENARIOS[id];
    const r = simulate(scn, straightLine(scn));
    assert.equal(r.completed, true, id + ' should still finish (with fails) if driven through');
    const bumper = frontBumper(r.f.x, r.f.z, r.f.rot, CAR_LEN);
    assert.ok(bumper.z > scn.stopZone.lineZ, id + ' ended before the stop line');
    assert.equal(r.stop.fullStop, 'fail', id + ': blowing through is a rolling stop');
    assert.equal(r.stop.held, 'fail');
  }
});

test('every stop-line scenario has a step that waits for the stop to resolve', () => {
  for (const id of SCENARIO_IDS) {
    const scn = SCENARIOS[id];
    if (!scn.stopZone) continue;
    assert.ok(scn.steps.some(s => s.gate.stopResolved), id);
    assert.ok(scn.spawn.z < scn.stopZone.rect.minZ - CAR_LEN, id + ': spawn must be behind the zone');
  }
});

test('a clean stop in the yellow drill passes both stop checks and then finishes', () => {
  const scn = SCENARIOS.yellow;
  const frames = [];
  for (let z = scn.spawn.z; z <= -9; z += 0.5) frames.push({ x: -LANE, z, rot: 0, mph: 20 });
  for (let i = 0; i < 40; i++) frames.push({ x: -LANE, z: -9, rot: 0, mph: 0 }); // 4 s stopped
  for (let z = -9; z <= 14; z += 0.5) frames.push({ x: -LANE, z, rot: 0, mph: 15 });
  const r = simulate(scn, frames);
  assert.equal(r.completed, true);
  assert.equal(r.stop.fullStop, 'pass');
  assert.equal(r.stop.held, 'pass');
});

test('three-point turn needs the forward-left, reverse, forward sequence', () => {
  const scn = SCENARIOS.three_point;
  const s = scn.spawn;
  const frames = [{ x: s.x, z: s.z, rot: 0, mph: 0 }];
  // Leg 1: forward, turning left 60 degrees, then stop.
  for (let i = 1; i <= 10; i++) frames.push({ x: s.x + i * 0.35, z: s.z + i * 0.3, rot: degToRad(6 * i), mph: 5 });
  frames.push({ ...frames[frames.length - 1], mph: 0 });
  const r1 = simulate(scn, frames);
  assert.equal(r1.step, 1, 'only step 1 done after the first leg');
  // Leg 2: reverse, heading keeps rotating to 130 degrees, then stop.
  let last = frames[frames.length - 1];
  for (let i = 1; i <= 8; i++) frames.push({ x: last.x - i * 0.3, z: last.z - i * 0.1, rot: degToRad(60 + 9 * i), mph: 4, dir: -1 });
  frames.push({ ...frames[frames.length - 1], mph: 0, dir: -1 });
  assert.equal(simulate(scn, frames).step, 2);
  // Leg 3: forward to facing -Z in the (now) right lane.
  last = frames[frames.length - 1];
  for (let i = 1; i <= 10; i++) frames.push({ x: last.x + i * 0.2, z: last.z - i * 0.5, rot: degToRad(132 + 4.8 * i), mph: 6 });
  const r3 = simulate(scn, frames);
  assert.equal(r3.completed, true);
});

// ---------------------------------------------------------------------------
// 3. Checkpoint order (road test)
// ---------------------------------------------------------------------------
test('only the next checkpoint in order can register', () => {
  const route = SCENARIOS.finaltest.route;
  let next = 0;
  next = advanceCheckpoint(route, next, route[4]);
  next = advanceCheckpoint(route, next, route[5]);
  assert.equal(next, 0, 'skipping ahead registers nothing');
  for (let i = 0; i < route.length; i++) next = advanceCheckpoint(route, next, route[i]);
  assert.equal(next, route.length);
});

test('road test: spawn is nowhere near any checkpoint and a straight drive clears at most 2', () => {
  const scn = SCENARIOS.finaltest;
  for (const cp of scn.route) assert.ok(Math.hypot(cp.x - scn.spawn.x, cp.z - scn.spawn.z) > 10);
  let next = 0;
  for (const f of straightLine(scn, 150)) next = advanceCheckpoint(scn.route, next, f);
  assert.ok(next <= 2, 'straight line cleared ' + next);
  assert.ok(next < scn.route.length);
});

test('checkpoint runs: the final checkpoint is not reachable out of order from the spawn', () => {
  for (const id of ['parking', 'checkpoint', 'finaltest']) {
    const scn = SCENARIOS[id];
    let next = 0;
    next = advanceCheckpoint(scn.route, next, scn.spawn);
    next = advanceCheckpoint(scn.route, next, scn.route[scn.route.length - 1]);
    assert.equal(next, 0, id);
  }
});

// ---------------------------------------------------------------------------
// 4. Brake holds at 0; reverse is its own key
// ---------------------------------------------------------------------------
const PHYS = { accel: 3, reverseAccel: 2, brakeDecel: 10, coast: 4, topMs: 20, reverseMaxMs: 3.5, handbrakeRate: 2.4 };

test('holding the brake stops the car and holds it at 0 (never reverses)', () => {
  let v = 10;
  for (let i = 0; i < 300; i++) v = stepSpeed(v, { brake: 1 }, PHYS, 1 / 60); // 5 s of S
  assert.equal(v, 0);
});

test('reverse key brakes first, then backs up; brake from reverse stops at 0', () => {
  let v = 5;
  v = stepSpeed(v, { reverse: 1 }, PHYS, 0.1);
  assert.ok(v > 0 && v < 5, 'reverse while rolling forward acts as a brake');
  for (let i = 0; i < 60; i++) v = stepSpeed(v, { reverse: 1 }, PHYS, 0.1);
  assert.equal(v, -PHYS.reverseMaxMs);
  for (let i = 0; i < 60; i++) v = stepSpeed(v, { brake: 1 }, PHYS, 0.1);
  assert.equal(v, 0);
});

// ---------------------------------------------------------------------------
// 5. Stop zone: rectangle behind the line, measured at the front bumper
// ---------------------------------------------------------------------------
const ZONE = makeStopZone({ x0: -4.5, x1: 4.5, lineZ: -5.5, depth: 6, holdMs: 3000 });

function runStop(frames, holdReady = () => true) {
  let s = createStopState(); const events = [];
  frames.forEach((f, i) => {
    const out = stepStop(s, { where: stopZoneWhere(ZONE, f.bumper), mph: f.mph, now: i * 100, holdMs: 3000, holdReady: holdReady(i) });
    s = out.state; events.push(...out.events.map(e => e.type));
  });
  return { s, events };
}

test('zone is measured at the front bumper, not the car centre', () => {
  const centreBehind = { x: -LANE, z: ZONE.lineZ - 1 }; // centre 1 m behind the line...
  const bumper = frontBumper(centreBehind.x, centreBehind.z, 0, CAR_LEN); // ...bumper 1.3 m past it
  assert.equal(stopZoneWhere(ZONE, bumper), 'past');
  assert.equal(stopZoneWhere(ZONE, { x: -LANE, z: ZONE.lineZ - 0.2 }), 'in');
  assert.equal(stopZoneWhere(ZONE, { x: -LANE, z: ZONE.lineZ - 7 }), 'before');
});

test('full stop held 3 s behind the line passes', () => {
  const frames = [];
  for (let i = 0; i < 5; i++) frames.push({ bumper: { x: -2, z: -9 + i * 0.5 }, mph: 6 - i });
  for (let i = 0; i < 31; i++) frames.push({ bumper: { x: -2, z: -7 }, mph: 0 });
  const { s, events } = runStop(frames);
  assert.equal(s.fullStop, 'pass'); assert.equal(s.held, 'pass'); assert.equal(s.result, 'pass');
  assert.ok(events.includes('hold_done'));
});

test('creeping through at 2 mph (never below the stop threshold) is a rolling stop', () => {
  const frames = [];
  for (let z = -12; z <= -4; z += 0.25) frames.push({ bumper: { x: -2, z }, mph: 2 });
  const { s, events } = runStop(frames);
  assert.equal(s.fullStop, 'fail');
  assert.ok(events.includes('rolling_stop'));
});

test('rolling off above 1 mph before 3 s fails the hold', () => {
  const frames = [];
  for (let i = 0; i < 10; i++) frames.push({ bumper: { x: -2, z: -7 }, mph: 0 });
  frames.push({ bumper: { x: -2, z: -6.8 }, mph: 1.5 });
  const { s, events } = runStop(frames);
  assert.equal(s.fullStop, 'pass');
  assert.equal(s.held, 'fail');
  assert.ok(events.includes('rolled_off'));
});

test('stopping with the bumper over the line does not count', () => {
  const frames = [{ bumper: { x: -2, z: -5.0 }, mph: 0 }];
  for (let i = 0; i < 40; i++) frames.push({ bumper: { x: -2, z: -5.0 }, mph: 0 });
  const { s } = runStop(frames);
  assert.equal(s.fullStop, 'fail');
});

test('pedestrian hold does not finish until the pedestrian has crossed', () => {
  const frames = [];
  for (let i = 0; i < 60; i++) frames.push({ bumper: { x: -2, z: -7 }, mph: 0 });
  const r = runStop(frames, i => i >= 50);
  assert.equal(r.s.result, 'pass');
  const early = runStop(frames.slice(0, 45), i => i >= 50);
  assert.equal(early.s.result, null, 'still holding at 4.5 s because the pedestrian is in the road');
});

// ---------------------------------------------------------------------------
// 6. Turn signals: on (not toggled), on the right side, 100 ft before the turn
// ---------------------------------------------------------------------------
test('no signal at the turn point fails', () => {
  assert.equal(evaluateSignal(createSignalLog(), 'left', 50).status, 'fail');
});

test('turning a signal OFF is not signalling', () => {
  let log = createSignalLog();
  log = signalChanged(log, true, false, 0);   // on
  log = signalChanged(log, false, false, 2);  // off again
  const r = evaluateSignal(log, 'left', 40);
  assert.equal(r.status, 'fail'); assert.equal(r.code, 'off');
});

test('signal must be on for at least 30 m (100 ft) of travel', () => {
  let log = signalChanged(createSignalLog(), true, false, 100);
  assert.equal(evaluateSignal(log, 'left', 110).code, 'too_late');
  assert.equal(evaluateSignal(log, 'left', 100 + SIGNAL_MIN_DIST_M).status, 'pass');
  assert.equal(evaluateSignal(log, 'right', 200).code, 'wrong_side');
  // Re-asserting the same side does not reset the distance.
  log = signalChanged(log, true, false, 120);
  assert.equal(log.onAtOdo, 100);
});

test('signal evaluation points are tied to the maneuver, never the spawn frame', () => {
  for (const id of SCENARIO_IDS) {
    const scn = SCENARIOS[id];
    for (const sig of scn.signals || []) {
      if (sig.at === 'gate') continue;
      const spawnCtx = { x: scn.spawn.x, z: scn.spawn.z, heading: scn.spawn.rot, startHeading: scn.spawn.rot, mph: 0, odo: 0 };
      assert.equal(gateReached(sig.at, spawnCtx), false, id + ': signal would be judged on the first frame');
    }
    if (scn.steps) {
      const ctx0 = { x: scn.spawn.x, z: scn.spawn.z, heading: scn.spawn.rot, startHeading: scn.spawn.rot, mph: 0, odo: 0,
        carBox: carBox(scn.spawn.x, scn.spawn.z, scn.spawn.rot, CAR_LEN, CAR_W), stepForwardM: 0, stepReverseM: 0 };
      assert.equal(gateReached(scn.steps[0].gate, ctx0), false, id + ': spawns inside its first step gate');
    }
  }
});

// ---------------------------------------------------------------------------
// 7. Collision: oriented boxes sized to the car
// ---------------------------------------------------------------------------
test('parked beside another car with a small gap is not a collision (old 2.5 m square was)', () => {
  const me = carBox(-3.1, 6.25, 0, CAR_LEN, CAR_W);
  const parked = { x: -5.75, z: 6.25, hw: 1.0, hl: 2.25, rot: 0 };
  assert.equal(boxOverlap(me, parked).hit, false);
});

test('a car centred in the parallel-park space clears both parked cars and the curb', () => {
  const scn = SCENARIOS.parallel_park;
  const me = carBox(-5.7, 0, 0, 5.2, 2.1); // longest/widest car in the catalog
  const obstacles = scn.props.filter(p => p.type === 'parkedCar').map(p => ({ x: p.x, z: p.z, hw: 1.0, hl: 2.25, rot: 0 }));
  const curb = scn.props.find(p => p.type === 'curb');
  obstacles.push({ x: curb.x, z: curb.z, hw: curb.w / 2, hl: curb.d / 2, rot: 0 });
  assert.equal(resolveCollisions(me, obstacles).hit, false);
  assert.ok(boxInsideRect(me, scn.spot, 0.15));
});

test('the parking space cannot be "reached" from the travel lane', () => {
  const scn = SCENARIOS.parallel_park;
  const final = scn.steps[scn.steps.length - 1].gate;
  for (let z = -10; z <= 10; z += 0.5) {
    const ctx = { x: -LANE, z, heading: 0, mph: 0, carBox: carBox(-LANE, z, 0, CAR_LEN, CAR_W) };
    assert.equal(gateReached(final, ctx), false);
  }
});

test('rotated boxes: a car angled across a curb hits it, the same car alongside does not', () => {
  const curb = { x: 4.8, z: -30, hw: 0.3, hl: 22, rot: 0 };
  assert.equal(boxOverlap(carBox(3.0, -30, degToRad(90), CAR_LEN, CAR_W), curb).hit, true);
  assert.equal(boxOverlap(carBox(3.0, -30, 0, CAR_LEN, CAR_W), curb).hit, false);
  const push = boxOverlap(carBox(3.0, -30, degToRad(90), CAR_LEN, CAR_W), curb);
  assert.ok(push.x < 0, 'pushed back away from the curb');
});

// ---------------------------------------------------------------------------
// 8. Speed assist + misc
// ---------------------------------------------------------------------------
test('speed assist caps fast cars near the posted limit only in graded runs', () => {
  assert.equal(governedTopMph(400, 25, true), 29);
  assert.equal(governedTopMph(120, 25, false), 120);
  assert.equal(governedTopMph(20, 25, true), 20);
  assert.equal(isSpeeding(27, 25), false);
  assert.equal(isSpeeding(28, 25), true);
});

test('angleDiff wraps around', () => {
  assert.ok(Math.abs(angleDiff(degToRad(179), degToRad(-179)) - degToRad(-2)) < 1e-9);
  assert.ok(Math.abs(angleDiff(Math.PI * 3, 0) - Math.PI) < 1e-9);
});

test('every scenario rubric totals 100 points and uses unique ids', () => {
  for (const id of SCENARIO_IDS) {
    const checks = SCENARIOS[id].checks;
    assert.equal(checks.reduce((s, c) => s + c.points, 0), 100, id);
    assert.equal(new Set(checks.map(c => c.id)).size, checks.length, id);
    for (const c of checks) assert.ok(c.en && c.es, id + ':' + c.id + ' must be bilingual');
  }
  assert.ok(STOP_MPH < 1);
});
