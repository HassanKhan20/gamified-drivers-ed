// Goodlane — teen course visuals, part 3 (chapters 6.1 to 9.4). Format: see visuals.js.
// Facts here repeat the chapter text: change both together.
(function () {
  'use strict';
  var h = GLFigures.h, t = h.t, R = h.R, C = h.C, Ln = h.Ln, P = h.P, Poly = h.Poly, T = h.T;
  var head = h.head, arrow = h.arrow, car = h.car, bracket = h.bracket, rays = h.rays, person = h.person;

  // ---------- Small drawings shared by several figures ----------
  function g(x, y, s, rot, inner) {
    return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')">' + inner + '</g>';
  }
  // Car from the side, facing right. (x, y) = bottom left, on the road. 110 wide, 48 tall at s = 1.
  function side(x, y, cls, s, rot) {
    return g(x, y, s || 1, rot || 0,
      P('M0 -14 L2 -26 Q4 -30 14 -31 L28 -32 L42 -46 Q44 -48 50 -48 L74 -48 Q79 -48 82 -45 L93 -32 L104 -29 Q110 -27 110 -20 L110 -10 Q110 -6 105 -6 L4 -6 Q0 -6 0 -12 Z', cls) +
      P('M35 -32 L46 -43 L59 -43 L59 -32 Z', 'f-glass') + P('M63 -32 L63 -43 L73 -43 Q76 -43 78 -41 L86 -32 Z', 'f-glass') +
      C(24, -9, 9, 'f-tire') + C(24, -9, 4, 'f-car') + C(86, -9, 9, 'f-tire') + C(86, -9, 4, 'f-car'));
  }
  // Car from behind, wheels at y = 0.
  function rear(x, y, cls, rot) {
    return g(x, y, 1, rot, R(-27, -10, 11, 12, 'f-tire', 2) + R(16, -10, 11, 12, 'f-tire', 2) + R(-22, -50, 44, 24, cls, 8) +
      R(-17, -45, 34, 14, 'f-glass', 3) + R(-30, -32, 60, 26, cls, 6) + R(-27, -26, 9, 6, 'f-red', 2) + R(18, -26, 9, 6, 'f-red', 2));
  }
  // Car seen from above with its seats, facing up. 140 wide, 230 tall. Front left = driver.
  function cabin(x, y, inner) {
    return g(x, y, 1, 0, R(0, 0, 140, 230, 'f-car', 34) + Poly('16,66 26,44 114,44 124,66', 'f-glass') + R(12, 66, 116, 12, 'f-housing', 3) +
      R(16, 86, 48, 46, 'f-seat', 9) + R(76, 86, 48, 46, 'f-seat', 9) + R(16, 146, 108, 40, 'f-seat', 9) +
      Ln(14, 196, 126, 196, 'f-axis') + C(40, 82, 11, 'f-tire') + C(40, 82, 7, 'f-seat') + inner);
  }
  function sit(x, y, cls) { return R(x - 15, y - 4, 30, 18, cls, 8) + C(x, y - 5, 10, 'f-skin'); }
  function phone(x, y) { return R(x - 7, y - 11, 14, 22, 'f-ink', 3) + R(x - 4.5, y - 7.5, 9, 14, 'f-white', 1); }
  function tick(x, y) { return C(x, y, 11, 'f-green') + '<polyline points="' + (x - 5) + ',' + y + ' ' + (x - 1) + ',' + (y + 4) + ' ' + (x + 5) + ',' + (y - 4) + '" class="f-sign-inline"/>'; }
  function cross(x, y) { return C(x, y, 11, 'f-red') + Ln(x - 4, y - 4, x + 4, y + 4, 'f-sign-inline') + Ln(x + 4, y - 4, x - 4, y + 4, 'f-sign-inline'); }

  // ==================== Module 6 ====================

  GLFigures.define('p3-tire-on-water', {
    label: ['Two tires on a wet road: one pushes the water aside and touches the road, the other rides on top of the water.',
            'Dos llantas en un camino mojado: una aparta el agua y toca el camino, la otra va montada sobre el agua.'],
    caption: ['The grooves in the tread push water aside so the rubber can touch the road. With too much speed, too much water, or too little tread, the tire climbs onto the water and has no grip.',
              'Los canales del dibujo apartan el agua para que el hule toque el camino. Con demasiada velocidad, demasiada agua o poco dibujo, la llanta se trepa sobre el agua y se queda sin agarre.'],
    w: 480, h: 256,
    draw: function () {
      function tire(x, y) {
        var o = C(x, y, 56, 'f-tire');
        for (var i = 0; i < 24; i++) o += '<rect x="-2" y="-57" width="4" height="9" class="f-shoulder" transform="translate(' + x + ' ' + y + ') rotate(' + (i * 15) + ')"/>';
        return o + C(x, y, 30, 'f-car') + C(x, y, 8, 'f-ink');
      }
      return R(0, 196, 480, 60, 'f-road') + R(0, 188, 78, 8, 'f-water') + R(162, 188, 74, 8, 'f-water') +
        tire(120, 140) + arrow(84, 182, 54, 172) + arrow(156, 182, 186, 172) +
        tire(360, 124) + R(244, 176, 236, 20, 'f-water') + P('M248 182 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0', 'f-wave') +
        R(236, 0, 8, 256, 'f-white') +
        T(118, 24, t(['Tire touches', 'the road'], ['La llanta toca', 'el camino']), 'f-t f-tb') +
        T(362, 24, t(['Tire rides', 'on the water'], ['La llanta va', 'sobre el agua']), 'f-t f-tb') +
        T(118, 232, t('Grip', 'Hay agarre'), 'f-t f-tb f-on-road') + T(362, 232, t('No grip', 'Sin agarre'), 'f-t f-tb f-on-road');
    }
  });

  GLFigures.define('p3-hydroplane-steps', {
    caption: ['Don’t brake and don’t steer to “correct.” Once the tires grip again, they carry out any sudden movement instantly.',
              'No frenes ni gires el volante para “corregir”. Cuando las llantas vuelven a agarrar, ejecutan al instante cualquier movimiento brusco.'],
    html: function () {
      return h.steps([
        { icon: 'down-arrow', c: 'blue', h: ['Relax your foot off the gas', 'Relaja el pie del acelerador'], d: ['Ease off, don’t lift suddenly', 'Suéltalo poco a poco, no de golpe'] },
        { icon: 'up-arrow', c: 'green', h: ['Keep the wheel straight', 'Mantén el volante derecho'], d: ['Or in the direction you were already going', 'O en la dirección a la que ya ibas'] },
        { icon: 'stopwatch', c: 'orange', h: ['Wait one or two seconds', 'Espera uno o dos segundos'], d: ['The tires push back through the water', 'Las llantas vuelven a abrirse paso por el agua'] },
        { icon: 'automobile', c: 'teal', h: ['Then drive normally', 'Luego maneja normal'], d: ['Only after the tires grip again', 'Solo cuando las llantas vuelvan a agarrar'] }
      ]);
    }
  });

  GLFigures.define('p3-road-crown', {
    label: ['Road seen from behind your car: the middle is higher, so water collects at both edges.',
            'El camino visto desde atrás de tu carro: el centro es más alto, así que el agua se junta en las dos orillas.'],
    caption: ['Most roads are higher in the middle so rain drains to the sides. When you can, use the middle lanes and follow the tire tracks of the car ahead. Green car = you.',
              'La mayoría de los caminos son más altos en el centro para que la lluvia escurra a los lados. Cuando puedas, usa los carriles del centro y sigue las huellas del carro de adelante. Carro verde = tú.'],
    w: 480, h: 236,
    draw: function () {
      return Poly('20,190 240,150 460,190 460,236 20,236', 'f-road') + Poly('20,172 119,172 20,190', 'f-water') + Poly('460,172 361,172 460,190', 'f-water') +
        R(0, 164, 20, 72, 'f-curb') + R(460, 164, 20, 72, 'f-curb') +
        R(235, 148, 4, 8, 'f-yellow') + R(241, 148, 4, 8, 'f-yellow') + R(128, 168, 5, 8, 'f-white') + R(347, 168, 5, 8, 'f-white') +
        rear(295, 159, 'f-you', 10) + arrow(298, 62, 298, 98) +
        T(6, 128, t(['Deepest', 'water'], ['El agua', 'más honda']), 'f-t', 'start') + T(474, 128, t(['Deepest', 'water'], ['El agua', 'más honda']), 'f-t', 'end') +
        T(298, 26, t(['Middle lanes:', 'less water'], ['Carriles del centro:', 'menos agua']), 'f-t f-tb') +
        T(240, 222, t('The road is higher in the middle', 'El camino es más alto en el centro'), 'f-t f-on-road');
    }
  });

  GLFigures.define('p3-rear-skid', {
    label: ['The rear of your car slides to the right. You look down the road and steer gently to the right, toward where you want to go.',
            'La parte de atrás de tu carro se barre a la derecha. Miras hacia adelante y giras suavemente a la derecha, hacia donde quieres ir.'],
    caption: ['Ease off the gas or the brake, look where you want to go, and steer gently that way. It is the same direction the rear is sliding. Keep every correction small and smooth. Green car = you.',
              'Suelta el acelerador o el freno, mira a donde quieres ir y gira suavemente hacia allá. Es la misma dirección hacia la que se barre la parte de atrás. Haz correcciones pequeñas y suaves. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 64, 480, 170, 'f-road') + Ln(0, 67, 480, 67, 'f-wl') + Ln(0, 146, 480, 146, 'f-yl') + Ln(0, 152, 480, 152, 'f-yl') + Ln(0, 231, 480, 231, 'f-wl') +
        car(170, 190, 62, 'f-you', 1.15) +
        P('M202 176 Q280 166 396 190', 'f-path f-dash') + head(408, 193, 12) + C(434, 194, 14, 'f-yellow') + C(434, 194, 8, 'f-white') + C(434, 194, 3, 'f-ink') +
        arrow(138, 214, 130, 256, 'f-path f-danger-s', 'f-danger') +
        T(150, 262, t('The rear slides this way', 'La parte de atrás se barre hacia acá'), 'f-t f-tb', 'start') +
        T(470, 24, t(['Look here and', 'steer gently this way'], ['Mira aquí y gira', 'suavemente hacia acá']), 'f-t f-tb', 'end') + Ln(434, 52, 434, 174, 'f-ray');
    }
  });

  GLFigures.define('p3-flood-depths', {
    caption: ['You can’t judge depth or current by looking, and the road under the water may be gone. Turn around, don’t drown.',
              'No puedes calcular la profundidad ni la corriente a simple vista, y puede que ya no haya camino debajo del agua. Date la vuelta, no te ahogues.'],
    html: function () {
      function scene(water, lift, rot, flow) {
        return R(0, 112, 220, 20, 'f-road') + side(17, 112 - lift, 'f-car', 1.7, rot) + R(0, 112 - water, 220, water, 'f-water') +
          (flow ? arrow(60, 112 - water / 2, 150, 112 - water / 2, 'f-rip-arrow', 'f-rip-head') : '');
      }
      var vb = [220, 132];
      return h.cards([
        { vb: vb, h: ['6 inches', '6 pulgadas'], d: ['Reaches the underside of most cars; can stall the engine', 'Llega a la parte de abajo de la mayoría de los carros; puede apagar el motor'], g: function () { return scene(11, 0, 0); } },
        { vb: vb, h: ['About 1 foot, moving', 'Más o menos 1 pie, en movimiento'], d: ['Can float many cars', 'Puede hacer flotar a muchos carros'], g: function () { return scene(19, 7, -2); } },
        { vb: vb, h: ['2 feet, rushing', '2 pies, corriendo'], d: ['Can sweep away most vehicles, SUVs and pickups too', 'Puede arrastrar a casi cualquier vehículo, también SUV y pickups'], g: function () { return scene(36, 12, -5, true); } }
      ], 'three');
    }
  });

  GLFigures.define('p3-glare-edge-line', {
    label: ['Night view from the driver’s seat: bright headlights come from the left; the driver looks at the white edge line on the right.',
            'Vista de noche desde el asiento del conductor: unos faros brillantes vienen por la izquierda; el conductor mira la línea blanca de la orilla derecha.'],
    caption: ['Don’t look at the lights. Look down and to the right and follow the white edge line until the other car has passed.',
              'No mires las luces. Baja la vista hacia la derecha y sigue la línea blanca de la orilla hasta que pase el otro carro.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 0, 480, 290, 'f-housing', 12) + Poly('224,104 240,104 440,290 0,290 0,268', 'f-road') +
        Ln(232, 108, 196, 290, 'f-yl f-dash') + Ln(224, 106, 2, 266, 'f-wl') + Ln(240, 106, 434, 288, 'f-wl f-thick') +
        C(171, 160, 34, 'f-beam') + C(199, 160, 30, 'f-beam') + R(158, 138, 54, 30, 'f-car', 7) + R(165, 142, 40, 10, 'f-glass', 2) +
        C(169, 160, 7, 'f-yellow') + C(201, 160, 7, 'f-yellow') +
        P('M262 280 Q300 270 332 208', 'f-path f-dash') + head(336, 199, -62) +
        T(110, 84, t(['Don’t look', 'at the lights'], ['No mires', 'las luces']), 'f-t f-tb f-on-dark') +
        T(398, 136, t(['Look here:', 'the white', 'edge line'], ['Mira aquí:', 'la línea blanca', 'de la orilla']), 'f-t f-tb f-on-dark');
    }
  });

  function deer(x, y) {
    return g(x, y, 1, 0, R(-16, -12, 30, 14, 'f-skin', 6) + R(-14, -2, 4, 18, 'f-skin') + R(-7, -2, 4, 18, 'f-skin') + R(4, -2, 4, 18, 'f-skin') + R(10, -2, 4, 18, 'f-skin') +
      Poly('-16,-6 -24,-22 -16,-24 -8,-10', 'f-skin') + R(-33, -29, 18, 9, 'f-skin', 4) + Ln(-19, -28, -15, -40, 'f-sign-inline') + Ln(-23, -28, -25, -40, 'f-sign-inline'));
  }

  GLFigures.define('p3-deer-stay-in-lane', {
    label: ['A deer stands in your lane. You brake hard and stay in your lane instead of swerving toward an oncoming car.',
            'Un venado está parado en tu carril. Frenas fuerte y te quedas en tu carril en vez de esquivarlo hacia un carro que viene de frente.'],
    caption: ['If you can’t avoid a large animal, brake hard and stay in your lane. Swerving into the other lane or off the road usually makes the crash worse. Green car = you.',
              'Si no puedes evitar a un animal grande, frena fuerte y quédate en tu carril. Esquivarlo hacia el otro carril o fuera del camino casi siempre empeora el choque. Carro verde = tú.'],
    w: 480, h: 256,
    draw: function () {
      return R(0, 56, 480, 150, 'f-road') + Ln(0, 59, 480, 59, 'f-wl') + Ln(0, 131, 480, 131, 'f-yl f-dash') + Ln(0, 203, 480, 203, 'f-wl') +
        car(54, 168, 90, 'f-you') + car(436, 94, -90, 'f-car') + arrow(408, 94, 372, 94, 'f-path f-path-ink', 'f-head-car') +
        arrow(84, 168, 300, 168) + deer(372, 172) +
        P('M84 154 Q170 146 214 110 Q230 94 262 94 L300 94', 'f-limit') + cross(318, 94) +
        T(240, 36, t('Don’t swerve into the other lane', 'No te metas al otro carril'), 'f-t f-tb f-danger') +
        T(240, 236, t('Brake hard and stay in your lane', 'Frena fuerte y quédate en tu carril'), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-awake-hours', {
    label: ['Being awake 18 hours affects your driving about like a BAC of 0.05; 24 hours, about like 0.10. The adult limit is 0.08.',
            'Estar despierto 18 horas afecta tu manejo más o menos como un BAC de 0.05; 24 horas, como 0.10. El límite para adultos es 0.08.'],
    caption: ['No alcohol, same danger. Opening the window or turning up the music won’t fix it. Pull off at a safe, lit place and rest, or switch drivers.',
              'Sin alcohol, pero con el mismo peligro. Abrir la ventana o subirle a la música no lo arregla. Sal a un lugar seguro e iluminado y descansa, o cambia de conductor.'],
    w: 480, h: 216,
    draw: function () {
      var x0 = 110, k = 2800, lim = x0 + 0.08 * k;
      return T(4, 80, t(['18 hours', 'awake'], ['18 horas', 'despierto']), 'f-t f-tb', 'start') + R(x0, 64, 0.05 * k, 38, 'f-fatigue', 4) +
        T(x0 + 0.05 * k + 8, 88, '≈ 0.05', 'f-t f-tb', 'start') +
        T(4, 140, t(['24 hours', 'awake'], ['24 horas', 'despierto']), 'f-t f-tb', 'start') + R(x0, 124, 0.10 * k, 38, 'f-fatigue', 4) +
        T(x0 + 0.10 * k + 8, 148, '≈ 0.10', 'f-t f-tb', 'start') +
        Ln(lim, 38, lim, 176, 'f-limit') + T(lim, 26, t('0.08: adult limit', '0.08: límite para adultos'), 'f-t f-tb f-danger') +
        Ln(x0, 176, x0 + 0.12 * k, 176, 'f-axis') +
        T(x0, 204, t('Like driving with this BAC', 'Como manejar con este BAC'), 'f-t', 'start');
    }
  });

  GLFigures.define('p3-fog-beams', {
    caption: ['In fog, brighter is worse. The droplets throw high beams back at you as a white wall, so use low beams every time.',
              'En la neblina, más luz es peor. Las gotitas te regresan las luces altas como una pared blanca, así que usa siempre las luces bajas.'],
    html: function () {
      function scene(beam) {
        var dots = '';
        for (var y = 0; y < 5; y++) for (var x = 0; x < 9; x++) dots += C(104 + x * 13 + (y % 2) * 6, 14 + y * 12, 3.4, 'f-person');
        return R(0, 104, 220, 18, 'f-road') + dots + beam + side(6, 104, 'f-you', 0.75);
      }
      var vb = [220, 122];
      return h.cards([
        { vb: vb, h: ['Low beams', 'Luces bajas'], d: ['Aim down and light up the road under the fog', 'Apuntan hacia abajo y alumbran el camino por debajo de la neblina'], g: function () {
          return scene(Poly('87,86 204,96 204,104 87,104', 'f-beam') + tick(206, 84)); } },
        { vb: vb, h: ['High beams', 'Luces altas'], d: ['Hit the droplets and bounce back into your eyes', 'Chocan con las gotitas y rebotan a tus ojos'], g: function () {
          return scene(Poly('87,84 214,8 214,74 87,90', 'f-beam') + arrow(172, 30, 92, 50, 'f-axis', 'f-ink') + arrow(172, 60, 96, 66, 'f-axis', 'f-ink') + cross(206, 90)); } }
      ], 'two');
    }
  });

  GLFigures.define('p3-dust-pull-aside', {
    label: ['In a dust storm your car is parked on the dirt, well off the pavement, with its lights off.',
            'En una tormenta de polvo tu carro está estacionado sobre la tierra, bien fuera del pavimento, con las luces apagadas.'],
    caption: ['When you can see almost nothing, get completely off the pavement, put the car in park, turn all lights off, and take your foot off the brake. Drivers behind steer toward any light they see. Green car = you.',
              'Cuando casi no se ve nada, sal por completo del pavimento, pon el carro en park, apaga todas las luces y quita el pie del freno. Los de atrás se van hacia cualquier luz que ven. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      var dust = '';
      for (var i = 0; i < 34; i++) dust += C((i * 67) % 462 + 9, (i * 43) % 132 + 42, 3 + (i % 3) * 2, 'f-sand');
      return R(0, 36, 480, 110, 'f-road') + Ln(0, 39, 480, 39, 'f-wl') + Ln(0, 91, 480, 91, 'f-yl f-dash') + Ln(0, 143, 480, 143, 'f-wl') +
        R(0, 146, 480, 32, 'f-shoulder') + R(0, 178, 480, 112, 'f-dirt') + dust +
        car(70, 118, 90, 'f-car') + arrow(100, 118, 148, 118, 'f-path f-path-ink', 'f-head-car') +
        car(164, 234, 90, 'f-you', 1.15) +
        T(240, 22, t('On the road: drivers still moving', 'En el camino: otros siguen avanzando'), 'f-t') +
        T(208, 214, t(['Off the pavement, in park', 'All lights off', 'Foot off the brake'], ['Fuera del pavimento, en park', 'Todas las luces apagadas', 'Pie fuera del freno']), 'f-t f-tb', 'start');
    }
  });

  GLFigures.define('p3-bridge-freezes', {
    label: ['A bridge has cold air above and below it and freezes first; the ground keeps the normal road warmer.',
            'Un puente tiene aire frío arriba y abajo y se congela primero; la tierra mantiene más caliente el camino normal.'],
    caption: ['The road before the bridge can be just wet while the bridge is already ice. Ease off the gas before you reach it, and don’t brake or steer while you are on it. Green car = you.',
              'El camino antes del puente puede estar solo mojado y el puente ya tener hielo. Suelta el acelerador antes de llegar, y evita frenar o mover el volante mientras estás arriba. Carro verde = tú.'],
    w: 480, h: 272,
    draw: function () {
      var air = '';
      [180, 240, 300].forEach(function (x) { air += arrow(x, 72, x, 112, 'f-path f-path-ink', 'f-head-car') + arrow(x, 200, x, 160, 'f-path f-path-ink', 'f-head-car'); });
      return R(0, 136, 130, 136, 'f-dirt') + R(350, 136, 130, 136, 'f-dirt') + R(204, 146, 12, 106, 'f-shoulder') + R(264, 146, 12, 106, 'f-shoulder') +
        R(0, 128, 480, 18, 'f-road') + R(130, 120, 220, 8, 'f-water') + R(130, 252, 220, 20, 'f-dirt') + air +
        side(10, 128, 'f-you', 0.85) +
        T(240, 24, t('Bridge freezes first', 'El puente se congela primero'), 'f-t f-tb') + T(240, 58, t('Cold air above', 'Aire frío arriba'), 'f-t') +
        R(170, 212, 140, 28, 'f-ground', 8) + T(240, 231, t('Cold air below', 'Aire frío abajo'), 'f-t') +
        T(65, 178, t(['The ground', 'warms', 'this road'], ['La tierra', 'calienta', 'este camino']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-black-ice-clues', {
    caption: ['When you notice any of these, ease off the gas gently, don’t brake hard, and keep the wheel steady.',
              'Cuando notes cualquiera de estas pistas, suelta el acelerador poco a poco, no frenes fuerte y mantén el volante firme.'],
    html: function () {
      return h.grid([
        { icon: 'warning', c: 'orange', h: ['Near or below freezing', 'Cerca de congelación o menos'], d: ['Treat shiny patches as ice', 'Trata las partes brillantes como hielo'] },
        { icon: 'droplet', c: 'sky', h: ['Wet road, no spray', 'Camino mojado, sin rocío'], d: ['Nothing comes off the tires ahead', 'Las llantas de adelante no avientan agua'] },
        { icon: 'motorway', c: 'olive', h: ['Shade, bridges, ramps', 'Sombra, puentes, rampas'], d: ['These spots ice up first', 'Estos lugares se congelan primero'] },
        { icon: 'speaker-high-volume', c: 'purple', h: ['Sudden quiet', 'Silencio repentino'], d: ['The road noise drops', 'Baja el ruido del camino'] },
        { icon: 'automobile', c: 'red', h: ['Light steering', 'Volante ligero'], d: ['The car feels like it floats', 'El carro se siente como flotando'] }
      ]);
    }
  });

  GLFigures.define('p3-three-distractions', {
    caption: ['Most distractions use one or two of these. Texting uses all three at the same moment.',
              'La mayoría de las distracciones usan una o dos de estas. Mandar mensajes usa las tres al mismo tiempo.'],
    html: function () {
      return h.cards([
        { h: ['Visual', 'Visual'], d: ['Your eyes leave the road', 'Tus ojos dejan el camino'], g: function () {
          return P('M10 48 Q60 4 110 48 Q60 92 10 48 Z', 'f-glass-outline') + C(60, 54, 19, 'f-acc') + C(60, 60, 9, 'f-ink') + phone(60, 106); } },
        { h: ['Manual', 'Manual'], d: ['Your hands leave the wheel', 'Tus manos dejan el volante'], g: function () {
          return C(52, 60, 44, 'f-ink') + C(52, 60, 34, 'f-ground') + R(16, 54, 72, 11, 'f-ink', 4) + R(46, 60, 12, 40, 'f-ink', 3) + C(52, 60, 12, 'f-ink') +
            R(4, 40, 17, 22, 'f-skin', 8) + phone(106, 84) + R(96, 88, 20, 22, 'f-skin', 8); } },
        { h: ['Cognitive', 'Cognitiva'], d: ['Your mind leaves the driving', 'Tu mente deja el manejo'], g: function () {
          return R(16, 88, 62, 32, 'f-person', 14) + C(47, 68, 24, 'f-skin') + C(38, 66, 2.6, 'f-ink') + C(56, 66, 2.6, 'f-ink') +
            C(70, 42, 4, 'f-glass-outline') + C(92, 24, 22, 'f-glass-outline') + phone(92, 24); } }
      ], 'three');
    }
  });

  GLFigures.define('p3-phone-spots', {
    label: ['Car from above. Three places to leave the phone out of the driver’s reach: glove box, back seat, and a bag in the trunk.',
            'Carro visto desde arriba. Tres lugares para dejar el teléfono fuera del alcance del conductor: la guantera, el asiento de atrás y una mochila en la cajuela.'],
    caption: ['Turn on your phone’s driving mode, set the route, and put the phone in one of these places before you drive.',
              'Activa el modo de manejo, pon la ruta y deja el teléfono en uno de estos lugares antes de manejar.'],
    w: 480, h: 250,
    draw: function () {
      return cabin(170, 10, sit(40, 108, 'f-you') + phone(102, 68) + phone(98, 166) + R(52, 200, 36, 24, 'f-orange', 6) + phone(70, 212)) +
        Ln(284, 78, 330, 60, 'f-axis') + T(336, 64, t('Glove box', 'Guantera'), 'f-t f-tb', 'start') +
        Ln(280, 176, 330, 152, 'f-axis') + T(336, 156, t('Back seat', 'Asiento de atrás'), 'f-t f-tb', 'start') +
        Ln(264, 222, 330, 222, 'f-axis') + T(336, 222, t(['Bag in', 'the trunk'], ['Mochila en', 'la cajuela']), 'f-t f-tb', 'start') +
        Ln(192, 112, 146, 112, 'f-axis') + T(140, 108, t(['You, with', 'no phone'], ['Tú, sin', 'teléfono']), 'f-t', 'end');
    }
  });

  GLFigures.define('p3-texting-penalties', {
    caption: ['Penalties under the statewide texting law. After a serious crash, phone records can show exactly when messages were sent and opened.',
              'Castigos según la ley estatal contra los mensajes. Después de un choque grave, los registros del teléfono muestran cuándo se mandaron y se abrieron los mensajes.'],
    html: function () {
      return h.ladder([
        { lvl: ['$25–$99', '$25–$99'], h: ['First conviction', 'Primera condena'] },
        { lvl: ['$100–$200', '$100–$200'], h: ['Repeat conviction', 'Condena repetida'] },
        { lvl: ['Class A', 'Clase A'], h: ['Texting causes a death or serious injury', 'Mandar mensajes causa una muerte o lesiones graves'], d: ['Up to a year in jail and a fine up to $4,000', 'Hasta un año de cárcel y multa de hasta $4,000'] }
      ]);
    }
  });

  GLFigures.define('p3-27-seconds', {
    label: ['After a voice command, the mind can stay distracted for up to about 27 seconds: more than a third of a mile at 45 mph.',
            'Después de un comando de voz, la mente puede seguir distraída hasta unos 27 segundos: más de un tercio de milla a 45 mph.'],
    caption: ['Looking up is not the same as paying attention. Your brain still has to rebuild its picture of the cars, lights, and people around you. Green car = you.',
              'Levantar la vista no es lo mismo que poner atención. Tu cerebro todavía tiene que reconstruir la imagen de los carros, los semáforos y la gente a tu alrededor. Carro verde = tú.'],
    w: 480, h: 206,
    draw: function () {
      return R(0, 58, 480, 64, 'f-road') + Ln(0, 61, 480, 61, 'f-wl') + Ln(0, 119, 480, 119, 'f-wl') + R(66, 64, 344, 52, 'f-beam') +
        car(40, 90, 90, 'f-you') + car(438, 90, 90, 'f-you') + P('M74 90 H384', 'f-path f-dash') + head(398, 90, 0) +
        T(4, 22, t(['You finish a', 'voice command'], ['Terminas un', 'comando de voz']), 'f-t f-tb', 'start') +
        T(476, 22, t(['Your full', 'attention is back'], ['Recuperas toda', 'tu atención']), 'f-t f-tb', 'end') +
        bracket(66, 412, 142, t('Up to about 27 seconds', 'Hasta unos 27 segundos')) +
        T(239, 192, t('At 45 mph: more than a third of a mile', 'A 45 mph: más de un tercio de milla'), 'f-t');
    }
  });

  GLFigures.define('p3-work-zone-signs', {
    caption: ['Orange means a work zone. The zone’s speed limit and rules last until you pass END ROAD WORK.',
              'Anaranjado significa zona de trabajo. El límite de velocidad y las reglas de la zona duran hasta que pasas END ROAD WORK.'],
    html: function () {
      function dia(inner) { return Poly('60,2 118,60 60,118 2,60', 'f-orange') + Poly('60,9 111,60 60,111 9,60', 'f-sign-inline-dark') + inner; }
      return h.cards([
        { h: ['Road work ahead', 'Obras adelante'], g: function () { return dia(T(60, 48, ['ROAD', 'WORK', 'AHEAD'], 'f-sign-t')); } },
        { h: ['Right lane closed ahead', 'Carril derecho cerrado adelante'], g: function () { return dia(T(60, 39, ['RIGHT', 'LANE', 'CLOSED', 'AHEAD'], 'f-sign-t')); } },
        { h: ['Workers on the road', 'Trabajadores en el camino'], g: function () {
          return dia(C(56, 32, 7, 'f-black') + Poly('50,42 62,42 68,62 60,66 64,90 56,90 52,70 44,90 36,90 46,62', 'f-black') + Ln(60, 50, 80, 74, 'f-sign-inline-dark') + Poly('74,90 98,90 86,74', 'f-black')); } },
        { h: ['Be prepared to stop', 'Prepárate para detenerte'], g: function () { return dia(T(60, 46, ['BE', 'PREPARED', 'TO STOP'], 'f-sign-t')); } },
        { h: ['Flagger ahead', 'Abanderado adelante'], g: function () { return dia(T(60, 58, ['FLAGGER', 'AHEAD'], 'f-sign-t')); } },
        { h: ['The zone is over', 'La zona terminó'], g: function () { return R(6, 32, 108, 56, 'f-orange', 6) + R(11, 37, 98, 46, 'f-sign-inline-dark', 4) + T(60, 57, ['END', 'ROAD WORK'], 'f-sign-t'); } }
      ], 'three');
    }
  });

  GLFigures.define('p3-work-zone-fines', {
    caption: ['Fines double only when workers are present and the ticket says so. The lower speed limit applies whether or not you see anyone working.',
              'Las multas se duplican solo cuando hay trabajadores presentes y la citación lo dice. El límite reducido aplica veas o no a alguien trabajando.'],
    html: function () {
      return h.stats([
        { v: '× 2', h: ['Traffic fines with workers present', 'Multas de tránsito con trabajadores presentes'], d: ['Both the minimum and the maximum', 'Tanto la mínima como la máxima'] },
        { v: '$200', h: ['Most you can be fined for ignoring a warning sign or flagger, or driving around a barricade', 'Multa máxima por desobedecer un letrero de advertencia o a un abanderado, o rodear una barricada'] },
        { v: '$400', h: ['The same offense with workers present', 'La misma infracción con trabajadores presentes'] }
      ]);
    }
  });

  // ==================== Module 7 ====================

  GLFigures.define('p3-limit-by-age', {
    label: ['At 21 or older the per-se limit is 0.08. Under 21, any detectable alcohol while driving is an offense.',
            'A los 21 o más, el límite per se es 0.08. Antes de los 21, cualquier cantidad detectable de alcohol al manejar es infracción.'],
    caption: ['For you there is no “small enough” amount. Any alcohol a test can pick up is a DUI offense, so your only legal number is zero.',
              'Para ti no hay una cantidad “lo bastante chica”. Cualquier alcohol que una prueba pueda captar es una infracción de DUI, así que tu único número legal es cero.'],
    w: 480, h: 212,
    draw: function () {
      var x0 = 24, k = 4200, lim = x0 + 0.08 * k, end = 452;
      return T(x0 - 12, 24, t('21 or older: per-se DWI at 0.08', '21 años o más: DWI per se a 0.08'), 'f-t f-tb', 'start') +
        R(x0, 36, lim - x0, 36, 'f-z1') + R(lim, 36, end - lim, 36, 'f-z3') + Ln(lim, 30, lim, 80, 'f-limit') +
        T(x0 - 12, 94, '0.00', 'f-t', 'start') + T(lim, 97, '0.08', 'f-t f-tb') +
        T(x0 - 12, 134, t('Under 21: DUI at any detectable amount', 'Menor de 21: DUI con cualquier cantidad detectable'), 'f-t f-tb', 'start') +
        R(x0, 146, end - x0, 36, 'f-z3') + C(x0, 164, 12, 'f-you') + T(x0 - 12, 204, t('0.00: your only legal number', '0.00: tu único número legal'), 'f-t f-tb', 'start');
    }
  });

  GLFigures.define('p3-bac-effects', {
    label: ['What alcohol does as BAC rises: 0.02 slower reactions, 0.05 divided attention collapses, 0.08 coordination fails, 0.15 about 22 times the crash risk.',
            'Lo que hace el alcohol cuando sube el BAC: 0.02 reacción más lenta, 0.05 se colapsa la atención dividida, 0.08 falla la coordinación, 0.15 unas 22 veces el riesgo de choque.'],
    caption: ['The damage speeds up as you drink, and at 0.02 you still feel completely normal. How you feel is not a measure of how well you can drive.',
              'El daño se acelera conforme tomas, y a 0.02 todavía te sientes completamente normal. Cómo te sientes no mide qué tan bien puedes manejar.'],
    w: 480, h: 236,
    draw: function () {
      var x0 = 14, k = 2500;
      function X(v) { return x0 + v * k; }
      function up(v) { return Ln(X(v), 66, X(v), 138, 'f-brk'); }
      function dn(v) { return Ln(X(v), 98, X(v), 164, 'f-brk'); }
      return R(X(0), 98, 0.05 * k, 40, 'f-z1') + R(X(0.05), 98, 0.03 * k, 40, 'f-react') + R(X(0.08), 98, 0.07 * k, 40, 'f-z2') + R(X(0.15), 98, 468 - X(0.15), 40, 'f-z3') +
        up(0.02) + dn(0.05) + up(0.08) + dn(0.15) +
        T(X(0.02), 18, t(['0.02', 'You react', 'more slowly'], ['0.02', 'Reaccionas', 'más lento']), 'f-t f-tb') +
        T(X(0.08), 18, t(['0.08', 'Basic coordination', 'fails'], ['0.08', 'Falla la', 'coordinación básica']), 'f-t f-tb') +
        T(X(0.05), 182, t(['0.05', 'You can’t handle', 'several tasks at once'], ['0.05', 'No puedes con varias', 'tareas a la vez']), 'f-t f-tb') +
        T(X(0.15), 182, t(['0.15', 'About 22 times', 'the crash risk'], ['0.15', 'Unas 22 veces el', 'riesgo de choque']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-first-dui', {
    caption: ['A first under-21 DUI also brings a required alcohol-awareness course and possible community service, plus court costs and fees to get the license back.',
              'Un primer DUI de menor de 21 también trae un curso obligatorio sobre el alcohol y posible servicio comunitario, más costos de corte y cuotas para recuperar la licencia.'],
    html: function () {
      return h.stats([
        { v: ['60 days', '60 días'], h: ['without your license', 'sin tu licencia'] },
        { v: '$500', h: ['maximum fine', 'multa máxima'] },
        { v: ['3–5 years', '3–5 años'], h: ['of insurance that can cost double or triple', 'de un seguro que puede costar el doble o el triple'] }
      ]);
    }
  });

  GLFigures.define('p3-alcohol-poisoning', {
    caption: ['Texas law protects the minor who does this from a possession or consumption charge. Never leave a friend to “sleep it off.”',
              'La ley de Texas protege de un cargo por posesión o consumo al menor que hace esto. Nunca dejes a un amigo “durmiéndose la borrachera”.'],
    html: function () {
      return h.steps([
        { icon: 'eyes', c: 'blue', h: ['Spot the signs', 'Reconoce las señales'], d: ['Confusion, vomiting, slow breathing, pale or bluish skin, won’t wake up', 'Confusión, vómito, respiración lenta, piel pálida o azulada, no despierta'] },
        { icon: 'ambulance', c: 'red', h: ['Call 911 right away', 'Llama al 911 de inmediato'], d: ['The protection is for the first person to call', 'La protección es para quien llama primero'] },
        { icon: 'round-pushpin', c: 'orange', h: ['Stay there', 'Quédate ahí'], d: ['Until help arrives', 'Hasta que llegue la ayuda'] },
        { icon: 'raised-hand', c: 'green', h: ['Cooperate', 'Coopera'], d: ['With medical staff and police', 'Con el personal médico y la policía'] }
      ]);
    }
  });

  GLFigures.define('p3-refusal-plan', {
    caption: ['Saying no works best when you plan it before you need it. Choose which of these you will use.',
              'Decir que no funciona mejor cuando lo planeas antes de necesitarlo. Escoge cuáles de estas vas a usar.'],
    html: function () {
      return h.grid([
        { icon: 'raised-hand', c: 'red', h: ['Short no', 'Un no corto'], d: ['“No thanks, I’m driving.”', '“No, gracias, voy a manejar.”'] },
        { icon: 'megaphone', c: 'orange', h: ['A reason', 'Una razón'], d: ['“I’ve got a game tomorrow.”', '“Tengo partido mañana.”'] },
        { icon: 'droplet', c: 'sky', h: ['Your own drink', 'Tu propia bebida'], d: ['So no one keeps offering', 'Para que nadie te siga ofreciendo'] },
        { icon: 'mobile-phone', c: 'blue', h: ['A code text', 'Un mensaje en clave'], d: ['Means “come get me”', 'Significa “ven por mí”'] },
        { icon: 'automobile', c: 'green', h: ['A sober ride', 'Un conductor sobrio'], d: ['Never with someone who drank', 'Nunca con alguien que tomó'] }
      ]);
    }
  });

  GLFigures.define('p3-thc-case', {
    caption: ['Texas has no THC number that makes you legal. If any substance took away the normal use of your mind or body, it is DWI, with the same penalties as alcohol.',
              'En Texas no hay un número de THC que te haga legal. Si cualquier sustancia te quitó el uso normal de tu mente o tu cuerpo, es DWI, con las mismas penas que el alcohol.'],
    html: function () {
      return h.grid([
        { icon: 'eyes', c: 'blue', h: ['What the officer sees', 'Lo que ve el oficial'], d: ['Observations at the stop', 'Observaciones en la parada'] },
        { icon: 'person-walking', c: 'orange', h: ['Field sobriety tests', 'Pruebas de sobriedad'], d: ['How you perform on them', 'Cómo te va en ellas'] },
        { icon: 'test-tube', c: 'red', h: ['Blood or urine', 'Sangre u orina'], d: ['A sample is taken', 'Se toma una muestra'] }
      ]);
    }
  });

  GLFigures.define('p3-medicine-label', {
    label: ['A medicine box that says “May cause drowsiness. Do not operate heavy machinery” next to a car.',
            'Una caja de medicina que dice “Puede causar somnolencia. No operar maquinaria pesada” junto a un carro.'],
    caption: ['The car is the heavy machinery on the label. A medicine can be legal, sold at a gas station, or prescribed to you, and still make you unsafe to drive.',
              'El carro es la maquinaria pesada de la etiqueta. Una medicina puede ser legal, venderse en una gasolinera o tener receta, y aun así no dejarte manejar con seguridad.'],
    w: 480, h: 216,
    draw: function () {
      return R(10, 22, 190, 172, 'f-white f-sign-edge', 10) + R(11.5, 23.5, 187, 34, 'f-blue', 8) + T(105, 46, t('Allergy relief', 'Para la alergia'), 'f-t f-tb f-on-dark') +
        R(22, 70, 166, 110, 'f-yellow', 6) +
        T(105, 95, t(['May cause', 'drowsiness.', 'Do not operate', 'heavy machinery.'], ['Puede causar', 'somnolencia.', 'No operar', 'maquinaria pesada.']), 'f-t f-tb') +
        T(226, 118, '=', 'f-eq') + R(252, 138, 228, 8, 'f-road') + side(262, 139, 'f-car', 1.9) +
        T(366, 28, t('Heavy machinery', 'Maquinaria pesada'), 'f-t f-tb') + T(366, 172, t(['3,000 pounds', 'at 70 mph'], ['3,000 libras', 'a 70 mph']), 'f-t');
    }
  });

  GLFigures.define('p3-drink-math', {
    label: ['Ounces times alcohol percentage: 12 ounces of 5 percent beer, 5 ounces of 12 percent wine, and 1.5 ounces of 40 percent liquor each hold 0.6 ounces of pure alcohol.',
            'Onzas por porcentaje de alcohol: 12 onzas de cerveza al 5 por ciento, 5 onzas de vino al 12 por ciento y 1.5 onzas de licor al 40 por ciento tienen 0.6 onzas de alcohol puro cada una.'],
    caption: ['Multiply the ounces by the alcohol percentage on the label. Each of these holds 0.6 ounces of pure alcohol: one standard drink.',
              'Multiplica las onzas por el porcentaje de alcohol de la etiqueta. Cada una tiene 0.6 onzas de alcohol puro: una bebida estándar.'],
    w: 480, h: 222,
    draw: function () {
      var beer = Poly('58,14 102,14 96,124 64,124', 'f-glass-outline') + Poly('60,32 100,32 96,122 64,122', 'f-beer') + R(58, 14, 44, 18, 'f-foam', 4);
      var wine = P('M216 14 H264 Q266 76 240 82 Q214 76 216 14 Z', 'f-glass-outline') + P('M217 40 H263 Q262 76 240 80 Q218 76 217 40 Z', 'f-wine') +
        Ln(240, 82, 240, 116, 'f-stem') + Ln(220, 122, 260, 122, 'f-stem');
      var shot = Poly('382,70 418,70 414,124 386,124', 'f-glass-outline') + Poly('384,88 416,88 414,122 386,122', 'f-liquor');
      return beer + wine + shot + T(160, 84, '=', 'f-eq') + T(320, 84, '=', 'f-eq') +
        T(80, 152, t('Beer, 5%', 'Cerveza, 5%'), 'f-t f-tb') + T(240, 152, t('Wine, 12%', 'Vino, 12%'), 'f-t f-tb') + T(400, 152, t('Liquor, 40%', 'Licor, 40%'), 'f-t f-tb') +
        T(80, 178, '12 oz × 0.05', 'f-t') + T(240, 178, '5 oz × 0.12', 'f-t') + T(400, 178, '1.5 oz × 0.40', 'f-t') +
        T(80, 204, '= 0.6 oz', 'f-t f-tb') + T(240, 204, '= 0.6 oz', 'f-t f-tb') + T(400, 204, '= 0.6 oz', 'f-t f-tb');
    }
  });

  GLFigures.define('p3-real-drinks', {
    label: ['One container can hold more than one drink: a 16-ounce 8 percent beer is a little over 2, a 24-ounce 8 percent can is over 3, a party cup with 3 ounces of liquor is 2.',
            'Un solo envase puede tener más de una bebida: una cerveza de 16 onzas al 8 por ciento son poco más de 2, una lata de 24 onzas al 8 por ciento son más de 3, un vaso de fiesta con 3 onzas de licor son 2.'],
    caption: ['Each full block is one standard drink. The body removes only about one per hour, so “just one” of these can mean two or three hours’ worth of alcohol.',
              'Cada bloque completo es una bebida estándar. El cuerpo elimina solo más o menos una por hora, así que “nomás una” de estas puede ser el alcohol de dos o tres horas.'],
    w: 480, h: 210,
    draw: function () {
      function row(y, label, n, txt) {
        var o = T(4, y, label, 'f-t f-tb', 'start'), i;
        for (i = 0; i < Math.floor(n); i++) o += R(4 + i * 84, y + 10, 80, 30, 'f-beer', 4);
        if (n % 1) o += R(4 + i * 84, y + 10, Math.round((n % 1) * 80), 30, 'f-beer', 3);
        return o + T(4 + n * 84 + 12, y + 31, txt, 'f-t f-tb', 'start');
      }
      return row(20, t('16 oz craft beer, 8%', 'Cerveza artesanal de 16 oz, 8%'), 2.13, t('a little over 2 drinks', 'poco más de 2 bebidas')) +
        row(90, t('24 oz malt beverage, 8%', 'Bebida de malta de 24 oz, 8%'), 3.2, t('over 3 drinks', 'más de 3 bebidas')) +
        row(160, t('Party cup with 3 oz of liquor', 'Vaso de fiesta con 3 oz de licor'), 2, t('2 drinks', '2 bebidas'));
    }
  });

  GLFigures.define('p3-drugs-and-vision', {
    caption: ['Most driving decisions start with your eyes. Alcohol also makes headlight glare last longer, and sedatives and opioids can make your eyelids heavy.',
              'La mayoría de las decisiones al manejar empiezan con tus ojos. El alcohol también hace que el deslumbramiento dure más, y los sedantes y opioides pueden ponerte los párpados pesados.'],
    html: function () {
      function view(dx) {
        return Poly('60,34 70,34 118,94 12,94', 'f-road') + Ln(65, 40, 65, 94, 'f-wl f-dash') +
          R(70 + dx, 50, 24, 16, 'f-red', 4) + R(73 + dx, 52, 18, 6, 'f-glass', 1);
      }
      var vb = [130, 96];
      return h.cards([
        { vb: vb, h: ['Alcohol: tunnel vision', 'Alcohol: visión de túnel'], d: ['Your field of view narrows', 'Tu campo visual se estrecha'], g: function () {
          return R(0, 0, 130, 96, 'f-white') + view(0) + P('M0 0 H130 V96 H0 Z M65 24 a30 30 0 0 0 0 60 a30 30 0 0 0 0 -60 Z', 'f-housing'); } },
        { vb: vb, h: ['Cannabis: slow to notice', 'Cannabis: notas tarde'], d: ['Movement at the edges of your vision', 'El movimiento en las orillas de tu visión'], g: function () {
          return R(0, 0, 130, 96, 'f-white') + view(0) + person(14, 56, 'f-ped') + person(117, 56, 'f-ped') + R(0, 0, 130, 96, 'f-sign-inline-dark'); } },
        { vb: vb, h: ['Stimulants: wide pupils', 'Estimulantes: pupilas dilatadas'], d: ['Worse glare at night', 'Peor deslumbramiento de noche'], g: function () {
          return P('M8 48 Q65 -4 122 48 Q65 100 8 48 Z', 'f-glass-outline') + C(65, 48, 25, 'f-acc') + C(65, 48, 19, 'f-ink') + C(72, 41, 4, 'f-white'); } },
        { vb: vb, h: ['Sedatives, opioids: double vision', 'Sedantes, opioides: visión doble'], d: ['Or blurred vision', 'O visión borrosa'], g: function () {
          return R(0, 0, 130, 96, 'f-white') + view(0) + R(54, 44, 24, 16, 'f-red', 4) + R(57, 46, 18, 6, 'f-glass', 1) + R(0, 0, 130, 96, 'f-sign-inline-dark'); } }
      ], 'four');
    }
  });

  GLFigures.define('p3-dwi-evidence', {
    caption: ['The state can already have all of this before you answer. Saying no to the test erases none of it and adds the ALR suspension on top.',
              'El estado ya puede tener todo esto antes de que contestes. Decir que no a la prueba no borra nada y además agrega la suspensión ALR.'],
    html: function () {
      return h.grid([
        { icon: 'motorway', c: 'olive', h: ['Your driving', 'Tu manejo'], d: ['Weaving, wide turns, braking for no reason', 'Zigzaguear, vueltas muy abiertas, frenar sin razón'] },
        { icon: 'eyes', c: 'blue', h: ['What the officer noticed', 'Lo que notó el oficial'], d: ['Smell, speech, eyes', 'Olor, forma de hablar, ojos'] },
        { icon: 'person-walking', c: 'orange', h: ['Field sobriety tests', 'Pruebas de sobriedad'], d: ['Eyes, walk-and-turn, one-leg stand', 'Ojos, caminar y dar la vuelta, pararte en un pie'] },
        { icon: 'video-camera', c: 'red', h: ['Video', 'Video'], d: ['Dashcam or body camera', 'Cámara de la patrulla o del uniforme'] },
        { icon: 'busts-in-silhouette', c: 'teal', h: ['Witnesses', 'Testigos'], d: ['Possibly', 'Tal vez'] }
      ]);
    }
  });

  GLFigures.define('p3-two-tracks', {
    label: ['Two separate tracks after a DWI arrest: the ALR track for your license, with day 0, day 15 and day 40, and the criminal case in court.',
            'Dos vías separadas después de un arresto por DWI: la vía ALR para tu licencia, con día 0, día 15 y día 40, y el caso penal en la corte.'],
    caption: ['Refusing or failing the test starts the license track. If you don’t ask for a hearing in time, the suspension starts automatically. Winning or losing that hearing does not decide the criminal case.',
              'Negarte o salir mal en la prueba inicia la vía de la licencia. Si no pides la audiencia a tiempo, la suspensión empieza automáticamente. Ganar o perder esa audiencia no decide el caso penal.'],
    w: 480, h: 290,
    draw: function () {
      return T(4, 22, t('Track 1: your license (ALR)', 'Vía 1: tu licencia (ALR)'), 'f-t f-tb', 'start') + R(0, 34, 480, 40, 'f-road', 8) + Ln(12, 54, 468, 54, 'f-wl f-dash') +
        C(50, 54, 12, 'f-lgreen') + C(206, 54, 12, 'f-yellow') + C(426, 54, 12, 'f-red') +
        T(4, 98, t(['Day 0', 'Notice; works as a', 'temporary permit'], ['Día 0', 'Aviso; sirve de', 'permiso temporal']), 'f-t', 'start') +
        T(220, 98, t(['Day 15', 'Last day to ask', 'for a hearing'], ['Día 15', 'Último día para', 'pedir audiencia']), 'f-t f-tb') +
        T(476, 98, t(['Day 40', 'Suspension', 'starts'], ['Día 40', 'Empieza la', 'suspensión']), 'f-t', 'end') +
        T(4, 188, t('Track 2: the criminal DWI case', 'Vía 2: el caso penal de DWI'), 'f-t f-tb', 'start') + R(0, 200, 480, 40, 'f-road', 8) + Ln(12, 220, 468, 220, 'f-wl f-dash') +
        C(50, 220, 12, 'f-lgreen') + C(426, 220, 12, 'f-red') +
        T(4, 268, t('Evidence from the stop', 'Evidencia de la parada'), 'f-t', 'start') + T(476, 268, t('Decided in court', 'Se decide en la corte'), 'f-t', 'end');
    }
  });

  GLFigures.define('p3-alr-lengths', {
    label: ['ALR suspension lengths: 90 days for failing the test at 21 or older, 180 days for a first refusal, 2 years for a refusal with a prior contact.',
            'Duración de la suspensión ALR: 90 días por salir mal en la prueba a los 21 o más, 180 días por una primera negativa, 2 años por una negativa con un contacto previo.'],
    caption: ['Refusing often costs you more time without a license, not less. Under 21, any detectable alcohol can lead to a suspension, and refusing costs 180 days or more.',
              'Negarte muchas veces te cuesta más tiempo sin licencia, no menos. Si eres menor de 21, cualquier cantidad detectable puede llevar a una suspensión, y negarte cuesta 180 días o más.'],
    w: 480, h: 218,
    draw: function () {
      var k = 0.53;
      function row(y, label, days, cls, txt) {
        return T(4, y, label, 'f-t f-tb', 'start') + R(4, y + 10, days * k, 30, cls, 4) + T(4 + days * k + 10, y + 31, txt, 'f-t f-tb', 'start');
      }
      return row(22, t('21 or older: fails the test, first time', '21 o más: sale mal en la prueba, primera vez'), 90, 'f-react', t('90 days', '90 días')) +
        row(94, t('First refusal', 'Primera negativa'), 180, 'f-z2', t('180 days', '180 días')) +
        row(166, t('Refusal with a prior alcohol or drug contact', 'Negativa con contacto previo por alcohol o drogas'), 730, 'f-z3', t('2 years', '2 años'));
    }
  });

  GLFigures.define('p3-dwi-penalties', {
    caption: ['A driver under 21 who is actually impaired, or at 0.08 or more, can be charged with full DWI, not only the under-21 DUI offense.',
              'Un conductor menor de 21 que de verdad está intoxicado, o con 0.08 o más, puede ser acusado de DWI completo, no solo del DUI para menores de 21.'],
    html: function () {
      return h.ladder([
        { lvl: ['Class B', 'Clase B'], h: ['First DWI', 'Primer DWI'], d: ['72 hours to 180 days in jail, fine up to $2,000', 'De 72 horas a 180 días de cárcel, multa de hasta $2,000'] },
        { lvl: ['Open container', 'Envase abierto'], h: ['An open container in the car', 'Un envase abierto en el carro'], d: ['Raises the minimum to six days in jail', 'Sube el mínimo a seis días de cárcel'] },
        { lvl: ['Class A', 'Clase A'], h: ['A BAC of 0.15 or higher', 'Un BAC de 0.15 o más'], d: ['Up to a year in jail, fine up to $4,000', 'Hasta un año de cárcel, multa de hasta $4,000'] },
        { lvl: ['State jail felony', 'Delito grave'], h: ['A passenger younger than 15', 'Un pasajero menor de 15 años'], d: ['The charge becomes a felony', 'El cargo sube a delito grave de cárcel estatal'] }
      ]);
    }
  });

  GLFigures.define('p3-stop-position', {
    label: ['Your car is stopped on the right shoulder, well off the traffic lanes, with a police car behind it.',
            'Tu carro está detenido en el acotamiento derecho, bien fuera de los carriles, con una patrulla atrás.'],
    caption: ['At night, turn on the dome light. Stay in the car unless you are told to get out, and tell the officer before you reach into the glove box or a bag. Green car = you.',
              'De noche, prende la luz de adentro. Quédate en el carro a menos que te digan que te bajes, y avísale al oficial antes de meter la mano a la guantera o a una mochila. Carro verde = tú.'],
    w: 480, h: 250,
    draw: function () {
      return R(0, 40, 480, 90, 'f-road') + Ln(0, 43, 480, 43, 'f-yl') + Ln(0, 85, 480, 85, 'f-wl f-dash') + R(0, 130, 480, 60, 'f-shoulder') + Ln(0, 130, 480, 130, 'f-wl') +
        car(150, 64, 90, 'f-car') + arrow(180, 64, 226, 64, 'f-path f-path-ink', 'f-head-car') +
        car(90, 162, 90, 'f-car') + C(90, 155, 4.5, 'f-red') + C(90, 169, 4.5, 'f-blue') + car(290, 162, 90, 'f-you', 1.15) +
        T(240, 24, t('Stop well off the traffic lanes', 'Detente bien fuera de los carriles'), 'f-t f-tb') +
        T(90, 214, t('Officer', 'Oficial'), 'f-t') +
        T(200, 214, t(['Engine off, window down,', 'hands on the steering wheel'], ['Motor apagado, ventana abajo,', 'manos en el volante']), 'f-t f-tb', 'start');
    }
  });

  // ==================== Module 8 ====================

  GLFigures.define('p3-liability-pays', {
    label: ['You cause a crash. Your liability insurance pays for the other driver’s car and injuries, not for yours.',
            'Tú causas un choque. Tu seguro de responsabilidad civil paga el carro y las lesiones del otro conductor, no los tuyos.'],
    caption: ['When you are at fault, liability insurance pays the other people, up to your limits. It does not cover your own car or your own hospital bill. Green car = you.',
              'Cuando tú tienes la culpa, el seguro de responsabilidad civil les paga a los demás, hasta tus límites. No cubre tu carro ni tu cuenta de hospital. Carro verde = tú.'],
    w: 480, h: 226,
    draw: function () {
      return R(0, 150, 480, 12, 'f-road') + side(56, 151, 'f-you', 1.6) + side(250, 151, 'f-car', 1.6) + rays(241, 116, 8, 20, 'f-ray') +
        T(140, 26, t('You, at fault', 'Tú, con la culpa'), 'f-t f-tb') + T(346, 26, t('The other driver', 'El otro conductor'), 'f-t f-tb') +
        cross(140, 50) + tick(346, 50) +
        T(130, 188, t(['Liability pays', 'nothing for you'], ['No paga nada', 'de lo tuyo']), 'f-t') +
        T(350, 188, t(['Liability pays for', 'injuries and property'], ['Paga sus lesiones', 'y su propiedad']), 'f-t');
    }
  });

  GLFigures.define('p3-old-car-math', {
    label: ['A $3,000 car with a $1,000 deductible: the most the coverage could pay is $2,000, and it costs $1,200 every year.',
            'Un carro de $3,000 con deducible de $1,000: lo más que podría pagar la cobertura son $2,000, y cuesta $1,200 cada año.'],
    caption: ['Collision and comprehensive pay only what the car is worth, minus your deductible. On an old, cheap car, liability-only can be a reasonable choice.',
              'La de colisión y la amplia solo pagan lo que vale el carro, menos tu deducible. En un carro viejo y barato, quedarte solo con responsabilidad civil puede ser una buena decisión.'],
    w: 480, h: 192,
    draw: function () {
      var k = 0.155;
      return T(6, 24, t('Your car is worth $3,000', 'Tu carro vale $3,000'), 'f-t f-tb', 'start') +
        R(6, 36, 1000 * k, 46, 'f-z1') + R(6 + 1000 * k, 36, 2000 * k, 46, 'f-lgreen') +
        T(6 + 500 * k, 55, t(['$1,000', 'deductible'], ['$1,000 de', 'deducible']), 'f-t') + T(6 + 2000 * k, 64, t('Most it could pay: $2,000', 'Pagaría máximo $2,000'), 'f-t f-tb') +
        T(6, 122, t('What full coverage costs you in one year', 'Lo que te cuesta la cobertura amplia en un año'), 'f-t f-tb', 'start') +
        R(6, 134, 1200 * k, 46, 'f-brake') + T(6 + 600 * k, 162, '$1,200', 'f-t f-tb f-on-dark');
    }
  });

  GLFigures.define('p3-one-in-seven', {
    label: ['Seven cars in a row; one of them has no insurance.', 'Siete carros en fila; uno de ellos no tiene seguro.'],
    caption: ['About 1 in 7 drivers in Texas has no insurance. If one of them causes a crash with you, UM/UIM covers your injuries and damage.',
              'Más o menos 1 de cada 7 conductores en Texas no tiene seguro. Si uno de ellos causa un choque contigo, la UM/UIM cubre tus lesiones y daños.'],
    w: 480, h: 154,
    draw: function () {
      var o = R(0, 40, 480, 80, 'f-road');
      for (var i = 0; i < 7; i++) o += car(42 + i * 66, 80, 0, i === 4 ? 'f-red' : 'f-car', 1.15) + (i < 6 ? Ln(75 + i * 66, 44, 75 + i * 66, 116, 'f-wl') : '');
      return o + T(306, 26, t('No insurance', 'Sin seguro'), 'f-t f-tb f-danger') + T(306, 142, t('1 in 7', '1 de cada 7'), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-eight-coverages', {
    caption: ['Only liability is required by law. Your policy is the set of coverages you choose, each with its own limit or deductible.',
              'Solo la responsabilidad civil es obligatoria por ley. Tu póliza es el conjunto de coberturas que escoges, cada una con su límite o deducible.'],
    html: function () {
      return h.steps([
        { icon: 'balance-scale', c: 'red', h: ['Liability (required)', 'Responsabilidad civil (obligatoria)'], d: ['Harm you cause to others', 'El daño que causas a otros'] },
        { icon: 'automobile', c: 'blue', h: ['Collision', 'Colisión'], d: ['Your car after a crash', 'Tu carro después de un choque'] },
        { icon: 'cloud-with-rain', c: 'sky', h: ['Comprehensive', 'Amplia'], d: ['Theft, hail, flood, a deer', 'Robo, granizo, inundación, un venado'] },
        { icon: 'shield', c: 'green', h: ['UM/UIM', 'UM/UIM'], d: ['The at-fault driver can’t pay', 'El culpable no puede pagar'] },
        { icon: 'heart-hands', c: 'pink', h: ['PIP', 'PIP'], d: ['Medical bills and part of lost income', 'Cuentas médicas y parte del ingreso perdido'] },
        { icon: 'ambulance', c: 'orange', h: ['MedPay', 'MedPay'], d: ['Medical and funeral bills', 'Cuentas médicas y de funeral'] },
        { icon: 'wrench', c: 'olive', h: ['Towing and labor', 'Remolque y mano de obra'], d: ['Tow, flat tire, dead battery', 'Remolque, llanta ponchada, batería muerta'] },
        { icon: 'counterclockwise-arrows-button', c: 'teal', h: ['Rental reimbursement', 'Reembolso de renta'], d: ['A rental while yours is repaired', 'Un carro rentado mientras reparan el tuyo'] }
      ]);
    }
  });

  GLFigures.define('p3-three-papers', {
    caption: ['Every car on a Texas road needs all three. Mistakes with them cost real money.',
              'Todo carro en un camino de Texas necesita los tres. Los errores con ellos cuestan dinero de verdad.'],
    html: function () {
      return h.grid([
        { icon: 'page-facing-up', c: 'blue', h: ['Title', 'Título'], d: ['Proves who owns the car', 'Prueba quién es el dueño del carro'] },
        { icon: 'clipboard', c: 'orange', h: ['Registration', 'Registro'], d: ['Lets the car use public roads', 'Le permite al carro usar los caminos públicos'] },
        { icon: 'shield', c: 'green', h: ['Proof of insurance', 'Prueba de seguro'], d: ['Shows you have liability coverage', 'Muestra que tienes la cobertura obligatoria'] }
      ]);
    }
  });

  GLFigures.define('p3-one-sticker', {
    caption: ['In 18 counties, gasoline vehicles from 2 through 24 years old need an emissions test before registration. The registration sticker is the only one on your windshield.',
              'En 18 condados, los vehículos de gasolina de 2 a 24 años necesitan una prueba de emisiones antes del registro. La calcomanía de registro es la única en tu parabrisas.'],
    html: function () {
      var vb = [160, 110];
      return h.cards([
        { vb: vb, h: ['1. Pass the emissions test', '1. Pasa la prueba de emisiones'], d: ['At a licensed station', 'En una estación con licencia'], g: function () {
          return R(0, 96, 160, 10, 'f-road') + side(46, 97, 'f-car', 0.95) + R(4, 44, 26, 52, 'f-housing', 4) + R(8, 50, 18, 14, 'f-lgreen', 2) + '<polyline points="30,78 38,78 46,88" class="f-post"/>'; } },
        { vb: vb, h: ['2. Renew the registration', '2. Renueva el registro'], d: ['Online, by mail, or at the county tax office', 'En línea, por correo o en la oficina de impuestos del condado'], g: function () {
          return R(44, 6, 72, 94, 'f-white f-sign-edge', 4) + R(54, 18, 52, 8, 'f-acc', 2) + R(54, 36, 52, 5, 'f-car') + R(54, 48, 52, 5, 'f-car') + R(54, 60, 36, 5, 'f-car') + tick(98, 82); } },
        { vb: vb, h: ['One sticker', 'Una sola calcomanía'], d: ['Inside the windshield', 'Por dentro del parabrisas'], g: function () {
          return Poly('26,14 134,14 156,92 4,92', 'f-glass-outline') + Ln(62, 92, 104, 60, 'f-post') + R(18, 58, 26, 28, 'f-blue', 2) + R(22, 63, 18, 5, 'f-white') + R(22, 72, 18, 9, 'f-white'); } }
      ], 'three');
    }
  });

  GLFigures.define('p3-late-title', {
    label: ['The late title penalty starts at $25 and grows by $25 every additional 30 days, up to $250.',
            'La multa por título tardío empieza en $25 y sube $25 cada 30 días adicionales, hasta $250.'],
    caption: ['You have 30 days from the sale. Go to the county tax office with the signed title, Form 130-U signed by both of you, proof of insurance, and an ID.',
              'Tienes 30 días desde la venta. Ve a la oficina de impuestos del condado con el título firmado, el Formulario 130-U firmado por los dos, prueba de seguro y una identificación.'],
    w: 480, h: 232,
    draw: function () {
      var o = Ln(8, 196, 472, 196, 'f-axis') + R(8, 188, 70, 8, 'f-lgreen') + T(8, 112, t(['First', '30 days:', 'no penalty'], ['Primeros', '30 días:', 'sin multa']), 'f-t f-tb', 'start');
      for (var i = 1; i <= 10; i++) o += R(62 + i * 38, 196 - i * 14.5, 31, i * 14.5, i < 10 ? 'f-z2' : 'f-z3', 2);
      return o + T(115, 174, '$25', 'f-t f-tb') + T(457, 40, '$250', 'f-t f-tb') +
        T(220, 50, t(['+ $25 for every', '30 more days'], ['+ $25 por cada', '30 días más']), 'f-t f-tb') +
        T(240, 220, t('Days after the sale', 'Días después de la venta'), 'f-t');
    }
  });

  GLFigures.define('p3-vin-match', {
    label: ['Compare the VIN on the title with the VIN on the dashboard and on the door frame.',
            'Compara el VIN del título con el VIN del tablero y el del marco de la puerta.'],
    caption: ['Compare all three numbers before any money changes hands. A flood-damaged, salvage, or stolen car can look perfect in a parking lot.',
              'Compara los tres números antes de que cambie de manos el dinero. Un carro inundado, de salvamento o robado puede verse perfecto en un estacionamiento.'],
    w: 480, h: 224,
    draw: function () {
      function tag(x, y) { return R(x - 19, y - 11, 38, 22, 'f-yellow f-edge', 4) + T(x, y + 5, 'VIN', 'f-sign-t'); }
      return R(0, 198, 330, 12, 'f-road') + side(16, 200, 'f-car', 2.6) + R(174, 92, 5, 88, 'f-ink', 2) +
        R(354, 66, 116, 144, 'f-white f-sign-edge', 5) + T(412, 92, t('TITLE', 'TÍTULO'), 'f-t f-tb') + tag(412, 120) +
        R(368, 146, 88, 6, 'f-car') + R(368, 162, 88, 6, 'f-car') + R(368, 178, 56, 6, 'f-car') +
        Ln(176, 134, 92, 44, 'f-axis') + Ln(246, 92, 262, 44, 'f-axis') + Ln(412, 64, 412, 44, 'f-axis') + tag(176, 146) + tag(246, 104) +
        T(82, 34, t('Door frame', 'Marco de la puerta'), 'f-t f-tb') + T(262, 34, t('Dashboard', 'Tablero'), 'f-t f-tb') + T(412, 34, t('Title', 'Título'), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-right-pressure', {
    caption: ['Inflate to the door-jamb number and check it while the tires are cold. The number on the tire is its maximum, not the recommendation.',
              'Infla al número del marco de la puerta y revísalo con las llantas frías. El número de la llanta es su máximo, no la recomendación.'],
    html: function () {
      var vb = [200, 140];
      return h.cards([
        { vb: vb, h: ['Sticker in the door jamb', 'Calcomanía en el marco de la puerta'], d: ['The right pressure for your car', 'La presión correcta para tu carro'], g: function () {
          return R(34, 0, 124, 140, 'f-car', 8) + R(46, 0, 8, 140, 'f-shoulder') + R(68, 30, 76, 78, 'f-white f-sign-edge', 5) + R(76, 40, 60, 14, 'f-yellow', 2) +
            T(106, 76, 'PSI', 'f-sign-n2') + R(80, 86, 52, 5, 'f-car') + R(80, 96, 40, 5, 'f-car') + tick(178, 20); } },
        { vb: vb, h: ['Number on the tire', 'Número en la llanta'], d: ['The maximum, not your target', 'El máximo, no el que necesitas'], g: function () {
          return C(100, 70, 68, 'f-tire') + C(100, 70, 36, 'f-car') + C(100, 70, 9, 'f-ink') + T(100, 26, 'MAX PSI', 'f-sign-inv2') + cross(178, 20); } }
      ], 'two');
    }
  });

  GLFigures.define('p3-dipstick', {
    label: ['An oil dipstick with two marks; the oil line is between them.', 'Una varilla medidora de aceite con dos marcas; el aceite llega entre las dos.'],
    caption: ['Park level, turn the engine off, and wait a minute. Pull the dipstick, wipe it, push it all the way in, and pull it again to read the level.',
              'Estaciona en plano, apaga el motor y espera un minuto. Saca la varilla, límpiala, métela por completo y sácala otra vez para leer el nivel.'],
    w: 480, h: 164,
    draw: function () {
      return C(34, 84, 22, 'f-yellow') + C(34, 84, 11, 'f-ground') + R(54, 79, 180, 10, 'f-shoulder') + R(230, 70, 236, 28, 'f-trailer', 6) +
        R(348, 72, 116, 24, 'f-liquor', 4) + Ln(290, 62, 290, 106, 'f-brk') + Ln(420, 62, 420, 106, 'f-brk') +
        Ln(348, 46, 348, 70, 'f-ray') + T(348, 20, t(['Oil between', 'the two marks'], ['Aceite entre', 'las dos marcas']), 'f-t f-tb') +
        T(290, 128, t(['Upper', 'mark'], ['Marca', 'de arriba']), 'f-t') + T(420, 128, t(['Lower', 'mark'], ['Marca', 'de abajo']), 'f-t') +
        T(12, 134, t('Dipstick', 'Varilla medidora'), 'f-t', 'start');
    }
  });

  GLFigures.define('p3-dash-lights', {
    caption: ['Amber asks, red demands. A red oil-pressure light can mean the engine is losing lubrication, and even 30 more seconds of driving can ruin it.',
              'El ámbar pide, el rojo exige. Una luz roja de presión de aceite puede significar que el motor pierde lubricación, y manejar aunque sean 30 segundos más puede arruinarlo.'],
    html: function () {
      function engine(cls) { return Poly('34,44 46,44 46,36 40,36 40,30 64,30 64,36 58,36 58,44 74,44 82,52 88,52 88,46 94,46 94,74 88,74 88,68 82,68 74,76 48,76 40,66 34,66 34,60 28,60 28,70 22,70 22,42 28,42 28,50 34,50', cls); }
      var vb = [120, 106];
      return h.cards([
        { vb: vb, h: ['Solid amber', 'Ámbar fija'], d: ['Drive gently and get it checked soon', 'Maneja suave y llévalo a revisar pronto'], g: function () { return R(4, 4, 112, 98, 'f-housing', 14) + engine('f-yellow'); } },
        { vb: vb, h: ['Flashing amber check engine', 'Check engine ámbar parpadeante'], d: ['Slow down and stop driving as soon as it’s safe', 'Baja la velocidad y deja de manejar en cuanto sea seguro'], g: function () {
          return R(4, 4, 112, 98, 'f-housing', 14) + engine('f-yellow') + Ln(60, 10, 60, 20, 'f-ray') + Ln(24, 18, 31, 27, 'f-ray') + Ln(96, 18, 89, 27, 'f-ray') + Ln(60, 86, 60, 96, 'f-ray') + Ln(24, 90, 31, 81, 'f-ray') + Ln(96, 90, 89, 81, 'f-ray'); } },
        { vb: vb, h: ['Red light', 'Luz roja'], d: ['Stop the car safely as soon as you possibly can', 'Para el carro de forma segura lo antes posible'], g: function () {
          return R(4, 4, 112, 98, 'f-housing', 14) + P('M60 18 Q84 52 84 66 a24 24 0 0 1 -48 0 Q36 52 60 18 Z', 'f-red') + T(60, 74, '!', 'f-sign-inv'); } }
      ], 'three');
    }
  });

  GLFigures.define('p3-penny-test', {
    caption: ['Put a penny in the tread groove with Lincoln’s head upside down and facing you. Texas requires at least 2/32 of an inch of tread.',
              'Mete un centavo (penny) en la ranura del dibujo con la cabeza de Lincoln hacia abajo y viéndote a ti. Texas exige por lo menos 2/32 de pulgada de dibujo.'],
    html: function () {
      // Penny upside down: shoulders at the top, top of the head at the bottom.
      function penny() {
        return C(80, 64, 42, 'f-orange') + C(80, 64, 38, 'f-sign-inline-dark') + P('M54 38 Q80 24 106 38 L96 50 Q88 56 88 62 L72 62 Q72 54 62 50 Z', 'f-liquor') +
          P('M66 60 L94 60 Q98 72 94 86 Q88 98 78 98 Q66 96 65 84 L60 76 L66 70 Z', 'f-liquor');
      }
      function tread(top) {
        var o = R(0, 106, 160, 22, 'f-tire', 3);
        for (var x = 0; x < 160; x += 32) o += R(x + 1, top, 30, 110 - top, 'f-tire', 2);
        return o;
      }
      var vb = [160, 128];
      return h.cards([
        { vb: vb, h: ['Top of the head is hidden', 'No ves la parte de arriba'], d: ['There is enough tread', 'Hay suficiente dibujo'], g: function () { return penny() + tread(82) + tick(146, 18); } },
        { vb: vb, h: ['You see the top of the head', 'Ves la parte de arriba de la cabeza'], d: ['Replace the tire', 'Cambia la llanta'], g: function () { return penny() + tread(103) + cross(146, 18); } }
      ], 'two');
    }
  });

  GLFigures.define('p3-puddles', {
    caption: ['The color of a puddle under the car tells you what to check. Clear water near the front passenger side on a hot day is normal.',
              'El color de un charco debajo del carro te dice qué revisar. El agua clara cerca del lado del pasajero de adelante en un día caluroso es normal.'],
    html: function () {
      function puddle(cls) { return P('M60 0 Q68 12 68 16 a8 8 0 0 1 -16 0 Q52 12 60 0 Z', cls) + P('M14 46 Q18 30 46 34 Q66 24 88 34 Q112 36 106 48 Q94 60 62 56 Q26 62 14 46 Z', cls); }
      var vb = [120, 66];
      return h.cards([
        { vb: vb, h: ['Green, orange, or pink', 'Verde, anaranjado o rosa'], d: ['Usually coolant', 'Suele ser anticongelante'], g: function () { return puddle('f-green'); } },
        { vb: vb, h: ['Red', 'Rojo'], d: ['Often transmission or power-steering fluid', 'Muchas veces fluido de transmisión o de dirección hidráulica'], g: function () { return puddle('f-red'); } },
        { vb: vb, h: ['Brown or black', 'Café o negro'], d: ['Usually engine oil', 'Suele ser aceite del motor'], g: function () { return puddle('f-liquor'); } },
        { vb: vb, h: ['Clear water', 'Agua clara'], d: ['Normal: from the air conditioner', 'Normal: del aire acondicionado'], g: function () { return puddle('f-glass-outline'); } }
      ], 'four');
    }
  });

  GLFigures.define('p3-trip-plan', {
    caption: ['A plan means fewer last-second lane changes, no rush, and no surprise closures. Under 18, let a passenger navigate, or pull over and park to change the route.',
              'Con un plan haces menos cambios de carril de último segundo, sin prisa y sin cierres sorpresa. Si eres menor de 18, deja que un pasajero te guíe, u oríllate y estaciónate para cambiar la ruta.'],
    html: function () {
      return h.steps([
        { icon: 'world-map', c: 'blue', h: ['Pick a route and a backup', 'Escoge una ruta y otra de respaldo'], d: ['Check DriveTexas.org for work, closures, and flooding', 'Revisa obras, cierres e inundaciones en DriveTexas.org'] },
        { icon: 'sun', c: 'orange', h: ['Choose when to go', 'Escoge a qué hora salir'], d: ['Daylight, good weather, 15 minutes early', 'De día, con buen clima y 15 minutos antes'] },
        { icon: 'wrench', c: 'olive', h: ['Prepare the car the day before', 'Prepara el carro un día antes'], d: ['Tires, oil, coolant, lights, wipers, full tank', 'Llantas, aceite, anticongelante, luces, limpiaparabrisas, tanque lleno'] },
        { icon: 'light-bulb', c: 'gold', h: ['Pack an emergency kit', 'Empaca un equipo de emergencia'], d: ['Water, charger, flashlight, first aid, jumper cables', 'Agua, cargador, linterna, botiquín, cables para pasar corriente'] },
        { icon: 'megaphone', c: 'green', h: ['Share your plan', 'Comparte tu plan'], d: ['Your route, when you leave, and when you expect to arrive', 'Tu ruta, a qué hora sales y cuándo esperas llegar'] }
      ]);
    }
  });

  GLFigures.define('p3-rest-stops', {
    label: ['A driving day of at most eight hours with a stop at least every two hours.',
            'Un día de manejo de ocho horas como máximo, con una parada por lo menos cada dos horas.'],
    caption: ['Stop at least every two hours or 100 miles, and drive no more than eight hours in a day. Green car = you.',
              'Para por lo menos cada dos horas o 100 millas, y no manejes más de ocho horas en un día. Carro verde = tú.'],
    w: 480, h: 160,
    draw: function () {
      var o = R(0, 70, 480, 54, 'f-road') + Ln(0, 97, 480, 97, 'f-wl f-dash') + car(30, 97, 90, 'f-you');
      [2, 4, 6].forEach(function (n) {
        var x = 32 + n * 50;
        o += R(x - 15, 30, 30, 30, 'f-blue', 6) + T(x, 52, 'P', 'f-sign-inv') + Ln(x, 60, x, 124, 'f-mark') + T(x, 146, n + ' h', 'f-t f-tb');
      });
      return o + Ln(432, 64, 432, 124, 'f-stopbar') + T(432, 146, '8 h', 'f-t f-tb f-danger') +
        T(232, 18, t('Stop and rest', 'Para y descansa'), 'f-t f-tb') + T(432, 34, t(['Done for', 'the day'], ['Fin', 'del día']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-used-car-checks', {
    caption: ['If the title is in someone else’s name, walk away. You will likely end up with a car you can’t register.',
              'Si el título está a nombre de otra persona, vete. Lo más probable es que termines con un carro que no puedes registrar.'],
    html: function () {
      return h.steps([
        { icon: 'clipboard', c: 'blue', h: ['Run the VIN', 'Corre el VIN'], d: ['Look for salvage, flood, odometer rollback, and hidden wrecks', 'Busca salvamento, inundación, odómetro alterado y choques no declarados'] },
        { icon: 'wrench', c: 'orange', h: ['Pay an independent mechanic', 'Págale a un mecánico independiente'], d: ['$100 to $150 before you buy', 'De $100 a $150 antes de comprar'] },
        { icon: 'identification-card', c: 'green', h: ['Check the seller', 'Revisa al vendedor'], d: ['The signed title must be in the seller’s name', 'El título firmado debe estar a nombre del vendedor'] }
      ]);
    }
  });

  GLFigures.define('p3-lemon-law', {
    caption: ['The Texas Lemon Law covers new vehicles with defects that seriously affect use, value, or safety. Any one of these three is enough. It does not cover used cars.',
              'La Ley del Limón de Texas cubre vehículos nuevos con defectos que afectan seriamente el uso, el valor o la seguridad. Basta con uno de estos tres casos. No cubre carros usados.'],
    html: function () {
      return h.stats([
        { v: '4', h: ['repair attempts for the same defect', 'intentos de reparar el mismo defecto'], d: ['In the first 24 months or 24,000 miles', 'En los primeros 24 meses o 24,000 millas'] },
        { v: '2', h: ['attempts for a serious safety defect', 'intentos por un defecto serio de seguridad'] },
        { v: ['30 days', '30 días'], h: ['out of service for repair', 'fuera de servicio por reparación'] }
      ]);
    }
  });

  GLFigures.define('p3-loan-cost', {
    label: ['The same $12,000 loan for 60 months: at 7 percent you repay about $14,257; at 24 percent about $20,713.',
            'El mismo préstamo de $12,000 a 60 meses: al 7 por ciento pagas unos $14,257; al 24 por ciento, unos $20,713.'],
    caption: ['The same $12,000 for 60 months costs about $2,257 in interest at 7% and about $8,700 at 24%. Look at the total of payments, not just the monthly number.',
              'Los mismos $12,000 a 60 meses cuestan unos $2,257 de intereses al 7% y cerca de $8,700 al 24%. Fíjate en el total de pagos, no solo en la cantidad mensual.'],
    w: 480, h: 206,
    draw: function () {
      var k = 0.0178;
      function row(y, label, interest, total) {
        return T(6, y, label, 'f-t f-tb', 'start') + R(6, y + 12, 12000 * k, 40, 'f-lgreen') + R(6 + 12000 * k, y + 12, interest * k, 40, 'f-brake') +
          T(6 + 6000 * k, y + 38, '$12,000', 'f-t f-tb') + T(6 + (12000 + interest) * k + 10, y + 38, total, 'f-t f-tb', 'start');
      }
      return R(6, 6, 16, 16, 'f-lgreen') + T(28, 19, t('What you borrow', 'Lo que pides prestado'), 'f-t', 'start') + R(246, 6, 16, 16, 'f-brake') + T(268, 19, t('Interest', 'Intereses'), 'f-t', 'start') +
        row(56, t('Credit union, 7%: about $238 a month', 'Cooperativa de crédito, 7%: unos $238 al mes'), 2257, '≈ $14,257') +
        row(144, t('Buy here, pay here, 24%: about $345 a month', 'Compra aquí, paga aquí, 24%: unos $345 al mes'), 8713, '≈ $20,713');
    }
  });

  GLFigures.define('p3-title-brands', {
    caption: ['Check the title brand before you commit. A rebuilt car can be fine, but it is worth much less and needs an extra-careful inspection.',
              'Revisa la marca del título antes de comprometerte. Un carro reconstruido puede estar bien, pero vale mucho menos y necesita una inspección extra cuidadosa.'],
    html: function () {
      function doc(word, mark) {
        return R(22, 4, 116, 112, 'f-white f-sign-edge', 5) + R(34, 16, 60, 7, 'f-acc', 2) + R(34, 32, 92, 5, 'f-car') + R(34, 43, 92, 5, 'f-car') +
          R(27, 58, 106, 22, 'f-yellow', 3) + T(80, 73, word, 'f-sign-s') + mark;
      }
      var vb = [160, 120];
      return h.cards([
        { vb: vb, h: ['Salvage', 'De salvamento'], d: ['Total loss: no driving until it is repaired and retitled', 'Pérdida total: no se maneja hasta repararlo y cambiarle el título'], g: function () { return doc('SALVAGE', cross(80, 98)); } },
        { vb: vb, h: ['Rebuilt Salvage', 'Reconstruido'], d: ['Repaired: can be registered and driven', 'Reparado: se puede registrar y manejar'], g: function () { return doc('REBUILT SALVAGE', tick(80, 98)); } },
        { vb: vb, h: ['Nonrepairable', 'No reparable'], d: ['Can never legally be driven again', 'Nunca más se puede manejar legalmente'], g: function () { return doc('NONREPAIRABLE', cross(80, 98)); } }
      ], 'three');
    }
  });

  // ==================== Module 9 ====================

  GLFigures.define('p3-signal-100-feet', {
    label: ['Your turn signal comes on at least 100 feet before a right turn on a residential street.',
            'Tu direccional se prende por lo menos 100 pies antes de una vuelta a la derecha en una calle residencial.'],
    caption: ['Signal before every turn and every lane change: at least 100 feet ahead on a residential street, and earlier at highway speed. Green car = you.',
              'Señala antes de cada vuelta y cada cambio de carril: por lo menos 100 pies antes en una calle residencial, y con más anticipación a velocidad de carretera. Carro verde = tú.'],
    w: 480, h: 250,
    draw: function () {
      return R(340, 60, 110, 190, 'f-road') + R(0, 60, 480, 110, 'f-road') + Ln(0, 115, 340, 115, 'f-yl f-dash') + Ln(450, 115, 480, 115, 'f-yl f-dash') + Ln(395, 170, 395, 250, 'f-yl f-dash') +
        car(62, 144, 90, 'f-you') + C(82, 155, 4, 'f-yellow') + C(42, 155, 4, 'f-yellow') + rays(82, 155, 7, 13, 'f-ray') +
        P('M96 144 H330 Q367 146 367 196', 'f-path f-dash') + head(367, 210, 90) +
        bracket(86, 338, 192, t('At least 100 feet', 'Por lo menos 100 pies')) +
        T(4, 34, t('Signal on before this point', 'Direccional prendida desde aquí'), 'f-t f-tb', 'start') + Ln(62, 42, 62, 124, 'f-axis');
    }
  });

  GLFigures.define('p3-yield-to-siren', {
    label: ['An ambulance comes up behind you. You are stopped at the right edge of the road, clear of the intersection.',
            'Una ambulancia viene detrás de ti. Estás detenido en el borde derecho del camino, fuera de la intersección.'],
    caption: ['Pull as close as you safely can to the right edge, clear of any intersection, and stop until the emergency vehicle has passed. Green car = you.',
              'Oríllate lo más que puedas con seguridad hacia el borde derecho, fuera de cualquier intersección, y detente hasta que pase el vehículo de emergencia. Carro verde = tú.'],
    w: 480, h: 256,
    draw: function () {
      var amb = g(80, 152, 1, 90, R(-17, -36, 34, 72, 'f-white f-edge', 5) + R(-13, -30, 26, 10, 'f-glass', 2) + R(-4, 2, 8, 24, 'f-red') + R(-12, 10, 24, 8, 'f-red') + C(-9, -14, 4, 'f-red') + C(9, -14, 4, 'f-blue'));
      return R(390, 0, 76, 256, 'f-road') + R(0, 46, 480, 162, 'f-road') + Ln(0, 124, 390, 124, 'f-yl') + Ln(0, 130, 390, 130, 'f-yl') + Ln(0, 205, 390, 205, 'f-wl') + Ln(0, 49, 390, 49, 'f-wl') +
        P('M124 152 H342', 'f-path f-path-ink f-dash') + head(356, 152, 0, 'f-head-car') + amb +
        car(260, 187, 90, 'f-you') +
        T(4, 32, t('Siren or flashing lights', 'Sirena o luces intermitentes'), 'f-t f-tb', 'start') +
        T(260, 234, t('Right edge, stopped', 'Borde derecho, detenido'), 'f-t f-tb') +
        T(428, 78, t(['Keep', 'this', 'clear'], ['Deja', 'esto', 'libre']), 'f-t f-tb f-on-road');
    }
  });

  GLFigures.define('p3-no-parking', {
    label: ['No parking within 15 feet of a fire hydrant, 20 feet of a crosswalk at an intersection, 30 feet of a stop sign or signal, or 50 feet of the nearest rail.',
            'No te estaciones a menos de 15 pies de un hidrante, 20 pies de un cruce peatonal en una intersección, 30 pies de un alto o semáforo, ni 50 pies del riel más cercano.'],
    caption: ['Keep the red space empty. You also may not park on a sidewalk, in an intersection, in a crosswalk, or in front of a driveway.',
              'Deja libre el espacio rojo. Tampoco puedes estacionarte en una banqueta, en una intersección, en un cruce peatonal ni frente a una entrada de cochera.'],
    w: 480, h: 318,
    draw: function () {
      function row(i, ft, label, icon) {
        var y = 24 + i * 76, w = ft * 6.4;
        return T(4, y, label, 'f-t f-tb', 'start') + R(0, y + 8, 480, 40, 'f-road') + icon(28, y + 28) + R(54, y + 12, w, 32, 'f-zone', 3) + car(54 + w + 28, y + 28, -90, 'f-car');
      }
      return row(0, 15, t('15 ft: fire hydrant', '15 pies: hidrante'), function (x, y) {
          return R(x - 9, y - 10, 18, 26, 'f-red', 4) + R(x - 15, y - 2, 30, 9, 'f-red', 3) + C(x, y - 10, 7, 'f-red') + C(x, y + 2, 4, 'f-yellow'); }) +
        row(1, 20, t('20 ft: crosswalk at an intersection', '20 pies: cruce peatonal en una intersección'), function (x, y) {
          return R(x - 16, y - 18, 34, 6, 'f-zebra') + R(x - 16, y - 8, 34, 6, 'f-zebra') + R(x - 16, y + 2, 34, 6, 'f-zebra') + R(x - 16, y + 12, 34, 6, 'f-zebra'); }) +
        row(2, 30, t('30 ft: stop sign or traffic signal', '30 pies: letrero de alto o semáforo'), function (x, y) {
          return g(x, y, 0.42, 0, h.octagon(0, 0, 44, 'f-red') + h.octagon(0, 0, 39, 'f-sign-inline') + T(0, 8, 'STOP', 'f-sign-inv')); }) +
        row(3, 50, t('50 ft: nearest rail of a crossing', '50 pies: riel más cercano de un cruce de tren'), function (x, y) {
          return R(x - 18, y - 16, 36, 5, 'f-sand') + R(x - 18, y - 3, 36, 5, 'f-sand') + R(x - 18, y + 10, 36, 5, 'f-sand') + Ln(x - 10, y - 20, x - 10, y + 20, 'f-sign-inline') + Ln(x + 10, y - 20, x + 10, y + 20, 'f-sign-inline'); });
    }
  });

  GLFigures.define('p3-five-seconds-blind', {
    label: ['Five seconds at 55 mph covers the length of a football field.', 'Cinco segundos a 55 mph cubren el largo de un campo de fútbol americano.'],
    caption: ['Sending or reading a text takes your eyes off the road for about five seconds. At 55 mph you travel a football field essentially blind. Green car = you.',
              'Mandar o leer un texto te quita los ojos del camino unos cinco segundos. A 55 mph recorres un campo de fútbol americano prácticamente a ciegas. Carro verde = tú.'],
    w: 480, h: 232,
    draw: function () {
      var f = R(56, 100, 380, 84, 'f-green', 4);
      for (var i = 0; i <= 10; i++) f += Ln(80 + i * 33.2, 100, 80 + i * 33.2, 184, 'f-wl');
      return R(0, 36, 480, 52, 'f-road') + Ln(0, 39, 480, 39, 'f-wl') + Ln(0, 85, 480, 85, 'f-wl') + car(30, 62, 90, 'f-you') +
        P('M62 62 H420', 'f-path f-danger-s f-dash') + head(436, 62, 0, 'f-danger', 14) + f + bracket(56, 436, 198, t('The length of a football field', 'El largo de un campo de fútbol americano')) +
        T(240, 22, t('5 seconds at 55 mph, eyes on the phone', '5 segundos a 55 mph, viendo el teléfono'), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-unmarked-crosswalk', {
    label: ['At a corner without painted lines, a pedestrian crosses along the line of the sidewalks while your car waits.',
            'En una esquina sin líneas pintadas, un peatón cruza siguiendo la línea de las banquetas mientras tu carro espera.'],
    caption: ['At basically any intersection, a legal crosswalk joins the sidewalks across the road, painted or not. The dashed lines here show where it is. A pedestrian in it has the right-of-way. Green car = you.',
              'En básicamente cualquier intersección, un cruce peatonal legal une las banquetas de un lado a otro del camino, esté pintado o no. Aquí las líneas punteadas muestran dónde está. El peatón que va en él tiene el derecho de paso. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      var zebra = '';
      for (var x = 193; x < 288; x += 12) zebra += R(x, 98, 6, 26, 'f-zebra');
      function walk(px, py, w2, h2) { return R(px, py, w2, h2, 'f-white'); }
      return h.xroads(false) + R(236, 94, 8, 40, 'f-road') + R(236, 226, 8, 42, 'f-road') +
        walk(0, 98, 182, 26) + walk(298, 98, 182, 26) + walk(0, 238, 182, 26) + walk(298, 238, 182, 26) +
        walk(156, 0, 26, 98) + walk(298, 0, 26, 98) + walk(156, 264, 26, 96) + walk(298, 264, 26, 96) +
        zebra + Ln(192, 238, 290, 238, 'f-wl f-dash') + Ln(192, 264, 290, 264, 'f-wl f-dash') +
        person(214, 250, 'f-ped') + arrow(228, 251, 276, 251) + car(265, 316, 0, 'f-you') +
        T(404, 46, t(['Painted', 'crosswalk'], ['Cruce', 'pintado']), 'f-t') +
        T(404, 296, t(['No painted lines,', 'still a crosswalk'], ['Sin pintar,', 'también es cruce']), 'f-t f-tb') +
        T(76, 296, t(['Stop and let', 'them cross'], ['Detente y', 'deja cruzar']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-adult-phone-defenses', {
    caption: ['Friends 18 and older have a legal defense for some of these. Until you turn 18, the only exception is calling for help in an emergency.',
              'Tus amigos de 18 o más tienen una defensa legal para algunos de estos usos. Hasta que cumplas 18, la única excepción es pedir ayuda en una emergencia.'],
    html: function () {
      return h.grid([
        { icon: 'speaker-high-volume', c: 'blue', h: ['Hands-free device', 'Manos libres'], d: ['18+: a defense. Under 18: no', '18+: hay defensa. Menor de 18: no'] },
        { icon: 'world-map', c: 'teal', h: ['GPS navigation', 'Navegación GPS'], d: ['18+: a defense. Under 18: no', '18+: hay defensa. Menor de 18: no'] },
        { icon: 'play-button', c: 'purple', h: ['Starting music', 'Poner música'], d: ['18+: a defense. Under 18: no', '18+: hay defensa. Menor de 18: no'] },
        { icon: 'ambulance', c: 'green', h: ['Calling for emergency help', 'Pedir ayuda de emergencia'], d: ['Allowed at any age', 'Permitido a cualquier edad'] }
      ]);
    }
  });

  GLFigures.define('p3-gdl-steps', {
    label: ['Three steps up: learner license from 15, provisional license from 16, unrestricted license at 18.',
            'Tres escalones: permiso de aprendizaje desde los 15, licencia provisional desde los 16, licencia sin restricciones a los 18.'],
    caption: ['Each phase lets you build skill before the next one. You must hold the learner license at least six months and be at least 16 before the road test.',
              'Cada fase te deja practicar antes de pasar a la siguiente. Debes tener el permiso por lo menos seis meses y 16 años cumplidos antes del examen de manejo.'],
    w: 480, h: 290,
    draw: function () {
      return R(4, 150, 154, 136, 'f-view', 8) + R(163, 110, 154, 176, 'f-view', 8) + R(322, 70, 154, 216, 'f-view', 8) +
        side(26, 151, 'f-you', 1) + side(185, 111, 'f-you', 1) + side(344, 71, 'f-you', 1) +
        T(81, 178, '15+', 'f-sign-n2') + T(240, 138, '16+', 'f-sign-n2') + T(399, 98, '18', 'f-sign-n2') +
        T(81, 204, t(['Learner license:', 'licensed adult in', 'the front seat'], ['Permiso:', 'adulto con licencia', 'en el asiento', 'delantero']), 'f-t') +
        T(240, 166, t(['Provisional license:', 'drive on your own,', 'with curfew,', 'passenger, and', 'phone limits'], ['Provisional:', 'manejas solo, con', 'límites de horario,', 'pasajeros y', 'teléfono']), 'f-t') +
        T(399, 126, t(['Unrestricted:', 'the under-18', 'limits end'], ['Sin restricciones:', 'terminan los', 'límites para', 'menores de 18']), 'f-t');
    }
  });

  GLFigures.define('p3-learner-front-seat', {
    label: ['Car from above: you are in the driver’s seat and the licensed adult is in the front passenger seat.',
            'Carro visto desde arriba: tú vas en el asiento del conductor y el adulto con licencia va en el asiento del pasajero de adelante.'],
    caption: ['With a learner license, this adult must be in the front passenger seat every time the car moves: not in the back, not in another car, not by phone.',
              'Con un permiso de aprendizaje, este adulto debe ir en el asiento del pasajero de adelante cada vez que el carro se mueve: no atrás, no en otro carro, no por teléfono.'],
    w: 480, h: 250,
    draw: function () {
      return cabin(170, 10, sit(40, 108, 'f-you') + sit(100, 108, 'f-orange') + cross(70, 166)) +
        Ln(190, 116, 148, 116, 'f-axis') + T(140, 121, t('You', 'Tú'), 'f-t f-tb', 'end') +
        Ln(290, 114, 318, 100, 'f-axis') + T(324, 72, t(['Licensed adult,', '21 or older,', 'licensed 1+ year,', 'awake and sober'], ['Adulto, 21 o más,', 'licencia por 1 año', 'o más, despierto', 'y sobrio']), 'f-t f-tb', 'start') +
        Ln(230, 176, 148, 176, 'f-axis') + T(140, 172, t(['Not from', 'the back seat'], ['No desde el', 'asiento de atrás']), 'f-t', 'end');
    }
  });

  GLFigures.define('p3-44-hours', {
    label: ['44 hours in the car: 7 of instruction, 7 of observation, 30 of supervised practice with at least 10 at night.',
            '44 horas en el carro: 7 de instrucción, 7 de observación y 30 de práctica supervisada, por lo menos 10 de noche.'],
    caption: ['In the Parent-Taught program you complete 44 hours in the car. At least 10 of the 30 practice hours must be at night.',
              'En el programa impartido por los padres completas 44 horas en el carro. Por lo menos 10 de las 30 horas de práctica deben ser de noche.'],
    w: 480, h: 186,
    draw: function () {
      var x0 = 8, k = 10.5, a = x0 + 7 * k, b = x0 + 14 * k, n = x0 + 34 * k;
      return R(x0, 66, 7 * k, 50, 'f-react') + R(a, 66, 7 * k, 50, 'f-z2') + R(b, 66, 20 * k, 50, 'f-lgreen') + R(n, 66, 10 * k, 50, 'f-housing') +
        T(x0 + 3.5 * k, 97, '7 h', 'f-t f-tb') + T(a + 3.5 * k, 97, '7 h', 'f-t f-tb') +
        T(n + 5 * k, 88, t(['10 h or more', 'at night'], ['10 h o más', 'de noche']), 'f-t f-tb f-on-dark') +
        T(x0, 20, t(['Behind-the-wheel', 'instruction'], ['Instrucción', 'al volante']), 'f-t', 'start') + Ln(x0 + 3.5 * k, 46, x0 + 3.5 * k, 64, 'f-axis') +
        T(a + 3.5 * k, 150, t(['In-car', 'observation'], ['Observación', 'en el carro']), 'f-t') + Ln(a + 3.5 * k, 118, a + 3.5 * k, 134, 'f-axis') +
        bracket(b + 22, x0 + 44 * k, 134, t('Supervised practice: 30 h', 'Práctica supervisada: 30 h'));
    }
  });

  GLFigures.define('p3-curfew-hours', {
    label: ['Until you turn 18, no driving between midnight and 5 a.m. except for work, a school activity, or a medical emergency.',
            'Hasta que cumplas 18, no manejes entre la medianoche y las 5 a.m., salvo por trabajo, una actividad escolar o una emergencia médica.'],
    caption: ['Late-night driving mixes tired drivers, lower visibility, and more impaired drivers: the deadliest hours for a new driver.',
              'De madrugada se juntan el cansancio, la menor visibilidad y más conductores intoxicados: las horas más mortales para un conductor nuevo.'],
    w: 480, h: 196,
    draw: function () {
      var x0 = 16, k = 18.6;
      function lab(hr, s, a, dx) { return Ln(x0 + hr * k, 102, x0 + hr * k, 110, 'f-axis') + T(x0 + hr * k + (dx || 0), 128, s, 'f-t', a); }
      return R(x0, 52, 24 * k, 50, 'f-view', 4) + R(x0, 52, 5 * k, 50, 'f-housing', 4) + C(x0 + 46, 77, 13, 'f-yellow') + C(x0 + 53, 72, 12, 'f-housing') +
        C(x0 + 13 * k, 77, 11, 'f-yellow') + rays(x0 + 13 * k, 77, 15, 21, 'f-ray') +
        T(x0, 36, t('No driving', 'No manejes'), 'f-t f-tb f-danger', 'start') + T(x0 + 13 * k, 36, t('You may drive', 'Puedes manejar'), 'f-t f-tb') +
        lab(0, t('Midnight', 'Medianoche'), 'start', -12) + lab(5, '5 a.m.', 'middle', 16) + lab(12, t('Noon', 'Mediodía')) + lab(24, t('Midnight', 'Medianoche'), 'end', 8) +
        T(240, 162, t(['Exceptions: work, a school activity,', 'or a medical emergency'], ['Excepciones: trabajo, una actividad', 'escolar o una emergencia médica']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-one-passenger', {
    caption: ['Until you turn 18, you may carry no more than one passenger under 21 who isn’t immediate family. Green = you, orange = friends under 21.',
              'Hasta que cumplas 18, puedes llevar a no más de un pasajero menor de 21 que no sea de tu familia inmediata. Verde = tú, anaranjado = amigos menores de 21.'],
    html: function () {
      var vb = [200, 236];
      return h.cards([
        { vb: vb, h: ['One friend under 21', 'Un amigo menor de 21'], d: ['Allowed', 'Permitido'], g: function () { return cabin(30, 3, sit(40, 108, 'f-you') + sit(100, 108, 'f-orange')) + tick(186, 20); } },
        { vb: vb, h: ['Two or more friends under 21', 'Dos o más amigos menores de 21'], d: ['Not allowed', 'No permitido'], g: function () { return cabin(30, 3, sit(40, 108, 'f-you') + sit(100, 108, 'f-orange') + sit(42, 164, 'f-orange') + sit(98, 164, 'f-orange')) + cross(186, 20); } }
      ], 'two');
    }
  });

  GLFigures.define('p3-dps-papers', {
    caption: ['The VOE expires, so ask your school for a new one shortly before your DPS visit.',
              'El VOE tiene fecha de vencimiento, así que pide uno nuevo en tu escuela poco antes de tu cita en el DPS.'],
    html: function () {
      return h.grid([
        { icon: 'graduation-cap', c: 'blue', h: ['School proof', 'Prueba de la escuela'], d: ['VOE (Form DL-14A), diploma, or GED', 'VOE (Formulario DL-14A), diploma o GED'] },
        { icon: 'memo', c: 'green', h: ['Driver education papers', 'Papeles de educación vial'], d: ['Parent-Taught completion', 'Terminación del curso impartido por los padres'] },
        { icon: 'video-camera', c: 'orange', h: ['ITTD certificate', 'Certificado ITTD'], d: ['For the road test: from the last 90 days', 'Para el examen de manejo: de los últimos 90 días'] }
      ]);
    }
  });

  GLFigures.define('p3-default-limits', {
    caption: ['These limits apply when no other limit is posted. A missing sign never means “no limit.” If there is a sign, follow the sign.',
              'Estos límites aplican cuando no hay otro límite puesto. Que falte el letrero nunca significa “sin límite”. Si hay letrero, vale lo que diga.'],
    html: function () {
      var vb = [120, 108];
      function s(n) { return function () { return h.speedSign(n); }; }
      return h.cards([
        { vb: vb, h: ['Alley', 'Callejón'], g: s(15) },
        { vb: vb, h: ['Beach', 'Playa'], g: s(15) },
        { vb: vb, h: ['Urban district', 'Distrito urbano'], g: s(30) },
        { vb: vb, h: ['Rural highway, not numbered', 'Carretera rural sin número'], g: s(60) },
        { vb: vb, h: ['Numbered highway outside an urban district', 'Carretera numerada fuera de un distrito urbano'], d: ['Interstates, FM and RM roads too', 'También interestatales y caminos FM y RM'], g: s(70) }
      ], 'three');
    }
  });

  GLFigures.define('p3-same-sign', {
    label: ['The same 70 mph sign in clear weather and in a storm. In the storm the road works like a 45 mph zone.',
            'El mismo letrero de 70 mph con buen clima y en una tormenta. En la tormenta, el camino funciona como una zona de 45 mph.'],
    caption: ['In a dust storm, fog, or torrential rain, a 70 mph zone works like a 45 mph zone, and you can be ticketed for driving the posted limit. Green car = you.',
              'En una tormenta de polvo, neblina o lluvia torrencial, una zona de 70 mph funciona como una de 45 mph, y te pueden multar por ir al límite puesto. Carro verde = tú.'],
    w: 480, h: 256,
    draw: function () {
      function panel(x) {
        return Poly((x + 108) + ',96 ' + (x + 126) + ',96 ' + (x + 210) + ',206 ' + (x + 2) + ',206', 'f-road') + Ln(x + 117, 100, x + 106, 206, 'f-yl f-dash') +
          rear(x + 150, 190, 'f-you', 0) + Ln(x + 40, 100, x + 40, 168, 'f-post') + g(x - 14, 16, 0.9, 0, h.speedSign(70));
      }
      var rain = '';
      for (var i = 0; i < 30; i++) { var rx = 256 + (i * 53) % 216, ry = 10 + (i * 37) % 178; rain += Ln(rx, ry, rx - 6, ry + 16, 'f-axis'); }
      return R(0, 0, 234, 206, 'f-ground') + panel(6) + C(196, 36, 16, 'f-yellow') + rays(196, 36, 21, 29, 'f-ray') +
        R(246, 0, 234, 206, 'f-person') + rain + panel(252) + R(234, 0, 12, 256, 'f-white') +
        T(117, 230, t(['Clear and dry:', '70 at most'], ['Despejado y seco:', '70 como máximo']), 'f-t f-tb') +
        T(363, 230, t(['Storm or fog:', 'more like 45'], ['Tormenta o neblina:', 'más bien 45']), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-slow-keep-right', {
    label: ['On a highway with two lanes your way, you drive slowly in the right lane and a faster car passes on the left.',
            'En una carretera con dos carriles en tu dirección, vas despacio por el carril derecho y un carro más rápido te rebasa por la izquierda.'],
    caption: ['If heavy rain, fog, or car trouble makes you much slower than traffic, use the right lane. Blocking normal traffic without a safety reason is also an offense. Green car = you.',
              'Si la lluvia fuerte, la neblina o un problema del carro te hace ir mucho más lento que el tráfico, usa el carril derecho. Bloquear el tráfico normal sin una razón de seguridad también es infracción. Carro verde = tú.'],
    w: 480, h: 206,
    draw: function () {
      return R(0, 40, 480, 126, 'f-road') + Ln(0, 43, 480, 43, 'f-yl') + Ln(0, 103, 480, 103, 'f-wl f-dash') + Ln(0, 163, 480, 163, 'f-wl') +
        car(120, 74, 90, 'f-car') + arrow(150, 74, 330, 74, 'f-path f-path-ink', 'f-head-car') + car(250, 134, 90, 'f-you') + arrow(280, 134, 326, 134) +
        T(240, 26, t('Left lane: faster traffic passes', 'Carril izquierdo: el más rápido rebasa'), 'f-t f-tb') +
        T(240, 190, t('Right lane: you, going slower', 'Carril derecho: tú, más despacio'), 'f-t f-tb');
    }
  });

  GLFigures.define('p3-double-speed', {
    label: ['Doubling speed from 30 to 60 mph makes the braking distance about four times as long.',
            'Duplicar la velocidad de 30 a 60 mph hace la distancia de frenado como cuatro veces más larga.'],
    caption: ['Braking distance grows with the square of your speed. Twice the speed needs about four times the distance to brake to a stop. Green car = you.',
              'La distancia de frenado crece con el cuadrado de tu velocidad. Al doble de velocidad necesitas como cuatro veces más distancia para frenar por completo. Carro verde = tú.'],
    w: 480, h: 206,
    draw: function () {
      function row(y, label, n) {
        var o = T(4, y, label, 'f-t f-tb', 'start') + R(0, y + 10, 480, 44, 'f-road') + car(28, y + 32, 90, 'f-you');
        for (var i = 0; i < n; i++) o += R(56 + i * 84, y + 16, 80, 32, 'f-brake', 3);
        return o;
      }
      return row(22, t('Braking from 30 mph', 'Frenar desde 30 mph'), 1) + row(108, t('Braking from 60 mph', 'Frenar desde 60 mph'), 4) +
        T(56, 188, t('About 4 times the distance', 'Como 4 veces la distancia'), 'f-t f-tb f-danger', 'start');
    }
  });

  // ==================== Chapters ====================

  GLVisuals.add({
    '6.1': {
      s: [
        { at: 0, t: ['What hydroplaning is and what to do', 'Qué es el hidroplaneo y qué hacer'] },
        { at: 3, t: ['Get ready, slow down, and be seen', 'Prepárate, baja la velocidad y hazte ver'] },
        { at: 6, t: ['Stopping on wet roads and skids', 'Frenar en mojado y los derrapes'] },
        { at: 8, t: ['Flooded roads and Texas storms', 'Caminos inundados y tormentas de Texas'] },
        { at: 11, t: ['For parents: practice in steps', 'Para papás: practicar por pasos'] }
      ],
      f: [
        { after: 0, kind: 'p3-tire-on-water' }, { after: 2, kind: 'p3-hydroplane-steps' }, { after: 4, kind: 'p3-road-crown' },
        { after: 7, kind: 'p3-rear-skid' }, { after: 8, kind: 'p3-flood-depths' }
      ],
      m: [
        [['The wheel goes light on a wet road', 'El volante se siente ligero en lo mojado'], ['Ease off the gas, hold the wheel straight, wait a second or two', 'Suelta el acelerador, mantén el volante derecho y espera uno o dos segundos']],
        [['Following distance in rain', 'Distancia de seguimiento con lluvia'], ['At least 5 or 6 seconds', 'Por lo menos 5 o 6 segundos']],
        [['Cruise control on a wet road', 'Control de crucero en camino mojado'], ['Turn it off: it keeps powering the wheels', 'Apágalo: sigue dándole fuerza a las ruedas']],
        [['Water covers the road ahead', 'El agua cubre el camino adelante'], ['Turn around and take another way', 'Date la vuelta y vete por otro lado']],
        [['The ABS pedal pulses under your foot', 'El pedal con ABS vibra bajo tu pie'], ['Keep pressing: the system is working', 'Sigue pisando: el sistema está trabajando']],
        [['Hazard flashers while moving', 'Intermitentes de emergencia en movimiento'], ['Leave them off: they hide your turn signals', 'No las uses: esconden tus direccionales']]
      ]
    },
    '6.2': {
      s: [
        { at: 0, t: ['How much less you see at night', 'Cuánto menos ves de noche'] },
        { at: 2, t: ['When to use low and high beams', 'Cuándo usar luces bajas y altas'] },
        { at: 4, t: ['Protect your eyes from glare', 'Protege tus ojos del deslumbramiento'] },
        { at: 6, t: ['Speed, animals, and low sun', 'Velocidad, animales y sol bajo'] },
        { at: 9, t: ['Get your car and yourself ready', 'Prepara tu carro y prepárate tú'] }
      ],
      f: [
        { after: 1, kind: 'headlight-reach' }, { after: 3, kind: 'headlight-rules' }, { after: 5, kind: 'p3-glare-edge-line' },
        { after: 7, kind: 'p3-deer-stay-in-lane' }, { after: 10, kind: 'p3-awake-hours' }
      ],
      m: [
        [['500 feet', '500 pies'], ['Dim your high beams when an oncoming car is this close', 'Baja las luces altas cuando un carro de frente está a esta distancia']],
        [['300 feet', '300 pies'], ['Dim your high beams when you follow a car this closely', 'Baja las luces altas cuando sigues a un carro a esta distancia']],
        [['Oncoming lights are blinding you', 'Las luces de frente te deslumbran'], ['Look down and right, at the white edge line', 'Mira abajo y a la derecha, a la línea blanca de la orilla']],
        [['A deer you can’t avoid', 'Un venado que no puedes evitar'], ['Brake hard and stay in your lane', 'Frena fuerte y quédate en tu carril']],
        [['Overdriving your headlights', 'Sobrepasar tus faros'], ['Going too fast to stop within the road your lights show', 'Ir demasiado rápido para parar dentro de lo que alumbran tus luces']],
        [['Heavy eyelids and a missed exit', 'Párpados pesados y una salida que pasaste'], ['Stop somewhere safe and rest, or switch drivers', 'Para en un lugar seguro y descansa, o cambia de conductor']]
      ]
    },
    '6.3': {
      s: [
        { at: 0, t: ['Why rare weather is so dangerous', 'Por qué el clima raro es tan peligroso'] },
        { at: 1, t: ['Fog: low beams and less speed', 'Neblina: luces bajas y menos velocidad'] },
        { at: 3, t: ['Dust storms: pull aside, stay alive', 'Tormentas de polvo: hazte a un lado'] },
        { at: 5, t: ['Ice: bridges first, gentle moves only', 'Hielo: primero los puentes, todo suave'] },
        { at: 9, t: ['Stay home, spot ice, be prepared', 'Quédate en casa, detecta el hielo, prepárate'] }
      ],
      f: [
        { after: 1, kind: 'p3-fog-beams' }, { after: 4, kind: 'p3-dust-pull-aside' }, { after: 6, kind: 'p3-bridge-freezes' },
        { after: 8, kind: 'p3-rear-skid' }, { after: 10, kind: 'p3-black-ice-clues' }
      ],
      m: [
        [['Driving in fog', 'Manejar en neblina'], ['Use low beams only; high beams bounce back at you', 'Usa solo luces bajas; las altas rebotan hacia ti']],
        [['Dust leaves you seeing almost nothing', 'El polvo no te deja ver casi nada'], ['Park off the pavement with all lights off', 'Estaciónate fuera del pavimento con todas las luces apagadas']],
        [['Bridges and overpasses', 'Puentes y pasos a desnivel'], ['They freeze before the rest of the road', 'Se congelan antes que el resto del camino']],
        [['Following distance on ice', 'Distancia de seguimiento sobre hielo'], ['At least double the normal one', 'Por lo menos el doble de la normal']],
        [['The road looks wet but no tires spray', 'Camino mojado, pero las llantas no salpican'], ['The water may be frozen: black ice', 'Puede que el agua esté congelada: hielo negro']],
        [['Stranded in a freeze', 'Varado en una helada'], ['Run the engine 10 minutes an hour and keep the exhaust clear', 'Prende el motor 10 minutos cada hora y mantén libre el escape']]
      ]
    },
    '6.4': {
      s: [
        { at: 0, t: ['Why your brain can’t do both', 'Por qué tu cerebro no puede con ambos'] },
        { at: 2, t: ['What the law says under 18', 'Qué dice la ley antes de los 18'] },
        { at: 3, t: ['Kinds of distraction and how to avoid them', 'Tipos de distracción y cómo evitarlos'] },
        { at: 7, t: ['Red lights, penalties, and slow recovery', 'Semáforos, castigos y atención que tarda'] },
        { at: 11, t: ['How friends and parents can help', 'Cómo ayudan los amigos y los papás'] }
      ],
      f: [
        { after: 3, kind: 'p3-three-distractions' }, { after: 6, kind: 'p3-phone-spots' }, { after: 8, kind: 'p3-texting-penalties' }, { after: 9, kind: 'p3-27-seconds' }
      ],
      m: [
        [['Visual distraction', 'Distracción visual'], ['Your eyes leave the road', 'Tus ojos dejan el camino']],
        [['Cognitive distraction', 'Distracción cognitiva'], ['Eyes up, but your mind is on a conversation', 'Ojos al frente, pero la mente en una conversación']],
        [['Hands-free call at age 17', 'Llamada manos libres a los 17'], ['Illegal while driving, except in an emergency', 'Ilegal mientras manejas, salvo en una emergencia']],
        [['About 27 seconds', 'Unos 27 segundos'], ['How long your mind can stay distracted after a voice command', 'Lo que tu mente puede seguir distraída después de un comando de voz']],
        [['Phone in the glove box, notifications silenced', 'Teléfono en la guantera y notificaciones en silencio'], ['A plan that doesn’t depend on willpower', 'Un plan que no depende de la fuerza de voluntad']],
        [['A message that truly can’t wait', 'Un mensaje que de verdad no puede esperar'], ['Find a safe spot, park, and then use the phone', 'Busca un lugar seguro, estaciónate y luego usa el teléfono']]
      ]
    },
    '6.6': {
      s: [
        { at: 0, t: ['Why work zones are dangerous', 'Por qué son peligrosas las zonas de trabajo'] },
        { at: 1, t: ['Signs, cones, and arrow boards', 'Letreros, conos y tableros de flecha'] },
        { at: 3, t: ['Flaggers and safe habits', 'Abanderados y hábitos seguros'] },
        { at: 6, t: ['Fines and the real price', 'Las multas y el precio real'] }
      ],
      f: [
        { after: 1, kind: 'p3-work-zone-signs' }, { after: 2, kind: 'work-zone' }, { after: 3, kind: 'flagger' }, { after: 6, kind: 'p3-work-zone-fines' }
      ],
      m: [
        [['The flagger’s paddle says STOP', 'La paleta del abanderado dice STOP'], ['Stop and stay stopped until it turns to SLOW', 'Detente y espera hasta que cambie a SLOW']],
        [['A flag waved slowly downward', 'Una bandera que se mueve hacia abajo'], ['Slow down and proceed', 'Baja la velocidad y avanza']],
        [['White speed limit sign in the zone', 'Letrero blanco de velocidad en la zona'], ['It is the law even if no one is working', 'Es la ley aunque nadie esté trabajando']],
        [['Car with a FOLLOW ME sign', 'Carro con letrero FOLLOW ME'], ['Stay behind this pilot car and don’t pass it', 'Quédate detrás de este carro guía y no lo rebases']],
        [['When fines double', 'Cuándo se duplican las multas'], ['Workers are present and the ticket says so', 'Hay trabajadores presentes y la citación lo dice']],
        [['END ROAD WORK sign', 'Letrero END ROAD WORK'], ['The zone and its lower speed limit end here', 'Aquí terminan la zona y su límite reducido']]
      ]
    },
    '7.1': {
      s: [
        { at: 0, t: ['What BAC means and your limit', 'Qué significa BAC y cuál es tu límite'] },
        { at: 4, t: ['How alcohol affects your driving', 'Cómo afecta el alcohol tu manejo'] },
        { at: 6, t: ['What an under-21 DUI costs', 'Lo que cuesta un DUI antes de los 21'] },
        { at: 9, t: ['Peer pressure and penalties without driving', 'Presión de grupo y castigos sin manejar'] },
        { at: 12, t: ['Call for help and plan your no', 'Pide ayuda y planea tu no'] }
      ],
      f: [
        { after: 2, kind: 'p3-limit-by-age' }, { after: 5, kind: 'p3-bac-effects' }, { after: 8, kind: 'p3-first-dui' },
        { after: 12, kind: 'p3-alcohol-poisoning' }, { after: 13, kind: 'p3-refusal-plan' }
      ],
      m: [
        [['0.08', '0.08'], ['The per-se DWI limit at age 21 or older', 'El límite per se de DWI a los 21 años o más']],
        [['Any detectable alcohol', 'Cualquier cantidad detectable de alcohol'], ['Enough for a DUI if the driver is under 21', 'Basta para un DUI si el conductor es menor de 21']],
        [['60 days', '60 días'], ['License suspension for a first under-21 DUI', 'Suspensión de licencia por un primer DUI de menor de 21']],
        [['Three to five years', 'De tres a cinco años'], ['How long a DUI can keep insurance prices up', 'Lo que un DUI puede mantener caro el seguro']],
        [['A friend who drank won’t wake up', 'Un amigo que tomó no despierta'], ['Call 911, stay there, and cooperate', 'Llama al 911, quédate ahí y coopera']],
        [['A code text to your parent', 'Un mensaje en clave a tus papás'], ['Means “come get me, no questions tonight”', 'Significa “ven por mí, sin preguntas esta noche”']]
      ]
    },
    '7.2': {
      s: [
        { at: 0, t: ['Cannabis and the DWI law', 'El cannabis y la ley de DWI'] },
        { at: 5, t: ['Medicines that make driving unsafe', 'Medicinas que vuelven peligroso manejar'] },
        { at: 9, t: ['How much alcohol is in a drink', 'Cuánto alcohol tiene una bebida'] },
        { at: 11, t: ['Why young drivers face more risk', 'Por qué los jóvenes corren más riesgo'] },
        { at: 13, t: ['Decide now and ask for help', 'Decide ahora y pide ayuda'] }
      ],
      f: [
        { after: 2, kind: 'p3-thc-case' }, { after: 7, kind: 'p3-medicine-label' }, { after: 9, kind: 'p3-drink-math' },
        { after: 10, kind: 'p3-real-drinks' }, { after: 12, kind: 'p3-drugs-and-vision' }
      ],
      m: [
        [['A medical cannabis card', 'Una tarjeta de cannabis medicinal'], ['Gives no protection if you drive impaired', 'No te protege si manejas deteriorado']],
        [['0.6 ounces of pure alcohol', '0.6 onzas de alcohol puro'], ['One standard drink', 'Una bebida estándar']],
        [['About one hour', 'Más o menos una hora'], ['Time the body needs to remove one standard drink', 'Lo que tarda el cuerpo en eliminar una bebida estándar']],
        [['“Do not operate heavy machinery”', '“No operar maquinaria pesada”'], ['A label warning that includes your car', 'Una advertencia de la etiqueta que incluye tu carro']],
        [['One drink plus a drowsy allergy pill', 'Una bebida más una pastilla que da sueño'], ['Two mild effects can add up to serious impairment', 'Dos efectos leves pueden sumar un deterioro serio']],
        [['Tunnel vision', 'Visión de túnel'], ['What alcohol does to your field of view', 'Lo que el alcohol le hace a tu campo visual']]
      ]
    },
    '7.3': {
      s: [
        { at: 0, t: ['You already agreed to the test', 'Ya aceptaste la prueba'] },
        { at: 2, t: ['How a DWI stop unfolds', 'Cómo se desarrolla una parada por DWI'] },
        { at: 5, t: ['Your license and the court case', 'Tu licencia y el caso penal'] },
        { at: 8, t: ['It applies to you too', 'También aplica para ti'] },
        { at: 9, t: ['Stay calm, or never be there', 'Mantén la calma, o evita la parada'] }
      ],
      f: [
        { after: 3, kind: 'p3-dwi-evidence' }, { after: 5, kind: 'p3-two-tracks' }, { after: 6, kind: 'p3-alr-lengths' },
        { after: 7, kind: 'p3-dwi-penalties' }, { after: 9, kind: 'p3-stop-position' }
      ],
      m: [
        [['Implied consent', 'Consentimiento implícito'], ['Driving in Texas means you agreed to testing if arrested for DWI', 'Manejar en Texas significa que aceptaste la prueba si te arrestan por DWI']],
        [['ALR', 'ALR'], ['Civil license suspension, separate from the criminal case', 'Suspensión civil de la licencia, aparte del caso penal']],
        [['180 days', '180 días'], ['Suspension for refusing the test the first time', 'Suspensión por negarte a la prueba la primera vez']],
        [['15 days', '15 días'], ['Time you have to ask for a hearing', 'Plazo que tienes para pedir una audiencia']],
        [['A signed blood warrant', 'Una orden firmada para sacar sangre'], ['Your blood is drawn whether you agree or not', 'Te sacan sangre estés de acuerdo o no']],
        [['Officer walks up to your window', 'El oficial se acerca a tu ventana'], ['Keep your hands on the steering wheel', 'Mantén las manos en el volante']]
      ]
    },
    '8.1': {
      s: [
        { at: 0, t: ['The minimum Texas requires', 'El mínimo que exige Texas'] },
        { at: 2, t: ['What liability does not pay', 'Lo que no paga la responsabilidad civil'] },
        { at: 4, t: ['Coverage for you and your car', 'Cobertura para ti y tu carro'] },
        { at: 10, t: ['The eight coverages and deductibles', 'Las ocho coberturas y los deducibles'] },
        { at: 15, t: ['Pay less and keep your coverage', 'Paga menos y conserva tu cobertura'] }
      ],
      f: [
        { after: 1, kind: 'insurance-minimums' }, { after: 2, kind: 'p3-liability-pays' }, { after: 5, kind: 'p3-old-car-math' },
        { after: 7, kind: 'p3-one-in-seven' }, { after: 13, kind: 'p3-eight-coverages' }
      ],
      m: [
        [['30/60/25', '30/60/25'], ['Texas minimum liability limits, in thousands of dollars', 'Límites mínimos de responsabilidad civil en Texas, en miles de dólares']],
        [['Collision', 'Colisión'], ['Repairs your car after a crash, whoever was at fault', 'Repara tu carro después de un choque, sin importar la culpa']],
        [['Comprehensive', 'Amplia'], ['Pays for hail, theft, or hitting a deer', 'Paga granizo, robo o pegarle a un venado']],
        [['UM/UIM', 'UM/UIM'], ['Helps when the at-fault driver has no insurance', 'Ayuda cuando el conductor culpable no tiene seguro']],
        [['PIP', 'PIP'], ['Medical bills and part of lost income, no matter who caused the crash', 'Cuentas médicas y parte del ingreso perdido, sin importar quién causó el choque']],
        [['Deductible', 'Deducible'], ['The part of a claim you pay yourself', 'La parte de un reclamo que pagas tú']]
      ]
    },
    '8.2': {
      s: [
        { at: 0, t: ['Title, registration, and insurance', 'Título, registro y seguro'] },
        { at: 2, t: ['What changed with inspections', 'Qué cambió con las inspecciones'] },
        { at: 4, t: ['Buying or selling a car', 'Comprar o vender un carro'] },
        { at: 8, t: ['Proof of insurance and family cases', 'Prueba de seguro y casos de familia'] }
      ],
      f: [
        { after: 0, kind: 'p3-three-papers' }, { after: 3, kind: 'p3-one-sticker' }, { after: 4, kind: 'p3-late-title' }, { after: 7, kind: 'p3-vin-match' }
      ],
      m: [
        [['Title', 'Título'], ['Paper that proves who owns the car', 'Papel que prueba quién es el dueño del carro']],
        [['Registration', 'Registro'], ['Renewed every year so the car can use public roads', 'Se renueva cada año para usar los caminos públicos']],
        [['Vehicle Transfer Notification', 'Notificación de Transferencia de Vehículo'], ['Shows the state you no longer own the car you sold', 'Le muestra al estado que ya no eres dueño del carro que vendiste']],
        [['Form 130-U', 'Formulario 130-U'], ['Title application that buyer and seller both sign', 'Solicitud de título que firman comprador y vendedor']],
        [['TexasSure', 'TexasSure'], ['Database officers use to check your insurance', 'Base de datos con la que los oficiales verifican tu seguro']],
        [['$10', '$10'], ['Flat tax when a parent gives you a car', 'Impuesto fijo cuando tu papá o mamá te regala un carro']]
      ]
    },
    '8.3': {
      s: [
        { at: 0, t: ['Check your tire pressure', 'Revisa la presión de tus llantas'] },
        { at: 5, t: ['Oil and other fluids', 'El aceite y los otros fluidos'] },
        { at: 7, t: ['What warning lights mean', 'Qué significan las luces de advertencia'] },
        { at: 10, t: ['Keep the car healthy', 'Mantén el carro en buen estado'] },
        { at: 17, t: ['Plan the trip before you leave', 'Planea el viaje antes de salir'] }
      ],
      f: [
        { after: 2, kind: 'p3-right-pressure' }, { after: 5, kind: 'p3-dipstick' }, { after: 9, kind: 'p3-dash-lights' }, { after: 12, kind: 'p3-penny-test' },
        { after: 15, kind: 'p3-puddles' }, { after: 20, kind: 'p3-rest-stops' }, { after: 22, kind: 'p3-trip-plan' }
      ],
      m: [
        [['Sticker in the driver’s door jamb', 'Calcomanía en el marco de tu puerta'], ['Where you find the right tire pressure', 'Donde encuentras la presión correcta de las llantas']],
        [['Solid amber light', 'Luz ámbar fija'], ['Drive gently and book the shop soon', 'Maneja suave y agenda el taller pronto']],
        [['Red dashboard light', 'Luz roja en el tablero'], ['Something is failing now: stop as soon as you safely can', 'Algo está fallando ahora: detente en cuanto puedas con seguridad']],
        [['You see the top of Lincoln’s head', 'Ves arriba de la cabeza de Lincoln'], ['The tread is too thin: replace the tire', 'El dibujo está muy delgado: cambia la llanta']],
        [['Grinding when you brake', 'Rechinido áspero al frenar'], ['Metal may be rubbing metal: inspect the brakes now', 'Puede haber metal contra metal: revisa los frenos ya']],
        [['Every two hours or 100 miles', 'Cada dos horas o 100 millas'], ['How often to stop on a long trip', 'Cada cuánto parar en un viaje largo']]
      ]
    },
    '8.4': {
      s: [
        { at: 0, t: ['Put the title in your name', 'Pon el título a tu nombre'] },
        { at: 1, t: ['Three checks before you sign', 'Tres revisiones antes de firmar'] },
        { at: 2, t: ['The lemon law and loan traps', 'La ley del limón y los préstamos'] },
        { at: 4, t: ['Read everything before you commit', 'Lee todo antes de comprometerte'] }
      ],
      f: [
        { after: 1, kind: 'p3-used-car-checks' }, { after: 2, kind: 'p3-lemon-law' }, { after: 3, kind: 'p3-loan-cost' }, { after: 5, kind: 'p3-title-brands' }
      ],
      m: [
        [['Title jumping', 'Saltarse el título (title jumping)'], ['Selling a car that was never titled in the seller’s name', 'Vender un carro cuyo título nunca estuvo a nombre del vendedor']],
        [['Curbstoner', 'Curbstoner'], ['Unlicensed dealer who pretends to be a private seller', 'Comerciante sin licencia que se hace pasar por vendedor particular']],
        [['Lemon Law', 'Ley del Limón'], ['Covers new vehicles, not used ones', 'Cubre vehículos nuevos, no usados']],
        [['Salvage title', 'Título de salvamento (Salvage)'], ['Total loss: no public roads until it is rebuilt', 'Pérdida total: no puede circular hasta que se reconstruya']],
        [['Out-the-door price', 'Precio final de salida'], ['Total with tax, title, registration, and every dealer fee', 'Total con impuestos, título, registro y cada cargo de la agencia']],
        [['Yo-yo sale', 'Venta yo-yo'], ['They call days later and want a new contract at a higher rate', 'Te llaman días después para firmar otro contrato con tasa más alta']]
      ]
    },
    '9.1': {
      s: [
        { at: 0, t: ['Be predictable, starting with speed', 'Sé predecible, empezando por la velocidad'] },
        { at: 3, t: ['Headlights, signals, and seat belts', 'Faros, direccionales y cinturones'] },
        { at: 7, t: ['Who goes first and how much space', 'Quién pasa primero y cuánto espacio'] },
        { at: 10, t: ['Sirens, trains, buses, and parking', 'Sirenas, trenes, autobuses y estacionamiento'] }
      ],
      f: [
        { after: 5, kind: 'p3-signal-100-feet' }, { after: 7, kind: 'four-way-stop' }, { after: 10, kind: 'p3-yield-to-siren' },
        { after: 11, kind: 'school-bus' }, { after: 11, kind: 'p3-no-parking' }
      ],
      m: [
        [['1,000 feet', '1,000 pies'], ['Headlights are required when you can’t see this far', 'Los faros son obligatorios si no alcanzas a ver tan lejos']],
        [['100 feet', '100 pies'], ['Signal at least this far before a turn', 'Señala por lo menos a esta distancia antes de dar vuelta']],
        [['15 to 50 feet', 'De 15 a 50 pies'], ['Where to stop from the nearest rail', 'Dónde detenerte antes del riel más cercano']],
        [['Two cars reach a four-way stop together', 'Dos carros llegan juntos a un alto'], ['The car on the right goes first', 'Pasa primero el carro de la derecha']],
        [['An ambulance approaches with its siren on', 'Se acerca una ambulancia con la sirena'], ['Pull to the right edge and stop', 'Oríllate al borde derecho y detente']],
        [['A 15-year-old passenger without a belt', 'Un pasajero de 15 años sin cinturón'], ['The driver gets the ticket', 'La multa es para el conductor']]
      ]
    },
    '9.2': {
      s: [
        { at: 0, t: ['Three laws with a story', 'Tres leyes con una historia'] },
        { at: 1, t: ['Texting: the ban and the risk', 'Mensajes: la prohibición y el riesgo'] },
        { at: 3, t: ['Move over or slow down', 'Quítate del camino o baja la velocidad'] },
        { at: 5, t: ['Protect people in every crosswalk', 'Protege a la gente en cada cruce'] },
        { at: 10, t: ['Adult exceptions and other distractions', 'Excepciones para adultos y otras distracciones'] }
      ],
      f: [
        { after: 2, kind: 'p3-five-seconds-blind' }, { after: 3, kind: 'move-over' }, { after: 6, kind: 'p3-unmarked-crosswalk' }, { after: 10, kind: 'p3-adult-phone-defenses' }
      ],
      m: [
        [['About five seconds', 'Unos cinco segundos'], ['How long one text takes your eyes off the road', 'Lo que un texto te quita los ojos del camino']],
        [['Tow truck stopped with flashing lights', 'Grúa detenida con luces intermitentes'], ['Leave the closest lane or slow 20 mph below the limit', 'Sal del carril más cercano o baja a 20 mph menos que el límite']],
        [['$500 to $1,250', 'De $500 a $1,250'], ['Fine for a first Move Over offense', 'Multa por una primera infracción de Quítate del Camino']],
        [['Corner with no painted lines', 'Esquina sin líneas pintadas'], ['It still has a legal crosswalk', 'También tiene un cruce peatonal legal']],
        [['Lisa Torry Smith Act', 'Ley Lisa Torry Smith'], ['Makes it a crime to injure someone in a crosswalk through negligence', 'Hace delito lesionar por negligencia a alguien en un cruce peatonal']],
        [['Pedestrian with a white cane', 'Peatón con bastón blanco'], ['Stop and wait until they are safely across', 'Detente y espera a que haya cruzado con seguridad']]
      ]
    },
    '9.3': {
      s: [
        { at: 0, t: ['Why the license comes in phases', 'Por qué la licencia va por fases'] },
        { at: 1, t: ['Phase 1: learner license', 'Fase 1: permiso de aprendizaje'] },
        { at: 3, t: ['Phase 2: limits until you turn 18', 'Fase 2: límites hasta que cumplas 18'] },
        { at: 7, t: ['Phase 3 and why the rules help', 'Fase 3 y para qué sirven las reglas'] },
        { at: 10, t: ['Papers for DPS and special cases', 'Papeles para el DPS y casos especiales'] }
      ],
      f: [
        { after: 0, kind: 'p3-gdl-steps' }, { after: 1, kind: 'p3-learner-front-seat' }, { after: 2, kind: 'p3-44-hours' },
        { after: 4, kind: 'p3-curfew-hours' }, { after: 5, kind: 'p3-one-passenger' }, { after: 10, kind: 'p3-dps-papers' }
      ],
      m: [
        [['Learner license', 'Permiso de aprendizaje'], ['You drive only with a licensed adult in the front seat', 'Manejas solo con un adulto con licencia en el asiento delantero']],
        [['Provisional license', 'Licencia provisional'], ['You may drive unsupervised, with limits until you turn 18', 'Manejas sin supervisión, con límites hasta que cumplas 18']],
        [['Midnight to 5 a.m.', 'De medianoche a 5 a.m.'], ['No driving under 18 without an allowed reason', 'Prohibido manejar antes de los 18 sin una razón permitida']],
        [['One passenger under 21', 'Un pasajero menor de 21'], ['The most you may carry outside your immediate family', 'Lo máximo que puedes llevar fuera de tu familia inmediata']],
        [['30 hours', '30 horas'], ['Supervised practice, at least 10 of them at night', 'Práctica supervisada, por lo menos 10 de noche']],
        [['VOE (Form DL-14A)', 'VOE (Formulario DL-14A)'], ['Proof for DPS that you attend school', 'Prueba para el DPS de que vas a la escuela']]
      ]
    },
    '9.4': {
      s: [
        { at: 0, t: ['Default limits and posted limits', 'Límites por defecto y límites puestos'] },
        { at: 2, t: ['A safe speed for the conditions', 'Una velocidad segura para las condiciones'] },
        { at: 3, t: ['School zones, work zones, and beaches', 'Zonas escolares, de trabajo y playas'] },
        { at: 5, t: ['Too slow, too fast, and the cost', 'Muy lento, muy rápido y el costo'] }
      ],
      f: [
        { after: 0, kind: 'p3-default-limits' }, { after: 2, kind: 'p3-same-sign' }, { after: 5, kind: 'p3-slow-keep-right' }, { after: 6, kind: 'p3-double-speed' }
      ],
      m: [
        [['30 mph', '30 mph'], ['Default limit in an urban district', 'Límite por defecto en un distrito urbano']],
        [['15 mph', '15 mph'], ['Default limit in alleys and on beaches', 'Límite por defecto en callejones y playas']],
        [['85 mph', '85 mph'], ['Highest limit posted anywhere in Texas', 'El límite más alto puesto en Texas']],
        [['Reasonable and prudent', 'Razonable y prudente'], ['A speed that fits the road and weather that day', 'Una velocidad que va con el camino y el clima de ese día']],
        [['Going 60 instead of 30', 'Ir a 60 en vez de 30'], ['Braking takes about four times the distance', 'Frenar toma como cuatro veces más distancia']],
        [['Yellow speed plate under a curve sign', 'Placa amarilla debajo de un letrero de curva'], ['Recommended speed, not a separate legal limit', 'Velocidad recomendada, no un límite legal aparte']]
      ]
    }
  });
})();
