// Classic (non-module) helper shared by lesson.html and read.html:
//  * APEX_GATE.lockedHtml(status)   — the "chapter locked" page, with the reason
//    the server gave (/api/compliance/timer/status: locked_reason, locked_module).
//  * APEX_GATE.reviewBanner(chapterId, mount) — after a failed module
//    assessment, tells the student this chapter's knowledge check must be
//    passed again before the retest (/api/assessments/status).
(function () {
  function lang() {
    try { var v = localStorage.getItem('apex_lang'); if (v === 'es' || v === 'en') return v; } catch (e) {}
    return 'en';
  }
  function T(en, es) { return lang() === 'es' ? es : en; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function lockedHtml(st) {
    st = st || {};
    var title = T('This chapter is locked', 'Este capítulo está bloqueado');
    var text = T('Chapters open in order. Finish the previous chapter to continue.',
                 'Los capítulos se abren en orden. Termina el capítulo anterior para continuar.');
    var cta = '<a href="dashboard.html" class="btn btn-primary">' + esc(T('Back to my course', 'Volver a mi curso')) + '</a>';
    if (st.locked_reason === 'module_assessment' && st.locked_module) {
      text = T('Pass the Module ' + st.locked_module + ' assessment to open the next module.',
               'Aprueba la evaluación del módulo ' + st.locked_module + ' para abrir el siguiente módulo.');
      cta = '<a href="assessment.html?module=' + encodeURIComponent(st.locked_module) + '" class="btn btn-primary">' +
            esc(T('Go to the Module ' + st.locked_module + ' assessment', 'Ir a la evaluación del módulo ' + st.locked_module)) + '</a>';
    } else if (st.locked_reason === 'course_failed') {
      title = T('Course closed', 'Curso cerrado');
      text = T('The course was failed after 3 failed attempts of the same test (Texas rule 16 TAC §84.501(d)). Course content is closed. Your parent can contact us about the refund rules.',
               'El curso se reprobó después de 3 intentos fallidos de la misma prueba (regla de Texas 16 TAC §84.501(d)). El contenido del curso está cerrado. Tu padre o madre puede contactarnos sobre las reglas de reembolso.');
    } else if (st.locked_reason === 'course_deadline_passed') {
      title = T('Course deadline passed', 'Venció la fecha límite del curso');
      text = T('The date in your enrollment contract for finishing the course has passed, so course content is closed. Your parent can see the details on the parent page and contact us.',
               'Venció la fecha de tu contrato de inscripción para terminar el curso, así que el contenido del curso está cerrado. Tu padre o madre puede ver los detalles en la página para padres y contactarnos.');
    } else if (st.locked_reason === 'assessment_in_progress') {
      title = T('A test is in progress', 'Hay una prueba en curso');
      text = T('Course chapters are closed while a graded test is open. Finish and submit the test first; it closes by itself when its time runs out.',
               'Los capítulos están cerrados mientras una prueba calificada está abierta. Termina y envía la prueba primero; se cierra sola cuando se acaba su tiempo.');
    }
    return '<main style="max-width:520px;margin:96px auto;padding:0 20px;text-align:center;font-family:var(--font-body);">' +
      '<h1 style="font-family:var(--font-display);font-size:28px;font-weight:800;letter-spacing:-0.035em;color:var(--ink-50);margin:0 0 12px;">' + esc(title) + '</h1>' +
      '<p style="color:var(--ink-500);font-size:15px;line-height:1.6;margin:0 0 24px;">' + esc(text) + '</p>' + cta + '</main>';
  }

  function reviewBanner(chapterId, mount) {
    if (!chapterId || !mount) return Promise.resolve(false);
    var mod = parseInt(String(chapterId).split('.')[0], 10);
    return fetch('/api/assessments/status', { credentials: 'include' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.modules || !j.modules[mod - 1]) return false;
        var st = j.modules[mod - 1];
        if ((st.review_required || []).indexOf(chapterId) < 0) return false;
        var box = document.createElement('div');
        box.setAttribute('role', 'note');
        box.style.cssText = 'border:1px solid var(--warn);background:var(--ember-50);color:var(--ink-50);border-radius:14px;padding:14px 16px;margin:0 0 18px;line-height:1.55;font-size:14.5px;';
        box.innerHTML = '<strong style="color:var(--warn);">' + esc(T('Review required.', 'Repaso requerido.')) + '</strong> ' +
          esc(T('Pass this chapter\'s knowledge check again to unlock your Module ' + mod + ' retest. No extra time is required. Chapters still to review: ' + st.review_required.join(', ') + '.',
                'Vuelve a aprobar la comprobación de conocimientos de este capítulo para desbloquear tu nueva prueba del módulo ' + mod + '. No se requiere tiempo adicional. Capítulos por repasar: ' + st.review_required.join(', ') + '.'));
        mount.insertBefore(box, mount.firstChild);
        return true;
      })
      .catch(function () { return false; });
  }

  window.APEX_GATE = { lockedHtml: lockedHtml, reviewBanner: reviewBanner };
})();
