// Active-time accumulator. Pauses on tab-blur, document-hidden, or no input >Ns.
// Posts /api/compliance/timer/tick every TICK_POST_INTERVAL_MS.
// One instance per page; start with `startTimer(lessonId)`.
//
// The server also enforces the daily cap and the hourly 5-minute break
// (backend/compliance/timer.py). When a tick says a break is due or the day's
// cap is reached, this stops accruing and shows a notice (limits-notice.js).
import { loadComplianceConfig } from './config.js';
import { showBreak, showDailyCap, clearLimits } from './limits-notice.js';

const TICK_POST_INTERVAL_MS = 30_000;
const TICK_LOCAL_INTERVAL_MS = 1_000;

let _state = null;

export async function startTimer(lessonId) {
  if (!lessonId) throw new Error('startTimer needs lessonId');
  const cfg = await loadComplianceConfig();
  if (_state) stopTimer();
  _state = {
    lessonId,
    idleThresholdMs: (cfg.timer_idle_pause_seconds || 60) * 1000,
    activeSeconds: 0,
    pendingSeconds: 0,
    lastInputAt: Date.now(),
    paused: false,
    tickIv: null,
    postIv: null,
  };
  const onInput = () => { _state.lastInputAt = Date.now(); maybeResume(); };
  // Deliberate input only. 'pointermove' was dropped: a jiggling mouse (or a
  // mouse-jiggler device) is not evidence the student is reading.
  const inputEvents = ['keydown', 'pointerdown', 'wheel', 'scroll', 'touchstart'];
  inputEvents.forEach(ev => window.addEventListener(ev, onInput, { passive: true }));
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('blur', onBlur);
  window.addEventListener('focus', onFocus);
  window.addEventListener('beforeunload', flush);

  _state.tickIv = setInterval(localTick, TICK_LOCAL_INTERVAL_MS);
  _state.postIv = setInterval(flush, TICK_POST_INTERVAL_MS);
  // A fresh page is active: clear any server-side pause left by a closed tab.
  postEvent('time_resume', { reason: 'start' });
  syncLimits(lessonId);
  _state.cleanup = () => {
    inputEvents.forEach(ev => window.removeEventListener(ev, onInput));
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('beforeunload', flush);
  };
}

/** Push any pending active seconds now (e.g. before completing a chapter). */
export function flushNow() { return flush(); }

export function stopTimer() {
  if (!_state) return;
  flush();
  clearInterval(_state.tickIv);
  clearInterval(_state.postIv);
  _state.cleanup?.();
  _state = null;
}

// Watching a required chapter video (scripts/compliance/required-media.js sets
// window.APEX_MEDIA) counts as active: the student isn't typing or scrolling,
// and focus sits inside the YouTube iframe. A hidden tab still pauses.
function mediaWatching() {
  try { return !!(window.APEX_MEDIA && window.APEX_MEDIA.isWatching()); } catch (_) { return false; }
}
function mediaHoldsFocus() {
  try { return !!(window.APEX_MEDIA && window.APEX_MEDIA.holdsFocus()); } catch (_) { return false; }
}

function localTick() {
  if (!_state) return;
  if (!document.hidden && mediaWatching()) {
    _state.lastInputAt = Date.now();
    if (_state.paused) maybeResume();
  }
  if (document.hidden || _state.paused) return;
  if (window.APEX_TIMER_HOLD) return;  // required break or daily cap: nothing is credited
  if (Date.now() - _state.lastInputAt > _state.idleThresholdMs) {
    pause('idle');
    return;
  }
  _state.activeSeconds += 1;
  _state.pendingSeconds += 1;
}

function onVisibilityChange() {
  postEvent('tab_visibility_change', { hidden: document.hidden });
  if (document.hidden) pause('hidden');
  else maybeResume();
}

function onBlur() {
  // Clicking into the required video's iframe blurs the window; that is not
  // leaving the lesson. Check after the focus move settles.
  setTimeout(() => { if (!mediaHoldsFocus()) pause('blur'); }, 0);
}
function onFocus() { maybeResume(); }

function pause(reason) {
  if (!_state || _state.paused) return;
  _state.paused = true;
  postEvent('time_pause', { reason });
}

function maybeResume() {
  if (!_state || !_state.paused) return;
  if (document.hidden) return;
  if (Date.now() - _state.lastInputAt > _state.idleThresholdMs) return;
  _state.paused = false;
  postEvent('time_resume', {});
}

async function flush() {
  if (!_state) return;
  const seconds = _state.pendingSeconds;
  if (seconds <= 0) return;
  // Tamper signals seen since the last tick (tamper.js): the server credits
  // this tick 0 s when it carries one.
  const signals = (window.__apexTickSignals || []).splice(0);
  // Zero optimistically. If the server doesn't accept the tick (network drop
  // OR any non-2xx response — 429 rate limit, 500 server error, 401 session
  // expired), we re-credit so the next flush carries the time forward. The
  // server's PER_TICK_CAP_SECONDS=120 still caps each individual tick, so
  // even a long outage can't be used to claim more than 2 min per call.
  _state.pendingSeconds = 0;
  try {
    const r = await fetch('/api/compliance/timer/tick', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lesson_id: _state.lessonId, seconds, signals }),
      keepalive: true,  // lets the final flush survive page unload
    });
    if (!r.ok) {
      // Retry only transient failures. A 4xx (unknown/locked chapter, not
      // entitled, locked out) will never be accepted, so carrying the seconds
      // forward would just grow a phantom balance.
      if (r.status === 429 || r.status >= 500) _state.pendingSeconds += seconds;
    } else {
      const body = await r.json().catch(() => null);
      if (body) {
        applyLimits(body);
        document.dispatchEvent(new CustomEvent('apex:timer-credited', { detail: body }));
      }
    }
  } catch (_) {
    // Network drop; carry the seconds forward for retry next interval.
    _state.pendingSeconds += seconds;
  }
}

function applyLimits(body) {
  if (body.break_required) {
    if (_state) _state.pendingSeconds = 0;
    if (window.APEX_TIMER_HOLD !== 'break') {
      showBreak(body.break_remaining_seconds || 300, () => {
        if (_state) _state.lastInputAt = Date.now();
      });
    }
  } else if (body.daily_cap_reached || (body.daily && body.daily.cap_reached)) {
    if (_state) _state.pendingSeconds = 0;
    showDailyCap(body.daily);
  } else if (window.APEX_TIMER_HOLD === 'cap') {
    clearLimits();  // a new Texas day started
  }
}

async function syncLimits(lessonId) {
  try {
    const r = await fetch(`/api/compliance/timer/status?lesson_id=${encodeURIComponent(lessonId)}`, { credentials: 'include' });
    if (r.ok) applyLimits(await r.json());
  } catch (_) { /* best effort */ }
}

async function postEvent(event_type, payload) {
  try {
    await fetch('/api/compliance/timer/event', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type, lesson_id: _state?.lessonId, payload }),
    });
  } catch (_) { /* best effort */ }
}
