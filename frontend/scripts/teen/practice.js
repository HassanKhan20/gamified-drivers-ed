// Goodlane — practice rounds inside a teen lesson.
//
// Offered when a student has passed the knowledge check but still has chapter
// time left, and on module review pages. Three untimed rounds: match this
// chapter's ideas, match road signs, and who goes first at an all-way stop.
// Nothing is scored, saved or rewarded (16 TAC §84.501(b)): the rounds are
// review activity on the lesson page, so the normal chapter timer, idle pause
// and daily limit apply unchanged.
//
//   GLPractice.mount(el, { chapterIds: ['1.8'], lang, minutesLeft })   // finished early
//   GLPractice.mount(el, { chapterIds: [...], lang, review: true })    // module review
(function () {
  'use strict';

  // ---------- Pure logic (tested in tests/practice.test.js) ----------
  // Approaches clockwise: 0 top, 1 right, 2 bottom, 3 left. A driver coming
  // from the top heads down, so their right-hand side is the left approach.
  function rightOf(d) { return (d + 3) % 4; }
  // stops: {approach: rank}; a lower rank stopped earlier. Returns the legal
  // order, or null when a tie has no single answer (Transp. Code §545.151:
  // first to stop goes first; same time, yield to the vehicle on your right).
  function order(stops) {
    var left = Object.keys(stops).map(Number), out = [];
    while (left.length) {
      var first = Math.min.apply(null, left.map(function (d) { return stops[d]; }));
      var tied = left.filter(function (d) { return stops[d] === first; });
      var free = tied.filter(function (d) { return tied.indexOf(rightOf(d)) < 0; });
      if (free.length !== 1) return null;
      out.push(free[0]);
      left.splice(left.indexOf(free[0]), 1);
    }
    return out;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function randomStops() {
    for (;;) {
      var dirs = shuffle([0, 1, 2, 3]).slice(0, Math.random() < 0.4 ? 3 : 4), s = {};
      dirs.forEach(function (d) { s[d] = 1 + Math.floor(Math.random() * 3); });
      if (order(s)) return s;
    }
  }

  // ---------- Road signs ----------
  // g: drawing (figures.js helpers); a: what it looks like, for screen readers,
  // without giving the answer away; m: what it means.
  function signs() {
    var h = window.GLFigures.h, R = h.R, C = h.C, Ln = h.Ln, P = h.P, Poly = h.Poly, T = h.T;
    var ink = 'f-sign-line', DIAMOND = '60,6 114,60 60,114 6,60';
    function diamond(inner) { return Poly(DIAMOND, 'f-yellow f-sign-edge') + inner; }
    function work(inner) { return Poly(DIAMOND, 'f-orange f-sign-edge') + inner; }
    function slash(inner) {
      return R(8, 8, 104, 104, 'f-white f-sign-edge', 8) + inner +
        '<circle cx="60" cy="60" r="43" fill="none" stroke-width="8" class="f-danger-s"/>' +
        '<line x1="30" y1="30" x2="90" y2="90" stroke-width="8" class="f-danger-s"/>';
    }
    return [
      { g: h.octagon(60, 60, 56, 'f-red') + h.octagon(60, 60, 50, 'f-sign-inline') + T(60, 67, 'STOP', 'f-sign-inv'),
        a: ['Red sign with eight sides', 'Letrero rojo de ocho lados'],
        m: ['Come to a full stop, then go when it is clear', 'Detente por completo y avanza cuando esté libre'] },
      { g: Poly('6,14 114,14 60,108', 'f-red') + Poly('26,26 94,26 60,86', 'f-white') + T(60, 46, 'YIELD', 'f-sign-red'),
        a: ['Red and white triangle pointing down', 'Triángulo rojo y blanco con la punta hacia abajo'],
        m: ['Slow down and let others go first; stop if needed', 'Baja la velocidad y deja pasar primero; detente si hace falta'] },
      { g: R(8, 8, 104, 104, 'f-white f-sign-edge', 8) + C(60, 60, 44, 'f-red') + R(28, 52, 64, 16, 'f-white', 2),
        a: ['Red circle with a white bar', 'Círculo rojo con una barra blanca'],
        m: ['Do not enter this road or ramp', 'No entres a esta calle o rampa'] },
      { g: h.speedSign(55),
        a: ['White rectangle with the number 55', 'Rectángulo blanco con el número 55'],
        m: ['The fastest legal speed in good conditions', 'La velocidad legal más alta en buenas condiciones'] },
      { g: R(2, 36, 116, 48, 'f-black', 4) + Poly('8,60 26,44 26,50 112,50 112,70 26,70 26,76', 'f-white') + T(68, 64, 'ONE WAY', 'f-sign-s'),
        a: ['Black rectangle with a white arrow', 'Rectángulo negro con una flecha blanca'],
        m: ['All traffic moves only in the direction of the arrow', 'Todo el tráfico avanza solo en la dirección de la flecha'] },
      { g: slash(P('M76 92 L76 52 Q76 36 60 36 Q44 36 44 52 L44 70', ink) + Poly('44,88 34,68 54,68', 'f-black')),
        a: ['U-shaped arrow crossed out in red', 'Flecha en forma de U tachada en rojo'],
        m: ['No U-turns here', 'Aquí no se permiten vueltas en U'] },
      { g: slash(P('M72 92 L72 58 Q72 46 60 46 L50 46', ink) + Poly('32,46 52,36 52,56', 'f-black')),
        a: ['Left arrow crossed out in red', 'Flecha a la izquierda tachada en rojo'],
        m: ['No left turn here', 'Aquí no se permite dar vuelta a la izquierda'] },
      { g: Poly('60,6 112,50 112,112 8,112 8,50', 'f-ygreen f-sign-edge') + h.person(44, 78, 'f-black') + h.person(76, 78, 'f-black'),
        a: ['Five-sided sign with two people', 'Letrero de cinco lados con dos personas'],
        m: ['School zone or school crossing: watch for children', 'Zona o cruce escolar: cuidado con los niños'] },
      { g: C(60, 60, 52, 'f-yellow f-sign-edge') + Ln(24, 24, 96, 96, ink) + Ln(96, 24, 24, 96, ink) + T(26, 67, 'R', 'f-sign-n2') + T(94, 67, 'R', 'f-sign-n2'),
        a: ['Round yellow sign with an X and two letters R', 'Letrero amarillo redondo con una X y dos letras R'],
        m: ['Railroad crossing ahead: slow, look and listen', 'Cruce de tren adelante: baja la velocidad, mira y escucha'] },
      { g: diamond(Ln(52, 96, 52, 34, ink) + Poly('52,18 42,36 62,36', 'f-black') + P('M80 92 Q80 70 55 58', ink)),
        a: ['Yellow diamond: a side line joins a straight arrow', 'Rombo amarillo: una línea lateral se une a una flecha recta'],
        m: ['Traffic merges from the right ahead', 'Más adelante se incorpora tráfico por la derecha'] },
      { g: diamond(R(48, 26, 24, 68, 'f-black', 5) + C(60, 39, 8, 'f-red') + C(60, 60, 8, 'f-yellow') + C(60, 81, 8, 'f-lgreen')),
        a: ['Yellow diamond with a three-color light', 'Rombo amarillo con un semáforo de tres colores'],
        m: ['Traffic signal ahead: be ready to stop', 'Semáforo adelante: prepárate para detenerte'] },
      { g: diamond(P('M50 96 L50 74 Q50 60 62 52 Q70 46 70 36', ink) + Poly('70,20 60,38 80,38', 'f-black')),
        a: ['Yellow diamond with an arrow that bends right', 'Rombo amarillo con una flecha que se curva a la derecha'],
        m: ['Curve to the right ahead: slow before it', 'Curva a la derecha adelante: baja la velocidad antes'] },
      { g: diamond(C(62, 32, 7, 'f-black') + P('M62 42 L60 64 L50 86 M60 64 L70 86 M62 48 L48 60 M62 48 L74 60', ink)),
        a: ['Yellow diamond with a person walking', 'Rombo amarillo con una persona caminando'],
        m: ['People may be crossing on foot ahead', 'Puede haber personas cruzando a pie adelante'] },
      { g: diamond(Ln(76, 90, 76, 44, ink) + Poly('76,28 66,46 86,46', 'f-black') + Ln(46, 30, 46, 76, ink) + Poly('46,92 36,74 56,74', 'f-black')),
        a: ['Yellow diamond with one arrow up and one arrow down', 'Rombo amarillo con una flecha hacia arriba y otra hacia abajo'],
        m: ['Two-way traffic ahead: keep right', 'Tráfico en ambos sentidos adelante: mantente a la derecha'] },
      { g: work(C(48, 34, 7, 'f-black') + P('M48 44 L52 64 L42 86 M52 64 L62 86 M48 50 L68 64', ink) + Poly('68,86 92,86 80,70', 'f-black')),
        a: ['Orange diamond with a person digging', 'Rombo naranja con una persona excavando'],
        m: ['Work zone ahead: slow down and watch for workers', 'Zona de trabajo adelante: baja la velocidad y cuida a los trabajadores'] },
      { g: Poly('6,20 6,100 116,60', 'f-yellow f-sign-edge') + T(34, 50, 'NO', 'f-sign-s') + T(40, 64, 'PASSING', 'f-sign-xs') + T(34, 77, 'ZONE', 'f-sign-xs'),
        a: ['Yellow pennant pointing right', 'Banderín amarillo con la punta a la derecha'],
        m: ['A stretch where you may not pass begins here', 'Aquí empieza un tramo donde no puedes rebasar'] },
      { g: R(8, 8, 104, 104, 'f-blue', 10) + R(34, 28, 14, 64, 'f-white') + R(72, 28, 14, 64, 'f-white') + R(34, 53, 52, 14, 'f-white'),
        a: ['Blue square with a white letter H', 'Cuadro azul con una letra H blanca'],
        m: ['Hospital nearby', 'Hay un hospital cerca'] },
      { g: R(4, 26, 112, 68, 'f-green', 8) + R(8, 30, 104, 60, 'f-sign-inline', 6) + T(46, 66, 'EXIT', 'f-sign-inv2') + Ln(78, 76, 94, 52, 'f-sign-inline') + Poly('102,40 86,48 98,58', 'f-white'),
        a: ['Green rectangle with an arrow', 'Rectángulo verde con una flecha'],
        m: ['Where to leave the highway', 'Por dónde salir de la autopista'] }
    ];
  }

  // ---------- UI ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function mount(el, opts) {
    var lang = opts.lang === 'es' ? 'es' : 'en';
    function T(en, es) { return lang === 'es' ? es : en; }
    function P(pair) { return lang === 'es' ? pair[1] : pair[0]; }
    var pairs = [];
    (opts.chapterIds || []).forEach(function (id) { pairs = pairs.concat((window.GLVisuals && window.GLVisuals.get(id).m) || []); });

    var mins = Math.max(1, Math.round(opts.minutesLeft || 1));
    var title = opts.review ? T('Practice before the test', 'Practica antes de la prueba') : T('You finished early. Want to practice?', 'Terminaste antes. ¿Quieres practicar?');
    var intro = opts.review
      ? T('Quick rounds on this module. No grade and no time limit.', 'Rondas rápidas de este módulo. Sin calificación y sin límite de tiempo.')
      : (mins === 1 ? T('About 1 minute is left on this chapter.', 'Falta cerca de 1 minuto en este capítulo.')
                    : T('About ' + mins + ' minutes are left on this chapter.', 'Faltan unos ' + mins + ' minutos en este capítulo.')) + ' ' +
        T('The clock keeps counting while you practice. No grade, no time limit. You can also go back over the lesson.',
          'El reloj sigue contando mientras practicas. Sin calificación ni límite de tiempo. También puedes repasar la lección.');
    function tab(round, label) { return '<button type="button" class="gl-tab" data-round="' + round + '" aria-pressed="false">' + esc(label) + '</button>'; }
    el.hidden = false;
    el.setAttribute('data-no-i18n', '1'); // texts here are already in the student's language
    el.innerHTML = '<section class="gl-block gl-practice" aria-labelledby="glPracH"><h2 class="gl-h" id="glPracH">' + esc(title) + '</h2><p>' + esc(intro) + '</p>' +
      '<div class="gl-tabs">' +
      (pairs.length >= 3 ? tab('match', opts.review ? T('Match this module', 'Une las ideas del módulo') : T('Match this chapter', 'Une las ideas del capítulo')) : '') +
      tab('signs', T('Road signs', 'Señales de tránsito')) + tab('first', T('Who goes first?', '¿Quién pasa primero?')) +
      '</div><div data-stage></div><p class="gl-say" role="status"></p></section>';
    var stage = el.querySelector('[data-stage]'), say = el.querySelector('.gl-say');
    function tell(text, kind) { say.className = 'gl-say' + (kind ? ' ' + kind : ''); say.textContent = text; }

    el.querySelectorAll('[data-round]').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('[data-round]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        start(b.dataset.round);
      });
    });
    function start(kind) { if (kind === 'first') first(); else match(kind); }
    function again(kind) {
      var p = document.createElement('p'), b = document.createElement('button');
      p.className = 'gl-again';
      b.type = 'button'; b.className = 'btn btn-secondary'; b.textContent = T('New round', 'Otra ronda');
      b.addEventListener('click', function () {
        start(kind);
        var f = stage.querySelector('button, [role="button"]');
        if (f) f.focus({ preventScroll: true });
      });
      p.appendChild(b); stage.appendChild(p); b.focus({ preventScroll: true });
    }

    // Tap one on the left, then its partner on the right (either order works).
    function match(kind) {
      var isSigns = kind === 'signs';
      var items = isSigns
        ? shuffle(signs()).slice(0, 6).map(function (s) { return { l: '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + s.g + '</svg>', a: P(s.a), r: P(s.m) }; })
        : shuffle(pairs).slice(0, 6).map(function (p) { return { l: esc(P(p[0])), r: P(p[1]) }; });
      var idx = items.map(function (_, i) { return i; });
      function btn(side, i, inner) {
        return '<button type="button" class="gl-opt" aria-pressed="false" data-side="' + side + '" data-k="' + i + '"' +
          (side === 'l' && items[i].a ? ' aria-label="' + esc(items[i].a) + '"' : '') + '>' + inner + '</button>';
      }
      stage.innerHTML = '<div class="gl-match"><div' + (isSigns ? ' class="gl-signs"' : '') + '>' +
        shuffle(idx).map(function (i) { return btn('l', i, items[i].l); }).join('') + '</div><div>' +
        shuffle(idx).map(function (i) { return btn('r', i, esc(items[i].r)); }).join('') + '</div></div>';
      tell(isSigns ? T('Tap a sign, then what it means.', 'Toca una señal y luego lo que significa.')
                   : T('Tap one on the left, then its match on the right.', 'Toca una de la izquierda y luego su pareja de la derecha.'));
      var sel = null, done = 0;
      stage.querySelectorAll('.gl-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          stage.querySelectorAll('.wrong').forEach(function (x) { x.classList.remove('wrong'); });
          if (sel === b) { b.setAttribute('aria-pressed', 'false'); sel = null; return; }
          if (!sel || sel.dataset.side === b.dataset.side) {
            if (sel) sel.setAttribute('aria-pressed', 'false');
            sel = b; b.setAttribute('aria-pressed', 'true');
            return;
          }
          var a = sel; sel = null;
          a.setAttribute('aria-pressed', 'false');
          if (a.dataset.k !== b.dataset.k) {
            [a, b].forEach(function (x) { x.classList.add('wrong'); });
            tell(T('Those two don’t go together. Try again.', 'Esas dos no van juntas. Intenta de nuevo.'), 'bad');
            return;
          }
          [a, b].forEach(function (x) { x.classList.add('right'); x.disabled = true; });
          done += 1;
          if (done === items.length) { tell(T('All matched.', 'Todas unidas.'), 'good'); again(kind); return; }
          tell(T('That’s a match.', 'Correcto.'), 'good');
          var nx = stage.querySelector('[data-side="l"]:not(:disabled)');
          if (nx) nx.focus({ preventScroll: true });
        });
      });
    }

    // Tap the cars in the order they may legally go.
    function first() {
      var h = window.GLFigures.h, stops = randomStops(), seq = order(stops), picked = [];
      // car x, y, heading; label x, y
      var WHERE = [[215, 78, 180, 108, 40], [342, 155, -90, 400, 60], [265, 284, 0, 370, 290], [138, 206, 90, 82, 266]];
      var NAME = ['A', 'B', 'C', 'D'], NTH = [T('1st', '1.º'), T('2nd', '2.º'), T('3rd', '3.º')];
      var ds = Object.keys(stops).map(Number);
      var ranks = ds.map(function (d) { return stops[d]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
      function label(d) {
        var tie = ds.filter(function (x) { return stops[x] === stops[d]; }).length > 1;
        return [T('Car ', 'Carro ') + NAME[d], T('Stopped ', 'Paró ') + NTH[ranks.indexOf(stops[d])]].concat(tie ? [T('(same time)', '(a la vez)')] : []);
      }
      stage.innerHTML = '<svg class="gl-row-scene" viewBox="0 0 480 360" role="group" aria-label="' + esc(T('All-way stop seen from above', 'Alto en todas direcciones visto desde arriba')) + '">' +
        h.xroads(true) + ds.map(function (d) {
          var w = WHERE[d];
          return '<g role="button" tabindex="0" data-d="' + d + '" aria-label="' + esc(label(d).join(', ')) + '">' +
            h.T(w[3], w[4], label(d), 'f-t f-tb') + h.car(w[0], w[1], w[2], 'f-car', 1.1) +
            '<rect class="hit" x="' + (w[0] - 32) + '" y="' + (w[1] - 32) + '" width="64" height="64" rx="12"/></g>';
        }).join('') + '</svg>';
      tell(T('Tap the cars in the order they go. All of them are driving straight.', 'Toca los carros en el orden en que pasan. Todos siguen derecho.'));
      function pick(g) {
        var d = +g.dataset.d, want = seq[picked.length];
        if (picked.indexOf(d) >= 0 || want === undefined) return;
        if (d !== want) {
          tell(stops[want] < stops[d]
            ? T('Car ' + NAME[d] + ' stopped later. First to stop goes first.', 'El carro ' + NAME[d] + ' paró después. El primero en parar pasa primero.')
            : T('Car ' + NAME[d] + ' stopped at the same time as the car on its right, so it has to wait for that car.',
                'El carro ' + NAME[d] + ' paró a la vez que el carro a su derecha, así que tiene que esperar a ese carro.'), 'bad');
          return;
        }
        picked.push(d);
        var w = WHERE[d];
        g.insertAdjacentHTML('beforeend', h.C(w[0], w[1], 15, 'num') + h.T(w[0], w[1] + 5, String(picked.length), 'f-t f-tb f-on-road'));
        g.setAttribute('aria-disabled', 'true');
        if (picked.length < seq.length) { tell(T('Yes. Who’s next?', 'Sí. ¿Quién sigue?'), 'good'); return; }
        tell(T('Right order: ', 'Orden correcto: ') + seq.map(function (x) { return NAME[x]; }).join(', ') +
          T('. First to stop goes first. On a tie, yield to the car on your right.', '. El primero en parar pasa primero. Si hay empate, cede el paso al carro de tu derecha.'), 'good');
        again('first');
      }
      stage.querySelectorAll('g[data-d]').forEach(function (g) {
        g.addEventListener('click', function () { pick(g); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } });
      });
    }
  }

  var api = { mount: mount, order: order, rightOf: rightOf, randomStops: randomStops, signs: signs };
  if (typeof window !== 'undefined') window.GLPractice = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
