// Goodlane practice sim — calibration.
//
// Three short steps that teach the grader what THIS student's neutral looks
// like: where their head rests, where they hold the wheel, and how far they can
// comfortably turn to check a blind spot.
//
// The third step is the accessibility mechanism. The blind-spot threshold is a
// fraction of the student's own measured range, so someone with limited neck
// rotation is graded against themselves rather than against an able-bodied
// default they cannot reach.

import { LM, headPoseFromMatrix, yawFromPose, wrapDeg, wristLineDeg } from './detector.js';

// v4: wheel angle is now circular (wrapped) and carries `wheelSign`; v3
// profiles took a plain median across the ±180° seam and must be redone.
export const CAL_VERSION = 4;
const STORE_KEY = 'goodlane.practice.calibration';

export const STEPS = [
  {
    id: 'neutral',
    title_en: 'Sit how you would sit in a car.',
    title_es: 'Siéntate como te sentarías en un carro.',
    body_en: 'Look straight ahead at the screen. Hold still for a moment.',
    body_es: 'Mira al frente a la pantalla. Quédate quieto un momento.',
    holdMs: 2500,
  },
  {
    id: 'wheel',
    title_en: 'Hands up, like you are holding the wheel at 9 and 3.',
    title_es: 'Manos arriba, como si sostuvieras el volante en 9 y 3.',
    body_en: 'There is no wheel — just hold your hands where one would be.',
    body_es: 'No hay volante — solo pon las manos donde estaría uno.',
    holdMs: 2500,
  },
  {
    id: 'shoulder',
    title_en: 'Now look over your left shoulder.',
    title_es: 'Ahora mira por encima de tu hombro izquierdo.',
    body_en: 'Turn as far as is comfortable. Do not strain — we grade you against your own range, not anyone else’s.',
    body_es: 'Gira hasta donde sea cómodo. No te fuerces — te evaluamos según tu propio rango, no el de nadie más.',
    holdMs: 2500,
  },
];

const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Robust average of angles in degrees. A plain median of samples straddling
 * ±180° (an unmirrored webcam's resting wrist line) lands near 0° — the
 * opposite direction. Take the circular mean, then the median of each sample's
 * wrapped offset from it, so outliers still cannot drag the result.
 */
export function circularMedianDeg(angles) {
  if (!angles.length) return 0;
  const r = Math.PI / 180;
  const sx = angles.reduce((a, d) => a + Math.cos(d * r), 0);
  const sy = angles.reduce((a, d) => a + Math.sin(d * r), 0);
  const mean = Math.atan2(sy, sx) / r;
  return wrapDeg(mean + median(angles.map((d) => wrapDeg(d - mean))));
}

/**
 * Turn collected samples into a calibration profile. Pure — no DOM, no storage.
 *
 * @param samples {{neutral: [], wheel: [], shoulder: []}}
 *   neutral:  [{yaw, pitch, shoulderWidth}]
 *   wheel:    [{lx, ly, rx, ry, shoulderWidth}]
 *   shoulder: [{yaw}]
 */
export function computeCalibration(samples) {
  const neutral = samples.neutral || [];
  const wheel = samples.wheel || [];
  const shoulder = samples.shoulder || [];

  if (neutral.length < 3 || wheel.length < 3) {
    return { ok: false, reason: 'not_enough_samples' };
  }

  const neutralYaw = median(neutral.map((s) => s.yaw));
  const neutralPitch = median(neutral.map((s) => s.pitch));
  const sw = Math.max(0.04, median([...neutral, ...wheel].map((s) => s.shoulderWidth || 0)));

  const wheelX = median(wheel.map((s) => (s.lx + s.rx) / 2));
  const wheelY = median(wheel.map((s) => (s.ly + s.ry) / 2));
  const rawSep = median(wheel.map((s) => s.rx - s.lx));
  const handSep = Math.abs(rawSep);
  const neutralWheelAngle = circularMedianDeg(
    wheel.map((s) => wristLineDeg({ x: s.lx, y: s.ly }, { x: s.rx, y: s.ry })),
  );
  // Which side of the image the student's left wrist was on. In a mirrored
  // (selfie) feed it is the image's left; in a raw webcam feed, its right —
  // and that flips the sense of rotation, so steering multiplies by this.
  const wheelSign = rawSep < 0 ? -1 : 1;

  // The student was asked to look LEFT, so whichever sign that produced is the
  // sign we call "left" from here on. That single measurement removes any need
  // to reason about which Euler convention the model happens to use.
  const rawShoulder = shoulder.length ? median(shoulder.map((s) => s.yaw)) : null;
  const delta = rawShoulder === null ? null : wrapDeg(rawShoulder - neutralYaw);
  const yawSign = delta === null ? 1 : (delta < 0 ? 1 : -1);
  const maxYaw = delta === null ? 0 : Math.abs(delta);

  // 60% of their own range, floored so noise can't produce a threshold a
  // twitch would satisfy, and capped so a very mobile student isn't asked for
  // more rotation than a real shoulder check needs.
  // Anything under the demonstration floor means the student did not turn, so
  // fall back to the default threshold rather than inventing a personal one.
  const measured = maxYaw >= MIN_DEMONSTRATED_YAW;
  const blindSpotDeg = measured ? clamp(maxYaw * 0.6, 30, 55) : 45;

  return {
    ok: true,
    version: CAL_VERSION,
    createdAt: Date.now(),
    neutralYaw, neutralPitch,
    yawSign, pitchSign: 1,
    wheelX, wheelY,
    zoneW: handSep * 0.5 + sw * 0.30,
    zoneH: sw * 0.30,
    stalkH: sw * 0.50,
    neutralWheelAngle,
    wheelSign,
    maxYawDeg: maxYaw,
    blindSpotDeg,
    // A student who could only manage a small turn is offered the substituted
    // mirror check rather than being quietly failed on every maneuver.
    suggestReducedMobility: measured && maxYaw < 35,
    measuredRange: measured,
  };
}

// A step needs at least this many good frames before it can be trusted. Time
// alone is not enough: the hold can elapse while the student is out of frame,
// and a profile built from nothing would mis-grade every maneuver after it.
export const MIN_SAMPLES_PER_STEP = 8;

// Landmark confidence below which we treat a joint as guessed rather than seen.
// MediaPipe reports a position for every joint whether or not it can see it, so
// without this a student with their hands in their lap calibrates a "wheel"
// at lap height — and then resting their hands there reads as gripping it.
const MIN_VISIBILITY = 0.6;

// The wheel step only counts while the arms are genuinely RAISED and apart.
export function isWheelPose(lm, LMI) {
  const lw = lm[LMI.LEFT_WRIST], rw = lm[LMI.RIGHT_WRIST];
  const ls = lm[LMI.LEFT_SHOULDER], rs = lm[LMI.RIGHT_SHOULDER];
  const lh = lm[LMI.LEFT_HIP], rh = lm[LMI.RIGHT_HIP];
  if (!lw || !rw || !ls || !rs) return false;
  if ((lw.visibility ?? 1) < MIN_VISIBILITY || (rw.visibility ?? 1) < MIN_VISIBILITY) return false;

  const shoulderY = (ls.y + rs.y) / 2;
  const shoulderW = Math.abs(rs.x - ls.x);
  if (shoulderW < 1e-3) return false;

  // Hands must be above the midpoint between shoulders and hips — i.e. arms up,
  // not resting. Falls back to a shoulder-relative line when hips are unseen.
  const hipY = (lh && rh) ? (lh.y + rh.y) / 2 : shoulderY + shoulderW;
  const raisedLine = (shoulderY + hipY) / 2;
  if (lw.y > raisedLine || rw.y > raisedLine) return false;

  // ...and apart, the way two hands on a rim are — not clasped in front.
  return Math.abs(rw.x - lw.x) >= shoulderW * 0.4;
}

// A head turn smaller than this is not a demonstrated range. Treating it as one
// would set a blind-spot threshold a glance could satisfy AND wrongly offer
// reduced-mobility mode to someone who simply did not turn.
export const MIN_DEMONSTRATED_YAW = 15;

/**
 * Collects samples while the student works through the steps. Fed from the
 * detector's raw callback; holds no video and no images.
 */
export class CalibrationSession {
  constructor() {
    this.samples = { neutral: [], wheel: [], shoulder: [] };
    this.stepIndex = 0;
    this.collecting = false;
    this.startedAt = 0;
    this.missedFrames = 0;
  }

  /** Frames collected for the step in progress. */
  sampleCount() {
    const step = this.step;
    return step ? this.samples[step.id].length : 0;
  }

  /**
   * The hold finished but we still haven't seen enough of the student — they
   * are out of frame, too dark, or the camera is covered. The UI surfaces this
   * instead of sitting on a full progress bar forever.
   */
  stalled(now) {
    if (!this.collecting || this.progress(now) < 1) return false;
    if (this.sampleCount() < MIN_SAMPLES_PER_STEP) return true;
    return this.step.id === 'shoulder' && !this.sawTurn();
  }

  /** Did the shoulder step actually capture a head turn? */
  sawTurn() {
    const ys = this.samples.shoulder.map((s) => s.yaw);
    if (ys.length < MIN_SAMPLES_PER_STEP) return false;
    const base = this.samples.neutral.length
      ? median(this.samples.neutral.map((s) => s.yaw)) : 0;
    return Math.max(...ys.map((y) => Math.abs(wrapDeg(y - base)))) >= MIN_DEMONSTRATED_YAW;
  }

  get step() { return STEPS[this.stepIndex] || null; }
  get done() { return this.stepIndex >= STEPS.length; }

  begin(now) { this.collecting = true; this.startedAt = now; }

  /** Progress through the current step, 0..1. */
  progress(now) {
    if (!this.collecting || !this.step) return 0;
    return clamp((now - this.startedAt) / this.step.holdMs, 0, 1);
  }

  /** Feed a raw detector result. Returns true when the current step completed. */
  observe({ poseRes, faceRes, t }) {
    if (!this.collecting || !this.step) return false;
    const lm = poseRes && poseRes.landmarks && poseRes.landmarks[0];
    if (!lm) { this.missedFrames++; return false; }

    const mat = faceRes && faceRes.facialTransformationMatrixes &&
                faceRes.facialTransformationMatrixes[0];
    const hp = mat && mat.data ? headPoseFromMatrix(mat.data) : null;
    const yaw = hp ? hp.yaw : (yawFromPose(lm) ?? 0);
    const pitch = hp ? hp.pitch : 0;
    const ls = lm[LM.LEFT_SHOULDER], rs = lm[LM.RIGHT_SHOULDER];
    const shoulderWidth = ls && rs ? Math.abs(rs.x - ls.x) : 0;

    const id = this.step.id;
    if (id === 'neutral') {
      this.samples.neutral.push({ yaw, pitch, shoulderWidth });
    } else if (id === 'wheel') {
      if (!isWheelPose(lm, LM)) { this.missedFrames++; return false; }
      const lw = lm[LM.LEFT_WRIST], rw = lm[LM.RIGHT_WRIST];
      this.samples.wheel.push({ lx: lw.x, ly: lw.y, rx: rw.x, ry: rw.y, shoulderWidth });
    } else if (id === 'shoulder') {
      this.samples.shoulder.push({ yaw });
    }

    // The shoulder step is asking for a movement, so "enough frames" is not
    // enough: it has to actually contain a turn.
    if (id === 'shoulder' && this.progress(t) >= 1 && !this.sawTurn()) {
      return false;
    }

    // Advance on time AND evidence, never on time alone.
    if (this.progress(t) >= 1 && this.sampleCount() >= MIN_SAMPLES_PER_STEP) {
      this.stepIndex++;
      this.collecting = false;
      return true;
    }
    return false;
  }

  finish() { return computeCalibration(this.samples); }
}

// ---------- persistence (per browser, never leaves the device) ----------

export function saveCalibration(cal) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(cal));
    return true;
  } catch (_) {
    // Private mode, storage disabled, quota. The drill still runs; the student
    // just recalibrates next time.
    return false;
  }
}

export function loadCalibration() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const cal = JSON.parse(raw);
    if (!cal || cal.version !== CAL_VERSION) return null;
    return cal;
  } catch (_) {
    return null;
  }
}

export function clearCalibration() {
  try { localStorage.removeItem(STORE_KEY); } catch (_) {}
}
