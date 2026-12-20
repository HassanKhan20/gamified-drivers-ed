// Goodlane — visuals for the teen course (read.html and lesson.html).
//
// visuals_1.js … visuals_4.js call GLVisuals.add({ '<chapter id>': {
//   s: [{ at: <paragraph index>, t: ['English heading', 'Spanish heading'] }],
//   f: [{ after: <paragraph index>, kind: '<figure>' }],
//   m: [[['term', 'término'], ['meaning', 'significado']], …]      // practice pairs
// } }). Headings and figures are keyed by paragraph index; the English and
// Spanish bodies have the same length and order. The lesson text itself stays
// in curriculum.js / curriculum_es.js and is never changed here: long
// paragraphs are only broken into shorter ones on screen.
// scripts/validate_visuals.js checks every entry.
(function () {
  'use strict';
  var DATA = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function T(pair, lang) { return Array.isArray(pair) ? (lang === 'es' ? pair[1] : pair[0]) : pair; }
  function words(s) { return s.split(/\s+/).filter(Boolean).length; }

  // A full stop after these does not end a sentence.
  var ABBR = /(?:\b(?:a\.\s?m|p\.\s?m|U\.S|EE\.\s?UU|vs|St|Ave|Dr|Mr|Mrs|Ms|Jr|No|Núm|Sec|Art|Sr|Sra|Ud|Uds|etc|approx|aprox|e\.g|i\.e)|\b[A-Z])\.$/;

  // Break a paragraph into short ones (about 30-60 words) at sentence ends.
  // No text is added, dropped or reordered.
  function split(text) {
    var src = String(text || '').trim();
    if (words(src) <= 65) return [src];
    var parts = src.split(/([.!?][”"’')]*\s+)(?=[“"‘'(¿¡]*[A-ZÁÉÍÓÚÑ0-9$])/);
    var sentences = [];
    for (var i = 0; i < parts.length; i += 2) {
      var s = (parts[i] + (parts[i + 1] || '')).trim();
      var prev = sentences[sentences.length - 1];
      if (prev && ABBR.test(prev)) sentences[sentences.length - 1] = prev + ' ' + s;
      else if (s) sentences.push(s);
    }
    var target = words(src) / Math.max(2, Math.round(words(src) / 48));
    var out = [], cur = '';
    sentences.forEach(function (s) {
      if (cur && words(cur) + words(s) / 2 > target) { out.push(cur); cur = s; }
      else cur = cur ? cur + ' ' + s : s;
    });
    if (cur) {
      if (out.length && words(cur) < 14) out[out.length - 1] += ' ' + cur;
      else out.push(cur);
    }
    return out;
  }

  function entry(id) { return DATA[id] || {}; }
  function heading(id, i, lang) {
    var s = (entry(id).s || []).filter(function (x) { return x.at === i; })[0];
    return s ? T(s.t, lang) : '';
  }
  function figures(id, i, lang) {
    var F = window.GLFigures;
    if (!F) return '';
    return (entry(id).f || []).filter(function (x) { return x.after === i && F.has(x.kind); })
      .map(function (x) { return F.render(x.kind, lang); }).join('');
  }
  // One body paragraph: heading (if a section starts here), text, figures.
  function para(id, i, text, lang) {
    var h = heading(id, i, lang);
    return (h ? '<h2 class="gl-sec-h">' + esc(h) + '</h2>' : '') +
      split(text).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + figures(id, i, lang);
  }
  // Key points with an icon each, picked from the English text so both
  // languages show the same icon.
  function keyPoints(kp, enKp) {
    return '<ul class="gl-kp">' + (kp || []).map(function (x, i) {
      var ic = window.GLFigures ? window.GLFigures.keyIcon((enKp || [])[i] || x) : { icon: 'light-bulb', c: 'gold' };
      return '<li><span class="ico-tile sm c-' + ic.c + '" data-icon="' + esc(ic.icon) + '" aria-hidden="true"></span><span>' + esc(x) + '</span></li>';
    }).join('') + '</ul>';
  }

  // Worked example and "what would you do" scenario at the end of a reading chapter.
  function worked(w, lang) {
    if (!w) return '';
    return '<section class="gl-block"><h2 class="gl-h">' + T(['Worked example', 'Ejemplo resuelto'], lang) + '</h2>' +
      '<p class="gl-setup">' + esc(w.setup) + '</p>' +
      split(w.walkthrough).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
  }
  function mini(s, lang) {
    if (!s) return '';
    return '<section class="gl-block" data-mini><h2 class="gl-h">' + T(['What would you do?', '¿Qué harías tú?'], lang) + '</h2>' +
      '<p>' + esc(s.prompt) + '</p>' +
      (s.options || []).map(function (o, i) { return '<button type="button" class="gl-opt" data-mi="' + i + '">' + esc(o) + '</button>'; }).join('') +
      '<p class="gl-say" aria-live="polite">' + T(['Pick an answer. You can try them all: this one isn’t graded.', 'Elige una respuesta. Puedes probar todas: esta no se califica.'], lang) + '</p></section>';
  }
  function wireMini(root, s) {
    var box = root.querySelector('[data-mini]');
    if (!box || !s) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mi]');
      if (!b) return;
      var i = +b.dataset.mi, right = i === s.correct, say = box.querySelector('.gl-say');
      b.classList.add(right ? 'right' : 'wrong');
      say.className = 'gl-say ' + (right ? 'good' : 'bad');
      say.textContent = (s.feedback && s.feedback[i] && s.feedback[i].body) || '';
    });
  }

  window.GLVisuals = {
    add: function (map) {
      Object.keys(map).forEach(function (id) {
        if (DATA[id]) throw new Error('visuals already defined: ' + id);
        DATA[id] = map[id];
      });
    },
    get: entry, ids: function () { return Object.keys(DATA); },
    split: split, para: para, keyPoints: keyPoints, worked: worked, mini: mini, wireMini: wireMini
  };
})();
