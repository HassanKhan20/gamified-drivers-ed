import test from 'node:test';
import assert from 'node:assert/strict';

import { runFrames, GestureTracker, EV, DEFAULTS } from '../gestures.js';
import { buildFrames, cleanLaneChange } from './helpers.js';

const typesOf = (events, type) => events.filter((e) => e.type === type);

test('a deliberate shoulder check reads as one blind-spot event, not a mirror glance too', () => {
  const { frames } = cleanLaneChange({ mirrorAt: null });
  const { events } = runFrames(frames);

  assert.equal(typesOf(events, EV.BLIND_SPOT).length, 1);
  // The head passes through the mirror band on the way out and back. Classifying
  // the excursion once, by its peak, is what keeps that from double-reporting.
  assert.equal(typesOf(events, EV.MIRROR).length, 0);
});

test('a mirror glance is never promoted to a blind-spot check', () => {
  const { frames } = cleanLaneChange({ blindAt: null });
  const { events } = runFrames(frames);

  assert.equal(typesOf(events, EV.MIRROR).length, 1);
  assert.equal(typesOf(events, EV.BLIND_SPOT).length, 0);
  assert.equal(typesOf(events, EV.MIRROR)[0].side, 'left');
});

test('a head turn shorter than the dwell threshold counts as nothing', () => {
  // Deep enough for a blind spot, but a 100ms flick — the student did not look.
  const { frames } = cleanLaneChange({ mirrorAt: null, blindAt: [3000, 3100] });
  const { events } = runFrames(frames);

  assert.equal(typesOf(events, EV.BLIND_SPOT).length, 0);
  assert.equal(typesOf(events, EV.MIRROR).length, 0);
});

test('hysteresis: a head hovering on the threshold emits one event, not a burst', () => {
  // Oscillates across the 12-degree entry line every frame for two seconds.
  const yaw = [];
  for (let t = 2000; t < 4000; t += 100) yaw.push([t, t + 50, -13], [t + 50, t + 100, -11]);
  const frames = buildFrames({ duration: 6000, yaw });
  const { events } = runFrames(frames);

  const glances = typesOf(events, EV.MIRROR);
  assert.equal(glances.length, 1, `expected 1 mirror event, got ${glances.length}`);
});

test('side is read from the direction of the turn', () => {
  const frames = buildFrames({ duration: 4000, yaw: [[1000, 1500, 50]] });
  const { events } = runFrames(frames);
  const blind = typesOf(events, EV.BLIND_SPOT);
  assert.equal(blind.length, 1);
  assert.equal(blind[0].side, 'right');
});

test('chin up with the head straight is a rearview check', () => {
  const frames = buildFrames({ duration: 4000, pitch: [[1000, 1400, 12]] });
  const { events } = runFrames(frames);
  assert.equal(typesOf(events, EV.REARVIEW).length, 1);
  assert.equal(typesOf(events, EV.MIRROR).length, 0);
});

test('looking away past the threshold raises eyes-off-road, in the moment', () => {
  const frames = buildFrames({ duration: 8000, yaw: [[1000, 5000, -30]] });
  const { events } = runFrames(frames);
  const off = typesOf(events, EV.EYES_OFF);
  assert.equal(off.length, 1);
  // Fires when the threshold trips, not when the student finally looks back —
  // a warning that arrives after the fact teaches nothing.
  assert.equal(off[0].t, 1000 + DEFAULTS.eyesOffMs);
});

test('a normal shoulder check does not trip the eyes-off-road warning', () => {
  const { frames } = cleanLaneChange();
  const { events } = runFrames(frames);
  assert.equal(typesOf(events, EV.EYES_OFF).length, 0);
});

test('losing all tracking closes the open excursion instead of running it forever', () => {
  const frames = buildFrames({
    duration: 6000,
    yaw: [[1000, 6000, -50]],
    trackingLost: [[1500, 6000, true]],
  });
  const { events } = runFrames(frames);
  const blind = typesOf(events, EV.BLIND_SPOT);
  assert.equal(blind.length, 1);
  assert.ok(blind[0].t <= 1600, 'excursion should close when tracking is lost');
});

test('losing only the face keeps grading from the pose fallback, at lower confidence', () => {
  // The head-pose matrix drops out but the body is still tracked, so yaw keeps
  // arriving. Bailing here would silently stop grading a student whose face
  // model is merely struggling with their lighting.
  const frames = buildFrames({
    duration: 6000,
    yaw: [[1000, 1600, -50]],
    faceLost: [[0, 6000, true]],
  });
  const { events } = runFrames(frames);
  const blind = typesOf(events, EV.BLIND_SPOT);
  assert.equal(blind.length, 1);
  assert.equal(blind[0].confidence, 0.5);
});

test('stalk down arms the left signal, and the same motion cancels it', () => {
  const { frames } = cleanLaneChange();
  const { events } = runFrames(frames);

  const on = typesOf(events, EV.SIGNAL_ON);
  const off = typesOf(events, EV.SIGNAL_OFF);
  assert.equal(on.length, 1);
  assert.equal(on[0].side, 'left');
  assert.equal(on[0].t, 1000);
  assert.equal(off.length, 1);
  assert.equal(off[0].t, 6200);
});

test('with a left signal on, lifting the stalk back up only cancels it — it does not arm the right', () => {
  // This is what the guide tells the student to do, so the tracker must agree:
  // a return-to-centre motion switches the signal off and nothing else.
  const frames = buildFrames({
    duration: 6000,
    stalk: [[1000, 1300, 'below'], [3000, 3300, 'above']],
  });
  const { events, tracker } = runFrames(frames);

  const on = typesOf(events, EV.SIGNAL_ON).map((e) => [e.t, e.side]);
  const off = typesOf(events, EV.SIGNAL_OFF).map((e) => [e.t, e.side]);
  assert.deepEqual(on, [[1000, 'left']]);
  assert.deepEqual(off, [[3000, 'left']]);
  assert.equal(tracker.signal, null, 'no leftover right signal');
});

test('from neutral, stalk up arms the right signal', () => {
  const frames = buildFrames({ duration: 6000, stalk: [[1000, 1300, 'above']] });
  const { events, tracker } = runFrames(frames);
  assert.deepEqual(typesOf(events, EV.SIGNAL_ON).map((e) => e.side), ['right']);
  assert.equal(tracker.signal, 'right');
});

test('cancel, then signal the other way, takes two motions — like a real stalk', () => {
  const frames = buildFrames({
    duration: 8000,
    stalk: [[1000, 1300, 'below'], [3000, 3300, 'above'], [5000, 5300, 'above']],
  });
  const { events, tracker } = runFrames(frames);
  assert.deepEqual(typesOf(events, EV.SIGNAL_ON).map((e) => [e.t, e.side]),
    [[1000, 'left'], [5000, 'right']]);
  assert.equal(tracker.signal, 'right');
});

test('the keyboard follows the same cancel rule as the stalk', () => {
  const tracker = new GestureTracker();
  tracker.setSignalFromKey('left', 1000);
  tracker.setSignalFromKey('right', 2000);     // cancels the left only
  assert.equal(tracker.signal, null);
  assert.deepEqual(tracker.events.map((e) => [e.type, e.side]),
    [[EV.SIGNAL_ON, 'left'], [EV.SIGNAL_OFF, 'left']]);
});

test('holding the hand in the stalk zone fires once, not once per frame', () => {
  const frames = buildFrames({ duration: 6000, stalk: [[1000, 4000, 'below']] });
  const { events } = runFrames(frames);
  assert.equal(typesOf(events, EV.SIGNAL_ON).length, 1);
});

test('hands-off-wheel is debounced against a single dropped frame', () => {
  const frames = buildFrames({ duration: 4000, stalk: [[2000, 2050, 'away']] });
  const { events } = runFrames(frames);
  assert.equal(typesOf(events, EV.HANDS_OFF).length, 0);
});

test('a signal left on for too long raises a nudge, once', () => {
  const frames = buildFrames({ duration: 30000, stalk: [[1000, 1300, 'below']] });
  const { events } = runFrames(frames);
  const stale = typesOf(events, EV.STALE_SIGNAL);
  assert.equal(stale.length, 1);
  assert.equal(stale[0].side, 'left');
});

test('hands-on-wheel ratio reflects the time spent off it', () => {
  const { frames, } = cleanLaneChange();
  const { tracker } = runFrames(frames);
  const ratio = tracker.handsOnWheelRatio();
  // Two short stalk reaches out of eight seconds.
  assert.ok(ratio > 0.9 && ratio < 1.0, `ratio was ${ratio}`);
});

// ---------- head checks are timed from when they START ----------

test('a head check is stamped with when the turn started, not when the head came back', () => {
  const frames = buildFrames({ duration: 6000, yaw: [[2000, 3000, -55]] });
  const { events } = runFrames(frames);
  const [blind] = typesOf(events, EV.BLIND_SPOT);
  assert.equal(blind.startT, 2000);
  assert.ok(blind.t >= 3000);
});

test('a mirror-then-shoulder sweep counts both checks, in order', () => {
  // Pause at the mirror, then carry on over the shoulder without coming back
  // to centre in between.
  const frames = buildFrames({ duration: 6000, yaw: [[1000, 1500, -20], [1500, 2000, -55]] });
  const { events } = runFrames(frames);
  const mirror = typesOf(events, EV.MIRROR);
  const blind = typesOf(events, EV.BLIND_SPOT);
  assert.equal(mirror.length, 1);
  assert.equal(blind.length, 1);
  assert.equal(mirror[0].side, 'left');
  assert.equal(mirror[0].startT, 1000);
  assert.equal(blind[0].startT, 1500);
  assert.ok(events.indexOf(mirror[0]) < events.indexOf(blind[0]), 'mirror reported first');
});

test('sweeping straight through the mirror band is not a mirror check', () => {
  // 150 ms passing through the band on the way to the shoulder.
  const frames = buildFrames({ duration: 6000, yaw: [[1000, 1150, -25], [1150, 1700, -55]] });
  const { events } = runFrames(frames);
  assert.equal(typesOf(events, EV.MIRROR).length, 0);
  assert.equal(typesOf(events, EV.BLIND_SPOT).length, 1);
  assert.equal(typesOf(events, EV.BLIND_SPOT)[0].startT, 1000);
});

// ---------- tracking loss is unknown, not inattention ----------

test('losing face tracking while looking ahead never reads as eyes off the road', () => {
  const frames = buildFrames({ duration: 10000, faceLost: [[1000, 9000, true]] });
  const { events, tracker } = runFrames(frames);
  assert.equal(typesOf(events, EV.EYES_OFF).length, 0);
  assert.equal(tracker.faceLostMs(), 0, 'face is back by the end');
});

test('a tracking gap pauses a look-away instead of adding to it', () => {
  // 1.5 s looking away, 5 s with no face at all, then 1 s more looking away:
  // 2.5 s of SEEN look-away — counted, but the unseen gap is not.
  const frames = buildFrames({
    duration: 12000,
    yaw: [[1000, 8500, -30]],
    faceLost: [[2500, 7500, true]],
  });
  const { events } = runFrames(frames);
  const off = typesOf(events, EV.EYES_OFF);
  assert.equal(off.length, 1);
  assert.ok(off[0].t >= 7500, `fired at ${off[0].t}, during the gap`);
  assert.ok(off[0].durationMs < 2600, `counted ${off[0].durationMs}ms, gap included`);
});

test('the tracker reports how long the face has been lost, for the re-centre prompt', () => {
  const frames = buildFrames({ duration: 5000, faceLost: [[1000, 6000, true]] });
  const { tracker } = runFrames(frames);
  assert.equal(tracker.faceLostMs(5000), 4000);
});
