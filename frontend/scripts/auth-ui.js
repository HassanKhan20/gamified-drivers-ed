// Goodlane — shared helpers for the sign-in pages (login, signup, forgot,
// reset, verify-email, finish-account, settings).
//
//   GLA.lang() / GLA.T(en, es) / GLA.applyLang()  — data-en / data-es strings
//   GLA.safeNext(v)        — only same-site relative paths ('/x…'), else null
//   GLA.nextParam()        — the ?next= of this page, made safe
//   GLA.afterSignIn(next)  — refresh state, then go to next or the right home
//   GLA.renderGoogle(el, { next, mode })  — Google button, ONLY when the server
//                                           says Google sign-in is configured
//   GLA.say(el, kind, en, es)             — status / error box
//   GLA.askLang(el, onChange)             — "English or Spanish?" question (first
//                                           step of account setup); GLA.langChosen()
//
// Styles live in frontend/styles/app.css tokens; the few auth-only rules are
// injected below so every auth page shares them.
(function () {
  function lang() {
    try { var v = localStorage.getItem('apex_lang'); if (v === 'es' || v === 'en') return v; } catch (e) {}
    try { var s = window.APEX && APEX.load && APEX.load(); if (s && s.language === 'es') return 'es'; } catch (e) {}
    return 'en';
  }
  function T(en, es) { return lang() === 'es' ? es : en; }

  function applyLang(root) {
    var l = lang();
    root = root || document;
    root.querySelectorAll('[data-en]').forEach(function (el) {
      var v = l === 'es' ? (el.getAttribute('data-es') || el.getAttribute('data-en')) : el.getAttribute('data-en');
      if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v;
    });
    root.querySelectorAll('[data-en-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', l === 'es' ? (el.getAttribute('data-es-placeholder') || el.getAttribute('data-en-placeholder')) : el.getAttribute('data-en-placeholder'));
    });
    var t = document.querySelector('title[data-en]');
    if (t) document.title = l === 'es' ? t.getAttribute('data-es') : t.getAttribute('data-en');
    document.documentElement.lang = l;
  }

  function storedLang() {
    try { var v = localStorage.getItem('apex_lang'); return v === 'es' || v === 'en' ? v : null; } catch (e) { return null; }
  }

  // "English or Spanish?" — the first question when someone sets up an account.
  // Shown in both languages at once; nothing is preselected unless this person
  // already picked a language. Changing it translates the page in place, so
  // nothing typed so far is lost.
  function askLang(el, onChange) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return;
    var cur = storedLang();
    el.innerHTML = '<fieldset class="gl-role gl-lang" data-no-i18n><legend class="lbl">Course language · Idioma del curso</legend>' +
      [['en', 'English', 'The whole course in English'], ['es', 'Español', 'Todo el curso en español']].map(function (o) {
        return '<label class="gl-role-card" lang="' + o[0] + '"><input type="radio" name="language" value="' + o[0] + '"' + (cur === o[0] ? ' checked' : '') + ' />' +
          '<span><span class="gl-role-title">' + o[1] + '</span><span class="gl-role-desc">' + o[2] + '</span></span></label>';
      }).join('') + '</fieldset>';
    el.addEventListener('change', function (e) {
      if (e.target.name !== 'language') return;
      try { localStorage.setItem('apex_lang', e.target.value); } catch (err) {}
      applyLang();
      document.querySelectorAll('#apex-lang-toggle button[data-l]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-l') === e.target.value);
      });
      document.querySelectorAll('.gl-note.show[role=alert]').forEach(hide);
      if (onChange) onChange(e.target.value);
    });
  }
  function langChosen() {
    var r = document.querySelector('input[name=language]:checked');
    return r ? r.value : null;
  }

  // Mirrors backend/auth_google.py safe_next().
  function safeNext(v) {
    if (!v || typeof v !== 'string' || v.length > 512) return null;
    if (v.charAt(0) !== '/' || v.charAt(1) === '/' || v.charAt(1) === '\\') return null;
    if (/[\\\u0000-\u001f\u007f]/.test(v)) return null;
    try {
      var u = new URL(v, location.origin);
      if (u.origin !== location.origin) return null;
    } catch (e) { return null; }
    return v;
  }
  function nextParam() {
    try { return safeNext(new URLSearchParams(location.search).get('next')); } catch (e) { return null; }
  }

  // Where a freshly signed-in user lands when no ?next= was given.
  // FAMILY owns these destinations (parent.html / dashboard.html / checkout.html).
  async function afterSignIn(next) {
    next = safeNext(next);
    var s = null;
    try { s = window.APEX && APEX.refresh ? await APEX.refresh() : null; } catch (e) {}
    // New device: use the language saved on the account.
    if (s && s.user && !storedLang() && (s.language === 'es' || s.language === 'en')) {
      try { localStorage.setItem('apex_lang', s.language); } catch (e) {}
    }
    if (next) { location.href = next; return; }
    if (!s || !s.user) { location.href = '/login.html'; return; }
    // Parent-taught routing (FAMILY): the parent's home is the family page,
    // which sends a parent with no enrolment on to enroll.html; a teen with
    // a linked, active enrolment goes to the course; a teen without one goes
    // to checkout.html, which explains "ask your parent for an invite link"
    // and links to join.html.
    var tracks = Array.isArray(s.allowedTracks) ? s.allowedTracks : [];
    if (s.role === 'parent') location.href = '/parent.html';
    else if (s.role === 'adult') location.href = '/adult_learn.html';
    else if (s.role === 'tdlr_reviewer') location.href = '/reviewer.html';
    else if (s.role === 'admin') location.href = '/dashboard.html';
    // Admin whose session hasn't passed TOTP yet: enter / set up the code first.
    else if (s.role === 'admin_mfa_pending') location.href = '/settings.html#admin-2fa';
    else if (tracks.indexOf('teen') !== -1) location.href = await teenHome();
    else location.href = '/checkout.html';
  }

  // A teen with course access sets up identity questions before the first
  // chapter (16 TAC §84.501(c)); identity-setup.html then continues to the course.
  async function teenHome() {
    try {
      var r = await fetch('/api/compliance/identity/status', { credentials: 'same-origin' });
      if (r.ok) { var st = await r.json(); if (st.required && !st.seeded) return '/identity-setup.html?next=%2Fdashboard.html'; }
    } catch (e) {}
    return '/dashboard.html';
  }

  function say(el, kind, en, es) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return;
    el.className = 'gl-note show ' + (kind || 'info');
    el.textContent = es === undefined ? en : T(en, es);
  }
  function hide(el) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (el) { el.className = 'gl-note'; el.textContent = ''; }
  }

  // Google's standard "G" mark. Its four colours are Google's brand asset
  // (their guidelines forbid recolouring it) — content, like a road sign,
  // not part of our palette. Nothing else on the button uses them.
  var G_LOGO = '<svg class="gl-g" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
    '</svg>';

  var providersPromise = null;
  function providers() {
    if (!providersPromise) {
      providersPromise = fetch('/api/auth/providers', { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : { google: false }; })
        .catch(function () { return { google: false }; });
    }
    return providersPromise;
  }

  // Renders nothing unless /api/auth/providers says google:true — no fake buttons.
  async function renderGoogle(el, opts) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return false;
    opts = opts || {};
    var p = await providers();
    if (!p.google) { el.hidden = true; return false; }
    var qs = new URLSearchParams();
    if (opts.mode) qs.set('mode', opts.mode);
    var n = safeNext(opts.next);
    if (n) qs.set('next', n);
    var label = opts.label || T('Continue with Google', 'Continuar con Google');
    el.innerHTML = '';
    var a = document.createElement('a');
    a.className = 'btn btn-google btn-block';
    a.href = '/api/auth/google/start' + (qs.toString() ? '?' + qs.toString() : '');
    a.innerHTML = G_LOGO;
    var span = document.createElement('span');
    span.textContent = label;
    a.appendChild(span);
    el.appendChild(a);
    if (opts.divider !== false) {
      var d = document.createElement('div');
      d.className = 'gl-divider';
      d.innerHTML = '<span></span>';
      d.querySelector('span').textContent = T('or', 'o');
      el.appendChild(d);
    }
    el.hidden = false;
    return true;
  }

  // Messages for ?error= codes the Google callback redirects with.
  var ERRORS = {
    google_email_exists: ['An account with this email already exists. Sign in with your password, then connect Google in Settings.',
                          'Ya existe una cuenta con este correo. Inicia sesión con tu contraseña y luego conecta Google en Ajustes.'],
    google_unverified:   ['Google says this email address is not verified, so we can\'t use it to sign in.',
                          'Google indica que este correo no está verificado, así que no podemos usarlo para iniciar sesión.'],
    google_cancelled:    ['Google sign-in was cancelled.', 'Se canceló el inicio de sesión con Google.'],
    google_state:        ['That sign-in link expired or was already used. Please try again.',
                          'Ese enlace de inicio de sesión venció o ya se usó. Inténtalo de nuevo.'],
    google_unavailable:  ['Google sign-in isn\'t available right now. Use your email and password.',
                          'El inicio de sesión con Google no está disponible ahora. Usa tu correo y contraseña.'],
    google_failed:       ['We couldn\'t sign you in with Google. Please try again.',
                          'No pudimos iniciar tu sesión con Google. Inténtalo de nuevo.'],
    google_linked_elsewhere: ['That Google account is already connected to a different Goodlane account.',
                              'Esa cuenta de Google ya está conectada a otra cuenta de Goodlane.'],
  };
  function errorText(code) {
    var e = ERRORS[code] || ERRORS.google_failed;
    return T(e[0], e[1]);
  }

  // Server error detail -> bilingual text for the common auth answers.
  var DETAILS = {
    'Invalid email or password': ['Invalid email or password.', 'Correo o contraseña incorrectos.'],
    'Too many requests. Slow down.': ['Too many attempts. Wait a minute and try again.', 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.'],
    'Could not create account.': ['We couldn\'t create that account. If you already have one, sign in or reset your password.',
                                  'No pudimos crear esa cuenta. Si ya tienes una, inicia sesión o restablece tu contraseña.'],
    'Password must be at least 10 characters.': ['Password must be at least 10 characters.', 'La contraseña debe tener al menos 10 caracteres.'],
    'That password is too common. Pick something less guessable.': ['That password is too common. Pick something less guessable.', 'Esa contraseña es muy común. Elige otra más difícil de adivinar.'],
    'Mix letters and numbers (or symbols) — no all-letters or all-digits.': ['Mix letters and numbers (or symbols).', 'Combina letras y números (o símbolos).'],
    'Goodlane is not available for users under 13.': ['Goodlane is not available for users under 13.', 'Goodlane no está disponible para menores de 13 años.'],
    'Adult learner accounts are for people 18 or older. Students under 18 should sign up as a student.': ['Adult learner accounts are for people 18 or older. Students under 18 should sign up as a student.', 'Las cuentas de estudiante adulto son para mayores de 18 años. Los menores de 18 deben registrarse como estudiante.'],
    'The adult course is not open yet.': ['The adult course is not open yet.', 'El curso para adultos todavía no está abierto.'],
    'Parent accounts are for adults 18 or older. Students should sign up as a student.': ['Parent accounts are for adults 18 or older. Students should sign up as a student.', 'Las cuentas de padre o madre son para mayores de 18 años. Los estudiantes deben registrarse como estudiante.'],
    'Texas teen driver education requires you to be at least 14. Please come back on your 14th birthday.': ['Texas teen driver education starts at 14. Please come back on your 14th birthday.', 'La educación vial para adolescentes en Texas empieza a los 14 años. Regresa cuando cumplas 14.'],
    'Date of birth cannot be in the future.': ['Date of birth cannot be in the future.', 'La fecha de nacimiento no puede ser futura.'],
    'You must accept the Terms of Use and Privacy Policy.': ['Please accept the Terms of Use and Privacy Policy.', 'Acepta los Términos de uso y el Aviso de privacidad.'],
    'Name cannot be empty.': ['Please enter your first name.', 'Escribe tu nombre.'],
    'cross_site_request_blocked': ['This request was blocked for your security. Reload the page and try again.', 'Bloqueamos esta solicitud por tu seguridad. Recarga la página e inténtalo de nuevo.'],
  };
  function detailText(err, fallbackEn, fallbackEs) {
    var msg = (err && err.message) || '';
    if (err && err.body && err.body.detail && err.body.detail.error === 'legal_version_mismatch') {
      return T('Our Terms were just updated. Reload the page to see the new version.', 'Nuestros Términos se acaban de actualizar. Recarga la página para ver la nueva versión.');
    }
    if (DETAILS[msg]) return T(DETAILS[msg][0], DETAILS[msg][1]);
    var det = err && err.body && err.body.detail;
    if (Array.isArray(det) && det.some(function (d) { return d && d.loc && d.loc.indexOf('email') !== -1; })) {
      return T('Enter a valid email address.', 'Escribe un correo electrónico válido.');
    }
    if (msg === 'Failed to fetch') return T('Can\'t reach Goodlane. Check your connection.', 'No podemos conectar con Goodlane. Revisa tu conexión.');
    return T(fallbackEn || 'Something went wrong. Please try again.', fallbackEs || 'Algo salió mal. Inténtalo de nuevo.');
  }

  async function legalVersion() {
    try {
      var r = await fetch('/api/legal/versions', { credentials: 'same-origin' });
      if (r.ok) return (await r.json()).terms;
    } catch (e) {}
    return null;
  }

  // Shows the "Adult learner (18+)" account card only while the adult course
  // is on sale (/api/plans says so); the server refuses the role otherwise.
  async function revealAdult(id) {
    try {
      var r = await fetch('/api/plans', { credentials: 'same-origin' });
      if (!r.ok) return false;
      var open = ((await r.json()).plans || []).some(function (p) { return p.sku === 'adult' && p.status === 'available'; });
      var el = document.getElementById(id);
      if (el && open) el.hidden = false;
      return open;
    } catch (e) { return false; }
  }

  async function postJSON(path, body) {
    var r = await fetch(path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    var data = null;
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) {
      var d = data && data.detail;
      var err = new Error(typeof d === 'string' ? d : (d && d.error) || ('HTTP ' + r.status));
      err.status = r.status; err.body = data;
      throw err;
    }
    return data;
  }

  function injectStyles() {
    if (document.getElementById('gl-auth-css')) return;
    var s = document.createElement('style');
    s.id = 'gl-auth-css';
    s.textContent = [
      // Shared layout of the standalone auth pages (body.gl-auth).
      'body.gl-auth { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }',
      '.gl-auth .auth-frame { position: relative; max-width: 440px; width: 100%; background: var(--bg-2); border: 1px solid var(--hairline); border-radius: 22px; padding: 36px; box-shadow: var(--shadow-lg); }',
      '.gl-auth .auth-frame.wide { max-width: 480px; }',
      '@media (max-width: 480px) { .gl-auth .auth-frame { padding: 26px 20px; } }',
      '.gl-auth .brand-link { display: inline-flex; margin-bottom: 22px; }',
      '.gl-auth label, .gl-auth .lbl { display: block; font-size: 11px; font-weight: 700; margin-bottom: 6px; color: var(--ink-500); letter-spacing: 0.12em; text-transform: uppercase; }',
      '.gl-auth input[type=email], .gl-auth input[type=password], .gl-auth input[type=text], .gl-auth input[type=date] { width: 100%; }',
      '.gl-auth .field { margin-bottom: 14px; }',
      '.gl-auth .field-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }',
      '.gl-auth .field-row a { font-size: 12.5px; font-weight: 600; color: var(--signal); }',
      '.gl-auth .help { font-size: 12.5px; color: var(--ink-500); margin-top: 6px; line-height: 1.45; }',
      '.gl-auth .auth-eyebrow { font-size: 11px; font-weight: 700; color: var(--signal-deep); letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 14px; }',
      '.gl-auth h1 { font-family: var(--font-display); font-size: 28px; font-weight: 800; margin: 0 0 6px; letter-spacing: -0.025em; line-height: 1.1; color: var(--ink-50); }',
      '.gl-auth .sub { color: var(--ink-500); font-size: 14px; margin: 0 0 22px; line-height: 1.55; }',
      '.gl-auth .alt-link { font-size: 13.5px; color: var(--ink-500); text-align: center; margin-top: 20px; }',
      '.gl-auth .alt-link a { color: var(--signal); font-weight: 600; }',
      '.gl-auth .check { display: flex; gap: 10px; align-items: flex-start; margin: 4px 0 18px; font-size: 13.5px; line-height: 1.5; color: var(--ink-300); text-transform: none; letter-spacing: 0; font-weight: 400; cursor: pointer; }',
      '.gl-auth .check input { margin-top: 3px; flex-shrink: 0; width: auto; padding: 0; }',
      '.gl-auth .check a { color: var(--signal); font-weight: 600; }',
      '.gl-auth footer.gl-foot { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--hairline); font-size: 12px; color: var(--ink-500); text-align: center; line-height: 1.5; }',
      '.gl-auth footer.gl-foot a { color: var(--ink-500); text-decoration: underline; }',
      '.gl-role { display: grid; gap: 10px; margin-bottom: 16px; border: 0; padding: 0; }',
      '.gl-role legend { padding: 0; }',
      '.gl-lang { grid-template-columns: 1fr 1fr; }',
      '.gl-lang legend { grid-column: 1 / -1; }',
      '@media (max-width: 380px) { .gl-lang { grid-template-columns: 1fr; } }',
      '.gl-auth .gl-role-card { display: flex; gap: 12px; align-items: flex-start; padding: 14px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--bg-2); cursor: pointer; text-transform: none; letter-spacing: 0; font-weight: 400; margin: 0; transition: border-color 0.15s, background 0.15s; }',
      '.gl-role-card[hidden] { display: none; }',
      '.gl-role-card:hover { border-color: var(--hairline-strong); }',
      '.gl-role-card input { margin-top: 3px; width: auto; padding: 0; flex-shrink: 0; accent-color: var(--signal); }',
      '.gl-role-card:has(input:checked) { border-color: var(--signal); background: var(--signal-bg); }',
      '.gl-role-title { display: block; font-size: 15px; font-weight: 700; color: var(--ink-50); }',
      '.gl-role-desc { display: block; font-size: 13px; color: var(--ink-500); margin-top: 2px; line-height: 1.45; }',
      '.btn-google { background: var(--bg-2); color: var(--ink-50); border: 1px solid var(--hairline-strong); box-shadow: var(--shadow-sm); gap: 10px; }',
      '.btn-google:hover { background: var(--bg-3); }',
      '.btn-google .gl-g { flex-shrink: 0; }',
      '.gl-divider { display: flex; align-items: center; gap: 12px; margin: 18px 0; color: var(--ink-500); font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }',
      '.gl-divider::before, .gl-divider::after { content: ""; flex: 1; height: 1px; background: var(--hairline); }',
      '.gl-note { display: none; margin-top: 12px; padding: 10px 12px; border-radius: 12px; font-size: 13px; line-height: 1.5; border: 1px solid var(--hairline); }',
      '.gl-note.show { display: block; }',
      '.gl-note.err { background: var(--ember-50); color: var(--danger); }',
      '.gl-note.ok { background: var(--signal-bg); color: var(--signal-deep); }',
      '.gl-note.info { background: var(--bg-3); color: var(--ink-100); }',
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }
  injectStyles();

  window.GLA = {
    lang: lang, askLang: askLang, langChosen: langChosen, T: T, applyLang: applyLang, safeNext: safeNext, nextParam: nextParam,
    afterSignIn: afterSignIn, teenHome: teenHome, say: say, hide: hide, renderGoogle: renderGoogle, providers: providers,
    errorText: errorText, detailText: detailText, legalVersion: legalVersion, postJSON: postJSON, revealAdult: revealAdult,
  };
})();
