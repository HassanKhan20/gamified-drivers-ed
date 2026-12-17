// In-lesson identity challenge. Hits /api/compliance/identity/next on chapter
// entry; if a challenge comes back, renders a modal with a 90-second timer.
import { loadComplianceConfig } from './config.js';
import { pick, currentLang } from './lang.js';

function goToSetup() {
  location.href = 'identity-setup.html?next=' + encodeURIComponent(location.pathname + location.search);
}

// A student must set up their personal validation questions before the first
// chapter (16 TAC §84.501(c)); every course page calls maybeChallenge, so this
// is where an unset student is sent to identity-setup.html.
export async function ensureIdentitySetup() {
  try {
    const r = await fetch('/api/compliance/identity/status', { credentials: 'include' });
    if (!r.ok) return true;
    const st = await r.json();
    if (st.required && !st.seeded) { goToSetup(); return false; }
  } catch (_) { /* offline: the server still blocks completion */ }
  return true;
}

export async function maybeChallenge(lessonId) {
  if (!lessonId) return;
  if (!(await ensureIdentitySetup())) return;
  let r;
  try {
    r = await fetch(`/api/compliance/identity/next?lesson_id=${encodeURIComponent(lessonId)}&lang=${currentLang()}`, {
      credentials: 'include',
    });
  } catch (_) { return; }
  if (r.status === 409) {
    const b = await r.json().catch(() => null);
    if (b && b.detail && b.detail.error === 'identity_setup_required') goToSetup();
    return;
  }
  if (!r.ok) return;
  const data = await r.json();
  if (!data) return;
  await renderChallenge(data, lessonId);
}

function renderChallenge(challenge, lessonId) {
  return new Promise(async (resolve) => {
    const cfg = await loadComplianceConfig();
    const secs = challenge.response_seconds || cfg.identity_response_seconds || 90;

    const overlay = document.createElement('div');
    overlay.id = 'apex-identity-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'apexIdTitle');
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(14,40,26,0.78); z-index: 99999;
      display: flex; align-items: center; justify-content: center; font-family: inherit;
    `;
    overlay.innerHTML = `
      <div style="background:var(--bg-2);color:var(--ink-50);border:1px solid var(--hairline);border-radius:22px;padding:30px;max-width:480px;width:90%;
                   box-shadow:var(--shadow-lg);">
        <h2 style="margin:0 0 8px;font-family:var(--font-display);" id="apexIdTitle">${pick('Identity check', 'Verificación de identidad')}</h2>
        <p style="margin:0 0 16px;color:var(--ink-400);" aria-live="polite">${pick('Answer the personal question you set up. Time left:', 'Responde la pregunta personal que configuraste. Tiempo restante:')} <span id="cd">${secs}</span>s.</p>
        <p style="font-size:18px;font-weight:600;margin:0 0 12px;" id="apexIdPrompt"></p>
        <p style="margin:0 0 10px;color:var(--ink-500);font-size:13px;">${pick('Type the answer you gave at setup. Capital letters and extra spaces don\'t matter.', 'Escribe la respuesta que diste al configurar. No importan las mayúsculas ni los espacios de más.')}</p>
        <input id="ans" type="text" autofocus autocomplete="off"
               style="width:100%;padding:10px;border:1px solid var(--hairline-strong);background:var(--bg-1);color:var(--ink-50);border-radius:12px;font-size:16px;box-sizing:border-box;">
        <p id="err" style="color:var(--danger);min-height:1.2em;margin:8px 0 0;"></p>
        <button id="submit" style="margin-top:12px;padding:12px 22px;background:var(--signal-soft);color:var(--signal-ink);
                                    border:none;border-radius:999px;font-weight:700;cursor:pointer;">${pick('Submit', 'Enviar')}</button>
      </div>
    `;
    document.body.appendChild(overlay);

    // Prompt in the student's language (server sends both); textContent, not HTML.
    overlay.querySelector('#apexIdPrompt').textContent =
      pick(challenge.prompt_en || challenge.prompt, challenge.prompt_es || challenge.prompt);
    overlay.querySelector('#ans').setAttribute('aria-labelledby', 'apexIdPrompt');
    const cdEl = overlay.querySelector('#cd');
    const ansEl = overlay.querySelector('#ans');
    const errEl = overlay.querySelector('#err');
    const submitBtn = overlay.querySelector('#submit');

    const start = Date.now();
    const timer = setInterval(() => {
      const rem = Math.max(0, secs - Math.floor((Date.now() - start) / 1000));
      cdEl.textContent = rem;
      if (rem <= 0) {
        clearInterval(timer);
        submit(true);
      }
    }, 250);

    async function submit(timedOut) {
      submitBtn.disabled = true;
      const response_ms = Date.now() - start;
      try {
        const r = await fetch('/api/compliance/identity/check', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            challenge_id: challenge.challenge_id,
            answer: ansEl.value || ' ',
            response_ms,
          }),
        });
        const body = await r.json();
        if (body.lockout_opened) {
          location.href = '/lockout.html';
          return;
        }
        if (!body.correct) {
          errEl.textContent = timedOut
            ? pick('Time up. Recorded as incorrect.', 'Se acabó el tiempo. Registrado como incorrecto.')
            : pick('Not a match. Recorded.', 'No coincide. Registrado.');
          setTimeout(() => { overlay.remove(); resolve(false); }, 1500);
        } else {
          overlay.remove();
          resolve(true);
        }
      } catch (_) {
        overlay.remove();
        resolve(null);
      } finally {
        clearInterval(timer);
      }
    }

    submitBtn.addEventListener('click', () => submit(false));
    ansEl.addEventListener('keydown', e => { if (e.key === 'Enter') submit(false); });
  });
}
