// Settings card for admin two-step sign-in (backend/admin_mfa.py).
// Shown only to admin accounts. States: not enrolled -> set up; enrolled but
// this session unverified -> enter code; verified -> done.
(function () {
  var es = function () { return (document.documentElement.lang || localStorage.getItem('apex_lang') || 'en').indexOf('es') === 0; };
  var T = function (en, sp) { return es() ? sp : en; };
  var $ = function (id) { return document.getElementById(id); };
  function api(path, body) {
    return fetch(path, {
      method: body ? 'POST' : 'GET', credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  }
  var mode = null;
  function show(st) {
    $('admin-2fa').hidden = false;
    $('mfaSetup').hidden = true; $('mfaCodeBox').hidden = true;
    if (st.enrolled && st.verified) {
      mode = null;
      $('mfaIntro').textContent = T('Two-step sign-in is on. Recovery codes left: ', 'La verificación en dos pasos está activa. Códigos de recuperación restantes: ') + st.recoveryCodesRemaining;
    } else if (st.enrolled) {
      mode = 'verify';
      $('mfaIntro').textContent = T('Enter the code from your authenticator app to use admin tools in this session.', 'Escribe el código de tu app de autenticación para usar las herramientas de administrador en esta sesión.');
      $('mfaCodeBox').hidden = false;
    } else {
      mode = 'enroll';
      $('mfaIntro').textContent = T('Admin tools require two-step sign-in. Set it up now.', 'Las herramientas de administrador requieren verificación en dos pasos. Configúrala ahora.');
      api('/api/admin/2fa/enroll/start', {}).then(function (r) {
        if (!r.ok) { $('mfaMsg').textContent = T('Could not start setup.', 'No se pudo iniciar la configuración.'); return; }
        $('mfaSecret').textContent = r.j.secret; $('mfaUri').href = r.j.otpauthUri;
        $('mfaSetup').hidden = false; $('mfaCodeBox').hidden = false;
      });
    }
  }
  function load() {
    api('/api/admin/2fa/status').then(function (r) { if (r.ok) show(r.j); });
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('admin-2fa')) return;
    $('mfaSubmit').addEventListener('click', function () {
      var v = ($('mfaCode').value || '').trim();
      if (!v) return;
      var isTotp = /^\d{6,8}$/.test(v);
      var req = mode === 'enroll' ? api('/api/admin/2fa/enroll/confirm', { code: v })
        : api('/api/admin/2fa/verify', isTotp ? { code: v } : { recovery_code: v });
      req.then(function (r) {
        if (!r.ok) { $('mfaMsg').textContent = T('That code didn’t work. Try the current one.', 'Ese código no funcionó. Prueba con el actual.'); return; }
        $('mfaCode').value = ''; $('mfaMsg').textContent = T('Verified.', 'Verificado.');
        if (r.j.recoveryCodes) { $('mfaCodeList').textContent = r.j.recoveryCodes.join('\n'); $('mfaCodes').hidden = false; }
        load();
      });
    });
    load(); // non-admins get 403 and the card stays hidden
  });
})();
