import test from 'node:test';
import assert from 'node:assert/strict';

import {
  headPoseFromMatrix, yawFromPose, handZone, Detector, LM, wrapDeg, wheelAngleFromWrists,
} from '../detector.js';
import {
  computeCalibration, CAL_VERSION, CalibrationSession, MIN_SAMPLES_PER_STEP, circularMedianDeg,
} from '../calibration.js';

const rad = (d) => (d * Math.PI) / 180;
const near = (a, b, tol = 0.01) => Math.abs(a - b) < tol;

/** Column-major 4x4: d[col * 4 + row]. */
function yRotation(deg) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
}
function xRotation(deg) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
}

test('an identity matrix is a head looking straight ahead', () => {
  const hp = headPoseFromMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  assert.ok(near(hp.yaw, 0) && near(hp.pitch, 0) && near(hp.roll, 0));
});

test('yaw is recovered from the transformation matrix in degrees', () => {
  for (const deg of [-50, -20, 15, 42]) {
    const hp = headPoseFromMatrix(yRotation(deg));
    assert.ok(near(hp.yaw, deg, 0.5), `expected ${deg}, got ${hp.yaw}`);
  }
});

test('pitch is recovered independently of yaw', () => {
  const hp = headPoseFromMatrix(xRotation(12));
  assert.ok(near(hp.pitch, 12, 0.5), `got ${hp.pitch}`);
  assert.ok(near(hp.yaw, 0, 0.5));
});

test('a malformed matrix returns null rather than garbage angles', () => {
  assert.equal(headPoseFromMatrix(null), null);
  assert.equal(headPoseFromMatrix([1, 0, 0]), null);
});

test('the pose fallback reads head turn from ear asymmetry', () => {
  const lm = [];
  lm[LM.NOSE] = { x: 0.5, y: 0.4 };
  lm[LM.LEFT_EAR] = { x: 0.60, y: 0.4 };
  lm[LM.RIGHT_EAR] = { x: 0.48, y: 0.4 };
  const yaw = yawFromPose(lm);
  assert.ok(yaw !== null && Math.abs(yaw) > 10, `expected a clear turn, got ${yaw}`);

  const straight = [];
  straight[LM.NOSE] = { x: 0.5, y: 0.4 };
  straight[LM.LEFT_EAR] = { x: 0.56, y: 0.4 };
  straight[LM.RIGHT_EAR] = { x: 0.44, y: 0.4 };
  assert.ok(Math.abs(yawFromPose(straight)) < 1);
});

// ---------- hand zones ----------

const cal = { wheelX: 0.5, wheelY: 0.55, zoneW: 0.18, zoneH: 0.09, stalkH: 0.15 };

test('a hand inside the calibrated box is on the wheel', () => {
  assert.equal(handZone({ x: 0.42, y: 0.57, visibility: 0.9 }, cal), 'wheel');
});

test('a hand pushed down is the left-signal stalk, up is the right', () => {
  // Image y grows downward, so "down" is a larger y. Getting this backwards
  // would teach the student the opposite of a real turn-signal stalk.
  assert.equal(handZone({ x: 0.42, y: 0.80, visibility: 0.9 }, cal), 'below');
  assert.equal(handZone({ x: 0.42, y: 0.30, visibility: 0.9 }, cal), 'above');
});

test('a hand that merely drifts out of the box is away, not a signal', () => {
  assert.equal(handZone({ x: 0.90, y: 0.57, visibility: 0.9 }, cal), 'away');
});

test('a low-confidence landmark is unknown, never a signal gesture', () => {
  assert.equal(handZone({ x: 0.42, y: 0.80, visibility: 0.2 }, cal), 'unknown');
  assert.equal(handZone(null, cal), 'unknown');
});

// ---------- steering ----------

test('small hand wobble inside the deadzone does not steer', () => {
  assert.equal(Detector.steerInput(3), 0);
  assert.equal(Detector.steerInput(-4), 0);
});

test('steering saturates at full lock and keeps its sign', () => {
  assert.equal(Detector.steerInput(-90), -1);
  assert.equal(Detector.steerInput(90), 1);
  const half = Detector.steerInput(22.5);
  assert.ok(half > 0.4 && half < 0.6, `got ${half}`);
});

// ---------- calibration ----------

function samples({ shoulderYaw = -70, neutralYaw = 2 } = {}) {
  const neutral = Array.from({ length: 20 }, () => ({ yaw: neutralYaw, pitch: 1, shoulderWidth: 0.30 }));
  const wheel = Array.from({ length: 20 }, () => ({
    lx: 0.38, ly: 0.55, rx: 0.62, ry: 0.55, shoulderWidth: 0.30,
  }));
  const shoulder = Array.from({ length: 20 }, () => ({ yaw: shoulderYaw }));
  return { neutral, wheel, shoulder };
}

test('calibration centres the wheel box on where the hands actually were', () => {
  const cal = computeCalibration(samples());
  assert.equal(cal.ok, true);
  assert.ok(near(cal.wheelX, 0.5, 0.001));
  assert.ok(near(cal.wheelY, 0.55, 0.001));
  // The box has to be wide enough to hold both hands, or a correctly-placed
  // student reads as hands-off on every frame.
  assert.ok(cal.zoneW > 0.12, `zoneW ${cal.zoneW} must span the hand separation`);
});

test('the "look left" step defines which sign means left', () => {
  // Model reports left turns as negative here.
  const a = computeCalibration(samples({ shoulderYaw: -70, neutralYaw: 2 }));
  assert.equal(a.yawSign, 1);

  // A build where the convention is flipped must self-correct, not mislabel
  // every mirror check as being on the wrong side.
  const b = computeCalibration(samples({ shoulderYaw: 70, neutralYaw: 2 }));
  assert.equal(b.yawSign, -1);
});

test('the blind-spot threshold is a fraction of the student’s own range', () => {
  const cal = computeCalibration(samples({ shoulderYaw: -72, neutralYaw: 2 }));
  assert.ok(near(cal.maxYawDeg, 74, 0.1));
  assert.ok(near(cal.blindSpotDeg, 44.4, 0.5), `got ${cal.blindSpotDeg}`);
});

test('a limited range lowers the threshold and offers reduced-mobility mode', () => {
  const cal = computeCalibration(samples({ shoulderYaw: -28, neutralYaw: 0 }));
  assert.equal(cal.suggestReducedMobility, true);
  // Floored at 30 so random jitter can never satisfy a shoulder check.
  assert.equal(cal.blindSpotDeg, 30);
});

test('a very mobile student is not asked for more than a real check needs', () => {
  const cal = computeCalibration(samples({ shoulderYaw: -120, neutralYaw: 0 }));
  assert.equal(cal.blindSpotDeg, 55);
  assert.equal(cal.suggestReducedMobility, false);
});

test('skipping the range step falls back to the default threshold', () => {
  const s = samples();
  s.shoulder = [];
  const cal = computeCalibration(s);
  assert.equal(cal.ok, true);
  assert.equal(cal.blindSpotDeg, 45);
  assert.equal(cal.measuredRange, false);
});

test('too few samples is refused rather than silently miscalibrated', () => {
  const cal = computeCalibration({ neutral: [{ yaw: 0, pitch: 0, shoulderWidth: 0.3 }], wheel: [] });
  assert.equal(cal.ok, false);
  assert.equal(cal.reason, 'not_enough_samples');
});

test('calibration is stamped with a version so stale profiles are discarded', () => {
  assert.equal(computeCalibration(samples()).version, CAL_VERSION);
});

test('outlier frames do not drag the neutral pose off centre', () => {
  const s = samples();
  // A few frames where tracking briefly went haywire.
  s.neutral.push({ yaw: 88, pitch: -60, shoulderWidth: 0.9 });
  s.neutral.push({ yaw: -75, pitch: 55, shoulderWidth: 0.01 });
  const cal = computeCalibration(s);
  assert.ok(near(cal.neutralYaw, 2, 0.5), `median should reject outliers, got ${cal.neutralYaw}`);
});

// ---------- calibration cannot complete on time alone ----------

/** A pose result with a full body in frame. */
function person() {
  const lm = [];
  lm[LM.NOSE] = { x: 0.5, y: 0.30, visibility: 0.95 };
  lm[LM.LEFT_EAR] = { x: 0.56, y: 0.30, visibility: 0.9 };
  lm[LM.RIGHT_EAR] = { x: 0.44, y: 0.30, visibility: 0.9 };
  lm[LM.LEFT_SHOULDER] = { x: 0.35, y: 0.55, visibility: 0.95 };
  lm[LM.RIGHT_SHOULDER] = { x: 0.65, y: 0.55, visibility: 0.95 };
  lm[LM.LEFT_WRIST] = { x: 0.38, y: 0.62, visibility: 0.9 };
  lm[LM.RIGHT_WRIST] = { x: 0.62, y: 0.62, visibility: 0.9 };
  return { landmarks: [lm] };
}

test('a step completes once the hold elapses and the student was actually seen', () => {
  const s = new CalibrationSession();
  s.begin(0);
  let completed = false;
  for (let t = 0; t <= 3000; t += 100) {
    if (s.observe({ poseRes: person(), faceRes: null, t })) { completed = true; break; }
  }
  assert.equal(completed, true);
  assert.equal(s.stepIndex, 1, 'should have advanced to step 2');
});

test('an empty frame never completes a step, however long it runs', () => {
  // This is the hang: the timer fills, nobody is in frame, and without the
  // evidence gate the profile would be built from zero samples.
  const s = new CalibrationSession();
  s.begin(0);
  for (let t = 0; t <= 30000; t += 100) {
    assert.equal(s.observe({ poseRes: null, faceRes: null, t }), false);
  }
  assert.equal(s.stepIndex, 0, 'must not advance without seeing anyone');
  assert.ok(s.missedFrames > 100);
});

test('the stalled state is reported so the UI can explain itself', () => {
  const s = new CalibrationSession();
  s.begin(0);
  assert.equal(s.stalled(0), false, 'not stalled before the hold elapses');
  for (let t = 0; t <= 3000; t += 100) s.observe({ poseRes: null, faceRes: null, t });
  assert.equal(s.stalled(3000), true, 'hold elapsed with no samples => stalled');
});

test('a student who appears late still completes the step', () => {
  const s = new CalibrationSession();
  s.begin(0);
  for (let t = 0; t <= 4000; t += 100) s.observe({ poseRes: null, faceRes: null, t });
  assert.equal(s.stalled(4000), true);

  let completed = false;
  for (let t = 4100; t <= 6000; t += 100) {
    if (s.observe({ poseRes: person(), faceRes: null, t })) { completed = true; break; }
  }
  assert.equal(completed, true, 'should finish as soon as they are visible');
  // sampleCount() now tracks the NEXT step, so check the samples themselves.
  assert.ok(s.samples.neutral.length >= MIN_SAMPLES_PER_STEP,
    `only ${s.samples.neutral.length} samples were kept`);
});

test('the wheel step needs both wrists, not just a face in frame', () => {
  const s = new CalibrationSession();
  s.stepIndex = 1;               // wheel step
  s.begin(0);
  const noHands = () => {
    const r = person();
    delete r.landmarks[0][LM.LEFT_WRIST];
    return r;
  };
  for (let t = 0; t <= 5000; t += 100) s.observe({ poseRes: noHands(), faceRes: null, t });
  assert.equal(s.stepIndex, 1, 'must not advance without both wrists');
  assert.equal(s.stalled(5000), true);
});

test('the sample floor is high enough that a single stray frame is not enough', () => {
  assert.ok(MIN_SAMPLES_PER_STEP >= 5);
});


// ---------- calibration must see the ACTION, not just a body ----------

test('hands resting in your lap do not calibrate a steering wheel', () => {
  // MediaPipe reports a wrist position whether or not it can see the wrist, so
  // without a posture gate this captures a "wheel" at lap height — and then
  // resting your hands there reads as gripping it for the whole drill.
  const s = new CalibrationSession();
  s.stepIndex = 1;                       // wheel step
  s.begin(0);
  const lap = () => {
    const r = person();
    r.landmarks[0][LM.LEFT_WRIST] = { x: 0.42, y: 0.92, visibility: 0.9 };
    r.landmarks[0][LM.RIGHT_WRIST] = { x: 0.58, y: 0.92, visibility: 0.9 };
    return r;
  };
  for (let t = 0; t <= 6000; t += 100) s.observe({ poseRes: lap(), faceRes: null, t });
  assert.equal(s.stepIndex, 1, 'must not advance with hands down');
  assert.equal(s.stalled(6000), true);
  assert.equal(s.samples.wheel.length, 0);
});

test('hands raised and apart do calibrate the wheel', () => {
  const s = new CalibrationSession();
  s.stepIndex = 1;
  s.begin(0);
  let done = false;
  for (let t = 0; t <= 6000; t += 100) {
    if (s.observe({ poseRes: person(), faceRes: null, t })) { done = true; break; }
  }
  assert.equal(done, true, 'a proper 9-and-3 pose should complete the step');
  assert.ok(s.samples.wheel.length >= MIN_SAMPLES_PER_STEP);
});

test('guessed low-confidence wrists are not treated as a wheel grip', () => {
  const s = new CalibrationSession();
  s.stepIndex = 1;
  s.begin(0);
  const guessed = () => {
    const r = person();
    r.landmarks[0][LM.LEFT_WRIST].visibility = 0.2;
    r.landmarks[0][LM.RIGHT_WRIST].visibility = 0.2;
    return r;
  };
  for (let t = 0; t <= 6000; t += 100) s.observe({ poseRes: guessed(), faceRes: null, t });
  assert.equal(s.stepIndex, 1);
  assert.equal(s.samples.wheel.length, 0);
});

test('clasped hands are not a wheel grip either', () => {
  const s = new CalibrationSession();
  s.stepIndex = 1;
  s.begin(0);
  const clasped = () => {
    const r = person();
    r.landmarks[0][LM.LEFT_WRIST] = { x: 0.49, y: 0.60, visibility: 0.9 };
    r.landmarks[0][LM.RIGHT_WRIST] = { x: 0.51, y: 0.60, visibility: 0.9 };
    return r;
  };
  for (let t = 0; t <= 6000; t += 100) s.observe({ poseRes: clasped(), faceRes: null, t });
  assert.equal(s.samples.wheel.length, 0, 'hands together is not 9 and 3');
});

test('the shoulder step will not complete without an actual head turn', () => {
  // Sitting still through the hold used to "measure" a range of ~0 degrees,
  // which then floored the blind-spot threshold at 30 and wrongly offered
  // reduced-mobility mode to someone who simply had not moved.
  const s = new CalibrationSession();
  s.stepIndex = 2;
  s.begin(0);
  const still = { facialTransformationMatrixes: [{ data: yRotation(0) }] };
  for (let t = 0; t <= 8000; t += 100) s.observe({ poseRes: person(), faceRes: still, t });
  assert.equal(s.stepIndex, 2, 'no turn, no completion');
  assert.equal(s.stalled(8000), true);
  assert.equal(s.sawTurn(), false);
});

test('the shoulder step completes as soon as a real turn is made', () => {
  const s = new CalibrationSession();
  s.stepIndex = 2;
  s.begin(0);
  const turned = { facialTransformationMatrixes: [{ data: yRotation(-55) }] };
  let done = false;
  for (let t = 0; t <= 8000; t += 100) {
    if (s.observe({ poseRes: person(), faceRes: turned, t })) { done = true; break; }
  }
  assert.equal(done, true);
  assert.equal(s.sawTurn(), true);
});

test('a range too small to be a turn falls back to the default threshold', () => {
  const cal = computeCalibration(samples({ shoulderYaw: -6, neutralYaw: 0 }));
  assert.equal(cal.measuredRange, false, 'six degrees is not a shoulder check');
  assert.equal(cal.blindSpotDeg, 45, 'must not shrink the threshold on noise');
  assert.equal(cal.suggestReducedMobility, false,
    'must not offer reduced-mobility mode to someone who just did not turn');
});


// ---------- steering across the ±180° seam, mirrored or not ----------

test('angle deltas wrap to (-180, 180]', () => {
  assert.equal(wrapDeg(0), 0);
  assert.equal(wrapDeg(180), 180);
  assert.equal(wrapDeg(-180), 180);
  assert.ok(near(wrapDeg(359), -1));
  assert.ok(near(wrapDeg(-359), 1));
  assert.ok(near(wrapDeg(-178 - 179), 3));
});

/** Wrists at 9 and 3, rotated `turnDeg` (positive = turning the wheel right). */
function grip({ mirrored, turnDeg = 0, jitterDeg = 0 }) {
  // In the student's own frame, a right turn lifts the left hand and drops the
  // right one. Image y grows downward.
  const a = rad(turnDeg + jitterDeg);
  const r = 0.12;
  const left = { x: -r * Math.cos(a), y: -r * Math.sin(a) };    // student's left hand
  const right = { x: r * Math.cos(a), y: r * Math.sin(a) };
  // A raw (unmirrored) webcam shows the student's left hand on the IMAGE right.
  const fx = mirrored ? 1 : -1;
  return {
    lw: { x: 0.5 + fx * left.x, y: 0.55 + left.y, visibility: 0.9 },
    rw: { x: 0.5 + fx * right.x, y: 0.55 + right.y, visibility: 0.9 },
  };
}

function calFor(mirrored) {
  const wheel = [];
  for (let i = 0; i < 20; i++) {
    // ±1° jitter at rest — enough to straddle ±180° on an unmirrored feed.
    const { lw, rw } = grip({ mirrored, jitterDeg: i % 2 ? 1 : -1 });
    wheel.push({ lx: lw.x, ly: lw.y, rx: rw.x, ry: rw.y, shoulderWidth: 0.3 });
  }
  const neutral = Array.from({ length: 20 }, () => ({ yaw: 0, pitch: 0, shoulderWidth: 0.3 }));
  return computeCalibration({ neutral, wheel, shoulder: [] });
}

test('calibration with the wrists swapped (unmirrored webcam) rests at ±180°, not 0°', () => {
  const cal = calFor(false);
  assert.equal(cal.wheelSign, -1);
  assert.ok(Math.abs(Math.abs(cal.neutralWheelAngle) - 180) < 1.5,
    `rest angle ${cal.neutralWheelAngle} — a plain median across the seam lands near 0`);
  assert.equal(calFor(true).wheelSign, 1);
  assert.ok(Math.abs(calFor(true).neutralWheelAngle) < 1.5);
  assert.ok(cal.zoneW > 0.12, 'the wheel box still spans the hands');
});

test('1° of jitter at rest on an unmirrored feed does not jump to full lock', () => {
  const cal = calFor(false);
  for (const j of [-1, -0.5, 0.5, 1]) {
    const { lw, rw } = grip({ mirrored: false, jitterDeg: j });
    const a = wheelAngleFromWrists(lw, rw, cal);
    assert.ok(Math.abs(a) < 2, `jitter ${j}° read as ${a}°`);
    assert.equal(Detector.steerInput(a), 0);
  }
});

test('steering direction is the same for mirrored and unmirrored feeds', () => {
  for (const mirrored of [true, false]) {
    const cal = calFor(mirrored);
    const left = grip({ mirrored, turnDeg: -25 });
    const right = grip({ mirrored, turnDeg: 25 });
    const aL = wheelAngleFromWrists(left.lw, left.rw, cal);
    const aR = wheelAngleFromWrists(right.lw, right.rw, cal);
    assert.ok(near(aL, -25, 1.5), `${mirrored ? 'mirrored' : 'unmirrored'}: left turn read ${aL}`);
    assert.ok(near(aR, 25, 1.5), `${mirrored ? 'mirrored' : 'unmirrored'}: right turn read ${aR}`);
    assert.ok(Detector.steerInput(aL) < 0 && Detector.steerInput(aR) > 0);
  }
});

test('the circular median survives the seam and still rejects outliers', () => {
  assert.ok(Math.abs(Math.abs(circularMedianDeg([179, -179, 178, -178, 180])) - 180) < 1);
  assert.ok(near(circularMedianDeg([2, 1, 3, 2, 90]), 2, 0.01));
});
