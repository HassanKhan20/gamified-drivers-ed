// Required chapter videos (curriculum.js media[] with required: true).
//
// read.html renders each required video as a youtube-nocookie iframe with
// data-required-media="<videoId>". This module:
//   * records the start with the server (/api/compliance/media/start);
//   * attaches the YouTube IFrame API (script from www.youtube.com, allowed in
//     the CSP) and reports play progress (/media/progress) while it plays;
//   * tells the chapter timer (timer.js) the student is watching, so time
//     spent watching counts as active. With the API: only while the player is
//     playing. Without it (blocked / failed to load): while focus is inside
//     the video, for at most the video's length per page load;
//   * shows "I watched the whole video" — the server accepts it only after the
//     player reported >= 90 % watched, or after at least the video's length of
//     active chapter time since the chapter opened (multimedia.py).
// A hidden tab always pauses the timer (timer.js checks document.hidden first).
import { pick } from './lang.js';

const state = { players: new Map(), apiReady: null, lessonId: null, fallbackUsed: 0, fallbackSince: null };

function loadApi() {
  if (state.apiReady) return state.apiReady;
  state.apiReady = new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(true);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (_) {} resolve(true); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
    setTimeout(() => resolve(!!(window.YT && window.YT.Player)), 10000);
  });
  return state.apiReady;
}

async function post(path, body) {
  try {
    const r = await fetch('/api/compliance/media/' + path, {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    return { ok: r.ok, body: j };
  } catch (_) { return { ok: false, body: null }; }
}

function fmtMin(sec) { return Math.max(1, Math.ceil(sec / 60)); }

function renderStatus(entry, st) {
  const box = entry.box;
  if (!box || !st) return;
  const msg = box.querySelector('.rm-msg');
  const btn = box.querySelector('.rm-btn');
  if (st.completed) {
    msg.textContent = pick('Video recorded as watched.', 'Video registrado como visto.');
    btn.hidden = true;
    return;
  }
  btn.hidden = false;
  btn.textContent = pick('I watched the whole video', 'Vi el video completo');
  msg.textContent = pick(
    'Required: watch the whole video before you finish this chapter.',
    'Obligatorio: mira el video completo antes de terminar este capítulo.');
}

function wireBox(entry, m) {
  const fig = entry.iframe.closest('figure');
  if (!fig) return;
  let box = fig.querySelector('.rm-status');
  if (!box) {
    box = document.createElement('div');
    box.className = 'rm-status';
    box.innerHTML = '<p class="rm-msg" role="status" aria-live="polite"></p>' +
      '<button type="button" class="btn btn-secondary rm-btn" hidden></button>';
    fig.appendChild(box);
  }
  entry.box = box;
  box.querySelector('.rm-btn').onclick = async () => {
    await reportProgress(entry);
    const r = await post('confirm', { lesson_id: state.lessonId, media_id: m });
    if (r.ok) { renderStatus(entry, r.body); return; }
    const rem = r.body && r.body.detail && r.body.detail.remaining_seconds;
    box.querySelector('.rm-msg').textContent = rem
      ? pick('Not yet: about ' + fmtMin(rem) + ' more minute(s) of the video to go. Keep this tab open while you watch.',
             'Todavía no: faltan unos ' + fmtMin(rem) + ' minuto(s) del video. Mantén esta pestaña abierta mientras lo ves.')
      : pick('Could not record it. Please try again.', 'No se pudo registrar. Intenta de nuevo.');
  };
}

async function reportProgress(entry) {
  const p = entry.player;
  if (!p || !entry.ready || typeof p.getCurrentTime !== 'function') return;
  const playing = p.getPlayerState && p.getPlayerState() === 1;
  const r = await post('progress', { lesson_id: state.lessonId, media_id: entry.id,
                                     position_sec: Math.max(0, p.getCurrentTime() || 0), playing });
  if (r.ok) renderStatus(entry, r.body);
}

async function mount(lessonId) {
  state.lessonId = lessonId || state.lessonId;
  const frames = document.querySelectorAll('iframe[data-required-media]');
  if (!frames.length) return;
  const api = await loadApi();
  frames.forEach(async (iframe) => {
    if (iframe.dataset.apexMounted) return;
    iframe.dataset.apexMounted = '1';
    const id = iframe.dataset.requiredMedia;
    const entry = { id, iframe, player: null, ready: false, playing: false,
                    duration: +iframe.dataset.durationSec || 0 };
    state.players.set(iframe, entry);
    wireBox(entry, id);
    const r = await post('start', { lesson_id: state.lessonId, media_id: id });
    if (r.ok) renderStatus(entry, r.body);
    if (api && window.YT && window.YT.Player) {
      entry.player = new window.YT.Player(iframe, {
        events: {
          onReady: () => { entry.ready = true; },
          onStateChange: (e) => {
            entry.ready = true;
            entry.playing = e.data === 1 || e.data === 3;   // playing / buffering
            reportProgress(entry);
          },
        },
      });
    }
  });
}

function anyApiPlayer() {
  for (const e of state.players.values()) if (e.ready) return true;
  return false;
}

function focusedEntry() {
  const a = document.activeElement;
  return a && a.tagName === 'IFRAME' ? state.players.get(a) || null : null;
}

// Without the API: focus inside the video counts for at most its length.
function fallbackActive() {
  const e = focusedEntry();
  const now = Date.now();
  if (!e) { if (state.fallbackSince) { state.fallbackUsed += now - state.fallbackSince; state.fallbackSince = null; } return false; }
  if (!state.fallbackSince) state.fallbackSince = now;
  const used = state.fallbackUsed + (now - state.fallbackSince);
  return used <= (e.duration + 60) * 1000;
}

window.APEX_MEDIA = {
  mount,
  isWatching() {
    if (document.hidden) return false;
    if (anyApiPlayer()) { for (const e of state.players.values()) if (e.playing) return true; return false; }
    return fallbackActive();
  },
  holdsFocus() {
    const e = focusedEntry();
    if (!e) return false;
    return e.ready ? true : fallbackActive();
  },
};

setInterval(() => {
  if (document.hidden) return;
  for (const e of state.players.values()) if (e.playing) reportProgress(e);
}, 15000);

document.addEventListener('apex:reader-rendered', (ev) => mount(ev.detail && ev.detail.lessonId));
mount(new URLSearchParams(location.search).get('id'));
