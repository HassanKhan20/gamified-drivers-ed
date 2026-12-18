// Shared helpers for the parent-taught family pages (enroll, checkout,
// contract, join, parent). Vanilla, no build. Exposes window.GLF.
(function () {
  function lang() {
    try { var v = localStorage.getItem('apex_lang'); if (v === 'es' || v === 'en') return v; } catch (e) {}
    return 'en';
  }
  function T(en, es) { return lang() === 'es' ? es : en; }

  // Apply data-en / data-es (and placeholder variants) under `root`.
  function applyLang(root) {
    var l = lang();
    (root || document).querySelectorAll('[data-en]').forEach(function (el) {
      var v = l === 'es' ? (el.getAttribute('data-es') || el.getAttribute('data-en')) : el.getAttribute('data-en');
      if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v;
    });
    (root || document).querySelectorAll('[data-en-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', l === 'es'
        ? (el.getAttribute('data-es-placeholder') || el.getAttribute('data-en-placeholder'))
        : el.getAttribute('data-en-placeholder'));
    });
    var t = document.querySelector('title[data-en]');
    if (t) document.title = l === 'es' ? t.getAttribute('data-es') : t.getAttribute('data-en');
    document.documentElement.lang = l;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // fetch JSON; throws an Error with .status and .detail on non-2xx.
  async function api(method, url, body) {
    var opts = { method: method, credentials: 'include', headers: {} };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    var r = await fetch(url, opts);
    var data = null;
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) {
      var err = new Error('HTTP ' + r.status);
      err.status = r.status;
      err.detail = data && data.detail;
      err.code = data && data.detail && data.detail.error;
      throw err;
    }
    return data;
  }

  function money(cents) { return '$' + (cents / 100).toFixed(2); }
  function mdy(iso) {
    if (!iso) return '';
    var d = String(iso).slice(0, 10).split('-');
    return d.length === 3 ? d[1] + '/' + d[2] + '/' + d[0] : iso;
  }
  function hours(min) { return (min / 60).toFixed(1); }

  var STATUS = {
    draft: ['Draft', 'Borrador'], signed: ['Signed · awaiting payment', 'Firmado · pendiente de pago'],
    active: ['Active', 'Activa'], cancelled: ['Cancelled', 'Cancelada'], refunded: ['Refunded', 'Reembolsada'],
    failed: ['Course failed', 'Curso reprobado'], completed: ['Completed', 'Completada'],
  };
  function statusLabel(s) { var v = STATUS[s] || [s, s]; return T(v[0], v[1]); }

  // Human messages for API error codes the family pages can hit.
  var ERR = {
    enrollment_not_open: ['Enrollment opens after Goodlane is approved by the Texas Department of Licensing and Regulation.', 'La inscripción abrirá cuando el Departamento de Licencias y Regulación de Texas apruebe a Goodlane.'],
    email_not_verified: ['Verify your email address first. Use the link we emailed you.', 'Primero verifica tu correo. Usa el enlace que te enviamos.'],
    instructor_profile_required: ['Complete the parent-instructor step first.', 'Primero completa el paso del padre o la madre instructor.'],
    not_eligible: ['Every eligibility statement must be true for you to teach the course.', 'Todas las declaraciones de elegibilidad deben ser ciertas para enseñar el curso.'],
    designee_under_25: ['A designated instructor must be at least 25.', 'Un instructor designado debe tener al menos 25 años.'],
    student_age_ineligible: ['The student must be 14 to 17 years old.', 'El estudiante debe tener de 14 a 17 años.'],
    typed_name_mismatch: ['Type your full legal name exactly as in your instructor details.', 'Escribe tu nombre legal completo tal como aparece en tus datos de instructor.'],
    contract_changed: ['The contract changed since you opened it. Please read it again.', 'El contrato cambió desde que lo abriste. Léelo de nuevo.'],
    consent_required: ['Tick the box to agree to sign electronically.', 'Marca la casilla para aceptar firmar electrónicamente.'],
    signer_must_be_parent_or_guardian: ['A parent or legal guardian must sign the contract for a student under 18.', 'Un padre, madre o tutor legal debe firmar el contrato de un estudiante menor de 18 años.'],
    already_signed: ['This contract is already signed.', 'Este contrato ya está firmado.'],
    signed_enrollment_required: ['Sign the enrollment contract before paying.', 'Firma el contrato de inscripción antes de pagar.'],
    already_paid: ['This enrollment is already paid.', 'Esta inscripción ya está pagada.'],
    parent_account_required: ['Only the parent account can do this.', 'Solo la cuenta del padre o la madre puede hacer esto.'],
    student_account_required: ['Sign in with the student account to use an invite code.', 'Inicia sesión con la cuenta del estudiante para usar un código.'],
    invalid_code: ['That code is not valid. Check it with your parent.', 'Ese código no es válido. Revísalo con tu padre o madre.'],
    code_used: ['That code was already used.', 'Ese código ya se usó.'],
    code_expired: ['That code has expired. Ask your parent for a new one.', 'Ese código venció. Pide uno nuevo a tu padre o madre.'],
    dob_mismatch: ['Your date of birth does not match the enrollment. Ask your parent to check it.', 'Tu fecha de nacimiento no coincide con la inscripción. Pide a tu padre o madre que la revise.'],
    already_linked: ['This account is already linked to an enrollment.', 'Esta cuenta ya está vinculada a una inscripción.'],
    enrollment_unavailable: ['That enrollment can no longer be joined.', 'Ya no es posible unirse a esa inscripción.'],
    too_many_attempts: ['Too many tries. Wait an hour and try again.', 'Demasiados intentos. Espera una hora e inténtalo de nuevo.'],
    supervisor_required: ['Enter the supervising adult’s name.', 'Escribe el nombre del adulto que supervisa.'],
    supervisor_attestation_required: ['Confirm the supervising adult is 21+ and licensed at least 1 year.', 'Confirma que el adulto que supervisa tiene 21+ años y licencia de al menos 1 año.'],
    date_in_future: ['The date cannot be in the future.', 'La fecha no puede ser futura.'],
    before_enrollment: ['The drive is dated before the enrollment started.', 'La práctica tiene fecha anterior al inicio de la inscripción.'],
    outside_operating_hours: ['In-car driving can only be logged between 5:00 a.m. and 11:00 p.m. (Texas rule 16 TAC §84.500(b)(2)(C)).', 'La práctica en el carro solo se puede registrar entre las 5:00 a. m. y las 11:00 p. m. (regla de Texas 16 TAC §84.500(b)(2)(C)).'],
    course_deadline_passed: ['The course deadline in the contract has passed, so course content is closed. Contact us if you think this is wrong.', 'Venció la fecha límite del curso del contrato, así que el contenido del curso está cerrado. Escríbenos si crees que es un error.'],
    deadline_passed: ['The course deadline has passed. An extension must be requested before the deadline.', 'Venció la fecha límite del curso. La prórroga se debe pedir antes de esa fecha.'],
    duration_out_of_range: ['A single entry can be at most 10 hours.', 'Una sola entrada puede durar como máximo 10 horas.'],
    parent_instructor_only: ['Only the parent-instructor can change the log.', 'Solo el padre o la madre instructor puede cambiar la bitácora.'],
    extension_unavailable: ['An extension is not available for this enrollment.', 'No hay prórroga disponible para esta inscripción.'],
    not_cancellable: ['This enrollment can no longer be cancelled.', 'Esta inscripción ya no se puede cancelar.'],
  };
  function errMsg(e) {
    if (e && e.status === 401) return T('Please sign in.', 'Inicia sesión.');
    var v = e && e.code && ERR[e.code];
    if (v) return T(v[0], v[1]);
    if (e && e.status === 422) return T('Check the highlighted fields and try again.', 'Revisa los campos y vuelve a intentarlo.');
    return T('Something went wrong. Please try again.', 'Algo salió mal. Inténtalo de nuevo.');
  }

  window.GLF = { lang: lang, T: T, applyLang: applyLang, esc: esc, api: api, money: money, mdy: mdy,
                 hours: hours, statusLabel: statusLabel, errMsg: errMsg };
})();
