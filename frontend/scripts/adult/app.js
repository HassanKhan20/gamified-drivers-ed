// Goodlane — shared helpers for the adult (18–24) six-hour course pages
// (adult_learn, adult-read, adult-final, adult-enroll). Vanilla, no build.
// Exposes window.GLA. No XP, streaks, confetti or other gamification here:
// the adult course is plain instruction (16 TAC §84.503).
(function () {
  'use strict';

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
      if (el.tagName === 'TITLE') return;
      el.textContent = v;
    });
    (root || document).querySelectorAll('[data-en-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', l === 'es'
        ? (el.getAttribute('data-es-placeholder') || el.getAttribute('data-en-placeholder'))
        : el.getAttribute('data-en-placeholder'));
    });
    var t = document.querySelector('title[data-en]');
    if (t) document.title = l === 'es' ? (t.getAttribute('data-es') || t.getAttribute('data-en')) : t.getAttribute('data-en');
    document.documentElement.lang = l;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // fetch JSON; throws an Error with .status, .detail and .code on non-2xx.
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
      err.code = (data && data.detail && typeof data.detail === 'object' && data.detail.error) || null;
      throw err;
    }
    return data;
  }

  // Question text in the student's language. Server banks send {en:{q,options}, es:{q,options}};
  // option order is identical in both, and answers are sent as option indexes.
  function qText(q) {
    var l = lang();
    var c = (q && (q[l] || q.en)) || q || {};
    return { q: c.q || c.question || '', options: c.options || [] };
  }

  var ERR = {
    enrollment_not_open: ['Adult enrollment opens after Goodlane’s adult course is approved by the Texas Department of Licensing and Regulation (TDLR). No payment is taken before then.',
                          'La inscripción para adultos abrirá cuando el Departamento de Licencias y Regulación de Texas (TDLR) apruebe el curso para adultos de Goodlane. No se cobra nada antes.'],
    adult_not_available: ['Adult enrollment is not open yet. It opens after TDLR approval. No payment is taken before then.',
                          'La inscripción para adultos aún no está abierta. Abrirá después de la aprobación de TDLR. No se cobra nada antes.'],
    adult_course_not_available: ['Adult enrollment is not open yet. It opens after TDLR approval. No payment is taken before then.',
                                 'La inscripción para adultos aún no está abierta. Abrirá después de la aprobación de TDLR. No se cobra nada antes.'],
    under_18: ['You must be at least 18 to enroll in the adult course. Students under 18 take the teen course.',
               'Debes tener al menos 18 años para inscribirte en el curso para adultos. Los menores de 18 toman el curso para adolescentes.'],
    student_under_18: ['You must be at least 18 to enroll in the adult course. Students under 18 take the teen course.',
                       'Debes tener al menos 18 años para inscribirte en el curso para adultos. Los menores de 18 toman el curso para adolescentes.'],
    dob_mismatch: ['That date of birth does not match the one on your account. Check it, or contact us if your account is wrong.',
                   'Esa fecha de nacimiento no coincide con la de tu cuenta. Revísala o escríbenos si tu cuenta está mal.'],
    student_account_required: ['Enroll from your own student account, not an admin account.', 'Inscríbete desde tu propia cuenta de estudiante, no desde una cuenta de administrador.'],
    no_draft_enrollment: ['Enter your details again to open a fresh contract.', 'Vuelve a escribir tus datos para abrir un contrato nuevo.'],
    no_adult_enrollment: ['Enter your details first.', 'Primero escribe tus datos.'],
    unit_chapters_incomplete: ['Finish every chapter of this unit first.', 'Primero termina todos los capítulos de esta unidad.'],
    no_open_attempt: ['This attempt is no longer open. Reload the page.', 'Este intento ya no está abierto. Recarga la página.'],
    unknown_chapter: ['This chapter is not part of the course.', 'Este capítulo no es parte del curso.'],
    age_ineligible: ['You must be at least 18 to enroll in the adult course.', 'Debes tener al menos 18 años para inscribirte en el curso para adultos.'],
    student_age_ineligible: ['You must be at least 18 to enroll in the adult course.', 'Debes tener al menos 18 años para inscribirte en el curso para adultos.'],
    email_not_verified: ['Verify your email address first. Use the link we emailed you.', 'Primero verifica tu correo. Usa el enlace que te enviamos.'],
    typed_name_mismatch: ['Type your full legal name exactly as you entered it above.', 'Escribe tu nombre legal completo tal como lo escribiste arriba.'],
    contract_changed: ['The contract changed since you opened it. Please read it again.', 'El contrato cambió desde que lo abriste. Léelo de nuevo.'],
    consent_required: ['Tick the box to agree to sign electronically.', 'Marca la casilla para aceptar firmar electrónicamente.'],
    already_enrolled: ['You are already enrolled in the adult course.', 'Ya estás inscrito en el curso para adultos.'],
    already_signed: ['This contract is already signed.', 'Este contrato ya está firmado.'],
    already_paid: ['This enrollment is already paid.', 'Esta inscripción ya está pagada.'],
    signed_enrollment_required: ['Sign the enrollment contract before paying.', 'Firma el contrato de inscripción antes de pagar.'],
    course_failed: ['The course was failed after 3 failed attempts of the final exam. Course content and the exam are closed.',
                    'El curso se reprobó después de 3 intentos fallidos del examen final. El contenido del curso y el examen están cerrados.'],
    not_eligible: ['The final exam opens after every unit is complete and at least 330 instructional minutes are credited.',
                   'El examen final se abre cuando terminas todas las unidades y tienes al menos 330 minutos de instrucción acreditados.'],
    final_not_eligible: ['The final exam opens after every unit is complete and at least 330 instructional minutes are credited.',
                         'El examen final se abre cuando terminas todas las unidades y tienes al menos 330 minutos de instrucción acreditados.'],
    already_passed: ['You already passed the final exam.', 'Ya aprobaste el examen final.'],
    unit_locked: ['This unit is not open yet. Finish the previous unit first.', 'Esta unidad aún no está abierta. Primero termina la unidad anterior.'],
    chapters_incomplete: ['Finish every chapter of this unit first.', 'Primero termina todos los capítulos de esta unidad.'],
    participation_not_required: ['This unit has no participation questions.', 'Esta unidad no tiene preguntas de participación.'],
    no_open_set: ['Get the questions first.', 'Primero pide las preguntas.'],
    identity_check_pending: ['Answer your identity check first. Open your current chapter to get it.', 'Primero responde tu verificación de identidad. Abre tu capítulo actual para recibirla.'],
    identity_check_required: ['Answer your identity check first. Open your current chapter to get it.', 'Primero responde tu verificación de identidad. Abre tu capítulo actual para recibirla.'],
    identity_setup_required: ['Set up your identity questions first.', 'Primero configura tus preguntas de identidad.'],
    bank_unavailable: ['These questions are not available yet. Please try again later.', 'Estas preguntas aún no están disponibles. Inténtalo más tarde.'],
    adult_track_required: ['This needs an active adult-course enrollment.', 'Esto requiere una inscripción activa en el curso para adultos.'],
    reason_required: ['Write a reason of at least 10 characters.', 'Escribe un motivo de al menos 10 caracteres.'],
  };
  function errMsg(e) {
    if (e && e.status === 401) return T('Please sign in.', 'Inicia sesión.');
    var v = e && e.code && ERR[e.code];
    if (v) return T(v[0], v[1]);
    if (e && e.status === 403) return T('This needs an active adult-course enrollment.', 'Esto requiere una inscripción activa en el curso para adultos.');
    if (e && e.status === 422) return T('Check the fields and try again.', 'Revisa los campos y vuelve a intentarlo.');
    return T('Something went wrong. Please try again.', 'Algo salió mal. Inténtalo de nuevo.');
  }

  // Availability (contract: plan `adult` is purchasable only when the provider
  // is licensed AND the adult course is switched on). The server is the judge;
  // this only decides what the page says.
  async function availability() {
    var prov = null, plan = null;
    try { prov = await api('GET', '/api/provider'); } catch (e) {}
    try { plan = ((await api('GET', '/api/plans')).plans || []).find(function (p) { return p.sku === 'adult'; }) || null; } catch (e) {}
    return {
      open: !!(prov && prov.enrollment_open && plan && plan.status === 'available'),
      providerOpen: !!(prov && prov.enrollment_open),
      plan: plan, provider: prov,
    };
  }

  // Normalises GET /api/adult/status. `participation.passed` may be a count or a boolean.
  function participationDone(u) {
    var p = u && u.participation;
    if (!p || !p.required) return true;
    if (p.passed === true) return true;
    return typeof p.passed === 'number' && p.passed >= p.required;
  }
  function participationRequired(u) {
    var p = u && u.participation;
    return !!(p && p.required);
  }

  function fmtMin(min) { return Math.floor(min || 0); }
  function money(cents) { return '$' + (cents / 100).toFixed(2).replace(/\.00$/, ''); }
  function mdy(iso) {
    if (!iso) return '';
    var d = String(iso).slice(0, 10).split('-');
    return d.length === 3 ? d[1] + '/' + d[2] + '/' + d[0] : iso;
  }

  window.GLA = { lang: lang, T: T, applyLang: applyLang, esc: esc, api: api, qText: qText, errMsg: errMsg,
                 availability: availability, participationDone: participationDone,
                 participationRequired: participationRequired, fmtMin: fmtMin, money: money, mdy: mdy };
})();
