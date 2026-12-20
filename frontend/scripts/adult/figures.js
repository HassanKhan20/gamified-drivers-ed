// Goodlane — adult course figures (diagrams inside the lessons).
//
// Unit files list figures per chapter, language-neutral:
//   figures: [{after: <body paragraph index>, kind: "following-distance"}]
// adult-read.html calls GLFigures.render(kind, lang) after that paragraph.
//
// Every figure is drawn here by hand: inline SVG for road scenes, HTML for step
// lists, penalty ladders and number cards. Colours come only from CSS classes
// (.f-* / .fg-*) defined in styles/figures.css on top of the app.css tokens, so no
// colour value lives in this file. Each SVG has role="img" plus a bilingual
// aria-label and <title>; every figure has a real-text bilingual caption.
// Facts here repeat the chapter text — change both together.
(function () {
  'use strict';

  var L = 'en';
  function t(en, es) { return L === 'es' ? es : en; }
  function pick(v) { return Array.isArray(v) ? t(v[0], v[1]) : v; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- SVG helpers ----------
  function svg(w, h, label, inner, cls) {
    return '<svg class="fg-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' +
      esc(label) + '" focusable="false"><title>' + esc(label) + '</title>' + inner + '</svg>';
  }
  function R(x, y, w, h, cls, rx) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' class="' + cls + '"/>';
  }
  function C(cx, cy, r, cls) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="' + cls + '"/>'; }
  function Ln(x1, y1, x2, y2, cls) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>'; }
  function P(d, cls) { return '<path d="' + d + '" class="' + cls + '"/>'; }
  function Poly(pts, cls) { return '<polygon points="' + pts + '" class="' + cls + '"/>'; }
  // Text; `s` may be an array of lines.
  function T(x, y, s, cls, anchor) {
    var lines = Array.isArray(s) ? s : [s];
    var out = '<text x="' + x + '" y="' + y + '" class="' + (cls || 'f-t') + '" text-anchor="' + (anchor || 'middle') + '">';
    lines.forEach(function (ln, i) {
      out += i === 0 ? '<tspan>' + esc(ln) + '</tspan>' : '<tspan x="' + x + '" dy="1.25em">' + esc(ln) + '</tspan>';
    });
    return out + '</text>';
  }
  // Arrowhead at (x, y) pointing along angle a (degrees, 0 = right, 90 = down).
  function head(x, y, a, cls, s) {
    s = s || 11;
    var r = a * Math.PI / 180, bx = x - s * Math.cos(r), by = y - s * Math.sin(r);
    var px = Math.sin(r) * s * 0.55, py = -Math.cos(r) * s * 0.55;
    return Poly(x + ',' + y + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1), cls || 'f-acc');
  }
  function arrow(x1, y1, x2, y2, lineCls, headCls) {
    var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return Ln(x1, y1, x2, y2, lineCls || 'f-path') + head(x2, y2, a, headCls);
  }
  // Top-down car centred at (x, y). d = heading in degrees (0 = up, 90 = right).
  function car(x, y, d, cls, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + d + ') scale(' + s + ')">' +
      R(-13, -23, 26, 46, cls, 7) + R(-10, -13, 20, 9, 'f-glass', 2) + R(-10, 13, 20, 5, 'f-glass', 2) + '</g>';
  }
  function octagon(cx, cy, r, cls) {
    var pts = [];
    for (var i = 0; i < 8; i++) {
      var a = (22.5 + 45 * i) * Math.PI / 180;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return Poly(pts.join(' '), cls);
  }
  function person(x, y, cls) { return C(x, y - 13, 6, cls) + R(x - 6, y - 5, 12, 18, cls, 5); }
  function bracket(x1, x2, y, label) {
    return Ln(x1, y, x2, y, 'f-brk') + Ln(x1, y - 7, x1, y + 7, 'f-brk') + Ln(x2, y - 7, x2, y + 7, 'f-brk') +
      (label ? T((x1 + x2) / 2, y + 24, label, 'f-t f-tb') : '');
  }
  function rays(cx, cy, r1, r2, cls) {
    var out = '';
    for (var i = 0; i < 8; i++) {
      var a = (i * 45) * Math.PI / 180;
      out += Ln((cx + r1 * Math.cos(a)).toFixed(1), (cy + r1 * Math.sin(a)).toFixed(1),
                (cx + r2 * Math.cos(a)).toFixed(1), (cy + r2 * Math.sin(a)).toFixed(1), cls);
    }
    return out;
  }

  // ---------- HTML templates ----------
  // steps: numbered, each with a colour icon tile.
  function steps(items) {
    return '<ol class="fg-steps">' + items.map(function (it) {
      return '<li><span class="ico-tile sm c-' + (it.c || 'green') + '" data-icon="' + it.icon + '" aria-hidden="true"></span>' +
        '<div><b>' + esc(pick(it.h)) + '</b>' + (it.d ? '<span>' + esc(pick(it.d)) + '</span>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  // grid: unordered cards with icon tiles.
  function grid(items) {
    return '<ul class="fg-grid">' + items.map(function (it) {
      return '<li><span class="ico-tile c-' + (it.c || 'green') + '" data-icon="' + it.icon + '" aria-hidden="true"></span>' +
        '<div><b>' + esc(pick(it.h)) + '</b>' + (it.d ? '<span>' + esc(pick(it.d)) + '</span>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  // ladder: penalties that grow, mildest first.
  function ladder(items) {
    return '<ol class="fg-ladder">' + items.map(function (it, i) {
      var lvl = Math.min(3, Math.round(i * 3 / Math.max(1, items.length - 1)));
      return '<li class="lv' + lvl + '"><span class="fg-badge">' + esc(pick(it.lvl)) + '</span>' +
        '<div><b>' + esc(pick(it.h)) + '</b>' + (it.d ? '<span>' + esc(pick(it.d)) + '</span>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  // stats: big value + label.
  function stats(items) {
    return '<ul class="fg-stats">' + items.map(function (it) {
      return '<li><b>' + esc(pick(it.v)) + '</b><span>' + esc(pick(it.h)) + '</span>' +
        (it.d ? '<small>' + esc(pick(it.d)) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  // cards: small SVG + heading + text. it.g = function returning inner SVG; it.vb = [w, h].
  function cards(items, cls) {
    return '<ul class="fg-cards' + (cls ? ' ' + cls : '') + '">' + items.map(function (it) {
      var vb = it.vb || [120, 120];
      return '<li>' + svg(vb[0], vb[1], pick(it.h) + (it.d ? ': ' + pick(it.d) : ''), it.g()) +
        '<b>' + esc(pick(it.h)) + '</b>' + (it.d ? '<span>' + esc(pick(it.d)) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  // ---------- Small sign/signal drawings used by several figures ----------
  function signalHead(lit, opts) { // lit: 'r' | 'y' | 'g' | null ; opts.arrow, opts.flash
    opts = opts || {};
    var pos = { r: 32, y: 75, g: 118 }, cls = { r: 'f-red', y: 'f-yellow', g: 'f-lgreen' };
    var out = R(38, 8, 44, 134, 'f-housing', 10);
    ['r', 'y', 'g'].forEach(function (k) {
      var on = k === lit;
      out += C(60, pos[k], 15, on && !opts.arrow ? cls[k] : 'f-lamp-off');
      if (on && opts.arrow) {
        var cx = 60, cy = pos[k];
        out += Poly((cx - 12) + ',' + cy + ' ' + (cx - 1) + ',' + (cy - 10) + ' ' + (cx - 1) + ',' + (cy - 4) + ' ' + (cx + 11) + ',' + (cy - 4) + ' ' +
          (cx + 11) + ',' + (cy + 4) + ' ' + (cx - 1) + ',' + (cy + 4) + ' ' + (cx - 1) + ',' + (cy + 10), cls[k]);
      }
      if (on && opts.flash) out += rays(60, pos[k], 25, 33, 'f-ray');
    });
    return out;
  }
  function speedSign(n) {
    return R(30, 6, 60, 96, 'f-white f-sign-edge', 6) + T(60, 30, 'SPEED', 'f-sign-t') + T(60, 46, 'LIMIT', 'f-sign-t') +
      T(60, 88, String(n), 'f-sign-n');
  }

  // ---------- Figures ----------
  var FIG = {};

  FIG['course-map'] = {
    caption: ['Eight units, then the final exam. The timer counts only active work, and each chapter has a minimum time.',
              'Ocho unidades y luego el examen final. El cronómetro cuenta solo el trabajo activo, y cada capítulo tiene un tiempo mínimo.'],
    html: function () {
      var u = [['Introduction', 'Introducción'], ['Your license', 'Tu licencia'], ['Right-of-way', 'Derecho de paso'],
               ['Traffic control devices', 'Dispositivos de control de tráfico'], ['Traffic flow', 'Flujo de tráfico'],
               ['Alcohol and other drugs', 'Alcohol y otras drogas'], ['Other road users', 'Otros usuarios del camino'],
               ['Managing risk', 'Manejo del riesgo']];
      return stats([
        { v: '360', h: ['minutes in all (6 hours)', 'minutos en total (6 horas)'] },
        { v: '330+', h: ['minutes of instruction', 'minutos de instrucción'] },
        { v: '70%', h: ['to pass each knowledge check and each part of the final', 'para aprobar cada repaso y cada parte del final'] }
      ]) + '<ol class="fg-chips">' + u.map(function (x, i) {
        return '<li><b>' + (i + 1) + '</b>' + esc(t(x[0], x[1])) + '</li>';
      }).join('') + '<li class="fin"><b>9</b>' + esc(t('Final exam: 15 sign + 15 law questions', 'Examen final: 15 preguntas de señales + 15 de leyes')) + '</li></ol>';
    }
  };

  FIG['risk-factors'] = {
    caption: ['Six factors show up again and again in Texas crash reports. Each one is a choice you control.',
              'Seis factores aparecen una y otra vez en los reportes de choques de Texas. Cada uno es una decisión que tú controlas.'],
    html: function () {
      return grid([
        { icon: 'stopwatch', c: 'orange', h: ['Speed', 'Velocidad'], d: ['You choose how fast you drive', 'Tú decides qué tan rápido manejas'] },
        { icon: 'mobile-phone', c: 'blue', h: ['Distraction', 'Distracción'], d: ['Phone out of reach', 'El celular fuera de tu alcance'] },
        { icon: 'prohibited', c: 'red', h: ['Impairment', 'Manejar bajo efectos'], d: ['No alcohol or drugs before driving', 'Nada de alcohol ni drogas antes de manejar'] },
        { icon: 'shield', c: 'green', h: ['No seat belt', 'Sin cinturón'], d: ['Everyone buckled, every trip', 'Todos abrochados, en cada viaje'] },
        { icon: 'crescent-moon', c: 'sky', h: ['Fatigue', 'Cansancio'], d: ['Drive only when rested', 'Maneja solo si descansaste'] },
        { icon: 'stop-sign', c: 'red', h: ['Failing to yield', 'No ceder el paso'], d: ['Yield when the law says you must', 'Cede el paso cuando la ley lo exige'] }
      ]);
    }
  };

  FIG['following-distance'] = {
    label: ['Following distance: at least 2 seconds at 30 mph or less, at least 4 seconds above 30 mph.',
            'Distancia de seguimiento: por lo menos 2 segundos a 30 mph o menos, y por lo menos 4 segundos a más de 30 mph.'],
    caption: ['Pick a fixed object, like a sign. When the vehicle ahead passes it, count the seconds until you reach it. Add time in rain, at night, in heavy traffic, and behind motorcycles or trucks. Green car = you.',
              'Elige un punto fijo, como un letrero. Cuando el vehículo de adelante lo pase, cuenta los segundos hasta que tú llegues. Agrega tiempo con lluvia, de noche, con tráfico pesado y detrás de motocicletas o camiones. Carro verde = tú.'],
    w: 480, h: 296,
    draw: function () {
      function row(y, you, lead, label, secs) {
        var post = lead - 23;
        return T(2, y - 14, label, 'f-t f-tb', 'start') + R(0, y, 480, 56, 'f-road') +
          Ln(0, y + 4, 480, y + 4, 'f-wl') + Ln(0, y + 52, 480, y + 52, 'f-wl') +
          car(lead, y + 28, 90, 'f-car') + car(you, y + 28, 90, 'f-you') +
          Ln(post, y - 2, post, y - 18, 'f-post') + C(post, y - 22, 6, 'f-acc') +
          bracket(you + 23, post, y + 74, secs);
      }
      return row(44, 200, 400, t('30 mph or less: 2+ seconds', '30 mph o menos: 2+ segundos'), t('2 seconds', '2 segundos')) +
             row(178, 60, 420, t('Over 30 mph: 4+ seconds', 'Más de 30 mph: 4+ segundos'), t('4 seconds', '4 segundos'));
    }
  };

  FIG['sipde'] = {
    caption: ['Look 12 to 15 seconds ahead: about a block in town, about a quarter mile on the highway. Drivers who see trouble early rarely need to brake hard.',
              'Mira de 12 a 15 segundos hacia adelante: como una cuadra en la ciudad y como un cuarto de milla en la carretera. Quien ve el peligro a tiempo casi nunca tiene que frenar fuerte.'],
    html: function () {
      return steps([
        { icon: 'eyes', c: 'blue', h: ['Search', 'Busca'], d: ['Scan far ahead, mirrors every few seconds', 'Mira lejos y revisa los espejos cada pocos segundos'] },
        { icon: 'bullseye', c: 'orange', h: ['Identify', 'Identifica'], d: ['Pick out the hazards that matter', 'Reconoce los peligros que importan'] },
        { icon: 'thinking-face', c: 'gold', h: ['Predict', 'Predice'], d: ['What might they do?', '¿Qué podrían hacer?'] },
        { icon: 'light-bulb', c: 'green', h: ['Decide', 'Decide'], d: ['Choose your speed, space, or lane', 'Elige tu velocidad, espacio o carril'] },
        { icon: 'check-mark-button', c: 'teal', h: ['Execute', 'Ejecuta'], d: ['Act smoothly and early', 'Actúa con suavidad y a tiempo'] }
      ]);
    }
  };

  FIG['license-path'] = {
    caption: ['DPS accepts the course exam on your certificate in place of its knowledge test for two years.',
              'El DPS acepta el examen del curso que aparece en tu certificado en lugar de su examen de conocimientos durante dos años.'],
    html: function () {
      return steps([
        { icon: 'graduation-cap', c: 'green', h: ['Finish this course', 'Termina este curso'], d: ['Pass the final and get certificate ADEE-1317', 'Aprueba el final y recibe el certificado ADEE-1317'] },
        { icon: 'video-camera', c: 'blue', h: ['Complete ITAD', 'Completa ITAD'], d: ['Free DPS video, no more than 90 days before the driving test; print the certificate', 'Video gratis del DPS, no más de 90 días antes del examen de manejo; imprime el certificado'] },
        { icon: 'identification-card', c: 'orange', h: ['Go to DPS', 'Ve al DPS'], d: ['Apply in person, pass the vision test and the driving test', 'Solicita en persona y aprueba el examen de la vista y el de manejo'] },
        { icon: 'automobile', c: 'teal', h: ['Class C license', 'Licencia Clase C'], d: ['Keep it current and carry it when you drive', 'Mantenla vigente y pórtala cuando manejes'] }
      ]);
    }
  };

  FIG['license-classes'] = {
    caption: ['A Class C license does not let you ride a motorcycle. Driving a truck or bus commercially needs a CDL.',
              'La licencia Clase C no te permite manejar motocicleta. Para manejar un camión o autobús de forma comercial necesitas una CDL.'],
    html: function () {
      return stats([
        { v: 'C', h: ['Cars, pickups, SUVs', 'Carros, pickups y SUV'], d: ['Under 26,001 lb; trailer up to 10,000 lb; autocycles', 'Menos de 26,001 lb; remolque de hasta 10,000 lb; autociclos'] },
        { v: 'M', h: ['Motorcycles', 'Motocicletas'], d: ['Requires a state-approved motorcycle course', 'Requiere un curso de motocicleta aprobado por el estado'] },
        { v: 'A · B', h: ['Heavy vehicles', 'Vehículos pesados'], d: ['And combinations, such as a large motor home', 'Y combinaciones, como una casa rodante grande'] },
        { v: 'CDL', h: ['Commercial driving', 'Manejo comercial'], d: ['Trucks or buses driven for work', 'Camiones o autobuses manejados como trabajo'] }
      ]);
    }
  };

  FIG['license-actions'] = {
    caption: ['After most suspensions you pay a reinstatement fee, usually $100, and you may need an SR-22.',
              'Después de la mayoría de las suspensiones pagas una cuota de reinstalación, por lo general $100, y es posible que necesites un SR-22.'],
    html: function () {
      return grid([
        { icon: 'hourglass-not-done', c: 'gold', h: ['Suspension', 'Suspensión'], d: ['Privilege withdrawn for a set time, then it returns', 'Se retira el privilegio por un tiempo fijo y luego regresa'] },
        { icon: 'cross-mark', c: 'red', h: ['Revocation', 'Revocación'], d: ['License ends; apply again after the period', 'La licencia termina; vuelves a solicitarla después del periodo'] },
        { icon: 'prohibited', c: 'orange', h: ['Cancellation', 'Cancelación'], d: ['You no longer qualify, such as false information', 'Ya no calificas, por ejemplo por información falsa'] },
        { icon: 'locked', c: 'brown', h: ['Denial', 'Negación'], d: ['DPS refuses to issue or renew a license', 'El DPS se niega a expedir o renovar la licencia'] }
      ]);
    }
  };

  FIG['dwli-ladder'] = {
    caption: ['Driving while license invalid (DWLI): the penalty grows with your history and the harm caused.',
              'Manejar con licencia inválida (DWLI): el castigo crece según tus antecedentes y el daño causado.'],
    html: function () {
      return ladder([
        { lvl: ['Class C', 'Clase C'], h: ['First offense', 'Primera infracción'], d: ['Fine up to $500', 'Multa de hasta $500'] },
        { lvl: ['Class B', 'Clase B'], h: ['Prior DWLI, no insurance, or an intoxication suspension', 'DWLI previo, sin seguro o suspensión por intoxicación'], d: ['Up to $2,000 and 180 days in jail', 'Hasta $2,000 y 180 días de cárcel'] },
        { lvl: ['Class A', 'Clase A'], h: ['Uninsured crash that seriously injured or killed someone', 'Choque sin seguro que lesionó gravemente o mató a alguien'] }
      ]);
    }
  };

  FIG['insurance-minimums'] = {
    caption: ['Texas minimum liability insurance is written 30/60/25. It pays for harm you cause to others, not your own car or injuries.',
              'El seguro mínimo de responsabilidad civil en Texas se escribe 30/60/25. Paga el daño que causas a otros, no tu carro ni tus lesiones.'],
    html: function () {
      return stats([
        { v: '$30,000', h: ['Injury or death of one person', 'Lesiones o muerte de una persona'] },
        { v: '$60,000', h: ['Injury or death of two or more people', 'Lesiones o muerte de dos o más personas'] },
        { v: '$25,000', h: ['Property damage in one crash', 'Daños a la propiedad en un choque'] }
      ]);
    }
  };

  function xroads(stopLines) {
    var o = R(0, 0, 480, 360, 'f-ground') + R(190, 0, 100, 360, 'f-road') + R(0, 130, 480, 100, 'f-road') +
      Ln(240, 0, 240, 130, 'f-yl') + Ln(240, 230, 240, 360, 'f-yl') + Ln(0, 180, 190, 180, 'f-yl') + Ln(290, 180, 480, 180, 'f-yl');
    if (stopLines) {
      o += Ln(242, 242, 290, 242, 'f-wl f-thick') + Ln(190, 118, 238, 118, 'f-wl f-thick') +
        Ln(302, 130, 302, 178, 'f-wl f-thick') + Ln(178, 182, 178, 230, 'f-wl f-thick');
    }
    return o;
  }

  FIG['four-way-stop'] = {
    label: ['All-way stop: two cars arrive at the same time; the car on the right goes first.',
            'Alto en todas direcciones: dos carros llegan al mismo tiempo; pasa primero el carro de la derecha.'],
    caption: ['At an all-way stop, the first vehicle to stop goes first. If two arrive at the same time, the driver on the left yields to the driver on the right. Green car = you.',
              'En un alto en todas direcciones, el primer vehículo en detenerse pasa primero. Si dos llegan al mismo tiempo, el conductor de la izquierda le cede el paso al de la derecha. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      return xroads(true) +
        octagon(306, 258, 12, 'f-red') + octagon(174, 102, 12, 'f-red') + octagon(318, 112, 12, 'f-red') + octagon(162, 248, 12, 'f-red') +
        car(265, 266, 0, 'f-you') + car(326, 155, -90, 'f-car') +
        arrow(300, 155, 205, 155, 'f-path f-dash') +
        T(385, 40, t(['Car on your right', 'goes first'], ['El carro a tu derecha', 'pasa primero']), 'f-t f-tb') +
        T(385, 300, t(['You yield'], ['Tú cedes el paso']), 'f-t f-tb') +
        T(95, 40, t(['First to stop', 'goes first'], ['El primero en', 'detenerse pasa']), 'f-t');
    }
  };

  FIG['left-turn-yield'] = {
    label: ['Left turn: yield to oncoming traffic and to people in the crosswalk you turn across.',
            'Vuelta a la izquierda: cede el paso al tráfico de frente y a las personas en el cruce peatonal que atraviesas.'],
    caption: ['Turning left, you yield to oncoming vehicles going straight or turning right, and to pedestrians in the crosswalk you turn across. Green car = you.',
              'Al dar vuelta a la izquierda, cedes el paso a los vehículos de frente que siguen derecho o dan vuelta a la derecha, y a los peatones en el cruce que vas a atravesar. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      var zebra = '';
      for (var y = 134; y < 228; y += 12) zebra += R(160, y, 24, 6, 'f-zebra');
      return xroads(false) + zebra +
        car(215, 70, 180, 'f-car') + arrow(215, 98, 215, 300, 'f-path f-path-ink', 'f-head-car') +
        car(265, 272, 0, 'f-you') + P('M265 246 Q265 155 202 155', 'f-path f-dash') + head(194, 155, 180) +
        person(172, 168, 'f-ped') +
        T(95, 40, t(['Oncoming traffic', 'goes first'], ['El tráfico de frente', 'pasa primero']), 'f-t f-tb') +
        T(95, 286, t(['People in the', 'crosswalk go first'], ['Las personas en el', 'cruce pasan primero']), 'f-t f-tb') +
        T(385, 300, t(['You: turning left'], ['Tú: vuelta a', 'la izquierda']), 'f-t');
    }
  };

  function bus(x, y, d) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + d + ')">' + R(-15, -40, 30, 80, 'f-yellow f-edge', 5) +
      R(-11, -34, 22, 8, 'f-glass', 2) + octagon(-24, -20, 8, 'f-red') + '</g>';
  }
  function stopBar(x, y1, y2) { return Ln(x, y1, x, y2, 'f-stopbar'); }

  FIG['school-bus'] = {
    label: ['School bus with red lights: on an undivided road everyone stops; on a divided highway only traffic on the bus side stops.',
            'Autobús escolar con luces rojas: en un camino sin división todos se detienen; en una carretera con camellón solo se detiene el lado del autobús.'],
    caption: ['Stop for flashing red lights or a stop arm, from either direction, until the bus moves, the driver waves you on, or the lights stop. Only a physical median or barrier lets the other side keep going; painted lines do not.',
              'Detente ante las luces rojas intermitentes o el brazo de alto, vengas de donde vengas, hasta que el autobús avance, el conductor te indique pasar o se apaguen las luces. Solo un camellón o barrera física permite que el otro lado siga; las líneas pintadas no cuentan.'],
    w: 480, h: 300,
    draw: function () {
      var a = R(0, 60, 230, 160, 'f-road') + Ln(0, 100, 230, 100, 'f-wl f-dash') + Ln(0, 180, 230, 180, 'f-wl f-dash') +
        Ln(0, 137, 230, 137, 'f-yl') + Ln(0, 143, 230, 143, 'f-yl') +
        bus(120, 200, 90) + car(35, 200, 90, 'f-car') + stopBar(68, 188, 212) +
        car(205, 120, -90, 'f-car') + stopBar(175, 108, 132) +
        T(115, 32, t('Undivided road', 'Camino sin división'), 'f-t f-tb') +
        T(115, 250, t(['Traffic both ways', 'must stop'], ['Ambos sentidos', 'deben detenerse']), 'f-t');
      var b = R(250, 60, 230, 60, 'f-road') + R(250, 120, 230, 40, 'f-median') + R(250, 160, 230, 60, 'f-road') +
        Ln(250, 90, 480, 90, 'f-wl f-dash') + Ln(250, 190, 480, 190, 'f-wl f-dash') +
        bus(410, 205, 90) + car(316, 205, 90, 'f-car') + stopBar(348, 193, 217) +
        car(340, 75, -90, 'f-car') + arrow(314, 75, 268, 75) +
        T(365, 32, t('Divided by a median', 'Con camellón'), 'f-t f-tb') +
        T(365, 250, t(['Only the bus side', 'must stop'], ['Solo el lado del', 'autobús se detiene']), 'f-t');
      return a + b;
    }
  };

  FIG['rail-crossing'] = {
    label: ['Railroad crossing: stop between 15 and 50 feet from the nearest rail.',
            'Cruce de tren: detente entre 15 y 50 pies del riel más cercano.'],
    caption: ['Stop 15 to 50 feet from the nearest rail when lights flash, a gate is down or coming down, a flagger signals, or a train is close. After it passes, make sure no second train is coming.',
              'Detente entre 15 y 50 pies del riel más cercano cuando parpadeen las luces, la barrera esté abajo o bajando, un abanderado te lo indique o un tren esté cerca. Cuando pase, asegúrate de que no venga un segundo tren.'],
    w: 480, h: 360,
    draw: function () {
      var ties = '';
      for (var x = 4; x < 480; x += 22) ties += R(x, 76, 8, 36, 'f-tie');
      return R(0, 0, 480, 360, 'f-ground') + R(200, 0, 80, 360, 'f-road') + ties +
        Ln(0, 84, 480, 84, 'f-rail') + Ln(0, 104, 480, 104, 'f-rail') +
        R(18, 70, 150, 48, 'f-train', 8) + R(132, 78, 26, 16, 'f-glass', 3) +
        R(200, 134, 80, 70, 'f-okzone') + car(240, 226, 0, 'f-you') +
        Ln(188, 134, 188, 204, 'f-brk') + Ln(181, 134, 195, 134, 'f-brk') + Ln(181, 204, 195, 204, 'f-brk') +
        T(94, 156, t(['Stop 15–50 ft', 'from the', 'nearest rail'], ['Detente a 15–50', 'pies del riel', 'más cercano']), 'f-t f-tb') +
        Ln(312, 30, 312, 132, 'f-post') +
        '<g transform="translate(312 32)">' + R(-34, -6, 68, 12, 'f-white f-sign-edge', 2).replace('/>', ' transform="rotate(35)"/>') +
        R(-34, -6, 68, 12, 'f-white f-sign-edge', 2).replace('/>', ' transform="rotate(-35)"/>') + '</g>' +
        T(352, 24, t(['Crossbuck:', 'yield to', 'trains'], ['Cruz en X:', 'cede el paso', 'al tren']), 'f-t', 'start') +
        Ln(312, 300, 312, 352, 'f-post') + C(312, 296, 27, 'f-yellow f-sign-edge') +
        Ln(296, 280, 328, 312, 'f-sign-line') + Ln(328, 280, 296, 312, 'f-sign-line') +
        T(298, 301, 'R', 'f-sign-t') + T(326, 301, 'R', 'f-sign-t') +
        T(352, 290, t(['Railroad', 'crossing ahead'], ['Cruce de tren', 'adelante']), 'f-t', 'start');
    }
  };

  FIG['flagger'] = {
    caption: ['Obey flaggers, cones, and barricades even if the work zone looks empty. Traffic fines double when workers are present.',
              'Obedece a los abanderados, conos y barreras aunque la zona de obras se vea vacía. Las multas de tránsito se duplican cuando hay trabajadores.'],
    html: function () {
      function worker(out) {
        return C(50, 22, 10, 'f-skin') + R(40, 34, 20, 38, 'f-orange', 6) +
          Ln(45, 72, 42, 110, 'f-limb') + Ln(55, 72, 58, 110, 'f-limb') + out;
      }
      return cards([
        { h: ['STOP paddle', 'Paleta STOP'], d: ['Stop', 'Detente'], g: function () {
          return Ln(60, 72, 60, 116, 'f-post') + octagon(60, 42, 34, 'f-red') + T(60, 49, 'STOP', 'f-sign-inv'); } },
        { h: ['SLOW paddle', 'Paleta SLOW'], d: ['Proceed slowly', 'Avanza despacio'], g: function () {
          return Ln(60, 78, 60, 116, 'f-post') + Poly('60,6 96,42 60,78 24,42', 'f-orange f-sign-edge') + T(60, 48, 'SLOW', 'f-sign-t'); } },
        { h: ['Flag held straight out', 'Bandera extendida'], d: ['Stop', 'Detente'], g: function () {
          return worker(Ln(58, 42, 100, 42, 'f-limb') + R(96, 34, 20, 16, 'f-red', 2)); } },
        { h: ['Flag waved downward', 'Bandera hacia abajo'], d: ['Slow down', 'Baja la velocidad'], g: function () {
          return worker(Ln(58, 42, 86, 76, 'f-limb') + Poly('84,74 104,80 92,96', 'f-red') + P('M104 58 q10 12 2 26', 'f-ray')); } }
      ]);
    }
  };

  FIG['move-over'] = {
    label: ['Move Over or Slow Down: move out of the lane next to a stopped vehicle with flashing lights, or slow to 20 mph below the limit.',
            'Move Over or Slow Down: cámbiate del carril junto a un vehículo detenido con luces intermitentes, o baja a 20 mph menos que el límite.'],
    caption: ['Applies to stopped police, fire, and emergency vehicles, tow trucks, TxDOT and utility vehicles, garbage trucks, and more with flashing lights, even on the shoulder. Green car = you.',
              'Se aplica a vehículos detenidos con luces intermitentes de policía, bomberos y emergencias, grúas, vehículos de TxDOT y de servicios, camiones de basura y más, aunque estén en el acotamiento. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      function stopped(y) {
        return car(340, y, 90, 'f-car') + C(340, y - 7, 4, 'f-red') + C(340, y + 7, 4, 'f-blue') + rays(340, y, 12, 18, 'f-ray');
      }
      return T(2, 24, t('Two or more lanes your way: move over', 'Dos o más carriles a tu lado: cámbiate'), 'f-t f-tb', 'start') +
        R(0, 40, 480, 80, 'f-road') + R(0, 120, 480, 34, 'f-shoulder') +
        Ln(0, 42, 480, 42, 'f-yl') + Ln(0, 80, 480, 80, 'f-wl f-dash') + Ln(0, 120, 480, 120, 'f-wl') +
        stopped(137) + car(60, 100, 90, 'f-you') +
        P('M86 100 C170 100 190 60 270 60 L400 60', 'f-path f-dash') + head(410, 60, 0) +
        T(2, 196, t('One lane, or you can’t move over: slow down', 'Un carril, o no puedes cambiarte: baja la velocidad'), 'f-t f-tb', 'start') +
        R(0, 212, 480, 52, 'f-road') + R(0, 264, 480, 34, 'f-shoulder') +
        Ln(0, 214, 480, 214, 'f-yl') + Ln(0, 264, 480, 264, 'f-wl') +
        stopped(281) + car(110, 238, 90, 'f-you') + T(146, 244, '−20 mph', 'f-t f-tb f-on-road', 'start') +
        T(240, 322, t(['Slow to 20 mph below the posted limit', '(to 5 mph if the limit is under 25)'],
                      ['Baja a 20 mph menos que el límite', '(a 5 mph si el límite es menor de 25)']), 'f-t');
    }
  };

  FIG['sign-shapes'] = {
    caption: ['Shapes are standardized so you can recognize a sign from far away, at night, from behind, or when it is dirty.',
              'Las formas son estándar para que reconozcas un letrero de lejos, de noche, por detrás o cuando está sucio.'],
    html: function () {
      return cards([
        { h: ['Octagon', 'Octágono'], d: ['STOP only', 'Solo para STOP'], vb: [120, 110], g: function () {
          return octagon(60, 55, 46, 'f-red') + octagon(60, 55, 41, 'f-sign-inline') + T(60, 63, 'STOP', 'f-sign-inv'); } },
        { h: ['Downward triangle', 'Triángulo invertido'], d: ['YIELD only', 'Solo para YIELD'], vb: [120, 110], g: function () {
          return Poly('10,14 110,14 60,102', 'f-red') + Poly('30,26 90,26 60,78', 'f-white') + T(60, 44, 'YIELD', 'f-sign-red'); } },
        { h: ['Diamond', 'Rombo'], d: ['Warning', 'Advertencia'], vb: [120, 110], g: function () {
          return Poly('60,6 109,55 60,104 11,55', 'f-yellow') + Poly('60,12 103,55 60,98 17,55', 'f-sign-inline-dark') +
            P('M50 82 L50 62 Q50 46 64 42 L64 34 L78 46 L64 58 L64 50 Q58 52 58 62 L58 82 Z', 'f-black'); } },
        { h: ['Pentagon', 'Pentágono'], d: ['School zone or crossing', 'Zona o cruce escolar'], vb: [120, 110], g: function () {
          return Poly('60,6 104,38 104,104 16,104 16,38', 'f-ygreen') + Poly('60,12 98,40 98,98 22,98 22,40', 'f-sign-inline-dark') +
            T(60, 76, 'SCHOOL', 'f-sign-t'); } },
        { h: ['Round', 'Redondo'], d: ['Railroad crossing ahead', 'Cruce de tren adelante'], vb: [120, 110], g: function () {
          return C(60, 55, 48, 'f-yellow f-sign-edge') + Ln(30, 25, 90, 85, 'f-sign-line') + Ln(90, 25, 30, 85, 'f-sign-line') +
            T(36, 62, 'R', 'f-sign-n2') + T(84, 62, 'R', 'f-sign-n2'); } },
        { h: ['Pennant', 'Banderín'], d: ['Start of a no-passing zone', 'Inicio de zona de no rebasar'], vb: [120, 110], g: function () {
          return Poly('6,18 116,55 6,92', 'f-yellow f-sign-edge') + T(42, 46, 'NO', 'f-sign-s') + T(42, 59, 'PASSING', 'f-sign-s') + T(42, 72, 'ZONE', 'f-sign-s'); } },
        { h: ['Vertical rectangle', 'Rectángulo vertical'], d: ['Usually regulatory', 'Por lo general, reglamentaria'], vb: [120, 110], g: function () {
          return R(32, 6, 56, 98, 'f-white f-sign-edge', 5) + T(60, 30, 'SPEED', 'f-sign-t') + T(60, 46, 'LIMIT', 'f-sign-t') + T(60, 88, '30', 'f-sign-n'); } },
        { h: ['Horizontal rectangle', 'Rectángulo horizontal'], d: ['Usually a guide sign', 'Por lo general, de guía'], vb: [120, 110], g: function () {
          return R(6, 24, 108, 62, 'f-green', 8) + R(11, 29, 98, 52, 'f-sign-inline', 5) + T(60, 52, 'Austin', 'f-sign-inv2') + T(60, 74, '25', 'f-sign-inv2'); } }
      ], 'four');
    }
  };

  FIG['sign-colors'] = {
    caption: ['Colors carry meaning too, so you know what kind of message a sign has before you can read it.',
              'Los colores también tienen significado, así sabes qué tipo de mensaje tiene un letrero antes de poder leerlo.'],
    html: function () {
      var items = [
        ['red', ['Red', 'Rojo'], ['Stop, yield, or a prohibition', 'Alto, ceder el paso o prohibición']],
        ['bw', ['Black on white', 'Negro sobre blanco'], ['Most regulatory signs', 'La mayoría de las reglamentarias']],
        ['yellow', ['Yellow', 'Amarillo'], ['General warnings', 'Advertencias generales']],
        ['ygreen', ['Fluorescent yellow-green', 'Amarillo verdoso fluorescente'], ['School, pedestrian, and bicycle warnings', 'Advertencias de escuelas, peatones y bicicletas']],
        ['orange', ['Orange', 'Naranja'], ['Construction and maintenance work', 'Trabajos de construcción y mantenimiento']],
        ['green', ['Green', 'Verde'], ['Directions and distances', 'Direcciones y distancias']],
        ['blue', ['Blue', 'Azul'], ['Motorist services: gas, food, lodging, hospitals', 'Servicios: gasolina, comida, hospedaje, hospitales']],
        ['brown', ['Brown', 'Café'], ['Parks, recreation, scenic or historic sites', 'Parques, recreación, sitios escénicos o históricos']]
      ];
      return '<ul class="fg-swatches">' + items.map(function (x) {
        return '<li><span class="fg-sw sw-' + x[0] + '" aria-hidden="true"></span><div><b>' + esc(pick(x[1])) + '</b><span>' + esc(pick(x[2])) + '</span></div></li>';
      }).join('') + '</ul>';
    }
  };

  FIG['signals'] = {
    caption: ['When a police officer directs traffic, the officer’s signals override the lights. Even on green, look left, right, and left again.',
              'Cuando un agente de policía dirige el tráfico, sus señales tienen prioridad sobre el semáforo. Aun en verde, mira a la izquierda, a la derecha y otra vez a la izquierda.'],
    html: function () {
      var vb = [120, 150];
      return cards([
        { vb: vb, h: ['Steady red', 'Rojo fijo'], d: ['Stop and stay stopped', 'Haz alto y quédate detenido'], g: function () { return signalHead('r'); } },
        { vb: vb, h: ['Steady yellow', 'Amarillo fijo'], d: ['About to turn red: stop if you safely can', 'Va a cambiar a rojo: detente si puedes hacerlo con seguridad'], g: function () { return signalHead('y'); } },
        { vb: vb, h: ['Steady green', 'Verde fijo'], d: ['Go if the way is clear', 'Avanza si el camino está libre'], g: function () { return signalHead('g'); } },
        { vb: vb, h: ['Flashing red', 'Rojo intermitente'], d: ['Same as a STOP sign', 'Igual que un letrero de STOP'], g: function () { return signalHead('r', { flash: true }); } },
        { vb: vb, h: ['Flashing yellow', 'Amarillo intermitente'], d: ['Slow down and go with caution', 'Baja la velocidad y avanza con precaución'], g: function () { return signalHead('y', { flash: true }); } },
        { vb: vb, h: ['Dark signal', 'Semáforo apagado'], d: ['Treat it as an all-way stop', 'Trátalo como alto en todas direcciones'], g: function () { return signalHead(null); } }
      ], 'three');
    }
  };

  FIG['signal-arrows'] = {
    caption: ['Arrows control turns. Even with a green arrow, yield to any pedestrian or vehicle already in the intersection.',
              'Las flechas controlan las vueltas. Aun con flecha verde, cede el paso a cualquier peatón o vehículo que ya esté en la intersección.'],
    html: function () {
      var vb = [120, 150];
      return cards([
        { vb: vb, h: ['Green arrow', 'Flecha verde'], d: ['Protected turn in the arrow’s direction', 'Vuelta protegida en la dirección de la flecha'], g: function () { return signalHead('g', { arrow: true }); } },
        { vb: vb, h: ['Steady yellow arrow', 'Flecha amarilla fija'], d: ['The protected turn is ending', 'La vuelta protegida está por terminar'], g: function () { return signalHead('y', { arrow: true }); } },
        { vb: vb, h: ['Flashing yellow arrow', 'Flecha amarilla intermitente'], d: ['Turn only after yielding to oncoming traffic and pedestrians', 'Da vuelta solo después de ceder el paso al tráfico de frente y a los peatones'], g: function () { return signalHead('y', { arrow: true, flash: true }); } },
        { vb: vb, h: ['Steady red arrow', 'Flecha roja fija'], d: ['Stop: that turn is not allowed yet', 'Alto: esa vuelta todavía no está permitida'], g: function () { return signalHead('r', { arrow: true }); } }
      ], 'four');
    }
  };

  function miniRoad(center, sameWay) {
    var o = R(0, 15, 160, 80, 'f-road') + Ln(0, 17, 160, 17, sameWay ? 'f-yl' : 'f-wl') + Ln(0, 93, 160, 93, 'f-wl');
    o += center;
    o += car(42, 75, 90, 'f-you', 0.8);
    o += sameWay ? car(118, 35, 90, 'f-car', 0.8) : car(118, 35, -90, 'f-car', 0.8);
    return o;
  }

  FIG['pavement-markings'] = {
    caption: ['Yellow lines separate traffic going opposite ways; white lines separate lanes going the same way. A broken line only allows a pass; it never makes one safe. Green car = you.',
              'Las líneas amarillas separan el tráfico en sentidos opuestos; las blancas separan carriles del mismo sentido. Una línea discontinua solo permite rebasar; nunca lo hace seguro. Carro verde = tú.'],
    html: function () {
      var vb = [160, 110];
      return cards([
        { vb: vb, h: ['Broken yellow center line', 'Línea central amarilla discontinua'], d: ['Passing allowed both ways when safe', 'Se permite rebasar en ambos sentidos cuando sea seguro'],
          g: function () { return miniRoad(Ln(0, 55, 160, 55, 'f-yl f-dash')); } },
        { vb: vb, h: ['Solid yellow on your side', 'Amarilla continua de tu lado'], d: ['You may not pass; the broken side may', 'Tú no puedes rebasar; el lado discontinuo sí'],
          g: function () { return miniRoad(Ln(0, 52, 160, 52, 'f-yl f-dash') + Ln(0, 58, 160, 58, 'f-yl')); } },
        { vb: vb, h: ['Double solid yellow', 'Doble línea amarilla continua'], d: ['No passing either way; you may cross it to turn left', 'No se rebasa en ningún sentido; puedes cruzarla para dar vuelta a la izquierda'],
          g: function () { return miniRoad(Ln(0, 52, 160, 52, 'f-yl') + Ln(0, 58, 160, 58, 'f-yl')); } },
        { vb: vb, h: ['White lines', 'Líneas blancas'], d: ['Separate lanes going the same way and mark the right edge', 'Separan carriles del mismo sentido y marcan la orilla derecha'],
          g: function () { return miniRoad(Ln(0, 55, 160, 55, 'f-wl f-dash'), true); } }
      ], 'two');
    }
  };

  FIG['two-way-left-turn'] = {
    label: ['Center two-way left-turn lane shared by drivers from both directions.',
            'Carril central de vuelta a la izquierda compartido por conductores de ambos sentidos.'],
    caption: ['Enter the center lane only shortly before your turn. Never use it to pass or to travel, and watch for drivers coming toward you in the same lane. Green car = you.',
              'Entra al carril central solo poco antes de tu vuelta. Nunca lo uses para rebasar ni para avanzar, y fíjate en los conductores que vienen de frente por el mismo carril. Carro verde = tú.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 0, 480, 262, 'f-ground') + R(250, 0, 50, 44, 'f-road') + R(340, 186, 40, 76, 'f-road') +
        R(0, 40, 480, 150, 'f-road') + Ln(0, 42, 480, 42, 'f-wl') + Ln(0, 188, 480, 188, 'f-wl') +
        Ln(0, 88, 480, 88, 'f-yl') + Ln(0, 93, 480, 93, 'f-yl f-dash') + Ln(0, 137, 480, 137, 'f-yl f-dash') + Ln(0, 142, 480, 142, 'f-yl') +
        P('M110 124 H140 V106', 'f-mark') + head(140, 98, -90, 'f-markfill', 10) +
        P('M380 106 H350 V124', 'f-mark') + head(350, 132, 90, 'f-markfill', 10) +
        car(60, 166, 90, 'f-car') + car(430, 64, -90, 'f-car') +
        car(200, 115, 90, 'f-you') + P('M224 115 Q275 115 275 50', 'f-path f-dash') + head(275, 40, -90) +
        car(440, 115, -90, 'f-car') + P('M416 115 Q360 115 360 186', 'f-path f-path-ink f-dash') + head(360, 196, 90, 'f-head-car') +
        T(10, 216, t(['Shared center', 'left-turn lane'], ['Carril central compartido', 'para vuelta a la izquierda']), 'f-t f-tb', 'start');
    }
  };

  FIG['hand-signals'] = {
    caption: ['If your signal lights fail, signal with your left arm out the driver’s window, and tap your brakes to warn drivers behind you.',
              'Si fallan tus direccionales, haz señales con el brazo izquierdo por la ventana del conductor y toca los frenos para avisar a los de atrás.'],
    html: function () {
      function back(arm) {
        return R(30, 52, 84, 46, 'f-car', 10) + R(42, 30, 60, 30, 'f-car', 9) + R(48, 35, 48, 18, 'f-glass', 3) +
          C(46, 68, 4, 'f-red') + C(98, 68, 4, 'f-red') + C(42, 40, 7, 'f-skin') + arm;
      }
      return cards([
        { h: ['Left turn', 'Vuelta a la izquierda'], d: ['Left arm straight out', 'Brazo izquierdo recto hacia afuera'], g: function () {
          return back('<polyline points="38,46 6,46" class="f-limb"/>'); } },
        { h: ['Right turn', 'Vuelta a la derecha'], d: ['Left arm bent upward', 'Brazo izquierdo doblado hacia arriba'], g: function () {
          return back('<polyline points="38,46 12,46 12,12" class="f-limb"/>'); } },
        { h: ['Stop or slow down', 'Alto o bajar la velocidad'], d: ['Left arm bent downward', 'Brazo izquierdo doblado hacia abajo'], g: function () {
          return back('<polyline points="38,46 12,46 12,82" class="f-limb"/>'); } }
      ], 'three');
    }
  };

  FIG['blind-spots'] = {
    label: ['Blind spots beside and behind your car that the mirrors do not show.',
            'Puntos ciegos a los lados y detrás de tu carro que los espejos no muestran.'],
    caption: ['The shaded zones are blind spots. Check your mirrors, then turn your head and look over your shoulder before you change lanes or merge. Green car = you.',
              'Las zonas sombreadas son puntos ciegos. Revisa los espejos y luego voltea la cabeza para mirar sobre tu hombro antes de cambiar de carril o incorporarte. Carro verde = tú.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 40, 480, 180, 'f-road') + Ln(0, 42, 480, 42, 'f-yl') + Ln(0, 218, 480, 218, 'f-wl') +
        Ln(0, 100, 480, 100, 'f-wl f-dash') + Ln(0, 160, 480, 160, 'f-wl f-dash') +
        Poly('285,113 20,62 20,126', 'f-view') + Poly('285,147 20,198 20,134', 'f-view') +
        R(196, 48, 70, 46, 'f-zone', 6) + R(196, 166, 70, 46, 'f-zone', 6) +
        car(272, 130, 90, 'f-you', 1.2) + car(400, 70, 90, 'f-car') +
        T(231, 30, t('Blind spot', 'Punto ciego'), 'f-t f-tb') + T(231, 246, t('Blind spot', 'Punto ciego'), 'f-t f-tb') +
        T(70, 135, t('Mirrors', 'Espejos'), 'f-t f-on-road');
    }
  };

  FIG['hill-parking'] = {
    caption: ['Turned wheels keep a parked car from rolling into traffic if the brakes fail. Seen from above; the car faces up the page.',
              'Las llantas giradas evitan que un carro estacionado ruede hacia el tráfico si fallan los frenos. Vista desde arriba; el carro apunta hacia arriba.'],
    html: function () {
      function scene(curb, turn) {
        var o = R(0, 0, 92, 140, 'f-road') + R(96, 0, 24, 140, curb ? 'f-ground' : 'f-dirt');
        if (curb) o += R(92, 0, 5, 140, 'f-curb');
        o += R(44, 30, 36, 84, 'f-car', 9) + R(48, 42, 28, 12, 'f-glass', 2);
        function wheel(x, y, a) { return '<rect x="-4" y="-10" width="8" height="20" rx="2" class="f-tire" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"/>'; }
        return o + wheel(41, 48, turn) + wheel(83, 48, turn) + wheel(41, 98, 0) + wheel(83, 98, 0) +
          head(62, 14, -90, 'f-acc', 12);
      }
      var vb = [120, 140];
      return cards([
        { vb: vb, h: ['Downhill, with curb', 'De bajada, con banqueta'], d: ['Turn wheels toward the curb', 'Gira las llantas hacia la banqueta'], g: function () { return scene(true, 28); } },
        { vb: vb, h: ['Uphill, with curb', 'De subida, con banqueta'], d: ['Turn wheels away from the curb', 'Gira las llantas en sentido contrario a la banqueta'], g: function () { return scene(true, -28); } },
        { vb: vb, h: ['Downhill, no curb', 'De bajada, sin banqueta'], d: ['Turn wheels toward the edge of the road', 'Gira las llantas hacia la orilla del camino'], g: function () { return scene(false, 28); } }
      ], 'three');
    }
  };

  FIG['speed-limits'] = {
    caption: ['Texas maximums when no other limit is posted. Some highways are posted at 75, 80, or 85 mph, and school zones post lower limits.',
              'Máximos de Texas cuando no hay otro límite señalado. Algunas carreteras marcan 75, 80 u 85 mph, y las zonas escolares marcan límites más bajos.'],
    html: function () {
      var vb = [120, 110];
      return cards([
        { vb: vb, h: ['Urban district', 'Distrito urbano'], g: function () { return speedSign(30); } },
        { vb: vb, h: ['Alley', 'Callejón'], g: function () { return speedSign(15); } },
        { vb: vb, h: ['Numbered highway outside town', 'Carretera numerada fuera de la ciudad'], d: ['State or U.S. highway, including Farm- and Ranch-to-Market roads', 'Carretera estatal o federal, incluidas las Farm-to-Market y Ranch-to-Market'], g: function () { return speedSign(70); } },
        { vb: vb, h: ['Other roads outside town', 'Otros caminos fuera de la ciudad'], g: function () { return speedSign(60); } }
      ], 'four');
    }
  };

  FIG['stopping-distance'] = {
    label: ['Total stopping distance on dry pavement: about 109 feet at 30 mph, 229 feet at 50 mph, 387 feet at 70 mph.',
            'Distancia total para detenerse en pavimento seco: unos 109 pies a 30 mph, 229 pies a 50 mph y 387 pies a 70 mph.'],
    caption: ['Reaction distance is about 1.5 seconds of travel before your foot reaches the brake; braking distance is the rest. Dry, level pavement, good brakes and tires.',
              'La distancia de reacción es lo que avanzas en unos 1.5 segundos antes de pisar el freno; la de frenado es el resto. Pavimento seco y plano, buenos frenos y llantas.'],
    w: 480, h: 212,
    draw: function () {
      var k = 340 / 387, x0 = 64;
      function bar(y, mph, react, total) {
        var rw = react * k, bw = (total - react) * k;
        return T(0, y + 24, mph + ' mph', 'f-t f-tb', 'start') + R(x0, y, rw, 36, 'f-react') + R(x0 + rw, y, bw, 36, 'f-brake') +
          T(x0 + rw / 2, y + 24, String(react), 'f-t f-tb') + T(x0 + rw + bw / 2, y + 24, String(total - react), 'f-t f-tb f-on-dark') +
          T(x0 + rw + bw + 8, y + 24, total + t(' ft', ' pies'), 'f-t f-tb', 'start');
      }
      return R(x0, 8, 16, 16, 'f-react') + T(x0 + 22, 21, t('Reaction (1.5 s)', 'Reacción (1.5 s)'), 'f-t', 'start') +
        R(x0 + 190, 8, 16, 16, 'f-brake') + T(x0 + 212, 21, t('Braking', 'Frenado'), 'f-t', 'start') +
        bar(44, 30, 66, 109) + bar(104, 50, 110, 229) + bar(164, 70, 154, 387);
    }
  };

  FIG['headlight-rules'] = {
    label: ['Dim to low beams within 500 feet of an oncoming vehicle and within 300 feet of a vehicle you follow.',
            'Cambia a luces bajas a menos de 500 pies de un vehículo de frente y a menos de 300 pies del vehículo que sigues.'],
    caption: ['Headlights are required from 30 minutes after sunset to 30 minutes before sunrise, and whenever you can’t see people or vehicles 1,000 feet ahead. Green car = you.',
              'Los faros son obligatorios desde 30 minutos después de la puesta del sol hasta 30 minutos antes del amanecer, y siempre que no puedas ver personas o vehículos a 1,000 pies. Carro verde = tú.'],
    w: 480, h: 322,
    draw: function () {
      var k = 0.72;
      function road(y) { return R(0, y, 480, 70, 'f-road') + Ln(0, y + 35, 480, y + 35, 'f-yl f-dash') + Ln(0, y + 2, 480, y + 2, 'f-wl') + Ln(0, y + 68, 480, y + 68, 'f-wl'); }
      return T(2, 28, t('Oncoming vehicle: low beams within 500 ft', 'Vehículo de frente: luces bajas a 500 pies'), 'f-t f-tb', 'start') +
        road(40) + Poly('63,82 180,64 180,104 63,98', 'f-beam') + car(40, 92, 90, 'f-you') + car(446, 57, -90, 'f-car') +
        bracket(63, 63 + 500 * k, 126, t('500 ft', '500 pies')) +
        T(2, 190, t('Following a vehicle: low beams within 300 ft', 'Siguiendo a otro vehículo: luces bajas a 300 pies'), 'f-t f-tb', 'start') +
        road(202) + Poly('63,244 180,228 180,266 63,260', 'f-beam') + car(40, 254, 90, 'f-you') + car(63 + 300 * k + 23, 254, 90, 'f-car') +
        bracket(63, 63 + 300 * k, 288, t('300 ft', '300 pies'));
    }
  };

  FIG['fatigue-bac'] = {
    label: ['Being awake 18 hours impairs driving about like a BAC of 0.05; 24 hours, about like 0.10.',
            'Estar despierto 18 horas afecta el manejo como un BAC de 0.05; 24 horas, como 0.10.'],
    caption: ['Coffee and loud music won’t fix drowsiness. Stop at least every 2 hours or 100 miles, and rest or let someone else drive.',
              'El café y la música fuerte no quitan el sueño. Detente por lo menos cada 2 horas o 100 millas, y descansa o deja que otra persona maneje.'],
    w: 480, h: 230,
    draw: function () {
      var x0 = 140, k = 2800;
      return Ln(x0 + 0.08 * k, 40, x0 + 0.08 * k, 168, 'f-limit') + T(x0 + 0.08 * k, 30, t('0.08 legal limit', 'límite legal 0.08'), 'f-t f-tb f-danger') +
        T(0, 86, t('18 h awake', '18 h despierto'), 'f-t f-tb', 'start') + R(x0, 62, 0.05 * k, 36, 'f-fatigue', 4) + T(x0 + 0.05 * k + 8, 86, '≈ 0.05', 'f-t f-tb', 'start') +
        T(0, 144, t('24 h awake', '24 h despierto'), 'f-t f-tb', 'start') + R(x0, 120, 0.10 * k, 36, 'f-fatigue', 4) + T(x0 + 0.10 * k + 8, 144, '≈ 0.10', 'f-t f-tb', 'start') +
        Ln(x0, 170, x0 + 0.12 * k, 170, 'f-axis') +
        [0, 0.04, 0.08].map(function (v) { return Ln(x0 + v * k, 170, x0 + v * k, 176, 'f-axis') + T(x0 + v * k, 192, v ? v.toFixed(2) : '0', 'f-ts'); }).join('') +
        T(240, 218, t('Equivalent blood alcohol concentration (BAC)', 'Nivel equivalente de alcohol en la sangre (BAC)'), 'f-ts');
    }
  };

  FIG['emergency-actions'] = {
    caption: ['Know these before you need them. Texas leads the nation in flood deaths: a foot of water can float many cars. Turn Around, Don’t Drown.',
              'Apréndelas antes de necesitarlas. Texas es el primer lugar del país en muertes por inundaciones: un pie de agua puede hacer flotar muchos carros. Turn Around, Don’t Drown.'],
    html: function () {
      return grid([
        { icon: 'cyclone', c: 'blue', h: ['Skid', 'Derrape'], d: ['Ease off the gas, don’t slam the brakes, steer where you want to go', 'Suelta el acelerador, no frenes de golpe y dirige el volante hacia donde quieres ir'] },
        { icon: 'warning', c: 'red', h: ['Brakes fail', 'Fallan los frenos'], d: ['Pump them (unless ABS), shift lower, apply the parking brake gradually', 'Bombéalos (salvo ABS), cambia a una velocidad más baja y usa el freno de mano poco a poco'] },
        { icon: 'motorway', c: 'olive', h: ['Wheels off the pavement', 'Llantas fuera del pavimento'], d: ['Grip the wheel, ease off the gas, steer back after slowing', 'Sujeta el volante, suelta el acelerador y regresa después de frenar un poco'] },
        { icon: 'high-voltage', c: 'orange', h: ['Blowout', 'Llanta reventada'], d: ['Hold the wheel, off the gas, steer straight, brake gently', 'Sujeta el volante, suelta el acelerador, ve derecho y frena suave'] },
        { icon: 'droplet', c: 'sky', h: ['Flooded road', 'Camino inundado'], d: ['Never drive in; 2 feet of rushing water can carry away pickups and SUVs', 'Nunca entres; 2 pies de agua en movimiento pueden arrastrar pickups y SUV'] }
      ]);
    }
  };

  FIG['work-zone'] = {
    label: ['Work zone: warning signs, a work-zone speed limit, a cone taper, an arrow board, and workers.',
            'Zona de obras: letreros de advertencia, límite de velocidad de zona de obras, conos, tablero de flecha y trabajadores.'],
    caption: ['Slow to the posted limit before the first cone, merge where the signs and arrow board tell you, keep a 4-second gap, and watch for workers. Green car = you.',
              'Baja al límite señalado antes del primer cono, incorpórate donde lo indiquen los letreros y el tablero de flecha, deja 4 segundos de distancia y fíjate en los trabajadores. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      var cones = '';
      for (var i = 0; i <= 6; i++) {
        var x = 236 + i * 16, y = 154 - i * 7.3;
        cones += Poly(x + ',' + (y - 9) + ' ' + (x - 5) + ',' + (y + 4) + ' ' + (x + 5) + ',' + (y + 4), 'f-orange');
      }
      for (var j = 0; j < 6; j++) cones += Poly((352 + j * 22) + ',' + 103 + ' ' + (347 + j * 22) + ',' + 116 + ' ' + (357 + j * 22) + ',' + 116, 'f-orange');
      return R(0, 0, 480, 290, 'f-ground') + R(0, 60, 480, 100, 'f-road') + Ln(0, 62, 480, 62, 'f-yl') + Ln(0, 110, 480, 110, 'f-wl f-dash') + Ln(0, 158, 480, 158, 'f-wl') +
        cones + R(350, 124, 46, 26, 'f-housing', 4) + P('M386 137 H362', 'f-arrowboard') + head(358, 137, 180, 'f-yellow', 9) +
        person(430, 140, 'f-orange') +
        car(70, 135, 90, 'f-you') + P('M96 135 C160 135 180 86 240 86 L300 86', 'f-path f-dash') + head(310, 86, 0) +
        Ln(60, 244, 60, 282, 'f-post') + Poly('60,176 94,210 60,244 26,210', 'f-orange f-sign-edge') +
        T(60, 205, 'ROAD', 'f-sign-xs') + T(60, 216, 'WORK', 'f-sign-xs') + T(60, 227, 'AHEAD', 'f-sign-xs') +
        Ln(160, 242, 160, 282, 'f-post') + R(132, 172, 56, 70, 'f-white f-sign-edge', 4) +
        T(160, 188, 'WORK ZONE', 'f-sign-xs') + T(160, 200, 'SPEED LIMIT', 'f-sign-xs') + T(160, 230, '55', 'f-sign-n') +
        T(345, 200, t(['Fines double when', 'workers are present'], ['Las multas se duplican', 'si hay trabajadores']), 'f-t f-tb');
    }
  };

  FIG['bac-scale'] = {
    label: ['Blood alcohol scale: under 21 any detectable alcohol is an offense; 0.08 is intoxicated at any age; 0.15 or more makes a DWI Class A.',
            'Escala de alcohol en la sangre: menores de 21, cualquier cantidad detectable es delito; 0.08 es intoxicado a cualquier edad; 0.15 o más hace el DWI Clase A.'],
    caption: ['You can also be arrested for DWI below 0.08, or with no alcohol at all, if alcohol or a drug has taken away the normal use of your mind or body.',
              'También pueden arrestarte por DWI por debajo de 0.08, o sin nada de alcohol, si el alcohol o una droga te quitó el uso normal de tu mente o tu cuerpo.'],
    w: 480, h: 232,
    draw: function () {
      var x0 = 30, k = 2100;
      function X(v) { return x0 + v * k; }
      return T(x0, 18, t(['Under 21: any detectable alcohol', 'is an offense'], ['Menores de 21: cualquier cantidad', 'detectable es una infracción']), 'f-t f-tb', 'start') +
        Ln(X(0.005), 60, X(0.2), 60, 'f-brk f-danger-s') + Ln(X(0.005), 53, X(0.005), 67, 'f-brk f-danger-s') +
        R(X(0), 82, 0.08 * k, 40, 'f-z1') + R(X(0.08), 82, 0.07 * k, 40, 'f-z2') + R(X(0.15), 82, 0.05 * k, 40, 'f-z3') +
        Ln(X(0.08), 74, X(0.08), 132, 'f-limit') + Ln(X(0.15), 74, X(0.15), 132, 'f-limit') +
        T(X(0), 146, '0.00', 'f-ts', 'start') + T(X(0.2), 146, '0.20', 'f-ts', 'end') +
        T(X(0.08), 160, t(['0.08', 'Intoxicated', 'at any age'], ['0.08', 'Intoxicado a', 'cualquier edad']), 'f-t f-tb') +
        T(X(0.15) + 8, 160, t(['0.15+', 'DWI becomes', 'Class A'], ['0.15+', 'El DWI es', 'Clase A']), 'f-t f-tb');
    }
  };

  FIG['standard-drinks'] = {
    label: ['One standard drink: 12 ounces of beer, 5 ounces of wine, or 1.5 ounces of liquor.',
            'Una bebida estándar: 12 onzas de cerveza, 5 onzas de vino o 1.5 onzas de licor.'],
    caption: ['Each holds about the same amount of alcohol. The body removes roughly one drink per hour; coffee, cold showers, and exercise don’t speed it up.',
              'Cada una tiene más o menos la misma cantidad de alcohol. El cuerpo elimina más o menos una bebida por hora; el café, el agua fría y el ejercicio no lo aceleran.'],
    w: 480, h: 200,
    draw: function () {
      var beer = Poly('58,30 102,30 96,140 64,140', 'f-glass-outline') + Poly('60,48 100,48 96,138 64,138', 'f-beer') + R(58, 30, 44, 18, 'f-foam', 4);
      var wine = P('M216 30 H264 Q266 92 240 98 Q214 92 216 30 Z', 'f-glass-outline') + P('M217 56 H263 Q262 92 240 96 Q218 92 217 56 Z', 'f-wine') +
        Ln(240, 98, 240, 132, 'f-stem') + Ln(220, 138, 260, 138, 'f-stem');
      var shot = Poly('382,86 418,86 414,140 386,140', 'f-glass-outline') + Poly('384,104 416,104 414,138 386,138', 'f-liquor');
      return beer + wine + shot + T(160, 100, '=', 'f-eq') + T(320, 100, '=', 'f-eq') +
        T(80, 170, t('12 oz beer', '12 oz de cerveza'), 'f-t f-tb') + T(240, 170, t('5 oz wine', '5 oz de vino'), 'f-t f-tb') +
        T(400, 170, t('1.5 oz liquor', '1.5 oz de licor'), 'f-t f-tb');
    }
  };

  FIG['dwi-ladder'] = {
    caption: ['DWI applies at any age. Every level also brings a license suspension, and a driver under 21 faces DUI with any detectable alcohol.',
              'El DWI aplica a cualquier edad. Cada nivel trae también una suspensión de licencia, y un conductor menor de 21 enfrenta DUI con cualquier cantidad detectable.'],
    html: function () {
      return ladder([
        { lvl: ['Class B', 'Clase B'], h: ['First DWI', 'Primer DWI'], d: ['Up to $2,000, 72 hours to 180 days in jail, license suspension', 'Hasta $2,000, de 72 horas a 180 días de cárcel y suspensión de licencia'] },
        { lvl: ['Class A', 'Clase A'], h: ['First DWI with BAC 0.15 or more', 'Primer DWI con BAC de 0.15 o más'], d: ['Up to $4,000 and up to a year in jail', 'Hasta $4,000 y hasta un año de cárcel'] },
        { lvl: ['Class A', 'Clase A'], h: ['Second DWI', 'Segundo DWI'], d: ['30 days to a year in jail', 'De 30 días a un año de cárcel'] },
        { lvl: ['State jail felony', 'Delito grave estatal'], h: ['DWI with a passenger younger than 15', 'DWI con un pasajero menor de 15 años'] },
        { lvl: ['Felony', 'Delito grave'], h: ['Third DWI', 'Tercer DWI'], d: ['2 to 10 years in prison', 'De 2 a 10 años de prisión'] }
      ]);
    }
  };

  FIG['alr-suspensions'] = {
    caption: ['Administrative License Revocation (ALR) is a DPS process separate from the criminal case. A refusal doesn’t stop the criminal case.',
              'La Revocación Administrativa de Licencia (ALR) es un proceso del DPS aparte del caso penal. Negarte no detiene el caso penal.'],
    html: function () {
      return stats([
        { v: t('90 days', '90 días'), h: ['Age 21+: test result 0.08 or more (first)', '21 años o más: resultado de 0.08 o más (primera vez)'] },
        { v: t('180 days', '180 días'), h: ['Age 21+: refuse the test', '21 años o más: negarte a la prueba'], d: ['2 years with a prior alcohol or drug enforcement contact', '2 años si tienes un antecedente por alcohol o drogas'] },
        { v: '60 · 120 · 180', h: ['Under 21: any detectable alcohol', 'Menores de 21: cualquier cantidad detectable'], d: ['Days: first time, second time, after that', 'Días: primera vez, segunda vez y después'] }
      ]);
    }
  };

  FIG['alr-timeline'] = {
    label: ['ALR timeline: notice on day 0, request a hearing by day 15, suspension starts on day 40.',
            'Calendario de ALR: aviso el día 0, pide audiencia a más tardar el día 15, la suspensión empieza el día 40.'],
    caption: ['If you don’t ask for a hearing within 15 days, the suspension begins automatically. Getting your license back requires a reinstatement fee.',
              'Si no pides la audiencia dentro de 15 días, la suspensión empieza automáticamente. Para recuperar tu licencia debes pagar una cuota de reinstalación.'],
    w: 480, h: 200,
    draw: function () {
      var x0 = 40, k = 10;
      return Ln(x0, 92, x0 + 40 * k, 92, 'f-axis f-thick') +
        C(x0, 92, 10, 'f-acc') + C(x0 + 15 * k, 92, 10, 'f-danger') + C(x0 + 40 * k, 92, 10, 'f-acc') +
        T(x0 + 15 * k, 26, t(['Day 15', 'Last day to ask for', 'an ALR hearing'], ['Día 15', 'Último día para', 'pedir audiencia ALR']), 'f-t f-tb') +
        T(x0 - 10, 128, t(['Day 0', 'Notice of suspension;', 'works as a temporary', 'driving permit'], ['Día 0', 'Aviso de suspensión;', 'funciona como permiso', 'temporal de manejo']), 'f-t', 'start') +
        T(x0 + 40 * k + 10, 128, t(['Day 40', 'Suspension', 'starts'], ['Día 40', 'Empieza la', 'suspensión']), 'f-t', 'end');
    }
  };

  FIG['crash-duties'] = {
    caption: ['Leaving the scene turns a crash into a crime, and the penalty grows with the harm. Stay until your duties are done.',
              'Irte del lugar convierte un choque en delito, y el castigo crece con el daño. Quédate hasta cumplir tus deberes.'],
    html: function () {
      return steps([
        { icon: 'stop-sign', c: 'red', h: ['Stop', 'Detente'], d: ['At the scene or as close as you safely can', 'En el lugar o lo más cerca que puedas con seguridad'] },
        { icon: 'ambulance', c: 'orange', h: ['Help the injured', 'Ayuda a los heridos'], d: ['Call 911; don’t move anyone unless they’re in danger', 'Llama al 911; no muevas a nadie salvo que esté en peligro'] },
        { icon: 'identification-card', c: 'blue', h: ['Exchange information', 'Intercambia información'], d: ['Name, address, registration, insurer; show your license', 'Nombre, dirección, registro y aseguradora; muestra tu licencia'] },
        { icon: 'megaphone', c: 'green', h: ['Report it', 'Repórtalo'], d: ['Call police if anyone is hurt or a vehicle can’t be driven', 'Llama a la policía si hay heridos o un vehículo no puede circular'] }
      ]);
    }
  };

  FIG['crash-kit'] = {
    caption: ['Keep it in the glove box. Use your phone to photograph the other driver’s license, plate, and insurance card.',
              'Guárdalo en la guantera. Usa tu celular para tomar fotos de la licencia, la placa y la tarjeta de seguro del otro conductor.'],
    html: function () {
      return grid([
        { icon: 'page-facing-up', c: 'green', h: ['Insurance card', 'Tarjeta de seguro'] },
        { icon: 'memo', c: 'gold', h: ['Pen and paper', 'Pluma y papel'] },
        { icon: 'light-bulb', c: 'orange', h: ['Flashlight', 'Linterna'] },
        { icon: 'warning', c: 'red', h: ['Reflective triangles', 'Triángulos reflejantes'] }
      ]);
    }
  };

  FIG['traffic-stop'] = {
    caption: ['Not sure it’s a real police car? Turn on your hazards, drive slowly to a well-lit public place, and call 911 to confirm.',
              '¿No estás seguro de que sea una patrulla real? Prende las intermitentes, maneja despacio a un lugar público bien iluminado y llama al 911 para confirmar.'],
    html: function () {
      return steps([
        { icon: 'right-arrow', c: 'green', h: ['Pull over to the right', 'Oríllate a la derecha'], d: ['Signal, slow down, stop as far from traffic as you can', 'Pon la direccional, baja la velocidad y detente lo más lejos posible del tráfico'] },
        { icon: 'p-button', c: 'blue', h: ['Park and turn off the engine', 'Estaciónate y apaga el motor'], d: ['Set the parking brake; at night, turn on the interior light', 'Pon el freno de mano; de noche, prende la luz interior'] },
        { icon: 'raised-hand', c: 'orange', h: ['Hands on the wheel', 'Manos en el volante'], d: ['Window down; stay in the car unless asked to step out', 'Baja la ventana; quédate en el carro salvo que te pidan bajar'] },
        { icon: 'identification-card', c: 'teal', h: ['Say where your documents are', 'Di dónde están tus documentos'], d: ['Before you reach for your license and insurance', 'Antes de buscar tu licencia y tu seguro'] }
      ]);
    }
  };

  FIG['truck-no-zones'] = {
    label: ['Truck no-zones: in front of the cab, along both sides, and directly behind the trailer.',
            'Zonas ciegas de un camión: frente a la cabina, a los dos lados y justo detrás del remolque.'],
    caption: ['If you can’t see the truck driver in the truck’s side mirror, the driver can’t see you. Pass steadily on the left, and don’t cut back in until you see the whole front of the truck in your rearview mirror.',
              'Si no ves al conductor del camión en su espejo lateral, él no te ve a ti. Rebasa sin detenerte por la izquierda y no regreses al carril hasta que veas todo el frente del camión en tu espejo retrovisor.'],
    w: 480, h: 250,
    draw: function () {
      return R(0, 30, 480, 180, 'f-road') + Ln(0, 32, 480, 32, 'f-yl') + Ln(0, 208, 480, 208, 'f-wl') +
        Ln(0, 90, 480, 90, 'f-wl f-dash') + Ln(0, 150, 480, 150, 'f-wl f-dash') +
        R(366, 98, 70, 44, 'f-zone', 6) + R(16, 98, 98, 44, 'f-zone', 6) +
        R(250, 36, 104, 50, 'f-zone', 6) + R(120, 154, 236, 50, 'f-zone', 6) +
        R(120, 100, 190, 40, 'f-trailer', 4) + R(314, 102, 46, 36, 'f-car', 7) + R(346, 106, 9, 28, 'f-glass', 2) +
        R(330, 96, 4, 6, 'f-ink') + R(330, 138, 4, 6, 'f-ink') +
        T(401, 125, t('Front', 'Frente'), 'f-t f-tb f-on-road') + T(65, 125, t('Behind', 'Atrás'), 'f-t f-tb f-on-road') +
        T(302, 66, t('Side', 'Lado'), 'f-t f-tb f-on-road') + T(238, 184, t('Side (largest)', 'Lado (la más grande)'), 'f-t f-tb f-on-road') +
        T(240, 238, t('Shaded areas: the truck driver can’t see you', 'Zonas sombreadas: el camionero no te ve'), 'f-t');
    }
  };

  FIG['distraction-types'] = {
    caption: ['Texting combines all three. Reading a text takes your eyes off the road for about 5 seconds: at 55 mph, that is a football field driven blind.',
              'Mandar mensajes junta las tres. Leer un mensaje quita tus ojos del camino unos 5 segundos: a 55 mph, es la largura de un campo de fútbol americano a ciegas.'],
    html: function () {
      return grid([
        { icon: 'eyes', c: 'blue', h: ['Visual', 'Visual'], d: ['Eyes off the road', 'Los ojos fuera del camino'] },
        { icon: 'raised-hand', c: 'orange', h: ['Manual', 'Manual'], d: ['Hands off the wheel', 'Las manos fuera del volante'] },
        { icon: 'thinking-face', c: 'gold', h: ['Cognitive', 'Cognitiva'], d: ['Mind off driving', 'La mente fuera del manejo'] }
      ]);
    }
  };

  FIG['headlight-reach'] = {
    label: ['Low beams light about 200 feet and high beams about 350 feet; stopping from 60 mph takes well over 200 feet.',
            'Las luces bajas alumbran unos 200 pies y las altas unos 350; detenerse desde 60 mph toma bastante más de 200 pies.'],
    caption: ['Driving faster than you can stop within the distance your lights show is called overdriving your headlights. Slow down until your stopping distance fits inside your lights.',
              'Manejar más rápido de lo que puedes detenerte dentro de lo que alumbran tus faros se llama rebasar el alcance de tus faros. Baja la velocidad hasta que tu distancia para detenerte quepa dentro de tus luces.'],
    w: 480, h: 236,
    draw: function () {
      var k = 1.0, x0 = 63;
      return R(0, 70, 480, 80, 'f-road') + Ln(0, 72, 480, 72, 'f-wl') + Ln(0, 148, 480, 148, 'f-wl') +
        Poly(x0 + ',104 ' + (x0 + 350 * k) + ',76 ' + (x0 + 350 * k) + ',144 ' + x0 + ',116', 'f-beam') +
        Poly(x0 + ',104 ' + (x0 + 200 * k) + ',82 ' + (x0 + 200 * k) + ',138 ' + x0 + ',116', 'f-beam') +
        car(40, 110, 90, 'f-you') +
        Ln(x0 + 200 * k, 46, x0 + 200 * k, 196, 'f-brk') + Ln(x0 + 350 * k, 24, x0 + 350 * k, 160, 'f-brk') +
        T(x0 + 200 * k - 6, 58, t('Low beams ≈ 200 ft', 'Luces bajas ≈ 200 pies'), 'f-t f-tb', 'end') +
        T(x0 + 350 * k - 6, 36, t('High beams ≈ 350 ft', 'Luces altas ≈ 350 pies'), 'f-t f-tb', 'end') +
        R(x0, 172, 300 * k, 16, 'f-brake', 3) + head(x0 + 300 * k + 14, 180, 0, 'f-brake', 14) +
        T(x0, 214, t('Stopping from 60 mph: well over 200 ft', 'Detenerse desde 60 mph: bastante más de 200 pies'), 'f-t f-tb', 'start');
    }
  };

  FIG['belt-fit'] = {
    label: ['Correct seat belt fit: shoulder belt across the chest and collarbone, lap belt low across the hips.',
            'Uso correcto del cinturón: la banda del hombro cruza el pecho y la clavícula; la de la cadera va baja sobre las caderas.'],
    caption: ['Never put the shoulder belt behind your back or under your arm, and keep the seatback upright while the car is moving.',
              'Nunca pongas la banda del hombro detrás de la espalda ni debajo del brazo, y mantén el respaldo derecho mientras el carro avanza.'],
    w: 480, h: 290,
    draw: function () {
      return R(170, 70, 140, 210, 'f-seat', 24) + C(240, 58, 30, 'f-skin') + R(192, 96, 96, 130, 'f-person', 30) +
        R(178, 206, 124, 56, 'f-person', 18) +
        Ln(276, 104, 204, 226, 'f-belt') + Ln(180, 236, 300, 236, 'f-belt') + C(204, 232, 7, 'f-buckle') +
        T(312, 104, t(['Shoulder belt:', 'middle of the chest', 'and collarbone,', 'away from the neck'], ['Banda del hombro:', 'cruza el pecho y', 'la clavícula,', 'lejos del cuello']), 'f-t', 'start') +
        T(164, 222, t(['Lap belt: low', 'and snug on hips,', 'not the stomach'], ['Banda de cadera:', 'baja y ajustada,', 'no en el estómago']), 'f-t', 'end');
    }
  };

  FIG['child-seat-stages'] = {
    caption: ['A child younger than 8 must ride in a child safety seat unless taller than 4 ft 9 in. Children 12 and under are safest in the back seat, and a rear-facing seat never goes in front of an active airbag.',
              'Un niño menor de 8 años debe ir en un asiento de seguridad, salvo que mida más de 4 pies 9 pulgadas. Los niños de 12 años o menos van más seguros atrás, y un asiento mirando hacia atrás nunca va frente a una bolsa de aire activa.'],
    html: function () {
      return steps([
        { icon: 'left-arrow', c: 'blue', h: ['Rear-facing', 'Mirando hacia atrás'], d: ['As long as the seat allows', 'Todo el tiempo que el asiento lo permita'] },
        { icon: 'right-arrow', c: 'teal', h: ['Forward-facing with a harness', 'Mirando hacia adelante con arnés'] },
        { icon: 'up-arrow', c: 'green', h: ['Booster seat', 'Asiento elevado (booster)'], d: ['Until the adult belt fits: about 4 ft 9 in, ages 8 to 12', 'Hasta que el cinturón de adulto le quede: unos 4 pies 9 pulgadas, de 8 a 12 años'] },
        { icon: 'check-mark-button', c: 'olive', h: ['Adult seat belt', 'Cinturón de adulto'] }
      ]);
    }
  };

  FIG['racing-ladder'] = {
    caption: ['A conviction also brings a one-year license suspension and community service, and the vehicle is towed and held at the owner’s cost. Spectators can be charged too.',
              'Una condena también trae un año de suspensión de licencia y servicio comunitario, y el vehículo se remolca y se retiene a costa del dueño. Los espectadores también pueden ser acusados.'],
    html: function () {
      return ladder([
        { lvl: ['Class B', 'Clase B'], h: ['First racing offense', 'Primera infracción por carreras'], d: ['Up to 180 days in jail and a $2,000 fine', 'Hasta 180 días de cárcel y multa de $2,000'] },
        { lvl: ['Class A', 'Clase A'], h: ['One prior conviction, or intoxicated, or an open container', 'Una condena previa, o intoxicado, o con envase abierto'] },
        { lvl: ['State jail felony', 'Delito grave estatal'], h: ['Two prior convictions', 'Dos condenas previas'] },
        { lvl: ['3rd-degree felony', 'Delito grave de 3er grado'], h: ['Anyone suffers bodily injury', 'Alguien sufre una lesión corporal'], d: ['2 to 10 years in prison', 'De 2 a 10 años de prisión'] },
        { lvl: ['2nd-degree felony', 'Delito grave de 2o grado'], h: ['Serious bodily injury or death', 'Lesión corporal grave o muerte'], d: ['2 to 20 years in prison', 'De 2 a 20 años de prisión'] }
      ]);
    }
  };

  FIG['report-trafficking'] = {
    caption: ['You don’t need to be sure; trained investigators decide. Victims are not criminals, and a report can get them help.',
              'No necesitas estar seguro; los investigadores capacitados deciden. Las víctimas no son criminales, y un reporte puede conseguirles ayuda.'],
    html: function () {
      return steps([
        { icon: 'prohibited', c: 'red', h: ['Don’t intervene', 'No intervengas'], d: ['Don’t confront anyone or try a rescue', 'No confrontes a nadie ni intentes un rescate'] },
        { icon: 'ambulance', c: 'orange', h: ['Immediate danger: call 911', 'Peligro inmediato: llama al 911'] },
        { icon: 'mobile-phone', c: 'blue', h: ['Otherwise: 1-888-373-7888', 'Si no: 1-888-373-7888'], d: ['Or text 233733. Free, confidential, 24/7, Spanish available. In Texas, also iWatchTexas.', 'O manda un texto al 233733. Gratis, confidencial, 24/7, en español. En Texas, también iWatchTexas.'] },
        { icon: 'memo', c: 'teal', h: ['Note the details', 'Anota los detalles'], d: ['Date, time, place, people, and the vehicle’s plate, make, model, color, and direction', 'Fecha, hora, lugar, personas, y placa, marca, modelo, color y dirección del vehículo'] }
      ]);
    }
  };

  FIG['litter-ladder'] = {
    caption: ['Illegal dumping penalties under Health and Safety Code §365.012. Cover and secure loose loads so nothing blows out.',
              'Castigos por tirar basura ilegalmente según el Código de Salud y Seguridad §365.012. Cubre y asegura las cargas sueltas para que nada salga volando.'],
    html: function () {
      return ladder([
        { lvl: ['Class C', 'Clase C'], h: ['5 pounds or less', '5 libras o menos'], d: ['Fine up to $500', 'Multa de hasta $500'] },
        { lvl: ['Class B', 'Clase B'], h: ['More than 5 and less than 500 pounds', 'Más de 5 y menos de 500 libras'], d: ['Up to 180 days in jail and a $2,000 fine', 'Hasta 180 días de cárcel y multa de $2,000'] },
        { lvl: ['Class A or felony', 'Clase A o delito grave'], h: ['Larger amounts', 'Cantidades mayores'], d: ['Class A misdemeanor or state jail felony', 'Delito menor Clase A o delito grave estatal'] }
      ]);
    }
  };

  FIG['rip-current'] = {
    label: ['Rip current escape: swim parallel to the shore until you are out of the current, then swim in.',
            'Para salir de una corriente de resaca: nada en paralelo a la orilla hasta salir de la corriente y luego nada hacia la playa.'],
    caption: ['Fighting a rip current exhausts swimmers. Swim parallel to shore to escape it, or float and signal for help.',
              'Luchar contra una corriente de resaca agota a los nadadores. Nada en paralelo a la orilla para salir, o flota y pide ayuda con señas.'],
    w: 480, h: 300,
    draw: function () {
      var waves = '';
      for (var y = 60; y < 240; y += 40) waves += P('M0 ' + y + ' q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0', 'f-wave');
      var up = '';
      for (var yy = 210; yy > 60; yy -= 46) up += arrow(240, yy, 240, yy - 26, 'f-rip-arrow', 'f-rip-head');
      return R(0, 0, 480, 240, 'f-water') + waves + R(200, 30, 80, 210, 'f-rip', 10) + up + R(0, 240, 480, 60, 'f-sand') +
        C(250, 116, 8, 'f-skin') +
        P('M262 116 H352', 'f-path f-dash') + head(362, 116, 0) + P('M370 126 V222', 'f-path f-dash') + head(370, 232, 90) +
        T(240, 22, t('Rip current', 'Corriente de resaca'), 'f-t f-tb f-on-water') +
        T(262, 100, t('1. Swim parallel', '1. Nada en paralelo'), 'f-t f-tb f-on-water', 'start') +
        T(380, 172, t(['2. Then', 'swim in'], ['2. Luego', 'a la orilla']), 'f-t f-on-water', 'start') +
        T(240, 278, t('Shore', 'Orilla'), 'f-t f-tb');
    }
  };

  // ---------- Key-point icons ----------
  // Picks a colour icon for a key point from its English text (same index in ES).
  var KEY_ICONS = [
    [/final exam|knowledge check|participation/i, 'memo', 'gold'],
    [/revocation|cancellation|automatic suspensions|habitual/i, 'balance-scale', 'red'],
    [/\bClass [ABCM]\b:/, 'identification-card', 'blue'],
    [/boat|water|swim|rip current|flood|drown|life jacket/i, 'droplet', 'sky'],
    [/belt|airbag|booster|child|car seat|heatstroke/i, 'shield', 'green'],
    [/traffick|hotline|indicators|intervene/i, 'megaphone', 'orange'],
    [/phone|texting|text\b|hand-held|wireless|message|distraction/i, 'mobile-phone', 'blue'],
    [/donor|organ|donation|anatomical/i, 'heart-hands', 'green'],
    [/litter|trash|dump|secure loads/i, 'wastebasket', 'olive'],
    [/racing|\brace\b/i, 'racing-car', 'red'],
    [/drows|fatigue|sleep|hours awake/i, 'crescent-moon', 'sky'],
    [/\b(BAC|DWI|DUI|ALR)\b/, 'prohibited', 'red'],
    [/alcohol|intoxicat|drink|drug|implied consent|open container|refusal|refusing|0\.08/i, 'prohibited', 'red'],
    [/\bvideo\b/i, 'video-camera', 'blue'],
    [/render aid|reasonable assistance|exchange name/i, 'ambulance', 'orange'],
    [/officer|police|pull over|hands on|decline a search|remain silent|complaint|citation/i, 'raised-hand', 'teal'],
    [/emergency vehicle|siren/i, 'ambulance', 'orange'],
    [/\b(STOP|YIELD)\b|Red = /, 'stop-sign', 'red'],
    [/octagon|pennant/i, 'stop-sign', 'red'],
    [/back up/i, 'prohibited', 'red'],
    [/passing|pass on/i, 'motorway', 'olive'],
    [/\bpark/i, 'p-button', 'blue'],
    [/\btrains?\b|railroad|\brails?\b|crossbuck/i, 'warning', 'orange'],
    [/school bus|school zone/i, 'warning', 'gold'],
    [/work zone|work-zone|flagger|construction|barricade|SB 1366/i, 'warning', 'orange'],
    [/breakdown|hazards on/i, 'warning', 'red'],
    [/speed law|speed limit|advisory speed/i, 'stopwatch', 'orange'],
    [/disab/i, 'heart-hands', 'teal'],
    [/pedestrian|crosswalk/i, 'person-walking', 'teal'],
    [/bicycl|cyclist/i, 'bicycle', 'teal'],
    [/motorcycl|truck|\bbus\b|oversize/i, 'oncoming-automobile', 'blue'],
    [/Move Over/, 'motorway', 'olive'],
    [/signal continuously|turn signal/i, 'right-arrow-curving-left', 'teal'],
    [/signal|arrow|steady|flashing|beacon|red X/i, 'vertical-traffic-light', 'green'],
    [/night|headlight|glare|beam/i, 'crescent-moon', 'sky'],
    [/rain|fog|weather|wet|skid|blowout/i, 'cloud-with-rain', 'sky'],
    [/insur|SR-22|financial|30\/60\/25|DL-14A/i, 'page-facing-up', 'green'],
    [/yield|right-of-way|intersection|\bturns?\b/i, 'right-arrow-curving-left', 'teal'],
    [/fine|\$|misdemeanor|felony|jail|penalt|offense|suspen/i, 'balance-scale', 'red'],
    [/\bnote\b|document|facts/i, 'memo', 'gold'],
    [/crash|911|injur|scene|hurt/i, 'ambulance', 'orange'],
    [/Green = |\bservices\b|recreation/, 'world-map', 'green'],
    [/\bsigns?\b|plaque|emblem|regulatory/i, 'stop-sign', 'red'],
    [/\bline|marking|\blanes?\b|shark|reflector|freeway/i, 'motorway', 'olive'],
    [/look|search|mirror|scan|blind spot/i, 'eyes', 'blue'],
    [/speed|mph|follow|seconds|distance|interval/i, 'stopwatch', 'orange'],
    [/license|DPS|ITAD|certificate|ADEE|renew|restriction|endorsement/i, 'identification-card', 'blue'],
    [/exam|test|question|quiz/i, 'memo', 'gold'],
    [/course|unit|chapter|minutes|handbook/i, 'open-book', 'green']
  ];
  function keyIcon(enText) {
    for (var i = 0; i < KEY_ICONS.length; i++) {
      if (KEY_ICONS[i][0].test(enText || '')) return { icon: KEY_ICONS[i][1], c: KEY_ICONS[i][2] };
    }
    return { icon: 'light-bulb', c: 'gold' };
  }

  // ---------- Public API ----------
  function render(kind, lang) {
    L = lang === 'es' ? 'es' : 'en';
    var f = FIG[kind];
    if (!f) return '';
    var body = f.html ? f.html() : svg(f.w, f.h, pick(f.label || f.caption), f.draw(), 'fg-scene');
    return '<figure class="gl-fig" data-fig="' + esc(kind) + '">' + body +
      '<figcaption>' + esc(pick(f.caption)) + '</figcaption></figure>';
  }

  window.GLFigures = {
    // Teen figures (scripts/teen/visuals_*.js) are drawn with the same helpers.
    define: function (kind, spec) {
      if (FIG[kind]) throw new Error('figure already defined: ' + kind);
      FIG[kind] = spec;
    },
    h: { t: t, pick: pick, esc: esc, svg: svg, R: R, C: C, Ln: Ln, P: P, Poly: Poly, T: T, head: head, arrow: arrow,
         car: car, octagon: octagon, person: person, bracket: bracket, rays: rays, steps: steps, grid: grid,
         ladder: ladder, stats: stats, cards: cards, signalHead: signalHead, speedSign: speedSign,
         xroads: xroads, bus: bus, stopBar: stopBar, miniRoad: miniRoad },
    render: render,
    has: function (kind) { return Object.prototype.hasOwnProperty.call(FIG, kind); },
    kinds: function () { return Object.keys(FIG); },
    keyIcon: keyIcon
  };
})();
