// Goodlane practice sim — perception.
//
// Wraps MediaPipe Tasks Vision and emits the normalized `Perception` frame that
// gestures.js and rubric.js consume. Nothing below this line knows about
// landmarks, and nothing above it knows about MediaPipe.
//
// EVERYTHING HERE RUNS IN THE BROWSER. No frame, image, or landmark is sent
// anywhere, stored, or written to disk. See docs/superpowers/specs §7.

const TASKS_VERSION = '0.10.14';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}`;
const MODELS = {
  pose: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  face: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
};

// MediaPipe pose landmark indices we actually use.
export const LM = {
  NOSE: 0, LEFT_EAR: 7, RIGHT_EAR: 8,
  LEFT_SHOULDER: 11, RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13, RIGHT_ELBOW: 14,
  LEFT_WRIST: 15, RIGHT_WRIST: 16,
  LEFT_HIP: 23, RIGHT_HIP: 24,
};

export const MODE = { FULL: 'full', POSE_ONLY: 'pose_only', KEYBOARD: 'keyboard' };

const DEG = 180 / Math.PI;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Wrap an angle in degrees to (-180, 180]. */
export function wrapDeg(a) {
  let r = ((a + 180) % 360 + 360) % 360 - 180;   // [-180, 180)
  if (r === -180) r = 180;
  return r;
}

/** Raw angle of the line from the left wrist to the right wrist, in image space. */
export function wristLineDeg(lw, rw) {
  return Math.atan2(rw.y - lw.y, rw.x - lw.x) * DEG;
}

/**
 * Steering angle, in degrees, relative to the calibrated rest grip.
 * Negative = turning left, positive = right — whichever way the feed is.
 *
 * Two traps this avoids:
 *  - An UNMIRRORED webcam shows the student's left wrist on the image's right,
 *    so the resting wrist line sits at ±180°, exactly where atan2 wraps. A raw
 *    subtraction turns 1° of jitter into a 360° jump to full lock. The delta is
 *    therefore wrapped to (-180°, 180°] around the calibrated rest angle.
 *  - Mirroring flips the sense of rotation. Calibration records which way the
 *    wrists sat (`wheelSign`), and the delta is multiplied by it.
 */
export function wheelAngleFromWrists(lw, rw, cal) {
  const rest = cal.neutralWheelAngle || 0;
  const sign = cal.wheelSign || 1;
  return wrapDeg(wristLineDeg(lw, rw) - rest) * sign;
}

/**
 * Head rotation from MediaPipe's facial transformation matrix.
 * The matrix arrives as 16 floats, column-major: r(row, col) = d[col * 4 + row].
 */
export function headPoseFromMatrix(data) {
  if (!data || data.length < 12) return null;
  const r = (row, col) => data[col * 4 + row];
  const yaw = Math.atan2(r(0, 2), r(2, 2)) * DEG;
  const pitch = Math.asin(clamp(-r(1, 2), -1, 1)) * DEG;
  const roll = Math.atan2(r(1, 0), r(1, 1)) * DEG;
  return { yaw, pitch, roll };
}

/**
 * Coarse yaw from ear/nose asymmetry, for when the face model is unavailable.
 * Much less precise than the matrix — good enough to tell "turned" from
 * "straight ahead", which is why anything derived from it is flagged
 * low-confidence and the blind-spot/mirror split is treated as unreliable.
 */
export function yawFromPose(lm) {
  const nose = lm[LM.NOSE], le = lm[LM.LEFT_EAR], re = lm[LM.RIGHT_EAR];
  if (!nose || !le || !re) return null;
  const dl = Math.abs(nose.x - le.x);
  const dr = Math.abs(nose.x - re.x);
  const sum = dl + dr;
  if (sum < 1e-4) return null;
  return ((dl - dr) / sum) * 90;
}

/** Where a wrist sits relative to the calibrated wheel box. */
export function handZone(wrist, cal) {
  if (!wrist || (wrist.visibility !== undefined && wrist.visibility < 0.5)) return 'unknown';
  const dy = wrist.y - cal.wheelY;
  const dx = wrist.x - cal.wheelX;
  if (Math.abs(dy) <= cal.zoneH && Math.abs(dx) <= cal.zoneW) return 'wheel';
  // Image y grows downward: a hand pushed *down* has a larger y.
  if (dy > cal.stalkH) return 'below';
  if (dy < -cal.stalkH) return 'above';
  return 'away';
}

export class Detector {
  constructor() {
    this.pose = null;
    this.face = null;
    this.video = null;
    this.stream = null;
    this.running = false;
    this.mode = MODE.KEYBOARD;
    this.cal = null;
    this.onFrame = null;
    this.onRaw = null;
    this.onError = null;
    this.targetFps = 20;
    this._lastDetect = 0;
    this._smoothWheel = 0;
    this._slowFrames = 0;
    this._raf = null;
    this._t0 = 0;
  }

  /**
   * Load models and open the camera. Resolves to the capability mode actually
   * achieved — callers must handle POSE_ONLY and KEYBOARD, not assume FULL.
   */
  async start({ video, onFrame, onRaw, onError, calibration = null, targetFps = 20 }) {
    this.video = video;
    this.onFrame = onFrame;
    this.onRaw = onRaw;
    this.onError = onError;
    this.cal = calibration;
    this.targetFps = targetFps;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.mode = MODE.KEYBOARD;
      return this.mode;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
    } catch (err) {
      // Denied, no camera, or already in use. All of these mean keyboard mode,
      // which is a supported way to take the drill — not an error state.
      this.mode = MODE.KEYBOARD;
      if (this.onError) this.onError('camera', err);
      return this.mode;
    }

    video.srcObject = this.stream;
    video.muted = true;
    video.playsInline = true;
    await video.play().catch(() => {});

    try {
      const vision = await import(/* @vite-ignore */ `${CDN}`);
      const fileset = await vision.FilesetResolver.forVisionTasks(`${CDN}/wasm`);

      this.pose = await vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODELS.pose, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
      this.mode = MODE.POSE_ONLY;

      try {
        this.face = await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODELS.face, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFacialTransformationMatrixes: true,
          outputFaceBlendshapes: false,
        });
        this.mode = MODE.FULL;
      } catch (err) {
        // Body tracking without head angles still grades steering, hands, and
        // signals. Degrading beats refusing to run.
        if (this.onError) this.onError('face_model', err);
      }
    } catch (err) {
      this.stopCamera();
      this.mode = MODE.KEYBOARD;
      if (this.onError) this.onError('models', err);
      return this.mode;
    }

    this.running = true;
    this._t0 = performance.now();
    this._loop();
    return this.mode;
  }

  setCalibration(cal) { this.cal = cal; }

  _loop = () => {
    if (!this.running) return;
    this._raf = requestAnimationFrame(this._loop);

    const now = performance.now();
    const interval = 1000 / this.targetFps;
    if (now - this._lastDetect < interval) return;
    this._lastDetect = now;

    if (!this.video || this.video.readyState < 2) return;

    const started = performance.now();
    let poseRes = null, faceRes = null;
    try {
      if (this.pose) poseRes = this.pose.detectForVideo(this.video, now);
      if (this.face) faceRes = this.face.detectForVideo(this.video, now);
    } catch (err) {
      if (this.onError) this.onError('detect', err);
      return;
    }
    const cost = performance.now() - started;

    // If inference can't keep up, drop the rate rather than stuttering the
    // scene. A jerky 3D world makes people motion-sick; slower grading does not.
    if (cost > interval * 0.9) {
      if (++this._slowFrames > 15 && this.targetFps > 12) {
        this.targetFps = 12;
        this._slowFrames = 0;
      }
    } else if (this._slowFrames > 0) {
      this._slowFrames--;
    }

    const frame = this._toPerception(poseRes, faceRes, now);
    if (this.onRaw) this.onRaw({ poseRes, faceRes, t: now });
    if (frame && this.onFrame) this.onFrame(frame);
  };

  _toPerception(poseRes, faceRes, now) {
    const lm = poseRes && poseRes.landmarks && poseRes.landmarks[0];
    const mat = faceRes && faceRes.facialTransformationMatrixes &&
                faceRes.facialTransformationMatrixes[0];
    const cal = this.cal;

    const poseOk = !!lm;
    let faceOk = false;
    let yaw = 0, pitch = 0, roll = 0;

    if (mat && mat.data) {
      const hp = headPoseFromMatrix(mat.data);
      if (hp) {
        faceOk = true;
        yaw = hp.yaw; pitch = hp.pitch; roll = hp.roll;
      }
    }
    if (!faceOk && poseOk) {
      const approx = yawFromPose(lm);
      if (approx !== null) yaw = approx;
    }

    // Everything downstream works in degrees from the student's own neutral
    // pose, which absorbs camera angle, seat height, and posture — and makes
    // the exact Euler convention above non-critical.
    if (cal) {
      yaw = wrapDeg(yaw - cal.neutralYaw) * (cal.yawSign || 1);
      pitch = wrapDeg(pitch - cal.neutralPitch) * (cal.pitchSign || 1);
    }

    let handsOnWheel = false;
    let leftHandZone = 'unknown', rightHandZone = 'unknown';
    let wheelAngle = this._smoothWheel;

    if (poseOk && cal) {
      const lw = lm[LM.LEFT_WRIST], rw = lm[LM.RIGHT_WRIST];
      leftHandZone = handZone(lw, cal);
      rightHandZone = handZone(rw, cal);
      handsOnWheel = leftHandZone === 'wheel' && rightHandZone === 'wheel';

      if (lw && rw && handsOnWheel) {
        const raw = wheelAngleFromWrists(lw, rw, cal);
        // EMA. Landmark jitter reads as a twitchy wheel without it.
        this._smoothWheel = this._smoothWheel * 0.65 + raw * 0.35;
        wheelAngle = this._smoothWheel;
      } else {
        // Hands off the wheel: ease toward centre instead of snapping, which
        // would feel broken and yank the car.
        this._smoothWheel *= 0.9;
        wheelAngle = this._smoothWheel;
      }
    }

    const quality = faceOk && poseOk ? 1 : poseOk ? 0.6 : 0.2;

    return {
      t: now - this._t0,
      faceOk, poseOk,
      yawDeg: yaw, pitchDeg: pitch, rollDeg: roll,
      handsOnWheel, wheelAngleDeg: wheelAngle,
      leftHandZone, rightHandZone,
      quality,
    };
  }

  /** Steering input in -1..1 from the current hand tilt. */
  static steerInput(wheelAngleDeg, { deadzone = 5, lock = 40 } = {}) {
    const a = wheelAngleDeg;
    if (Math.abs(a) <= deadzone) return 0;
    const sign = a < 0 ? -1 : 1;
    return sign * clamp((Math.abs(a) - deadzone) / (lock - deadzone), 0, 1);
  }

  stopCamera() {
    if (this.stream) {
      // Explicit track stop is what actually turns the camera light off.
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    if (this.video) this.video.srcObject = null;
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
    this.stopCamera();
    try { if (this.pose) this.pose.close(); } catch (_) {}
    try { if (this.face) this.face.close(); } catch (_) {}
    this.pose = null;
    this.face = null;
    this.mode = MODE.KEYBOARD;
  }
}
