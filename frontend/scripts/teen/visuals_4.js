// Goodlane — teen course visuals, part 4 (modules 10, 11 and 12). Format: see visuals.js.
(function () {
  'use strict';
  var h = GLFigures.h, t = h.t, R = h.R, C = h.C, Ln = h.Ln, P = h.P, Poly = h.Poly, T = h.T;
  var def = GLFigures.define;

  // ---------- Small drawings shared by the figures below ----------
  function g(x, y, rot, sx, sy, inner) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sx + ' ' + sy + ')">' + inner + '</g>';
  }
  function ppl(x, y, s, cls) { return g(x, y, 0, s, s, h.person(0, 0, cls)); }
  // Side view of a car standing on ground line y. Faces right.
  function side(x, y, cls, s) {
    return g(x, y, 0, s, s,
      P('M-52 -12 V-32 Q-52 -38 -44 -39 L-30 -40 L-18 -55 Q-16 -58 -12 -58 H10 Q14 -58 17 -55 L30 -40 L46 -36 Q53 -34 53 -26 V-12 Z', cls) +
      P('M-23 -40 L-13 -53 H-2 V-40 Z', 'f-glass') + P('M3 -40 V-53 H10 L21 -40 Z', 'f-glass') +
      C(-30, -11, 11, 'f-tire') + C(32, -11, 11, 'f-tire') + C(-30, -11, 4, 'f-trailer') + C(32, -11, 4, 'f-trailer'));
  }
  // Car from above with visible wheels; turn = angle of the front wheels.
  function wheels(x, y, d, turn, cls, s) {
    function w(wx, wy, a) { return '<rect x="-4" y="-10" width="8" height="20" rx="2" class="f-tire" transform="translate(' + wx + ' ' + wy + ') rotate(' + a + ')"/>'; }
    return g(x, y, d, s, s, w(-20, -24, turn) + w(20, -24, turn) + w(-20, 26, 0) + w(20, 26, 0) +
      R(-18, -42, 36, 84, cls, 9) + R(-14, -20, 28, 12, 'f-glass', 2) + R(-14, 24, 28, 7, 'f-glass', 2));
  }
  function badge(x, y, n) { return C(x, y, 12, 'f-ink') + T(x, y + 5, String(n), 'f-t f-on-road'); }
  function cone(x, y) { return Poly(x + ',' + (y - 9) + ' ' + (x - 6) + ',' + (y + 5) + ' ' + (x + 6) + ',' + (y + 5), 'f-orange'); }
  function tri(x, y) {
    return Poly(x + ',' + (y - 11) + ' ' + (x - 11) + ',' + (y + 8) + ' ' + (x + 11) + ',' + (y + 8), 'f-red') +
      Poly(x + ',' + (y - 4) + ' ' + (x - 5) + ',' + (y + 5) + ' ' + (x + 5) + ',' + (y + 5), 'f-white');
  }
  function bit(x, y, c, r) { return g(x, y, r, 1, 1, R(-7, -5, 14, 10, c, 2)); }
  function heart(x, y, s, cls) { return g(x, y, 0, s, s, P('M0 10 C-18 -2 -12 -14 -5 -13 C-2 -13 0 -10 0 -8 C0 -10 2 -13 5 -13 C12 -14 18 -2 0 10 Z', cls)); }
  // Licence card; the caller draws the lines on it.
  function licence(x, y, w, ht) {
    return R(x, y, w, ht, 'f-trailer', 12) + R(x + 1, y + 10, w - 2, 24, 'f-blue') + T(x + w / 2, y + 28, 'TEXAS', 'f-sign-inv2') +
      R(x + 14, y + 46, 58, 66, 'f-seat', 6) + C(x + 43, y + 70, 13, 'f-skin') +
      P('M' + (x + 21) + ' ' + (y + 111) + ' Q' + (x + 43) + ' ' + (y + 70) + ' ' + (x + 65) + ' ' + (y + 111) + ' Z', 'f-person');
  }
  function plate(x, y, w) {
    return R(x, y, w, w * 0.5, 'f-white f-sign-edge', 8) + T(x + w / 2, y + 16, 'TEXAS', 'f-sign-s') + T(x + w / 2, y + w * 0.5 - 13, 'ABC 1234', 'f-sign-n2');
  }
  // Boats from above (bow up) and personal watercraft.
  function boat(x, y, d, cls, s) {
    return g(x, y, d, s, s, P('M0 -38 Q18 -14 15 28 H-15 Q-18 -14 0 -38 Z', cls) + R(-10, -6, 20, 10, 'f-glass', 3) + R(-5, 28, 10, 8, 'f-ink', 2));
  }
  function pwc(x, y, d, s) {
    return g(x, y, d, s, s, P('M0 -26 Q10 -10 8 20 H-8 Q-10 -10 0 -26 Z', 'f-you') + R(-9, -9, 18, 3, 'f-ink') + C(0, 3, 6, 'f-orange'));
  }
  function waves(w, y1, y2) {
    var o = '';
    for (var y = y1; y < y2; y += 36) {
      var d = 'M0 ' + y;
      for (var x = 0; x < w; x += 60) d += ' q15 -8 30 0 t30 0';
      o += P(d, 'f-wave');
    }
    return o;
  }

  // ================= 10.1 =================
  def('p4-brake-failure', {
    caption: ['Run the steps in this order and keep steering toward an open shoulder or an uphill stretch. Never switch off the engine: you would lose power steering.',
              'Sigue los pasos en este orden y dirige hacia un acotamiento abierto o una subida. Nunca apagues el motor: perderías la dirección hidráulica.'],
    html: function () {
      return h.steps([
        { icon: 'down-arrow', c: 'blue', h: ['Pump the brake pedal', 'Bombea el pedal del freno'], d: ['A few quick pumps can bring some pressure back', 'Unos bombeos rápidos pueden regresar algo de presión'] },
        { icon: 'gear', c: 'teal', h: ['Shift to a lower gear', 'Baja de marcha'], d: ['Automatic: D to 2 to 1. The engine slows the car', 'Automático: de D a 2 a 1. El motor frena el carro'] },
        { icon: 'p-button', c: 'orange', h: ['Pull the parking brake gradually', 'Jala el freno de mano poco a poco'], d: ['Only after you have slowed. A yank locks the rear wheels', 'Solo cuando ya bajaste la velocidad. Un tirón bloquea las llantas traseras'] },
        { icon: 'warning', c: 'red', h: ['Steer to a safe place, hazards on', 'Dirige a un lugar seguro, con intermitentes'], d: ['An open shoulder or an uphill escape', 'Un acotamiento abierto o un escape cuesta arriba'] }
      ]);
    }
  });

  def('p4-skids', {
    label: ['Two skids from above. Rear-wheel skid: the back slides sideways, steer where you want to go. Front-wheel skid: the car goes straight although the wheels are turned.',
            'Dos derrapes vistos desde arriba. Llantas traseras: la parte de atrás se va de lado, gira hacia donde quieres ir. Llantas delanteras: el carro sigue derecho aunque las llantas estén giradas.'],
    caption: ['Both skids start the same way: ease off the gas. Then match the fix to the end of the car that lost its grip. Green car = you.',
              'Los dos derrapes empiezan igual: suelta el acelerador. Luego usa la solución según qué parte del carro perdió agarre. Carro verde = tú.'],
    w: 480, h: 350,
    draw: function () {
      var a = T(118, 24, t('Rear-wheel skid', 'Derrape trasero'), 'f-t f-tb') + R(48, 38, 140, 210, 'f-road') +
        Ln(50, 38, 50, 248, 'f-wl') + Ln(186, 38, 186, 248, 'f-wl') +
        wheels(112, 168, -30, 30, 'f-you', 0.95) +
        h.arrow(92, 112, 92, 58, 'f-path f-dash') +
        Ln(146, 206, 160, 206, 'f-path f-danger-s') + h.head(176, 206, 0, 'f-danger') +
        T(118, 270, t(['Off the gas and brake.', 'Steer smoothly where', 'you want to go.'], ['Suelta acelerador y freno.', 'Gira con suavidad hacia', 'donde quieres ir.']), 'f-ts');
      var b = T(362, 24, t('Front-wheel skid', 'Derrape delantero'), 'f-t f-tb') +
        P('M292 248 V150 Q292 46 400 46 H468 V166 H424 Q412 166 412 180 V248 Z', 'f-road') +
        wheels(352, 204, 0, 34, 'f-you', 0.8) +
        Ln(352, 160, 352, 104, 'f-path f-danger-s') + h.head(352, 88, -90, 'f-danger') +
        P('M376 168 Q384 112 432 108', 'f-path f-dash') + h.head(446, 107, 0) +
        T(365, 270, t(['Off the gas. Don’t turn', 'more. Wait for grip,', 'then steer gently.'], ['Suelta el acelerador. No', 'gires más. Espera a que', 'agarre y gira suave.']), 'f-ts');
      return a + b + Ln(240, 14, 240, 312, 'f-axis') +
        Ln(44, 333, 64, 333, 'f-path f-danger-s') + T(74, 338, t('Where the car slides', 'Hacia donde se desliza'), 'f-ts', 'start') +
        Ln(272, 333, 292, 333, 'f-path') + T(302, 338, t('Where you want to go', 'Hacia donde quieres ir'), 'f-ts', 'start');
    }
  });

  def('p4-abs', {
    caption: ['The line shows how hard you press the pedal. Check the owner’s manual to learn whether your car has ABS.',
              'La línea muestra qué tan fuerte presionas el pedal. Revisa el manual del propietario para saber si tu carro tiene ABS.'],
    html: function () {
      var vb = [200, 120];
      function axes() { return Ln(14, 8, 14, 106, 'f-axis') + Ln(14, 106, 192, 106, 'f-axis'); }
      return h.cards([
        { vb: vb, h: ['With ABS: press and hold', 'Con ABS: presiona y no sueltes'], d: ['You may feel pulsing. Don’t pump; you can steer while you brake', 'Puedes sentir vibración. No bombees; puedes girar mientras frenas'],
          g: function () { return axes() + P('M14 106 L44 30 H160', 'f-path') + h.head(178, 30, 0); } },
        { vb: vb, h: ['Without ABS: stop just short of locking', 'Sin ABS: justo antes de que se bloqueen'], d: ['If the wheels lock, ease off until they roll, then squeeze again', 'Si las llantas se bloquean, suelta hasta que rueden y aprieta otra vez'],
          g: function () { return axes() + Ln(14, 34, 192, 34, 'f-limit') + T(110, 22, t('Wheels lock', 'Llantas bloqueadas'), 'f-ts') + P('M14 106 L44 48 H82 L94 30 L108 66 L124 48 H160', 'f-path') + h.head(178, 48, 0); } }
      ], 'two');
    }
  });

  def('p4-pavement-edge', {
    label: ['A car with its right wheels off the pavement stays straddling the edge while it slows, then steers back on.',
            'Un carro con las llantas derechas fuera del pavimento sigue montado en la orilla mientras baja la velocidad y luego regresa.'],
    caption: ['Don’t jerk the wheel back at speed. Slow down first, then return with about a quarter turn and straighten out. Green car = you.',
              'No des un volantazo para regresar. Primero baja la velocidad, luego vuelve con un cuarto de vuelta más o menos y endereza. Carro verde = tú.'],
    w: 480, h: 252,
    draw: function () {
      return R(0, 20, 480, 130, 'f-road') + R(0, 150, 480, 50, 'f-dirt') + Ln(0, 22, 480, 22, 'f-wl') + Ln(0, 82, 480, 82, 'f-yl f-dash') + Ln(0, 147, 480, 147, 'f-wl') +
        h.car(60, 150, 90, 'f-you') + h.car(215, 150, 90, 'f-you') + h.car(424, 116, 90, 'f-you') +
        P('M90 150 H182', 'f-path f-dash') + P('M243 150 Q300 150 330 132 Q350 118 382 116', 'f-path f-dash') + h.head(394, 116, 0) +
        badge(60, 110, 1) + badge(215, 110, 2) + badge(424, 56, 3) +
        T(8, 222, t(['Hold the wheel firmly,', 'ease off the gas'], ['Agarra firme, suelta', 'el acelerador']), 'f-ts', 'start') +
        T(234, 222, t(['Straddle the edge', 'and slow down'], ['Sigue en la orilla y', 'baja la velocidad']), 'f-ts') +
        T(472, 222, t(['No traffic? Quarter', 'turn, back on'], ['¿Sin tráfico? Cuarto', 'de vuelta y regresa']), 'f-ts', 'end');
    }
  });

  def('p4-first-moves', {
    caption: ['Four failures, four first moves. In every one, stay on the wheel and work your way to the shoulder.',
              'Cuatro fallas, cuatro primeras reacciones. En todas, no sueltes el volante y ve llegando al acotamiento.'],
    html: function () {
      return h.grid([
        { icon: 'high-voltage', c: 'orange', h: ['Tire blowout', 'Llanta reventada'], d: ['Both hands, straight ahead, ease off the gas. No hard braking', 'Dos manos, derecho, suelta el acelerador. No frenes fuerte'] },
        { icon: 'racing-car', c: 'red', h: ['Stuck gas pedal', 'Acelerador atorado'], d: ['Shift to neutral, then brake firmly', 'Pon neutral y luego frena firme'] },
        { icon: 'gear', c: 'blue', h: ['Engine dies', 'Se apaga el motor'], d: ['Neutral, try to restart. Steering and brakes get heavy', 'Neutral, intenta encenderlo. Volante y freno se ponen pesados'] },
        { icon: 'warning', c: 'gold', h: ['Steering fails', 'Falla la dirección'], d: ['Hazards on, off the gas, brake gently', 'Intermitentes, suelta el acelerador, frena suave'] }
      ]);
    }
  });

  def('p4-lost-view', {
    caption: ['Three ways to lose your view. Each time, turn on the hazard lights and get off the road as soon as it is safe.',
              'Tres formas de perder la vista. En todas, prende las intermitentes y sal del camino en cuanto sea seguro.'],
    html: function () {
      var vb = [160, 110];
      return h.cards([
        { vb: vb, h: ['Hood flies up', 'Se levanta el cofre'], d: ['Look through the gap under it or out the side window', 'Mira por el hueco de abajo o por la ventana del conductor'],
          g: function () { return R(6, 8, 148, 92, 'f-glass-outline', 16) + Poly('36,98 124,98 102,74 58,74', 'f-road') + Ln(80, 76, 80, 98, 'f-yl') + R(12, 13, 136, 58, 'f-car', 10) + R(30, 20, 4, 44, 'f-shoulder', 2) + R(126, 20, 4, 44, 'f-shoulder', 2); } },
        { vb: vb, h: ['Wipers fail in heavy rain', 'Fallan los limpiaparabrisas'], d: ['Slow down and leave the road when you safely can', 'Baja la velocidad y sal del camino cuando puedas'],
          g: function () {
            var o = R(6, 8, 148, 92, 'f-glass-outline', 16);
            [[24, 20], [48, 36], [72, 18], [96, 40], [120, 20], [138, 44], [34, 56], [84, 60], [112, 62]].forEach(function (p) { o += Ln(p[0], p[1], p[0] - 5, p[1] + 13, 'f-ray'); });
            return o + Ln(66, 96, 24, 82, 'f-post') + Ln(130, 96, 88, 82, 'f-post');
          } },
        { vb: vb, h: ['Headlights go out', 'Se apagan los faros'], d: ['Try the switch, the high beams, and the parking lights', 'Prueba el interruptor, las altas y las luces de estacionamiento'],
          g: function () { return R(6, 8, 148, 92, 'f-housing', 16) + C(126, 28, 9, 'f-yellow') + C(130, 25, 8, 'f-housing') + Ln(14, 91, 146, 91, 'f-post') + side(78, 90, 'f-you', 0.95) + C(30, 60, 3, 'f-yellow') + h.rays(30, 60, 6, 11, 'f-arrowboard'); } }
      ], 'three');
    }
  });

  def('p4-disabled-car', {
    label: ['A disabled car far over on the right shoulder with hazard lights on and triangles behind it. The space between the car and traffic is marked as dangerous.',
            'Un carro descompuesto lo más a la derecha posible en el acotamiento, con intermitentes y triángulos atrás. El espacio entre el carro y el tráfico está marcado como peligroso.'],
    caption: ['Well off the road, it is usually safest to stay inside with your seat belt on and call for help. Stuck in a lane or smell fuel? Get everyone out on the side away from traffic. Green car = you.',
              'Si estás bien fuera del camino, normalmente lo más seguro es quedarte adentro con el cinturón y pedir ayuda. ¿Atorado en un carril o huele a gasolina? Saca a todos por el lado contrario al tráfico. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 30, 480, 110, 'f-road') + R(0, 140, 480, 90, 'f-shoulder') + Ln(0, 32, 480, 32, 'f-yl') + Ln(0, 86, 480, 86, 'f-wl f-dash') + Ln(0, 140, 480, 140, 'f-wl') +
        h.car(90, 113, 90, 'f-car') + h.arrow(118, 113, 168, 113, 'f-path f-path-ink', 'f-head-car') + h.car(360, 58, 90, 'f-car') +
        R(290, 146, 100, 42, 'f-zone', 6) + h.car(340, 210, 90, 'f-you') +
        C(318, 201, 4, 'f-yellow') + C(318, 219, 4, 'f-yellow') + h.rays(314, 210, 14, 20, 'f-arrowboard') +
        tri(80, 208) + tri(150, 208) + tri(220, 208) +
        T(340, 128, t('Never stand here', 'Nunca te pares aquí'), 'f-t f-tb f-on-road') +
        T(150, 180, t('Triangles', 'Triángulos'), 'f-t f-on-road') +
        T(240, 254, t(['Past the white line, as far right as you can,', 'hazard lights on'], ['Pasa la línea blanca, lo más a la derecha posible,', 'con las intermitentes prendidas']), 'f-t');
    }
  });

  // ================= 10.2 =================
  def('p4-leaving-scene', {
    caption: ['What leaving can cost depends on who was hurt. Stay and do your duties.',
              'Lo que cuesta irte depende de quién salió herido. Quédate y cumple tus deberes.'],
    html: function () {
      return h.ladder([
        { lvl: ['Misdemeanor', 'Delito menor'], h: ['Damage only, or a parked car with no note left', 'Solo daños, o un carro estacionado sin dejar nota'] },
        { lvl: ['Up to 5 years', 'Hasta 5 años'], h: ['Someone was injured', 'Alguien salió herido'], d: ['Up to 5 years in prison or 1 year in county jail, and a fine of up to $5,000', 'Hasta 5 años de prisión o 1 año en la cárcel del condado, y multa de hasta $5,000'] },
        { lvl: ['3rd-degree felony', 'Delito grave de 3er grado'], h: ['Serious bodily injury', 'Lesión corporal grave'], d: ['2 to 10 years in state prison', 'De 2 a 10 años en prisión estatal'] },
        { lvl: ['2nd-degree felony', 'Delito grave de 2o grado'], h: ['Someone died', 'Alguien murió'], d: ['2 to 20 years', 'De 2 a 20 años'] }
      ]);
    }
  });

  def('p4-clear-lanes', {
    label: ['Two cars after a light crash on a freeway move from the travel lane to the right shoulder; the frontage road is another choice.',
            'Dos carros después de un golpe leve en una autopista pasan del carril al acotamiento derecho; la carretera de servicio es otra opción.'],
    caption: ['On a metro-area freeway, if no one is hurt and every car drives normally and safely, move out of the travel lanes first. Then exchange information. Green car = you.',
              'En una autopista de un área metropolitana, si nadie está herido y todos los carros se manejan de forma normal y segura, primero salgan de los carriles. Luego intercambien información. Carro verde = tú.'],
    w: 480, h: 278,
    draw: function () {
      return R(0, 0, 480, 278, 'f-ground') + R(0, 16, 480, 120, 'f-road') + R(0, 136, 480, 50, 'f-shoulder') + R(0, 216, 480, 50, 'f-road') +
        Ln(0, 18, 480, 18, 'f-yl') + Ln(0, 56, 480, 56, 'f-wl f-dash') + Ln(0, 96, 480, 96, 'f-wl f-dash') + Ln(0, 136, 480, 136, 'f-wl') +
        h.rays(91, 116, 10, 20, 'f-arrowboard') + h.car(64, 116, 90, 'f-you') + h.car(114, 116, 90, 'f-car') +
        P('M144 116 C190 116 200 161 252 161', 'f-path f-dash') + h.head(266, 161, 0) +
        h.car(310, 161, 90, 'f-you') + h.car(376, 161, 90, 'f-car') +
        h.car(250, 37, 90, 'f-car') + h.car(400, 76, 90, 'f-car') +
        T(12, 168, t('Right shoulder', 'Acotamiento derecho'), 'f-t f-on-road', 'start') +
        T(12, 246, t('Frontage road: also a place to go', 'Carretera de servicio: también sirve'), 'f-t f-on-road', 'start');
    }
  });

  def('p4-photo-list', {
    label: ['Crash scene with numbered things to photograph: positions, damage, plates, road and signs, injuries.',
            'Escena de choque con cosas numeradas para fotografiar: posiciones, daños, placas, camino y letreros, lesiones.'],
    caption: ['Take photos before anything moves, if it is safe. Also get names and numbers of witnesses, and note the time, place, and weather. Green car = you.',
              'Toma fotos antes de que se mueva nada, si es seguro. También consigue nombres y números de testigos, y anota la hora, el lugar y el clima. Carro verde = tú.'],
    w: 480, h: 310,
    draw: function () {
      return R(0, 50, 480, 120, 'f-road') + Ln(0, 52, 480, 52, 'f-wl') + Ln(0, 108, 480, 108, 'f-yl') + Ln(0, 114, 480, 114, 'f-yl') + Ln(0, 168, 480, 168, 'f-wl') +
        h.rays(184, 142, 12, 24, 'f-arrowboard') + h.car(150, 142, 90, 'f-you', 1.2) + h.car(222, 138, 60, 'f-car', 1.2) +
        R(119, 134, 5, 16, 'f-white') +
        Ln(376, 48, 376, 26, 'f-post') + h.octagon(376, 20, 14, 'f-red') +
        ppl(330, 188, 1.15, 'f-ped') +
        badge(150, 92, 1) + badge(192, 98, 2) + badge(96, 142, 3) + badge(408, 22, 4) + badge(360, 188, 5) +
        badge(22, 228, 1) + T(42, 233, t('Vehicles and positions', 'Carros y posiciones'), 'f-t', 'start') +
        badge(22, 260, 2) + T(42, 265, t('Damage', 'Daños'), 'f-t', 'start') +
        badge(22, 292, 3) + T(42, 297, t('License plates', 'Placas'), 'f-t', 'start') +
        badge(262, 228, 4) + T(282, 233, t('Road and signs', 'Camino y letreros'), 'f-t', 'start') +
        badge(262, 260, 5) + T(282, 265, t('Visible injuries', 'Lesiones visibles'), 'f-t', 'start');
    }
  });

  def('p4-three-threats', {
    caption: ['Your last move before a hit depends on where the threat comes from. Use the horn from the front and the side. Green car = you.',
              'Tu último movimiento antes de un golpe depende de dónde viene la amenaza. Usa el claxon si viene de frente o de lado. Carro verde = tú.'],
    html: function () {
      var vb = [120, 160];
      function road() { return R(14, 0, 84, 160, 'f-road') + R(98, 0, 22, 160, 'f-shoulder') + Ln(56, 0, 56, 160, 'f-yl') + Ln(98, 0, 98, 160, 'f-wl'); }
      return h.cards([
        { vb: vb, h: ['Head-on', 'De frente'], d: ['Slow down, horn, steer right. Never swerve left', 'Baja la velocidad, claxon, gira a la derecha. Nunca a la izquierda'],
          g: function () { return road() + h.car(76, 28, 180, 'f-car', 0.85) + h.car(76, 130, 0, 'f-you', 0.85) + P('M76 106 Q78 88 96 76', 'f-path') + h.head(110, 67, -33); } },
        { vb: vb, h: ['From behind', 'Por detrás'], d: ['Tap the brakes to flash the lights. Can’t avoid it? Hold the brake, head back', 'Toca el freno para que parpadeen las luces. ¿No hay salida? Freno firme y cabeza atrás'],
          g: function () { return road() + h.car(76, 46, 0, 'f-you', 0.85) + C(68, 65, 4, 'f-red') + C(84, 65, 4, 'f-red') + h.car(76, 134, 0, 'f-car', 0.85) + Ln(76, 110, 76, 94, 'f-path f-danger-s') + h.head(76, 78, -90, 'f-danger'); } },
        { vb: vb, h: ['From the side', 'De lado'], d: ['Brake or speed up so it misses the passenger cabin', 'Frena o acelera para que no pegue en la cabina de pasajeros'],
          g: function () { return R(0, 0, 120, 160, 'f-road') + h.car(40, 74, 0, 'f-you', 1.1) + R(25, 60, 30, 26, 'f-zone', 4) + h.arrow(40, 44, 40, 14) + h.car(96, 112, -90, 'f-car', 0.85) + Ln(74, 112, 64, 112, 'f-path f-danger-s') + h.head(50, 112, 180, 'f-danger'); } }
      ], 'three');
    }
  });

  def('p4-airbag-distance', {
    label: ['Driver seated at least 10 inches from the steering-wheel airbag, with hands at 9 and 3 o’clock.',
            'Conductor sentado a por lo menos 10 pulgadas de la bolsa de aire del volante, con las manos a las 9 y las 3.'],
    caption: ['Lap belt low across the hips, shoulder belt across the chest, never under your arm. Set this up before every drive.',
              'Cinturón bajo sobre las caderas y la banda del hombro cruzando el pecho, nunca debajo del brazo. Acomódate así antes de manejar.'],
    w: 480, h: 274,
    draw: function () {
      return P('M30 226 L48 78 Q50 66 62 68 L76 70 L76 226 Z', 'f-seat') + R(50, 38, 20, 42, 'f-seat', 8) + R(30, 204, 130, 34, 'f-seat', 12) +
        C(96, 62, 23, 'f-skin') + R(72, 88, 50, 120, 'f-person', 20) + R(78, 178, 112, 32, 'f-person', 15) +
        Ln(84, 102, 110, 184, 'f-belt') +
        P('M108 112 L150 140 L200 126', 'f-limb') + C(206, 124, 8, 'f-skin') +
        Ln(196, 92, 220, 168, 'f-rail') + Ln(210, 130, 246, 148, 'f-rail') +
        Ln(124, 80, 192, 80, 'f-brk') + Ln(124, 73, 124, 87, 'f-brk') + Ln(192, 73, 192, 87, 'f-brk') +
        T(168, 40, t(['10 inches', 'or more'], ['10 pulgadas', 'o más']), 'f-t f-tb') +
        C(370, 130, 66, 'f-ink') + C(370, 130, 54, 'f-ground') + R(312, 123, 116, 14, 'f-ink') + C(370, 130, 27, 'f-ink') +
        C(310, 130, 13, 'f-skin') + C(430, 130, 13, 'f-skin') + R(344, 121, 52, 18, 'f-trailer', 5) + T(370, 134, 'AIRBAG', 'f-sign-s') +
        T(284, 137, '9', 'f-sign-n2') + T(458, 137, '3', 'f-sign-n2') +
        T(370, 230, t('Hands at 9 and 3', 'Manos a las 9 y las 3'), 'f-t f-tb') + T(120, 262, t('Belt low on the hips', 'Cinturón bajo en la cadera'), 'f-t');
    }
  });

  def('p4-claim-types', {
    caption: ['Two ways to be paid after a crash. The main difference is whose insurance you use and whether you pay a deductible.',
              'Dos maneras de que te paguen después de un choque. La diferencia principal es qué seguro usas y si pagas deducible.'],
    html: function () {
      return h.grid([
        { icon: 'shield', c: 'green', h: ['First-party claim', 'Reclamo de primera parte'], d: ['With your own insurer and your own coverage. You pay your deductible', 'Con tu propia aseguradora y tu propia cobertura. Pagas tu deducible'] },
        { icon: 'automobile', c: 'blue', h: ['Third-party claim', 'Reclamo de tercera parte'], d: ['Against the at-fault driver’s liability insurance. No deductible, but it can take longer', 'Contra el seguro del conductor culpable. Sin deducible, pero puede tardar más'] },
        { icon: 'wrench', c: 'orange', h: ['Repair shop', 'Taller'], d: ['You choose it, with either claim', 'Tú lo escoges, con cualquier reclamo'] }
      ]);
    }
  });

  def('p4-claim-deadlines', {
    caption: ['These Texas deadlines apply to your own insurance company, not to a claim against another driver’s insurer.',
              'Estos plazos de Texas aplican a tu propia compañía de seguros, no a un reclamo contra la aseguradora de otro conductor.'],
    html: function () {
      return h.stats([
        { v: ['15 days', '15 días'], h: ['to acknowledge your claim after you report it', 'para acusar recibo después de que reportas'] },
        { v: ['15 business days', '15 días hábiles'], h: ['to accept or reject it once it has all the information', 'para aceptarlo o rechazarlo con toda la información'], d: ['Or explain why it needs up to 45 days', 'O explicar por qué necesita hasta 45 días'] },
        { v: ['5 business days', '5 días hábiles'], h: ['to pay after it agrees to pay', 'para pagar después de aceptar'] }
      ]);
    }
  });

  // ================= 10.3 =================
  def('p4-drabc', {
    caption: ['Danger, Response, Airway, Breathing, Circulation. The check takes about 30 seconds and shows you what to treat first.',
              'PRVRC: Peligro, Respuesta, Vías respiratorias, Respiración, Circulación. Toma unos 30 segundos y te muestra qué atender primero.'],
    html: function () {
      return h.steps([
        { icon: 'warning', c: 'red', h: ['Danger', 'Peligro'], d: ['Traffic, fire, fuel? Make the scene safe first', '¿Tráfico, fuego, combustible? Primero haz segura la escena'] },
        { icon: 'speaker-high-volume', c: 'blue', h: ['Response', 'Respuesta'], d: ['Tap the shoulder and ask loudly if they’re OK', 'Toca el hombro y pregunta fuerte si está bien'] },
        { icon: 'bust-in-silhouette', c: 'teal', h: ['Airway', 'Vías respiratorias'], d: ['Is it blocked? If the spine may be hurt, use a jaw thrust, no head tilt', '¿Están bloqueadas? Si puede haber lesión de columna, empuja la mandíbula sin inclinar la cabeza'] },
        { icon: 'eyes', c: 'indigo', h: ['Breathing', 'Respiración'], d: ['Look at the chest', 'Mira el pecho'] },
        { icon: 'droplet', c: 'orange', h: ['Circulation', 'Circulación'], d: ['Check for severe bleeding', 'Revisa si hay sangrado severo'] }
      ]);
    }
  });

  def('p4-bleeding', {
    caption: ['Start with pressure. Use a tourniquet only on an arm or leg when pressure alone won’t stop the bleeding, and write down the time.',
              'Empieza con presión. Usa un torniquete solo en un brazo o una pierna cuando la presión sola no detenga el sangrado, y anota la hora.'],
    html: function () {
      var vb = [220, 130];
      function arm() { return R(0, 40, 50, 88, 'f-person', 16) + R(30, 56, 150, 40, 'f-skin', 18) + C(190, 76, 17, 'f-skin'); }
      return h.cards([
        { vb: vb, h: ['1. Press for at least 10 minutes', '1. Presiona al menos 10 minutos'], d: ['Heel of your hand or a folded shirt. Don’t lift it to check', 'Con la base de la mano o una camisa doblada. No la levantes para revisar'],
          g: function () { return arm() + R(102, 50, 60, 16, 'f-trailer', 4) + h.arrow(132, 6, 132, 44, 'f-path'); } },
        { vb: vb, h: ['2. Still bleeding? Tourniquet', '2. ¿Sigue sangrando? Torniquete'], d: ['High and tight, above the wound', 'Alto y apretado, por encima de la herida'],
          g: function () { return arm() + R(64, 50, 18, 52, 'f-ink', 4) + R(54, 44, 38, 7, 'f-ink', 3) + C(134, 76, 8, 'f-red') + P('M134 82 q-7 12 0 16 q7 -4 0 -16 Z', 'f-red') + h.arrow(73, 6, 73, 38); } }
      ], 'two');
    }
  });

  def('p4-cpr', {
    label: ['Hands-only CPR: straight arms over the center of the chest of a person lying flat.',
            'RCP solo con las manos: brazos rectos sobre el centro del pecho de una persona acostada.'],
    caption: ['For someone who doesn’t respond and isn’t breathing normally: call 911, then push. Keep going until EMS takes over, an AED arrives, or the person starts to breathe.',
              'Para alguien que no responde y no respira normalmente: llama al 911 y luego empuja. No pares hasta que el EMS tome el control, llegue un DEA o la persona empiece a respirar.'],
    w: 480, h: 280,
    draw: function () {
      return R(0, 246, 480, 34, 'f-dirt') +
        R(84, 168, 100, 62, 'f-person', 18) + R(96, 78, 76, 112, 'f-you', 22) + C(134, 50, 23, 'f-skin') +
        C(42, 222, 21, 'f-skin') + R(62, 204, 140, 40, 'f-car', 18) + R(188, 216, 104, 28, 'f-car', 12) +
        Ln(106, 96, 128, 192, 'f-belt') + Ln(162, 96, 140, 192, 'f-belt') + R(120, 188, 28, 18, 'f-skin', 8) +
        Ln(206, 130, 206, 172, 'f-path') + h.head(206, 190, 90) +
        T(8, 152, t(['Center of', 'the chest'], ['Centro del', 'pecho']), 'f-t', 'start') +
        T(296, 60, t('Elbows locked', 'Codos bloqueados'), 'f-t', 'start') +
        T(296, 102, t(['At least 2 inches', 'deep'], ['Al menos 2 pulgadas', 'de profundidad']), 'f-t f-tb', 'start') +
        T(296, 158, t(['100 to 120 pushes', 'a minute'], ['De 100 a 120', 'por minuto']), 'f-t f-tb', 'start');
    }
  });

  def('p4-shock-care', {
    caption: ['Shock can kill someone whose injuries were survivable. Keep checking their breathing until EMS arrives.',
              'El shock puede matar a alguien con lesiones sobrevivibles. Sigue revisando su respiración hasta que llegue EMS.'],
    html: function () {
      return h.grid([
        { icon: 'eyes', c: 'blue', h: ['Signs of shock', 'Señales de shock'], d: ['Pale, cool, clammy skin; fast weak pulse; confusion', 'Piel pálida, fría y sudorosa; pulso rápido y débil; confusión'] },
        { icon: 'heart-hands', c: 'green', h: ['Still, warm, and calm', 'Quieta, abrigada y tranquila'], d: ['Cover with a jacket or blanket and talk calmly', 'Tapa con una chamarra o cobija y habla con calma'] },
        { icon: 'prohibited', c: 'red', h: ['No food or water', 'Nada de comida ni agua'], d: ['They may vomit or need surgery', 'Puede vomitar o necesitar cirugía'] },
        { icon: 'droplet', c: 'sky', h: ['Burns', 'Quemaduras'], d: ['Cool running water 10 minutes or more. No ice or butter', 'Agua corriente fresca 10 minutos o más. Sin hielo ni mantequilla'] }
      ]);
    }
  });

  def('p4-power-line', {
    label: ['A downed power line touches a car. The person inside stays inside; a bystander stays at least 35 feet away.',
            'Un cable de luz caído toca un carro. La persona de adentro se queda adentro; un curioso se queda a 35 pies o más.'],
    caption: ['The car may be energized. Only a fire changes the plan: jump clear without touching the car and the ground at once, then shuffle away.',
              'El carro puede estar electrificado. Solo el fuego cambia el plan: salta lejos sin tocar el carro y el suelo a la vez, y aléjate arrastrando los pies.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 226, 480, 64, 'f-dirt') +
        Ln(36, 226, 36, 40, 'f-sign-line') + Ln(12, 58, 60, 58, 'f-sign-line') +
        side(170, 226, 'f-car', 1.35) + C(184, 165, 8, 'f-skin') +
        P('M56 58 C86 150 120 60 150 148', 'f-rail') + h.rays(150, 148, 9, 19, 'f-stopbar') +
        ppl(430, 203, 1.7, 'f-ped') +
        Ln(246, 244, 418, 244, 'f-brk') + Ln(246, 237, 246, 251, 'f-brk') + Ln(418, 237, 418, 251, 'f-brk') +
        T(332, 270, t('At least 35 feet', 'Por lo menos 35 pies'), 'f-t f-tb') +
        T(194, 84, t(['Inside: stay inside', 'and call 911'], ['Adentro: no salgas', 'y llama al 911']), 'f-t f-tb', 'start') + Ln(216, 112, 192, 154, 'f-brk') +
        T(470, 156, t('Stay back', 'No te acerques'), 'f-t', 'end');
    }
  });

  // ================= 11.1 =================
  def('p4-report-car', {
    label: ['What to note about a suspicious vehicle: the plate, the make and model, and the direction of travel.',
            'Qué anotar de un vehículo sospechoso: la placa, la marca y el modelo, y la dirección en que va.'],
    caption: ['Noting these details and calling is the help that works. Don’t confront anyone and don’t try a rescue.',
              'Anotar estos datos y llamar es la ayuda que funciona. No confrontes a nadie ni intentes un rescate.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 206, 480, 56, 'f-road') + Ln(0, 234, 480, 234, 'f-yl f-dash') +
        R(168, 192, 28, 28, 'f-tire', 5) + R(284, 192, 28, 28, 'f-tire', 5) +
        P('M172 108 L188 60 Q192 48 206 48 H274 Q288 48 292 60 L308 108 Z', 'f-car') + P('M190 104 L202 64 H278 L290 104 Z', 'f-glass') +
        R(156, 104, 168, 98, 'f-car', 16) + R(164, 122, 26, 18, 'f-red', 4) + R(290, 122, 26, 18, 'f-red', 4) +
        R(202, 146, 76, 38, 'f-white f-sign-edge', 5) + T(240, 158, 'TEXAS', 'f-sign-xs') + T(240, 177, 'ABC 1234', 'f-sign-t') +
        Ln(202, 168, 138, 168, 'f-brk') + T(130, 173, t('Plate', 'Placa'), 'f-t f-tb', 'end') +
        Ln(302, 84, 344, 84, 'f-brk') + T(352, 80, t(['Make and', 'model'], ['Marca y', 'modelo']), 'f-t f-tb', 'start') +
        h.arrow(368, 192, 368, 140) + T(384, 160, t(['Direction', 'of travel'], ['Dirección', 'en que va']), 'f-t f-tb', 'start');
    }
  });

  def('p4-control', {
    caption: ['Common tactics traffickers use to control people.',
              'Tácticas comunes que usan los tratantes para controlar a las personas.'],
    html: function () {
      return h.grid([
        { icon: 'identification-card', c: 'blue', h: ['Taking documents', 'Quitar documentos'], d: ['Keeps the person’s ID or passport', 'Se queda con la identificación o el pasaporte'] },
        { icon: 'balance-scale', c: 'orange', h: ['Endless debt', 'Deuda sin fin'], d: ['An amount that can never be paid off', 'Una cantidad que nunca se termina de pagar'] },
        { icon: 'warning', c: 'red', h: ['Threats', 'Amenazas'], d: ['Against the person or their family', 'Contra la persona o su familia'] },
        { icon: 'locked', c: 'indigo', h: ['Isolation', 'Aislamiento'], d: ['Away from anyone who could help', 'Lejos de cualquiera que pudiera ayudar'] }
      ]);
    }
  });

  def('p4-phone-chat', {
    label: ['Phone chat with warning signs from a stranger: keep it secret, send photos, great pay and free trip, come meet me.',
            'Chat de teléfono con señales de alerta de un desconocido: guarda el secreto, manda fotos, buen pago y viaje gratis, ven a conocerme.'],
    caption: ['Four warning signs from someone you met online. If you see any of them, tell a parent or another trusted adult right away.',
              'Cuatro señales de alerta de alguien que conociste en línea. Si ves cualquiera, díselo de inmediato a tu papá, tu mamá u otro adulto de confianza.'],
    w: 480, h: 330,
    draw: function () {
      function msg(y, s) { return R(142, y, 190, 34, 'f-seat', 14) + T(154, y + 22, s, 'f-ts', 'start'); }
      function tag(x, y, s, a) { return T(x, y, s, 'f-t f-tb f-danger', a); }
      return R(118, 8, 244, 314, 'f-housing', 28) + R(130, 24, 220, 282, 'f-white', 16) +
        C(156, 48, 12, 'f-person') + T(176, 53, t('Someone you met online', 'Contacto en línea'), 'f-ts', 'start') + Ln(130, 70, 350, 70, 'f-axis') +
        msg(82, t('Don’t tell anyone about us', 'No le digas a nadie')) + msg(126, t('Send me some photos', 'Mándame unas fotos')) +
        msg(170, t('Great pay and a free trip', 'Buen pago, viaje gratis')) + msg(214, t('Come meet me', 'Ven a conocerme')) +
        R(144, 262, 192, 32, 'f-lgreen', 16) + T(240, 283, t('Tell a trusted adult', 'Díselo a un adulto'), 'f-t f-tb') +
        tag(108, 104, t('Secrecy', 'Secreto'), 'end') + tag(372, 148, t('Photos', 'Fotos'), 'start') +
        tag(108, 184, t(['Too good', 'to be true'], ['Demasiado', 'bueno']), 'end') + tag(372, 236, t('Travel', 'Viajar'), 'start');
    }
  });

  // ================= 11.2 =================
  def('p4-race-counts', {
    caption: ['All three are racing under Texas law, with or without a plan made ahead of time.',
              'Las tres son carreras según la ley de Texas, con o sin un acuerdo previo.'],
    html: function () {
      var vb = [120, 150];
      function road() { return R(14, 0, 92, 150, 'f-road') + Ln(16, 0, 16, 150, 'f-wl') + Ln(104, 0, 104, 150, 'f-wl') + Ln(60, 0, 60, 150, 'f-wl f-dash'); }
      return h.cards([
        { vb: vb, h: ['Who gets there first', 'Ver quién llega primero'], d: ['Two cars launch hard from a green light', 'Dos carros arrancan fuerte en el semáforo verde'],
          g: function () { return road() + h.car(38, 114, 0, 'f-car', 0.85) + h.car(82, 108, 0, 'f-car', 0.85) + Ln(38, 86, 38, 62, 'f-path f-danger-s') + h.head(38, 46, -90, 'f-danger') + Ln(82, 80, 82, 62, 'f-path f-danger-s') + h.head(82, 46, -90, 'f-danger') + R(34, 6, 52, 20, 'f-housing', 7) + C(46, 16, 6, 'f-lamp-off') + C(60, 16, 6, 'f-lamp-off') + C(74, 16, 6, 'f-lgreen'); } },
        { vb: vb, h: ['Drift meetup on a street', 'Reunión de drift en la calle'], d: ['It spills onto a public street', 'Se desborda hacia una calle pública'],
          g: function () { return R(0, 0, 120, 150, 'f-road') + C(60, 75, 42, 'f-shoulder') + C(60, 75, 30, 'f-road') + h.car(60, 37, 118, 'f-car', 0.8) + P('M96 92 A40 40 0 0 1 34 106', 'f-path f-danger-s') + h.head(23, 93, 232, 'f-danger'); } },
        { vb: vb, h: ['Alone, at top speed', 'Solo, a máxima velocidad'], d: ['One car testing its speed on a frontage road', 'Un carro probando su velocidad en una vía de servicio'],
          g: function () { return road() + h.car(82, 118, 0, 'f-car', 0.85) + Ln(82, 90, 82, 30, 'f-path f-danger-s') + h.head(82, 14, -90, 'f-danger'); } }
      ], 'three');
    }
  });

  def('p4-race-costs', {
    caption: ['These come on top of the fine and jail time. The tow and storage bill goes to the owner, even if that is a parent who had no idea.',
              'Esto se suma a la multa y la cárcel. La cuenta de grúa y almacenaje es del dueño, aunque sea tu papá o tu mamá y no supiera nada.'],
    html: function () {
      return h.stats([
        { v: ['1 year', '1 año'], h: ['of automatic license suspension after a conviction', 'de suspensión automática de la licencia tras una condena'] },
        { v: ['10+ hours', '10+ horas'], h: ['of community service', 'de servicio comunitario'] },
        { v: ['Towed', 'A la grúa'], h: ['The car stays in storage until all fees are paid', 'El carro se queda en el depósito hasta pagar todos los cargos'] }
      ]);
    }
  });

  def('p4-takeover', {
    label: ['A street takeover: a car slides in circles in a blocked intersection while spectators stand a few feet away.',
            'Una toma de calle: un carro derrapa en círculos en una intersección bloqueada con espectadores a unos pies.'],
    caption: ['People killed by street racing are often spectators, passengers, or other drivers. Don’t go to watch and don’t ride along.',
              'Las personas que mueren por carreras callejeras muchas veces son espectadores, pasajeros u otros conductores. No vayas a ver y no te subas.'],
    w: 480, h: 330,
    draw: function () {
      var o = R(0, 0, 480, 330, 'f-ground') + R(160, 0, 160, 330, 'f-road') + R(0, 85, 480, 160, 'f-road') +
        C(240, 165, 60, 'f-shoulder') + C(240, 165, 44, 'f-road') +
        h.car(240, 113, 118, 'f-car') + P('M291 190 A54 54 0 0 1 200 202', 'f-path f-danger-s') + h.head(187, 188, 230, 'f-danger');
      [[176, 60], [204, 50], [232, 46], [262, 46], [290, 50], [318, 60], [142, 108], [134, 138], [132, 170], [138, 204], [346, 108], [354, 140], [356, 172], [346, 204],
       [176, 272], [206, 280], [236, 284], [266, 280], [300, 272]].forEach(function (p, i) { o += ppl(p[0], p[1], 0.95, i % 3 ? 'f-ped' : 'f-person'); });
      return o + h.car(60, 206, 90, 'f-car') + h.car(424, 124, -90, 'f-car') +
        Ln(304, 165, 342, 165, 'f-brk') + Ln(304, 158, 304, 172, 'f-brk') + Ln(342, 158, 342, 172, 'f-brk') +
        T(78, 40, t('Crowd', 'Multitud'), 'f-t f-tb') + T(78, 60, t('blocks the street', 'bloquea la calle'), 'f-ts') +
        T(402, 40, t('A few feet', 'A unos pies'), 'f-t f-tb f-danger') + T(402, 60, t('from a sliding car', 'del carro sin control'), 'f-ts');
    }
  });

  def('p4-refuse-race', {
    caption: ['Refusing is the skill that matters. Want to drive fast? Race tracks and supervised track days are the legal place for it.',
              'La habilidad que importa es decir que no. ¿Quieres manejar rápido? Las pistas de carreras y los días de pista supervisados son el lugar legal.'],
    html: function () {
      return h.steps([
        { icon: 'down-arrow', c: 'green', h: ['Ease off the gas', 'Suelta el acelerador'], d: ['Let the other car go', 'Deja ir al otro carro'] },
        { icon: 'right-arrow-curving-left', c: 'blue', h: ['Change lanes or turn off', 'Cámbiate de carril o da vuelta'] },
        { icon: 'mobile-phone', c: 'orange', h: ['Still harassing you? Call 911', '¿Te sigue acosando? Llama al 911'], d: ['When you are safely stopped', 'Cuando estés detenido en un lugar seguro'] },
        { icon: 'prohibited', c: 'red', h: ['Friends planning a race? Don’t go', '¿Tus amigos planean una carrera? No vayas'], d: ['Passengers and spectators can be charged too', 'Los pasajeros y espectadores también pueden ser acusados'] }
      ]);
    }
  });

  // ================= 11.3 =================
  def('p4-work-hazards', {
    label: ['Work zone from above with four hazards: lane shift, barrier close to the mirror, equipment entering, and a car braking ahead.',
            'Zona de trabajo desde arriba con cuatro peligros: cambio de carril, barrera cerca del espejo, equipo que entra y un carro frenando.'],
    caption: ['The hazards stack up, so a quick look at your phone can end in a rear-end crash. Phone away, speed down, hands at 9 and 3. Green car = you.',
              'Los peligros se acumulan, así que un vistazo al teléfono puede acabar en un choque por alcance. Guarda el teléfono, baja la velocidad, manos a las 9 y 3. Carro verde = tú.'],
    w: 480, h: 268,
    draw: function () {
      return R(0, 0, 480, 190, 'f-ground') + R(0, 30, 480, 136, 'f-road') + Ln(0, 32, 480, 32, 'f-yl') + Ln(0, 98, 130, 98, 'f-wl f-dash') + Ln(0, 164, 480, 164, 'f-wl') +
        cone(150, 150) + cone(172, 136) + cone(194, 122) + cone(216, 108) +
        R(228, 96, 92, 9, 'f-trailer', 2) + R(388, 96, 92, 9, 'f-trailer', 2) +
        h.car(50, 130, 90, 'f-you') + P('M78 130 C130 130 120 66 180 66 L262 66', 'f-path f-dash') + h.head(276, 66, 0) +
        h.rays(396, 66, 12, 20, 'f-stopbar') + h.car(424, 66, 90, 'f-car') + C(401, 58, 5, 'f-red') + C(401, 74, 5, 'f-red') +
        g(352, 128, 20, 1, 1, R(-17, -16, 34, 46, 'f-orange', 4) + R(-13, -32, 26, 15, 'f-orange', 4) + R(-10, -29, 20, 6, 'f-glass', 2)) +
        ppl(440, 138, 1, 'f-ped') +
        badge(96, 78, 1) + badge(270, 122, 2) + badge(312, 140, 3) + badge(362, 48, 4) +
        badge(20, 212, 1) + T(40, 217, t('Sudden lane shift', 'Cambio brusco de carril'), 'f-t', 'start') +
        badge(20, 246, 2) + T(40, 251, t('Barrier near your mirror', 'Barrera junto al espejo'), 'f-t', 'start') +
        badge(262, 212, 3) + T(282, 217, t('Equipment entering', 'Equipo que entra'), 'f-t', 'start') +
        badge(262, 246, 4) + T(282, 251, t('Car ahead braking', 'Carro que frena'), 'f-t', 'start');
    }
  });

  def('p4-move-over-who', {
    caption: ['All of these are stopped at the roadside with flashing lights. If you see flashing lights at the edge of the road, assume the law applies.',
              'Todos están detenidos a la orilla del camino con luces intermitentes. Si ves luces intermitentes a la orilla, supón que la ley aplica.'],
    html: function () {
      return h.grid([
        { icon: 'ambulance', c: 'red', h: ['Police, fire, and EMS', 'Policía, bomberos y ambulancias'] },
        { icon: 'oncoming-automobile', c: 'orange', h: ['Tow trucks', 'Grúas'] },
        { icon: 'warning', c: 'gold', h: ['TxDOT and road crews', 'TxDOT y cuadrillas de carretera'], d: ['When no cones or barrier separate them from traffic', 'Cuando no hay conos ni barrera que los separe del tráfico'] },
        { icon: 'high-voltage', c: 'blue', h: ['Utility service', 'Servicios públicos'] },
        { icon: 'wastebasket', c: 'olive', h: ['Garbage and recycling trucks', 'Camiones de basura y reciclaje'] },
        { icon: 'motorway', c: 'teal', h: ['Toll-road vehicles', 'Vehículos de carreteras de cuota'] }
      ]);
    }
  });

  def('p4-move-over-fines', {
    caption: ['Penalties for breaking the Move Over law. In a work zone with workers present, other traffic fines are doubled too.',
              'Sanciones por violar la ley Move Over. En una zona de trabajo con trabajadores presentes, las demás multas también se duplican.'],
    html: function () {
      return h.ladder([
        { lvl: ['$500–$1,250', '$500–$1,250'], h: ['First offense', 'Primera infracción'] },
        { lvl: ['$1,000–$2,000', '$1,000–$2,000'], h: ['Second offense within five years', 'Segunda infracción dentro de cinco años'], d: ['The court may suspend your license for up to six months', 'El tribunal puede suspender tu licencia hasta por seis meses'] },
        { lvl: ['Class A', 'Clase A'], h: ['Someone suffers bodily injury', 'Alguien sufre lesiones corporales'], d: ['Up to a year in jail and a $4,000 fine', 'Hasta un año de cárcel y una multa de $4,000'] },
        { lvl: ['State jail felony', 'Delito grave estatal'], h: ['A repeat offense with injury', 'Infracción repetida con lesiones'] }
      ]);
    }
  });

  // ================= 11.4 =================
  def('p4-stop-cabin', {
    label: ['Driver’s view during a traffic stop: patrol lights in the mirror, interior light on, window down, both hands on the wheel, car in park.',
            'Vista del conductor en una parada de tránsito: luces de la patrulla en el espejo, luz interior prendida, ventanilla abajo, las dos manos en el volante, carro en park.'],
    caption: ['Set up the car like this, then wait. Don’t reach for your wallet, registration, or phone until the officer asks.',
              'Deja el carro así y espera. No alcances tu cartera, el registro ni el teléfono hasta que el oficial te lo pida.'],
    w: 480, h: 340,
    draw: function () {
      return R(0, 0, 480, 340, 'f-shoulder') + Poly('112,64 420,64 462,180 84,180', 'f-trailer') + Poly('150,178 330,178 268,108 232,108', 'f-road') + Ln(250, 110, 240, 178, 'f-wl f-dash') +
        R(316, 56, 116, 38, 'f-ink', 10) + C(352, 75, 9, 'f-red') + C(396, 75, 9, 'f-blue') + h.rays(352, 75, 12, 17, 'f-ray') + h.rays(396, 75, 12, 17, 'f-ray') +
        P('M0 84 L70 84 L48 184 L0 184 Z', 'f-trailer') + h.arrow(26, 108, 26, 166) +
        C(250, 28, 12, 'f-yellow') + h.rays(250, 28, 16, 22, 'f-arrowboard') +
        C(220, 246, 84, 'f-ink') + C(220, 246, 71, 'f-shoulder') + R(144, 238, 152, 14, 'f-ink') + R(176, 220, 88, 52, 'f-ink', 12) +
        R(124, 228, 28, 38, 'f-skin', 12) + R(288, 228, 28, 38, 'f-skin', 12) +
        R(372, 210, 56, 48, 'f-blue', 8) + T(400, 243, 'P', 'f-sign-inv') +
        T(220, 241, t(['Hands', 'in view'], ['Manos a', 'la vista']), 'f-t f-tb f-on-road') +
        T(220, 34, t('Interior light on', 'Luz interior prendida'), 'f-t f-tb f-on-road', 'end') +
        T(8, 206, t(['Window', 'down'], ['Ventanilla', 'abajo']), 'f-t f-tb f-on-road', 'start') +
        T(400, 284, t(['In park,', 'engine off'], ['En park,', 'motor apagado']), 'f-t f-tb f-on-road');
    }
  });

  def('p4-both-sides', {
    caption: ['Each side has a part to play. If you think the officer acted improperly, handle it later with a complaint or in court.',
              'Cada lado tiene su parte. Si crees que el oficial actuó indebidamente, resuélvelo después con una queja o en el tribunal.'],
    html: function () {
      return h.grid([
        { icon: 'identification-card', c: 'blue', h: ['Officer: identifies themselves', 'Oficial: se identifica'], d: ['And acts professionally', 'Y se comporta de manera profesional'] },
        { icon: 'megaphone', c: 'teal', h: ['Officer: explains the stop', 'Oficial: explica la parada'], d: ['Tells you the reason', 'Te dice la razón'] },
        { icon: 'red-question-mark', c: 'orange', h: ['You: may ask politely', 'Tú: puedes preguntar con cortesía'], d: ['The reason, the name, the badge number', 'La razón, el nombre, el número de placa'] },
        { icon: 'video-camera', c: 'green', h: ['You: may record', 'Tú: puedes grabar'], d: ['As long as you don’t interfere', 'Siempre que no interfieras'] }
      ]);
    }
  });

  def('p4-rights-say', {
    caption: ['Know what is required, what is your choice, and what can get you charged.',
              'Conoce lo que es obligatorio, lo que tú decides y lo que te puede traer cargos.'],
    html: function () {
      return h.grid([
        { icon: 'check-mark-button', c: 'green', h: ['You must', 'Debes'], d: ['Show your license, registration, and proof of insurance when asked', 'Mostrar tu licencia, el registro y la prueba de seguro cuando te los pidan'] },
        { icon: 'raised-hand', c: 'blue', h: ['You may', 'Puedes'], d: ['Stay silent about where you’re going, or say “I don’t consent to a search”', 'No decir a dónde vas, o decir: “No doy mi consentimiento para una revisión”'] },
        { icon: 'prohibited', c: 'red', h: ['Never', 'Nunca'], d: ['Give false information, flee, or physically resist', 'Des información falsa, huyas ni te resistas físicamente'] },
        { icon: 'memo', c: 'gold', h: ['Signing a citation', 'Firmar una citación'], d: ['It is a promise to appear or pay, not an admission of guilt', 'Es una promesa de presentarte o pagar, no una admisión de culpa'] }
      ]);
    }
  });

  def('p4-citation', {
    label: ['A citation lists the officer’s name, badge number, agency, date, time, place, and court. The agency takes complaints and compliments; the court decides about the ticket.',
            'Una citación trae el nombre del oficial, número de placa, agencia, fecha, hora, lugar y tribunal. La agencia recibe quejas y reconocimientos; el tribunal decide sobre la multa.'],
    caption: ['Complaints and compliments about the officer go to the officer’s agency. Think the citation was wrong? Contest it in the court listed on it.',
              'Las quejas y los reconocimientos sobre el oficial van a su agencia. ¿Crees que la citación estuvo mal? Impúgnala en el tribunal que aparece en ella.'],
    w: 480, h: 290,
    draw: function () {
      function row(y, s) { return T(36, y, s, 'f-t', 'start') + Ln(36, y + 9, 226, y + 9, 'f-axis'); }
      return R(16, 12, 230, 266, 'f-trailer', 10) + R(17, 24, 228, 30, 'f-ink') + T(131, 45, t('CITATION', 'CITACIÓN'), 'f-sign-inv2') +
        row(84, t('Officer’s name', 'Nombre del oficial')) + row(116, t('Badge number', 'Número de placa')) + row(148, t('Agency', 'Agencia')) + row(180, t('Date, time, place', 'Fecha, hora, lugar')) +
        R(28, 208, 206, 48, 'f-okzone', 8) + T(36, 238, t('Court', 'Tribunal'), 'f-t f-tb', 'start') +
        Ln(256, 74, 256, 190, 'f-brk') + Ln(250, 74, 257, 74, 'f-brk') + Ln(250, 190, 257, 190, 'f-brk') + h.arrow(260, 132, 290, 132) +
        T(302, 112, t(['To the agency:', 'complaint or', 'compliment'], ['A la agencia:', 'queja o', 'reconocimiento']), 'f-t f-tb', 'start') +
        h.arrow(254, 232, 290, 232) + T(302, 228, t(['To the court:', 'contest the ticket'], ['Al tribunal:', 'impugnar la multa']), 'f-t f-tb', 'start');
    }
  });

  // ================= 11.6 =================
  def('p4-life-jackets', {
    caption: ['Texas rules for recreational boats. A life jacket only works if it is on you before you hit the water.',
              'Reglas de Texas para embarcaciones recreativas. Un chaleco solo funciona si lo traes puesto antes de caer al agua.'],
    html: function () {
      var vb = [140, 120];
      var VEST = P('M-15 -20 Q-15 -25 -9 -25 L0 -12 L9 -25 Q15 -25 15 -20 V12 H-15 Z', 'f-orange') + R(-15, -3, 30, 4, 'f-ink');
      function body(x, y, s, vest) {
        return g(x, y, 0, s, s, C(0, -40, 13, 'f-skin') + R(-15, -24, 30, 44, vest ? 'f-person' : 'f-blue', 10) + (vest ? VEST : ''));
      }
      function hull() { return P('M6 80 H134 Q128 110 108 110 H30 Q12 110 6 80 Z', 'f-trailer') + R(0, 102, 140, 18, 'f-water'); }
      return h.cards([
        { vb: vb, h: ['Under 13: wear it', 'Menores de 13: puesto'], d: ['On a boat under 26 feet that is moving or drifting', 'En una embarcación de menos de 26 pies en marcha o a la deriva'], g: function () { return body(70, 66, 0.9, true) + hull(); } },
        { vb: vb, h: ['Everyone else: within reach', 'Los demás: a la mano'], d: ['Right size, Coast Guard-approved', 'De su talla y aprobado por la Guardia Costera'], g: function () { return body(44, 66, 1, false) + g(96, 66, 0, 1, 1, VEST) + hull(); } },
        { vb: vb, h: ['On a Jet Ski: wear it', 'En moto acuática: puesto'], d: ['No inflatable ones here, or when being towed', 'Aquí no sirven los inflables, ni cuando te remolcan'],
          g: function () { return body(54, 62, 0.95, true) + P('M14 84 H86 L100 56 L108 58 L104 80 L132 88 Q122 108 100 108 H30 Q16 104 14 84 Z', 'f-you') + P('M60 52 L98 60', 'f-limb') + R(0, 102, 140, 18, 'f-water'); } }
      ], 'three');
    }
  });

  def('p4-boater-ed', {
    caption: ['Born on or after September 1, 1993? You need boater education before you operate any of these, unless a qualified adult is on board. To operate one alone, you must be at least 13.',
              '¿Naciste el 1 de septiembre de 1993 o después? Necesitas educación para navegantes antes de manejar cualquiera de estas, a menos que vaya a bordo un adulto calificado. Para manejar una solo, debes tener por lo menos 13 años.'],
    html: function () {
      var vb = [140, 110];
      function sea() { return R(0, 90, 140, 20, 'f-water'); }
      return h.cards([
        { vb: vb, h: ['Personal watercraft', 'Moto acuática'], d: ['Such as a Jet Ski or WaveRunner', 'Como un Jet Ski o WaveRunner'], g: function () { return R(36, 60, 48, 14, 'f-ink', 6) + P('M14 70 H84 L98 42 L106 44 L102 66 L130 76 Q120 96 98 96 H30 Q16 92 14 70 Z', 'f-you') + Ln(90, 42, 108, 44, 'f-rail') + sea(); } },
        { vb: vb, h: ['Motorboat', 'Lancha de motor'], d: ['More than 15 horsepower', 'Más de 15 caballos de fuerza'], g: function () { return P('M18 62 H136 Q126 96 104 96 H24 Z', 'f-car') + P('M72 62 L84 38 H96 L104 62 Z', 'f-glass') + R(4, 50, 14, 24, 'f-ink', 3) + R(8, 74, 6, 22, 'f-ink') + sea(); } },
        { vb: vb, h: ['Sailboat', 'Velero'], d: ['Over 14 feet long', 'De más de 14 pies'], g: function () { return Ln(66, 4, 66, 76, 'f-post') + Poly('72,8 72,68 122,68', 'f-orange') + Poly('60,18 60,68 26,68', 'f-trailer') + P('M14 74 H128 Q118 98 96 98 H36 Q18 94 14 74 Z', 'f-car') + sea(); } }
      ], 'three');
    }
  });

  def('p4-headway', {
    label: ['A personal watercraft from above with a 50-foot circle around it. A swimmer, a dock, and a boat inside the circle mean headway speed.',
            'Una moto acuática vista desde arriba con un círculo de 50 pies. Un nadador, un muelle y una lancha dentro del círculo significan velocidad mínima.'],
    caption: ['Headway speed is just fast enough to steer, without making a wake. Riding between sunset and sunrise is illegal in Texas. Green watercraft = you.',
              'La velocidad mínima de gobierno es apenas la suficiente para dirigir, sin hacer oleaje. Es ilegal andar entre la puesta y la salida del sol en Texas. Moto acuática verde = tú.'],
    w: 480, h: 310,
    draw: function () {
      return R(0, 0, 480, 310, 'f-water') + waves(480, 60, 70) + waves(480, 300, 310) + C(240, 170, 122, 'f-view') + C(240, 170, 122, 'f-mark f-dash') +
        R(310, 200, 170, 32, 'f-sand') + Ln(345, 200, 345, 232, 'f-axis') + Ln(380, 200, 380, 232, 'f-axis') + Ln(415, 200, 415, 232, 'f-axis') + Ln(450, 200, 450, 232, 'f-axis') +
        boat(170, 130, 20, 'f-trailer', 0.9) + C(292, 106, 9, 'f-skin') + P('M276 118 q8 -6 16 0 t16 0', 'f-rip-arrow') +
        pwc(240, 170, 0, 1.3) +
        Ln(240, 212, 240, 282, 'f-rip-arrow') + h.head(240, 291, 90, 'f-rip-head', 11) + T(228, 256, t('50 feet', '50 pies'), 'f-t f-tb f-on-water', 'end') +
        T(366, 102, t('Swimmer', 'Nadador'), 'f-t f-tb f-on-water', 'start') + T(420, 190, t('Dock', 'Muelle'), 'f-t f-tb f-on-water') + T(108, 112, t('Boat', 'Lancha'), 'f-t f-tb f-on-water', 'end') +
        T(240, 28, t('Anything inside the circle? Headway speed only', '¿Hay algo en el círculo? Solo velocidad mínima'), 'f-t f-tb f-on-water');
    }
  });

  def('p4-boats-meet', {
    label: ['Two boats meeting head-on each move to their own right. The water behind a running boat is marked as a danger area.',
            'Dos lanchas que se encuentran de frente se mueven cada una a su derecha. El agua detrás de una lancha con el motor prendido está marcada como zona de peligro.'],
    caption: ['Meeting head-on, keep right. Keep people away from the back while the engine runs: the propeller and carbon monoxide can kill. Green boat = you.',
              'Si se encuentran de frente, quédate a la derecha. Mantén a la gente lejos de la parte de atrás con el motor prendido: la hélice y el monóxido de carbono pueden matar. Lancha verde = tú.'],
    w: 480, h: 250,
    draw: function () {
      return R(0, 0, 480, 250, 'f-water') + waves(480, 18, 20) + waves(480, 236, 240) +
        R(6, 98, 66, 54, 'f-zone', 8) + boat(118, 125, 90, 'f-you', 1.05) + boat(390, 125, -90, 'f-trailer', 1.05) +
        P('M166 125 C224 125 226 188 290 188 L366 188', 'f-rip-arrow f-dash') + h.head(382, 188, 0, 'f-rip-head', 14) +
        P('M342 125 C284 125 282 62 218 62 L140 62', 'f-rip-arrow f-dash') + h.head(124, 62, 180, 'f-rip-head', 14) +
        T(8, 174, t(['Keep people', 'away'], ['Aleja a', 'la gente']), 'f-t f-tb f-on-water', 'start') +
        T(336, 216, t('You keep right', 'Tú, a tu derecha'), 'f-t f-tb f-on-water') + T(170, 44, t('They keep right', 'Ellos, a su derecha'), 'f-t f-tb f-on-water');
    }
  });

  def('p4-flood-depth', {
    label: ['The same car in 6 inches, 1 foot, and 2 feet of water.', 'El mismo carro en 6 pulgadas, 1 pie y 2 pies de agua.'],
    caption: ['You can’t tell how deep the water is or whether the road under it has washed away. Turn Around, Don’t Drown. Green car = you.',
              'No puedes saber qué tan profunda está el agua ni si el camino de abajo se deslavó. Turn Around, Don’t Drown: date la vuelta. Carro verde = tú.'],
    w: 480, h: 238,
    draw: function () {
      function cell(x, d, top, txt) {
        var y = 150, s = 1.28;
        return side(x, y, 'f-you', s) + R(x - 76, y - d * s, 152, d * s + 4, 'f-water') + R(x - 76, y + 3, 152, 8, 'f-road') +
          T(x, 44, top, 'f-t f-tb') + T(x, 188, txt, 'f-ts');
      }
      return cell(80, 6, t('6 inches', '6 pulgadas'), t(['Moving water can', 'make you lose control', 'or stall'], ['En movimiento, puedes', 'perder el control', 'o apagarse el carro'])) +
        cell(240, 12, t('1 foot', '1 pie'), t(['Can float', 'many vehicles'], ['Puede hacer flotar', 'a muchos vehículos'])) +
        cell(400, 24, t('2 feet', '2 pies'), t(['Rushing water carries', 'away most vehicles,', 'even pickups'], ['Corriendo, arrastra', 'a la mayoría,', 'hasta pickups']));
    }
  });

  // ================= 11.7 =================
  def('p4-litter-zone', {
    label: ['A highway with a 300-foot strip on each side where dumping litter is an offense.', 'Una carretera con una franja de 300 pies a cada lado donde tirar basura es delito.'],
    caption: ['The law names the highway and the land within 300 feet of it. It also covers public or private property, lakes, rivers, and any other place that isn’t an approved site.',
              'La ley menciona la carretera y el terreno a menos de 300 pies de ella. También cubre propiedad pública o privada, lagos, ríos y cualquier otro lugar que no sea un sitio autorizado.'],
    w: 480, h: 280,
    draw: function () {
      function vb(x, y1, y2) { return Ln(x, y1, x, y2, 'f-brk') + Ln(x - 7, y1, x + 7, y1, 'f-brk') + Ln(x - 7, y2, x + 7, y2, 'f-brk'); }
      return R(0, 22, 480, 236, 'f-okzone') + R(0, 108, 480, 64, 'f-road') + Ln(0, 140, 480, 140, 'f-yl') + Ln(0, 111, 480, 111, 'f-wl') + Ln(0, 169, 480, 169, 'f-wl') +
        Ln(0, 22, 480, 22, 'f-limit') + Ln(0, 258, 480, 258, 'f-limit') +
        h.car(330, 155, 90, 'f-car', 0.9) + h.car(150, 125, -90, 'f-car', 0.9) + bit(290, 190, 'f-red', 20) + bit(262, 204, 'f-white', -15) + bit(392, 62, 'f-orange', 35) + bit(420, 84, 'f-white', 10) + bit(206, 60, 'f-blue', -30) +
        vb(60, 26, 106) + vb(60, 174, 254) + T(74, 70, t('300 feet', '300 pies'), 'f-t f-tb', 'start') + T(74, 220, t('300 feet', '300 pies'), 'f-t f-tb', 'start') +
        T(380, 232, t('Litter', 'Basura'), 'f-t f-tb') + Ln(350, 226, 302, 200, 'f-brk');
    }
  });

  def('p4-cover-load', {
    caption: ['Loose material needs sides, a closed tailgate, and a firmly secured cover when the load could blow out. Fines run from $25 to $500.',
              'La carga suelta necesita lados, compuerta cerrada y una cubierta bien sujeta cuando se puede volar. Las multas van de $25 a $500.'],
    html: function () {
      var vb = [220, 120];
      function truck(open) {
        return Ln(0, 104, 220, 104, 'f-axis') + P('M40 90 V62 H108 L120 38 H150 L168 62 L192 68 V90 Z', 'f-you') + P('M124 42 H148 L161 62 H118 Z', 'f-glass') +
          (open ? P('M40 84 L16 88 L16 93 L40 90 Z', 'f-car') : R(35, 60, 6, 30, 'f-car', 2)) + C(68, 91, 13, 'f-tire') + C(162, 91, 13, 'f-tire') + C(68, 91, 5, 'f-trailer') + C(162, 91, 5, 'f-trailer');
      }
      return h.cards([
        { vb: vb, h: ['Loose load', 'Carga suelta'], d: ['Open tailgate, no cover: trash blows onto the road', 'Compuerta abierta, sin cubierta: la basura vuela al camino'],
          g: function () { return truck(true) + R(58, 46, 22, 16, 'f-orange', 2) + R(84, 50, 18, 12, 'f-blue', 2) + bit(42, 34, 'f-orange', 25) + bit(14, 48, 'f-red', -20) + bit(8, 99, 'f-blue', 0); } },
        { vb: vb, h: ['Secured load', 'Carga asegurada'], d: ['Tailgate closed, tied down and covered', 'Compuerta cerrada, amarrada y tapada'],
          g: function () { return truck(false) + P('M36 64 Q44 36 74 36 Q104 36 110 64 Z', 'f-blue') + Ln(60, 39, 54, 74, 'f-edge') + Ln(88, 39, 94, 74, 'f-edge'); } }
      ], 'two');
    }
  });

  def('p4-litter-water', {
    label: ['Litter on a street washes into a storm drain and through a pipe into lakes, rivers, and the Gulf.', 'La basura de la calle se va al drenaje pluvial y por un tubo a los lagos, los ríos y el Golfo.'],
    caption: ['Litter clogs drains, which adds to flooding, and then harms fish, birds, and other animals that eat it or get tangled in it.',
              'La basura tapa los drenajes, lo que empeora las inundaciones, y luego daña a peces, aves y otros animales que se la comen o se enredan en ella.'],
    w: 480, h: 262,
    draw: function () {
      function fish(x, y, s) { return g(x, y, 0, s, 1, P('M-16 0 Q0 -13 16 0 Q0 13 -16 0 Z', 'f-yellow') + Poly('-14,0 -26,-8 -26,8', 'f-yellow')); }
      return R(0, 100, 330, 162, 'f-dirt') + R(0, 94, 330, 10, 'f-road') + R(330, 150, 150, 112, 'f-water') + P('M330 170 q12 -8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0', 'f-wave') +
        R(140, 94, 40, 60, 'f-housing') + R(140, 150, 196, 34, 'f-housing') +
        bit(30, 88, 'f-red', 12) + bit(64, 88, 'f-blue', -10) + bit(104, 88, 'f-orange', 20) +
        bit(160, 122, 'f-red', 30) + bit(196, 167, 'f-blue', 10) + h.arrow(222, 167, 290, 167, 'f-path') + bit(352, 190, 'f-orange', -20) + bit(350, 238, 'f-red', 15) +
        fish(444, 190, 1) + fish(404, 226, -1) +
        T(8, 66, t('Trash on the street', 'Basura en la calle'), 'f-t f-tb', 'start') + T(196, 132, t('Storm drain', 'Drenaje pluvial'), 'f-t f-tb', 'start') +
        T(472, 116, t(['Lakes, rivers,', 'the Gulf'], ['Lagos, ríos,', 'el Golfo']), 'f-t f-tb', 'end');
    }
  });

  def('p4-save-fuel', {
    caption: ['Six habits that burn less fuel and cut pollution. They are also the smooth, planned driving that keeps you safe.',
              'Seis hábitos que queman menos gasolina y contaminan menos. También son el manejo suave y planeado que te mantiene seguro.'],
    html: function () {
      return h.grid([
        { icon: 'automobile', c: 'green', h: ['Accelerate smoothly', 'Acelera con suavidad'] },
        { icon: 'stopwatch', c: 'orange', h: ['Keep a steady speed', 'Mantén una velocidad constante'] },
        { icon: 'eyes', c: 'blue', h: ['Look ahead and coast', 'Mira adelante y suelta el acelerador'], d: ['Instead of braking', 'En vez de frenar'] },
        { icon: 'wrench', c: 'teal', h: ['Keep tires inflated', 'Mantén las llantas infladas'] },
        { icon: 'hourglass-not-done', c: 'gold', h: ['Don’t idle for long', 'No dejes el carro parado y prendido'] },
        { icon: 'world-map', c: 'olive', h: ['Combine errands', 'Junta tus mandados'], d: ['One trip instead of several', 'Un viaje en vez de varios'] }
      ]);
    }
  });

  // ================= 12.1 =================
  def('p4-donor-heart', {
    label: ['A Texas license with a small heart symbol, which shows the holder is a registered donor.', 'Una licencia de Texas con un pequeño corazón, que muestra que la persona es donante registrada.'],
    caption: ['Say yes and you join the Donate Life Texas registry, and a small heart goes on your license. Say no or skip it and you stay off the registry; you still get your license.',
              'Si dices que sí, entras al registro de Donate Life Texas y tu licencia lleva un pequeño corazón. Si dices que no o te la saltas, quedas fuera del registro; igual recibes tu licencia.'],
    w: 480, h: 220,
    draw: function () {
      return licence(30, 30, 250, 160) + R(118, 80, 130, 10, 'f-shoulder', 4) + R(118, 100, 104, 10, 'f-shoulder', 4) + R(118, 120, 118, 10, 'f-shoulder', 4) +
        C(246, 160, 20, 'f-okzone') + heart(246, 162, 1, 'f-red') +
        Ln(268, 160, 300, 160, 'f-brk') + T(308, 154, t(['Heart symbol:', 'registered donor'], ['Corazón:', 'donante registrado']), 'f-t f-tb', 'start') +
        T(308, 64, t(['Yes or no:', 'it is your choice'], ['Sí o no:', 'tú decides']), 'f-t', 'start');
    }
  });

  def('p4-one-donor', {
    label: ['One donor can save up to 8 lives with organs and improve 75 or more with tissue and corneas.', 'Un donante puede salvar hasta 8 vidas con órganos y mejorar 75 o más con tejidos y córneas.'],
    caption: ['Organs include the heart, lungs, liver, kidneys, pancreas, and intestines. Each small figure or dot stands for one person helped.',
              'Los órganos incluyen corazón, pulmones, hígado, riñones, páncreas e intestinos. Cada figura pequeña o punto representa a una persona ayudada.'],
    w: 480, h: 240,
    draw: function () {
      var o = ppl(240, 124, 3.2, 'f-you') + heart(240, 130, 1.1, 'f-red') + T(240, 200, t('One donor', 'Un donante'), 'f-t f-tb');
      for (var i = 0; i < 8; i++) o += ppl(28 + (i % 4) * 34, 92 + Math.floor(i / 4) * 46, 1.1, 'f-ped');
      for (var j = 0; j < 75; j++) o += C(318 + (j % 15) * 10.5, 86 + Math.floor(j / 15) * 14, 4, 'f-blue');
      return o + Ln(202, 112, 182, 112, 'f-path') + h.head(168, 112, 180) + Ln(276, 112, 290, 112, 'f-path') + h.head(304, 112, 0) +
        T(79, 46, t('Up to 8', 'Hasta 8'), 'f-t f-tb') + T(79, 188, t(['lives saved', 'with organs'], ['vidas salvadas', 'con órganos']), 'f-t') +
        T(391, 46, t('75 or more', '75 o más'), 'f-t f-tb') + T(391, 188, t(['lives improved with', 'tissue and corneas'], ['vidas mejoradas con', 'tejidos y córneas']), 'f-t');
    }
  });

  def('p4-donor-myths', {
    caption: ['Four worries and what is true. Facts like these change how people answer the question.',
              'Cuatro dudas y la verdad. Datos como estos cambian lo que la gente contesta.'],
    html: function () {
      return h.grid([
        { icon: 'ambulance', c: 'red', h: ['“Doctors give up sooner”', '“Los doctores se rinden antes”'], d: ['No. Donation comes up only after every effort fails and death is declared', 'No. La donación solo se considera después de agotar todo y declarar la muerte'] },
        { icon: 'heart-hands', c: 'green', h: ['“I’m not healthy enough”', '“No estoy tan sano”'], d: ['That is decided at the time of donation, not when you register', 'Eso se decide al momento de la donación, no cuando te registras'] },
        { icon: 'balance-scale', c: 'blue', h: ['“The rich go first”', '“Los ricos van primero”'], d: ['Organs are matched by medical need and UNOS rules', 'Los órganos se asignan por necesidad médica y reglas de UNOS'] },
        { icon: 'house', c: 'orange', h: ['“My family will pay”', '“Mi familia va a pagar”'], d: ['Donation costs them nothing. They pay only for the funeral', 'La donación no les cuesta. Solo pagan el funeral'] }
      ]);
    }
  });

  def('p4-donor-age', {
    label: ['Ages 15 to 17: you can register, but a parent or guardian must affirm a donation. At 18 your registration is legal authorization.',
            'De 15 a 17 años: puedes registrarte, pero un padre o tutor debe afirmar la donación. A los 18 tu registro es autorización legal.'],
    caption: ['Whatever you decide, tell your family now so they know what you want.',
              'Decidas lo que decidas, díselo a tu familia ahora para que sepan lo que quieres.'],
    w: 480, h: 218,
    draw: function () {
      return R(16, 92, 218, 34, 'f-yellow', 10) + R(246, 92, 206, 34, 'f-lgreen', 10) + Poly('446,84 470,109 446,134', 'f-lgreen') +
        Ln(240, 72, 240, 146, 'f-rail') + T(240, 60, t('18th birthday', 'Cumples 18'), 'f-t f-tb') +
        T(125, 115, t('Ages 15 to 17', 'De 15 a 17 años'), 'f-t f-tb') + T(350, 115, t('18 and older', '18 años o más'), 'f-t f-tb') +
        T(16, 162, t(['You can register with no', 'parent permission. A parent', 'must affirm any donation.'], ['Te registras sin permiso.', 'Un padre o tutor debe', 'afirmar la donación.']), 'f-t', 'start') +
        T(254, 162, t(['Your registration is legal', 'authorization. No one', 'else can overturn it.'], ['Tu registro es autorización', 'legal. Nadie más puede', 'anularlo.']), 'f-t', 'start');
    }
  });

  // ================= 12.2 =================
  def('p4-two-ways', {
    caption: ['You can do one, both, or neither. The program is voluntary, and nobody is ever required to disclose a condition.',
              'Puedes hacer una, las dos o ninguna. El programa es voluntario y nadie está obligado nunca a revelar una condición.'],
    html: function () {
      var vb = [220, 130];
      return h.cards([
        { vb: vb, h: ['On your license or ID card', 'En tu licencia o identificación'], d: ['Through DPS. The officer sees it when you hand over the card', 'Por medio del DPS. El oficial lo ve cuando entregas la tarjeta'],
          g: function () { return licence(16, 4, 188, 122) + R(96, 50, 94, 8, 'f-shoulder', 4) + R(96, 66, 74, 8, 'f-shoulder', 4) + R(94, 88, 100, 20, 'f-yellow', 5); } },
        { vb: vb, h: ['On your vehicle registration', 'En el registro de tu vehículo'], d: ['Through TxDMV. The officer sees it when running the plate', 'Por medio del TxDMV. El oficial lo ve al correr la placa'],
          g: function () { return R(6, 10, 208, 112, 'f-car', 18) + R(16, 30, 28, 22, 'f-red', 4) + R(176, 30, 28, 22, 'f-red', 4) + plate(54, 38, 112); } }
      ], 'two');
    }
  });

  def('p4-impediment-groups', {
    caption: ['The program recognizes two groups. Your doctor decides whether your condition qualifies.',
              'El programa reconoce dos grupos. Tu médico decide si tu condición califica.'],
    html: function () {
      var vb = [220, 120];
      function bubble(x, w, cls) { return R(x, 14, w, 54, cls, 14) + Poly((x + 18) + ',66 ' + (x + 40) + ',66 ' + (x + 14) + ',84', cls); }
      return h.cards([
        { vb: vb, h: ['May need more time to respond', 'Puede necesitar más tiempo para responder'],
          d: ['Autism, brain injury, cerebral palsy, Down syndrome, mild intellectual disability, Parkinson’s, PTSD, speech and language disorders', 'Autismo, lesión cerebral, parálisis cerebral, síndrome de Down, discapacidad intelectual leve, Parkinson, TEPT, trastornos del habla y del lenguaje'],
          g: function () { return ppl(48, 86, 1.9, 'f-you') + bubble(84, 74, 'f-blue') + C(104, 41, 5, 'f-white') + C(121, 41, 5, 'f-white') + C(138, 41, 5, 'f-white') + C(188, 41, 23, 'f-white') + C(188, 41, 23, 'f-brk') + Ln(188, 41, 188, 26, 'f-brk') + Ln(188, 41, 199, 47, 'f-brk'); } },
        { vb: vb, h: ['Communicates in a different way', 'Se comunica de otra forma'],
          d: ['Deaf or hard of hearing, with no impairment in understanding', 'Personas sordas o con dificultad auditiva, sin ningún problema para entender'],
          g: function () { return ppl(48, 86, 1.9, 'f-you') + R(100, 14, 92, 88, 'f-trailer', 6) + Ln(114, 34, 178, 34, 'f-axis') + Ln(114, 50, 178, 50, 'f-axis') + Ln(114, 66, 152, 66, 'f-axis') + g(172, 80, 35, 1, 1, R(-4, -26, 8, 34, 'f-orange', 2) + Poly('-4,8 4,8 0,18', 'f-ink')); } }
      ], 'two');
    }
  });

  def('p4-indicator-front', {
    label: ['Form DL-101, filled out by a doctor, goes to the license office. DPS prints the indicator on the front of the card.',
            'El formulario DL-101, llenado por un médico, se lleva a la oficina de licencias. El DPS imprime el indicador en el frente de la tarjeta.'],
    caption: ['Take the completed form to a driver license office when you apply, renew, or replace your card. The front will read “Communication Impediment” or “Deaf/Hard of Hearing”.',
              'Lleva el formulario lleno a una oficina de licencias cuando solicites, renueves o reemplaces tu tarjeta. El frente dirá “Communication Impediment” o “Deaf/Hard of Hearing”.'],
    w: 480, h: 232,
    draw: function () {
      return R(14, 36, 104, 130, 'f-trailer', 6) + T(66, 62, 'DL-101', 'f-t f-tb') + Ln(28, 80, 104, 80, 'f-axis') + Ln(28, 96, 104, 96, 'f-axis') + Ln(28, 112, 84, 112, 'f-axis') + P('M30 146 q10 -18 18 0 t18 -4 t20 2', 'f-brk') +
        h.arrow(126, 100, 162, 100) + licence(172, 22, 294, 158) + R(262, 72, 170, 10, 'f-shoulder', 4) + R(262, 92, 130, 10, 'f-shoulder', 4) +
        R(258, 116, 196, 52, 'f-yellow', 6) + T(356, 137, ['Communication', 'Impediment'], 'f-t f-tb') +
        T(66, 192, t(['Your doctor', 'fills it out'], ['Tu médico', 'lo llena']), 'f-t') + T(319, 206, t('DPS prints it on the front of the card', 'El DPS lo imprime al frente de la tarjeta'), 'f-t');
    }
  });

  def('p4-plate-check', {
    label: ['A patrol car behind a stopped car. The officer’s computer shows the alert for the plate before the officer walks up.',
            'Una patrulla detrás de un carro detenido. La computadora del oficial muestra la alerta de la placa antes de que se acerque.'],
    caption: ['The disclosure is attached to your vehicle’s registration record in the state police system (TLETS), so the officer can adjust from the start. Green car = you.',
              'La información queda ligada al registro de tu vehículo en el sistema policial del estado (TLETS), así el oficial puede ajustarse desde el principio. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 170, 480, 56, 'f-road') + R(0, 226, 480, 64, 'f-shoulder') + Ln(0, 172, 480, 172, 'f-yl') + Ln(0, 226, 480, 226, 'f-wl') +
        Poly('150,250 120,140 190,140', 'f-view') +
        h.car(370, 260, 90, 'f-you', 1.05) + h.car(150, 260, 90, 'f-car', 1.05) + C(150, 252, 5, 'f-red') + C(150, 268, 5, 'f-blue') + h.rays(150, 260, 16, 22, 'f-ray') +
        Ln(184, 264, 322, 264, 'f-mark f-dash') + h.head(340, 264, 0, 'f-markfill', 12) + T(256, 250, t('Runs the plate', 'Corre la placa'), 'f-t f-on-road') +
        R(40, 14, 290, 126, 'f-housing', 12) + R(52, 26, 266, 102, 'f-white', 6) + T(66, 52, t('Plate: ABC 1234', 'Placa: ABC 1234'), 'f-t f-tb', 'start') +
        R(62, 66, 246, 50, 'f-yellow', 6) + T(185, 86, t(['Alert: communication', 'impediment'], ['Alerta: impedimento', 'de comunicación']), 'f-t f-tb') +
        T(346, 60, t(['Seen before', 'walking up', 'to the car'], ['Lo ve antes', 'de acercarse', 'al carro']), 'f-t', 'start');
    }
  });

  def('p4-impediment-stop', {
    caption: ['Extra steps for a driver or passenger with a communication impediment. A friend or sibling can also calmly tell the officer.',
              'Pasos extra para un conductor o pasajero con un impedimento de comunicación. Un amigo o hermano también puede avisarle al oficial con calma.'],
    html: function () {
      return h.steps([
        { icon: 'raised-hand', c: 'teal', h: ['Pull over, light on, hands visible', 'Oríllate, luz prendida, manos visibles'], d: ['Interior light at night, hands on the wheel', 'Luz interior de noche, manos en el volante'] },
        { icon: 'megaphone', c: 'orange', h: ['Let the officer know right away', 'Avísale al oficial de inmediato'], d: ['Say it, point to your ear, or show a written card. Tell the officer before you reach for the card', 'Dilo, señala tu oído o muestra una tarjeta escrita. Avísale antes de alcanzar la tarjeta'] },
        { icon: 'identification-card', c: 'blue', h: ['Hand over your license', 'Entrega tu licencia'], d: ['With the indicator facing up', 'Con el indicador hacia arriba'] }
      ]);
    }
  });

  // ================= 12.4 =================
  def('p4-license-papers', {
    caption: ['Gather these before your DPS appointment. A parent or guardian signs your application because you are under 18.',
              'Reúne todo esto antes de tu cita en el DPS. Tu padre, madre o tutor firma tu solicitud porque eres menor de 18 años.'],
    html: function () {
      return h.grid([
        { icon: 'identification-card', c: 'blue', h: ['Identity papers', 'Papeles de identidad'], d: ['Identity, Social Security, residency, citizenship, if not on file', 'Identidad, Seguro Social, residencia, ciudadanía, si no están en el archivo'] },
        { icon: 'graduation-cap', c: 'green', h: ['DEE-964, license part', 'DEE-964, parte de licencia'], d: ['Your driver education certificate', 'Tu certificado de educación vial'] },
        { icon: 'books', c: 'orange', h: ['VOE, diploma, or GED', 'VOE, diploma o GED'], d: ['The VOE comes from your school', 'La VOE te la da tu escuela'] },
        { icon: 'video-camera', c: 'teal', h: ['ITTD certificate', 'Certificado de ITTD'], d: ['Dated within 90 days of your driving test', 'Con fecha dentro de los 90 días antes del examen'] },
        { icon: 'memo', c: 'gold', h: ['Learner license', 'Permiso de aprendizaje'] },
        { icon: 'automobile', c: 'red', h: ['Proof for the test car', 'Comprobante del carro'], d: ['Registered and insured', 'Registrado y asegurado'] }
      ]);
    }
  });

  def('p4-coverages', {
    caption: ['Texas law requires only liability, at 30/60/25. The rest add more protection.',
              'La ley de Texas solo exige la responsabilidad civil, con límites de 30/60/25. Las demás dan más protección.'],
    html: function () {
      return h.steps([
        { icon: 'balance-scale', c: 'red', h: ['Liability (required)', 'Responsabilidad civil (obligatoria)'], d: ['Harm you cause to other people', 'El daño que causas a otras personas'] },
        { icon: 'busts-in-silhouette', c: 'green', h: ['PIP', 'PIP'], d: ['Medical bills and part of lost income, no matter who caused the crash', 'Gastos médicos y parte del ingreso perdido, sin importar quién causó el choque'] },
        { icon: 'ambulance', c: 'orange', h: ['MedPay', 'MedPay'], d: ['Medical and funeral costs only', 'Solo gastos médicos y funerarios'] },
        { icon: 'shield', c: 'blue', h: ['UM/UIM', 'UM/UIM'], d: ['When the at-fault driver can’t pay', 'Cuando el conductor culpable no puede pagar'] },
        { icon: 'automobile', c: 'teal', h: ['Collision', 'Choque'], d: ['Repairs your own car after a crash', 'Repara tu propio carro después de un choque'] },
        { icon: 'cyclone', c: 'indigo', h: ['Comprehensive', 'Cobertura amplia'], d: ['Theft, hail, flood, fire, hitting an animal', 'Robo, granizo, inundación, incendio, atropellar un animal'] },
        { icon: 'wrench', c: 'olive', h: ['Towing and labor', 'Remolque y mano de obra'], d: ['A tow, a jump-start, a tire change', 'Grúa, pasar corriente, cambiar una llanta'] },
        { icon: 'oncoming-automobile', c: 'sky', h: ['Rental reimbursement', 'Reembolso de renta'], d: ['A rental while yours is repaired', 'Un carro rentado mientras reparan el tuyo'] }
      ]);
    }
  });

  def('p4-deductible', {
    label: ['The same repair bill with a lower and a higher deductible. A higher deductible means you pay more of the repair and a lower premium.',
            'La misma reparación con un deducible más bajo y uno más alto. Con uno más alto pagas más de la reparación y la prima baja.'],
    caption: ['Both bars show the same repair bill. Before you choose the higher deductible, make sure you could pay it the day you need a repair.',
              'Las dos barras muestran la misma reparación. Antes de elegir el deducible más alto, asegúrate de poder pagarlo el día que lo necesites.'],
    w: 480, h: 232,
    draw: function () {
      function bar(y, you, title, prem) {
        return T(20, y - 14, title, 'f-t f-tb', 'start') + T(460, y - 14, prem, 'f-t', 'end') +
          R(20, y, 440, 46, 'f-lgreen', 8) + R(20, y, you, 46, 'f-react', 8) +
          T(20 + you / 2, y + 28, t('You pay', 'Tú pagas'), 'f-t f-tb') + T(20 + you + (440 - you) / 2, y + 28, t('The insurer pays the rest', 'La aseguradora paga el resto'), 'f-t f-tb');
      }
      return bar(50, 84, t('Lower deductible', 'Deducible más bajo'), t('Higher premium', 'Prima más alta')) +
        bar(156, 184, t('Higher deductible', 'Deducible más alto'), t('Lower premium', 'Prima más baja'));
    }
  });

  def('p4-discount-steps', {
    caption: ['Most families skip this. Ask, send the papers, and check that each discount appears.',
              'La mayoría de las familias lo omiten. Pregunta, manda los papeles y confirma que aparezca cada descuento.'],
    html: function () {
      return h.steps([
        { icon: 'mobile-phone', c: 'blue', h: ['Ask which discounts apply', 'Pregunta qué descuentos aplican'], d: ['By phone or in the insurer’s app', 'Por teléfono o en la aplicación de la aseguradora'] },
        { icon: 'page-facing-up', c: 'green', h: ['Send the documents', 'Manda los documentos'], d: ['Driver education certificate, report card, course certificate', 'Certificado de educación vial, boleta, certificado del curso'] },
        { icon: 'eyes', c: 'orange', h: ['Check the next bill', 'Revisa el siguiente recibo'], d: ['Every discount should appear', 'Debe aparecer cada descuento'] },
        { icon: 'counterclockwise-arrows-button', c: 'teal', h: ['Ask again at every renewal', 'Vuelve a preguntar en cada renovación'], d: ['The good-student discount often needs a new report card', 'El de buen estudiante muchas veces pide una boleta nueva'] }
      ]);
    }
  });

  def('p4-same-quotes', {
    label: ['Three insurance quotes with the same coverages and the same deductible, and three different prices.', 'Tres cotizaciones con las mismas coberturas y el mismo deducible, y tres precios distintos.'],
    caption: ['A comparison only works when coverages and deductibles match. Get at least three quotes; HelpInsure.com, run by the Texas Department of Insurance, is free.',
              'La comparación solo sirve si las coberturas y los deducibles son iguales. Pide por lo menos tres cotizaciones; HelpInsure.com, del Departamento de Seguros de Texas, es gratis.'],
    w: 480, h: 250,
    draw: function () {
      function sheet(x, name, price) {
        return R(x, 14, 136, 190, 'f-trailer', 8) + T(x + 68, 38, name, 'f-t f-tb') + Ln(x + 12, 50, x + 124, 50, 'f-axis') +
          T(x + 14, 72, t('Coverages', 'Coberturas'), 'f-ts', 'start') + R(x + 14, 80, 96, 12, 'f-lgreen', 4) +
          T(x + 14, 118, t('Deductible', 'Deducible'), 'f-ts', 'start') + R(x + 14, 126, 56, 12, 'f-lgreen', 4) +
          T(x + 14, 164, t('Price', 'Precio'), 'f-ts', 'start') + R(x + 14, 172, price, 14, 'f-react', 4);
      }
      return sheet(14, t('Company A', 'Compañía A'), 100) + sheet(172, t('Company B', 'Compañía B'), 62) + sheet(330, t('Company C', 'Compañía C'), 82) +
        T(161, 92, '=', 'f-t f-tb') + T(319, 92, '=', 'f-t f-tb') + T(161, 138, '=', 'f-t f-tb') + T(319, 138, '=', 'f-t f-tb') +
        T(240, 232, t('Match the green bars, then compare the price', 'Iguala las barras verdes y compara el precio'), 'f-t');
    }
  });

  def('p4-claim-steps', {
    caption: ['Don’t argue about fault at the scene. An adjuster inspects the damage and decides what the policy covers.',
              'No discutas sobre la culpa en el lugar. Un ajustador inspecciona los daños y decide qué cubre la póliza.'],
    html: function () {
      return h.steps([
        { icon: 'ambulance', c: 'red', h: ['Safety first', 'Primero la seguridad'], d: ['Call 911 if anyone is hurt; move to a safe place if the cars drive', 'Llama al 911 si hay heridos; muévanse si los carros se pueden manejar'] },
        { icon: 'identification-card', c: 'blue', h: ['Exchange information', 'Intercambia información'], d: ['Names, license numbers, insurance, plates', 'Nombres, números de licencia, seguro, placas'] },
        { icon: 'memo', c: 'orange', h: ['Build your record', 'Reúne tus pruebas'], d: ['Photos, witnesses, police report number', 'Fotos, testigos, número del reporte policial'] },
        { icon: 'mobile-phone', c: 'green', h: ['Tell your insurer promptly', 'Avisa pronto a tu aseguradora'], d: ['Most policies require prompt notice', 'La mayoría de las pólizas exigen aviso oportuno'] }
      ]);
    }
  });

  def('p4-lose-coverage', {
    caption: ['Common reasons an insurer refuses or drops a driver. After that, you may have to buy from a high-risk insurer at a much higher price.',
              'Razones comunes por las que una aseguradora rechaza o da de baja a un conductor. Después quizá tengas que comprar con una de alto riesgo, a un precio mucho más alto.'],
    html: function () {
      return h.grid([
        { icon: 'warning', c: 'orange', h: ['Several at-fault crashes', 'Varios choques por tu culpa'], d: ['Or claims in a short time', 'O varios reclamos en poco tiempo'] },
        { icon: 'prohibited', c: 'red', h: ['DWI conviction', 'Condena por DWI'] },
        { icon: 'identification-card', c: 'blue', h: ['Suspended or revoked license', 'Licencia suspendida o revocada'] },
        { icon: 'alarm-clock', c: 'gold', h: ['Unpaid premiums', 'Primas sin pagar'] },
        { icon: 'cross-mark', c: 'purple', h: ['False information', 'Información falsa'], d: ['Such as not listing a teen who drives', 'Como no declarar a un adolescente que maneja'] }
      ]);
    }
  });

  // ================= 12.5 =================
  def('p4-first-year', {
    caption: ['Practice these with your parent or another experienced adult during your first year. Add new challenges one at a time. Green car = you.',
              'Practica esto con tu padre, tu madre u otro adulto con experiencia durante tu primer año. Agrega retos nuevos uno por uno. Carro verde = tú.'],
    html: function () {
      var vb = [140, 100];
      return h.cards([
        { vb: vb, h: ['Heavy rain', 'Lluvia fuerte'],
          g: function () { var o = R(0, 84, 140, 16, 'f-road') + side(70, 86, 'f-you', 0.9); [[12, 12], [36, 22], [58, 8], [84, 14], [106, 8], [128, 24], [14, 48], [134, 54]].forEach(function (p) { o += Ln(p[0], p[1], p[0] - 5, p[1] + 14, 'f-ray'); }); return o; } },
        { vb: vb, h: ['Freeway merging at rush hour', 'Incorporarte en hora pico'],
          g: function () { return R(0, 6, 140, 50, 'f-road') + Poly('0,100 0,74 80,54 140,54 140,64 92,68 0,100', 'f-road') + Ln(0, 31, 140, 31, 'f-wl f-dash') + Ln(0, 8, 140, 8, 'f-yl') + h.car(24, 19, 90, 'f-car', 0.55) + h.car(70, 19, 90, 'f-car', 0.55) + h.car(114, 19, 90, 'f-car', 0.55) + h.car(116, 43, 90, 'f-car', 0.55) + h.car(40, 43, 90, 'f-car', 0.55) + h.car(26, 80, 74, 'f-you', 0.55) + P('M44 75 Q66 68 76 56', 'f-path') + h.head(84, 45, -52); } },
        { vb: vb, h: ['Rural road at night', 'Camino rural de noche'],
          g: function () { return R(0, 0, 140, 100, 'f-housing', 10) + C(118, 20, 9, 'f-yellow') + C(122, 17, 8, 'f-housing') + Poly('90,62 138,50 138,86 90,70', 'f-beam') + side(48, 88, 'f-you', 0.8) + Ln(0, 89, 140, 89, 'f-post'); } },
        { vb: vb, h: ['Parking garage', 'Estacionamiento de varios pisos'],
          g: function () { return R(8, 8, 124, 84, 'f-trailer', 4) + R(8, 44, 124, 6, 'f-shoulder') + R(8, 86, 124, 8, 'f-shoulder') + side(44, 44, 'f-car', 0.5) + side(100, 44, 'f-car', 0.5) + side(44, 86, 'f-you', 0.5) + R(98, 57, 24, 24, 'f-blue', 4) + T(110, 75, 'P', 'f-sign-inv2'); } }
      ], 'two');
    }
  });

  def('p4-ittd-window', {
    label: ['Timeline: the ITTD certificate is good for 90 days. Pass the driving test inside that window or take ITTD again.',
            'Línea de tiempo: el certificado de ITTD sirve por 90 días. Aprueba el examen de manejo dentro de ese plazo o toma ITTD otra vez.'],
    caption: ['Impact Texas Teen Drivers is free, online, and takes two hours. Print the certificate when you finish.',
              'Impact Texas Teen Drivers es gratis, en línea y dura dos horas. Imprime el certificado al terminar.'],
    w: 480, h: 220,
    draw: function () {
      return R(50, 96, 310, 40, 'f-lgreen', 8) + R(364, 96, 110, 40, 'f-zone', 8) +
        R(30, 76, 36, 48, 'f-trailer', 4) + Ln(37, 88, 59, 88, 'f-axis') + Ln(37, 98, 59, 98, 'f-axis') + C(48, 112, 6, 'f-yellow') +
        Ln(362, 78, 362, 150, 'f-rail') + side(220, 95, 'f-you', 0.75) +
        T(214, 121, t('Pass your driving test here', 'Aprueba tu examen aquí'), 'f-t f-tb') +
        T(20, 34, t(['You finish ITTD:', 'day 0'], ['Terminas ITTD:', 'día 0']), 'f-t', 'start') + T(362, 66, t('Day 90', 'Día 90'), 'f-t f-tb') +
        T(418, 170, t(['Too late:', 'take ITTD', 'again'], ['Se venció:', 'toma ITTD', 'otra vez']), 'f-t') +
        T(50, 170, t('90-day window', 'Plazo de 90 días'), 'f-t f-tb', 'start');
    }
  });

  def('p4-ticket-course', {
    caption: ['When a driving safety course can clear a ticket. You must ask the court by the appearance date on the citation.',
              'Cuándo un curso de seguridad al manejar puede quitar una multa. Debes pedirlo al tribunal antes de la fecha de comparecencia de la citación.'],
    html: function () {
      return h.grid([
        { icon: 'check-mark-button', c: 'green', h: ['Once in 12 months', 'Una vez en 12 meses'], d: ['For an eligible ticket, with a valid Texas license and proof of insurance', 'Para una multa elegible, con licencia de Texas válida y comprobante de seguro'] },
        { icon: 'stopwatch', c: 'red', h: ['Not for 25 mph or more over', 'No para 25 mph o más de exceso'] },
        { icon: 'warning', c: 'orange', h: ['Not for work zones with workers', 'No en zonas de trabajo con trabajadores'] },
        { icon: 'raised-hand', c: 'gold', h: ['Not for passing a stopped school bus', 'No por rebasar un autobús escolar detenido'] },
        { icon: 'identification-card', c: 'blue', h: ['Not for CDL holders', 'No para quienes tienen CDL'] }
      ]);
    }
  });

  def('p4-moto-range', {
    label: ['Motorcycle practice on a closed course: a rider weaves around cones.', 'Práctica de motocicleta en una pista cerrada: un motociclista esquiva conos.'],
    caption: ['The basic course mixes classroom lessons with practice on a closed course: balance, braking, swerving, and being seen. Riders under 21 must wear a helmet.',
              'El curso básico combina clases en salón con práctica en una pista cerrada: equilibrio, frenado, esquivar y hacerte visible. Los menores de 21 años deben usar casco.'],
    w: 480, h: 224,
    draw: function () {
      var o = R(16, 20, 448, 160, 'f-road', 10) + R(24, 28, 432, 144, 'f-sign-inline', 8);
      [160, 230, 300, 370].forEach(function (x) { o += cone(x, 102); });
      return o + P('M100 100 C120 100 124 60 160 60 C196 60 194 140 230 140 C266 140 264 60 300 60 C336 60 334 140 370 140 C402 140 400 100 420 100', 'f-path f-dash') + h.head(438, 100, 0) +
        g(66, 100, 90, 1.5, 1.5, R(-4, -19, 8, 38, 'f-tire', 4) + R(-12, -9, 24, 4, 'f-ink', 2) + R(-9, -4, 18, 14, 'f-you', 6) + C(0, 1, 6.5, 'f-orange f-edge')) +
        T(240, 208, t('Class M: finish a state-approved course first', 'Clase M: primero un curso aprobado por el estado'), 'f-t f-tb');
    }
  });

  def('p4-cdl-path', {
    caption: ['At 18 you can drive commercially within Texas. You must be 21 to cross state lines or haul hazardous materials.',
              'A los 18 puedes manejar comercialmente dentro de Texas. Debes tener 21 para cruzar líneas estatales o transportar materiales peligrosos.'],
    html: function () {
      return h.steps([
        { icon: 'memo', c: 'blue', h: ['Get a commercial learner permit', 'Obtén un permiso de aprendizaje comercial'] },
        { icon: 'graduation-cap', c: 'green', h: ['Complete entry-level driver training', 'Completa la capacitación para principiantes'], d: ['With a provider on the federal registry', 'Con un proveedor del registro federal'] },
        { icon: 'hourglass-not-done', c: 'orange', h: ['Hold the permit at least 14 days', 'Ten el permiso al menos 14 días'] },
        { icon: 'chequered-flag', c: 'teal', h: ['Take the skills test', 'Haz el examen de habilidades'], d: ['Passenger, school bus, tank, or hazardous materials endorsements need more tests', 'Los endosos de pasajeros, autobús escolar, tanque o materiales peligrosos piden más exámenes'] }
      ]);
    }
  });

  def('p4-course-calendar', {
    caption: ['Put these on a calendar so nothing expires. Take a motorcycle or CDL course only if you want that license.',
              'Pon esto en un calendario para que nada se venza. Toma un curso de motocicleta o CDL solo si quieres esa licencia.'],
    html: function () {
      return h.steps([
        { icon: 'graduation-cap', c: 'green', h: ['Pass the final exam', 'Aprueba el examen final'], d: ['You get the second part of your DEE-964', 'Recibes la segunda parte de tu DEE-964'] },
        { icon: 'video-camera', c: 'blue', h: ['Take ITTD', 'Toma ITTD'], d: ['About two to three weeks before your planned road test', 'Unas dos o tres semanas antes de tu examen de manejo'] },
        { icon: 'identification-card', c: 'orange', h: ['Get the provisional license', 'Obtén la licencia provisional'], d: ['At least 16, learner license held for six months, hours completed', 'Mínimo 16 años, seis meses con tu permiso y tus horas completas'] },
        { icon: 'open-book', c: 'teal', h: ['Consider a driving safety course', 'Considera un curso de seguridad al manejar'], d: ['In your first year or two', 'En tu primer o segundo año'] }
      ]);
    }
  });

  // ================= 12.6 =================
  def('p4-system-parts', {
    caption: ['Every part of the highway transportation system needs workers, in every Texas city and county.',
              'Cada parte del sistema de transporte vial necesita trabajadores, en cada ciudad y condado de Texas.'],
    html: function () {
      var vb = [140, 100];
      return h.cards([
        { vb: vb, h: ['People', 'Personas'], d: ['Someone teaches new drivers; someone answers 911 calls', 'Alguien enseña a los nuevos conductores; alguien contesta el 911'], g: function () { return ppl(34, 64, 1.9, 'f-you') + ppl(70, 58, 2.2, 'f-ped') + ppl(106, 64, 1.9, 'f-blue'); } },
        { vb: vb, h: ['Vehicles', 'Vehículos'], d: ['Someone drives the truck that stocks the store', 'Alguien maneja el camión que surte la tienda'], g: function () { return Ln(0, 91, 140, 91, 'f-axis') + R(6, 28, 84, 50, 'f-trailer', 4) + P('M94 80 V44 H114 L130 60 V80 Z', 'f-you') + P('M100 48 H112 L122 60 H100 Z', 'f-glass') + C(26, 80, 10, 'f-tire') + C(50, 80, 10, 'f-tire') + C(112, 80, 10, 'f-tire'); } },
        { vb: vb, h: ['Roadways', 'Caminos'], d: ['Someone designs the interchange and fixes the pothole', 'Alguien diseña el intercambio vial y tapa el bache'], g: function () { return Poly('6,96 134,96 86,12 54,12', 'f-road') + Ln(70, 18, 70, 30, 'f-yl') + Ln(70, 42, 70, 58, 'f-yl') + Ln(70, 72, 70, 94, 'f-yl') + cone(104, 84) + cone(92, 60); } }
      ], 'three');
    }
  });

  def('p4-safety-jobs', {
    caption: ['Troopers, city police, deputies, and constables are licensed peace officers trained under the Texas Commission on Law Enforcement.',
              'Los agentes del DPS, policías municipales, alguaciles adjuntos y condestables son agentes del orden con licencia que se capacitan bajo la TCOLE.'],
    html: function () {
      return h.grid([
        { icon: 'shield', c: 'blue', h: ['DPS trooper', 'Agente del DPS'], d: ['Patrols highways and investigates crashes', 'Patrulla carreteras e investiga choques'] },
        { icon: 'mobile-phone', c: 'teal', h: ['911 dispatcher', 'Operador del 911'], d: ['Answers the call and sends help', 'Contesta la llamada y envía ayuda'] },
        { icon: 'ambulance', c: 'red', h: ['Firefighter, EMT, paramedic', 'Bombero, técnico o paramédico'], d: ['Frees people from wrecks and treats them', 'Saca a las personas de los carros y las atiende'] },
        { icon: 'puzzle-piece', c: 'orange', h: ['Crash specialist', 'Especialista en choques'], d: ['Uses physics and evidence to rebuild how a crash happened', 'Usa la física y la evidencia para averiguar cómo ocurrió un choque'] },
        { icon: 'droplet', c: 'sky', h: ['Game warden', 'Guarda de caza'], d: ['Enforces boating law on the water', 'Hace cumplir las leyes de navegación'] }
      ]);
    }
  });

  def('p4-explore-careers', {
    caption: ['You can start exploring before you graduate.',
              'Puedes empezar a explorar antes de graduarte.'],
    html: function () {
      return h.grid([
        { icon: 'wrench', c: 'orange', h: ['High school CTE courses', 'Cursos de CTE en la preparatoria'], d: ['Automotive, collision repair, or logistics', 'Tecnología automotriz, hojalatería y pintura, o logística'] },
        { icon: 'sports-medal', c: 'gold', h: ['Entry-level certification', 'Certificación de nivel inicial'], d: ['Some students earn ASE before graduation', 'Algunos estudiantes obtienen ASE antes de graduarse'] },
        { icon: 'graduation-cap', c: 'green', h: ['College programs', 'Programas de colegio'], d: ['Diesel, welding, surveying, CDL; many offer dual credit', 'Diésel, soldadura, topografía, CDL; muchos dan doble crédito'] },
        { icon: 'eyes', c: 'blue', h: ['Job shadowing for a day', 'Acompañar a alguien un día'], d: ['See the real hours, tools, and pressure', 'Ves los horarios, las herramientas y la presión reales'] }
      ]);
    }
  });

  def('p4-instructor-car', {
    label: ['Training car from above: the student sits behind the wheel and the instructor sits on the passenger side with an extra brake.',
            'Carro de enseñanza desde arriba: el estudiante va al volante y el instructor va del lado del pasajero con un freno extra.'],
    caption: ['Instructors for a licensed driver education school usually coach in a car with a brake on the passenger side. They also teach classroom lessons and keep records.',
              'Los instructores de una escuela de manejo con licencia normalmente enseñan en un carro con freno del lado del pasajero. También dan clases en el salón y llevan registros.'],
    w: 480, h: 300,
    draw: function () {
      function seat(x, cls) { return R(x - 34, 150, 68, 70, 'f-seat', 14) + R(x - 26, 160, 52, 40, cls, 16) + C(x, 176, 17, 'f-skin'); }
      return R(0, 0, 480, 300, 'f-road') + R(144, 40, 12, 44, 'f-tire', 4) + R(324, 40, 12, 44, 'f-tire', 4) + R(144, 216, 12, 44, 'f-tire', 4) + R(324, 216, 12, 44, 'f-tire', 4) +
        R(150, 8, 180, 284, 'f-you', 40) + R(162, 76, 156, 166, 'f-ground', 16) + P('M166 88 Q240 62 314 88 L306 104 Q240 86 174 104 Z', 'f-glass') +
        seat(202, 'f-person') + seat(278, 'f-blue') +
        C(202, 130, 20, 'f-ink') + C(202, 130, 14, 'f-ground') + R(186, 127, 32, 6, 'f-ink') +
        R(264, 114, 28, 18, 'f-red', 5) + Ln(184, 166, 186, 142, 'f-limb') + Ln(220, 166, 218, 142, 'f-limb') +
        Ln(142, 178, 172, 178, 'f-mark') + T(134, 183, t('Student', 'Estudiante'), 'f-t f-tb f-on-road', 'end') +
        Ln(308, 178, 340, 178, 'f-mark') + T(348, 183, 'Instructor', 'f-t f-tb f-on-road', 'start') +
        Ln(292, 123, 340, 123, 'f-mark') + T(348, 128, t('Extra brake', 'Freno extra'), 'f-t f-tb f-on-road', 'start');
    }
  });

  def('p4-three-values', {
    caption: ['Three values for every trip, whatever job you end up with. Green car = you.',
              'Tres valores para cada viaje, sea cual sea el trabajo que tengas. Carro verde = tú.'],
    html: function () {
      var vb = [150, 110];
      function road() { return R(0, 5, 150, 100, 'f-road') + Ln(0, 8, 150, 8, 'f-wl') + Ln(0, 102, 150, 102, 'f-wl'); }
      return h.cards([
        { vb: vb, h: ['Safety', 'Seguridad'], d: ['Protect yourself and vulnerable road users', 'Protégete y protege a los usuarios vulnerables'],
          g: function () { return road() + Ln(0, 32, 150, 32, 'f-yl f-dash') + h.car(60, 48, 90, 'f-you', 0.75) + g(104, 88, 90, 1, 1, R(-2, -16, 4, 32, 'f-tire', 2) + R(-7, -8, 14, 3, 'f-white') + C(0, 1, 5, 'f-ped')) + Ln(60, 68, 60, 86, 'f-mark') + h.head(60, 60, -90, 'f-markfill', 9) + h.head(60, 94, 90, 'f-markfill', 9); } },
        { vb: vb, h: ['Economy', 'Economía'], d: ['Save fuel, keep a clean record, avoid crashes', 'Ahorra gasolina, mantén limpio tu historial, evita choques'],
          g: function () { return C(75, 58, 48, 'f-trailer') + P('M41 62 A34 34 0 0 1 109 62', 'f-axis') + Ln(41, 62, 49, 62, 'f-brk') + Ln(75, 28, 75, 36, 'f-brk') + Ln(101, 62, 109, 62, 'f-brk') + Ln(75, 64, 97, 46, 'f-rail') + C(75, 64, 6, 'f-ink') + T(46, 82, 'E', 'f-sign-t') + T(104, 82, 'F', 'f-sign-t'); } },
        { vb: vb, h: ['Civility', 'Cortesía'], d: ['Let someone merge; treat workers and officers with respect', 'Deja que alguien se incorpore; trata con respeto a trabajadores y oficiales'],
          g: function () { return road() + Ln(0, 55, 150, 55, 'f-wl f-dash') + h.car(28, 31, 90, 'f-you', 0.75) + h.car(64, 80, 90, 'f-car', 0.75) + P('M84 78 C102 74 96 34 120 32', 'f-path f-path-ink') + h.head(136, 31, -4, 'f-head-car'); } }
      ], 'three');
    }
  });

  def('p4-copilot', {
    caption: ['Good passengers make the driver’s job easier and speak up when something is wrong.',
              'Los buenos pasajeros le facilitan el trabajo al conductor y hablan cuando algo anda mal.'],
    html: function () {
      return h.grid([
        { icon: 'shield', c: 'green', h: ['Buckle up every time', 'Abróchate siempre'], d: ['Texas requires it for every occupant', 'Texas lo exige a todos los ocupantes'] },
        { icon: 'world-map', c: 'blue', h: ['Be the co-pilot', 'Sé el copiloto'], d: ['Handle navigation and the phone', 'Encárgate de la navegación y del teléfono'] },
        { icon: 'megaphone', c: 'orange', h: ['Speak up calmly', 'Habla con calma'], d: ['If the driver is speeding, texting, or drowsy', 'Si el conductor va rápido, manda mensajes o tiene sueño'] },
        { icon: 'prohibited', c: 'red', h: ['Never ride with an impaired driver', 'Nunca te subas con un conductor intoxicado'], d: ['Call a parent or another safe ride', 'Llama a tu padre, a tu madre o a otro transporte seguro'] }
      ]);
    }
  });

  // ---------- Placement, headings and practice pairs ----------
  GLVisuals.add({
    '10.1': {
      s: [
        { at: 0, t: ['Brake failure: the steps, in order', 'Falla de frenos: los pasos, en orden'] },
        { at: 3, t: ['Skids and hard braking', 'Derrapes y frenadas fuertes'] },
        { at: 6, t: ['Off the pavement, blowouts, and engine trouble', 'Fuera del pavimento, llantas reventadas y fallas del motor'] },
        { at: 10, t: ['Lost view and fire', 'Cuando pierdes la vista o hay fuego'] },
        { at: 12, t: ['Getting off the road safely', 'Cómo salir del camino con seguridad'] }
      ],
      f: [{ after: 2, kind: 'p4-brake-failure' }, { after: 4, kind: 'p4-skids' }, { after: 5, kind: 'p4-abs' }, { after: 6, kind: 'p4-pavement-edge' },
          { after: 9, kind: 'p4-first-moves' }, { after: 10, kind: 'p4-lost-view' }, { after: 12, kind: 'p4-disabled-car' }],
      m: [
        [['Brake pedal sinks to the floor', 'El pedal del freno se va al fondo'], ['Pump it, downshift, then use the parking brake gradually', 'Bombéalo, baja de marcha y luego usa el freno de mano poco a poco']],
        [['Back of the car slides sideways', 'La parte de atrás se va de lado'], ['Ease off the pedals and steer where you want to go', 'Suelta los pedales y gira hacia donde quieres ir']],
        [['Car plows straight with the wheels turned', 'El carro sigue derecho con llantas giradas'], ['Off the gas, no more steering, wait for the front tires to grip', 'Suelta el acelerador, no gires más y espera a que agarren las delanteras']],
        [['Right wheels drop onto the shoulder', 'Las llantas derechas caen al acotamiento'], ['Straddle the edge while you slow, then climb back on', 'Sigue montado en la orilla mientras bajas la velocidad y luego regresa']],
        [['Gas pedal stuck down', 'Acelerador atorado'], ['Shift to neutral, then brake firmly', 'Pon neutral y luego frena firme']],
        [['Smoke or flames from your car', 'Humo o llamas en tu carro'], ['Engine off, everyone out, hood closed, call 911', 'Apaga el motor, saca a todos, no abras el cofre, llama al 911']]
      ]
    },
    '10.2': {
      s: [
        { at: 0, t: ['Stop, help, and exchange information', 'Párate, ayuda e intercambia información'] },
        { at: 4, t: ['Leaving the scene and reporting the crash', 'Irse de la escena y reportar el choque'] },
        { at: 7, t: ['Stick to facts and document everything', 'Apégate a los hechos y documenta todo'] },
        { at: 11, t: ['Making a crash less severe', 'Cómo hacer menos grave un choque'] },
        { at: 15, t: ['Filing the insurance claim', 'Cómo presentar el reclamo al seguro'] }
      ],
      f: [{ after: 3, kind: 'crash-duties' }, { after: 4, kind: 'p4-leaving-scene' }, { after: 6, kind: 'p4-clear-lanes' }, { after: 8, kind: 'p4-photo-list' },
          { after: 12, kind: 'p4-three-threats' }, { after: 13, kind: 'p4-airbag-distance' }, { after: 16, kind: 'p4-claim-types' }, { after: 17, kind: 'p4-claim-deadlines' }],
      m: [
        [['You hit an empty parked car', 'Golpeas un carro estacionado vacío'], ['Leave a note with your name and contact information', 'Deja una nota con tu nombre e información de contacto']],
        [['Small freeway crash, no one hurt', 'Golpe leve en autopista, sin heridos'], ['Move the cars out of the lanes, then trade information', 'Saquen los carros de los carriles y luego intercambien datos']],
        [['“Sorry, I didn’t see you”', '“Perdón, no te vi”'], ['Admits fault; give only facts at the scene', 'Admite culpa; en la escena di solo los hechos']],
        [['Oncoming car drifts into your lane', 'Un carro viene de frente en tu carril'], ['Slow down, sound the horn, steer right', 'Baja la velocidad, toca el claxon, gira a la derecha']],
        [['CR-3', 'CR-3'], ['Crash report that the officer files with TxDOT', 'Reporte de choque que el oficial presenta ante TxDOT']],
        [['Third-party claim', 'Reclamo de tercera parte'], ['Filed against the at-fault driver’s insurance, with no deductible', 'Se presenta contra el seguro del conductor culpable, sin deducible']]
      ]
    },
    '10.3': {
      s: [
        { at: 0, t: ['The law protects you when you help', 'La ley te protege cuando ayudas'] },
        { at: 1, t: ['Check the scene, then the person', 'Revisa la escena y luego a la persona'] },
        { at: 2, t: ['Bleeding, CPR, and the 911 call', 'Sangrado, RCP y la llamada al 911'] },
        { at: 5, t: ['Shock, burns, power lines, and fire', 'Shock, quemaduras, cables caídos y fuego'] }
      ],
      f: [{ after: 1, kind: 'p4-drabc' }, { after: 2, kind: 'p4-bleeding' }, { after: 3, kind: 'p4-cpr' }, { after: 5, kind: 'p4-shock-care' }, { after: 6, kind: 'p4-power-line' }],
      m: [
        [['Good Samaritan law', 'Ley del Buen Samaritano'], ['Shields you from civil liability when you help in good faith', 'Te protege de responsabilidad civil cuando ayudas de buena fe']],
        [['Severe bleeding from a wound', 'Sangrado severo de una herida'], ['Press firmly for 10 minutes or more without lifting', 'Presiona 10 minutos o más sin levantar']],
        [['Unresponsive and only gasping', 'No responde y solo boquea'], ['Start hands-only CPR', 'Empieza la RCP solo con las manos']],
        [['Pale, clammy skin and a weak pulse', 'Piel pálida, sudorosa y pulso débil'], ['Likely shock: keep the person still and warm', 'Posible shock: mantén a la persona quieta y abrigada']],
        [['Motorcyclist down and breathing', 'Motociclista en el suelo, respirando'], ['Leave the helmet on', 'Déjale puesto el casco']],
        [['Power line touching your car, no fire', 'Cable de luz sobre tu carro, sin fuego'], ['Stay inside and call 911', 'Quédate adentro y llama al 911']]
      ]
    },

    '11.1': {
      s: [
        { at: 0, t: ['What drivers may notice, and what to do', 'Lo que un conductor puede notar y qué hacer'] },
        { at: 3, t: ['Two forms of trafficking, and who is targeted', 'Dos formas de trata y a quién buscan'] },
        { at: 5, t: ['Reading the signs and making a report', 'Reconocer las señales y reportar'] }
      ],
      f: [{ after: 2, kind: 'p4-report-car' }, { after: 3, kind: 'p4-control' }, { after: 4, kind: 'p4-phone-chat' }, { after: 6, kind: 'report-trafficking' }],
      m: [
        [['Human trafficking', 'Trata de personas'], ['Using force, fraud, or coercion for labor or commercial sex', 'Usar fuerza, fraude o coacción para obtener trabajo o sexo comercial']],
        [['Debt that can never be paid off', 'Deuda que nunca se termina de pagar'], ['A tactic traffickers use to control someone', 'Táctica de los tratantes para controlar a alguien']],
        [['You suspect trafficking, no immediate danger', 'Sospechas trata, sin peligro inmediato'], ['Call 1-888-373-7888 or text 233733', 'Llama al 1-888-373-7888 o manda un texto al 233733']],
        [['You want to rescue the victim yourself', 'Quieres rescatar tú mismo a la víctima'], ['Don’t step in; leave it to trained investigators', 'No intervengas; déjalo a investigadores capacitados']],
        [['Only one warning sign', 'Una sola señal de alerta'], ['Proves nothing alone; look for a pattern', 'Por sí sola no prueba nada; busca un patrón']],
        [['Online friend offers a dream job', 'Amigo en línea te ofrece trabajo soñado'], ['Tell a parent or trusted adult; it may be recruiting', 'Díselo a un adulto de confianza; puede ser reclutamiento']]
      ]
    },
    '11.2': {
      s: [
        { at: 0, t: ['What counts as racing', 'Qué cuenta como una carrera'] },
        { at: 1, t: ['The price: jail, license, car, and insurance', 'El precio: cárcel, licencia, carro y seguro'] },
        { at: 4, t: ['Why racing kills, and how to refuse', 'Por qué mata y cómo decir que no'] }
      ],
      f: [{ after: 0, kind: 'p4-race-counts' }, { after: 1, kind: 'racing-ladder' }, { after: 2, kind: 'p4-race-costs' }, { after: 4, kind: 'p4-takeover' }, { after: 5, kind: 'p4-refuse-race' }],
      m: [
        [['Solo top-speed run on a frontage road', 'Corrida en solitario en vía de servicio'], ['Still racing, even with no other car', 'También es carrera, aunque no haya otro carro']],
        [['Your license after a racing conviction', 'Tu licencia tras condena por carreras'], ['Suspended automatically for one year', 'Se suspende automáticamente por un año']],
        [['Street takeover', 'Toma de calle'], ['A crowd blocks an intersection for donuts and drifts', 'Una multitud bloquea una intersección para hacer trompos']],
        [['Someone dies in a race', 'Alguien muere en una carrera'], ['Second-degree felony, 2 to 20 years in prison', 'Delito grave de segundo grado, de 2 a 20 años de prisión']],
        [['Parent’s car used in a race', 'Carro de tus papás usado en carrera'], ['Towed, and the owner pays tow and storage fees', 'Se lo lleva la grúa y el dueño paga los cargos']],
        [['A driver revs next to you', 'Un conductor acelera a tu lado'], ['Ease off and let the other car go', 'Suelta el acelerador y deja que se vaya']]
      ]
    },
    '11.3': {
      s: [
        { at: 0, t: ['Why work zones are so dangerous', 'Por qué son peligrosas las zonas de trabajo'] },
        { at: 2, t: ['Move over or slow down', 'Cámbiate de carril o baja la velocidad'] },
        { at: 4, t: ['Penalties, and the people they protect', 'Las sanciones y a quiénes protegen'] }
      ],
      f: [{ after: 1, kind: 'p4-work-hazards' }, { after: 2, kind: 'move-over' }, { after: 3, kind: 'p4-move-over-who' }, { after: 4, kind: 'p4-move-over-fines' }],
      m: [
        [['Workers present in a marked work zone', 'Trabajadores presentes en zona señalizada'], ['Traffic fines are doubled', 'Las multas de tránsito se duplican']],
        [['60 mph limit, can’t change lanes', 'Límite de 60 mph, no puedes cambiarte'], ['Slow to 40 mph for the stopped tow truck', 'Baja a 40 mph por la grúa detenida']],
        [['Posted limit is under 25 mph', 'El límite es menor de 25 mph'], ['Slow to 5 mph for the flashing vehicle', 'Baja a 5 mph por el vehículo con luces']],
        [['First Move Over offense, no injury', 'Primera infracción de Move Over, sin lesiones'], ['Fine of $500 to $1,250', 'Multa de $500 a $1,250']],
        [['Stopped garbage truck with flashing lights', 'Camión de basura detenido con luces intermitentes'], ['Covered by Move Over, just like police', 'Lo cubre la ley Move Over, igual que a la policía']],
        [['Glancing at your phone among the cones', 'Mirar el teléfono entre los conos'], ['Quickly leads to a rear-end crash', 'Lleva rápido a un choque por alcance']]
      ]
    },
    '11.4': {
      s: [
        { at: 0, t: ['What to do when you see the lights', 'Qué hacer cuando ves las luces'] },
        { at: 2, t: ['What the officer does, and the required video', 'Lo que hace el oficial y el video obligatorio'] },
        { at: 4, t: ['Identification, questions, and searches', 'Identificación, preguntas y revisiones'] },
        { at: 6, t: ['Filing a complaint or a compliment', 'Presentar una queja o un reconocimiento'] }
      ],
      f: [{ after: 1, kind: 'p4-stop-cabin' }, { after: 2, kind: 'p4-both-sides' }, { after: 5, kind: 'p4-rights-say' }, { after: 6, kind: 'p4-citation' }],
      m: [
        [['Signing a citation', 'Firmar una citación'], ['A promise to appear or pay, not admitting guilt', 'Promesa de presentarte o pagar, no admitir culpa']],
        [['Officer asks to search, you don’t want it', 'El oficial pide revisar y no quieres'], ['Say “I don’t consent,” but don’t resist', 'Di: “No doy mi consentimiento”, pero no te resistas']],
        [['Giving an officer a false name', 'Darle un nombre falso a un oficial'], ['A crime under Penal Code §38.02', 'Es delito según el Código Penal §38.02']],
        [['You think the ticket was wrong', 'Crees que la multa estuvo mal'], ['Contest it in the court listed on it', 'Impúgnala en el tribunal que aparece en ella']],
        [['You want to thank an officer', 'Quieres reconocer a un oficial'], ['Send a compliment to the officer’s agency', 'Envía un reconocimiento a su agencia']],
        [['Wallet in your pocket during a stop', 'Tu cartera en el bolsillo durante la parada'], ['Leave it there until the officer asks', 'Déjala ahí hasta que el oficial te la pida']]
      ]
    },
    '11.6': {
      s: [
        { at: 0, t: ['Why a driving course covers the water', 'Por qué este curso habla del agua'] },
        { at: 2, t: ['Life jackets, boater education, and watercraft rules', 'Chalecos, educación para navegantes y motos acuáticas'] },
        { at: 5, t: ['Alcohol and safe operation', 'Alcohol y navegación segura'] },
        { at: 7, t: ['Swimming, rip currents, and flooded roads', 'Nadar, corrientes de resaca y caminos inundados'] }
      ],
      f: [{ after: 2, kind: 'p4-life-jackets' }, { after: 3, kind: 'p4-boater-ed' }, { after: 4, kind: 'p4-headway' }, { after: 6, kind: 'p4-boats-meet' }, { after: 7, kind: 'rip-current' }, { after: 8, kind: 'p4-flood-depth' }],
      m: [
        [['Child under 13 on a small moving boat', 'Menor de 13 en lancha pequeña en marcha'], ['Must be wearing an approved life jacket', 'Debe traer puesto un chaleco aprobado']],
        [['Headway speed', 'Velocidad mínima de gobierno'], ['Just fast enough to steer, with no wake', 'Apenas lo suficiente para dirigir, sin hacer oleaje']],
        [['Caught in a rip current', 'Atrapado en una corriente de resaca'], ['Swim parallel to the beach until you are out', 'Nada paralelo a la playa hasta salir de ella']],
        [['Water watcher', 'Vigilante del agua'], ['Adult whose only job is watching the children', 'Adulto cuyo único trabajo es cuidar a los niños']],
        [['Water over the road ahead', 'Agua sobre el camino adelante'], ['Turn around; find another route or wait', 'Date la vuelta; busca otra ruta o espera']],
        [['BWI', 'BWI'], ['Operating a boat while intoxicated', 'Manejar una embarcación en estado de ebriedad']]
      ]
    },
    '11.7': {
      s: [
        { at: 0, t: ['What litter is and what it costs', 'Qué es basura y cuánto cuesta tirarla'] },
        { at: 2, t: ['Loose loads, and a famous campaign', 'Cargas sueltas y una campaña famosa'] },
        { at: 4, t: ['The harm, and habits that prevent it', 'El daño y los hábitos que lo evitan'] },
        { at: 6, t: ['Cleaner air, less fuel', 'Aire más limpio, menos gasolina'] }
      ],
      f: [{ after: 0, kind: 'p4-litter-zone' }, { after: 1, kind: 'litter-ladder' }, { after: 2, kind: 'p4-cover-load' }, { after: 4, kind: 'p4-litter-water' }, { after: 7, kind: 'p4-save-fuel' }],
      m: [
        [['Dumping a bag of fast-food trash', 'Tirar una bolsa de comida rápida'], ['Class C misdemeanor, fine up to $500', 'Delito menor Clase C, multa de hasta $500']],
        [['Yard waste in a pickup bed', 'Ramas en la caja de una pickup'], ['Tie it down and cover it', 'Amárralas y tápalas']],
        [['Don’t Mess with Texas', 'Campaña Don’t Mess with Texas'], ['TxDOT’s litter-prevention campaign, started in 1986', 'Del TxDOT, contra la basura, desde 1986']],
        [['Adopt-a-Highway', 'Programa Adopt-a-Highway'], ['Groups help clean a stretch of road', 'Grupos que ayudan a limpiar un tramo de carretera']],
        [['Apple core out the window', 'Corazón de manzana por la ventana'], ['Draws animals to the roadside, where they get hit', 'Atrae animales a la orilla, donde los atropellan']],
        [['Ground-level ozone', 'Ozono a nivel del suelo'], ['Smog that exhaust helps form; it harms lungs', 'Esmog que el escape ayuda a formar; daña los pulmones']]
      ]
    },

    '12.1': {
      s: [
        { at: 0, t: ['The question you will be asked', 'La pregunta que te van a hacer'] },
        { at: 2, t: ['Myths and facts', 'Mitos y hechos'] },
        { at: 4, t: ['Registering as a teen', 'Registrarte siendo adolescente'] }
      ],
      f: [{ after: 0, kind: 'p4-donor-heart' }, { after: 1, kind: 'p4-one-donor' }, { after: 2, kind: 'p4-donor-myths' }, { after: 4, kind: 'p4-donor-age' }],
      m: [
        [['Small heart on a license', 'Pequeño corazón en la licencia'], ['The holder is a registered donor', 'La persona es donante registrada']],
        [['Up to 8', 'Hasta 8'], ['Lives one organ donor can save', 'Vidas que puede salvar un donante de órganos']],
        [['Registered donor, age 16', 'Donante registrado de 16 años'], ['A parent or guardian must still affirm the donation', 'Un padre o tutor todavía debe afirmar la donación']],
        [['Registered donor, age 18', 'Donante registrado de 18 años'], ['No one else can overturn the decision', 'Nadie más puede anular la decisión']],
        [['Skipping the donor question', 'Saltarte la pregunta del donante'], ['You still get your license', 'De todos modos recibes tu licencia']],
        [['DonateLifeTexas.org', 'DonateLifeTexas.org'], ['Register or change your choice any time', 'Regístrate o cambia tu decisión cuando quieras']]
      ]
    },
    '12.2': {
      s: [
        { at: 0, t: ['Why the program exists', 'Por qué existe el programa'] },
        { at: 1, t: ['Two ways to take part, and who qualifies', 'Dos formas de participar y quién califica'] },
        { at: 3, t: ['How to sign up', 'Cómo inscribirte'] },
        { at: 5, t: ['What happens at a traffic stop', 'Qué pasa en una parada de tránsito'] }
      ],
      f: [{ after: 1, kind: 'p4-two-ways' }, { after: 2, kind: 'p4-impediment-groups' }, { after: 3, kind: 'p4-indicator-front' }, { after: 4, kind: 'p4-plate-check' }, { after: 6, kind: 'p4-impediment-stop' }],
      m: [
        [['Form DL-101', 'Formulario DL-101'], ['Doctor’s statement for the license or ID indicator', 'Declaración del médico para el indicador de la licencia']],
        [['Form VTR-216', 'Formulario VTR-216'], ['Adds it to a vehicle without a specialty plate', 'Lo agrega a un vehículo sin placa especial']],
        [['Form VTR-215', 'Formulario VTR-215'], ['Deaf driver awareness, used with a specialty plate', 'Aviso de conductor sordo, se usa con placa especial']],
        [['TLETS', 'TLETS'], ['System that shows officers the alert when running a plate', 'Sistema que muestra la alerta al oficial que corre la placa']],
        [['Do I have to disclose my condition?', '¿Tengo que revelar mi condición?'], ['No, the program is completely voluntary', 'No, el programa es completamente voluntario']],
        [['Officer sees the indicator', 'El oficial ve el indicador'], ['Speaks slowly, writes or gestures, gives more time', 'Habla despacio, usa escritura o señas, da más tiempo']]
      ]
    },
    '12.4': {
      s: [
        { at: 0, t: ['What to bring for your license', 'Qué llevar para tu licencia'] },
        { at: 2, t: ['How car insurance works', 'Cómo funciona el seguro de auto'] },
        { at: 5, t: ['Bringing the price down', 'Cómo bajar el precio'] },
        { at: 9, t: ['Protecting your license and your record', 'Cuida tu licencia y tu historial'] },
        { at: 11, t: ['Filing a claim and keeping coverage', 'Presentar un reclamo y conservar la cobertura'] }
      ],
      f: [{ after: 1, kind: 'p4-license-papers' }, { after: 3, kind: 'p4-coverages' }, { after: 4, kind: 'p4-deductible' }, { after: 6, kind: 'p4-discount-steps' },
          { after: 7, kind: 'p4-same-quotes' }, { after: 11, kind: 'p4-claim-steps' }, { after: 12, kind: 'p4-lose-coverage' }],
      m: [
        [['Liability coverage', 'Responsabilidad civil'], ['Pays for harm you cause others; required in Texas', 'Paga el daño que causas a otros; obligatoria en Texas']],
        [['Comprehensive coverage', 'Cobertura amplia'], ['Pays for theft, hail, flood, or hitting an animal', 'Paga robo, granizo, inundación o atropellar a un animal']],
        [['UM/UIM', 'UM/UIM'], ['Helps when the at-fault driver can’t pay', 'Ayuda cuando el conductor culpable no puede pagar']],
        [['Deductible', 'Deducible'], ['What you pay before collision or comprehensive pays', 'Lo que pagas antes de que pague tu cobertura']],
        [['You move to a new address', 'Te mudas de casa'], ['Update it with DPS within 30 days', 'Actualiza tu domicilio con el DPS dentro de 30 días']],
        [['Licensed teen left off the policy', 'Adolescente con licencia fuera de la póliza'], ['Misrepresentation; a claim can be denied', 'Declaración falsa; pueden negar un reclamo']]
      ]
    },
    '12.5': {
      s: [
        { at: 0, t: ['Your first year is still training', 'Tu primer año sigue siendo entrenamiento'] },
        { at: 2, t: ['ITTD and defensive driving', 'ITTD y manejo defensivo'] },
        { at: 4, t: ['Motorcycles and commercial licenses', 'Motocicletas y licencias comerciales'] },
        { at: 6, t: ['Other courses and changing laws', 'Otros cursos y leyes que cambian'] },
        { at: 8, t: ['Your course calendar', 'Tu calendario de cursos'] }
      ],
      f: [{ after: 1, kind: 'p4-first-year' }, { after: 2, kind: 'p4-ittd-window' }, { after: 4, kind: 'p4-moto-range' }, { after: 5, kind: 'p4-cdl-path' }, { after: 8, kind: 'p4-course-calendar' }, { after: 9, kind: 'p4-ticket-course' }],
      m: [
        [['ITTD', 'ITTD'], ['Free two-hour program required before your driving test', 'Programa gratis de dos horas, obligatorio antes del examen de manejo']],
        [['ITAD', 'ITAD'], ['One-hour version for adults 18 to 24', 'Versión de una hora para adultos de 18 a 24']],
        [['Class M license', 'Licencia Clase M'], ['For motorcycles; needs a state-approved course first', 'Para motocicletas; primero pide un curso aprobado por el estado']],
        [['Defensive driving course', 'Curso de manejo defensivo'], ['May dismiss an eligible ticket once in 12 months', 'Puede quitar una multa elegible una vez en 12 meses']],
        [['Age to drive a truck across state lines', 'Edad para cruzar estados en camión'], ['21, even with a CDL', '21 años, aunque tengas CDL']],
        [['Lane-keeping assist', 'Asistencia para mantenerse en el carril'], ['Helps, but never replaces your attention', 'Ayuda, pero nunca reemplaza tu atención']]
      ]
    },
    '12.6': {
      s: [
        { at: 0, t: ['A system that runs on people', 'Un sistema que funciona gracias a la gente'] },
        { at: 1, t: ['Teaching, safety, and road careers', 'Carreras de enseñanza, seguridad y caminos'] },
        { at: 4, t: ['Driving, vehicle, and office careers', 'Carreras al volante, en talleres y oficinas'] },
        { at: 7, t: ['How to start exploring', 'Cómo empezar a explorar'] },
        { at: 9, t: ['Your own role in the system', 'Tu propio papel en el sistema'] }
      ],
      f: [{ after: 0, kind: 'p4-system-parts' }, { after: 2, kind: 'p4-safety-jobs' }, { after: 7, kind: 'p4-explore-careers' }, { after: 8, kind: 'p4-instructor-car' }, { after: 9, kind: 'p4-three-values' }, { after: 10, kind: 'p4-copilot' }],
      m: [
        [['Crash reconstruction specialist', 'Especialista en reconstrucción de choques'], ['Uses physics and evidence to explain a crash', 'Usa la física y la evidencia para explicar un choque']],
        [['Parent-taught instructor', 'Instructor del programa de padres'], ['May teach only their own child', 'Solo puede enseñarle a su propio hijo']],
        [['ASE certification', 'Certificación ASE'], ['Credential many vehicle technicians earn', 'La obtienen muchos técnicos de vehículos']],
        [['Civility', 'Cortesía'], ['Patience and courtesy, like letting someone merge', 'Paciencia y buenos modales, como dejar que alguien se incorpore']],
        [['Job shadowing', 'Acompañar a alguien en su trabajo'], ['Spending a day with a worker to see the job', 'Pasar un día con un trabajador para conocer el puesto']],
        [['Your driver starts texting', 'Tu conductor empieza a mandar mensajes'], ['Speak up calmly and offer to handle the phone', 'Habla con calma y ofrécete a encargarte del teléfono']]
      ]
    }
  });
})();
