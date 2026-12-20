// Goodlane — teen course visuals, part 1 (chapters 1.1–1.15). Format: see visuals.js.
(function () {
  'use strict';
  var F = GLFigures, h = F.h, t = h.t, R = h.R, C = h.C, Ln = h.Ln, P = h.P, Poly = h.Poly, T = h.T;
  var car = h.car, head = h.head, person = h.person, octagon = h.octagon, rays = h.rays;

  // ---------- Small drawings shared by several figures ----------
  // Arrow whose line stops inside the head, so its end does not show past the tip.
  function arrow(x1, y1, x2, y2, lineCls, headCls) {
    var a = Math.atan2(y2 - y1, x2 - x1);
    return Ln(x1, y1, +(x2 - 9 * Math.cos(a)).toFixed(1), +(y2 - 9 * Math.sin(a)).toFixed(1), lineCls || 'f-path') + head(x2, y2, a * 180 / Math.PI, headCls);
  }
  function at(x, y, s, inner, rot) {
    return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + (s === 1 ? '' : ' scale(' + s + ')') + '">' + inner + '</g>';
  }
  // Car seen from the side, facing right; wheels rest on y = 0, centred on x = 0.
  function sideCar(cls) {
    return Poly('-30,-24 -20,-42 12,-42 26,-24', cls) + Poly('-23,-25 -16,-37 -4,-37 -4,-25', 'f-glass') + Poly('0,-25 0,-37 10,-37 19,-25', 'f-glass') +
      R(-46, -26, 92, 18, cls, 6) + C(-26, -9, 9, 'f-tire') + C(26, -9, 9, 'f-tire');
  }
  // Pickup seen from the side, facing right, with an open bed on the left.
  function sidePickup(cls) {
    return Poly('0,-24 0,-44 16,-44 30,-24', cls) + Poly('4,-26 4,-39 14,-39 23,-26', 'f-glass') + R(-50, -26, 100, 18, cls, 4) +
      C(-29, -9, 9, 'f-tire') + C(30, -9, 9, 'f-tire');
  }
  // Two-wheeler with rider seen from above, heading d (0 = up).
  function bike(x, y, d, s) {
    return at(x, y, s || 1, R(-2, -14, 4, 28, 'f-tire', 2) + R(-8, -8, 16, 3, 'f-ink', 1) + C(0, 2, 6, 'f-ped'), d);
  }
  function cross(x, y, r) { return Ln(x - r, y - r, x + r, y + r, 'f-stopbar') + Ln(x - r, y + r, x + r, y - r, 'f-stopbar'); }

  // ---------- 1.1 ----------
  F.define('p1-test-rules', {
    caption: ['Knowledge checks inside the chapters are for learning. Module tests are graded, and they never show you the correct answers.',
              'Las pruebas de conocimientos dentro de los capítulos son para aprender. Las pruebas de módulo se califican y nunca te muestran las respuestas correctas.'],
    html: function () {
      return h.steps([
        { icon: 'memo', c: 'blue', h: ['Take the module test', 'Presenta la prueba del módulo'], d: ['Module One: 20 questions, and you pass with 70 percent or better', 'Módulo Uno: 20 preguntas, y apruebas con 70 por ciento o más'] },
        { icon: 'open-book', c: 'green', h: ['If you fail, review the module', 'Si repruebas, repasa el módulo'], d: ['Reopen its chapters and pass their knowledge checks again', 'Vuelve a abrir sus capítulos y aprueba otra vez sus pruebas de conocimientos'] },
        { icon: 'counterclockwise-arrows-button', c: 'teal', h: ['Retest', 'Vuelve a presentar la prueba'], d: ['With questions you have not seen', 'Con preguntas que no has visto'] },
        { icon: 'prohibited', c: 'red', h: ['Three failed attempts end the course', 'Tres intentos reprobados terminan el curso'], d: ['Three on the same test', 'Tres en la misma prueba'] }
      ]);
    }
  });

  F.define('p1-incar-hours', {
    label: ['In-car work: 7 hours of behind-the-wheel instruction, 7 hours of observation, and 30 hours of supervised practice, at least 10 of them at night.',
            'Trabajo dentro del carro: 7 horas de instrucción al volante, 7 horas de observación y 30 horas de práctica supervisada, al menos 10 de ellas de noche.'],
    caption: ['Parent-Taught in-car work adds up to 44 hours. You may not drive at all until you hold a learner license.',
              'El trabajo dentro del carro suma 44 horas. No puedes manejar en absoluto hasta que tengas un permiso de aprendizaje.'],
    w: 480, h: 226,
    draw: function () {
      var k = 10, x0 = 20, y = 34;
      function seg(from, hours, cls, label, tcls) {
        return R(x0 + from * k, y, hours * k - 3, 46, cls, 6) + T(x0 + (from + hours / 2) * k - 1, y + 29, label, 'f-t f-tb' + (tcls || ''));
      }
      function key(i, cls, s) { return R(x0, 100 + i * 31, 18, 18, cls, 4) + T(x0 + 28, 114 + i * 31, s, 'f-t', 'start'); }
      return T(x0, 22, t('44 hours in the car', '44 horas dentro del carro'), 'f-t f-tb', 'start') +
        seg(0, 7, 'f-lgreen', '7 h') + seg(7, 7, 'f-fatigue', '7 h') + seg(14, 20, 'f-react', '20 h') + seg(34, 10, 'f-housing', '10 h', ' f-on-dark') +
        key(0, 'f-lgreen', t('7 h of behind-the-wheel instruction', '7 h de instrucción al volante')) +
        key(1, 'f-fatigue', t('7 h of in-car observation', '7 h de observación dentro del carro')) +
        key(2, 'f-react', t('30 h of supervised practice in all…', '30 h de práctica supervisada en total…')) +
        key(3, 'f-housing', t('…with at least 10 of the 30 at night', '…con al menos 10 de esas 30 de noche'));
    }
  });

  F.define('p1-hts', {
    caption: ['Most crashes happen when one part of the system fails and the other parts can’t make up for it.',
              'La mayoría de los choques ocurren cuando una parte del sistema falla y las otras no pueden compensarlo.'],
    html: function () {
      var vb = [140, 100];
      return h.cards([
        { vb: vb, h: ['People', 'Personas'], d: ['Drivers, passengers, pedestrians, cyclists, and officials', 'Conductores, pasajeros, peatones, ciclistas y funcionarios'],
          g: function () { return at(32, 52, 1.6, person(0, 0, 'f-ped')) + at(70, 52, 1.6, person(0, 0, 'f-blue')) + at(108, 52, 1.6, person(0, 0, 'f-green')); } },
        { vb: vb, h: ['Vehicles', 'Vehículos'], d: ['From bicycles and motorcycles to 18-wheelers', 'Desde bicicletas y motocicletas hasta tráileres de 18 ruedas'],
          g: function () { return R(0, 8, 140, 84, 'f-road', 8) + R(22, 20, 62, 24, 'f-trailer', 3) + R(87, 21, 20, 22, 'f-car', 4) + car(42, 70, 90, 'f-you', 0.8) + bike(100, 70, 90, 1); } },
        { vb: vb, h: ['Roadways', 'Vías'], d: ['Streets, rural roads, and freeways, with their signs, signals, and markings', 'Calles, caminos rurales y autopistas, con sus señales, semáforos y marcas'],
          g: function () { return R(0, 56, 140, 40, 'f-road') + Ln(0, 76, 140, 76, 'f-yl f-dash') + Ln(34, 30, 34, 56, 'f-post') + octagon(34, 22, 17, 'f-red') + octagon(34, 22, 14, 'f-sign-inline') + at(76, 0, 0.38, h.signalHead('g')) + Ln(99, 52, 99, 56, 'f-post'); } }
      ], 'three');
    }
  });

  F.define('p1-crash-factors', {
    label: ['Fatal crashes in Texas in 2025 by factor: not staying in a single lane 744, alcohol 500, not controlling speed 463, unsafe speed 420, pedestrian not yielding 412.',
            'Choques mortales en Texas en 2025 por factor: no mantenerse en un solo carril 744, alcohol 500, no controlar la velocidad 463, velocidad peligrosa 420, peatón que no cedió el paso 412.'],
    caption: ['Fatal crashes in Texas in 2025, by the factors officers wrote on crash reports (TxDOT). A driver chooses almost every one of them.',
              'Choques mortales en Texas en 2025, según los factores que los oficiales anotaron en los reportes (TxDOT). Casi todos son decisiones del conductor.'],
    w: 480, h: 272,
    draw: function () {
      return [[744, t('Failing to stay in a single lane', 'No mantenerse en un solo carril')],
              [500, t('Driving under the influence of alcohol', 'Manejar bajo la influencia del alcohol')],
              [463, t('Failing to control speed', 'No controlar la velocidad')],
              [420, t('Driving at an unsafe speed', 'Manejar a una velocidad peligrosa')],
              [412, t('Pedestrian failing to yield to a vehicle', 'Peatón que no le cede el paso a un vehículo')]
      ].map(function (r, i) {
        var y = 8 + i * 53, w = r[0] * 0.54;
        return T(12, y + 13, r[1], 'f-t', 'start') + R(12, y + 20, w, 20, 'f-green', 4) + T(20 + w, y + 36, String(r[0]), 'f-t f-tb', 'start');
      }).join('');
    }
  });

  // ---------- 1.2 ----------
  F.define('p1-gdl-line', {
    label: ['Timeline: learner license at 15, provisional license at 16, regular Class C at 18, and no more UNDER 21 mark at 21.',
            'Línea de tiempo: permiso de aprendizaje a los 15, licencia provisional a los 16, clase C regular a los 18 y sin la marca UNDER 21 a los 21.'],
    caption: ['15 and 16 are the youngest ages to get each license. The learner license and the provisional license both expire on your 18th birthday.',
              '15 y 16 son las edades mínimas para obtener cada licencia. El permiso de aprendizaje y la licencia provisional expiran el día que cumples 18 años.'],
    w: 480, h: 190,
    draw: function () {
      var xs = [62, 182, 302, 420], out = Ln(62, 100, 420, 100, 'f-path');
      ['15', '16', '18', '21'].forEach(function (a, i) { out += C(xs[i], 100, 25, i < 2 ? 'f-green' : 'f-housing') + T(xs[i], 107, a, 'f-sign-inv'); });
      return out +
        T(62, 152, t(['Learner', 'license'], ['Permiso de', 'aprendizaje']), 'f-t f-tb') +
        T(182, 152, t(['Provisional', 'license'], ['Licencia', 'provisional']), 'f-t f-tb') +
        T(302, 152, t(['Regular', 'Class C'], ['Clase C', 'regular']), 'f-t f-tb') +
        T(420, 152, t(['UNDER 21', 'mark ends'], ['Termina', 'UNDER 21']), 'f-t f-tb') +
        T(122, 34, t(['Hold it at', 'least 6 months'], ['Tenlo al menos', '6 meses']), 'f-t') + Ln(122, 62, 122, 92, 'f-brk') +
        T(242, 34, t(['Under-18', 'limits apply'], ['Límites para', 'menores de 18']), 'f-t') + Ln(242, 62, 242, 92, 'f-brk');
    }
  });

  F.define('p1-learner-seat', {
    label: ['Car seen from above: you drive, and a licensed adult 21 or older sits in the front seat beside you.',
            'Carro visto desde arriba: tú manejas y un adulto con licencia de 21 años o más va sentado adelante, a tu lado.'],
    caption: ['The adult beside you must be awake, not intoxicated, and watching your driving. No solo trips, and no friends in place of that adult. Green car = you.',
              'El adulto a tu lado debe estar despierto, no intoxicado y atento a tu manejo. Nada de viajes solo, ni amigos en lugar de ese adulto. Carro verde = tú.'],
    w: 480, h: 250,
    draw: function () {
      return R(176, 10, 128, 230, 'f-you', 30) + Poly('190,72 290,72 280,50 200,50', 'f-glass') + R(194, 206, 92, 16, 'f-glass', 5) +
        R(188, 104, 46, 50, 'f-seat', 8) + R(246, 104, 46, 50, 'f-seat', 8) + R(188, 164, 104, 34, 'f-seat', 8) +
        R(195, 86, 32, 6, 'f-ink', 3) + C(211, 124, 14, 'f-person') + C(269, 124, 14, 'f-ped') +
        Ln(150, 124, 194, 124, 'f-brk') + Ln(286, 124, 324, 124, 'f-brk') +
        T(144, 129, t('You drive', 'Tú manejas'), 'f-t f-tb', 'end') +
        T(330, 110, t(['Licensed adult', '21 or older,', '1+ year driving'], ['Adulto con licencia', 'de 21 años o más,', '1+ año manejando']), 'f-t f-tb', 'start');
    }
  });

  F.define('p1-provisional-steps', {
    caption: ['If you fail the knowledge or driving test, your application stays open for 90 days. After 90 days or three failed tests, you reapply and pay again.',
              'Si repruebas el examen de conocimientos o el de manejo, tu solicitud queda abierta por 90 días. Después de 90 días o de tres exámenes reprobados, vuelves a solicitar y a pagar.'],
    html: function () {
      return h.steps([
        { icon: 'identification-card', c: 'blue', h: ['Be at least 16', 'Ten al menos 16 años'], d: ['With a learner or hardship license for six months or more', 'Con permiso de aprendizaje o licencia condicional por seis meses o más'] },
        { icon: 'graduation-cap', c: 'green', h: ['Finish the full course', 'Termina el curso completo'], d: ['Classroom and in-car', 'La parte de aula y la de dentro del carro'] },
        { icon: 'laptop', c: 'teal', h: ['Complete ITTD', 'Completa ITTD'], d: ['Free DPS program of about two hours, within 90 days before the driving test', 'Programa gratuito del DPS de unas dos horas, dentro de los 90 días anteriores al examen de manejo'] },
        { icon: 'automobile', c: 'orange', h: ['Pass the driving test', 'Aprueba el examen de manejo'], d: ['At a DPS office or an approved testing school', 'En una oficina del DPS o en una escuela autorizada'] }
      ]);
    }
  });

  F.define('p1-until-18', {
    caption: ['The night and passenger limits don’t apply while a licensed adult 21 or older sits beside you. The phone ban always does.',
              'Los límites de noche y de pasajeros no aplican mientras un adulto con licencia de 21 años o más vaya a tu lado. La prohibición del teléfono sí aplica siempre.'],
    html: function () {
      var vb = [120, 112];
      return h.cards([
        { vb: vb, h: ['Midnight to 5:00 a.m.', 'De medianoche a 5:00 a.m.'], d: ['No driving, except for work, a school activity, or a medical emergency', 'No manejes, salvo por trabajo, una actividad escolar o una emergencia médica'],
          g: function () { return C(60, 56, 48, 'f-white f-sign-edge') + P('M60 56 L60 30 A26 26 0 0 1 73 78.5 Z', 'f-zone') + T(60, 27, '12', 'f-sign-t') + T(96, 60, '3', 'f-sign-t') + T(80, 88, '5', 'f-sign-t') + T(60, 98, '6', 'f-sign-t') + T(24, 60, '9', 'f-sign-t') + C(60, 56, 4, 'f-ink'); } },
        { vb: vb, h: ['One passenger under 21', 'Un pasajero menor de 21'], d: ['No more than one who isn’t family', 'No más de uno que no sea de tu familia'],
          g: function () { return R(30, 4, 60, 104, 'f-you', 14) + R(38, 22, 44, 12, 'f-glass', 3) + C(46, 50, 8, 'f-person') + C(74, 50, 8, 'f-ped') + C(46, 80, 8, 'f-ped') + C(74, 80, 8, 'f-ped') + cross(46, 80, 9) + cross(74, 80, 9); } },
        { vb: vb, h: ['No phone', 'Nada de teléfono'], d: ['Not even hands-free, except in an emergency', 'Ni siquiera con manos libres, salvo en una emergencia'],
          g: function () { return R(36, 6, 48, 100, 'f-housing', 9) + R(41, 18, 38, 72, 'f-glass-outline', 3) + Ln(22, 98, 98, 14, 'f-stopbar'); } }
      ], 'three');
    }
  });

  // ---------- 1.3 ----------
  F.define('p1-blocked-view', {
    label: ['A parked van hides a child who is about to step into the street in front of your car.',
            'Una camioneta estacionada esconde a un niño que está por salir a la calle enfrente de tu carro.'],
    caption: ['From your seat, the parked van hides the child completely. Act as if someone is there until you can see that no one is. Green car = you.',
              'Desde tu asiento, la camioneta estacionada esconde por completo al niño. Actúa como si hubiera alguien ahí hasta que puedas ver que no hay nadie. Carro verde = tú.'],
    w: 480, h: 284,
    draw: function () {
      return R(0, 46, 480, 174, 'f-road') + Ln(0, 48, 480, 48, 'f-wl') + Ln(0, 108, 480, 108, 'f-yl f-dash') +
        Poly('97,138 480,84 480,210 300,178 224,178', 'f-view') + Poly('300,178 396,196 396,220 300,220', 'f-zone') +
        R(0, 220, 480, 6, 'f-curb') +
        car(84, 144, 90, 'f-you') + R(222, 178, 78, 38, 'f-trailer', 6) + R(282, 183, 10, 28, 'f-glass', 2) + car(428, 196, 90, 'f-car') +
        person(328, 202, 'f-ped') + arrow(328, 178, 328, 146, 'f-path f-path-ink f-dash', 'f-head-car') +
        T(108, 252, t(['Slow down and', 'cover the brake'], ['Baja la velocidad', 'y cubre el freno']), 'f-t f-tb') +
        T(346, 252, t(['You can’t see', 'this spot'], ['No puedes ver', 'este lugar']), 'f-t f-tb');
    }
  });

  F.define('p1-one-second', {
    label: ['At 35 mph a car travels about 51 feet in one second.', 'A 35 mph un carro avanza unos 51 pies en un segundo.'],
    caption: ['Normal reaction time, from seeing a hazard to foot on the brake, is about 1.5 seconds. Covering the brake cuts it, and each second you save is about 50 feet of stopping room. Green car = you.',
              'El tiempo normal de reacción, de ver el peligro a poner el pie en el freno, es de unos 1.5 segundos. Cubrir el freno lo reduce, y cada segundo que ahorras son unos 50 pies para frenar. Carro verde = tú.'],
    w: 480, h: 168,
    draw: function () {
      return T(240, 26, t('35 mph for one second', 'Un segundo a 35 mph'), 'f-t f-tb') +
        R(0, 44, 480, 62, 'f-road') + Ln(0, 47, 480, 47, 'f-wl') + Ln(0, 103, 480, 103, 'f-wl') +
        car(44, 75, 90, 'f-you') + arrow(78, 75, 368, 75, 'f-path f-dash') + car(404, 75, 90, 'f-you') +
        h.bracket(67, 427, 126, t('about 51 feet', 'unos 51 pies'));
    }
  });

  F.define('p1-next-lane-stops', {
    label: ['Two lanes going the same way: the car in the next lane has stopped and hides a pedestrian crossing in front of it. You stop too.',
            'Dos carriles en la misma dirección: el carro de al lado se detuvo y esconde a un peatón que cruza enfrente. Tú también te detienes.'],
    caption: ['If the car in the next lane stops for no clear reason, assume a pedestrian is crossing in front of it. Green car = you.',
              'Si el carro del carril de al lado se detiene sin una razón clara, asume que un peatón está cruzando enfrente de él. Carro verde = tú.'],
    w: 480, h: 222,
    draw: function () {
      return R(0, 46, 480, 130, 'f-road') + Ln(0, 49, 480, 49, 'f-yl') + Ln(0, 111, 480, 111, 'f-wl f-dash') + Ln(0, 173, 480, 173, 'f-wl') +
        car(250, 142, 90, 'f-car', 1.15) + car(110, 80, 90, 'f-you', 1.15) + arrow(144, 80, 222, 80, 'f-path f-dash') + h.stopBar(234, 58, 102) +
        person(318, 146, 'f-ped') + arrow(318, 120, 318, 66, 'f-path f-path-ink f-dash', 'f-head-car') +
        T(110, 30, t('You: stop too', 'Tú: detente también'), 'f-t f-tb') + T(228, 204, t('Stopped car', 'Carro detenido'), 'f-t') + T(342, 204, t('Pedestrian', 'Peatón'), 'f-t');
    }
  });

  // ---------- 1.4 ----------
  F.define('p1-stop-at-40', {
    label: ['At 40 mph: about 88 feet while you react plus about 77 feet of braking, about 165 feet in all.',
            'A 40 mph: unos 88 pies mientras reaccionas más unos 77 pies de frenado, unos 165 pies en total.'],
    caption: ['Dry pavement. More than half of the distance goes by before the brakes even start to work. Green car = you.',
              'Pavimento seco. Más de la mitad de la distancia pasa antes de que los frenos empiecen a trabajar. Carro verde = tú.'],
    w: 480, h: 172,
    draw: function () {
      return T(260, 22, t('40 mph: about 165 feet to stop', '40 mph: unos 165 pies para detenerte'), 'f-t f-tb') +
        R(0, 40, 480, 70, 'f-road') + R(56, 54, 213, 42, 'f-react') + R(269, 54, 187, 42, 'f-brake') + car(30, 75, 90, 'f-you') +
        T(162, 81, t('88 ft', '88 pies'), 'f-t f-tb') + T(362, 81, t('77 ft', '77 pies'), 'f-t f-tb f-on-dark') +
        T(162, 136, t(['You react', '(about 1.5 seconds)'], ['Reaccionas', '(unos 1.5 segundos)']), 'f-t') + T(362, 136, t('You brake', 'Frenas'), 'f-t');
    }
  });

  F.define('p1-no-return', {
    label: ['Approaching a light: before the point you picked, stop on yellow; past it, continue at the same speed.',
            'Al acercarte a un semáforo: antes del punto que escogiste, paras con el amarillo; si ya lo pasaste, sigues a la misma velocidad.'],
    caption: ['Pick the spot while the light is still green. If it turns yellow, you already know what to do. Green car = you.',
              'Escoge el punto mientras la luz sigue en verde. Si cambia a amarillo, ya sabes qué hacer. Carro verde = tú.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 96, 480, 104, 'f-road') + R(380, 0, 84, 262, 'f-road') + Ln(0, 148, 366, 148, 'f-yl') + Ln(366, 150, 366, 198, 'f-wl f-thick') +
        Ln(212, 56, 212, 200, 'f-limit') + at(292, -2, 0.64, h.signalHead('y')) +
        car(84, 174, 90, 'f-you') + h.stopBar(196, 154, 194) + arrow(112, 174, 182, 174, 'f-path f-dash') +
        car(262, 174, 90, 'f-you') + arrow(290, 174, 352, 174, 'f-path f-dash') +
        T(212, 42, t('Point of no return', 'Punto de no retorno'), 'f-t f-tb') +
        T(100, 226, t(['Not there yet:', 'stop'], ['Aún no llegas:', 'para']), 'f-t f-tb') +
        T(288, 226, t(['Already past it:', 'same speed'], ['Ya lo pasaste:', 'misma velocidad']), 'f-t f-tb');
    }
  });

  // ---------- 1.6 ----------
  F.define('p1-restriction-codes', {
    caption: ['A restriction limits you every time you drive. An endorsement does the opposite: it adds a privilege.',
              'Una restricción te limita cada vez que manejas. Un endoso hace lo contrario: agrega un privilegio.'],
    html: function () {
      var vb = [120, 90];
      return h.cards([
        { vb: vb, h: ['A: corrective lenses', 'A: lentes correctivos'], d: ['Wear them every time you drive', 'Úsalos cada vez que manejes'],
          g: function () { return C(34, 46, 20, 'f-glass-outline') + C(86, 46, 20, 'f-glass-outline') + Ln(54, 42, 66, 42, 'f-post') + Ln(14, 42, 4, 34, 'f-post') + Ln(106, 42, 116, 34, 'f-post'); } },
        { vb: vb, h: ['B: adult in front', 'B: adulto adelante'], d: ['A licensed driver 21 or older in the front seat', 'Un conductor con licencia de 21 años o más en el asiento delantero'],
          g: function () { return R(22, 6, 76, 82, 'f-you', 14) + R(32, 14, 56, 12, 'f-glass', 3) + C(43, 52, 11, 'f-person') + C(77, 52, 11, 'f-ped'); } },
        { vb: vb, h: ['G: under-18 limits', 'G: límites para menores de 18'], d: ['Apply until the date shown', 'Aplican hasta la fecha indicada'],
          g: function () { return R(26, 10, 68, 72, 'f-white f-sign-edge', 6) + R(26, 10, 68, 18, 'f-red', 4) + T(60, 66, '18', 'f-sign-n'); } },
        { vb: vb, h: ['T: automatic only', 'T: solo automático'], d: ['Only vehicles with an automatic transmission', 'Solo vehículos con transmisión automática'],
          g: function () { return R(42, 4, 36, 82, 'f-housing', 8) + T(60, 23, 'P', 'f-sign-inv2') + T(60, 42, 'R', 'f-sign-inv2') + T(60, 61, 'N', 'f-sign-inv2') + T(60, 80, 'D', 'f-sign-inv2') + head(37, 74, 0); } }
      ], 'four');
    }
  });

  F.define('p1-license-actions', {
    caption: ['After most suspensions you pay a reinstatement fee, usually $100, and sometimes file an SR-22 insurance certificate.',
              'Después de la mayoría de las suspensiones pagas una cuota de restablecimiento, normalmente de $100, y a veces presentas un certificado de seguro SR-22.'],
    html: function () {
      return h.grid([
        { icon: 'hourglass-not-done', c: 'gold', h: ['Suspension', 'Suspensión'], d: ['Your privilege is withdrawn for a set period', 'Te retiran el privilegio por un periodo determinado'] },
        { icon: 'prohibited', c: 'red', h: ['Revocation', 'Revocación'], d: ['Your license ends; apply again after the period', 'Tu licencia termina; vuelve a solicitarla después del periodo'] },
        { icon: 'cross-mark', c: 'orange', h: ['Cancellation', 'Cancelación'], d: ['You no longer qualify, such as when a parent withdraws consent', 'Ya no calificas, por ejemplo si tu papá o tu mamá retira su consentimiento'] },
        { icon: 'locked', c: 'blue', h: ['Denial', 'Denegación'], d: ['DPS refuses to issue a license at all', 'El DPS se niega a emitirte una licencia'] }
      ]);
    }
  });

  // ---------- 1.7 ----------
  F.define('p1-three-pieces', {
    caption: ['One missing piece can mean a ticket, a towed car, or a suspended license, even if you drive perfectly.',
              'Si falta una pieza, puede significar una multa, que se lleven tu carro con grúa o una licencia suspendida, aunque manejes perfectamente.'],
    html: function () {
      var vb = [140, 92];
      function lines(x, y, w) { return R(x, y, w, 6, 'f-person', 3) + R(x, y + 14, w - 12, 6, 'f-person', 3) + R(x, y + 28, w - 4, 6, 'f-person', 3); }
      return h.cards([
        { vb: vb, h: ['Licensed driver', 'Conductor con licencia'], d: ['Your license covers you', 'Tu licencia te cubre a ti'],
          g: function () { return R(8, 8, 124, 76, 'f-white f-sign-edge', 9) + R(18, 22, 38, 48, 'f-view', 4) + C(37, 38, 9, 'f-person') + R(24, 50, 26, 20, 'f-person', 6) + lines(68, 28, 54); } },
        { vb: vb, h: ['Registered vehicle', 'Vehículo registrado'], d: ['Renewed every year', 'Se renueva cada año'],
          g: function () { return R(6, 14, 128, 64, 'f-white f-sign-edge', 9) + T(70, 34, 'TEXAS', 'f-sign-t') + T(70, 62, 'ABC 1234', 'f-sign-n2') + C(17, 25, 3, 'f-lamp-off') + C(123, 25, 3, 'f-lamp-off'); } },
        { vb: vb, h: ['Liability insurance', 'Seguro de responsabilidad civil'], d: ['Pays if the car hurts someone', 'Paga si el carro lastima a alguien'],
          g: function () { return R(8, 8, 124, 76, 'f-white f-sign-edge', 9) + R(16, 16, 108, 20, 'f-green', 4) + T(70, 32, t('INSURANCE', 'SEGURO'), 'f-sign-inv2') + lines(22, 44, 94); } }
      ], 'three');
    }
  });

  F.define('p1-rear-check', {
    label: ['Back of a car with its required lights, plate light, and tire tread marked.',
            'Parte trasera de un carro con las luces obligatorias, la luz de la placa y el dibujo de las llantas.'],
    caption: ['An officer can stop you and cite you for a defect. Also check two headlights, working wipers, the horn, the brakes, and a mirror that shows at least 200 feet behind you.',
              'Un agente te puede detener y multar por un defecto. Revisa también dos faros delanteros, los limpiaparabrisas, el claxon, los frenos y un espejo que muestre por lo menos 200 pies detrás de ti.'],
    w: 480, h: 254,
    draw: function () {
      return R(154, 196, 30, 38, 'f-tire', 5) + R(296, 196, 30, 38, 'f-tire', 5) +
        Poly('166,118 190,54 290,54 314,118', 'f-you') + Poly('182,112 200,66 280,66 298,112', 'f-glass') + R(138, 110, 204, 92, 'f-you', 16) +
        R(220, 56, 40, 7, 'f-red', 3) + R(144, 124, 36, 18, 'f-red', 4) + R(300, 124, 36, 18, 'f-red', 4) + R(144, 146, 36, 10, 'f-orange', 3) + R(300, 146, 36, 10, 'f-orange', 3) +
        R(208, 142, 64, 32, 'f-white f-sign-edge', 4) + R(230, 131, 20, 6, 'f-yellow', 2) + T(240, 163, 'TEXAS', 'f-sign-t') +
        T(240, 24, t('Third brake light, if it has one', 'Tercera luz de freno, si la tiene'), 'f-t f-tb') + Ln(240, 32, 240, 54, 'f-brk') +
        T(6, 72, t(['2 taillights and', '2 brake lights'], ['2 luces traseras y', '2 luces de freno']), 'f-t f-tb', 'start') + Ln(100, 100, 146, 130, 'f-brk') +
        T(6, 190, t('Turn signals', 'Direccionales'), 'f-t f-tb', 'start') + Ln(90, 174, 146, 152, 'f-brk') +
        T(476, 72, t(['White light', 'on the plate'], ['Luz blanca', 'en la placa']), 'f-t f-tb', 'end') + P('M384 92 L352 92 L252 133', 'f-brk') +
        T(476, 214, t(['Tread: at least', '2/32 inch'], ['Dibujo: 2/32 de', 'pulgada o más']), 'f-t f-tb', 'end') + Ln(t(366, 356), 218, 328, 218, 'f-brk');
    }
  });

  F.define('p1-coverage', {
    caption: ['The green outline marks what each coverage pays for. Liability is the one the law requires; 30/60/25 is the minimum. Green car = you.',
              'El contorno verde marca lo que paga cada cobertura. La de responsabilidad civil es la que exige la ley; 30/60/25 es el mínimo. Carro verde = tú.'],
    html: function () {
      var vb = [160, 88];
      function ring(x, w) { return R(x, 24, w, 42, 'f-path', 11); }
      function road() { return R(0, 10, 160, 70, 'f-road', 8); }
      return h.cards([
        { vb: vb, h: ['Liability', 'Responsabilidad civil'], d: ['Harm you cause to other people and their property', 'El daño que les causas a otras personas y a su propiedad'],
          g: function () { return road() + car(44, 45, 90, 'f-you') + car(102, 45, 90, 'f-car') + ring(73, 58); } },
        { vb: vb, h: ['Collision', 'Colisión'], d: ['Repairs to your own car after a crash', 'La reparación de tu propio carro después de un choque'],
          g: function () { return road() + car(50, 45, 90, 'f-you') + car(108, 45, 90, 'f-car') + ring(21, 58); } },
        { vb: vb, h: ['Comprehensive', 'Cobertura amplia'], d: ['Things like theft, hail, or flood damage', 'Cosas como robo, granizo o daños por inundación'],
          g: function () { var o = road(); [[30, 18], [56, 74], [84, 17], [112, 20], [128, 48], [26, 52], [100, 74], [138, 72]].forEach(function (p) { o += C(p[0], p[1], 3.5, 'f-white'); }); return o + car(80, 45, 90, 'f-you') + ring(51, 58); } },
        { vb: vb, h: ['Uninsured motorist', 'Motorista sin seguro'], d: ['You, when the driver who hits you has no insurance or not enough', 'A ti, cuando quien te choca no tiene seguro o no tiene suficiente'],
          g: function () { return road() + car(44, 45, 90, 'f-car') + car(102, 45, 90, 'f-you') + ring(73, 58); } }
      ], 'two');
    }
  });

  // ---------- 1.8 ----------
  F.define('p1-uncontrolled', {
    label: ['Intersection with no signs or signals: you yield to a car already in it and to a car coming from your right.',
            'Intersección sin letreros ni semáforos: cedes el paso al carro que ya está adentro y al que viene por tu derecha.'],
    caption: ['No signs, no signals. Slow down early, yield to both cars, and check to the left too, because the other driver may not know the rule. Green car = you.',
              'Sin letreros ni semáforos. Baja la velocidad con tiempo, cede el paso a los dos carros y revisa también a la izquierda, porque el otro conductor quizá no conozca la regla. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      return h.xroads(false) + car(215, 168, 180, 'f-car') + arrow(215, 198, 215, 300, 'f-path f-path-ink', 'f-head-car') +
        car(370, 155, -90, 'f-car') + arrow(342, 155, 252, 155, 'f-path f-path-ink f-dash', 'f-head-car') + car(265, 268, 0, 'f-you') +
        T(95, 50, t(['Already inside:', 'goes first'], ['Ya está adentro:', 'pasa primero']), 'f-t f-tb') +
        T(385, 50, t(['From your right:', 'goes first'], ['Por tu derecha:', 'pasa primero']), 'f-t f-tb') +
        T(385, 296, t('You yield', 'Tú cedes el paso'), 'f-t f-tb');
    }
  });

  F.define('p1-bigger-road', {
    caption: ['In all three, you yield: the busier, faster, through road keeps moving. Green car = you.',
              'En los tres casos tú cedes el paso: el camino principal, más transitado y más rápido, sigue avanzando. Carro verde = tú.'],
    html: function () {
      var vb = [140, 130];
      function two() { return R(0, 14, 140, 52, 'f-road') + Ln(0, 40, 140, 40, 'f-yl') + car(34, 53, 90, 'f-car', 0.55) + car(108, 27, -90, 'f-car', 0.55); }
      function you() { return car(82, 104, 0, 'f-you', 0.7); }
      return h.cards([
        { vb: vb, h: ['Divided road, or 3+ lanes', 'Camino dividido, o de 3+ carriles'], d: ['Your road has one or two lanes', 'El tuyo tiene uno o dos carriles'],
          g: function () { return R(45, 66, 50, 64, 'f-road') + Ln(70, 78, 70, 130, 'f-yl') + R(0, 0, 140, 30, 'f-road') + R(0, 30, 140, 10, 'f-median') + R(0, 40, 140, 30, 'f-road') + Ln(0, 15, 140, 15, 'f-wl f-dash') + Ln(0, 55, 140, 55, 'f-wl f-dash') +
            car(26, 63, 90, 'f-car', 0.45) + car(112, 7, -90, 'f-car', 0.45) + you(); } },
        { vb: vb, h: ['Paved road', 'Camino pavimentado'], d: ['Your road is unpaved', 'El tuyo no está pavimentado'],
          g: function () { return R(45, 66, 50, 64, 'f-dirt') + two() + you(); } },
        { vb: vb, h: ['Through road at a T', 'Camino que continúa en una T'], d: ['Your road ends, so you stop and yield', 'El tuyo termina: te detienes y cedes el paso'],
          g: function () { return R(45, 66, 50, 64, 'f-road') + Ln(70, 78, 70, 130, 'f-yl') + Ln(72, 78, 95, 78, 'f-wl f-thick') + two() + you(); } }
      ], 'three');
    }
  });

  F.define('p1-same-lane', {
    label: ['Three lanes in the same direction: two cars move toward the middle lane; the car coming from the left goes first and the one from the right yields.',
            'Tres carriles en la misma dirección: dos carros van hacia el carril de en medio; pasa primero el que viene de la izquierda y cede el de la derecha.'],
    caption: ['Two drivers want the middle lane at the same time. The one moving in from the right yields. Green car = you.',
              'Dos conductores quieren el carril de en medio al mismo tiempo. Cede el paso el que entra desde la derecha. Carro verde = tú.'],
    w: 480, h: 232,
    draw: function () {
      return R(0, 40, 480, 150, 'f-road') + Ln(0, 43, 480, 43, 'f-yl') + Ln(0, 90, 480, 90, 'f-wl f-dash') + Ln(0, 140, 480, 140, 'f-wl f-dash') + Ln(0, 187, 480, 187, 'f-wl') +
        car(110, 66, 90, 'f-car') + P('M138 66 C210 66 220 115 310 115', 'f-path f-path-ink') + head(322, 115, 0, 'f-head-car') +
        car(110, 164, 90, 'f-you') + P('M138 164 C170 164 185 156 204 146', 'f-path f-dash') + Ln(202, 130, 220, 154, 'f-stopbar') +
        T(10, 26, t('From the left: goes first', 'Desde la izquierda: pasa primero'), 'f-t f-tb', 'start') +
        T(10, 216, t('From the right: you yield', 'Desde la derecha: tú cedes el paso'), 'f-t f-tb', 'start');
    }
  });

  F.define('p1-move-over', {
    label: ['A tow truck is stopped on the shoulder with its lights on. You move to the lane farther from it, or slow to 20 mph below the limit.',
            'Una grúa está detenida en el acotamiento con las luces encendidas. Te pasas al carril más alejado, o bajas a 20 mph por debajo del límite.'],
    caption: ['The law covers police, fire, emergency, tow, TxDOT, highway work, and utility vehicles stopped with their lights on. Green car = you.',
              'La ley cubre vehículos de policía, bomberos, emergencia, grúas, del TxDOT, de obras de carretera y de servicios públicos detenidos con las luces encendidas. Carro verde = tú.'],
    w: 480, h: 246,
    draw: function () {
      return T(10, 26, t('Leave the lane closest to it', 'Salte del carril más cercano'), 'f-t f-tb', 'start') +
        R(0, 42, 480, 104, 'f-road') + R(0, 146, 480, 42, 'f-shoulder') + Ln(0, 45, 480, 45, 'f-yl') + Ln(0, 94, 480, 94, 'f-wl f-dash') + Ln(0, 146, 480, 146, 'f-wl') +
        R(296, 154, 48, 26, 'f-trailer', 3) + R(346, 155, 24, 24, 'f-car', 5) + C(352, 161, 4, 'f-yellow') + C(352, 173, 4, 'f-yellow') + rays(352, 167, 15, 21, 'f-arrowboard') +
        car(60, 120, 90, 'f-you') + P('M88 120 C160 120 180 70 260 70 L420 70', 'f-path f-dash') + head(434, 70, 0) +
        T(240, 212, t(['Or slow to 20 mph below the limit', '(to 5 mph if the limit is under 25)'], ['O baja a 20 mph por debajo del límite', '(a 5 mph si el límite es menor de 25)']), 'f-t f-tb');
    }
  });

  F.define('p1-bus-both-ways', {
    label: ['A school bus with flashing red lights: the car behind it and the car coming toward it both stop.',
            'Un autobús escolar con luces rojas intermitentes: se detienen el carro de atrás y el que viene de frente.'],
    caption: ['Stay stopped until the bus moves again, the driver signals you to proceed, or the red lights stop flashing. Green car = you.',
              'Quédate detenido hasta que el autobús vuelva a avanzar, el conductor te haga señas para seguir o las luces rojas dejen de parpadear. Carro verde = tú.'],
    w: 480, h: 230,
    draw: function () {
      return R(0, 50, 480, 120, 'f-road') + Ln(0, 53, 480, 53, 'f-wl') + Ln(0, 107, 480, 107, 'f-yl') + Ln(0, 113, 480, 113, 'f-yl') + Ln(0, 167, 480, 167, 'f-wl') +
        h.bus(260, 144, 90) + C(217, 134, 4, 'f-red') + C(217, 154, 4, 'f-red') + Ln(208, 130, 200, 126, 'f-stopbar') + Ln(207, 144, 197, 144, 'f-stopbar') + Ln(208, 158, 200, 162, 'f-stopbar') +
        person(322, 196, 'f-ped') + person(346, 196, 'f-blue') +
        car(96, 142, 90, 'f-you') + h.stopBar(138, 122, 162) + car(424, 80, -90, 'f-car') + h.stopBar(382, 60, 100) +
        T(96, 200, t('Behind it: stop', 'Vas detrás: detente'), 'f-t f-tb') + T(470, 34, t('Coming toward it: stop', 'Vienes de frente: detente'), 'f-t f-tb', 'end');
    }
  });

  // ---------- 1.9 ----------
  F.define('p1-where-to-stop', {
    caption: ['A stop sign means a full stop, not a rolling slow-down, every time. Use the first of these places that is there. Green car = you.',
              'Un letrero de alto significa detenerte por completo, no solo frenar sin llegar a parar, siempre. Usa el primero de estos lugares que haya. Carro verde = tú.'],
    html: function () {
      var vb = [140, 140];
      function scene(line, zebra, y) {
        var o = R(0, 0, 140, 44, 'f-road') + Ln(0, 22, 140, 22, 'f-yl') + R(42, 40, 56, 100, 'f-road') + Ln(70, zebra ? 72 : 52, 70, 140, 'f-yl');
        if (zebra) for (var x = 45; x < 96; x += 9) o += R(x, 49, 5, 16, 'f-zebra');
        if (line) o += Ln(72, 75, 98, 75, 'f-wl f-thick');
        return o + octagon(114, 76, 11, 'f-red') + Ln(114, 87, 114, 104, 'f-post') + car(84, y, 0, 'f-you', 0.75);
      }
      return h.cards([
        { vb: vb, h: ['1. At the stop line', '1. En la línea de alto'], d: ['If there is one', 'Si la hay'], g: function () { return scene(true, true, 99); } },
        { vb: vb, h: ['2. Before the crosswalk', '2. Antes del cruce peatonal'], d: ['If there is no line', 'Si no hay línea'], g: function () { return scene(false, true, 90); } },
        { vb: vb, h: ['3. Where you can see traffic', '3. Donde puedas ver el tráfico'], d: ['If there is no crosswalk. Stop before you enter the intersection', 'Si no hay cruce peatonal. Detente antes de entrar a la intersección'], g: function () { return scene(false, false, 69); } }
      ], 'three');
    }
  });

  F.define('p1-barricade', {
    label: ['Two barricades: stripes that slope down to the right mean pass on the right; stripes that slope down to the left mean pass on the left.',
            'Dos barricadas: si las rayas bajan hacia la derecha, pasa por la derecha; si bajan hacia la izquierda, pasa por la izquierda.'],
    caption: ['The diagonal stripes slope down toward the side you should pass on. If a flagger is there, obey the flagger.',
              'Las rayas diagonales bajan hacia el lado por el que debes pasar. Si hay un abanderado, obedécelo.'],
    w: 480, h: 218,
    draw: function () {
      function board(x, right) {
        var o = Ln(x + 24, 30, x + 24, 142, 'f-post') + Ln(x + 156, 30, x + 156, 142, 'f-post') + Ln(x + 8, 142, x + 40, 142, 'f-post') + Ln(x + 140, 142, x + 172, 142, 'f-post');
        [34, 84].forEach(function (y) {
          o += R(x, y, 180, 30, 'f-white');
          for (var i = 0; i < 5; i++) {
            var a = x + 1 + i * 35, b = a + 24;
            o += right ? Poly(a + ',' + y + ' ' + (a + 14) + ',' + y + ' ' + (b + 14) + ',' + (y + 30) + ' ' + b + ',' + (y + 30), 'f-orange')
                       : Poly(b + ',' + y + ' ' + (b + 14) + ',' + y + ' ' + (a + 14) + ',' + (y + 30) + ' ' + a + ',' + (y + 30), 'f-orange');
          }
          o += R(x, y, 180, 30, 'f-sign-inline-dark');
        });
        return o + (right ? arrow(x + 50, 172, x + 130, 172) : arrow(x + 130, 172, x + 50, 172)) +
          T(x + 90, 204, right ? t('Pass on the right', 'Pasa por la derecha') : t('Pass on the left', 'Pasa por la izquierda'), 'f-t f-tb');
      }
      return board(30, false) + board(270, true);
    }
  });

  F.define('p1-slow-vehicle', {
    label: ['Slow-moving vehicle emblem, an orange triangle with a red border, and a car closing in on a tractor.',
            'Emblema de vehículo de movimiento lento, un triángulo naranja con borde rojo, y un carro que se acerca a un tractor.'],
    caption: ['You close the gap much faster than you expect. Pass only where it is legal and you can see far enough ahead. Green car = you.',
              'Cierras la distancia mucho más rápido de lo que esperas. Rebasa solo donde sea legal y puedas ver lo suficientemente lejos. Carro verde = tú.'],
    w: 480, h: 216,
    draw: function () {
      return Poly('86,24 106,24 176,144 166,162 26,162 16,144', 'f-red') + Poly('96,56 146,144 46,144', 'f-orange') +
        T(96, 194, t('25 mph or less', '25 mph o menos'), 'f-t f-tb') +
        R(204, 40, 276, 116, 'f-road') + Ln(204, 43, 480, 43, 'f-wl') + Ln(204, 98, 480, 98, 'f-yl f-dash') + Ln(204, 153, 480, 153, 'f-wl') +
        car(240, 127, 90, 'f-you') + arrow(270, 127, 376, 127, 'f-path f-dash') +
        R(396, 104, 26, 10, 'f-tire', 3) + R(396, 140, 26, 10, 'f-tire', 3) + R(438, 109, 16, 7, 'f-tire', 2) + R(438, 138, 16, 7, 'f-tire', 2) + R(394, 114, 66, 26, 'f-green', 5) + R(402, 118, 22, 18, 'f-glass', 3) + Poly('386,127 394,119 394,135', 'f-orange') +
        T(342, 194, t('Slow down early', 'Baja la velocidad con tiempo'), 'f-t f-tb');
    }
  });

  // ---------- 1.10 ----------
  F.define('p1-hybrid-beacon', {
    caption: ['A pedestrian hybrid beacon, step by step. It is installed only at marked crosswalks.',
              'Una señal híbrida de advertencia para peatones, paso a paso. Se instala solo en cruces peatonales marcados.'],
    html: function () {
      var vb = [120, 92];
      function lights(l, r, y, flash) {
        return R(12, 12, 96, 40, 'f-housing', 9) + R(38, 44, 44, 40, 'f-housing', 9) + C(35, 32, 13, l ? 'f-red' : 'f-lamp-off') + C(85, 32, 13, r ? 'f-red' : 'f-lamp-off') + C(60, 65, 13, y ? 'f-yellow' : 'f-lamp-off') +
          (flash === 'y' ? Ln(30, 60, 18, 57, 'f-ray') + Ln(30, 71, 18, 75, 'f-ray') + Ln(90, 60, 102, 57, 'f-ray') + Ln(90, 71, 102, 75, 'f-ray') : '') +
          (flash === 'r' ? Ln(6, 18, -2, 12, 'f-ray') + Ln(6, 32, -4, 32, 'f-ray') + Ln(6, 46, -2, 52, 'f-ray') : '');
      }
      return h.cards([
        { vb: vb, h: ['1. Dark', '1. Apagada'], d: ['No one has pressed the button', 'Nadie ha apretado el botón'], g: function () { return lights(0, 0, 0); } },
        { vb: vb, h: ['2. Flashing yellow', '2. Amarillo intermitente'], d: ['Slow down', 'Reduce la velocidad'], g: function () { return lights(0, 0, 1, 'y'); } },
        { vb: vb, h: ['3. Steady yellow', '3. Amarillo fijo'], d: ['Prepare to stop', 'Prepárate para detenerte'], g: function () { return lights(0, 0, 1); } },
        { vb: vb, h: ['4. Steady red', '4. Rojo fijo'], d: ['Stop', 'Alto'], g: function () { return lights(1, 1, 0); } },
        { vb: vb, h: ['5. Alternating flashing red', '5. Rojo intermitente alternado'], d: ['Stop, then go only if the crosswalk is clear', 'Detente y luego avanza solo si el cruce peatonal está despejado'], g: function () { return lights(1, 0, 0, 'r'); } }
      ], 'three');
    }
  });

  F.define('p1-lane-signals', {
    label: ['Signals over three lanes: a red X, a yellow X, and a green downward arrow.', 'Señales sobre tres carriles: una X roja, una X amarilla y una flecha verde hacia abajo.'],
    caption: ['Each signal controls only the lane under it. Green car = you.', 'Cada señal controla solo el carril que está debajo. Carro verde = tú.'],
    w: 480, h: 262,
    draw: function () {
      function box(x) { return R(x - 30, 12, 60, 60, 'f-housing', 9); }
      return R(24, 84, 432, 178, 'f-road') + Ln(27, 84, 27, 262, 'f-yl') + Ln(168, 84, 168, 262, 'f-wl f-dash') + Ln(312, 84, 312, 262, 'f-wl f-dash') + Ln(453, 84, 453, 262, 'f-wl') +
        box(96) + cross(96, 42, 17) + box(240) + Ln(223, 25, 257, 59, 'f-arrowboard') + Ln(223, 59, 257, 25, 'f-arrowboard') +
        box(384) + R(379, 22, 10, 24, 'f-lgreen') + Poly('384,64 366,44 402,44', 'f-lgreen') +
        T(96, 118, t(['Do not drive', 'in this lane'], ['No manejes en', 'este carril']), 'f-t f-tb f-on-road') +
        T(240, 118, t(['Get ready to', 'leave safely'], ['Prepárate', 'para salir']), 'f-t f-tb f-on-road') +
        T(384, 118, t(['You may drive', 'in this lane'], ['Puedes manejar', 'en este carril']), 'f-t f-tb f-on-road') +
        car(384, 222, 0, 'f-you') + arrow(384, 192, 384, 156, 'f-path');
    }
  });

  F.define('p1-center-lines', {
    caption: ['Yellow separates opposite directions; white separates the same direction. A broken line only allows a pass; it never makes one safe. Green car = you.',
              'El amarillo separa direcciones opuestas; el blanco separa la misma dirección. Una línea discontinua solo permite rebasar; nunca hace que sea seguro. Carro verde = tú.'],
    html: function () {
      var vb = [160, 100];
      return h.cards([
        { vb: vb, h: ['Broken yellow', 'Amarilla discontinua'], d: ['Either side may pass when it is safe', 'Ambos lados pueden rebasar cuando sea seguro'], g: function () { return h.miniRoad(Ln(0, 55, 160, 55, 'f-yl f-dash')); } },
        { vb: vb, h: ['Solid yellow on your side', 'Amarilla continua de tu lado'], d: ['You may not pass; the broken side may', 'Tú no puedes rebasar; el lado discontinuo sí'], g: function () { return h.miniRoad(Ln(0, 51, 160, 51, 'f-yl f-dash') + Ln(0, 59, 160, 59, 'f-yl')); } },
        { vb: vb, h: ['Double solid yellow', 'Doble amarilla continua'], d: ['No passing in either direction', 'No se puede rebasar en ninguna dirección'], g: function () { return h.miniRoad(Ln(0, 51, 160, 51, 'f-yl') + Ln(0, 59, 160, 59, 'f-yl')); } },
        { vb: vb, h: ['Double solid white', 'Doble blanca continua'], d: ['Same direction, but you may not cross it', 'Misma dirección, pero no puedes cruzarla'], g: function () { return h.miniRoad(Ln(0, 51, 160, 51, 'f-wl') + Ln(0, 59, 160, 59, 'f-wl'), true); } }
      ], 'two');
    }
  });

  F.define('p1-road-symbols', {
    caption: ['Painted symbols tell you where to stop, where to yield, and who uses the lane. Each one is shown the way you see it from your car.',
              'Los símbolos pintados te dicen dónde detenerte, dónde ceder el paso y quién usa el carril. Cada uno se ve como lo verías desde tu carro.'],
    html: function () {
      var vb = [120, 104];
      function lane(inner) { return function () { return R(8, 0, 104, 104, 'f-road', 8) + inner; }; }
      var teeth = '', zebra = '';
      for (var i = 0; i < 5; i++) teeth += Poly((16 + i * 18) + ',42 ' + (30 + i * 18) + ',42 ' + (23 + i * 18) + ',62', 'f-markfill');
      for (var z = 0; z < 6; z++) zebra += R(15 + z * 16, 14, 9, 34, 'f-zebra');
      return h.cards([
        { vb: vb, h: ['Stop line and crosswalk', 'Línea de alto y cruce peatonal'], d: ['Stop before the line', 'Detente antes de la línea'], g: lane(zebra + R(14, 66, 92, 10, 'f-zebra')) },
        { vb: vb, h: ['Shark’s teeth', 'Dientes de tiburón'], d: ['Yield here', 'Cede el paso aquí'], g: lane(teeth) },
        { vb: vb, h: ['ONLY with an arrow', 'ONLY con una flecha'], d: ['This lane must turn', 'Este carril debe dar vuelta'], g: lane(T(60, 90, 'ONLY', 'f-sign-inv') + P('M72 64 V32 H50', 'f-mark') + head(34, 32, 180, 'f-markfill', 17)) },
        { vb: vb, h: ['Diamond', 'Diamante'], d: ['High-occupancy vehicle (HOV) lane', 'Carril para vehículos de alta ocupación (HOV)'], g: lane(P('M60 14 L80 52 L60 90 L40 52 Z', 'f-mark')) },
        { vb: vb, h: ['Bicycle and two chevrons', 'Bicicleta y dos flechas en V'], d: ['Shared lane: cyclists are likely to ride here', 'Carril compartido: es probable que aquí vayan ciclistas'],
          g: lane(P('M40 24 L60 10 L80 24', 'f-mark') + P('M40 40 L60 26 L80 40', 'f-mark') + C(40, 80, 13, 'f-mark') + C(82, 80, 13, 'f-mark') + P('M40 80 L52 62 H72 L60 80 H40 M52 62 L60 80 M82 80 L70 54 H77 M47 58 H56', 'f-mark')) },
        { vb: vb, h: ['Diagonal or V stripes', 'Rayas diagonales o en V'], d: ['Do not drive here', 'No manejes por aquí'], g: lane(P('M60 8 L18 98 M60 8 L102 98 M48 42 L60 54 L72 42 M38 62 L60 82 L82 62', 'f-mark')) }
      ], 'three');
    }
  });

  // ---------- 1.11 ----------
  F.define('p1-no-pass-places', {
    caption: ['Texas law does not let you drive on the left side of the road in any of these places. Green car = you.',
              'La ley de Texas no te deja manejar por el lado izquierdo del camino en ninguno de estos lugares. Carro verde = tú.'],
    html: function () {
      var vb = [160, 96];
      return h.cards([
        { vb: vb, h: ['No-passing zone', 'Zona de no rebasar'], d: ['From where it starts to where it ends', 'Desde donde empieza hasta donde termina'],
          g: function () { return R(0, 40, 160, 56, 'f-road') + Ln(0, 68, 160, 68, 'f-yl') + car(40, 83, 90, 'f-you', 0.6) + Ln(94, 26, 94, 40, 'f-post') + Poly('86,2 138,16 86,30', 'f-yellow f-sign-edge'); } },
        { vb: vb, h: ['Hill or curve', 'Colina o curva'], d: ['Where you can’t see far enough ahead', 'Donde no puedes ver lo suficientemente lejos'],
          g: function () { return P('M0 96 V84 H10 L64 44 Q80 32 96 44 L150 84 H160 V96 Z', 'f-road') + at(37, 64, 0.42, sideCar('f-you'), -36.5) + at(123, 64, 0.42, '<g transform="scale(-1 1)">' + sideCar('f-car') + '</g>', 36.5); } },
        { vb: vb, h: ['Intersection or railroad crossing', 'Intersección o cruce de ferrocarril'], d: ['Within 100 feet', 'A menos de 100 pies'],
          g: function () { return R(0, 24, 160, 48, 'f-road') + R(104, 0, 38, 96, 'f-road') + Ln(0, 48, 100, 48, 'f-yl') + Ln(146, 48, 160, 48, 'f-yl') + car(34, 60, 90, 'f-you', 0.6) + Ln(54, 84, 102, 84, 'f-brk') + Ln(54, 78, 54, 90, 'f-brk') + Ln(102, 78, 102, 90, 'f-brk'); } },
        { vb: vb, h: ['Bridge, viaduct, or tunnel', 'Puente, viaducto o túnel'], d: ['Within 100 feet', 'A menos de 100 pies'],
          g: function () { return R(92, 0, 68, 96, 'f-water') + R(0, 24, 160, 48, 'f-road') + Ln(92, 22, 160, 22, 'f-post') + Ln(92, 74, 160, 74, 'f-post') + Ln(0, 48, 160, 48, 'f-yl') + car(30, 60, 90, 'f-you', 0.6) + Ln(48, 84, 90, 84, 'f-brk') + Ln(48, 78, 48, 90, 'f-brk') + Ln(90, 78, 90, 90, 'f-brk'); } }
      ], 'two');
    }
  });

  F.define('p1-turn-lanes', {
    label: ['Right turn: from the right lane into the nearest lane. Left turn: from the farthest left lane for your direction.',
            'Vuelta a la derecha: del carril derecho al carril más cercano. Vuelta a la izquierda: desde el carril más a la izquierda en tu dirección.'],
    caption: ['Signal at least 100 feet before the turn. Turning left, yield to oncoming traffic and keep your wheels straight while you wait. Green car = you.',
              'Pon la direccional por lo menos 100 pies antes de la vuelta. Para dar vuelta a la izquierda, cede el paso al tráfico de frente y mantén las llantas derechas mientras esperas. Carro verde = tú.'],
    w: 480, h: 372,
    draw: function () {
      return R(160, 0, 160, 372, 'f-road') + R(0, 60, 480, 160, 'f-road') +
        Ln(240, 0, 240, 60, 'f-yl') + Ln(240, 220, 240, 372, 'f-yl') + Ln(0, 140, 160, 140, 'f-yl') + Ln(320, 140, 480, 140, 'f-yl') +
        Ln(200, 0, 200, 60, 'f-wl f-dash') + Ln(280, 0, 280, 60, 'f-wl f-dash') + Ln(200, 224, 200, 372, 'f-wl f-dash') + Ln(280, 224, 280, 372, 'f-wl f-dash') +
        Ln(0, 100, 160, 100, 'f-wl f-dash') + Ln(0, 180, 160, 180, 'f-wl f-dash') + Ln(320, 100, 480, 100, 'f-wl f-dash') + Ln(320, 180, 480, 180, 'f-wl f-dash') +
        car(260, 270, 0, 'f-you') + P('M260 242 Q260 120 120 120', 'f-path') + head(106, 120, 180) +
        car(300, 318, 0, 'f-you') + P('M300 290 V250 Q300 200 350 200 H390', 'f-path') + head(404, 200, 0) +
        T(10, 262, t(['Left turn: start', 'from the farthest', 'left lane'], ['A la izquierda:', 'desde el carril', 'más a la izquierda']), 'f-t f-tb', 'start') +
        T(332, 262, t(['Right turn:', 'into the', 'nearest lane'], ['A la derecha:', 'hacia el carril', 'más cercano']), 'f-t f-tb', 'start');
    }
  });

  F.define('p1-parking-distances', {
    label: ['No parking within 15 feet of a fire hydrant, 20 feet of a crosswalk at an intersection, 30 feet of a stop sign, yield sign, or signal, or 50 feet of the nearest railroad rail.',
            'No te estaciones a menos de 15 pies de un hidrante, 20 pies de un cruce peatonal en una intersección, 30 pies de un letrero de alto, ceda el paso o semáforo, ni 50 pies del riel más cercano.'],
    caption: ['Keep the red space empty. Also stay 20 feet from a fire station driveway (75 feet on the opposite side), and never block a driveway.',
              'Deja libre el espacio rojo. También quédate a 20 pies de la entrada de una estación de bomberos (75 pies del lado opuesto) y nunca tapes una entrada de cochera.'],
    w: 480, h: 330,
    draw: function () {
      function row(i, ft, label, art) {
        var y = i * 84;
        return T(6, y + 20, label, 'f-t f-tb', 'start') + R(0, y + 30, 480, 42, 'f-road') + art(y + 51) + R(54, y + 33, ft * 7, 36, 'f-zone') +
          car(54 + ft * 7 + 25, y + 51, 90, 'f-car');
      }
      return row(0, 15, t('Fire hydrant: 15 feet', 'Hidrante: 15 pies'), function (y) { return R(21, y - 10, 18, 24, 'f-red', 4) + C(30, y - 10, 9, 'f-red') + R(14, y - 4, 32, 8, 'f-red', 3); }) +
        row(1, 20, t('Crosswalk at an intersection: 20 feet', 'Cruce peatonal en una intersección: 20 pies'), function (y) { return R(10, y - 17, 34, 5, 'f-zebra') + R(10, y - 7, 34, 5, 'f-zebra') + R(10, y + 3, 34, 5, 'f-zebra') + R(10, y + 13, 34, 5, 'f-zebra'); }) +
        row(2, 30, t('Stop sign, yield sign, or signal: 30 feet', 'Alto, ceda el paso o semáforo: 30 pies'), function (y) { return octagon(30, y, 18, 'f-red') + octagon(30, y, 15, 'f-sign-inline'); }) +
        row(3, 50, t('Nearest railroad rail: 50 feet', 'Riel más cercano del tren: 50 pies'), function (y) { return R(4, y - 21, 46, 42, 'f-dirt') + R(6, y - 14, 42, 6, 'f-tie') + R(6, y + 8, 42, 6, 'f-tie') + Ln(14, y - 21, 14, y + 21, 'f-rail') + Ln(40, y - 21, 40, y + 21, 'f-rail'); });
    }
  });

  F.define('p1-oversize', {
    label: ['A wide load travels between two escort vehicles. Your car stays well behind them.',
            'Una carga ancha viaja entre dos vehículos escolta. Tu carro se queda bien atrás.'],
    caption: ['Their size makes them look slower than they are. Pass only where you can see a long, clear stretch of road. Green car = you.',
              'Su tamaño hace que parezcan más lentos de lo que son. Rebasa solo donde puedas ver un tramo largo y despejado del camino. Carro verde = tú.'],
    w: 480, h: 222,
    draw: function () {
      return R(0, 46, 480, 112, 'f-road') + Ln(0, 49, 480, 49, 'f-wl') + Ln(0, 100, 480, 100, 'f-yl f-dash') + Ln(0, 155, 480, 155, 'f-wl') +
        car(30, 128, 90, 'f-you') + car(160, 128, 90, 'f-car') + R(150, 119, 12, 18, 'f-yellow', 2) +
        R(220, 90, 130, 62, 'f-trailer', 4) + R(353, 108, 30, 34, 'f-car', 6) + R(228, 108, 114, 24, 'f-yellow', 3) + T(285, 124, 'OVERSIZE LOAD', 'f-sign-t') +
        car(440, 128, 90, 'f-car') + R(430, 119, 12, 18, 'f-yellow', 2) +
        T(160, 34, t('Escort', 'Escolta'), 'f-t') + T(440, 34, t('Escort', 'Escolta'), 'f-t') +
        h.bracket(137, 463, 178, t('Never cut in anywhere between them', 'Nunca te metas entre ellos'));
    }
  });

  // ---------- 1.12 ----------
  F.define('p1-vision-narrows', {
    caption: ['The faster you go, the less you take in to the sides. Green car = you.',
              'Entre más rápido vas, menos alcanzas a ver a los lados. Carro verde = tú.'],
    html: function () {
      function fan(deg) {
        return function () {
          var a = deg / 2 * Math.PI / 180, r = 70, cx = 75, cy = 82;
          return P('M' + cx + ' ' + cy + ' L' + (cx - r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' +
            (cx + r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1) + ' Z', 'f-beam') + car(cx, 96, 0, 'f-you', 0.75);
        };
      }
      var vb = [150, 118];
      return h.cards([
        { vb: vb, h: ['Parked', 'Estacionado'], d: ['180 degrees or more', '180 grados o más'], g: fan(180) },
        { vb: vb, h: ['20 mph', '20 mph'], d: ['About two-thirds of that', 'Como dos tercios de eso'], g: fan(120) },
        { vb: vb, h: ['40 mph', '40 mph'], d: ['About two-fifths', 'Como dos quintos'], g: fan(72) },
        { vb: vb, h: ['60 mph', '60 mph'], d: ['About one-fifth', 'Como un quinto'], g: fan(36) }
      ], 'four');
    }
  });

  F.define('p1-freeway-enter', {
    label: ['Entering a freeway: speed up in the acceleration lane, then merge into a gap between cars already on the freeway.',
            'Entrada a una autopista: acelera en el carril de aceleración y luego incorpórate en un espacio entre los carros que ya van en ella.'],
    caption: ['You must yield to vehicles already on the freeway, so match their speed and fit into a gap. Green car = you.',
              'Debes ceder el paso a los vehículos que ya están en la autopista, así que iguala su velocidad y entra en un espacio. Carro verde = tú.'],
    w: 480, h: 270,
    draw: function () {
      return Poly('0,196 110,140 420,140 350,186 150,186 0,258', 'f-road') + R(0, 46, 480, 96, 'f-road') + Ln(0, 49, 480, 49, 'f-yl') + Ln(0, 94, 480, 94, 'f-wl f-dash') +
        Ln(0, 141, 120, 141, 'f-wl') + Ln(130, 141, 410, 141, 'f-wl f-dash') + Ln(420, 141, 480, 141, 'f-wl') +
        car(120, 118, 90, 'f-car') + car(444, 118, 90, 'f-car') + car(330, 71, 90, 'f-car') +
        car(170, 163, 90, 'f-you') + P('M198 163 C270 163 270 118 350 118', 'f-path f-dash') + head(364, 118, 0) +
        T(10, 30, t('Traffic already on the freeway goes first', 'Los que ya van en la autopista pasan primero'), 'f-t f-tb', 'start') +
        T(124, 212, t(['1. Speed up in the', 'acceleration lane'], ['1. Acelera en el', 'carril de', 'aceleración']), 'f-t f-tb', 'start') +
        T(304, 212, t(['2. Signal, find a', 'gap, and merge'], ['2. Direccional, busca', 'un espacio e', 'incorpórate']), 'f-t f-tb', 'start');
    }
  });

  F.define('p1-emergencies', {
    caption: ['On a long, steep downhill, shift to a lower gear and let the engine help slow you. Never coast in neutral.',
              'En una bajada larga y empinada, cambia a una velocidad más baja para que el motor te ayude a frenar. Nunca bajes en neutral.'],
    html: function () {
      return h.grid([
        { icon: 'counterclockwise-arrows-button', c: 'blue', h: ['Skid', 'Derrape'], d: ['Ease off the gas, don’t slam the brakes, and steer where you want the car to go', 'Suelta el acelerador, no frenes de golpe y gira el volante hacia donde quieres ir'] },
        { icon: 'warning', c: 'red', h: ['Brakes fail', 'Fallan los frenos'], d: ['Pump them (not with anti-lock brakes), shift lower, then use the parking brake gradually', 'Bombéalos (no si son antibloqueo), cambia a una velocidad más baja y aplica el freno de mano gradualmente'] },
        { icon: 'motorway', c: 'olive', h: ['Off the pavement', 'Te sales del pavimento'], d: ['Grip the wheel, ease off the gas, brake gently, and steer back only after slowing and checking traffic', 'Agarra bien el volante, suelta el acelerador, frena con suavidad y regresa solo después de bajar la velocidad y revisar el tráfico'] },
        { icon: 'automobile', c: 'orange', h: ['Blowout', 'Llanta reventada'], d: ['Hold the wheel, take your foot off the gas, steer straight, then brake gently', 'Sostén el volante, quita el pie del acelerador, sigue derecho y luego frena con suavidad'] }
      ]);
    }
  });

  F.define('p1-flood-depth', {
    caption: ['Turn Around Don’t Drown. Driving around a barricade at a flooded road is a Class B misdemeanor.',
              'Turn Around Don’t Drown (Da la vuelta, no te ahogues). Rodear una barricada en un camino inundado es un delito menor Clase B.'],
    html: function () {
      var vb = [150, 92];
      function scene(art, depth) {
        return function () {
          var y = 80 - depth;
          return R(0, 80, 150, 12, 'f-road') + art + R(0, y, 150, depth, 'f-water') + P('M4 ' + (y + 4) + ' q9 -5 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0', 'f-wave');
        };
      }
      return h.cards([
        { vb: vb, h: ['6 inches', '6 pulgadas'], d: ['Reaches the bottom of most cars', 'Llegan a la parte de abajo de la mayoría de los carros'], g: scene(at(75, 80, 1.1, sideCar('f-car')), 9) },
        { vb: vb, h: ['1 foot', '1 pie'], d: ['Can float many cars', 'Puede hacer flotar a muchos carros'], g: scene(at(75, 74, 1.1, sideCar('f-car'), -4), 18) },
        { vb: vb, h: ['2 feet, rushing', '2 pies en movimiento'], d: ['Can carry away pickups and SUVs', 'Pueden arrastrar pickups y SUVs'], g: scene(at(75, 70, 1.15, sidePickup('f-car'), 8), 35) }
      ], 'three');
    }
  });

  // ---------- 1.13 ----------
  F.define('p1-bac-limits', {
    label: ['Under 21, any detectable alcohol while driving is an offense. From 0.08 BAC a person of any age is intoxicated.',
            'Con menos de 21 años, cualquier cantidad detectable de alcohol al manejar es un delito. Desde 0.08 de BAC, una persona de cualquier edad está intoxicada.'],
    caption: ['Red = against the law to drive. Below 0.08, or with no alcohol at all, you can still be arrested if alcohol or a drug has taken away your normal control.',
              'Rojo = manejar es ilegal. Con menos de 0.08, o sin nada de alcohol, aun así te pueden arrestar si el alcohol o una droga te quitó el control normal.'],
    w: 480, h: 200,
    draw: function () {
      return T(16, 24, t('Under 21: any detectable amount', 'Menos de 21: cualquier cantidad detectable'), 'f-t f-tb', 'start') + R(16, 34, 448, 40, 'f-brake', 6) +
        T(16, 104, t('21 or older: 0.08 or more', '21 años o más: 0.08 o más'), 'f-t f-tb', 'start') + R(16, 114, 448, 40, 'f-z1', 6) + R(304, 114, 160, 40, 'f-brake', 6) +
        Ln(16, 162, 464, 162, 'f-axis') + Ln(17, 157, 17, 169, 'f-axis') + Ln(304, 157, 304, 169, 'f-axis') +
        T(16, 188, '0.00', 'f-t f-tb', 'start') + T(304, 188, '0.08', 'f-t f-tb') + T(464, 188, 'BAC', 'f-t', 'end');
    }
  });

  F.define('p1-minor-alcohol', {
    caption: ['For a minor who buys, tries to buy, possesses, or drinks alcohol, or lies about being 21. Adults who furnish it face up to $4,000 and a year in jail.',
              'Para un menor que compra, intenta comprar, posee o consume alcohol, o miente diciendo que tiene 21. Los adultos que se lo den se exponen a hasta $4,000 y un año de cárcel.'],
    html: function () {
      return h.ladder([
        { lvl: ['1st offense', 'Primer delito'], h: ['30-day license suspension', 'Suspensión de la licencia de 30 días'], d: ['Fine up to $500, 8 to 12 hours of community service, and an alcohol awareness course', 'Multa de hasta $500, de 8 a 12 horas de servicio comunitario y un curso de concientización sobre el alcohol'] },
        { lvl: ['2nd offense', 'Segundo delito'], h: ['60-day suspension', 'Suspensión de 60 días'], d: ['20 to 40 hours of community service', 'De 20 a 40 horas de servicio comunitario'] },
        { lvl: ['3rd, age 17+', 'Tercero, 17+ años'], h: ['180-day suspension', 'Suspensión de 180 días'], d: ['Class B misdemeanor: fine of $250 to $2,000 and possible jail time', 'Delito menor de Clase B: multa de $250 a $2,000 y posible cárcel'] }
      ]);
    }
  });

  F.define('p1-dwi-penalties', {
    caption: ['DWI applies at any age. With an open container in the car, the minimum jail time for a first DWI goes up to six days.',
              'El DWI aplica a cualquier edad. Con un contenedor abierto en el carro, la cárcel mínima de un primer DWI sube a seis días.'],
    html: function () {
      return h.ladder([
        { lvl: ['First DWI', 'Primer DWI'], h: ['Up to $2,000 and 72 hours to 180 days in jail', 'Hasta $2,000 y de 72 horas a 180 días de cárcel'], d: ['You can lose your license for up to a year', 'Puedes perder la licencia por hasta un año'] },
        { lvl: ['Second DWI', 'Segundo DWI'], h: ['Up to $4,000 and 30 days to a year in jail', 'Hasta $4,000 y de 30 días a un año de cárcel'] },
        { lvl: ['Third DWI', 'Tercer DWI'], h: ['Felony: 2 to 10 years in prison', 'Delito grave: de 2 a 10 años de prisión'] },
        { lvl: ['Serious injury', 'Lesiones graves'], h: ['Intoxication assault: 2 to 10 years in prison', 'Agresión por intoxicación: de 2 a 10 años de prisión'], d: ['Third-degree felony', 'Delito grave de tercer grado'] },
        { lvl: ['Death', 'Muerte'], h: ['Intoxication manslaughter: 2 to 20 years', 'Homicidio por intoxicación: de 2 a 20 años'], d: ['Second-degree felony', 'Delito grave de segundo grado'] }
      ]);
    }
  });

  F.define('p1-open-container', {
    label: ['Side view of a car with the passenger area shaded, where an open container of alcohol is illegal.',
            'Carro visto de lado con el área de pasajeros sombreada, donde es ilegal tener un contenedor abierto de alcohol.'],
    caption: ['On a public highway, an open container in the shaded area is illegal whether the vehicle is moving, stopped, or parked. The fine is up to $500.',
              'En una carretera pública, un contenedor abierto en el área sombreada es ilegal, ya sea que el vehículo esté en movimiento, detenido o estacionado. La multa es de hasta $500.'],
    w: 480, h: 206,
    draw: function () {
      return R(0, 176, 480, 30, 'f-road') + at(240, 180, 3, sideCar('f-car')) + Poly('158,112 182,62 274,62 312,112 312,142 158,142', 'f-zone') +
        R(222, 102, 18, 34, 'f-beer', 3) + R(226, 88, 10, 16, 'f-beer', 2) +
        Ln(240, 34, 240, 60, 'f-brk') + T(240, 26, t('Passenger area: no open alcohol', 'Área de pasajeros: nada de alcohol abierto'), 'f-t f-tb');
    }
  });

  F.define('p1-alr-days', {
    label: ['License suspensions: under 21 with detectable alcohol, 60 days, then 120, then 180; refusing the test, 180 days, or two years with an alcohol or drug enforcement contact in the past 10 years.',
            'Suspensiones de licencia: menor de 21 con alcohol detectable, 60 días, luego 120 y luego 180; negarse a la prueba, 180 días, o dos años con un contacto previo con la autoridad por alcohol o drogas en los últimos 10 años.'],
    caption: ['Administrative License Revocation (ALR) is separate from any criminal case. An adult who tests at 0.08 or more loses the license for 90 days the first time.',
              'La Revocación Administrativa de la Licencia (ALR) es aparte de cualquier caso penal. Un adulto con 0.08 o más en la prueba pierde la licencia por 90 días la primera vez.'],
    w: 480, h: 284,
    draw: function () {
      function bar(y, label, days, value, cls) {
        var w = days * 0.49;
        return T(12, y + 20, label, 'f-t', 'start') + R(100, y + 2, w, 26, cls, 4) + T(108 + w, y + 20, value, 'f-t f-tb', 'start');
      }
      return T(12, 24, t('Under 21, any detectable alcohol', 'Menor de 21, cualquier alcohol detectable'), 'f-t f-tb', 'start') +
        bar(36, t('1st time', '1.ª vez'), 60, t('60 days', '60 días'), 'f-fatigue') + bar(70, t('2nd time', '2.ª vez'), 120, t('120 days', '120 días'), 'f-fatigue') + bar(104, t('After that', 'Después'), 180, t('180 days', '180 días'), 'f-fatigue') +
        T(12, 172, t('Refusing the breath or blood test', 'Negarte a la prueba de aliento o de sangre'), 'f-t f-tb', 'start') +
        bar(184, t('1st time', '1.ª vez'), 180, t('180 days', '180 días'), 'f-brake') +
        T(12, 234, t('With prior alcohol or drug enforcement, last 10 years', 'Con un caso previo por alcohol o drogas, últimos 10 años'), 'f-t', 'start') + R(12, 244, 358, 26, 'f-brake', 4) + T(378, 262, t('2 years', '2 años'), 'f-t f-tb', 'start');
    }
  });

  // ---------- 1.14 ----------
  F.define('p1-bike-crashes', {
    caption: ['The first three are the most common bike crashes that drivers cause. The last one is called “dooring.” Green car = you.',
              'Los tres primeros son los choques con bicicletas más comunes causados por conductores. El último se llama “dooring” en inglés. Carro verde = tú.'],
    html: function () {
      var vb = [140, 150];
      function roads() { return R(45, 0, 50, 150, 'f-road') + R(0, 45, 140, 50, 'f-road') + Ln(70, 0, 70, 45, 'f-yl') + Ln(70, 95, 70, 150, 'f-yl') + Ln(0, 70, 45, 70, 'f-yl') + Ln(95, 70, 140, 70, 'f-yl'); }
      return h.cards([
        { vb: vb, h: ['Turning left', 'Vuelta a la izquierda'], d: ['In front of an oncoming cyclist', 'Frente a un ciclista que viene en sentido contrario'],
          g: function () { return roads() + car(83, 122, 0, 'f-you', 0.7) + P('M83 103 Q83 58 34 58', 'f-path f-dash') + head(22, 58, 180) + bike(57, 18, 180) + arrow(57, 36, 57, 50, 'f-path f-path-ink', 'f-head-car'); } },
        { vb: vb, h: ['Turning right', 'Vuelta a la derecha'], d: ['Across a cyclist’s path', 'Atravesándote en el camino de un ciclista'],
          g: function () { return R(45, 0, 60, 150, 'f-road') + R(95, 45, 45, 50, 'f-road') + Ln(66, 0, 66, 150, 'f-yl') + Ln(105, 70, 140, 70, 'f-yl') + car(79, 122, 0, 'f-you', 0.65) + P('M79 104 Q80 84 118 84', 'f-path f-dash') + head(130, 84, 0) + bike(98, 128, 0) + arrow(98, 110, 98, 92, 'f-path f-path-ink', 'f-head-car'); } },
        { vb: vb, h: ['Leaving a stop sign', 'Arrancar en un alto'], d: ['Without yielding to the cyclist', 'Sin cederle el paso al ciclista'],
          g: function () { return roads() + Ln(72, 99, 95, 99, 'f-wl f-thick') + octagon(109, 107, 10, 'f-red') + Ln(109, 117, 109, 132, 'f-post') + car(83, 124, 0, 'f-you', 0.7) + bike(20, 84, 90) + arrow(38, 84, 66, 84, 'f-path f-path-ink', 'f-head-car'); } },
        { vb: vb, h: ['Opening your door', 'Abrir tu puerta'], d: ['Check your mirror for cyclists first', 'Primero revisa tu espejo por si vienen ciclistas'],
          g: function () { return R(20, 0, 90, 150, 'f-road') + R(110, 0, 6, 150, 'f-curb') + Ln(30, 0, 30, 150, 'f-yl') + car(92, 60, 0, 'f-you', 1) + Ln(78, 52, 58, 64, 'f-stopbar') + bike(64, 128, 0) + arrow(64, 108, 64, 84, 'f-path f-path-ink', 'f-head-car'); } }
      ], 'four');
    }
  });

  F.define('p1-motorcycle-turn', {
    label: ['You wait to turn left while an oncoming motorcycle goes straight through the intersection.',
            'Esperas para dar vuelta a la izquierda mientras una motocicleta que viene de frente sigue derecho.'],
    caption: ['The most common car-motorcycle crash is a car turning left in front of an oncoming motorcycle. Motorcycles are smaller, and their speed and distance are harder to judge. Green car = you.',
              'El choque más común entre un carro y una motocicleta es un carro que da vuelta a la izquierda frente a una motocicleta que viene en sentido contrario. Son más pequeñas, y su velocidad y distancia son más difíciles de calcular. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      return h.xroads(false) + bike(215, 64, 180, 1.35) + arrow(215, 92, 215, 296, 'f-path f-path-ink', 'f-head-car') +
        car(265, 262, 0, 'f-you') + P('M265 234 Q265 155 150 155', 'f-path f-dash') + head(138, 155, 180) +
        T(95, 50, t(['Motorcycle', 'goes first'], ['La motocicleta', 'pasa primero']), 'f-t f-tb') +
        T(385, 280, t(['Look again,', 'wait, then turn'], ['Vuelve a mirar,', 'espera y luego', 'da vuelta']), 'f-t f-tb');
    }
  });

  F.define('p1-wide-turn', {
    label: ['A truck swings left before a right turn and leaves a gap on its right side.',
            'Un camión se abre hacia la izquierda antes de dar vuelta a la derecha y deja un hueco a su derecha.'],
    caption: ['The gap looks like an open lane, but the truck is about to turn across it. Green car = you.',
              'El hueco parece un carril libre, pero el camión está por atravesarse ahí. Carro verde = tú.'],
    w: 480, h: 350,
    draw: function () {
      return R(140, 0, 160, 350, 'f-road') + R(300, 46, 180, 104, 'f-road') + Ln(220, 0, 220, 350, 'f-yl') + Ln(300, 98, 480, 98, 'f-yl') +
        Ln(260, 170, 260, 350, 'f-wl f-dash') + R(266, 160, 32, 124, 'f-zone', 4) +
        R(224, 184, 32, 104, 'f-trailer', 3) + at(237, 168, 1, R(-14, -15, 28, 30, 'f-car', 5) + R(-11, -10, 22, 7, 'f-glass', 2), -10) +
        P('M235 148 C228 84 290 124 340 124 L400 124', 'f-path f-path-ink') + head(414, 124, 0, 'f-head-car') + car(281, 318, 0, 'f-you') +
        T(128, 178, t(['The truck', 'swings left', 'first'], ['El camión se', 'abre primero', 'a la izquierda']), 'f-t f-tb', 'end') +
        T(312, 212, t(['Never squeeze', 'into this gap'], ['Nunca te metas', 'en este hueco']), 'f-t f-tb', 'start');
    }
  });

  F.define('p1-small-vehicles', {
    caption: ['The sign shows the highest posted limit of a street where each one may be driven. Expect all of them to be slower than you, and give them room.',
              'El letrero muestra el límite más alto que puede tener una calle donde circule cada uno. Espera que todos vayan más lento que tú, y dales espacio.'],
    html: function () {
      var vb = [120, 108];
      return h.cards([
        { vb: vb, h: ['Neighborhood electric vehicle', 'Vehículo eléctrico de vecindario'], d: ['Top speed of about 35 mph', 'Velocidad máxima de unas 35 mph'], g: function () { return h.speedSign(45); } },
        { vb: vb, h: ['Motor-assisted scooter', 'Motoneta motorizada'], d: ['Also on paths set aside for bicycles', 'También en caminos destinados a bicicletas'], g: function () { return h.speedSign(35); } },
        { vb: vb, h: ['Segway or similar device', 'Segway o aparato similar'], d: ['On roads only in limited cases; also on sidewalks and bike paths', 'En calles solo en casos limitados; también en banquetas y ciclovías'], g: function () { return h.speedSign(30); } }
      ], 'three');
    }
  });

  F.define('p1-walk-facing', {
    label: ['A road with no sidewalk: two people walk on the left side of the road, facing the traffic that comes toward them.',
            'Un camino sin banqueta: dos personas caminan por el lado izquierdo, de frente al tráfico que viene hacia ellas.'],
    caption: ['Where there is no sidewalk, people walk toward you along your side of the road. Your duty to avoid hitting them never goes away. Green car = you.',
              'Donde no hay banqueta, la gente camina hacia ti por tu lado del camino. Tu deber de no atropellarla nunca desaparece. Carro verde = tú.'],
    w: 480, h: 222,
    draw: function () {
      return T(10, 26, t('They walk on the left, facing traffic', 'Caminan por la izquierda, de frente al tráfico'), 'f-t f-tb', 'start') +
        R(0, 84, 480, 108, 'f-road') + Ln(0, 87, 480, 87, 'f-wl') + Ln(0, 138, 480, 138, 'f-yl f-dash') + Ln(0, 189, 480, 189, 'f-wl') +
        person(60, 62, 'f-ped') + person(86, 62, 'f-blue') + arrow(108, 60, 176, 60, 'f-path f-path-ink f-dash', 'f-head-car') +
        car(390, 113, -90, 'f-you') + arrow(360, 113, 270, 113, 'f-path f-dash') + car(120, 165, 90, 'f-car') +
        T(470, 214, t('No sidewalk', 'Sin banqueta'), 'f-t', 'end');
    }
  });

  // ---------- 1.15 ----------
  F.define('p1-who-buckles', {
    caption: ['As the driver, it is your job to make sure everyone is buckled before you move.',
              'Como conductor, te toca asegurarte de que todos estén abrochados antes de arrancar.'],
    html: function () {
      var vb = [140, 112];
      return h.cards([
        { vb: vb, h: ['Every seat with a belt', 'Cada asiento con cinturón'], d: ['The driver and every passenger, of any age', 'El conductor y todos los pasajeros, de cualquier edad'],
          g: function () {
            function p(x, y, c) { return C(x, y, 9, c) + Ln(x - 8, y - 8, x + 8, y + 8, 'f-brk'); }
            return R(36, 2, 68, 108, 'f-you', 16) + R(46, 16, 48, 12, 'f-glass', 3) + p(54, 48, 'f-person') + p(86, 48, 'f-ped') + p(50, 82, 'f-ped') + p(70, 82, 'f-ped') + p(90, 82, 'f-ped'); } },
        { vb: vb, h: ['Younger than 8', 'Menor de 8 años'], d: ['Child safety seat or booster, unless at least 4 feet 9 inches tall', 'Asiento infantil o elevador, a menos que mida por lo menos 4 pies 9 pulgadas'],
          g: function () { var o = Ln(26, 12, 26, 104, 'f-axis'); for (var i = 0; i < 6; i++) o += Ln(26, 14 + i * 18, i % 2 ? 33 : 38, 14 + i * 18, 'f-axis'); return o + Ln(26, 14, 130, 14, 'f-limit') + at(88, 78, 2, person(0, 0, 'f-ped')) + Ln(40, 105, 130, 105, 'f-axis'); } },
        { vb: vb, h: ['Under 18 in a pickup bed', 'Menor de 18 en la caja'], d: ['Not allowed, with narrow exceptions: a bed is not a seat', 'No se permite, salvo pocas excepciones: la caja no es un asiento'],
          g: function () { return at(42, 62, 1.1, person(0, 0, 'f-ped')) + at(72, 104, 1.2, sidePickup('f-car')) + cross(42, 56, 22); } }
      ], 'three');
    }
  });

  F.define('p1-secure-load', {
    label: ['Pickup seen from the side with a covered load, a closed tailgate, and safety chains to its trailer.',
            'Pickup vista de lado con la carga cubierta, la compuerta cerrada y cadenas de seguridad hacia el tráiler.'],
    caption: ['Loose material must be closed in by the bed’s sides and tailgate and covered, so nothing can blow or spill onto the road.',
              'El material suelto debe ir encerrado por los lados y la compuerta de la caja y cubierto, para que nada pueda volarse ni caerse al camino.'],
    w: 480, h: 226,
    draw: function () {
      return R(0, 172, 480, 14, 'f-road') + P('M262 124 Q300 62 350 124 Z', 'f-blue') + Ln(281, 101, 276, 124, 'f-brk') + Ln(305, 92, 305, 124, 'f-brk') + Ln(329, 101, 334, 124, 'f-brk') +
        at(354, 172, 2, sidePickup('f-car')) + Ln(257, 122, 257, 156, 'f-sign-line') +
        R(30, 96, 150, 52, 'f-trailer', 4) + C(106, 156, 16, 'f-tire') + R(180, 138, 72, 5, 'f-ink') +
        P('M182 146 q8 14 16 2 q8 14 16 2 q8 14 16 2 q8 12 20 -4', 'f-post') +
        T(306, 66, t('Tarp tied down', 'Lona bien sujeta'), 'f-t f-tb') + T(217, 212, t('Safety chains', 'Cadenas de seguridad'), 'f-t f-tb') + Ln(217, 196, 217, 164, 'f-brk') +
        T(170, 40, t(['Tailgate', 'closed'], ['Compuerta', 'cerrada']), 'f-t f-tb') + Ln(190, 66, 252, 124, 'f-brk');
    }
  });

  F.define('p1-aggressive-signs', {
    caption: ['See one of these? Don’t make eye contact or respond. Give them room, and if you feel threatened, drive to a busy, well-lit place or a police station and call 911.',
              '¿Ves una de estas señales? No hagas contacto visual ni respondas. Dale espacio y, si te sientes amenazado, maneja a un lugar concurrido y bien iluminado o a una estación de policía y llama al 911.'],
    html: function () {
      return h.grid([
        { icon: 'racing-car', c: 'red', h: ['Speeding', 'Exceso de velocidad'] },
        { icon: 'right-arrow-curving-left', c: 'orange', h: ['Weaving through traffic', 'Zigzaguear entre el tráfico'] },
        { icon: 'oncoming-automobile', c: 'blue', h: ['Following right on a bumper', 'Pegarse a la defensa de otro'] },
        { icon: 'vertical-traffic-light', c: 'green', h: ['Running yellow and red lights', 'Pasarse los amarillos y los rojos'] },
        { icon: 'light-bulb', c: 'gold', h: ['Flashing headlights', 'Echar las luces'] },
        { icon: 'motorway', c: 'olive', h: ['Passing on the shoulder', 'Rebasar por el acotamiento'] }
      ]);
    }
  });

  F.define('p1-crash-move', {
    label: ['After a crash with no injuries, two cars that still run move from the main lane to the shoulder.',
            'Después de un choque sin heridos, dos carros que todavía funcionan se mueven del carril principal al acotamiento.'],
    caption: ['Call police when someone is injured or killed, the cars can’t be moved, a driver leaves the scene, or you suspect a driver is intoxicated. Green car = you.',
              'Llama a la policía cuando alguien esté herido o muerto, los carros no se puedan mover, un conductor abandone la escena o sospeches que un conductor está intoxicado. Carro verde = tú.'],
    w: 480, h: 246,
    draw: function () {
      return T(10, 24, t('No one is hurt and the cars can be driven', 'Nadie está herido y los carros se pueden manejar'), 'f-t f-tb', 'start') +
        R(0, 40, 480, 100, 'f-road') + R(0, 140, 480, 48, 'f-shoulder') + Ln(0, 43, 480, 43, 'f-yl') + Ln(0, 90, 480, 90, 'f-wl f-dash') + Ln(0, 140, 480, 140, 'f-wl') +
        car(60, 115, 90, 'f-you') + car(107, 115, 90, 'f-car') + Ln(80, 99, 76, 91, 'f-stopbar') + Ln(87, 99, 91, 91, 'f-stopbar') +
        P('M134 115 C190 115 200 164 248 164', 'f-path f-dash') + head(262, 164, 0) + car(304, 164, 90, 'f-you') + car(380, 164, 90, 'f-car') +
        T(240, 212, t(['Move to a safe place nearby,', 'then exchange information'], ['Muévanlos a un lugar seguro cercano', 'y luego intercambien información']), 'f-t f-tb');
    }
  });

  // ---------- Chapters ----------
  GLVisuals.add({
    '1.1': {
      s: [{ at: 0, t: ['How the course is organized', 'Cómo está organizado el curso'] },
          { at: 3, t: ['Tests, time limits, and your certificate', 'Pruebas, límites de tiempo y tu certificado'] },
          { at: 7, t: ['In-car hours and who does what', 'Horas en el carro y quién hace qué'] },
          { at: 9, t: ['The highway transportation system', 'El sistema de transporte vial'] },
          { at: 11, t: ['What causes crashes in Texas', 'Qué causa los choques en Texas'] }],
      f: [{ after: 3, kind: 'p1-test-rules' }, { after: 7, kind: 'p1-incar-hours' }, { after: 9, kind: 'p1-hts' }, { after: 11, kind: 'p1-crash-factors' }],
      m: [
        [['Knowledge check', 'Prueba de conocimientos'], ['Questions inside a chapter that explain the answer, so you learn', 'Preguntas dentro del capítulo que te explican la respuesta para que aprendas']],
        [['Module test', 'Prueba de módulo'], ['Secure, graded test that never shows the correct answers', 'Prueba segura y calificada que nunca muestra las respuestas correctas']],
        [['Three failed attempts at one test', 'Tres intentos reprobados de una prueba'], ['The course ends', 'Se termina el curso']],
        [['DEE-964', 'DEE-964'], ['Electronic certificate of completion that Goodlane issues', 'Certificado electrónico de finalización que emite Goodlane']],
        [['DL-7 and DL-7S', 'DL-7 y DL-7S'], ['The official Texas driver handbook in English and in Spanish', 'El manual oficial del conductor de Texas en inglés y en español']],
        [['Highway transportation system', 'Sistema de transporte vial'], ['People, vehicles, and roadways', 'Personas, vehículos y vías']]
      ]
    },
    '1.2': {
      s: [{ at: 0, t: ['Why Texas licenses teens in steps', 'Por qué Texas da la licencia por etapas'] },
          { at: 1, t: ['Phase One: the learner license', 'Fase Uno: el permiso de aprendizaje'] },
          { at: 5, t: ['Phase Two: the provisional license', 'Fase Dos: la licencia provisional'] },
          { at: 8, t: ['Turning 18, and how rules are enforced', 'Cumplir 18 y cómo se aplican las reglas'] }],
      f: [{ after: 0, kind: 'p1-gdl-line' }, { after: 3, kind: 'p1-learner-seat' }, { after: 5, kind: 'p1-provisional-steps' }, { after: 7, kind: 'p1-until-18' }],
      m: [
        [['Learner license', 'Permiso de aprendizaje'], ['From age 15: drive only with a licensed adult beside you', 'Desde los 15: manejas solo con un adulto con licencia a tu lado']],
        [['Provisional license', 'Licencia provisional'], ['From age 16: drive alone, with limits until you turn 18', 'Desde los 16: puedes manejar sin acompañante, con límites hasta cumplir 18']],
        [['VOE form', 'Formulario VOE'], ['Your school signs it to prove you are enrolled and attending', 'Lo firma tu escuela para comprobar tu inscripción y asistencia']],
        [['Impact Texas Teen Drivers (ITTD)', 'Impact Texas Teen Drivers (ITTD)'], ['Free DPS program to finish within 90 days before the driving test', 'Programa gratuito del DPS que haces en los 90 días antes del examen de manejo']],
        [['Midnight to 5:00 a.m.', 'De medianoche a 5:00 a.m.'], ['Hours a provisional driver may not drive alone, with few exceptions', 'Horas en que no manejas solo con licencia provisional, salvo pocas excepciones']],
        [['Six months', 'Seis meses'], ['Minimum time to hold a learner license before the next one', 'Tiempo mínimo con el permiso de aprendizaje antes de la siguiente licencia']]
      ]
    },
    '1.3': {
      s: [{ at: 0, t: ['When something blocks your view', 'Cuando algo te tapa la vista'] },
          { at: 2, t: ['Why covering the brake matters', 'Por qué importa cubrir el freno'] },
          { at: 3, t: ['What you owe people on foot', 'Lo que les debes a los peatones'] }],
      f: [{ after: 1, kind: 'p1-blocked-view' }, { after: 2, kind: 'p1-one-second' }, { after: 4, kind: 'p1-next-lane-stops' }],
      m: [
        [['Blocked sight line', 'Línea de vista bloqueada'], ['Something hides part of the scene, so act as if a hazard is there', 'Algo esconde parte de la escena: actúa como si hubiera un peligro']],
        [['Covering the brake', 'Cubrir el freno'], ['Your foot hovers over the pedal without pressing it', 'Tu pie flota sobre el pedal sin presionarlo']],
        [['Person with a white cane', 'Persona con bastón blanco'], ['May be blind: take every precaution, even a full stop', 'Puede ser ciega: toma precauciones, incluso un alto total']],
        [['Next car stops for no clear reason', 'El carro de junto se detiene sin razón'], ['Assume someone is crossing in front of it, and stop too', 'Asume que alguien cruza enfrente de él y detente también']],
        [['Pedestrian crossing outside a crosswalk', 'Peatón que cruza fuera del cruce peatonal'], ['Must yield to vehicles, but you still have to use due care', 'Debe ceder el paso, pero tú sigues teniendo que actuar con cuidado']],
        [['About 1.5 seconds', 'Como 1.5 segundos'], ['Normal time from seeing a hazard to foot on the brake', 'Tiempo normal entre ver el peligro y pisar el freno']]
      ]
    },
    '1.4': {
      s: [{ at: 0, t: ['Yellow means stop if you safely can', 'Amarillo significa parar si es seguro'] },
          { at: 2, t: ['Know your stopping distance', 'Conoce tu distancia para detenerte'] },
          { at: 3, t: ['Other signal rules', 'Otras reglas de los semáforos'] },
          { at: 4, t: ['Pick your point of no return', 'Escoge tu punto de no retorno'] }],
      f: [{ after: 2, kind: 'p1-stop-at-40' }, { after: 3, kind: 'signals' }, { after: 4, kind: 'p1-no-return' }],
      m: [
        [['Yellow light and room to stop', 'Luz amarilla y espacio para parar'], ['Stop before the intersection', 'Para antes de la intersección']],
        [['Yellow light, car right on your bumper', 'Luz amarilla, carro pegado a tu defensa'], ['Continue through: a hard stop could cause a rear-end crash', 'Sigue de frente: un alto fuerte causaría un choque por atrás']],
        [['Stale green', 'Verde viejo'], ['A light that has been green for a while', 'Un semáforo que lleva rato en verde']],
        [['Point of no return', 'Punto de no retorno'], ['Spot you pick in advance to decide whether to stop on yellow', 'Lugar que escoges por adelantado para decidir si paras con el amarillo']],
        [['About 165 feet', 'Unos 165 pies'], ['Total distance to stop from 40 mph on dry pavement', 'Distancia total para detenerte a 40 mph en pavimento seco']],
        [['T-bone crash', 'Choque en T'], ['What can happen when you run a red as cross-traffic gets its green', 'Puede pasar si te pasas el rojo cuando el tráfico cruzado recibe su verde']]
      ]
    },
    '1.6': {
      s: [{ at: 0, t: ['What your license lets you drive', 'Qué puedes manejar con tu licencia'] },
          { at: 2, t: ['Special licenses, restrictions, and endorsements', 'Licencias especiales, restricciones y endosos'] },
          { at: 5, t: ['What your card can show, and renewing it', 'Qué puede mostrar tu tarjeta y cómo renovarla'] },
          { at: 7, t: ['How you can lose your license', 'Cómo puedes perder tu licencia'] }],
      f: [{ after: 1, kind: 'license-classes' }, { after: 4, kind: 'p1-restriction-codes' }, { after: 7, kind: 'p1-license-actions' }, { after: 9, kind: 'dwli-ladder' }],
      m: [
        [['Class C license', 'Licencia Clase C'], ['Cars, pickups, and SUVs under 26,001 pounds', 'Carros, pickups y SUV de menos de 26,001 libras']],
        [['Class M license', 'Licencia Clase M'], ['Motorcycles, after a state-approved training course', 'Motocicletas, después de un curso aprobado por el estado']],
        [['Restriction', 'Restricción'], ['A code on your license that limits how you may drive', 'Un código en tu licencia que limita cómo puedes manejar']],
        [['Endorsement', 'Endoso'], ['Adds a privilege, such as driving a school bus', 'Agrega un privilegio, como manejar un autobús escolar']],
        [['Revocation', 'Revocación'], ['Your license ends, and you must apply again later', 'Tu licencia termina y después tienes que volver a solicitarla']],
        [['You move to a new address', 'Te mudas a otra dirección'], ['Report it to DPS within 30 days', 'Repórtalo al DPS dentro de 30 días']]
      ]
    },
    '1.7': {
      s: [{ at: 0, t: ['Three things every trip needs', 'Tres cosas que necesita cada viaje'] },
          { at: 1, t: ['Registration, inspection, and equipment', 'Registro, inspección y equipo'] },
          { at: 5, t: ['What insurance pays for', 'Qué paga el seguro'] },
          { at: 7, t: ['Proving your insurance, and the penalties', 'Comprobar tu seguro y las sanciones'] }],
      f: [{ after: 0, kind: 'p1-three-pieces' }, { after: 4, kind: 'p1-rear-check' }, { after: 5, kind: 'insurance-minimums' }, { after: 6, kind: 'p1-coverage' }],
      m: [
        [['Liability insurance', 'Seguro de responsabilidad civil'], ['Pays for harm you cause to others, not for your own car', 'Paga el daño que les causas a otros, no tu propio carro']],
        [['Collision coverage', 'Cobertura de colisión'], ['Pays to repair your own car after a crash', 'Paga la reparación de tu propio carro después de un choque']],
        [['Comprehensive coverage', 'Cobertura amplia (comprehensive)'], ['Pays for things like theft, hail, or flood damage', 'Paga cosas como robo, granizo o daños por inundación']],
        [['You buy a car', 'Compras un carro'], ['Register it within 30 days', 'Regístralo dentro de 30 días']],
        [['TexasSure', 'TexasSure'], ['State database officers use to check insurance', 'Base de datos estatal donde los agentes verifican el seguro']],
        [['2/32 of an inch', '2/32 de pulgada'], ['The least tread a tire may have', 'El dibujo mínimo que puede tener una llanta']]
      ]
    },
    '1.8': {
      s: [{ at: 0, t: ['Given, not taken', 'Se da, no se toma'] },
          { at: 1, t: ['Who goes first at intersections', 'Quién pasa primero en las intersecciones'] },
          { at: 4, t: ['Turns, driveways, and freeways', 'Vueltas, entradas de cochera y autopistas'] },
          { at: 6, t: ['Trains, emergency vehicles, and school buses', 'Trenes, vehículos de emergencia y autobuses escolares'] },
          { at: 9, t: ['Pedestrians', 'Peatones'] }],
      f: [{ after: 1, kind: 'four-way-stop' }, { after: 2, kind: 'p1-uncontrolled' }, { after: 3, kind: 'p1-bigger-road' }, { after: 4, kind: 'left-turn-yield' },
          { after: 5, kind: 'p1-same-lane' }, { after: 6, kind: 'rail-crossing' }, { after: 7, kind: 'p1-move-over' }, { after: 8, kind: 'p1-bus-both-ways' }],
      m: [
        [['Tie at an all-way stop', 'Empate en un alto en todas las direcciones'], ['The driver on the left yields to the driver on the right', 'El conductor de la izquierda le cede el paso al de la derecha']],
        [['Uncontrolled intersection', 'Intersección no controlada'], ['No signs or signals: yield to vehicles coming from your right', 'Sin letreros ni semáforos: cede el paso a quien viene por tu derecha']],
        [['Your road ends at a T', 'Tu camino termina en una T'], ['Stop and yield to the road that continues', 'Detente y cede el paso al camino que continúa']],
        [['15 to 50 feet', 'De 15 a 50 pies'], ['How far from the nearest rail to stop for a train', 'A qué distancia del riel más cercano te detienes por un tren']],
        [['Tow truck stopped with its lights on', 'Grúa detenida con las luces encendidas'], ['Leave the closest lane, or slow to 20 mph below the limit', 'Salte del carril más cercano, o baja a 20 mph por debajo del límite']],
        [['School bus flashing red lights', 'Autobús escolar con luces rojas intermitentes'], ['Stop from either direction until it moves or the lights stop', 'Detente en ambas direcciones hasta que avance o se apaguen las luces']]
      ]
    },
    '1.9': {
      s: [{ at: 0, t: ['What signs do', 'Para qué sirven los letreros'] },
          { at: 1, t: ['Read the shape and the color', 'Lee la forma y el color'] },
          { at: 3, t: ['Signs that are law', 'Letreros que son ley'] },
          { at: 5, t: ['Warning signs and work zones', 'Letreros de advertencia y zonas de trabajo'] },
          { at: 7, t: ['Guide signs, railroads, and slow vehicles', 'Letreros de información, trenes y vehículos lentos'] }],
      f: [{ after: 1, kind: 'sign-shapes' }, { after: 2, kind: 'sign-colors' }, { after: 3, kind: 'p1-where-to-stop' }, { after: 6, kind: 'p1-barricade' }, { after: 9, kind: 'p1-slow-vehicle' }],
      m: [
        [['Octagon', 'Octágono'], ['Eight-sided shape used only for STOP', 'Forma de ocho lados que se usa solo para STOP (ALTO)']],
        [['Yellow diamond sign', 'Letrero de diamante amarillo'], ['Warns you about the road ahead', 'Te advierte sobre el camino que viene']],
        [['Pennant on the left side', 'Banderín del lado izquierdo'], ['Marks where a no-passing zone starts', 'Marca dónde empieza una zona de no rebasar']],
        [['Orange sign', 'Letrero naranja'], ['Construction or maintenance work zone', 'Zona de trabajo de construcción o mantenimiento']],
        [['Advisory speed plaque', 'Placa de velocidad recomendada'], ['Safe speed for a curve in good conditions', 'Velocidad segura para una curva en buenas condiciones']],
        [['Orange triangle with a red border', 'Triángulo naranja con borde rojo'], ['Vehicle designed to travel at 25 mph or less', 'Vehículo diseñado para viajar a 25 mph o menos']]
      ]
    },
    '1.10': {
      s: [{ at: 0, t: ['Steady, flashing, and dark signals', 'Semáforos fijos, intermitentes y apagados'] },
          { at: 2, t: ['Arrows, pedestrian signals, and lane signals', 'Flechas, señales para peatones y de carril'] },
          { at: 5, t: ['What the lines mean', 'Qué significan las líneas'] },
          { at: 8, t: ['Symbols, rumble strips, and reflectors', 'Símbolos, bandas sonoras y reflectores'] }],
      f: [{ after: 1, kind: 'signals' }, { after: 2, kind: 'signal-arrows' }, { after: 3, kind: 'p1-hybrid-beacon' }, { after: 4, kind: 'p1-lane-signals' },
          { after: 6, kind: 'p1-center-lines' }, { after: 7, kind: 'two-way-left-turn' }, { after: 8, kind: 'p1-road-symbols' }],
      m: [
        [['Flashing yellow arrow', 'Flecha amarilla intermitente'], ['You may turn, but only after yielding to oncoming traffic and pedestrians', 'Puedes dar vuelta, pero solo después de ceder el paso al tráfico y a los peatones']],
        [['Green arrow', 'Flecha verde'], ['Protected turn: conflicting traffic has a red', 'Vuelta protegida: el tráfico que se cruzaría contigo tiene rojo']],
        [['Signal dark from a power failure', 'Semáforo apagado por falla de electricidad'], ['Treat the intersection as an all-way stop', 'Trata la intersección como un alto en todas las direcciones']],
        [['Red X over your lane', 'X roja sobre tu carril'], ['Do not drive in that lane', 'No manejes en ese carril']],
        [['Double solid yellow line', 'Doble línea amarilla continua'], ['Neither direction may pass', 'Nadie puede rebasar, en ninguna dirección']],
        [['Shark’s teeth', 'Dientes de tiburón'], ['Row of white triangles on the pavement that shows where to yield', 'Fila de triángulos blancos en el pavimento que muestra dónde ceder el paso']]
      ]
    },
    '1.11': {
      s: [{ at: 0, t: ['Be predictable and signal early', 'Sé predecible y señala con tiempo'] },
          { at: 2, t: ['Blind spots and following distance', 'Puntos ciegos y distancia de seguimiento'] },
          { at: 4, t: ['Passing and being passed', 'Rebasar y que te rebasen'] },
          { at: 6, t: ['Turning and backing up', 'Dar vuelta y echarse en reversa'] },
          { at: 8, t: ['Parking, and sharing space with oversize loads', 'Estacionarte y convivir con cargas sobredimensionadas'] }],
      f: [{ after: 1, kind: 'hand-signals' }, { after: 2, kind: 'blind-spots' }, { after: 3, kind: 'following-distance' }, { after: 4, kind: 'p1-no-pass-places' },
          { after: 6, kind: 'p1-turn-lanes' }, { after: 8, kind: 'p1-parking-distances' }, { after: 8, kind: 'hill-parking' }, { after: 9, kind: 'p1-oversize' }],
      m: [
        [['Left arm bent upward', 'Brazo izquierdo doblado hacia arriba'], ['Hand signal for a right turn', 'Señal con la mano para vuelta a la derecha']],
        [['100 feet before you turn', '100 pies antes de dar vuelta'], ['The latest you may start signaling', 'Lo más tarde que puedes empezar a señalar']],
        [['No-zone', 'No-zone (zona sin visibilidad)'], ['Area around a large truck that its driver can’t see', 'Área alrededor de un camión grande que su conductor no ve']],
        [['Someone is passing you', 'Alguien te está rebasando'], ['Stay in your lane and do not speed up', 'Quédate en tu carril y no aceleres']],
        [['You miss your highway exit', 'Se te pasa la salida de la autopista'], ['Go on to the next one; never back up', 'Sigue hasta la siguiente; nunca te eches en reversa']],
        [['15 feet', '15 pies'], ['Closest you may park to a fire hydrant', 'Lo más cerca de un hidrante que puedes estacionarte']]
      ]
    },
    '1.12': {
      s: [{ at: 0, t: ['Choosing a safe speed', 'Cómo elegir una velocidad segura'] },
          { at: 4, t: ['Headlights and freeways', 'Faros y autopistas'] },
          { at: 6, t: ['Fatigue and breakdowns', 'Fatiga y descomposturas'] },
          { at: 8, t: ['Emergencies, ice, and floods', 'Emergencias, hielo e inundaciones'] },
          { at: 10, t: ['Work zones', 'Zonas de trabajo'] }],
      f: [{ after: 1, kind: 'stopping-distance' }, { after: 2, kind: 'speed-limits' }, { after: 2, kind: 'p1-vision-narrows' }, { after: 4, kind: 'headlight-rules' },
          { after: 5, kind: 'p1-freeway-enter' }, { after: 8, kind: 'p1-emergencies' }, { after: 9, kind: 'p1-flood-depth' }],
      m: [
        [['Basic speed law', 'Ley básica de velocidad'], ['Never faster than is reasonable and prudent for the conditions', 'Nunca más rápido de lo razonable y prudente para las condiciones']],
        [['Overdriving your headlights', 'Manejar más rápido de lo que alumbras'], ['You can’t stop within the distance your lights show', 'No alcanzas a detenerte dentro de lo que muestran tus faros']],
        [['Highway hypnosis', 'Hipnosis de autopista'], ['Drowsy state: you look at the road without really seeing it', 'Estado de somnolencia: miras el camino sin verlo en realidad']],
        [['Your car skids', 'Tu carro derrapa'], ['Ease off the gas and steer where you want to go', 'Suelta el acelerador y gira hacia donde quieres ir']],
        [['A tire blows out', 'Se te revienta una llanta'], ['Hold the wheel firmly, steer straight, then brake gently', 'Sostén firme el volante, sigue derecho y luego frena con suavidad']],
        [['Two feet of rushing water', 'Dos pies de agua en movimiento'], ['Enough to carry away pickups and SUVs', 'Suficiente para arrastrar pickups y SUVs']]
      ]
    },
    '1.13': {
      s: [{ at: 0, t: ['What “intoxicated” means in Texas', 'Qué significa “intoxicado” en Texas'] },
          { at: 2, t: ['What alcohol and other drugs do', 'Qué hacen el alcohol y otras drogas'] },
          { at: 4, t: ['If you are under 21', 'Si eres menor de 21'] },
          { at: 6, t: ['DWI, open containers, and test refusal', 'DWI, contenedores abiertos y negarse a la prueba'] },
          { at: 9, t: ['Make your plan now', 'Haz tu plan desde ahora'] }],
      f: [{ after: 1, kind: 'p1-bac-limits' }, { after: 3, kind: 'standard-drinks' }, { after: 4, kind: 'p1-minor-alcohol' }, { after: 6, kind: 'p1-dwi-penalties' },
          { after: 7, kind: 'p1-open-container' }, { after: 8, kind: 'p1-alr-days' }],
      m: [
        [['BAC of 0.08 or more', 'BAC de 0.08 o más'], ['Legally intoxicated at any age', 'Legalmente intoxicado a cualquier edad']],
        [['DUI by a minor', 'DUI de un menor'], ['Driving under age 21 with any detectable alcohol', 'Manejar con menos de 21 años y cualquier cantidad detectable de alcohol']],
        [['Implied consent', 'Consentimiento implícito'], ['By driving in Texas, you already agreed to give a sample if arrested', 'Al manejar en Texas, ya aceptaste dar una muestra si te arrestan']],
        [['First refusal of the test', 'Negarte a la prueba por primera vez'], ['180-day license suspension', 'Suspensión de la licencia por 180 días']],
        [['Open container law', 'Ley de contenedores abiertos'], ['No open alcohol in the passenger area, even when parked', 'Nada de alcohol abierto en el área de pasajeros, ni estacionado']],
        [['One drink per hour', 'Una bebida por hora'], ['About how fast the body removes alcohol', 'Más o menos lo rápido que el cuerpo elimina el alcohol']]
      ]
    },
    '1.14': {
      s: [{ at: 0, t: ['Who has no protection', 'Quiénes van sin protección'] },
          { at: 1, t: ['Bicycles and motorcycles', 'Bicicletas y motocicletas'] },
          { at: 3, t: ['Trucks, buses, and light rail', 'Camiones, autobuses y trenes ligeros'] },
          { at: 5, t: ['Small vehicles, horses, and farm machinery', 'Vehículos pequeños, caballos y maquinaria agrícola'] },
          { at: 7, t: ['People on foot, and cooperating', 'Peatones y cooperación'] }],
      f: [{ after: 1, kind: 'p1-bike-crashes' }, { after: 2, kind: 'p1-motorcycle-turn' }, { after: 3, kind: 'truck-no-zones' }, { after: 3, kind: 'p1-wide-turn' },
          { after: 5, kind: 'p1-small-vehicles' }, { after: 7, kind: 'p1-walk-facing' }],
      m: [
        [['Vulnerable road user', 'Usuario vulnerable de la vía'], ['Someone with no metal shell, such as a cyclist or road worker', 'Alguien sin carrocería que lo proteja, como un ciclista o trabajador vial']],
        [['Lane less than 14 feet wide', 'Carril de menos de 14 pies'], ['A cyclist may take the full lane', 'Un ciclista puede tomar el carril completo']],
        [['Motorcycle turn signal still on', 'Direccional de motocicleta que sigue prendida'], ['Wait until the rider actually starts to turn', 'Espera hasta que el motociclista empiece a dar vuelta']],
        [['Truck swinging left before a right turn', 'Camión que se abre antes de dar vuelta'], ['Never squeeze into the gap on its right', 'Nunca te metas en el hueco a su derecha']],
        [['Horse and rider on the road', 'Persona a caballo en el camino'], ['Pass slowly with plenty of space, and don’t honk', 'Rebasa despacio y con mucho espacio, sin tocar el claxon']],
        [['Walking where there is no sidewalk', 'Caminar donde no hay banqueta'], ['Use the left side of the road, facing traffic', 'Ve por el lado izquierdo del camino, de frente al tráfico']]
      ]
    },
    '1.15': {
      s: [{ at: 0, t: ['Habits of a defensive driver', 'Hábitos de un conductor defensivo'] },
          { at: 1, t: ['Belts, pickup beds, and cargo', 'Cinturones, cajas de pickup y carga'] },
          { at: 4, t: ['Carbon monoxide and aggressive driving', 'Monóxido de carbono y conducción agresiva'] },
          { at: 7, t: ['After a crash', 'Después de un choque'] },
          { at: 9, t: ['If an officer stops you', 'Si te detiene un oficial'] }],
      f: [{ after: 2, kind: 'p1-who-buckles' }, { after: 3, kind: 'p1-secure-load' }, { after: 6, kind: 'p1-aggressive-signs' }, { after: 7, kind: 'p1-crash-move' }, { after: 9, kind: 'traffic-stop' }],
      m: [
        [['Carbon monoxide', 'Monóxido de carbono'], ['Deadly exhaust gas with no color or smell', 'Gas mortal del escape, sin color ni olor']],
        [['Child younger than 8', 'Niño menor de 8 años'], ['Safety seat or booster, unless at least 4 feet 9 inches tall', 'Asiento infantil o elevador, a menos que mida 4 pies 9 pulgadas o más']],
        [['Good Samaritan law', 'Ley del Buen Samaritano'], ['Protects people who give emergency help in good faith', 'Protege a quien da ayuda de emergencia de buena fe']],
        [['Signing a ticket', 'Firmar una multa'], ['A promise to respond to the court, not an admission of guilt', 'Una promesa de responder ante el tribunal, no admitir culpabilidad']],
        [['You hit an unattended car', 'Le pegas a un carro sin nadie adentro'], ['Find the owner or leave a note with your information', 'Busca al dueño o deja una nota con tus datos']],
        [['Loose sand in a pickup bed', 'Arena suelta en la caja de una pickup'], ['Close the tailgate and cover it with a secured tarp', 'Cierra la compuerta y cúbrela con una lona bien sujeta']]
      ]
    }
  });
})();
