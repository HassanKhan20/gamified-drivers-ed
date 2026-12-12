// Goodlane practice sim — traffic.
//
// Pure functions over plain objects, like gestures.js and rubric.js: no
// three.js, no DOM, no clock, no randomness. practice.html owns the meshes and
// copies positions out of these objects each frame; everything that decides
// who moves where — and whose fault a collision was — lives here, so it can be
// replayed in `node --test`.
//
// Coordinates are relative to the student's car:
//   lane  index into `lanes` (lane centres, metres, x)
//   dz    metres along the road; NEGATIVE = ahead of the student, positive = behind
//   speed mph
//
// Three rules keep the traffic honest:
//   1. AI cars never drive into anything. Each one follows the nearest vehicle
//      ahead in its lane — another AI car, or the student — at a safe gap, and
//      a hard spacing constraint backs that up.
//   2. Cars are never spawned, wrapped, or placed into occupied space.
//   3. In whatever lane the student occupies, cars ahead pace at or above the
//      student's hands-free cruise speed. Camera mode has no brake, so the
//      drill must never require one: a student who holds their lane and speed
//      can never be forced into the car ahead.
// Together these mean any contact is one the STUDENT made — steering into an
// occupied lane, or driving faster than cruise into the car ahead — and only
// those are counted.

export const MPH_TO_MS = 0.44704;

export const TRAFFIC = {
  lanes: [-3.6, 0, 3.6],
  laneW: 3.6,
  carLen: 4.3,
  // Lateral overlap at which two cars touch (both are 1.8 m wide).
  contactX: 1.9,
  // Wider band within which an AI car treats the student as being in its lane
  // and starts to give way — so it reacts while the student is still drifting.
  yieldX: 2.4,
  followGap: 12,       // m — preferred bumper-to-bumper gap when following
  minGap: 2,           // m — hard floor; an AI car is never placed closer
  followGain: 0.8,     // mph of slowdown per metre under the follow gap
  accelMph: 6,         // mph/s an AI car can speed back up
  paceAheadM: 140,     // cars this far ahead in the student's lane are paced
  paceMph: 32,         // ...at no less than this (student cruise + 2)
  wrapBehindM: 90,     // a car this far behind is recycled ahead
  wrapAheadM: -300,    // a car this far ahead is recycled behind
  spawnAheadM: -260,
  spawnBehindM: 60,
  spawnClearM: 30,     // spawn only where no car is within this distance in-lane
  hazardDz: 3.5,       // alongside and slightly behind: the mirror's blind spot
  hazardLeadMph: 7,
  hazardClearAhead: 70,
};

const cfgOf = (opts) => ({ ...TRAFFIC, ...(opts || {}) });

/**
 * The lane the student's car is in, updated continuously from its x position.
 * Hysteresis: a car straddling the line keeps its previous lane until it is
 * properly inside the new one, so a wobble on the line doesn't flicker.
 */
export function laneOfX(x, prevLane = null, opts) {
  const c = cfgOf(opts);
  let best = 0;
  for (let i = 1; i < c.lanes.length; i++) {
    if (Math.abs(x - c.lanes[i]) < Math.abs(x - c.lanes[best])) best = i;
  }
  if (prevLane === null || prevLane === best) return best;
  return Math.abs(x - c.lanes[best]) <= c.laneW * 0.3 ? best : prevLane;
}

/** Initial traffic: one AI car per entry, spread across the lanes. */
export function createTraffic(n = 5, cruiseMph = 30) {
  const cars = [];
  for (let i = 0; i < n; i++) {
    const speed = cruiseMph - 4 + i * 2;
    cars.push({ id: i, lane: i % 3, dz: -40 - i * 55, speed, cur: speed, hazard: false, contact: false });
  }
  return cars;
}

/** Is the lane free of AI cars within `clear` metres of dz? */
export function spawnClear(cars, lane, dz, self = null, clear = TRAFFIC.spawnClearM) {
  return cars.every((o) => o === self || o.lane !== lane || Math.abs(o.dz - dz) >= clear);
}

/** Move `car` to the first free spot from the candidates; false if none is free. */
function respawn(car, cars, dz, preferLanes, c) {
  for (const lane of preferLanes) {
    if (spawnClear(cars, lane, dz, car, c.spawnClearM)) {
      car.lane = lane;
      car.dz = dz;
      car.cur = car.speed;
      car.hazard = false;
      car.contact = false;
      return true;
    }
  }
  return false;
}

/**
 * Put a car in the blind spot of `lane`. Uses whichever car is furthest from
 * the student (so nothing visibly teleports), and only if that stretch of lane
 * is empty — otherwise no hazard this time, rather than stacking two cars.
 */
export function placeHazard(cars, lane, studentSpeedMph, opts) {
  const c = cfgOf(opts);
  if (!cars.length) return null;
  const pick = [...cars].sort((a, b) => Math.abs(b.dz) - Math.abs(a.dz))[0];
  const clear = cars.every((o) => o === pick || o.lane !== lane ||
    o.dz < -c.hazardClearAhead || o.dz > c.hazardDz + c.carLen + c.followGap);
  if (!clear) return null;
  pick.lane = lane;
  pick.dz = c.hazardDz;
  pick.speed = studentSpeedMph + c.hazardLeadMph;
  pick.cur = pick.speed;
  pick.hazard = true;
  pick.contact = false;
  return pick;
}

/**
 * Advance traffic by dt seconds.
 *
 * @param cars    from createTraffic (mutated in place)
 * @param student {x, prevX, speedMph}
 * @returns {collisions: [{car, cause}]} — causes: 'lateral' (the student
 *          steered into an occupied lane) or 'rear_end' (the student drove
 *          into the car ahead). Only student-caused contacts are returned.
 */
export function stepTraffic(cars, student, dt, opts) {
  const c = cfgOf(opts);
  const sx = student.x;
  const px = student.prevX ?? sx;
  const inLane = (lane, x, band) => Math.abs(x - c.lanes[lane]) < band;

  // ---- 1. choose each car's speed ----
  for (const car of cars) {
    let target = car.speed;

    // Pacing: never make the student brake. Applies to cars ahead in any lane
    // the student is in or drifting into.
    if (car.dz < 0 && car.dz > -c.paceAheadM && inLane(car.lane, sx, c.yieldX)) {
      target = Math.max(target, c.paceMph);
    }

    // Following: nearest thing ahead in this lane.
    let gap = Infinity, leadSpeed = Infinity;
    for (const o of cars) {
      if (o === car || o.lane !== car.lane || o.dz >= car.dz) continue;
      const g = car.dz - o.dz - c.carLen;
      if (g < gap) { gap = g; leadSpeed = o.cur; }
    }
    if (car.dz > 0 && inLane(car.lane, sx, c.yieldX)) {
      const g = car.dz - c.carLen;
      if (g < gap) { gap = g; leadSpeed = student.speedMph; }
    }
    if (gap < c.followGap) {
      target = Math.min(target, Math.max(0, leadSpeed + (gap - c.followGap) * c.followGain));
    }

    // Braking is immediate; speeding back up is gradual.
    car.cur = target < car.cur ? target : Math.min(target, car.cur + c.accelMph * dt);
  }

  // ---- 2. integrate ----
  for (const car of cars) {
    car.dz += (student.speedMph - car.cur) * MPH_TO_MS * dt;
  }

  // ---- 3. hard spacing: no AI car ever closes inside minGap of what's ahead ----
  // Front to back, so a correction propagates down the queue. The student only
  // counts as "ahead" if they were ALREADY in this lane last frame: a student
  // who swerves in beside a car must not have that contact papered over.
  const order = [...cars].sort((a, b) => a.dz - b.dz);
  for (const car of order) {
    let floor = -Infinity;
    for (const o of order) {
      if (o === car || o.lane !== car.lane || o.dz >= car.dz) continue;
      floor = Math.max(floor, o.dz + c.carLen + c.minGap);
    }
    if (car.dz > 0 && inLane(car.lane, px, c.contactX) && inLane(car.lane, sx, c.contactX)) {
      floor = Math.max(floor, c.carLen + c.minGap);
    }
    if (car.dz < floor) car.dz = floor;
  }

  // ---- 4. contacts, attributed ----
  const collisions = [];
  for (const car of cars) {
    const touching = Math.abs(c.lanes[car.lane] - sx) < c.contactX && Math.abs(car.dz) < c.carLen;
    if (touching && !car.contact) {
      const wasBeside = Math.abs(c.lanes[car.lane] - px) >= c.contactX;
      if (wasBeside) collisions.push({ car, cause: 'lateral' });
      else if (car.dz <= 0) collisions.push({ car, cause: 'rear_end' });
      // A car closing from behind on a student who held their lane cannot
      // happen (step 3). If it ever did, it is not the student's collision.
    }
    car.contact = touching;
  }

  // ---- 5. recycle, never into occupied space ----
  for (const car of cars) {
    if (car.contact) continue;
    if (car.dz > c.wrapBehindM) {
      respawn(car, cars, c.spawnAheadM, [car.lane, (car.lane + 1) % 3, (car.lane + 2) % 3], c);
    } else if (car.dz < c.wrapAheadM) {
      if (!respawn(car, cars, c.spawnBehindM, [car.lane, (car.lane + 1) % 3, (car.lane + 2) % 3], c)) {
        car.dz = c.wrapAheadM;   // nowhere free yet — hold just inside the fog
      }
    }
  }

  return { collisions };
}

/** After a contact, move the car well clear (to a free spot) so the drive goes on. */
export function clearAfterContact(car, cars, opts) {
  const c = cfgOf(opts);
  const lanes = [car.lane, (car.lane + 1) % 3, (car.lane + 2) % 3];
  if (respawn(car, cars, c.spawnAheadM, lanes, c)) return true;
  return false;
}
