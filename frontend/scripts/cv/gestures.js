// Goodlane practice sim — gesture recognition.
//
// Pure functions over plain objects. No DOM, no MediaPipe, no wall clock:
// every frame carries its own timestamp, so a whole drill can be replayed
// from a fixture in a test. This file must stay importable by `node --test`.
//
// Input is the normalized `Perception` frame produced by detector.js:
//
//   { t,                  ms timestamp (monotonic, frame-supplied)
//     faceOk, poseOk,     model confidence gates
//     yawDeg, pitchDeg,   head rotation, RELATIVE TO CALIBRATED NEUTRAL.
//                         yaw: negative = turning left, positive = right.
//                         pitch: positive = looking up.
//     handsOnWheel,       both wrists inside the calibrated wheel zone
//     wheelAngleDeg,      steering, relative to neutral wrist line
//     leftHandZone,       'wheel' | 'below' | 'above' | 'away' | 'unknown'
//     rightHandZone,
//     quality }           0..1, drives low-confidence flagging
//
// Output is a list of discrete events, each `{ type, t, ... }`, appended in
// the order they resolved.

export const DEFAULTS = {
  // Head-excursion thresholds, in degrees from the student's neutral pose.
  mirrorEnterDeg: 12,      // a glance has to leave this cone to count at all
  mirrorExitDeg: 5,        // ...and come back inside this one to end
  blindSpotDeg: 45,        // overridden per-student by calibration (§3)
  rearviewPitchDeg: 8,     // chin up toward the rearview mirror
  rearviewExitPitchDeg: 4,

  // Dwell — a head that sweeps past a zone without stopping saw nothing.
  mirrorDwellMs: 120,
  blindSpotDwellMs: 200,
  // A shoulder check sweeps through the mirror band on the way out. Only a
  // genuine pause there — this long, before the head carries on to the
  // shoulder — is credited as a mirror check in its own right.
  mirrorPauseMs: 350,

  // Looking away from the road for this long is its own event.
  eyesOffMs: 2000,

  // Hand must come back to the wheel this fast after working the stalk.
  signalReturnMs: 1500,
  // Debounce on the hands-on-wheel transition, so a single dropped frame
  // doesn't read as taking both hands off the wheel.
  handsDebounceMs: 150,
  // A signal left on this long with no maneuver gets a coach nudge.
  staleSignalMs: 15000,
};

export const EV = {
  MIRROR: 'mirror_check',
  REARVIEW: 'rearview_check',
  BLIND_SPOT: 'blind_spot_check',
  EYES_OFF: 'eyes_off_road',
  SIGNAL_ON: 'signal_on',
  SIGNAL_OFF: 'signal_off',
  HANDS_OFF: 'hands_off',
  HANDS_ON: 'hands_on',
  STALE_SIGNAL: 'stale_signal',
};

/** When a head-check event began. Grading uses this, not when the head returned. */
export const startOf = (e) => (e.startT ?? e.t);

/**
 * Tracks one drill's worth of frames and emits discrete events.
 *
 * The head model is an *excursion*, not a per-frame zone test: a turn is
 * followed from the moment it leaves the neutral cone until it returns, and
 * classified once, at the end, by the peak angle reached. That is what stops
 * one deliberate shoulder check from being reported as a mirror glance
 * followed by a blind-spot check — it passes through the mirror band on the
 * way out and again on the way back.
 */
export class GestureTracker {
  constructor(config = {}) {
    this.cfg = { ...DEFAULTS, ...config };
    this.reset();
  }

  reset() {
    this.events = [];
    this.excursion = null;      // active head excursion, if any
    this.awaySince = null;      // start of a continuous eyes-off-road stretch
    this.awayMs = 0;            // looked-away time in that stretch (tracking gaps excluded)
    this.awayLastT = null;      // last frame that added to awayMs; null after a gap
    this.awayReported = false;
    this.faceLostSince = null;  // face tracking unavailable since (unknown, not "away")
    this.signal = null;         // 'left' | 'right' | null
    this.signalSinceT = null;
    this.staleReported = false;
    this.handsOn = true;
    this.handsPendingSince = null;
    this.handsPendingValue = null;
    this.handOffWheelSince = null;   // left hand working the stalk
    this.lastT = null;
    this.frameCount = 0;
    this.handsOnFrames = 0;
  }

  /** Feed one Perception frame. Returns the events resolved by THIS frame. */
  update(frame) {
    const before = this.events.length;
    this.lastT = frame.t;
    this.frameCount++;
    if (frame.handsOnWheel) this.handsOnFrames++;

    this._updateHead(frame);
    this._updateEyes(frame);
    this._updateHands(frame);
    this._updateSignal(frame);

    return this.events.slice(before);
  }

  /** Close any excursion still open when the drill ends. */
  finish(t = this.lastT) {
    if (this.excursion) this._closeExcursion(t);
    if (this.awaySince !== null && !this.awayReported) {
      this._maybeReportAway();
    }
    return this.events;
  }

  // ---------- head ----------

  _updateHead(frame) {
    const c = this.cfg;
    if (!frame.faceOk && !frame.poseOk) {
      // Nothing to read. Close whatever was open rather than letting it run.
      if (this.excursion) this._closeExcursion(frame.t);
      return;
    }
    const yaw = frame.yawDeg || 0;
    const pitch = frame.pitchDeg || 0;
    const absYaw = Math.abs(yaw);

    const outside = absYaw >= c.mirrorEnterDeg || pitch >= c.rearviewPitchDeg;
    // Exit thresholds sit below the entry ones. Without that gap a head
    // resting exactly on the boundary emits an event on every other frame.
    const inside = absYaw < c.mirrorExitDeg && pitch < c.rearviewExitPitchDeg;

    if (!this.excursion && outside) {
      this.excursion = {
        startT: frame.t, peakYaw: yaw, peakPitch: pitch,
        peakAbsYaw: absYaw, minQuality: frame.quality ?? 1,
        sawFace: !!frame.faceOk,
        lastT: frame.t,
        // Time spent paused in the mirror band BEFORE the head first reached
        // the blind-spot threshold, and when it first got there.
        mirrorBandMs: 0, mirrorSide: null, blindStartT: null,
      };
      this._trackBands(this.excursion, yaw, absYaw, frame.t, 0);
      return;
    }
    if (this.excursion) {
      const ex = this.excursion;
      this._trackBands(ex, yaw, absYaw, frame.t, frame.t - ex.lastT);
      ex.lastT = frame.t;
      if (absYaw > ex.peakAbsYaw) { ex.peakAbsYaw = absYaw; ex.peakYaw = yaw; }
      if (pitch > ex.peakPitch) ex.peakPitch = pitch;
      ex.minQuality = Math.min(ex.minQuality, frame.quality ?? 1);
      ex.sawFace = ex.sawFace || !!frame.faceOk;
      if (inside) this._closeExcursion(frame.t);
    }
  }

  _trackBands(ex, yaw, absYaw, t, dt) {
    const c = this.cfg;
    if (ex.blindStartT !== null) return;
    if (absYaw >= c.blindSpotDeg) { ex.blindStartT = t; return; }
    if (absYaw >= c.mirrorEnterDeg) {
      const side = yaw < 0 ? 'left' : 'right';
      if (ex.mirrorSide !== side) { ex.mirrorSide = side; ex.mirrorBandMs = 0; }
      else ex.mirrorBandMs += dt;
    }
  }

  _closeExcursion(t) {
    const ex = this.excursion;
    this.excursion = null;
    if (!ex) return;
    const c = this.cfg;
    const dur = t - ex.startT;
    const side = ex.peakYaw < 0 ? 'left' : 'right';
    // Confidence drops when the head-pose matrix was unavailable and yaw came
    // from the coarser pose-landmark fallback.
    const confidence = ex.sawFace ? (ex.minQuality ?? 1) : 0.5;

    if (ex.peakAbsYaw >= c.blindSpotDeg) {
      // A mirror-then-shoulder sweep: the head paused at the mirror, then kept
      // going. Both checks happened, in that order, so both are reported —
      // each stamped with when it STARTED.
      const pausedAtMirror = ex.mirrorSide === side && ex.mirrorBandMs >= c.mirrorPauseMs;
      if (pausedAtMirror) {
        this._emit({
          type: EV.MIRROR, t: ex.blindStartT, side, startT: ex.startT,
          durationMs: ex.blindStartT - ex.startT, peakYawDeg: null, confidence,
          sweep: true,
        });
      }
      if (dur >= c.blindSpotDwellMs) {
        this._emit({
          type: EV.BLIND_SPOT, t, side,
          startT: pausedAtMirror ? ex.blindStartT : ex.startT, durationMs: dur,
          peakYawDeg: ex.peakYaw, confidence,
        });
      }
      return;
    }
    if (ex.peakAbsYaw >= c.mirrorEnterDeg) {
      if (dur >= c.mirrorDwellMs) {
        this._emit({
          type: EV.MIRROR, t, side, startT: ex.startT, durationMs: dur,
          peakYawDeg: ex.peakYaw, confidence,
        });
      }
      return;
    }
    if (ex.peakPitch >= c.rearviewPitchDeg && dur >= c.mirrorDwellMs) {
      this._emit({
        type: EV.REARVIEW, t, startT: ex.startT, durationMs: dur,
        peakPitchDeg: ex.peakPitch, confidence,
      });
    }
  }

  // ---------- eyes on road ----------

  _updateEyes(frame) {
    const c = this.cfg;
    if (!frame.faceOk) {
      // No face, no gaze reading. That is "unknown", not "looking away": a
      // student whose face model drops out in bad light must not be marked
      // inattentive for it. The stretch pauses — time here is not counted —
      // and resumes if the face comes back still turned away.
      if (this.faceLostSince === null) this.faceLostSince = frame.t;
      this.awayLastT = null;
      return;
    }
    this.faceLostSince = null;
    const looking = Math.abs(frame.yawDeg || 0) <= c.mirrorEnterDeg;
    if (looking) {
      if (this.awaySince !== null) this._maybeReportAway();
      this.awaySince = null;
      this.awayMs = 0;
      this.awayLastT = null;
      this.awayReported = false;
      return;
    }
    if (this.awaySince === null) {
      this.awaySince = frame.t; this.awayMs = 0; this.awayReported = false;
    } else if (this.awayLastT !== null) {
      this.awayMs += frame.t - this.awayLastT;
    }
    this.awayLastT = frame.t;
    if (!this.awayReported && this.awayMs >= c.eyesOffMs) {
      // Report as soon as the threshold trips, so the HUD can nudge in the
      // moment rather than after the student looks back.
      this._emit({ type: EV.EYES_OFF, t: frame.t, startT: this.awaySince, durationMs: this.awayMs });
      this.awayReported = true;
    }
  }

  _maybeReportAway() {
    const dur = this.awayMs;
    if (!this.awayReported && dur >= this.cfg.eyesOffMs) {
      this._emit({ type: EV.EYES_OFF, t: this.awayLastT ?? this.lastT, startT: this.awaySince, durationMs: dur });
      this.awayReported = true;
    }
  }

  /** How long the face has been untracked at time t (0 when it is tracked). */
  faceLostMs(t = this.lastT) {
    return this.faceLostSince === null ? 0 : Math.max(0, t - this.faceLostSince);
  }

  // ---------- hands on wheel ----------

  _updateHands(frame) {
    const c = this.cfg;
    const v = !!frame.handsOnWheel;
    if (v === this.handsOn) { this.handsPendingSince = null; return; }
    if (this.handsPendingValue !== v) {
      this.handsPendingValue = v;
      this.handsPendingSince = frame.t;
      return;
    }
    if (frame.t - this.handsPendingSince >= c.handsDebounceMs) {
      this.handsOn = v;
      this.handsPendingSince = null;
      this._emit({ type: v ? EV.HANDS_ON : EV.HANDS_OFF, t: frame.t });
    }
  }

  // ---------- turn signal ----------
  //
  // Real US stalks push DOWN for left and UP for right, so that is the motion
  // we grade. The left hand leaves the wheel zone downward or upward, and the
  // gesture fires on the way out — not on the way back — so the signal lights
  // at the moment the student commits to it.
  //
  // Cancelling works like a real stalk too: with a signal on, moving the stalk
  // the other way returns it to neutral — it switches the signal OFF and does
  // NOT arm the opposite side. (Repeating the same motion also switches it
  // off.) To signal the other way, make the gesture again from neutral.

  _updateSignal(frame) {
    const c = this.cfg;
    const zone = frame.leftHandZone;

    if (zone === 'below' || zone === 'above') {
      if (this.handOffWheelSince === null) {
        this.handOffWheelSince = frame.t;
        const side = zone === 'below' ? 'left' : 'right';
        this._stalk(side, frame.t);
      }
    } else if (zone === 'wheel') {
      this.handOffWheelSince = null;
    }

    if (this.signal && !this.staleReported &&
        frame.t - this.signalSinceT >= c.staleSignalMs) {
      this._emit({ type: EV.STALE_SIGNAL, t: frame.t, side: this.signal });
      this.staleReported = true;
    }
  }

  /** One stalk movement toward `side`. Any movement with a signal on cancels it. */
  _stalk(side, t) {
    if (this.signal) {
      const was = this.signal;
      this.signal = null;
      this.signalSinceT = null;
      this.staleReported = false;
      this._emit({ type: EV.SIGNAL_OFF, t, side: was });
      return;
    }
    this.signal = side;
    this.signalSinceT = t;
    this.staleReported = false;
    this._emit({ type: EV.SIGNAL_ON, t, side });
  }

  /** Signal state can also be driven from the keyboard (Q/E) in fallback mode. */
  setSignalFromKey(side, t) { this._stalk(side, t); }

  /** Fraction of frames with both hands on the wheel, across the whole drill. */
  handsOnWheelRatio() {
    return this.frameCount ? this.handsOnFrames / this.frameCount : 0;
  }

  _emit(ev) { this.events.push(ev); }
}

/** Replay a whole frame array. Convenience for tests and for fixture drills. */
export function runFrames(frames, config = {}) {
  const tracker = new GestureTracker(config);
  for (const f of frames) tracker.update(f);
  tracker.finish();
  return { events: tracker.events, tracker };
}
