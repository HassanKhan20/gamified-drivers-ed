// APEX — frontend API wrapper.
// Talks to the FastAPI backend at the same origin (port 8000 when running uvicorn).
// All requests are credentialed (httpOnly session cookie). On failure, callers should
// catch and fall back to localStorage via window.APEX (see app.js).

window.APEX_API = (function () {
  const base = '';  // same origin

  async function req(path, opts = {}) {
    const res = await fetch(base + path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    let body = null;
    try { body = await res.json(); } catch (_) { /* empty body */ }
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      if (body && body.detail !== undefined) {
        if (typeof body.detail === 'string') {
          msg = body.detail;
        } else if (Array.isArray(body.detail) && body.detail[0]) {
          msg = body.detail[0].msg || msg;
        } else if (body.detail && typeof body.detail === 'object') {
          msg = body.detail.error || body.detail.msg || msg;
        }
      }
      const err = new Error(msg);
      err.status = res.status;
      err.body = body;
      throw err;
    }
    return body;
  }

  // ---- Updated Terms / Privacy prompt ----
  // /api/me says needsLegalAcceptance when the user's last accepted version
  // is older than the current one. Shown once per page; accepting is recorded
  // server-side (POST /api/legal/accept). The only other way out is signing out.
  let legalShown = false;
  function showLegalPrompt(versions) {
    if (legalShown || !document.body) return;
    if (/\/(terms|privacy)\.html$/.test(location.pathname)) return;  // let them read the documents
    legalShown = true;
    let lang = 'en';
    try { const v = localStorage.getItem('apex_lang'); if (v === 'es') lang = 'es'; } catch (_) {}
    const T = (en, es) => (lang === 'es' ? es : en);
    if (!document.getElementById('gl-legal-css')) {
      const st = document.createElement('style');
      st.id = 'gl-legal-css';
      st.textContent =
        '.gl-legal-scrim{position:fixed;inset:0;z-index:2147483000;background:rgba(14,40,26,0.62);display:flex;align-items:center;justify-content:center;padding:16px;}' +
        '.gl-legal-card{background:var(--bg-2);border:1px solid var(--hairline);border-radius:22px;box-shadow:var(--shadow-lg);max-width:460px;width:100%;padding:26px;font-family:var(--font-body);color:var(--ink-100);}' +
        '.gl-legal-card h2{font-family:var(--font-display);font-size:22px;font-weight:800;letter-spacing:-0.02em;color:var(--ink-50);margin:0 0 8px;}' +
        '.gl-legal-card p{font-size:14px;line-height:1.55;color:var(--ink-500);margin:0 0 14px;}' +
        '.gl-legal-card a{color:var(--signal);font-weight:600;}' +
        '.gl-legal-row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px;}' +
        '.gl-legal-err{color:var(--danger);font-size:13px;margin-top:10px;min-height:1em;}';
      document.head.appendChild(st);
    }
    const scrim = document.createElement('div');
    scrim.className = 'gl-legal-scrim';
    scrim.innerHTML =
      '<div class="gl-legal-card" role="dialog" aria-modal="true" aria-labelledby="gl-legal-h">' +
      '<h2 id="gl-legal-h"></h2><p class="gl-legal-p"></p>' +
      '<p><a href="/terms.html" target="_blank" rel="noopener" class="gl-legal-t"></a> · ' +
      '<a href="/privacy.html" target="_blank" rel="noopener" class="gl-legal-pr"></a></p>' +
      '<div class="gl-legal-row"><button type="button" class="btn btn-secondary gl-legal-out"></button>' +
      '<button type="button" class="btn btn-primary gl-legal-ok"></button></div>' +
      '<div class="gl-legal-err" role="alert"></div></div>';
    scrim.querySelector('#gl-legal-h').textContent = T('We updated our Terms and Privacy Policy', 'Actualizamos nuestros Términos y Aviso de privacidad');
    scrim.querySelector('.gl-legal-p').textContent = T(
      'Please read them and accept to keep using Goodlane.',
      'Léelos y acéptalos para seguir usando Goodlane.');
    scrim.querySelector('.gl-legal-t').textContent = T('Terms of Use', 'Términos de uso');
    scrim.querySelector('.gl-legal-pr').textContent = T('Privacy Policy', 'Aviso de privacidad');
    const ok = scrim.querySelector('.gl-legal-ok');
    const out = scrim.querySelector('.gl-legal-out');
    ok.textContent = T('I accept', 'Acepto');
    out.textContent = T('Sign out', 'Cerrar sesión');
    ok.addEventListener('click', async () => {
      ok.disabled = true;
      try {
        await req('/api/legal/accept', { method: 'POST', body: JSON.stringify({ accept_terms: true, terms_version: versions.terms }) });
        scrim.remove();
      } catch (e) {
        ok.disabled = false;
        scrim.querySelector('.gl-legal-err').textContent = T('Could not save. Reload the page and try again.', 'No se pudo guardar. Recarga la página e inténtalo de nuevo.');
      }
    });
    out.addEventListener('click', async () => {
      try { await req('/api/logout', { method: 'POST' }); } catch (_) {}
      try { localStorage.removeItem('apex_state_v1'); } catch (_) {}
      location.href = '/index.html';
    });
    document.body.appendChild(scrim);
    ok.focus();
  }

  return {
    health: () => req('/api/health'),
    // accept_terms + terms_version are required: the server records the
    // acceptance (backend/legal.py).
    signup: ({ email, password, name, role, language, date_of_birth, accept_terms, terms_version }) =>
      req('/api/signup', { method: 'POST', body: JSON.stringify({ email, password, name, role, language, date_of_birth, accept_terms, terms_version }) }),
    login: ({ email, password }) =>
      req('/api/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    logout: () => req('/api/logout', { method: 'POST' }),
    me: () => req('/api/me').then((body) => {
      if (body && body.needsLegalAcceptance) showLegalPrompt(body.legalVersions || {});
      return body;
    }),
    // Every graded answer is sent to the server, which grades and records it
    // (16 TAC §84.501(e)). Chapter completion requires a server-recorded 70%.
    recordAnswer: (key, choice) =>
      fetch('/api/quiz/answer', {
        method: 'POST', credentials: 'include', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, choice }),
      }).then(r => (r.ok ? r.json() : null)).catch(() => null),
    completeLesson: ({ lesson_id, minutes, xp }) =>
      req('/api/progress/lesson', { method: 'POST', body: JSON.stringify({ lesson_id, minutes, xp }) }),
    submitScore: ({ game_id, score, accuracy, duration_sec }) =>
      req('/api/games/score', { method: 'POST', body: JSON.stringify({ game_id, score, accuracy, duration_sec }) }),
    bestScore: (game_id) => req('/api/games/' + encodeURIComponent(game_id) + '/best'),
    // Practice sim: rubric outcomes only. Inference runs on the student's
    // device — no frame, image, or landmark is ever sent here.
    submitPractice: (result) =>
      req('/api/practice/sessions', { method: 'POST', body: JSON.stringify(result) }),
    recentPractice: (limit = 10) =>
      req('/api/practice/sessions/recent?limit=' + encodeURIComponent(limit)),
    leaderboard: ({ game_id, limit = 10 } = {}) => {
      const qs = new URLSearchParams();
      if (game_id) qs.set('game_id', game_id);
      qs.set('limit', String(limit));
      return req('/api/leaderboard?' + qs.toString());
    },
  };
})();
