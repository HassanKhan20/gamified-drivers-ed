// TDLR reviewer preview: the notice and chapter links on top of a course page.
// The server adds this script to the page for reviewer logins only
// (backend/reviewer.py); students never receive it.
(function () {
  'use strict';
  var id = new URLSearchParams(location.search).get('id');
  var adult = /adult-read\.html$/.test(location.pathname);

  function lang() {
    try { return localStorage.getItem('apex_lang') === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; }
  }
  function T(en, es) { return lang() === 'es' ? es : en; }
  function href(ch) {
    return (adult ? 'adult-read.html' : ch.type === 'reading' ? 'read.html' : 'lesson.html') + '?id=' + encodeURIComponent(ch.id);
  }
  function link(url, text) {
    var a = document.createElement('a');
    a.href = url; a.textContent = text;
    a.style.cssText = 'color:var(--signal-deep);font-weight:700;white-space:nowrap;';
    return a;
  }

  var bar = document.createElement('div');
  bar.id = 'reviewerBanner';
  bar.setAttribute('role', 'note');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 20px;align-items:center;padding:10px 20px;background:var(--signal-bg);' +
    'color:var(--ink-50);border-bottom:1px solid var(--hairline-strong);font-family:var(--font-body);font-size:14px;line-height:1.5;';

  var painted = null;
  function paint() {
    if (painted === lang()) return;
    painted = lang();
    bar.textContent = '';
    var text = document.createElement('span');
    // Links get their own row: lesson.html floats its EN/ES button at the top right.
    text.style.cssText = 'flex:1 1 100%;padding-right:130px;';
    var b = document.createElement('strong');
    b.textContent = T('TDLR reviewer preview.', 'Vista previa para revisores de TDLR.');
    text.appendChild(b);
    text.appendChild(document.createTextNode(' ' + T(
      'Every chapter is open and nothing is recorded. Students also get minimum times, identity questions and breaks.',
      'Todos los capítulos están abiertos y no se registra nada. Los estudiantes también tienen tiempos mínimos, preguntas de identidad y descansos.')));
    bar.appendChild(text);
    var C = adult ? window.APEX_ADULT_CURRICULUM : window.APEX_CURRICULUM;
    var all = (C && C.allChapters) || [];
    var i = all.findIndex(function (ch) { return ch.id === id; });
    if (i > 0) bar.appendChild(link(href(all[i - 1]), '← ' + all[i - 1].id));
    bar.appendChild(link('reviewer.html', T('All chapters', 'Todos los capítulos')));
    if (i >= 0 && i < all.length - 1) bar.appendChild(link(href(all[i + 1]), all[i + 1].id + ' →'));
  }

  paint();
  document.body.insertBefore(bar, document.body.firstChild);
  // The pages switch language in place: repaint after any click that changed it.
  document.addEventListener('click', function () { setTimeout(paint, 0); });
})();
