// APEX Loop Player — renders a reading or scenario chapter as a sequence of
// one-idea "beats" with interleaved knowledge checks, instant feedback, a
// worked example, a branching mini-scenario, and a recap.
//
// Knowledge checks are formative (feedback allowed; 70 % gates the chapter on
// the server). Checkpoint chapters are NOT rendered here any more: their old
// client-side exam[] is retired, and lesson.html renders the checkpoint as the
// entry point to the server-graded module assessment (assessment.html).
//
// LANGUAGE: the player renders its OWN chrome from a lang-keyed LABELS table and
// marks its mount with data-no-i18n so the global DOM-walking translator leaves
// it alone. The caller passes the current language via opts.lang ('en'|'es').
// Content (body/quiz/etc.) is already in the right language via the curriculum
// overlay before it reaches the player.
//
// Usage (classic script): window.APEX_LOOP.play(chapter, mountEl, {
//   lang: 'en'|'es', onFinish: fn(), onAttempt: fn(questionKey, correct), masteryThreshold: 0.7,
//   onBeat: fn(isLast),          // after every step change
//   startAtQuestions: true       // open at the first knowledge check (retry after < 70 %)
// });
// Section headings, short paragraphs and figures come from scripts/teen/visuals.js.
(function () {
  function esc(s) { return String(s == null ? '' : s); }

  var LABELS = {
    en: {
      learn: 'LEARN', quickCheck: 'KNOWLEDGE CHECK', worked: 'WORKED EXAMPLE', theRule: 'THE RULE',
      recap: 'RECAP', youDecide: 'YOU DECIDE', checkpoint: 'CHECKPOINT', result: 'RESULT',
      cont: 'Continue →', back: '← Back', finish: 'Finish ✓', start: 'Start →',
      hintRead: 'Read, then continue', hintPick: 'Pick an answer', hintDefensive: 'Pick the defensive move',
      lockThese: 'Key points', allDone: 'That is the end of this chapter. Finish to save it.', setup: 'Setup.', correctMark: '✓ Correct',
    },
    es: {
      learn: 'APRENDE', quickCheck: 'COMPROBACIÓN DE CONOCIMIENTOS', worked: 'EJEMPLO RESUELTO', theRule: 'LA REGLA',
      recap: 'RESUMEN', youDecide: 'TÚ DECIDES', checkpoint: 'PUNTO DE CONTROL', result: 'RESULTADO',
      cont: 'Continuar →', back: '← Atrás', finish: 'Terminar ✓', start: 'Comenzar →',
      hintRead: 'Lee y continúa', hintPick: 'Elige una respuesta', hintDefensive: 'Elige la decisión defensiva',
      lockThese: 'Puntos clave', allDone: 'Aquí termina este capítulo. Presiona Terminar para guardarlo.', setup: 'Situación.', correctMark: '✓ Correcto',
    },
  };

  function buildBeats(ch) {
    var beats = [];
    if (ch.type === 'reading') {
      var body = ch.body || [], quiz = ch.quiz || [];
      var everyN = body.length > 0 ? Math.max(1, Math.round(body.length / Math.max(1, quiz.length))) : 1;
      var qi = 0;
      body.forEach(function (p, i) {
        beats.push({ kind: 'teach', text: p, i: i });
        if (qi < quiz.length && ((i + 1) % everyN === 0)) { beats.push({ kind: 'check', q: quiz[qi], key: ch.id + ':' + qi }); qi++; }
      });
      while (qi < quiz.length) { beats.push({ kind: 'check', q: quiz[qi], key: ch.id + ':' + qi }); qi++; }
      if (ch.worked) beats.push({ kind: 'worked', w: ch.worked });
      if (ch.miniScenario) beats.push({ kind: 'mini', s: ch.miniScenario, key: ch.id + ':m' });
      beats.push({ kind: 'recap', kp: ch.keyPoints || [] });
    } else if (ch.type === 'scenario') {
      (ch.body || []).forEach(function (p, i) { beats.push({ kind: 'teach', text: p, i: i }); });
      beats.push({ kind: 'decision', ch: ch });
      if (ch.rule) beats.push({ kind: 'rule', rule: ch.rule });
      (ch.quiz || []).forEach(function (q, i) { beats.push({ kind: 'check', q: q, key: ch.id + ':' + i }); });
      beats.push({ kind: 'recap', kp: ch.keyPoints || [] });
    }
    // ch.type === 'checkpoint': no beats. Its exam[] is never graded or shown.
    return beats;
  }

  function play(chapter, mount, opts) {
    opts = opts || {};
    var onFinish = opts.onFinish || function () {};
    var onAttempt = opts.onAttempt || function () {};
    var onBeat = opts.onBeat || function () {};
    var mastery = opts.masteryThreshold || 0.70;
    var L = LABELS[opts.lang === 'es' ? 'es' : 'en'];
    var beats = buildBeats(chapter);
    var idx = 0, answered = {};
    if (opts.startAtQuestions) idx = Math.max(0, beats.findIndex(function (b) { return b.kind === 'check'; }));

    injectStyles();
    mount.setAttribute('data-no-i18n', '1'); // keep the global DOM translator out of the player
    mount.innerHTML =
      '<div class="lp-bar"><div class="lp-fill" id="lpFill"></div></div>' +
      '<div class="lp-kicker" id="lpKicker"></div>' +
      '<div class="lp-card" id="lpCard"></div>' +
      '<div class="lp-nav">' +
        '<button class="btn btn-secondary" id="lpPrev">' + esc(L.back) + '</button>' +
        '<span class="lp-hint" id="lpHint"></span>' +
        '<button class="btn btn-primary" id="lpNext">' + esc(L.cont) + '</button>' +
      '</div><div id="lpPractice" hidden></div>';

    var card = mount.querySelector('#lpCard');
    var fill = mount.querySelector('#lpFill');
    var kicker = mount.querySelector('#lpKicker');
    var nextB = mount.querySelector('#lpNext');
    var prevB = mount.querySelector('#lpPrev');
    var hint = mount.querySelector('#lpHint');

    nextB.onclick = function () { go(1); };
    prevB.onclick = function () { go(-1); };
    function setNext(on, label) { nextB.disabled = !on; if (label) nextB.textContent = label; }
    function needsAnswer(b) { return b && (b.kind === 'check' || b.kind === 'mini' || b.kind === 'decision'); }

    function go(d) {
      var b = beats[idx];
      if (d > 0 && needsAnswer(b) && answered[idx] === undefined) return;
      if (d > 0 && idx === beats.length - 1) { onFinish(); return; }
      idx = Math.max(0, Math.min(beats.length - 1, idx + d));
      render();
      if (mount.scrollIntoView) mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function render() {
      var b = beats[idx];
      fill.style.width = Math.round(idx / (beats.length - 1) * 100) + '%';
      prevB.style.visibility = idx === 0 ? 'hidden' : 'visible';
      var last = idx === beats.length - 1;
      nextB.textContent = last ? L.finish : L.cont;
      nextB.dataset.last = last ? '1' : '';
      hint.textContent = '';
      if (b.kind === 'teach') renderTeach(b);
      else if (b.kind === 'check') renderCheck(b);
      else if (b.kind === 'worked') renderWorked(b);
      else if (b.kind === 'mini') renderMini(b);
      else if (b.kind === 'decision') renderDecision(b);
      else if (b.kind === 'rule') renderRule(b);
      else if (b.kind === 'recap') renderRecap(b);
      onBeat(last);
    }

    function renderTeach(b) {
      kicker.className = 'lp-kicker teach'; kicker.textContent = L.learn + ' · ' + (idx + 1) + ' / ' + beats.length;
      card.innerHTML = '<div class="lp-teach">' + (window.GLVisuals ? GLVisuals.para(chapter.id, b.i, b.text, opts.lang) : '<p>' + esc(b.text) + '</p>') + '</div>';
      setNext(true); hint.textContent = L.hintRead;
    }
    function renderWorked(b) {
      kicker.className = 'lp-kicker worked'; kicker.textContent = L.worked;
      card.innerHTML = '<div class="lp-worked"><b>' + esc(L.setup) + '</b> ' + esc(b.w.setup) + '</div><div class="lp-teach">' + esc(b.w.walkthrough) + '</div>';
      setNext(true);
    }
    function renderRule(b) {
      kicker.className = 'lp-kicker worked'; kicker.textContent = L.theRule;
      card.innerHTML = '<div class="lp-rule"><span class="lp-tag">' + esc(b.rule.tag || 'RULE') + '</span>' +
        '<h3>' + esc(b.rule.title || '') + '</h3><p>' + esc(b.rule.body || '') + '</p>' +
        (b.rule.stat ? '<div class="lp-stat"><div class="lp-statnum">' + esc(b.rule.stat.num) + '</div><div>' + esc(b.rule.stat.body) + '</div></div>' : '') + '</div>';
      setNext(true);
    }
    function renderRecap(b) {
      kicker.className = 'lp-kicker recap'; kicker.textContent = L.recap;
      // Icons are picked from the English text, so both languages show the same ones.
      var en = window.APEX_CURRICULUM && APEX_CURRICULUM.byId(chapter.id);
      card.innerHTML = (b.kp || []).length
        ? '<p class="lp-q">' + esc(L.lockThese) + '</p>' + (window.GLVisuals ? GLVisuals.keyPoints(b.kp, en && en.keyPoints)
            : '<ul>' + b.kp.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>')
        : '<p class="lp-teach">' + esc(L.allDone) + '</p>';
      setNext(true, L.finish);
    }
    function renderCheck(b) { renderChoiceQuestion(b.q.q, b.q.options, b.q.correct, function (i) { return b.q.why; }, L.quickCheck, 'check', b.key); }
    function renderMini(b) { renderChoiceQuestion(b.s.prompt, b.s.options, b.s.correct, function (i) { return (b.s.feedback && b.s.feedback[i] ? b.s.feedback[i].body : ''); }, L.youDecide, 'scenario', b.key); }

    function renderDecision(b) {
      var c = b.ch; kicker.className = 'lp-kicker scenario'; kicker.textContent = L.youDecide;
      var scene = c.scene || {}, opts2 = c.options || [], prior = answered[idx];
      card.innerHTML = (scene.tag ? '<span class="lp-tag">' + esc(scene.tag) + '</span>' : '') +
        '<p class="lp-q">' + esc(scene.description || '') + '</p>' +
        '<div id="lpOpts">' + opts2.map(function (o) { return '<button class="lp-opt" data-letter="' + o.letter + '">' + o.letter + '. ' + esc(o.text) + '</button>'; }).join('') + '</div>' +
        '<div class="lp-fb" id="lpFb"></div>';
      var buttons = Array.prototype.slice.call(card.querySelectorAll('.lp-opt'));
      function show(letter) {
        var cons = (c.consequences || {})[letter] || {};
        var good = cons.good === true || letter === c.correct;
        buttons.forEach(function (x) {
          x.disabled = true;
          if (x.dataset.letter === letter) x.classList.add(good ? 'right' : 'wrong');
          else if (!good && x.dataset.letter === c.correct) x.classList.add('right');
        });
        var fb = card.querySelector('#lpFb'); fb.className = 'lp-fb show ' + (good ? 'good' : 'bad');
        fb.innerHTML = '<strong>' + esc(cons.title || '') + '</strong><br>' + esc(cons.body || '');
        return good;
      }
      buttons.forEach(function (btn) {
        btn.onclick = function () {
          if (answered[idx] !== undefined) return;
          answered[idx] = btn.dataset.letter;
          onAttempt(chapter.id + ':decision', show(btn.dataset.letter)); setNext(true, L.cont);
        };
      });
      if (prior !== undefined) show(prior);
      setNext(prior !== undefined); hint.textContent = prior === undefined ? L.hintDefensive : '';
    }

    function recordGraded(key, choice) {
      if (key && /:\d+$/.test(key) && window.APEX_API && APEX_API.recordAnswer) APEX_API.recordAnswer(key, choice);
    }

    function renderChoiceQuestion(q, options, correct, whyFor, kickerLabel, kickerClass, key) {
      kicker.className = 'lp-kicker ' + kickerClass; kicker.textContent = kickerLabel;
      var prior = answered[idx];
      card.innerHTML = '<p class="lp-q">' + esc(q) + '</p>' +
        '<div id="lpOpts">' + options.map(function (o, i) { return '<button class="lp-opt" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="lp-fb" id="lpFb"></div>';
      var buttons = Array.prototype.slice.call(card.querySelectorAll('.lp-opt'));
      function show(i) {
        var right = i === correct;
        buttons.forEach(function (x) { x.disabled = true; });
        buttons[i].classList.add(right ? 'right' : 'wrong');
        if (!right) buttons[correct].classList.add('right');
        var fb = card.querySelector('#lpFb'); fb.className = 'lp-fb show ' + (right ? 'good' : 'bad');
        fb.innerHTML = (right ? '✓ ' : '✗ ') + esc(whyFor(i));
        return right;
      }
      buttons.forEach(function (btn) {
        btn.onclick = function () {
          if (answered[idx] !== undefined) return;
          var i = parseInt(btn.dataset.i, 10); answered[idx] = i;
          var right = show(i);
          if (key) onAttempt(key, right); recordGraded(key, i); setNext(true, L.cont);
        };
      });
      if (prior !== undefined) show(prior);
      setNext(prior !== undefined); hint.textContent = prior === undefined ? L.hintPick : '';
    }

    // Checkpoints have no beats (lesson.html renders them as the module-test
    // entry instead). Never index into an empty list.
    if (!beats.length) return false;
    render();
    return true;
  }

  function injectStyles() {
    if (document.getElementById('lp-styles')) return;
    var s = document.createElement('style'); s.id = 'lp-styles';
    s.textContent = [
      '.lp-bar{height:8px;background:var(--bg-3);border-radius:999px;overflow:hidden;margin:6px 0 18px;}',
      '.lp-fill{height:100%;width:0;background:var(--signal-soft);border-radius:999px;transition:width .4s cubic-bezier(.16,1,.3,1);}',
      '.lp-kicker{font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;margin-bottom:10px;color:var(--signal-deep);}',
      '.lp-kicker.check{color:var(--warn);}.lp-kicker.scenario{color:var(--cat-purple);}.lp-kicker.recap{color:var(--ink-500);}',
      '.lp-card{background:var(--bg-2);border:1px solid var(--hairline);border-radius:var(--radius-card);padding:24px;min-height:160px;box-shadow:var(--shadow-sm);}',
      '.lp-teach{font-size:17.5px;line-height:1.7;color:var(--ink-100);}',
      '.lp-teach p{margin:0 0 16px;}.lp-teach > :last-child{margin-bottom:0;}',
      '.lp-q{font-size:18px;font-weight:700;line-height:1.45;margin:0 0 16px;}',
      '.lp-opt{display:block;width:100%;text-align:left;padding:13px 16px;margin:8px 0;border:1px solid var(--hairline);border-radius:16px;background:var(--bg-2);cursor:pointer;font:inherit;font-size:15px;line-height:1.45;color:var(--ink-100);}',
      '.lp-opt:hover:not(:disabled){border-color:var(--signal);background:var(--signal-bg);}.lp-opt:disabled{cursor:default;}',
      '.lp-opt:focus-visible{outline:none;border-color:var(--signal);box-shadow:0 0 0 3px var(--signal-glow);}',
      '.lp-opt.right{border-color:var(--signal);background:var(--signal-bg);color:var(--signal-deep);font-weight:700;}.lp-opt.wrong{border-color:var(--danger);background:var(--ember-50);color:var(--danger);}',
      '.lp-fb{margin-top:14px;padding:14px 16px;border-radius:14px;font-size:15px;line-height:1.55;display:none;}',
      '.lp-fb.show{display:block;}.lp-fb.good{background:var(--signal-bg);color:var(--signal-deep);}.lp-fb.bad{background:var(--ember-50);color:var(--danger);}',
      '.lp-worked{background:var(--bg-3);border-radius:14px;padding:15px;margin-bottom:14px;font-size:15px;line-height:1.55;}',
      '.lp-rule{font-size:16px;line-height:1.6;}.lp-rule p{margin:0;}',
      '.lp-tag{display:inline-block;background:var(--signal-bg);color:var(--signal-deep);padding:4px 10px;border-radius:8px;font-size:11px;font-weight:700;letter-spacing:.1em;margin-bottom:10px;}',
      '.lp-rule h3{margin:6px 0 8px;font-size:20px;font-weight:800;letter-spacing:-.02em;}.lp-stat{display:flex;gap:14px;align-items:center;background:var(--bg-3);border-radius:14px;padding:14px;margin-top:14px;font-size:15px;}',
      '.lp-statnum{font-size:26px;font-weight:800;color:var(--signal-deep);}',
      '.lp-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px;}',
      '.lp-hint{font-size:13px;color:var(--ink-500);}.lp-nav .btn:disabled{opacity:.5;cursor:not-allowed;}',
    ].join('\n');
    document.head.appendChild(s);
  }

  window.APEX_LOOP = { play: play };
})();
