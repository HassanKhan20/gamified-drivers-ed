// Goodlane drive simulator: pure grading helpers.
//
// Everything in this file is a pure function over plain objects: no DOM, no
// THREE, no clocks. drive.html feeds it numbers every frame; the node tests in
// ./tests feed it hand-built frames. Keep it that way so the rubric can be
// tested without a browser.
//
// Coordinate conventions (match drive.html / THREE):
//   - The ground plane is X/Z. A car with rotation.y = rot faces
//     (sin rot, cos rot). rot = 0 faces +Z.
//   - The car's local +X axis (its LEFT side) is (cos rot, -sin rot).
//   - Boxes are { x, z, hw, hl, rot }: centre, half-width along local X,
//     half-length along local Z (forward), heading.

export const STOP_MPH = 0.5;          // at or below this the car counts as stopped
export const ROLL_MPH = 1.0;          // above this inside a stop zone = rolling
export const SIGNAL_MIN_DIST_M = 30;  // ~100 ft, Tex. Transp. Code §545.104(b)
export const GOVERNOR_MARGIN_MPH = 4; // speed assist cap = posted limit + this
export const SPEEDING_MARGIN_MPH = 2; // within_limit fails above limit + this
export const CHECKPOINT_RADIUS_M = 4;

const TAU = Math.PI * 2;

export function degToRad(d) { return (d * Math.PI) / 180; }
export function radToDeg(r) { return (r * 180) / Math.PI; }

// Signed smallest difference a - b, wrapped into (-PI, PI].
export function angleDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

// ---------------------------------------------------------------------------
// Geometry: oriented boxes
// ---------------------------------------------------------------------------

export function boxAxes(b) {
  const s = Math.sin(b.rot || 0), c = Math.cos(b.rot || 0);
  return { side: [c, -s], fwd: [s, c] };
}

export function boxCorners(b) {
  const { side, fwd } = boxAxes(b);
  const out = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    out.push({
      x: b.x + side[0] * b.hw * sx + fwd[0] * b.hl * sz,
      z: b.z + side[1] * b.hw * sx + fwd[1] * b.hl * sz,
    });
  }
  return out;
}

// Footprint of the player's car. Wheels stick out ~0.1 m past the body.
export function carBox(x, z, rot, length, width) {
  return { x, z, rot, hw: width / 2 + 0.1, hl: length / 2 };
}

export function frontBumper(x, z, rot, length) {
  return { x: x + Math.sin(rot) * (length / 2), z: z + Math.cos(rot) * (length / 2) };
}

// Separating-axis test for two oriented rectangles. Returns the minimum
// translation that pushes `a` out of `b` ({ hit, x, z, depth }).
export function boxOverlap(a, b) {
  const A = boxAxes(a), B = boxAxes(b);
  const axes = [A.side, A.fwd, B.side, B.fwd];
  const dx = b.x - a.x, dz = b.z - a.z;
  let best = Infinity, bestAxis = null, bestSign = 1;
  for (const L of axes) {
    const ra = a.hw * Math.abs(A.side[0] * L[0] + A.side[1] * L[1]) +
               a.hl * Math.abs(A.fwd[0] * L[0] + A.fwd[1] * L[1]);
    const rb = b.hw * Math.abs(B.side[0] * L[0] + B.side[1] * L[1]) +
               b.hl * Math.abs(B.fwd[0] * L[0] + B.fwd[1] * L[1]);
    const dist = dx * L[0] + dz * L[1];
    const overlap = ra + rb - Math.abs(dist);
    if (overlap <= 0) return { hit: false, x: 0, z: 0, depth: 0 };
    if (overlap < best) { best = overlap; bestAxis = L; bestSign = dist >= 0 ? -1 : 1; }
  }
  return { hit: true, x: bestAxis[0] * best * bestSign, z: bestAxis[1] * best * bestSign, depth: best };
}

// Resolve `a` against every obstacle. Returns the summed push and which
// obstacles were touched.
export function resolveCollisions(a, obstacles) {
  let px = 0, pz = 0;
  const hits = [];
  const cur = { ...a };
  for (const o of obstacles) {
    const r = boxOverlap(cur, o);
    if (!r.hit) continue;
    cur.x += r.x; cur.z += r.z;
    px += r.x; pz += r.z;
    hits.push(o);
  }
  return { x: px, z: pz, hit: hits.length > 0, hits };
}

export function pointInRect(x, z, r) {
  return x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ;
}

// True when every corner of the box is inside the axis-aligned rect
// (optionally grown by `tol` metres on every side).
export function boxInsideRect(box, r, tol = 0) {
  return boxCorners(box).every(p =>
    p.x >= r.minX - tol && p.x <= r.maxX + tol && p.z >= r.minZ - tol && p.z <= r.maxZ + tol);
}

// ---------------------------------------------------------------------------
// Stop zones
// ---------------------------------------------------------------------------
// A stop zone is the strip of lane BEHIND a painted stop line. Approach is +Z:
// the line sits at z = lineZ, the zone covers lineZ - depth .. lineZ. The
// check is made at the FRONT BUMPER, not the car centre.

export function makeStopZone({ x0, x1, lineZ, depth = 6, holdMs = 3000 }) {
  return { x0, x1, lineZ, depth, holdMs, rect: { minX: x0, maxX: x1, minZ: lineZ - depth, maxZ: lineZ } };
}

// 'before' (not there yet), 'in' (bumper inside the zone), 'past' (bumper
// beyond the line) or 'outside' (beside the zone, e.g. off the lane).
export function stopZoneWhere(zone, bumper) {
  if (bumper.z > zone.lineZ) return 'past';
  if (bumper.z < zone.lineZ - zone.depth) return 'before';
  if (bumper.x < zone.x0 || bumper.x > zone.x1) return 'outside';
  return 'in';
}

export function createStopState() {
  return { fullStop: null, held: null, result: null, holdStart: null, progress: 0, minMph: Infinity, entered: false };
}

// Advance the stop-line state machine by one frame.
//   where:     output of stopZoneWhere()
//   mph:       absolute speed
//   now:       ms timestamp
//   holdMs:    required stationary time
//   holdReady: extra condition for the hold to complete (e.g. the pedestrian
//              has finished crossing). Defaults to true.
// Returns { state, events } — events are { type, ... } for the UI to react to.
//   full_stop     stopped inside the zone (full_stop_at_bar passes)
//   hold_start    hold timer started
//   hold_done     hold finished (held_stop_3sec passes) — resolved
//   rolled_off    moved >1 mph after stopping but before the hold finished — resolved
//   rolling_stop  bumper crossed the line without ever stopping — resolved
//   left_early    crept over the line before the hold finished — resolved
//   hold_reset    backed out of the zone mid-hold (no penalty)
export function stepStop(state, { where, mph, now, holdMs, holdReady = true }) {
  if (state.result) return { state, events: [] };
  const s = { ...state };
  const events = [];
  if (where === 'in') {
    s.entered = true;
    s.minMph = Math.min(s.minMph, mph);
    if (mph <= STOP_MPH || (s.holdStart !== null && mph <= ROLL_MPH)) {
      if (s.holdStart === null) {
        s.holdStart = now;
        if (!s.fullStop) { s.fullStop = 'pass'; events.push({ type: 'full_stop' }); }
        events.push({ type: 'hold_start' });
      }
      const elapsed = now - s.holdStart;
      s.progress = Math.min(1, elapsed / holdMs);
      if (elapsed >= holdMs && holdReady) {
        s.held = 'pass'; s.result = 'pass';
        events.push({ type: 'hold_done' });
      }
    } else if (s.holdStart !== null) {
      // Started rolling again before the hold was done.
      s.holdStart = null; s.progress = 0;
      s.held = 'fail'; s.result = 'fail';
      events.push({ type: 'rolled_off', mph });
    }
  } else if (where === 'past') {
    if (!s.fullStop) {
      s.fullStop = 'fail'; s.held = 'fail'; s.result = 'fail';
      events.push({ type: 'rolling_stop', minMph: s.entered ? s.minMph : mph });
    } else {
      s.held = 'fail'; s.result = 'fail';
      events.push({ type: 'left_early' });
    }
  } else if (s.holdStart !== null) {
    // Reversed back out of the zone mid-hold: start over, no penalty.
    s.holdStart = null; s.progress = 0;
    events.push({ type: 'hold_reset' });
  }
  return { state: s, events };
}

// ---------------------------------------------------------------------------
// Turn signals
// ---------------------------------------------------------------------------
// The signal log remembers which side is ON and the odometer reading when it
// came on. Turning a signal OFF clears it, so "toggled recently" is never
// mistaken for "signalling now".

export function createSignalLog() { return { side: null, onAtOdo: null }; }

export function signalChanged(log, left, right, odo) {
  const side = left ? 'left' : (right ? 'right' : null);
  if (side === null) return { side: null, onAtOdo: null };
  if (side === log.side) return log;
  return { side, onAtOdo: odo };
}

// Evaluate at the maneuver's turn point. The signal must be ON, on the right
// side, and have been on for at least minDistM metres of travel.
export function evaluateSignal(log, required, odoNow, minDistM = SIGNAL_MIN_DIST_M) {
  if (!log || log.side === null) return { status: 'fail', code: 'off', distM: 0 };
  if (log.side !== required) return { status: 'fail', code: 'wrong_side', distM: 0 };
  const distM = Math.max(0, odoNow - log.onAtOdo);
  if (distM + 1e-9 < minDistM) return { status: 'fail', code: 'too_late', distM };
  return { status: 'pass', code: 'ok', distM };
}

// ---------------------------------------------------------------------------
// Checkpoint routes
// ---------------------------------------------------------------------------
// Only the NEXT checkpoint in order can register. Returns the new next index.

export function advanceCheckpoint(route, nextIdx, pos, radius = CHECKPOINT_RADIUS_M) {
  if (nextIdx >= route.length) return nextIdx;
  const cp = route[nextIdx];
  const dx = pos.x - cp.x, dz = pos.z - cp.z;
  return dx * dx + dz * dz < radius * radius ? nextIdx + 1 : nextIdx;
}

// ---------------------------------------------------------------------------
// Scenario step gates
// ---------------------------------------------------------------------------
// A gate is a set of conditions that must ALL hold for a step to complete.
//   circle:         { x, z, r }   car centre within r of (x, z)
//   rect:           { minX, maxX, minZ, maxZ }  car centre inside
//   minZ / minX / maxX:  car centre bounds
//   stopped:        car at or below STOP_MPH
//   minTurnDeg:     |heading - startHeading| >= this
//   headingDeg:     heading within headingTolDeg (default 20) of this
//   minForwardM / minReverseM:  distance driven forward / backward during this step
//   boxInside:      { rect, tol }  whole car footprint inside rect
//   stopResolved:   the scenario's stop line has a result (pass or fail)
//   trafficPassed:  the scripted traffic car is ahead of us
//   skidSettled:    no skid is in progress
//   minOdoM:        total distance driven since spawn
// ctx: { x, z, heading, startHeading, mph, carBox, stepForwardM, stepReverseM,
//        odo, stopResult, trafficPassed, skidActive }

export function gateReached(g, c) {
  if (!g) return false;
  if (g.stopped && c.mph > STOP_MPH) return false;
  if (g.minForwardM != null && (c.stepForwardM || 0) < g.minForwardM) return false;
  if (g.minReverseM != null && (c.stepReverseM || 0) < g.minReverseM) return false;
  if (g.minTurnDeg != null && Math.abs(radToDeg(angleDiff(c.heading, c.startHeading || 0))) < g.minTurnDeg) return false;
  if (g.headingDeg != null &&
      Math.abs(radToDeg(angleDiff(c.heading, degToRad(g.headingDeg)))) > (g.headingTolDeg != null ? g.headingTolDeg : 20)) return false;
  if (g.circle) {
    const dx = c.x - g.circle.x, dz = c.z - g.circle.z;
    if (dx * dx + dz * dz > g.circle.r * g.circle.r) return false;
  }
  if (g.rect && !pointInRect(c.x, c.z, g.rect)) return false;
  if (g.minOdoM != null && (c.odo || 0) < g.minOdoM) return false;
  if (g.minZ != null && c.z < g.minZ) return false;
  if (g.minX != null && c.x < g.minX) return false;
  if (g.maxX != null && c.x > g.maxX) return false;
  if (g.boxInside && !(c.carBox && boxInsideRect(c.carBox, g.boxInside.rect, g.boxInside.tol || 0))) return false;
  if (g.stopResolved && !c.stopResult) return false;
  if (g.trafficPassed && !c.trafficPassed) return false;
  if (g.skidSettled && c.skidActive) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Rubric
// ---------------------------------------------------------------------------
// Rubric items: { id, points, status: 'pending'|'pass'|'fail'|'na', invariant }
// "Invariant" checks (stay under the limit, don't hit anything) pass by
// surviving a COMPLETED run. Every other check must be earned by an explicit
// event; if it is still pending at the end it is 'na' — not attempted — which
// is scored as not passed and never shown as a check mark.

export function finalizeRubric(rubric, { completed }) {
  return rubric.map(r => {
    if (r.status !== 'pending') return { ...r };
    return { ...r, status: (r.invariant && completed) ? 'pass' : 'na' };
  });
}

export function scoreRubric(rubric) {
  let earned = 0, max = 0, passed = 0, failed = 0, notAttempted = 0;
  for (const r of rubric) {
    max += r.points || 0;
    if (r.status === 'pass') { earned += r.points || 0; passed += 1; }
    else if (r.status === 'fail') failed += 1;
    else notAttempted += 1;
  }
  return { earned, max, passed, failed, notAttempted };
}

// No time bonus: rushing a driving test must never raise the score.
export function runScore({ progressHit, rubricEarned }) {
  return (progressHit || 0) * 100 + (rubricEarned || 0) * 4;
}

// ---------------------------------------------------------------------------
// Longitudinal speed (m/s; negative = reversing)
// ---------------------------------------------------------------------------
// The brake only ever slows the car toward 0 and HOLDS it there — holding S
// through a 3-second stop must never creep the car backwards. Reverse is a
// separate key and only pulls backwards once the car is stopped.
//   input: { throttle, brake, reverse, handbrake } (truthy flags)
//   p:     { accel, reverseAccel, brakeDecel, coast, topMs, reverseMaxMs, handbrakeRate }
export function stepSpeed(v, input, p, dt) {
  let nv = v;
  const braking = input.brake || (input.reverse && v > 0.05) || (input.throttle && !input.reverse && v < -0.05);
  if (braking) {
    const d = p.brakeDecel * dt;
    nv = nv > 0 ? Math.max(0, nv - d) : Math.min(0, nv + d);
  } else if (input.throttle && !input.reverse) {
    nv += p.accel * dt;
  } else if (input.reverse && !input.throttle) {
    nv -= p.reverseAccel * dt;
  } else {
    const d = p.coast * dt;
    nv = nv > 0 ? Math.max(0, nv - d) : Math.min(0, nv + d);
  }
  if (input.handbrake) nv *= Math.max(0, 1 - (p.handbrakeRate || 0) * dt);
  return Math.max(-p.reverseMaxMs, Math.min(p.topMs, nv));
}

// Speed assist: in graded runs the car is capped at limit + margin so a fast
// unlocked car can't make the test harder than the starter sedan.
export function governedTopMph(carTopMph, limitMph, active, margin = GOVERNOR_MARGIN_MPH) {
  if (!active) return carTopMph;
  return Math.min(carTopMph, limitMph + margin);
}

export function isSpeeding(mph, limitMph, margin = SPEEDING_MARGIN_MPH) {
  return mph > limitMph + margin;
}
