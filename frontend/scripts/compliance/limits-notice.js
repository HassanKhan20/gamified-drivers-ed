// Daily-cap and break notices for the compliance timer (timer.js).
//
// The server decides (backend/compliance/timer.py): at most the configured
// minutes of instruction per Texas day (16 TAC §84.50(d)), and a 5-minute
// break after 60 minutes of continuous instruction (16 TAC §84.500(b)(1)(B)).
// This module only tells the student, in their language, and sets
// window.APEX_TIMER_HOLD so local countdowns stop while nothing is credited.
import { pick } from './lang.js';

let _bar = null;
let _breakIv = null;

function ensureBar() {
  if (_bar && document.body.contains(_bar)) return _bar;
  _bar = document.createElement('div');
  _bar.id = 'apex-limits-notice';
  _bar.setAttribute('role', 'status');
  _bar.setAttribute('aria-live', 'polite');
  _bar.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:20px', 'transform:translateX(-50%)', 'z-index:9998',
    'max-width:560px', 'width:calc(100% - 32px)', 'box-sizing:border-box',
    'background:var(--bg-2)', 'color:var(--ink-50)', 'border:1px solid var(--warn)',
    'border-radius:20px', 'box-shadow:var(--shadow)', 'padding:16px 20px',
    'font-family:var(--font-body)', 'font-size:14.5px', 'line-height:1.5', 'display:none',
  ].join(';');
  document.body.appendChild(_bar);
  return _bar;
}

function show(title, text) {
  const bar = ensureBar();
  bar.innerHTML = '';
  const t = document.createElement('strong');
  t.style.cssText = 'display:block;margin-bottom:4px;color:var(--warn);';
  t.textContent = title;
  const p = document.createElement('span');
  p.textContent = text;
  bar.appendChild(t);
  bar.appendChild(p);
  bar.style.display = 'block';
}

function hide() {
  if (_bar) _bar.style.display = 'none';
}

function fmt(sec) {
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

/** Daily cap reached: nothing more is credited until the next Texas day. */
export function showDailyCap(daily) {
  window.APEX_TIMER_HOLD = 'cap';
  const mins = daily && daily.cap_seconds ? Math.round(daily.cap_seconds / 60) : null;
  const hours = mins ? (mins % 60 === 0 ? String(mins / 60) : (mins / 60).toFixed(1)) : null;
  show(
    pick('Daily limit reached', 'Límite diario alcanzado'),
    hours
      ? pick(`Texas rules allow ${hours} hours of instruction per day, and you've reached it. You can keep reading, but no more time counts today. Come back tomorrow.`,
             `Las reglas de Texas permiten ${hours} horas de instrucción por día y ya las cumpliste. Puedes seguir leyendo, pero hoy ya no cuenta más tiempo. Regresa mañana.`)
      : pick("You've reached today's instruction limit. No more time counts today. Come back tomorrow.",
             'Alcanzaste el límite de instrucción de hoy. Hoy ya no cuenta más tiempo. Regresa mañana.')
  );
}

/** Break required: count down, then resume. Break time is not credited. */
export function showBreak(seconds, onDone) {
  window.APEX_TIMER_HOLD = 'break';
  const until = Date.now() + Math.max(0, seconds) * 1000;
  const paint = () => {
    const left = (until - Date.now()) / 1000;
    if (left <= 0) {
      clearInterval(_breakIv);
      _breakIv = null;
      if (window.APEX_TIMER_HOLD === 'break') window.APEX_TIMER_HOLD = null;
      hide();
      if (onDone) onDone();
      return;
    }
    show(
      pick('Time for a 5-minute break', 'Hora de un descanso de 5 minutos'),
      pick(`You've studied for an hour. Texas rules require a short break; break time doesn't count toward your hours. Time resumes in ${fmt(left)}.`,
           `Llevas una hora estudiando. Las reglas de Texas requieren un descanso corto; el descanso no cuenta para tus horas. El tiempo se reanuda en ${fmt(left)}.`)
    );
  };
  if (_breakIv) clearInterval(_breakIv);
  paint();
  // Repaint every 15 s: enough for the countdown without chattering at screen readers.
  _breakIv = setInterval(paint, 15000);
  setTimeout(paint, Math.max(0, until - Date.now()) + 50);
}

export function clearLimits() {
  if (_breakIv) { clearInterval(_breakIv); _breakIv = null; }
  window.APEX_TIMER_HOLD = null;
  hide();
}
