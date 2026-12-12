// Synthetic Perception streams for the practice-sim tests.
//
// The whole reason gestures.js and rubric.js take frame-supplied timestamps is
// so a drill can be written down as a script and replayed deterministically —
// no camera, no clock, no flake.

/** Value of the first range covering `t`, else `dflt`. Ranges are [from, to). */
export function seg(t, ranges, dflt) {
  for (const [from, to, value] of ranges) {
    if (t >= from && t < to) return value;
  }
  return dflt;
}

/**
 * Build a frame stream.
 * @param duration ms
 * @param yaw   ranges of [from, to, degrees] — negative is a turn to the left
 * @param pitch ranges of [from, to, degrees] — positive is chin up
 * @param stalk ranges of [from, to, 'below'|'above'] — left hand working the stalk
 * @param faceLost ranges of [from, to, true] — head-pose matrix unavailable,
 *                 yaw still arrives from the coarser pose fallback
 * @param trackingLost ranges of [from, to, true] — nothing readable at all
 */
export function buildFrames({
  duration, step = 50, yaw = [], pitch = [], stalk = [], faceLost = [],
  trackingLost = [],
} = {}) {
  const frames = [];
  for (let t = 0; t <= duration; t += step) {
    const zone = seg(t, stalk, 'wheel');
    const faceGone = seg(t, faceLost, false);
    const allGone = seg(t, trackingLost, false);
    frames.push({
      t,
      faceOk: !faceGone && !allGone,
      poseOk: !allGone,
      yawDeg: seg(t, yaw, 0),
      pitchDeg: seg(t, pitch, 0),
      rollDeg: 0,
      // Working the stalk necessarily takes the left hand off the wheel.
      handsOnWheel: zone === 'wheel',
      wheelAngleDeg: 0,
      leftHandZone: zone,
      rightHandZone: 'wheel',
      quality: 1,
    });
  }
  return frames;
}

/**
 * A textbook left lane change:
 *   1.0s signal · 2.0s mirror · 3.0s shoulder check · 4.0s move · 6.0s done
 * Overridable so each test can break exactly one thing.
 */
export function cleanLaneChange(overrides = {}) {
  const o = {
    duration: 8000,
    signalAt: [1000, 1300],
    mirrorAt: [2000, 2400], mirrorDeg: -20,
    blindAt: [3000, 3400], blindDeg: -55,
    cancelAt: [6200, 6500],
    ...overrides,
  };
  const stalk = [];
  if (o.signalAt) stalk.push([o.signalAt[0], o.signalAt[1], 'below']);
  if (o.cancelAt) stalk.push([o.cancelAt[0], o.cancelAt[1], 'below']);
  const yaw = [];
  if (o.mirrorAt) yaw.push([o.mirrorAt[0], o.mirrorAt[1], o.mirrorDeg]);
  if (o.blindAt) yaw.push([o.blindAt[0], o.blindAt[1], o.blindDeg]);

  return {
    frames: buildFrames({ duration: o.duration, yaw, stalk, faceLost: o.faceLost || [] }),
    maneuver: {
      id: 'lc1', type: 'lane_change_left', side: 'left',
      cueT: 500, moveStartT: 4000, moveEndT: 6000,
    },
  };
}

/** Look up a graded check by id. */
export function check(graded, id) {
  return graded.checks.find((c) => c.id === id);
}

export function statusOf(graded, id) {
  const c = check(graded, id);
  return c ? c.status : undefined;
}
