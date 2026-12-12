// Goodlane practice sim — rubric grading.
//
// Pure functions. Takes the event stream from gestures.js plus the maneuvers
// the scene reported, and returns a graded rubric in the same shape the drive
// simulator already uses (`{ id, label_en, label_es, points, status }`), so the
// report card and drive.html's end card stay conceptually identical.
//
// Three statuses, and the distinction matters:
//   'pass' — the student demonstrably did it
//   'fail' — the student demonstrably did not
//   'na'   — we could not see. Scored as neither. Never inflated to a pass.
//            When there was simply no evidence at all (no frames, nothing
//            attempted) the row also carries `notAttempted: true`.
//
// A run with zero graded maneuvers is `incomplete` — it has no score and is
// never presented as a pass, however clean its session-level rows look.
//
// DESIGN.md §8: a pass is only ever written when the action actually happened.

import { EV, startOf } from './gestures.js';

export const CV_MODE = {
  FULL: 'full',            // pose + head-pose matrix
  POSE_ONLY: 'pose_only',  // body only; head checks unreadable
  KEYBOARD: 'keyboard',    // no camera at all
};

export const WINDOWS = {
  signalLeadMs: 1500,        // signal must precede the move by this much
  signalSearchMs: 20000,     // fallback search window, ONLY when a maneuver has no cue time
  mirrorLookbackMs: 6000,
  blindSpotLookbackMs: 3000,
  cancelWithinMs: 3000,
  handsDutyMin: 0.85,
  // Working the stalk takes the left hand off the wheel by design. Up to this
  // long per gesture is left out of the hands-on-wheel denominator; a hand
  // parked on the stalk beyond it counts as off the wheel.
  signalGestureGraceMs: 1500,
  scanCadenceMs: 8000,
};

export const CHECKS = {
  signal_before: {
    points: 20,
    label_en: 'Signalled before moving',
    label_es: 'Señalizó antes de moverse',
  },
  mirror_check: {
    points: 15,
    label_en: 'Checked the mirror',
    label_es: 'Revisó el espejo',
  },
  blind_spot_check: {
    points: 25,
    label_en: 'Checked the blind spot',
    label_es: 'Revisó el punto ciego',
  },
  order_correct: {
    points: 20,
    label_en: 'Signal → mirror → blind spot → move',
    label_es: 'Señal → espejo → punto ciego → mover',
  },
  hands_on_wheel: {
    points: 10,
    label_en: 'Hands on the wheel',
    label_es: 'Manos en el volante',
  },
  eyes_on_road: {
    points: 10,
    label_en: 'Eyes on the road',
    label_es: 'Vista en la carretera',
  },
  signal_cancel: {
    points: 10,
    label_en: 'Cancelled the signal after',
    label_es: 'Canceló la señal después',
  },
  scan_cadence: {
    points: 15,
    label_en: 'Kept scanning while cruising',
    label_es: 'Siguió escaneando al conducir',
  },
  no_collision: {
    points: 20,
    label_en: 'No collisions',
    label_es: 'Sin colisiones',
  },
  within_limit: {
    points: 15,
    label_en: 'Stayed under the speed limit',
    label_es: 'Se mantuvo bajo el límite',
  },
};

// Which checks each capability level can actually see. Anything a mode cannot
// observe is 'na' — not a free pass, and not a penalty either.
const OBSERVABLE = {
  [CV_MODE.FULL]: new Set(Object.keys(CHECKS)),
  [CV_MODE.POSE_ONLY]: new Set([
    'signal_before', 'hands_on_wheel', 'signal_cancel', 'no_collision', 'within_limit',
  ]),
  [CV_MODE.KEYBOARD]: new Set([
    'signal_before', 'signal_cancel', 'no_collision', 'within_limit',
  ]),
};

function mk(id, status, detail_en, detail_es, extra = {}) {
  const def = CHECKS[id];
  return {
    id,
    label_en: def.label_en,
    label_es: def.label_es,
    points: def.points,
    status,
    detail_en: detail_en || '',
    detail_es: detail_es || '',
    ...extra,
  };
}

const secs = (ms) => (Math.abs(ms) / 1000).toFixed(1);

const notAttempted = (id) => mk(id, 'na', 'Not attempted — nothing to grade', 'No intentado — nada que evaluar',
  { notAttempted: true });

/**
 * The qualifying signal for a maneuver: switched on for `side` AFTER the cue,
 * and still on when the move started. Returns
 *   { on }               — the qualifying SIGNAL_ON event
 *   { cancelledEarly }   — one was switched on after the cue, then off before the move
 *   {}                   — nothing after the cue at all
 */
export function findSignal(events, side, fromT, toT) {
  let current = null;
  let lastOn = null;
  for (const e of events) {
    if (e.t > toT) break;
    if (e.side !== side) continue;
    if (e.type === EV.SIGNAL_ON && e.t >= fromT) { current = e; lastOn = e; }
    else if (e.type === EV.SIGNAL_OFF && current && e.t >= current.t) current = null;
  }
  if (current) return { on: current };
  if (lastOn) return { cancelledEarly: lastOn };
  return {};
}

/**
 * Grade one maneuver.
 *
 * @param maneuver {{id, type, side, cueT, moveStartT, moveEndT}}
 * @param events   full event list from GestureTracker
 * @param frames   full Perception frame list (for the hands duty cycle)
 * @param opts     {cvMode, reducedMobility, windows}
 */
export function gradeManeuver(maneuver, events, frames, opts = {}) {
  const cvMode = opts.cvMode || CV_MODE.FULL;
  const W = { ...WINDOWS, ...(opts.windows || {}) };
  const reduced = !!opts.reducedMobility;
  const seen = OBSERVABLE[cvMode] || OBSERVABLE[CV_MODE.FULL];
  const { side, moveStartT, moveEndT } = maneuver;
  const cueT = maneuver.cueT ?? moveStartT - W.signalSearchMs;

  // Head checks are timed from when the turn STARTED, not when the head came
  // back — a shoulder check begun before the move counts as before the move.
  const inWindow = (t, back) => t <= moveStartT && t >= moveStartT - back;
  const checks = [];

  // Did the camera see anything at all during this maneuver? Without frames
  // a check is "not attempted", never a pass and never a fail.
  const winFrames = frames.filter((f) => f.t >= cueT && f.t <= moveEndT);
  const sawBody = winFrames.some((f) => f.faceOk || f.poseOk);
  const sawFace = winFrames.some((f) => f.faceOk);
  const camMode = cvMode !== CV_MODE.KEYBOARD;

  // --- signal_before ---
  // Only a signal switched on AFTER the cue, and still on when the move began,
  // counts. A leftover signal from earlier, or one switched off before moving,
  // tells the other drivers nothing about this lane change.
  const sig = findSignal(events, side, cueT, moveStartT);
  let signalT = null;
  if (!seen.has('signal_before')) {
    checks.push(mk('signal_before', 'na', 'Camera off', 'Cámara apagada'));
  } else if (sig.cancelledEarly) {
    checks.push(mk('signal_before', 'fail', 'Signal switched off before you moved — keep it on until the move is done',
      'Apagó la señal antes de moverse — déjala encendida hasta terminar', { atT: sig.cancelledEarly.t }));
  } else if (!sig.on) {
    checks.push(mk('signal_before', 'fail', 'Never signalled', 'Nunca señalizó'));
  } else {
    signalT = sig.on.t;
    const lead = moveStartT - signalT;
    if (lead >= W.signalLeadMs) {
      checks.push(mk('signal_before', 'pass', `${secs(lead)}s before`, `${secs(lead)}s antes`, { atT: signalT }));
    } else {
      checks.push(mk('signal_before', 'fail', `Only ${secs(lead)}s before — signal earlier`,
        `Solo ${secs(lead)}s antes — señaliza antes`, { atT: signalT }));
    }
  }

  // --- mirror_check ---
  const mirror = events
    .filter((e) => e.type === EV.MIRROR && e.side === side && inWindow(startOf(e), W.mirrorLookbackMs))
    .pop();
  const mirrorT = mirror ? startOf(mirror) : null;
  if (!seen.has('mirror_check')) {
    checks.push(mk('mirror_check', 'na', 'Head tracking unavailable', 'Seguimiento facial no disponible'));
  } else if (camMode && !sawBody && !mirror) {
    checks.push(notAttempted('mirror_check'));
  } else if (mirror) {
    checks.push(mk('mirror_check', 'pass', `${secs(moveStartT - mirrorT)}s before`,
      `${secs(moveStartT - mirrorT)}s antes`, { atT: mirrorT }));
  } else {
    checks.push(mk('mirror_check', 'fail', 'No mirror glance before the move',
      'Sin mirada al espejo antes de moverse'));
  }

  // --- blind_spot_check ---
  // Reduced-mobility mode swaps the shoulder check for a second mirror check
  // and says so on the card, rather than failing a student whose neck cannot
  // make the rotation.
  let blindT = null;
  if (!seen.has('blind_spot_check')) {
    checks.push(mk('blind_spot_check', 'na', 'Head tracking unavailable', 'Seguimiento facial no disponible'));
  } else if (camMode && !sawBody &&
             !events.some((e) => e.type === EV.BLIND_SPOT && e.side === side &&
                                 inWindow(startOf(e), W.blindSpotLookbackMs))) {
    checks.push(notAttempted('blind_spot_check'));
  } else if (reduced) {
    const sub = events
      .filter((e) => (e.type === EV.MIRROR || e.type === EV.BLIND_SPOT) &&
                     e.side === side && inWindow(startOf(e), W.blindSpotLookbackMs))
      .pop();
    blindT = sub ? startOf(sub) : null;
    const c = mk('blind_spot_check', sub ? 'pass' : 'fail',
      sub ? 'Mirror check accepted (reduced-mobility mode)' : 'No check before the move',
      sub ? 'Espejo aceptado (modo de movilidad reducida)' : 'Sin revisión antes de moverse',
      { atT: blindT, substituted: true });
    c.label_en = 'Checked the mirror for the blind spot';
    c.label_es = 'Revisó el espejo por el punto ciego';
    checks.push(c);
  } else {
    const blind = events
      .filter((e) => e.type === EV.BLIND_SPOT && e.side === side && inWindow(startOf(e), W.blindSpotLookbackMs))
      .pop();
    blindT = blind ? startOf(blind) : null;
    if (blind) {
      checks.push(mk('blind_spot_check', 'pass', `${secs(moveStartT - blindT)}s before`,
        `${secs(moveStartT - blindT)}s antes`, { atT: blindT, confidence: blind.confidence }));
    } else {
      // Being specific here is the whole teaching moment: a mirror glance is
      // not a shoulder check, and the student needs to be told which one they
      // actually did.
      const glanced = events.some((e) => e.type === EV.MIRROR && e.side === side &&
                                          inWindow(startOf(e), W.blindSpotLookbackMs));
      checks.push(mk('blind_spot_check', 'fail',
        glanced ? 'Mirror only — you never turned your head far enough'
                : 'No shoulder check before the move',
        glanced ? 'Solo el espejo — no giró la cabeza lo suficiente'
                : 'Sin mirar por encima del hombro antes de moverse'));
    }
  }

  // --- order_correct ---
  if (!seen.has('order_correct')) {
    checks.push(mk('order_correct', 'na', 'Head tracking unavailable', 'Seguimiento facial no disponible'));
  } else if (camMode && !sawBody && mirrorT === null && blindT === null) {
    checks.push(notAttempted('order_correct'));
  } else if (signalT === null || mirrorT === null || blindT === null) {
    checks.push(mk('order_correct', 'fail', 'Incomplete sequence', 'Secuencia incompleta'));
  } else if (signalT <= mirrorT && mirrorT <= blindT && blindT <= moveStartT) {
    checks.push(mk('order_correct', 'pass', 'Correct order', 'Orden correcto'));
  } else {
    checks.push(mk('order_correct', 'fail', 'Right actions, wrong order',
      'Acciones correctas, orden incorrecto'));
  }

  // --- hands_on_wheel ---
  if (!seen.has('hands_on_wheel')) {
    checks.push(mk('hands_on_wheel', 'na', 'Camera off', 'Cámara apagada'));
  } else {
    const duty = handsDuty(frames, cueT, moveEndT, W.signalGestureGraceMs);
    if (duty === null) {
      checks.push(mk('hands_on_wheel', 'na', 'No frames captured', 'Sin fotogramas', { notAttempted: true }));
    } else if (duty >= W.handsDutyMin) {
      checks.push(mk('hands_on_wheel', 'pass', `${Math.round(duty * 100)}% of the maneuver`,
        `${Math.round(duty * 100)}% de la maniobra`));
    } else {
      checks.push(mk('hands_on_wheel', 'fail', `Only ${Math.round(duty * 100)}% — keep both hands up`,
        `Solo ${Math.round(duty * 100)}% — mantén ambas manos arriba`));
    }
  }

  // --- eyes_on_road ---
  // Frames where the face was not tracked are unknown, not "looking away" —
  // and a maneuver with no tracked face at all has nothing to grade.
  if (!seen.has('eyes_on_road')) {
    checks.push(mk('eyes_on_road', 'na', 'Head tracking unavailable', 'Seguimiento facial no disponible'));
  } else if (camMode && !sawFace) {
    checks.push(notAttempted('eyes_on_road'));
  } else {
    const lapse = events.find((e) => e.type === EV.EYES_OFF && e.t >= cueT && e.t <= moveEndT);
    checks.push(lapse
      ? mk('eyes_on_road', 'fail', `Looked away for ${secs(lapse.durationMs)}s`,
          `Miró a otro lado ${secs(lapse.durationMs)}s`)
      : mk('eyes_on_road', 'pass', 'No long look-aways', 'Sin distracciones largas'));
  }

  // --- signal_cancel ---
  if (!seen.has('signal_cancel')) {
    checks.push(mk('signal_cancel', 'na', 'Camera off', 'Cámara apagada'));
  } else if (signalT === null) {
    checks.push(mk('signal_cancel', 'na', 'No signal to cancel', 'Sin señal que cancelar'));
  } else {
    // From the moment the car starts moving until 3 s after it settles.
    const off = events.find((e) => e.type === EV.SIGNAL_OFF && e.side === side && e.t > signalT &&
                                    e.t >= moveStartT && e.t <= moveEndT + W.cancelWithinMs);
    checks.push(off
      ? mk('signal_cancel', 'pass', `${secs(off.t - moveEndT)}s after`, `${secs(off.t - moveEndT)}s después`, { atT: off.t })
      : mk('signal_cancel', 'fail', 'Signal left on', 'Dejó la señal encendida'));
  }

  const totals = tally(checks);
  // An abandoned lane change is graded — the looking and signalling still
  // happened or didn't — but it was not a completed, clean maneuver.
  const aborted = !!maneuver.aborted;
  if (aborted) totals.clean = false;
  return {
    id: maneuver.id,
    type: maneuver.type,
    side,
    aborted,
    cueT, moveStartT, moveEndT,
    checks,
    timeline: buildTimeline({ cueT, moveStartT, moveEndT, signalT, mirrorT, blindT }),
    ...totals,
  };
}

/**
 * Fraction of [fromT, toT] with both hands on the wheel, or null with no
 * frames. Frames where the left hand is working the stalk are left out of the
 * denominator for up to `graceMs` per gesture — the signal is REQUIRED, so
 * the reach it takes cannot also be what fails the student.
 */
export function handsDuty(frames, fromT, toT, graceMs = WINDOWS.signalGestureGraceMs) {
  let on = 0, counted = 0, stalkSince = null;
  for (const f of frames) {
    if (f.t > toT) break;
    const stalk = f.leftHandZone === 'below' || f.leftHandZone === 'above';
    if (stalk) { if (stalkSince === null) stalkSince = f.t; }
    else stalkSince = null;
    if (f.t < fromT) continue;
    if (stalk && f.t - stalkSince < graceMs) continue;   // the gesture itself
    counted++;
    if (f.handsOnWheel) on++;
  }
  return counted ? on / counted : (frames.some((f) => f.t >= fromT && f.t <= toT) ? 1 : null);
}

/**
 * Positions for the report-card timeline, as fractions of the window. This is
 * the artifact that actually teaches — seeing the shoulder-check mark land
 * *after* the move explains the failure better than any score does.
 */
export function buildTimeline({ cueT, moveStartT, moveEndT, signalT, mirrorT, blindT }) {
  const start = Math.min(cueT, signalT ?? cueT, mirrorT ?? cueT, blindT ?? cueT);
  const end = Math.max(moveEndT, moveStartT);
  const span = Math.max(1, end - start);
  const at = (t) => (t === null || t === undefined ? null : (t - start) / span);
  return {
    spanMs: span,
    cue: at(cueT),
    signal: at(signalT),
    mirror: at(mirrorT),
    blindSpot: at(blindT),
    moveStart: at(moveStartT),
    moveEnd: at(moveEndT),
  };
}

function tally(checks) {
  let earned = 0, possible = 0, passed = 0, failed = 0, na = 0;
  for (const c of checks) {
    if (c.status === 'na') { na++; continue; }
    possible += c.points;
    if (c.status === 'pass') { earned += c.points; passed++; }
    else failed++;
  }
  return { earned, possible, passed, failed, na, clean: failed === 0 && passed > 0 };
}

/**
 * Grade a whole drill.
 *
 * @param session {{maneuvers, events, frames, cvMode, reducedMobility,
 *                  collisions, speedViolations, durationSec, drillId}}
 */
export function gradeSession(session) {
  const cvMode = session.cvMode || CV_MODE.FULL;
  const reducedMobility = !!session.reducedMobility;
  const seen = OBSERVABLE[cvMode] || OBSERVABLE[CV_MODE.FULL];
  const events = session.events || [];
  const frames = session.frames || [];
  const opts = { cvMode, reducedMobility, windows: session.windows };

  const maneuvers = (session.maneuvers || []).map((m) => gradeManeuver(m, events, frames, opts));

  // --- session-level checks ---
  const sessionChecks = [];

  if (!seen.has('scan_cadence')) {
    sessionChecks.push(mk('scan_cadence', 'na', 'Head tracking unavailable', 'Seguimiento facial no disponible'));
  } else if (!frames.some((f) => f.faceOk || f.poseOk)) {
    // Zero frames used to mean a "longest gap" of 0s — a pass for watching nothing.
    sessionChecks.push(notAttempted('scan_cadence'));
  } else {
    const scans = events
      .filter((e) => e.type === EV.MIRROR || e.type === EV.REARVIEW || e.type === EV.BLIND_SPOT)
      .map((e) => e.t);
    const startT = frames.length ? frames[0].t : 0;
    const endT = frames.length ? frames[frames.length - 1].t : startT;
    let worst = 0, prev = startT;
    for (const t of scans) { worst = Math.max(worst, t - prev); prev = t; }
    worst = Math.max(worst, endT - prev);
    const limit = WINDOWS.scanCadenceMs;
    sessionChecks.push(worst <= limit
      ? mk('scan_cadence', 'pass', `Longest gap ${secs(worst)}s`, `Intervalo más largo ${secs(worst)}s`)
      : mk('scan_cadence', 'fail', `Went ${secs(worst)}s without a check`,
          `Pasó ${secs(worst)}s sin revisar`));
  }

  const collisions = session.collisions || 0;
  sessionChecks.push(collisions === 0
    ? mk('no_collision', 'pass', 'Clean run', 'Recorrido limpio')
    : mk('no_collision', 'fail', `${collisions} collision${collisions === 1 ? '' : 's'}`,
        `${collisions} colisión${collisions === 1 ? '' : 'es'}`));

  const violations = session.speedViolations || 0;
  sessionChecks.push(violations === 0
    ? mk('within_limit', 'pass', 'Never exceeded the limit', 'Nunca excedió el límite')
    : mk('within_limit', 'fail', `Over the limit ${violations}×`, `Excedió el límite ${violations}×`));

  const all = [...maneuvers.flatMap((m) => m.checks), ...sessionChecks];
  const totals = tally(all);
  // No graded lane change means nothing was demonstrated. Declining every cue
  // used to score 100% off the session rows alone; it now has no score.
  const incomplete = maneuvers.length === 0;
  const pct = incomplete || !totals.possible ? null : Math.round((totals.earned / totals.possible) * 100);

  return {
    drillId: session.drillId || 'practice',
    cvMode,
    reducedMobility,
    durationSec: session.durationSec || 0,
    status: incomplete ? 'incomplete' : 'complete',
    incomplete,
    maneuvers,
    sessionChecks,
    score: incomplete ? 0 : totals.earned,
    maxScore: incomplete ? 0 : totals.possible,
    percent: pct,
    passedCount: totals.passed,
    failedCount: totals.failed,
    naCount: totals.na,
    maneuversTotal: maneuvers.length,
    maneuversClean: maneuvers.filter((m) => m.clean).length,
    maneuversAborted: maneuvers.filter((m) => m.aborted).length,
    // Ordered worst-first, so the report card can lead with the one habit most
    // worth fixing rather than making the student hunt for it.
    focus: topMiss(all),
  };
}

function topMiss(checks) {
  const failed = checks.filter((c) => c.status === 'fail');
  if (!failed.length) return null;
  failed.sort((a, b) => b.points - a.points);
  const worst = failed[0];
  return { id: worst.id, label_en: worst.label_en, label_es: worst.label_es,
           detail_en: worst.detail_en, detail_es: worst.detail_es };
}

/** Compact, numbers-only payload for POST /api/practice/sessions. */
export function toSubmission(result) {
  return {
    drill_id: result.drillId,
    duration_sec: Math.round(result.durationSec),
    maneuvers_total: result.maneuversTotal,
    maneuvers_clean: result.maneuversClean,
    score: result.score,
    max_score: result.maxScore,
    cv_mode: result.cvMode,
    rubric: [...result.maneuvers.flatMap((m) => m.checks), ...result.sessionChecks]
      .map((c) => ({ id: c.id, status: c.status, points: c.points })),
  };
}
