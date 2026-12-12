import test from 'node:test';
import assert from 'node:assert/strict';

import {
  TRAFFIC, createTraffic, stepTraffic, placeHazard, spawnClear, laneOfX, clearAfterContact,
} from '../traffic.js';

const DT = 1 / 60;
const LANES = TRAFFIC.lanes;

function run(cars, student, seconds, each) {
  const hits = [];
  for (let i = 0; i < seconds / DT; i++) {
    if (each) each(i * DT);
    const { collisions } = stepTraffic(cars, student, DT);
    student.prevX = student.x;
    hits.push(...collisions);
  }
  return hits;
}

test('a perfect student — checks the lane, then moves — is never in a collision', () => {
  // The drill as a careful student drives it: hold the lane at cruise (camera
  // mode has no brake), and on each cue wait until the target lane is clear
  // alongside and just behind, then glide across. A blind-spot hazard is placed
  // on every cue. Five minutes of this must produce zero collisions.
  const cars = createTraffic(5, 30);
  const student = { x: 0, prevX: 0, speedMph: 30 };
  let lane = 1, target = null, nextCue = 4, cues = 0, changes = 0;

  const hits = run(cars, student, 300, (t) => {
    lane = laneOfX(student.x, lane);
    if (target === null && t >= nextCue) {
      target = lane === 0 ? 1 : lane === 2 ? 1 : (cues % 2 ? 2 : 0);
      placeHazard(cars, target, student.speedMph);
      cues++;
    }
    if (target !== null) {
      const clear = cars.every((c) => c.lane !== target || c.dz < -12 || c.dz > 14);
      const goal = LANES[target];
      if (clear || Math.abs(student.x - LANES[lane]) > 0.2) {
        const step = Math.sign(goal - student.x) * Math.min(Math.abs(goal - student.x), 1.4 * DT);
        student.x += step;
      }
      if (Math.abs(student.x - goal) < 1e-6) { target = null; nextCue = t + 16; changes++; }
    }
  });

  assert.ok(cues >= 10, `only ${cues} cues`);
  assert.ok(changes >= 8, `only ${changes} lane changes completed`);
  assert.deepEqual(hits.map((h) => h.cause), []);
});

test('a faster car coming up from behind follows the student instead of driving through', () => {
  const cars = [{ id: 0, lane: 1, dz: 30, speed: 40, cur: 40, hazard: false, contact: false }];
  const student = { x: 0, prevX: 0, speedMph: 30 };
  const hits = run(cars, student, 60);
  assert.equal(hits.length, 0);
  assert.ok(cars[0].dz >= TRAFFIC.carLen + TRAFFIC.minGap, `closed to ${cars[0].dz}m`);
  assert.ok(Math.abs(cars[0].cur - 30) < 1, `should match the student's speed, at ${cars[0].cur}`);
});

test('a car behind brakes when the student slows down', () => {
  const cars = [{ id: 0, lane: 1, dz: 15, speed: 30, cur: 30, hazard: false, contact: false }];
  const student = { x: 0, prevX: 0, speedMph: 30 };
  const hits = run(cars, student, 20, (t) => { student.speedMph = Math.max(0, 30 - t * 10); });
  assert.equal(hits.length, 0);
  assert.ok(cars[0].dz >= TRAFFIC.carLen + TRAFFIC.minGap);
});

test('AI cars keep their distance from each other too', () => {
  const cars = [
    { id: 0, lane: 0, dz: -60, speed: 20, cur: 20, hazard: false, contact: false },
    { id: 1, lane: 0, dz: -20, speed: 40, cur: 40, hazard: false, contact: false },
  ];
  const student = { x: 0, prevX: 0, speedMph: 30 };
  let minGap = Infinity;
  run(cars, student, 60, () => {
    if (cars[0].lane === cars[1].lane) {
      minGap = Math.min(minGap, Math.abs(cars[0].dz - cars[1].dz) - TRAFFIC.carLen);
    }
  });
  assert.ok(minGap >= TRAFFIC.minGap - 1e-9, `AI cars closed to ${minGap}m`);
});

test('a slower car ahead never forces a camera student (no brake) into it', () => {
  const cars = [{ id: 0, lane: 1, dz: -15, speed: 20, cur: 20, hazard: false, contact: false }];
  const student = { x: 0, prevX: 0, speedMph: 30 };
  const hits = run(cars, student, 120);
  assert.equal(hits.length, 0);
});

test('steering into an occupied lane is the student\'s collision, and says so', () => {
  const cars = [{ id: 0, lane: 2, dz: 0, speed: 30, cur: 30, hazard: true, contact: false }];
  const student = { x: 0, prevX: 0, speedMph: 30 };
  const hits = run(cars, student, 5, () => { student.x = Math.min(LANES[2], student.x + 2 * DT); });
  assert.equal(hits.length, 1, 'counted once, not once per frame');
  assert.equal(hits[0].cause, 'lateral');
  assert.equal(hits[0].car.hazard, true);
});

test('driving faster than cruise into the car ahead is a rear-end', () => {
  const cars = [{ id: 0, lane: 1, dz: -30, speed: 28, cur: 28, hazard: false, contact: false }];
  const student = { x: 0, prevX: 0, speedMph: 52 };
  const hits = run(cars, student, 10);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].cause, 'rear_end');
});

test('recycled cars never spawn into occupied space', () => {
  // A car falls far behind while the default spawn spot in its lane is taken.
  const cars = [
    { id: 0, lane: 0, dz: 95, speed: 20, cur: 20, hazard: false, contact: false },
    { id: 1, lane: 0, dz: TRAFFIC.spawnAheadM, speed: 30, cur: 30, hazard: false, contact: false },
  ];
  stepTraffic(cars, { x: 0, prevX: 0, speedMph: 30 }, DT);
  assert.notEqual(cars[0].lane, 0, 'should have picked a free lane');
  for (const c of cars) {
    assert.ok(spawnClear(cars, c.lane, c.dz, c), `car ${c.id} overlaps another`);
  }
});

test('clearing a car after contact puts it somewhere free', () => {
  const cars = createTraffic(5, 30);
  const hit = cars[0];
  clearAfterContact(hit, cars);
  assert.ok(spawnClear(cars, hit.lane, hit.dz, hit));
});

test('the blind-spot hazard is never placed on top of another car', () => {
  const cars = [
    { id: 0, lane: 2, dz: -10, speed: 30, cur: 30, hazard: false, contact: false },
    { id: 1, lane: 0, dz: -200, speed: 30, cur: 30, hazard: false, contact: false },
  ];
  assert.equal(placeHazard(cars, 2, 30), null, 'lane 2 is occupied just ahead');
  const h = placeHazard(cars, 0, 30);
  assert.ok(h, 'lane 0 is clear');
  assert.equal(h.lane, 0);
  assert.equal(h.hazard, true);
  assert.equal(h.dz, TRAFFIC.hazardDz);
});

test('the student\'s lane updates continuously, with hysteresis on the line', () => {
  assert.equal(laneOfX(0, 1), 1);
  assert.equal(laneOfX(1.9, 1), 1, 'just over the line is not yet in the new lane');
  assert.equal(laneOfX(3.0, 1), 2);
  assert.equal(laneOfX(1.9, 2), 2, 'and a wobble back over the line does not flip it back');
  assert.equal(laneOfX(-3.6, null), 0);
});
