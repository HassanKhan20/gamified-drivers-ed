// Goodlane — teen course visuals, part 2 (modules 2-5). Format: see visuals.js.
(function () {
  'use strict';
  var h = GLFigures.h, t = h.t, R = h.R, C = h.C, Ln = h.Ln, P = h.P, Poly = h.Poly, T = h.T,
      arrow = h.arrow, car = h.car, bracket = h.bracket, octagon = h.octagon,
      person = h.person, rays = h.rays, bus = h.bus, stopBar = h.stopBar, xroads = h.xroads;
  var def = GLFigures.define;

  function head(x, y, a, cls, size) { return h.head(x, y, a, cls || 'f-you', size); }

  // ---------- Small drawings used by several figures ----------
  function g(x, y, d, inner, s) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (d || 0) + ')' + (s ? ' scale(' + s + ')' : '') + '">' + inner + '</g>';
  }
  function dash(y, x1, x2) { return Ln(x1 || 0, y, x2 || 480, y, 'f-wl f-dash'); }
  function white(y, x1, x2) { return Ln(x1 || 0, y, x2 || 480, y, 'f-wl'); }
  function yellow(y, x1, x2) { return Ln(x1 || 0, y, x2 || 480, y, 'f-yl'); }
  // Numbered dot.
  function num(x, y, n) { return C(x, y, 11, 'f-acc') + T(x, y + 5, String(n), 'f-t f-tb f-on-dark'); }
  // Two-wheelers seen from above, heading d like car().
  function moto(x, y, d, s) {
    return g(x, y, d, R(-4, -20, 8, 40, 'f-tire', 4) + Ln(-10, -9, 10, -9, 'f-post') + R(-9, -5, 18, 14, 'f-ped', 6) + C(0, 0, 6, 'f-skin'), s);
  }
  function bike(x, y, d, s) {
    return g(x, y, d, R(-2, -20, 4, 40, 'f-white', 2) + Ln(-9, -9, 9, -9, 'f-wl') + R(-8, -4, 16, 12, 'f-ped', 5) + C(0, 1, 5, 'f-skin'), s);
  }
  // Car from above with tires; `turn` = angle of the front wheels.
  function wheels(x, y, d, turn, cls, s) {
    function w(wx, wy, a) { return '<rect x="-3" y="-7" width="6" height="14" rx="2" class="f-tire" transform="translate(' + wx + ' ' + wy + ') rotate(' + a + ')"/>'; }
    return g(x, y, d, w(-14, -14, turn) + w(14, -14, turn) + w(-14, 14, 0) + w(14, 14, 0) +
      R(-12, -23, 24, 46, cls, 7) + R(-9, -13, 18, 9, 'f-glass', 2) + R(-9, 13, 18, 5, 'f-glass', 2), s);
  }
  // Car from the side, facing right; (0, 0) = rear bumper at ground level, 112 wide.
  function side(x, y, cls, s, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' +
      P('M2 -12 Q0 -30 12 -32 L24 -34 L38 -52 H70 L84 -33 L104 -27 Q112 -24 110 -10 H4 Z', cls) +
      P('M31 -35 L41 -48 H53 V-35 Z M57 -48 H68 L78 -35 H57 Z', 'f-glass') +
      C(26, -10, 10, 'f-tire') + C(86, -10, 10, 'f-tire') + C(26, -10, 4, 'f-lamp-off') + C(86, -10, 4, 'f-lamp-off') + '</g>';
  }
  function ambulance(x, y, d) {
    return g(x, y, d, R(-15, -28, 30, 56, 'f-trailer', 4) + R(-11, -24, 22, 9, 'f-glass', 2) + R(-3, 2, 6, 18, 'f-red') + R(-9, 8, 18, 6, 'f-red') +
      C(-8, -8, 4, 'f-red') + C(8, -8, 4, 'f-blue'));
  }
  function cone(x, y) { return Poly(x + ',' + (y - 9) + ' ' + (x - 5) + ',' + (y + 4) + ' ' + (x + 5) + ',' + (y + 4), 'f-orange'); }
  // Driver seated, side view, facing right. `wrist` = arm stretched over the top of the wheel.
  function driver(wrist) {
    var o = Ln(60, 262, 460, 262, 'f-axis') +
      Poly('166,102 190,98 206,216 178,220', 'f-seat') + R(178, 206, 112, 26, 'f-seat', 9) + R(158, 46, 18, 46, 'f-seat', 8) +
      Poly('372,122 450,112 450,220 402,220 380,172', 'f-shoulder') + Ln(322, 130, 380, 152, 'f-post') +
      P('M184 112 Q200 92 220 110 L230 208 L196 210 Z', 'f-person') +
      P('M200 190 L300 168 Q312 172 308 188 L206 214 Z', 'f-person') +
      P('M296 176 L310 174 L354 238 L342 246 Z', 'f-person') + Poly('340,240 372,226 378,236 346,256', 'f-ink') +
      R(370, 214, 7, 26, 'f-tire', 2) +
      C(202, 66, 23, 'f-skin') + C(198, 68, 4, 'f-person') +
      '<rect x="-4" y="-36" width="8" height="72" rx="4" class="f-tire" transform="translate(322 130) rotate(20)"/>';
    return o + (wrist ? P('M206 118 L262 116 L328 94', 'f-limb') + C(334, 92, 8, 'f-skin')
                      : P('M206 120 L252 158 L316 134', 'f-limb') + C(322, 132, 9, 'f-skin'));
  }

  // ==================== Module 2 ====================
  def('p2-seat-setup', {
    label: ['Driver seen from the side: hips at the back of the seat, a slight knee bend with the brake pressed, and a wrist that reaches the top of the wheel.',
            'Conductor visto de lado: caderas al fondo del asiento, la rodilla un poco doblada con el freno a fondo y la muñeca que alcanza la parte de arriba del volante.'],
    caption: ['Set the seat first, then the wheel. Press the brake all the way down: your knee should still bend a little. With your shoulders against the seat, your wrist should drape over the top of the wheel.',
              'Primero ajusta el asiento y luego el volante. Pisa el freno hasta el fondo: tu rodilla debe quedar un poco doblada. Con los hombros contra el respaldo, tu muñeca debe colgar sobre la parte de arriba del volante.'],
    w: 480, h: 300,
    draw: function () {
      return driver(true) +
        T(340, 34, t(['Wrist drapes over', 'the top of the wheel'], ['La muñeca cuelga', 'sobre el volante']), 'f-t f-tb') + Ln(338, 60, 336, 78, 'f-brk') +
        T(76, 176, t(['Hips all', 'the way back'], ['Caderas', 'hasta el fondo']), 'f-t f-tb') + Ln(138, 190, 190, 202, 'f-brk') +
        T(240, 288, t('Slight knee bend, brake all the way down', 'Rodilla un poco doblada, freno a fondo'), 'f-t f-tb');
    }
  });

  def('p2-bge-mirrors', {
    caption: ['Yellow = what the side mirrors show. Lean toward the driver’s window to set the left mirror, and toward the center of the car to set the right one, so you barely see the side of your car. Green car = you.',
              'Amarillo = lo que muestran los espejos laterales. Recárgate hacia la ventana del conductor para ajustar el izquierdo y hacia el centro del carro para ajustar el derecho, para que apenas veas el costado de tu carro. Carro verde = tú.'],
    html: function () {
      function scene(wide) {
        return R(10, 0, 200, 190, 'f-road') + Ln(12, 0, 12, 190, 'f-yl') + Ln(208, 0, 208, 190, 'f-wl') +
          Ln(76, 0, 76, 190, 'f-wl f-dash') + Ln(144, 0, 144, 190, 'f-wl f-dash') +
          Poly('110,50 84,190 136,190', 'f-view') +
          (wide ? Poly('94,44 14,190 74,190', 'f-beam') + Poly('126,44 206,190 146,190', 'f-beam')
                : Poly('94,44 78,190 106,190', 'f-beam') + Poly('126,44 142,190 114,190', 'f-beam')) +
          car(110, 54, 0, 'f-you', 1.15) + car(44, 152, 0, 'f-car', 0.95);
      }
      var vb = [220, 190];
      return h.cards([
        { vb: vb, h: ['Set wrong', 'Mal ajustados'], d: ['You see the side of your own car and miss the next lane', 'Ves el costado de tu propio carro y no ves el carril de junto'], g: function () { return scene(false); } },
        { vb: vb, h: ['Set with BGE', 'Ajustados con BGE'], d: ['Each side mirror shows the lane beside you', 'Cada espejo lateral muestra el carril de junto'], g: function () { return scene(true); } }
      ], 'two');
    }
  });

  def('p2-operating-space', {
    label: ['The space around your car: hidden ground in front of and behind the bumpers, and blind spots at the two rear corners.',
            'El espacio alrededor de tu carro: piso escondido frente y detrás de las defensas, y puntos ciegos en las dos esquinas de atrás.'],
    caption: ['Red = low ground you can’t see from the seat. Only your walk-around covers it, plus cameras and sensors if the car has them. Yellow = blind spots that mirrors and a head-check cover. Green car = you.',
              'Rojo = piso que no ves desde el asiento. Solo lo cubre la vuelta que le das al carro, además de las cámaras y los sensores si los tiene. Amarillo = puntos ciegos que cubren los espejos y el vistazo por encima del hombro. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 50, 480, 190, 'f-road') +
        R(52, 116, 138, 58, 'f-zone', 6) + R(296, 116, 92, 58, 'f-zone', 6) +
        Poly('262,114 120,56 222,56', 'f-beam') + Poly('262,176 120,234 222,234', 'f-beam') +
        car(242, 145, 90, 'f-you', 2) +
        T(121, 150, t('Hidden', 'Escondido'), 'f-t f-tb f-on-road') + T(342, 150, t('Hidden', 'Escondido'), 'f-t f-tb f-on-road') +
        head(452, 145, 0, 'f-markfill', 14) + Ln(402, 145, 440, 145, 'f-mark') +
        T(172, 34, t('Left rear blind spot', 'Punto ciego izquierdo'), 'f-t f-tb') +
        T(172, 264, t('Right rear blind spot', 'Punto ciego derecho'), 'f-t f-tb');
    }
  });

  def('p2-start-steps', {
    caption: ['The same order every time. A red light that stays on, such as oil pressure, brakes, or engine temperature, means do not drive until it is checked.',
              'El mismo orden cada vez. Una luz roja que se queda prendida, como la de presión de aceite, frenos o temperatura del motor, significa que no manejes hasta que la revisen.'],
    html: function () {
      return h.steps([
        { icon: 'raised-hand', c: 'red', h: ['Foot firmly on the brake', 'Pie firme en el freno'] },
        { icon: 'p-button', c: 'blue', h: ['Check that it is in Park', 'Confirma que esté en Park'], d: ['Or Neutral with the clutch pressed in a manual car', 'O en Neutral con el clutch presionado si es estándar'] },
        { icon: 'play-button', c: 'green', h: ['Start the engine', 'Prende el motor'], d: ['Turn the key or press the button', 'Gira la llave o presiona el botón'] },
        { icon: 'warning', c: 'orange', h: ['Watch the warning lights go out', 'Fíjate que se apaguen las luces de advertencia'], d: ['Most should go out within a few seconds', 'La mayoría debe apagarse en unos segundos'] },
        { icon: 'light-bulb', c: 'gold', h: ['Belt on, headlights if needed', 'Cinturón puesto y faros si hacen falta'], d: ['When it is dark, raining, or hard to see', 'Si está oscuro, lloviendo o difícil de ver'] }
      ]);
    }
  });

  def('p2-see-it', {
    caption: ['SEE iT stands for Search, Evaluate, Execute in Texas. Run the loop every few seconds, then start again with a new search.',
              'SEE iT significa Buscar, Evaluar, Ejecutar en Texas (Search, Evaluate, Execute in Texas). Repite el ciclo cada pocos segundos y empieza otra vez con una nueva búsqueda.'],
    html: function () {
      return h.steps([
        { icon: 'eyes', c: 'blue', h: ['Search', 'Buscar'], d: ['Look 12 to 15 seconds ahead, then both sides, mirrors, and gauges', 'Mira de 12 a 15 segundos adelante, y luego los lados, los espejos y los indicadores'] },
        { icon: 'thinking-face', c: 'gold', h: ['Evaluate', 'Evaluar'], d: ['What could it do, how likely is it, and what would it do to my space?', '¿Qué podría hacer, qué tan probable es y qué le haría a mi espacio?'] },
        { icon: 'check-mark-button', c: 'green', h: ['Execute', 'Ejecutar'], d: ['Change speed, change position, or communicate: small and early', 'Cambia de velocidad, cambia de posición o comunícate, con ajustes pequeños y a tiempo'] }
      ]);
    }
  });

  def('p2-vision', {
    label: ['Central vision is a narrow cone straight ahead. Peripheral vision covers about 180 degrees.',
            'La visión central es un cono angosto al frente. La visión periférica cubre unos 180 grados.'],
    caption: ['Central vision reads signs and wheels, one target at a time. Peripheral vision is the alarm: it notices movement and pulls your eyes to it. Green car = you.',
              'La visión central lee letreros y llantas, un objetivo a la vez. La visión periférica es la alarma: nota el movimiento y jala tus ojos hacia él. Carro verde = tú.'],
    w: 480, h: 270,
    draw: function () {
      return P('M50 230 A190 190 0 0 1 430 230 Z', 'f-view') + Poly('240,222 224,42 256,42', 'f-acc') + car(240, 240, 0, 'f-you') +
        T(240, 26, t('Central vision: sharp detail', 'Visión central: detalle nítido'), 'f-t f-tb') +
        T(140, 160, t(['Peripheral', 'vision'], ['Visión', 'periférica']), 'f-t f-tb') +
        T(340, 160, t(['Movement', 'and color'], ['Movimiento', 'y color']), 'f-t f-tb');
    }
  });

  def('p2-spaces', {
    caption: ['Rate each area around your car. Changing spaces cause most surprises, so they get most of your attention. Green car = you.',
              'Califica cada área alrededor de tu carro. De los espacios cambiantes vienen la mayoría de las sorpresas, así que se llevan la mayor parte de tu atención. Carro verde = tú.'],
    html: function () {
      function road(extra) {
        return R(0, 10, 160, 100, 'f-road') + Ln(0, 12, 160, 12, 'f-yl') + Ln(0, 108, 160, 108, 'f-wl') + Ln(0, 60, 160, 60, 'f-wl f-dash') + extra + car(90, 85, 90, 'f-you');
      }
      var vb = [160, 118];
      return h.cards([
        { vb: vb, h: ['Open', 'Abierto'], d: ['The lane beside you is empty; you could move there', 'El carril de junto está vacío; podrías moverte ahí'], g: function () { return road(R(40, 17, 100, 38, 'f-okzone', 6)); } },
        { vb: vb, h: ['Closed', 'Cerrado'], d: ['A car is beside you; that space is not available', 'Hay un carro a tu lado; ese espacio no está disponible'], g: function () { return road(car(90, 36, 90, 'f-car')); } },
        { vb: vb, h: ['Changing', 'Cambiante'], d: ['A car is gaining on you; the space is about to close', 'Un carro te va alcanzando; el espacio está por cerrarse'], g: function () { return road(car(28, 36, 90, 'f-car') + arrow(56, 36, 116, 36, 'f-path f-path-ink', 'f-head-car')); } }
      ], 'three');
    }
  });

  def('p2-three-ranges', {
    label: ['Three distances ahead of your car: under 4 seconds, 4 to 6 seconds, and 12 to 15 seconds.',
            'Tres distancias frente a tu carro: menos de 4 segundos, de 4 a 6 segundos y de 12 a 15 segundos.'],
    caption: ['Spot things far away, settle your plan in the middle range, and nothing should surprise you up close. Green car = you.',
              'Detecta las cosas lejos, ten listo tu plan en el rango medio y nada debería sorprenderte de cerca. Carro verde = tú.'],
    w: 480, h: 206,
    draw: function () {
      return R(0, 74, 480, 66, 'f-road') + yellow(76) + white(138) +
        R(62, 80, 106, 54, 'f-view') + R(170, 80, 54, 54, 'f-beam') + R(386, 80, 81, 54, 'f-okzone') + car(36, 107, 90, 'f-you') +
        T(116, 166, t(['Under 4 seconds:', 'no surprises'], ['Menos de 4 segundos:', 'sin sorpresas']), 'f-t f-tb') +
        Ln(197, 72, 197, 58, 'f-brk') + T(197, 28, t(['4 to 6 seconds:', 'plan settled'], ['4 a 6 segundos:', 'plan decidido']), 'f-t f-tb') +
        T(472, 166, t(['12 to 15 seconds:', 'first spot hazards'], ['12 a 15 segundos:', 'detecta peligros']), 'f-t f-tb', 'end');
    }
  });

  def('p2-see-it-street', {
    label: ['A four-lane street: a green signal ahead, an oncoming car waiting to turn left, a stopped bus at the right curb, and a pickup close behind you.',
            'Una avenida de cuatro carriles: semáforo en verde adelante, un carro de frente que espera para dar vuelta a la izquierda, un autobús detenido a la derecha y una pickup muy pegada detrás de ti.'],
    caption: ['Ease off the gas early, tap the brake once to warn the pickup, move slightly left in your lane, and cover the brake. Green car = you.',
              'Levanta el pie del acelerador temprano, toca el freno una vez para avisar a la pickup, muévete un poco a la izquierda en tu carril y cubre el freno. Carro verde = tú.'],
    w: 480, h: 316,
    draw: function () {
      return R(0, 80, 480, 168, 'f-road') + R(346, 40, 76, 248, 'f-road') + white(82, 0, 346) + white(246, 0, 346) + white(82, 422) + white(246, 422) +
        yellow(161, 0, 346) + yellow(166, 0, 346) + yellow(161, 422) + yellow(166, 422) + dash(122, 0, 346) + dash(206, 0, 346) +
        car(452, 143, -90, 'f-car') + P('M428 143 Q368 143 368 220', 'f-limit') + head(368, 234, 90, 'f-danger') +
        g(290, 227, 90, R(-15, -40, 30, 80, 'f-trailer', 5) + R(-11, -35, 22, 8, 'f-glass', 2)) +
        R(26, 170, 52, 28, 'f-car', 5) + R(58, 173, 9, 22, 'f-glass', 2) + R(30, 174, 20, 20, 'f-shoulder', 2) +
        car(114, 184, 90, 'f-you') + P('M140 184 C180 184 190 180 230 180 H300', 'f-path f-dash') + head(314, 180, 0) +
        R(440, 14, 22, 58, 'f-housing', 5) + C(451, 25, 6, 'f-lamp-off') + C(451, 43, 6, 'f-lamp-off') + C(451, 61, 6, 'f-lgreen') +
        T(332, 24, t(['Green for a while:', 'it may change'], ['Lleva rato en verde:', 'puede cambiar']), 'f-t f-tb', 'end') + Ln(340, 26, 434, 40, 'f-brk') +
        T(276, 270, t('May pull out', 'Puede arrancar'), 'f-t f-tb') + T(70, 270, t('Close behind', 'Muy pegada'), 'f-t f-tb') +
        T(476, 304, t('May turn across you', 'Puede cruzarse'), 'f-t f-tb', 'end');
    }
  });

  def('p2-risk-levels', {
    caption: ['The level can change in seconds, so rate it again every time you search. As it goes up, slow down, leave more space, and stop talking.',
              'El nivel puede cambiar en segundos, así que califícalo cada vez que busques. Cuando sube, baja la velocidad, deja más espacio y deja de platicar.'],
    html: function () {
      return h.ladder([
        { lvl: ['Controlled', 'Controlado'], h: ['Almost no traffic, low speed', 'Casi sin tráfico, baja velocidad'], d: ['An empty parking lot', 'Un estacionamiento vacío'] },
        { lvl: ['Low', 'Bajo'], h: ['A quiet neighborhood street', 'Una calle tranquila de una colonia'], d: ['In daylight', 'A la luz del día'] },
        { lvl: ['Moderate', 'Moderado'], h: ['A busy city street or a freeway', 'Una calle con mucho tráfico o una autopista'], d: ['In good weather', 'Con buen clima'] },
        { lvl: ['Complex', 'Complejo'], h: ['Several hazards at once', 'Varios peligros a la vez'], d: ['Heavy traffic at night, in the rain, near a work zone', 'Mucho tráfico, de noche, con lluvia y cerca de una zona de obras'] }
      ]);
    }
  });

  def('p2-smog', {
    caption: ['S-M-O-G: the same four steps, in the same order, for every lane change.',
              'Las siglas SMOG vienen del inglés: Signal, Mirror, Over-the-shoulder, Go. Los mismos cuatro pasos, en el mismo orden, en cada cambio de carril.'],
    html: function () {
      return h.steps([
        { icon: 'right-arrow-curving-left', c: 'orange', h: ['Signal', 'Direccional'], d: ['At least 3 seconds before you move', 'Al menos 3 segundos antes de moverte'] },
        { icon: 'eye', c: 'blue', h: ['Mirror', 'Espejo'], d: ['Rearview, then the side you are moving toward', 'El retrovisor y el del lado hacia el que te mueves'] },
        { icon: 'eyes', c: 'teal', h: ['Over the shoulder', 'Por encima del hombro'], d: ['Turn your head and look straight at the blind spot', 'Voltea la cabeza y mira directo al punto ciego'] },
        { icon: 'check-mark-button', c: 'green', h: ['Go', 'Avanza'], d: ['Only if all of it is clear', 'Solo si todo está libre'] }
      ]);
    }
  });

  def('p2-abort', {
    label: ['You started to move left, saw a car in that lane, and steer back into your own lane.',
            'Empezaste a moverte a la izquierda, viste un carro en ese carril y regresas a tu propio carril.'],
    caption: ['Undo a lane change by canceling the sideways move. Don’t finish it anyway, and don’t slam the brakes. Green car = you.',
              'Un cambio de carril se deshace cancelando el movimiento lateral. No lo termines de todos modos ni frenes de golpe. Carro verde = tú.'],
    w: 480, h: 220,
    draw: function () {
      return R(0, 46, 480, 124, 'f-road') + yellow(48) + white(168) + dash(108) +
        car(176, 76, 90, 'f-car') +
        P('M14 140 H90 C120 140 130 124 160 122', 'f-path') + car(188, 122, 84, 'f-you') +
        P('M214 122 C260 122 270 140 320 140 H420', 'f-path f-dash') + head(434, 140, 0) +
        T(176, 32, t('A car you didn’t see', 'Un carro que no viste'), 'f-t f-tb') +
        T(300, 202, t('Steer smoothly back into your lane', 'Regresa suavemente a tu carril'), 'f-t f-tb');
    }
  });

  def('p2-gap', {
    label: ['Two gaps: one leaves room ahead and behind, the other makes the driver behind brake.',
            'Dos espacios: uno deja lugar adelante y atrás; el otro obliga a frenar al conductor de atrás.'],
    caption: ['After you settle in, you should still have at least 2 seconds ahead at 30 mph or less, or at least 4 seconds above 30 mph. Green car = you.',
              'Ya acomodado, todavía debes tener al menos 2 segundos adelante a 30 mph o menos, o al menos 4 segundos arriba de 30 mph. Carro verde = tú.'],
    w: 480, h: 252,
    draw: function () {
      return T(4, 24, t('A real gap', 'Un espacio de verdad'), 'f-t f-tb', 'start') +
        R(0, 34, 480, 50, 'f-road') + white(36) + white(82) + car(40, 59, 90, 'f-car') + car(240, 59, 90, 'f-you') + car(440, 59, 90, 'f-car') +
        bracket(63, 217, 98, t(['Room for the', 'driver behind'], ['Lugar para', 'el de atrás'])) +
        bracket(263, 417, 98, t(['Your normal', 'following distance'], ['Tu distancia de', 'seguimiento normal'])) +
        T(4, 182, t('A cut-off: the driver behind has to brake', 'Una cerrada: el de atrás tiene que frenar'), 'f-t f-tb', 'start') +
        R(0, 192, 480, 50, 'f-road') + white(194) + white(240) +
        car(196, 217, 90, 'f-car') + R(170, 207, 5, 7, 'f-red') + R(170, 220, 5, 7, 'f-red') + car(252, 217, 90, 'f-you') + car(308, 217, 90, 'f-car');
    }
  });

  def('p2-center-lane', {
    label: ['Three lanes: you in the left lane and another driver in the right lane both move into the empty center lane.',
            'Tres carriles: tú en el izquierdo y otro conductor en el derecho se meten al mismo tiempo al carril central vacío.'],
    caption: ['Both drivers check the center lane and both see it empty. Look for a signal, a wheel near the line, or a turning head in the far lane, and let them go first. Green car = you.',
              'Los dos revisan el carril central y los dos lo ven vacío. Busca una direccional, una llanta cerca de la línea o una cabeza que voltea en el carril de más allá, y déjalo pasar primero. Carro verde = tú.'],
    w: 480, h: 250,
    draw: function () {
      return R(0, 40, 480, 162, 'f-road') + yellow(42) + white(200) + dash(94) + dash(148) +
        C(320, 121, 30, 'f-zone') +
        car(110, 68, 90, 'f-you') + P('M136 68 C200 68 210 112 270 112', 'f-path f-dash') + head(284, 112, 0) +
        car(110, 174, 90, 'f-car') + P('M136 174 C200 174 210 130 270 130', 'f-path f-path-ink f-dash') + head(284, 130, 0, 'f-head-car') +
        T(240, 26, t('You both want the center lane', 'Los dos quieren el carril central'), 'f-t f-tb') +
        T(240, 232, t('Look past it, to the lane beyond', 'Mira más allá, hasta el siguiente carril'), 'f-t f-tb');
    }
  });

  def('p2-belt-fines', {
    caption: ['Texas Transportation Code §545.413 and §545.412. The driver pays for a child under 17 who rides unbuckled, even on a provisional license.',
              'Código de Transporte de Texas §545.413 y §545.412. El conductor paga por un menor de 17 años que vaya sin cinturón, aunque tenga licencia provisional.'],
    html: function () {
      return h.stats([
        { v: '$25–$50', h: ['Anyone 15 or older who is not buckled, front or back', 'Cualquier persona de 15 años o más sin cinturón, adelante o atrás'] },
        { v: '$100–$200', h: ['The driver, for a child under 17 riding unbuckled', 'El conductor, por un menor de 17 años sin cinturón'] },
        { v: '$25–$250', h: ['A child under 8 without a child safety seat', 'Un niño menor de 8 años sin asiento de seguridad infantil'], d: ['Unless taller than 4 ft 9 in', 'A menos que mida más de 4 pies 9 pulgadas'] }
      ]);
    }
  });

  def('p2-ten-inches', {
    label: ['Driver seen from the side with about 10 inches between the breastbone and the center of the steering wheel.',
            'Conductor visto de lado con unas 10 pulgadas entre el esternón y el centro del volante.'],
    caption: ['Keep about 10 inches between your breastbone and the center of the wheel. Too close, and the airbag hits you while it is still opening.',
              'Deja unas 10 pulgadas entre tu esternón y el centro del volante. Muy cerca, la bolsa de aire te pega mientras todavía se abre.'],
    w: 480, h: 280,
    draw: function () {
      return driver(false) +
        Ln(224, 104, 224, 48, 'f-limit') + Ln(322, 92, 322, 48, 'f-limit') + bracket(224, 322, 48) +
        T(273, 30, t('About 10 inches', 'Unas 10 pulgadas'), 'f-t f-tb') +
        T(76, 120, t(['Back against', 'the seat'], ['Espalda contra', 'el asiento']), 'f-t f-tb') + Ln(138, 128, 168, 132, 'f-brk') +
        T(410, 72, t(['Airbag', 'in the wheel'], ['Bolsa de aire', 'en el volante']), 'f-t f-tb') + Ln(382, 98, 344, 116, 'f-brk');
    }
  });

  def('p2-hot-car', {
    caption: ['Cracking a window does not help. Look in the back seat every time you lock the car, and keep the keys away from kids.',
              'Dejar la ventana un poco abierta no ayuda. Revisa el asiento trasero cada vez que cierres el carro y guarda las llaves lejos de los niños.'],
    html: function () {
      return h.stats([
        { v: '10 min', h: ['Most of the heat rise happens in the first 10 minutes', 'La mayor parte del aumento de temperatura pasa en los primeros 10 minutos'] },
        { v: ['3–5 times', '3–5 veces'], h: ['faster: how a child’s body heats up compared with an adult’s', 'más rápido: así se calienta el cuerpo de un niño comparado con el de un adulto'] },
        { v: '5 min', h: ['Knowingly leaving a child under 7 longer than this, without someone 14 or older, is an offense', 'Dejar a sabiendas más tiempo a un niño menor de 7 años, sin alguien de 14 años o más, es delito'] }
      ]);
    }
  });

  def('p2-head-restraint', {
    caption: ['In a rear-end crash your head lags behind, then snaps backward. The restraint stops it only if it is high enough and close enough.',
              'En un choque por alcance, tu cabeza se queda atrás y luego se va de golpe hacia atrás. La cabecera la detiene solo si está lo bastante alta y lo bastante cerca.'],
    html: function () {
      function scene(ok) {
        return R(24, 96, 22, 44, 'f-seat', 5) + (ok ? Ln(35, 76, 35, 96, 'f-post') + R(26, 26, 18, 52, 'f-acc', 7) : R(26, 66, 18, 34, 'f-danger', 7)) +
          R(64, 70, 18, 20, 'f-skin') + P('M50 140 Q50 88 74 86 Q104 88 106 140 Z', 'f-person') + C(72, 48, 24, 'f-skin') +
          P('M70 43 q-7 5 0 13', 'f-axis') + (ok ? Ln(16, 42, 104, 42, 'f-axis') : '');
      }
      var vb = [120, 140];
      return h.cards([
        { vb: vb, h: ['Set right', 'Bien ajustada'], d: ['Top at least level with the top of your ears, close to your head', 'La parte de arriba al menos al nivel de tus orejas y cerca de la cabeza'], g: function () { return scene(true); } },
        { vb: vb, h: ['Too low', 'Demasiado baja'], d: ['It sits behind your neck and can make the injury worse', 'Queda detrás del cuello y puede empeorar la lesión'], g: function () { return scene(false); } }
      ], 'two');
    }
  });

  // ==================== Module 3 ====================
  function wheel(extra, under) {
    return (under || '') + C(80, 78, 52, 'f-sign-line') + Ln(30, 80, 130, 80, 'f-sign-line') + Ln(80, 80, 80, 128, 'f-sign-line') + C(80, 80, 19, 'f-shoulder') + extra;
  }
  function hand(x, y) { return C(x, y, 11, 'f-skin') + C(x, y, 11, 'f-sign-inline-dark'); }

  def('p2-hands', {
    caption: ['Yellow = where the airbag bursts out, up and away from the center of the wheel. At 9 and 3 your hands stay beside that path, not on top of it.',
              'Amarillo = por donde sale la bolsa de aire, hacia arriba y afuera desde el centro del volante. En el 9 y el 3 tus manos quedan a los lados de esa trayectoria, no encima.'],
    html: function () {
      var bag = P('M80 80 L8 52 A78 78 0 0 1 152 52 Z', 'f-beam');
      var vb = [160, 160];
      return h.cards([
        { vb: vb, h: ['9 and 3', '9 y 3'], d: ['Hands stay out of the airbag’s path', 'Las manos quedan fuera de la trayectoria'], g: function () {
          return wheel(Ln(28, 84, 40, 156, 'f-limb') + Ln(132, 84, 120, 156, 'f-limb') + hand(28, 80) + hand(132, 80), bag); } },
        { vb: vb, h: ['10 and 2', '10 y 2'], d: ['Hands get thrown back at your face', 'Las manos salen lanzadas contra tu cara'], g: function () {
          return wheel(Ln(36, 56, 44, 156, 'f-limb') + Ln(124, 56, 116, 156, 'f-limb') + hand(35, 52) + hand(125, 52), bag); } }
      ], 'two');
    }
  });

  def('p2-steer-methods', {
    caption: ['Push-pull keeps your arms out of the airbag’s path the whole turn. Cross your hands only at low speed, then go back to 9 and 3.',
              'El empuja-jala mantiene tus brazos fuera de la trayectoria de la bolsa de aire toda la vuelta. Cruza las manos solo a baja velocidad y luego regresa al 9 y el 3.'],
    html: function () {
      var vb = [160, 160];
      return h.cards([
        { vb: vb, h: ['Push-pull', 'Empuja-jala'], d: ['Everyday turns: one hand pushes up, the other slides to meet it', 'Vueltas de todos los días: una mano empuja y la otra se desliza a encontrarla'], g: function () {
          return wheel(Ln(36, 108, 30, 156, 'f-limb') + Ln(124, 108, 130, 156, 'f-limb') + hand(37, 108) + hand(123, 108) +
            P('M10 92 A72 72 0 0 1 36 22', 'f-path') + head(47, 13, -38) + P('M150 92 A72 72 0 0 0 124 22', 'f-path f-path-ink') + head(113, 13, 218, 'f-head-car')); } },
        { vb: vb, h: ['Hand-over-hand', 'Mano-sobre-mano'], d: ['Slow, tight maneuvers: parking, U-turns, three-point turns', 'Maniobras lentas y cerradas: estacionarte, vueltas en U y en tres puntos'], g: function () {
          return wheel(Ln(118, 156, 44, 44, 'f-limb') + Ln(42, 156, 118, 44, 'f-limb') + hand(42, 42) + hand(120, 44) +
            P('M152 70 A74 74 0 0 0 106 8', 'f-path') + head(92, 4, 197)); } }
      ], 'two');
    }
  });

  def('p2-look-escape', {
    label: ['An obstacle blocks your lane. Looking at the clear shoulder steers you there; staring at the obstacle steers you into it.',
            'Un obstáculo bloquea tu carril. Si miras el acotamiento despejado, vas hacia allá; si te quedas viendo el obstáculo, vas hacia él.'],
    caption: ['Your hands follow your eyes. Find the gap, the open lane, or the clear shoulder, and look there. Green car = you.',
              'Tus manos siguen a tus ojos. Encuentra el hueco, el carril abierto o el acotamiento despejado y mira hacia ahí. Carro verde = tú.'],
    w: 480, h: 270,
    draw: function () {
      return R(0, 46, 480, 112, 'f-road') + R(0, 158, 480, 60, 'f-shoulder') + white(48) + white(158) + yellow(100) + yellow(106) +
        car(370, 131, 0, 'f-car') +
        Ln(106, 128, 334, 128, 'f-limit') + head(348, 128, 0, 'f-danger') +
        car(78, 132, 90, 'f-you') + P('M104 138 C190 142 220 190 300 190 H410', 'f-path f-dash') + head(424, 190, 0) +
        T(240, 30, t('Stare at it and you steer into it', 'Si te quedas viéndolo, vas hacia él'), 'f-t f-tb') +
        T(240, 250, t('Look at the open space and you steer there', 'Si miras el espacio libre, vas hacia allá'), 'f-t f-tb');
    }
  });

  def('p2-edge-recovery', {
    label: ['Recovering when the right wheels drop off the pavement: hold straight, slow down, then ease back on.',
            'Cómo recuperarte cuando las llantas derechas se salen del pavimento: sigue derecho, baja la velocidad y luego regresa poco a poco.'],
    caption: ['Never jerk the wheel to climb back on. A sharp turn can grab the pavement and send you across the center line into oncoming traffic. Green car = you.',
              'Nunca des un jalón al volante para subirte. Un giro brusco puede agarrar el pavimento y mandarte al otro lado de la línea central, hacia el tráfico de frente. Carro verde = tú.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 24, 480, 116, 'f-road') + R(0, 140, 480, 60, 'f-dirt') + white(26) + yellow(78) + yellow(84) + white(134) +
        P('M16 140 H240 C300 140 310 110 360 110 H440', 'f-path f-dash') + head(456, 110, 0) +
        car(74, 140, 90, 'f-you') + car(234, 140, 90, 'f-you') + car(386, 110, 90, 'f-you') +
        num(74, 178, 1) + num(234, 178, 2) + num(386, 178, 3) +
        T(78, 226, t(['Hold straight,', 'ease off the gas'], ['Sigue derecho,', 'suelta el gas']), 'f-t f-tb') +
        T(234, 226, t(['Slow down,', 'check traffic'], ['Baja la velocidad,', 'revisa el tráfico']), 'f-t f-tb') +
        T(394, 226, t(['Turn a little,', 'then center'], ['Gira un poquito', 'y céntrate']), 'f-t f-tb');
    }
  });

  def('p2-double-speed', {
    label: ['At 30 mph the total stopping distance is about 110 feet. At 60 mph there is four times the energy and about 300 feet.',
            'A 30 mph la distancia total para detenerte es de unos 110 pies. A 60 mph hay cuatro veces la energía y son unos 300 pies.'],
    caption: ['Double the speed and your brakes have four times the energy to get rid of. Total stopping distance on dry pavement goes from about 110 feet to about 300 feet.',
              'Duplica la velocidad y tus frenos tienen que deshacerse de cuatro veces la energía. La distancia total para detenerte en seco pasa de unos 110 pies a unos 300 pies.'],
    w: 480, h: 226,
    draw: function () {
      function row(y, mph, n, txt, ft) {
        var o = T(8, y + 25, mph + ' mph', 'f-t f-tb', 'start');
        for (var i = 0; i < n; i++) o += R(90 + i * 42, y, 36, 36, 'f-react', 4);
        return o + T(90 + n * 42 + 8, y + 24, txt, 'f-t f-tb', 'start') + R(90, y + 48, ft * 1.2, 26, 'f-brake', 3);
      }
      return row(18, 30, 1, t('Energy to get rid of', 'Energía que hay que frenar'), 110) + T(232, 84, t('About 110 ft', 'Unos 110 pies'), 'f-t f-tb', 'start') +
        row(132, 60, 4, t('4 times the energy', '4 veces la energía'), 300) + T(270, 198, t('About 300 ft', 'Unos 300 pies'), 'f-t f-tb f-on-dark');
    }
  });

  def('p2-dry-wet', {
    label: ['Stopping from 65 mph: about 340 feet on dry pavement and about 540 feet on wet pavement.',
            'Para detenerte desde 65 mph: unos 340 pies en seco y unos 540 pies en mojado.'],
    caption: ['Stopping from 65 mph. Reaction distance is the same wet or dry, because it happens before you brake. Braking distance roughly doubles when the road is wet.',
              'Para detenerte desde 65 mph. La distancia de reacción es la misma en seco o mojado, porque pasa antes de frenar. La de frenado más o menos se duplica en mojado.'],
    w: 480, h: 158,
    draw: function () {
      var k = 0.61, x0 = 70;
      function bar(y, name, brake) {
        var rw = 140 * k, bw = brake * k;
        return T(4, y + 24, name, 'f-t f-tb', 'start') + R(x0, y, rw, 36, 'f-react') + R(x0 + rw, y, bw, 36, 'f-brake') +
          T(x0 + rw / 2, y + 24, '140', 'f-t f-tb') + T(x0 + rw + bw / 2, y + 24, String(brake), 'f-t f-tb f-on-dark') +
          T(x0 + rw + bw + 6, y + 24, (140 + brake) + t(' ft', ' pies'), 'f-t f-tb', 'start');
      }
      return R(x0, 10, 16, 16, 'f-react') + T(x0 + 24, 23, t('Reaction', 'Reacción'), 'f-t', 'start') +
        R(x0 + 160, 10, 16, 16, 'f-brake') + T(x0 + 184, 23, t('Braking', 'Frenado'), 'f-t', 'start') +
        bar(48, t('Dry', 'Seco'), 200) + bar(106, t('Wet', 'Mojado'), 400);
    }
  });

  def('p2-abs', {
    label: ['With locked wheels the car slides straight into the obstacle. With ABS you can brake hard and steer around it.',
            'Con las llantas trabadas, el carro se va derecho contra el obstáculo. Con ABS puedes frenar fuerte y rodearlo.'],
    caption: ['ABS usually doesn’t stop you shorter. It keeps the wheels from locking so you can still steer. Press hard, keep the pressure on, and steer; a pulsing pedal means it is working. Green car = you.',
              'El ABS normalmente no te detiene en menos distancia. Evita que las llantas se traben para que todavía puedas girar. Pisa fuerte, mantén la presión y gira; si el pedal vibra, está trabajando. Carro verde = tú.'],
    w: 480, h: 272,
    draw: function () {
      function road(y) { return R(0, y, 480, 92, 'f-road') + yellow(y + 2) + white(y + 90) + dash(y + 46) + car(52, y + 68, 90, 'f-you') + car(380, y + 68, 0, 'f-car', 0.85); }
      return T(4, 24, t('Wheels locked: you slide straight', 'Llantas trabadas: te vas derecho'), 'f-t f-tb', 'start') + road(34) +
        Ln(80, 102, 340, 102, 'f-limit') + head(356, 102, 0, 'f-danger') +
        T(4, 162, t('With ABS: you can still steer', 'Con ABS: todavía puedes girar'), 'f-t f-tb', 'start') + road(172) +
        P('M80 240 H190 C250 240 260 194 310 194 H430', 'f-path f-dash') + head(444, 194, 0);
    }
  });

  def('p2-rear-tires', {
    label: ['Stopped behind a car, with a clear view over your hood to its rear tires on the pavement.',
            'Detenido detrás de un carro, con vista por encima de tu cofre hasta sus llantas traseras sobre el pavimento.'],
    caption: ['That space lets you steer around the vehicle if it stalls, and helps keep you from being pushed into it if you are hit from behind. Green car = you.',
              'Ese espacio te deja rodear el vehículo si se le apaga el motor, y te da margen para que no te empujen contra él si te pegan por detrás. Carro verde = tú.'],
    w: 480, h: 230,
    draw: function () {
      return R(0, 168, 480, 12, 'f-road') + side(14, 168, 'f-you', 1.5) + side(300, 168, 'f-car', 1.5) +
        C(112, 102, 5, 'f-ink') + Ln(116, 104, 322, 162, 'f-limit') + head(336, 166, 16, 'f-danger', 13) +
        T(240, 34, t(['You can see its rear tires', 'touching the pavement'], ['Ves sus llantas traseras', 'tocando el pavimento']), 'f-t f-tb') +
        bracket(181, 300, 194, t('Room to get out', 'Espacio para salir'));
    }
  });

  def('p2-grip-budget', {
    label: ['Grip budget of 100: braking alone uses 90, turning alone uses 40, both together ask for 130.',
            'Presupuesto de agarre de 100: solo frenar usa 90, solo dar vuelta usa 40 y las dos cosas juntas piden 130.'],
    caption: ['Each move fits by itself. Together they ask the tire for more than it has, so it stops gripping and slides. Rain might cut the budget to 50, and ice to 10.',
              'Cada movimiento cabe por separado. Juntos le piden a la llanta más de lo que tiene, así que deja de agarrar y se desliza. La lluvia podría bajar el presupuesto a 50 y el hielo a 10.'],
    w: 480, h: 232,
    draw: function () {
      var x0 = 100, k = 2.6;
      function bar(y, name, b, u) {
        return T(4, y + 23, name, 'f-t f-tb', 'start') + (b ? R(x0, y, b * k, 34, 'f-brake') + T(x0 + b * k / 2, y + 23, String(b), 'f-t f-tb f-on-dark') : '') +
          (u ? R(x0 + b * k, y, u * k, 34, 'f-react') + T(x0 + b * k + (b ? 70 : u * k / 2), y + 23, String(u), 'f-t f-tb') : '');
      }
      return bar(42, t('Braking', 'Frenar'), 90, 0) + bar(92, t('Turning', 'Dar vuelta'), 0, 40) + bar(142, t('Both', 'Las dos'), 90, 40) +
        Ln(x0 + 100 * k, 32, x0 + 100 * k, 186, 'f-brk') + T(x0 + 100 * k, 24, t('Limit: 100', 'Límite: 100'), 'f-t f-tb') +
        T(240, 214, t('130 is over the limit: the tire slides', '130 rebasa el límite: la llanta se desliza'), 'f-t f-tb');
    }
  });

  def('p2-weight', {
    caption: ['Seen from above; the car faces up the page. Green tires carry more weight, so they have more grip. The others have less.',
              'Vista desde arriba; el carro apunta hacia arriba. Las llantas verdes cargan más peso, así que tienen más agarre. Las otras tienen menos.'],
    html: function () {
      function scene(fl, fr, rl, rr, arr) {
        function w(x, y, on) { return on ? R(x - 9, y - 15, 18, 30, 'f-acc', 4) : R(x - 5, y - 10, 10, 20, 'f-tire', 3); }
        return w(36, 52, fl) + w(94, 52, fr) + w(36, 104, rl) + w(94, 104, rr) +
          R(40, 30, 50, 96, 'f-car', 12) + R(46, 48, 38, 15, 'f-glass', 3) + R(46, 106, 38, 9, 'f-glass', 2) + arr;
      }
      var vb = [130, 140];
      return h.cards([
        { vb: vb, h: ['Braking', 'Frenas'], d: ['Weight moves to the front tires', 'El peso se va a las llantas delanteras'], g: function () { return scene(1, 1, 0, 0, Ln(65, 98, 65, 18, 'f-sign-line') + head(65, 2, -90, 'f-ink', 18)); } },
        { vb: vb, h: ['Accelerating', 'Aceleras'], d: ['Weight moves to the rear tires', 'El peso se va a las llantas traseras'], g: function () { return scene(0, 0, 1, 1, Ln(65, 66, 65, 122, 'f-sign-line') + head(65, 140, 90, 'f-ink', 18)); } },
        { vb: vb, h: ['Turning left', 'Das vuelta a la izquierda'], d: ['Weight moves to the right tires, on the outside', 'El peso se va a las llantas derechas, las de afuera'], g: function () { return scene(0, 1, 0, 1, Ln(46, 84, 108, 84, 'f-sign-line') + head(126, 84, 0, 'f-ink', 18)); } }
      ], 'three');
    }
  });

  def('p2-corner', {
    label: ['A right-hand curve with four steps: brake while straight, let the car settle, steer through, then accelerate.',
            'Una curva a la derecha con cuatro pasos: frena mientras vas derecho, deja que el carro se asiente, dirige por la curva y luego acelera.'],
    caption: ['Brake, settle, steer, settle, accelerate. Each input gets its own share of the grip instead of fighting the others for it. Green car = you.',
              'Frena, asienta, dirige, asienta, acelera. Cada movimiento recibe su propia parte del agarre en vez de pelear con los otros. Carro verde = tú.'],
    w: 480, h: 340,
    draw: function () {
      return P('M40 340 V180 A140 140 0 0 1 180 40 H480 V136 H180 A44 44 0 0 0 136 180 V340 Z', 'f-road') +
        P('M88 340 V180 A92 92 0 0 1 180 88 H480', 'f-yl f-dash') +
        P('M112 280 V180 A68 68 0 0 1 180 112 H440', 'f-path f-dash') + head(456, 112, 0) +
        car(112, 306, 0, 'f-you') + num(112, 254, 1) + num(112, 206, 2) + num(132, 132, 3) + num(330, 112, 4) +
        T(152, 259, t('1. Brake while still straight', '1. Frena mientras vas derecho'), 'f-t f-tb', 'start') +
        T(152, 221, t('2. Ease off, let the car settle', '2. Suelta y deja que se asiente'), 'f-t f-tb', 'start') +
        T(166, 183, t('3. Steer', '3. Dirige'), 'f-t f-tb', 'start') +
        T(330, 28, t('4. Accelerate', '4. Acelera'), 'f-t f-tb');
    }
  });

  def('p2-pitch-roll-yaw', {
    caption: ['Pitch comes from braking and accelerating, roll from turning, and yaw is the car rotating. Smooth inputs keep the car balanced.',
              'El cabeceo viene de frenar y acelerar, el balanceo de dar vuelta, y la guiñada es el carro rotando. Los movimientos suaves mantienen el carro equilibrado.'],
    html: function () {
      var vb = [140, 120];
      return h.cards([
        { vb: vb, h: ['Pitch', 'Cabeceo'], d: ['The nose dives when you brake and lifts when you accelerate', 'El frente se clava al frenar y se levanta al acelerar'], g: function () {
          return Ln(0, 108, 140, 108, 'f-axis') + g(10, 98, 6, side(0, 0, 'f-you', 1)) + P('M104 26 A44 44 0 0 1 132 56', 'f-path f-path-ink') + head(134, 72, 86, 'f-ink', 14); } },
        { vb: vb, h: ['Roll', 'Balanceo'], d: ['The body leans toward the outside of the turn', 'La carrocería se inclina hacia afuera de la vuelta'], g: function () {
          return Ln(0, 108, 140, 108, 'f-axis') + R(34, 86, 14, 22, 'f-tire', 3) + R(92, 86, 14, 22, 'f-tire', 3) +
            g(70, 94, -11, P('M-30 -32 L-22 -60 H22 L30 -32 Z', 'f-you') + R(-42, -34, 84, 32, 'f-you', 8) + P('M-23 -36 L-17 -54 H17 L23 -36 Z', 'f-glass') + R(-38, -26, 12, 8, 'f-red', 2) + R(26, -26, 12, 8, 'f-red', 2)) +
            P('M82 14 A74 74 0 0 0 32 24', 'f-path f-path-ink') + head(18, 33, 145, 'f-ink', 14); } },
        { vb: vb, h: ['Yaw', 'Guiñada'], d: ['The car rotates around its middle, seen from above', 'El carro rota alrededor de su centro, visto desde arriba'], g: function () {
          return car(70, 64, 25, 'f-you', 1.4) + P('M18 52 A54 54 0 0 1 44 18', 'f-path f-path-ink') + head(58, 9, -32, 'f-ink', 14) +
            P('M122 76 A54 54 0 0 1 96 110', 'f-path f-path-ink') + head(82, 118, 150, 'f-ink', 14); } }
      ], 'three');
    }
  });

  def('p2-skids', {
    caption: ['The dashed line is the path you steered. Both skids happen when you ask the tires for more than their grip budget. Green car = you.',
              'La línea punteada es el camino que marcaste con el volante. Los dos derrapes pasan cuando les pides a las llantas más de lo que permite su presupuesto de agarre. Carro verde = tú.'],
    html: function () {
      function road() {
        return P('M20 170 V110 A90 90 0 0 1 110 20 H200 V84 H110 A26 26 0 0 0 84 110 V170 Z', 'f-road') +
          P('M52 170 V110 A58 58 0 0 1 110 52 H200', 'f-path f-dash');
      }
      var vb = [200, 170];
      return h.cards([
        { vb: vb, h: ['Oversteer: rear tires slide', 'Sobreviraje: derrapan las de atrás'], d: ['The back end swings out and the car rotates too much', 'La parte trasera se abre y el carro rota de más'], g: function () {
          return road() + wheels(90, 66, 100, 0, 'f-you') + Ln(62, 52, 46, 34, 'f-limit') + head(36, 22, -130, 'f-danger', 14); } },
        { vb: vb, h: ['Understeer: front tires slide', 'Subviraje: derrapan las de adelante'], d: ['The wheel is turned, but the car keeps going straight', 'El volante está girado, pero el carro sigue de frente'], g: function () {
          return road() + wheels(52, 92, 4, 30, 'f-you') + Ln(54, 64, 56, 28, 'f-limit') + head(57, 12, -87, 'f-danger', 14); } }
      ], 'two');
    }
  });

  // ==================== Module 4 ====================
  def('p2-t-intersection', {
    label: ['T-intersection: you are on the road that ends, and you wait for a gap in the traffic on the through road.',
            'Intersección en T: vienes por el camino que termina y esperas un hueco en el tráfico del camino principal.'],
    caption: ['The road that ends yields to the road that continues, even without a sign. Green car = you.',
              'El camino que termina cede el paso al camino principal, aun sin señal. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(0, 46, 480, 96, 'f-road') + R(192, 142, 96, 148, 'f-road') + yellow(94) + Ln(240, 150, 240, 290, 'f-yl') +
        car(90, 118, 90, 'f-car') + arrow(118, 118, 176, 118, 'f-path f-path-ink', 'f-head-car') +
        car(400, 70, -90, 'f-car') + arrow(372, 70, 314, 70, 'f-path f-path-ink', 'f-head-car') +
        car(264, 186, 0, 'f-you') + Ln(244, 150, 286, 150, 'f-wl f-thick') +
        T(240, 30, t('Traffic on the through road goes first', 'Primero pasa el camino principal'), 'f-t f-tb') +
        T(96, 206, t('This road ends', 'Este camino termina'), 'f-t f-tb') + T(384, 206, t(['You wait', 'for a gap'], ['Tú esperas', 'un hueco']), 'f-t f-tb');
    }
  });

  def('p2-roundabout', {
    label: ['Roundabout: you wait at the entry while a car already in the circle passes, then you enter to the right.',
            'Glorieta: esperas en la entrada mientras pasa un carro que ya está en el círculo; luego entras hacia la derecha.'],
    caption: ['Yield as you enter, keep moving inside, and signal right as you exit. Never stop in the circle to be polite. Green car = you.',
              'Cede el paso al entrar, sigue avanzando adentro y pon la direccional a la derecha al salir. Nunca te pares dentro del círculo por ser amable. Carro verde = tú.'],
    w: 480, h: 370,
    draw: function () {
      return R(196, 0, 88, 370, 'f-road') + R(0, 141, 480, 88, 'f-road') + C(240, 185, 116, 'f-road') + C(240, 185, 48, 'f-median') +
        Ln(240, 0, 240, 62, 'f-yl') + Ln(240, 308, 240, 370, 'f-yl') + yellow(185, 0, 118) + yellow(185, 362) +
        Ln(246, 302, 284, 302, 'f-wl f-thick') +
        car(180, 242, 133, 'f-car') + P('M202 260 A84 84 0 0 0 318 216 Q324 207 344 207 H380', 'f-path f-path-ink f-dash') + head(394, 207, 0, 'f-head-car') +
        car(262, 334, 0, 'f-you') +
        T(88, 290, t(['Traffic in the', 'circle goes first'], ['El tráfico del', 'círculo va primero']), 'f-t f-tb') +
        T(388, 326, t(['You yield,', 'then enter'], ['Cedes el paso', 'y luego entras']), 'f-t f-tb') +
        T(404, 104, t(['Signal right', 'to exit'], ['Direccional', 'al salir']), 'f-t f-tb');
    }
  });

  def('p2-wave', {
    label: ['A stopped driver waves you to turn left, but another car is coming in the next lane, hidden from both of you.',
            'Un conductor detenido te hace señas para que des vuelta a la izquierda, pero por el carril de al lado viene otro carro escondido.'],
    caption: ['The driver who waves can see their own lane, not the lanes beside them. Check every lane yourself before you turn. Green car = you.',
              'El conductor que te hace señas ve su carril, no los de al lado. Revisa tú mismo cada carril antes de dar vuelta. Carro verde = tú.'],
    w: 480, h: 246,
    draw: function () {
      return R(0, 46, 480, 150, 'f-road') + R(212, 0, 56, 46, 'f-road') + dash(96) + yellow(143) + yellow(148) + white(194) +
        car(60, 120, -90, 'f-car') + car(140, 120, -90, 'f-car') + car(312, 120, -90, 'f-car') + car(372, 120, -90, 'f-car') + car(432, 120, -90, 'f-car') +
        car(420, 71, -90, 'f-car') + Ln(392, 71, 290, 71, 'f-limit') + head(276, 71, 180, 'f-danger') +
        car(176, 171, 90, 'f-you') + P('M202 171 Q240 171 240 126 V40', 'f-path f-dash') + head(240, 26, -90) +
        T(380, 30, t('Hidden car', 'Carro escondido'), 'f-t f-tb') +
        Ln(312, 136, 312, 190, 'f-wl') + T(312, 226, t('This driver waves you on', 'Este conductor te hace señas'), 'f-t f-tb');
    }
  });

  function curbStreet() {
    return R(0, 0, 118, 200, 'f-road') + R(118, 0, 5, 200, 'f-curb') + R(123, 0, 17, 200, 'f-trailer') + car(99, 44, 0, 'f-car') + car(99, 174, 0, 'f-car');
  }
  def('p2-parallel', {
    caption: ['Back slowly, look through the rear window, and watch your front corners. If it ends up crooked or too far out, pull out and start over. Green car = you.',
              'Retrocede despacio, mira por la ventana trasera y cuida tus esquinas delanteras. Si quedas chueco o muy lejos, sal y empieza de nuevo. Carro verde = tú.'],
    html: function () {
      var vb = [140, 200];
      return h.cards([
        { vb: vb, h: ['1. Line up', '1. Alinéate'], d: ['Two feet from the car ahead, rear bumpers even', 'A dos pies del carro de adelante, defensas traseras parejas'], g: function () {
          return curbStreet() + wheels(62, 44, 0, 0, 'f-you') + Ln(44, 70, 114, 70, 'f-wl f-dash'); } },
        { vb: vb, h: ['2. Reverse, wheel hard right', '2. Reversa, volante todo a la derecha'], d: ['Until you are at about 45 degrees', 'Hasta quedar a unos 45 grados'], g: function () {
          return curbStreet() + P('M44 14 V40 Q46 66 62 84', 'f-path f-dash') + wheels(76, 98, -45, 28, 'f-you'); } },
        { vb: vb, h: ['3. Straighten, keep backing', '3. Endereza y sigue en reversa'], d: ['Until your front bumper clears the car ahead', 'Hasta que tu defensa delantera pase el carro de adelante'], g: function () {
          return curbStreet() + P('M40 62 L68 90', 'f-path f-dash') + wheels(88, 110, -45, 0, 'f-you'); } },
        { vb: vb, h: ['4. Wheel hard left, then center', '4. Todo a la izquierda y céntrate'], d: ['Within 18 inches of the curb', 'A no más de 18 pulgadas de la banqueta'], g: function () {
          return curbStreet() + P('M58 76 Q66 98 88 110', 'f-path f-dash') + wheels(99, 109, 0, 0, 'f-you'); } }
      ], 'four');
    }
  });

  def('p2-reference-points', {
    caption: ['What you see from the driver’s seat on many cars. Your height, seat, and car change the view, so find your own points in an empty lot.',
              'Lo que ves desde el asiento en muchos carros. Tu estatura, el asiento y el carro cambian la vista, así que encuentra tus propios puntos en un estacionamiento vacío.'],
    html: function () {
      var vb = [160, 120];
      var hood = P('M6 120 Q14 82 80 76 Q146 82 154 120 Z', 'f-you');
      function mir(x) { return R(x, 42, 24, 18, 'f-tire', 4) + R(x + 3, 45, 18, 12, 'f-trailer', 2); }
      return h.cards([
        { vb: vb, h: ['Front', 'Frente'], d: ['Line just under your mirrors: front bumper at the line', 'Línea justo debajo de los espejos: defensa delantera en la línea'], g: function () {
          return R(0, 0, 160, 120, 'f-road') + Ln(0, 66, 160, 66, 'f-wl f-thick') + hood + mir(0) + mir(136); } },
        { vb: vb, h: ['Right side', 'Lado derecho'], d: ['Curb meets the middle of the hood: tires a few inches away', 'La banqueta toca el centro del cofre: llantas a unas pulgadas'], g: function () {
          return R(0, 0, 160, 120, 'f-road') + Poly('46,0 84,84 160,110 160,0', 'f-trailer') + Ln(46, 0, 84, 84, 'f-sign-line') + hood; } },
        { vb: vb, h: ['Left side', 'Lado izquierdo'], d: ['Line about a foot in from the hood’s left edge: tires near it', 'Línea como a un pie de la orilla izquierda del cofre: llantas cerca'], g: function () {
          return R(0, 0, 160, 120, 'f-road') + Ln(54, 0, 34, 94, 'f-wl f-thick') + hood; } },
        { vb: vb, h: ['Rear', 'Atrás'], d: ['Line in the middle of the rear side window: back bumper at the line', 'Línea a la mitad de la ventana lateral trasera: defensa trasera en la línea'], g: function () {
          return R(0, 0, 160, 120, 'f-you', 8) + Poly('16,96 16,22 104,22 146,96', 'f-road') + Ln(16, 60, 125, 60, 'f-wl f-thick'); } }
      ], 'two');
    }
  });

  def('p2-no-parking', {
    caption: ['Closer than this, you may not park (§545.302). Also never on a sidewalk, crosswalk, bridge, or railroad tracks, in an intersection, in front of a driveway, or double-parked.',
              'Más cerca que esto no te puedes estacionar (§545.302). Tampoco sobre una banqueta, un cruce peatonal, un puente o vías del tren, dentro de una intersección, frente a una entrada ni en doble fila.'],
    html: function () {
      return h.stats([
        { v: ['15 ft', '15 pies'], h: ['From a fire hydrant', 'De un hidrante'] },
        { v: ['20 ft', '20 pies'], h: ['From a crosswalk at an intersection or a fire station driveway', 'De un cruce peatonal en una intersección o de la entrada de una estación de bomberos'] },
        { v: ['30 ft', '30 pies'], h: ['From a stop sign, yield sign, or signal as you approach it', 'De un letrero de alto, de ceda el paso o de un semáforo al acercarte'] },
        { v: ['50 ft', '50 pies'], h: ['From the nearest rail of a railroad crossing', 'Del riel más cercano de un cruce de ferrocarril'] }
      ]);
    }
  });

  def('p2-u-turns', {
    caption: ['If you would have to back up to finish, the road is too narrow: use a three-point turn. Green car = you.',
              'Si tendrías que echarte de reversa para terminar, el camino es demasiado angosto: usa una vuelta en tres puntos. Carro verde = tú.'],
    html: function () {
      var vb = [140, 160];
      return h.cards([
        { vb: vb, h: ['Legal if it is safe', 'Legal si es seguro'], d: ['No sign against it, a clear view, and no traffic in the way', 'Sin señal que la prohíba, con buena vista y sin tráfico que estorbar'], g: function () {
          return R(14, 0, 112, 160, 'f-road') + Ln(70, 0, 70, 160, 'f-yl f-dash') + P('M100 100 V66 A30 30 0 0 0 40 66 V120', 'f-path f-dash') + head(40, 134, 90) + car(100, 126, 0, 'f-you'); } },
        { vb: vb, h: ['Hilltop or curve: no', 'Loma o curva: no'], d: ['Oncoming drivers can’t see you in time', 'Los que vienen de frente no te ven a tiempo'], g: function () {
          return P('M14 160 V120 Q14 30 110 0 H140 V34 Q84 52 84 120 V160 Z', 'f-road') + P('M49 160 V120 Q49 44 140 15', 'f-yl f-dash') +
            P('M67 104 V92 A17 17 0 0 0 33 92 V104', 'f-limit') + head(33, 120, 90, 'f-danger') + car(67, 132, 0, 'f-you', 0.9) + car(96, 21, -115, 'f-car', 0.75); } },
        { vb: vb, h: ['Divided highway', 'Carretera dividida'], d: ['Only at an opening made for it', 'Solo en una abertura hecha para eso'], g: function () {
          return R(2, 0, 136, 160, 'f-road') + R(58, -2, 24, 46, 'f-median') + R(58, 94, 24, 68, 'f-median') +
            P('M110 100 V84 Q110 69 96 69 H46 Q30 69 30 84 V116', 'f-path f-dash') + head(30, 130, 90) + car(110, 126, 0, 'f-you'); } }
      ], 'three');
    }
  });

  def('p2-three-point', {
    caption: ['Forward-left, reverse-right, forward-straight, with a full stop between moves. Only when traffic is clear in both directions. Green car = you.',
              'Adelante-izquierda, reversa-derecha, adelante-recto, con alto completo entre movimientos. Solo cuando el tráfico está despejado en ambas direcciones. Carro verde = tú.'],
    html: function () {
      function street() { return R(0, 12, 180, 126, 'f-road') + R(0, 8, 180, 5, 'f-curb') + R(0, 137, 180, 5, 'f-curb') + Ln(0, 75, 180, 75, 'f-yl f-dash'); }
      var vb = [180, 150];
      return h.cards([
        { vb: vb, h: ['1. Forward-left', '1. Adelante-izquierda'], d: ['Signal right and pull to the curb, then cross with the wheel hard left', 'Direccional derecha, arrímate a la banqueta y cruza con el volante todo a la izquierda'], g: function () {
          return street() + P('M14 120 H50 Q88 120 98 82', 'f-path f-dash') + wheels(106, 50, 20, -28, 'f-you'); } },
        { vb: vb, h: ['2. Reverse-right', '2. Reversa-derecha'], d: ['Back toward the curb you started from, wheel hard right', 'Retrocede hacia la banqueta de donde saliste, volante todo a la derecha'], g: function () {
          return street() + P('M96 24 Q96 52 108 72', 'f-path f-dash') + wheels(120, 90, -42, 28, 'f-you') + head(149, 122, 48, 'f-you', 14); } },
        { vb: vb, h: ['3. Forward-straight', '3. Adelante-recto'], d: ['Straighten the wheel and go the new way', 'Endereza el volante y avanza en la nueva dirección'], g: function () {
          return street() + P('M136 100 Q122 48 100 46', 'f-path f-dash') + wheels(74, 44, -90, 0, 'f-you') + Ln(46, 44, 24, 44, 'f-path') + head(12, 44, 180, 'f-you', 13); } }
      ], 'three');
    }
  });

  def('p2-backup-camera', {
    label: ['A backup camera sees out behind the car, but a small child right by the bumper is below its view.',
            'La cámara de reversa ve hacia atrás, pero un niño pequeño junto a la defensa queda debajo de su campo de visión.'],
    caption: ['The camera helps with the curb line and large obstacles. First turn your head and look out the rear window; the screen comes second. Green car = you.',
              'La cámara sirve para ver la línea de la banqueta y los obstáculos grandes. Primero voltea la cabeza y mira por la ventana trasera; la pantalla va después. Carro verde = tú.'],
    w: 480, h: 240,
    draw: function () {
      return R(0, 186, 480, 10, 'f-road') + Poly('202,140 480,40 480,186 350,186', 'f-beam') + side(204, 186, 'f-you', 1.7, true) + C(202, 140, 5, 'f-ink') +
        person(236, 173, 'f-ped') +
        T(404, 120, t(['Camera', 'view'], ['Vista de', 'la cámara']), 'f-t f-tb') + Ln(236, 198, 236, 208, 'f-brk') +
        T(236, 226, t('Low and close: the camera can miss it', 'Bajito y cerca: la cámara puede no verlo'), 'f-t f-tb');
    }
  });

  def('p2-front-swing', {
    label: ['Backing to the right: the rear of the car goes right and the front swings left, toward a parked car.',
            'Reversa hacia la derecha: la parte de atrás va a la derecha y el frente se abre a la izquierda, hacia un carro estacionado.'],
    caption: ['When you back and turn, the front goes the opposite way from the rear. Glance forward every few seconds to check the front corner. Green car = you.',
              'Cuando retrocedes y das vuelta, el frente va al lado contrario de la parte de atrás. Echa un vistazo hacia adelante cada pocos segundos para revisar la esquina delantera. Carro verde = tú.'],
    w: 480, h: 240,
    draw: function () {
      return R(0, 0, 480, 240, 'f-road') + R(232, 36, 46, 84, 'f-view', 12) + car(110, 84, 0, 'f-car', 1.8) + wheels(254, 122, -28, 28, 'f-you', 1.8) +
        Ln(212, 66, 178, 62, 'f-mark') + head(160, 60, 186, 'f-markfill', 18) +
        P('M284 172 Q298 192 326 202', 'f-mark') + head(344, 207, 16, 'f-markfill', 18) +
        T(372, 60, t(['Front swings', 'left'], ['El frente se abre', 'a la izquierda']), 'f-t f-tb f-on-road') +
        T(400, 158, t(['Rear goes', 'right'], ['La parte de atrás', 'va a la derecha']), 'f-t f-tb f-on-road');
    }
  });

  def('p2-driveway', {
    caption: ['You back into a space you can see, away from traffic, and return to the street facing forward with a full view. Green car = you.',
              'Retrocedes hacia un espacio que puedes ver, lejos del tráfico, y regresas a la calle de frente con la vista completa. Carro verde = tú.'],
    html: function () {
      function street() {
        return R(0, 10, 200, 92, 'f-road') + R(76, 102, 48, 58, 'f-shoulder') + Ln(0, 56, 200, 56, 'f-yl f-dash') + Ln(0, 12, 200, 12, 'f-wl') +
          Ln(0, 100, 76, 100, 'f-wl') + Ln(124, 100, 200, 100, 'f-wl');
      }
      var vb = [200, 160];
      return h.cards([
        { vb: vb, h: ['1. Back into a driveway on the right', '1. Entra en reversa, del lado derecho'], d: ['Check carefully for children and pets', 'Revisa con cuidado que no haya niños ni mascotas'], g: function () {
          return street() + car(166, 79, 90, 'f-you') + P('M140 79 Q100 79 100 116', 'f-path f-dash') + head(100, 132, 90, 'f-you', 13); } },
        { vb: vb, h: ['2. Pull out facing forward', '2. Sal de frente'], d: ['You can see both directions', 'Puedes ver en las dos direcciones'], g: function () {
          return street() + car(100, 126, 0, 'f-you') + P('M100 98 V56 Q100 34 78 34 H42', 'f-path f-dash') + head(28, 34, 180, 'f-you', 13); } }
      ], 'two');
    }
  });

  def('p2-merge', {
    label: ['Freeway entrance: you speed up in the acceleration lane and move into a gap of about four seconds.',
            'Entrada a la autopista: aceleras en el carril de aceleración y te metes a un hueco de unos cuatro segundos.'],
    caption: ['Signal, scan for your gap, accelerate, and slide in. Merging slowly forces everyone behind you to brake. Green car = you.',
              'Pon la direccional, busca tu hueco, acelera y deslízate. Incorporarte despacio obliga a frenar a todos los de atrás. Carro verde = tú.'],
    w: 480, h: 260,
    draw: function () {
      return R(0, 20, 480, 124, 'f-road') + Poly('0,216 104,144 464,144 412,194 136,194 40,260 0,260', 'f-road') +
        yellow(22) + dash(82) + white(144, 0, 100) + dash(144, 126, 456) +
        car(196, 113, 90, 'f-car') + car(426, 113, 90, 'f-car') +
        white(92, 219, 403) + Ln(219, 86, 219, 98, 'f-wl') + Ln(403, 86, 403, 98, 'f-wl') +
        T(311, 70, t('About 4 seconds', 'Unos 4 segundos'), 'f-t f-tb f-on-road') +
        car(172, 170, 90, 'f-you') + P('M198 170 H232 C276 170 272 118 320 118', 'f-path f-dash') + head(334, 118, 0) +
        T(300, 222, t(['Match freeway speed before', 'the dashed line ends'], ['Iguala la velocidad antes de que', 'termine la línea punteada']), 'f-t f-tb');
    }
  });

  def('p2-zipper', {
    label: ['Zipper merge: the left lane closes, and cars from both lanes take turns at the merge point.',
            'Incorporación en cremallera: el carril izquierdo se cierra y los carros de los dos carriles se turnan en el punto de incorporación.'],
    caption: ['The numbers show the order. Stay in your lane until the merge point, then alternate one for one. TxDOT endorses it. Green car = you.',
              'Los números muestran el orden. Quédate en tu carril hasta el punto de incorporación y luego alterna uno a uno. El TxDOT la respalda. Carro verde = tú.'],
    w: 480, h: 210,
    draw: function () {
      var cones = '';
      for (var i = 0; i < 6; i++) cones += cone(300 + i * 14, 56 + i * 9);
      for (var j = 0; j < 5; j++) cones += cone(388 + j * 22, 106);
      return R(0, 44, 480, 120, 'f-road') + yellow(46) + white(162) + dash(104, 0, 340) + cones +
        car(40, 75, 90, 'f-car', 1.15) + car(130, 75, 90, 'f-car', 1.15) + car(234, 75, 90, 'f-you', 1.15) + P('M264 75 C292 75 282 133 318 133', 'f-path f-dash') + head(332, 133, 0) +
        car(80, 133, 90, 'f-car', 1.15) + car(190, 133, 90, 'f-car', 1.15) + car(370, 133, 90, 'f-car', 1.15) +
        T(368, 139, '1', 'f-t f-tb') + T(232, 81, '2', 'f-t f-tb') + T(188, 139, '3', 'f-t f-tb') + T(128, 81, '4', 'f-t f-tb') +
        T(4, 28, t('Use both lanes up to the merge point', 'Usen los dos carriles hasta el punto de unión'), 'f-t f-tb', 'start') +
        T(476, 194, t('Then take turns, one for one', 'Luego alternen, uno a uno'), 'f-t f-tb', 'end');
    }
  });

  def('p2-exit', {
    label: ['Freeway exit: move into the deceleration lane, slow there, and take the ramp. The striped triangle is the gore area.',
            'Salida de la autopista: pásate al carril de desaceleración, frena ahí y toma la rampa. El triángulo rayado es el área de separación (gore).'],
    caption: ['Do most of your slowing in the deceleration lane, not in the main lanes. If you miss your exit, go on to the next one. Green car = you.',
              'Haz la mayor parte de tu frenado en el carril de desaceleración, no en los carriles principales. Si te pasas tu salida, sigue a la siguiente. Carro verde = tú.'],
    w: 480, h: 280,
    draw: function () {
      var hatch = Ln(380, 144, 404, 192, 'f-wl') + Ln(410, 144, 444, 220, 'f-wl') + Ln(440, 144, 478, 226, 'f-wl');
      return R(0, 16, 480, 124, 'f-road') + Poly('30,140 84,188 300,188 424,280 480,280 480,252 322,140', 'f-road') + Poly('330,143 480,143 480,250', 'f-shoulder') + hatch +
        yellow(18) + dash(78) + white(140, 0, 34) + dash(140, 40, 322) + white(141, 326) + Ln(326, 141, 480, 250, 'f-wl') +
        car(54, 109, 90, 'f-you') + P('M80 109 C120 109 120 164 164 164 H292 L412 252', 'f-path f-dash') + head(424, 261, 36) +
        car(300, 109, 90, 'f-car') + car(400, 47, 90, 'f-car') +
        T(186, 208, t('Slow down here', 'Frena aquí'), 'f-t f-tb') +
        T(186, 242, t(['Striped gore area: never stop,', 'back up, or cut across'], ['Área rayada: nunca te detengas,', 'retrocedas ni la cruces']), 'f-t f-tb');
    }
  });

  def('p2-three-rights', {
    label: ['Instead of turning left across fast traffic, go one block farther and make three right turns around the block.',
            'En vez de dar vuelta a la izquierda cruzando tráfico rápido, avanza una cuadra más y da tres vueltas a la derecha.'],
    caption: ['A good route avoids the hardest moves. Use a signal with a green arrow, or go around the block to the right. Green car = you.',
              'Una buena ruta evita las maniobras más difíciles. Usa un semáforo con flecha verde o rodea la cuadra por la derecha. Carro verde = tú.'],
    w: 480, h: 350,
    draw: function () {
      return R(100, 0, 84, 350, 'f-road') + R(336, 0, 84, 350, 'f-road') + R(0, 26, 480, 84, 'f-road') + R(0, 214, 480, 84, 'f-road') +
        Ln(142, 112, 142, 212, 'f-yl f-dash') + Ln(378, 112, 378, 212, 'f-yl f-dash') + Ln(186, 68, 334, 68, 'f-yl f-dash') + Ln(186, 256, 334, 256, 'f-yl f-dash') +
        Ln(0, 256, 98, 256, 'f-yl f-dash') + Ln(142, 300, 142, 350, 'f-yl f-dash') +
        P('M163 296 V104 Q163 89 178 89 H342 Q357 89 357 104 V220 Q357 235 342 235 H40', 'f-path f-dash') + head(26, 235, 180) +
        car(163, 324, 0, 'f-you') + num(166, 92, 1) + num(354, 92, 2) + num(354, 232, 3) +
        T(260, 150, t(['Three rights', 'instead of one', 'hard left'], ['Tres a la derecha', 'en vez de una', 'a la izquierda']), 'f-t f-tb');
    }
  });

  def('p2-trip-numbers', {
    caption: ['Check DriveTexas.org and the weather before you go. If water covers the road, turn around, don’t drown.',
              'Revisa DriveTexas.org y el clima antes de salir. Si hay agua sobre el camino, date la vuelta, no te ahogues.'],
    html: function () {
      return h.stats([
        { v: ['12 inches', '12 pulgadas'], h: ['of moving water can float and carry away most cars', 'de agua en movimiento pueden hacer flotar y arrastrar a la mayoría de los carros'] },
        { v: ['2 feet', '2 pies'], h: ['can carry away SUVs and pickups', 'pueden arrastrar SUVs y pickups'] },
        { v: ['12–5 a.m.', '12–5 a.m.'], h: ['No driving after midnight until you turn 18', 'No manejes después de medianoche hasta cumplir 18'], d: ['Except work, a school activity, or a medical emergency', 'Excepto trabajo, actividad escolar o emergencia médica'] }
      ]);
    }
  });

  def('p2-frontage', {
    label: ['A Texas exit: leave the main lanes early, travel along the one-way frontage road, then reach the cross street and its signal.',
            'Una salida en Texas: dejas los carriles principales temprano, avanzas por el camino lateral de un solo sentido y luego llegas a la calle que cruza con su semáforo.'],
    caption: ['On these freeways your exit comes well before the street you want. Plan for it, and read the arrows: frontage roads here are one-way. Green car = you.',
              'En estas autopistas tu salida llega mucho antes de la calle que buscas. Planéala y lee las flechas: estos caminos laterales son de un solo sentido. Carro verde = tú.'],
    w: 480, h: 290,
    draw: function () {
      return R(372, 168, 70, 122, 'f-road') + R(0, 16, 480, 84, 'f-road') + R(0, 178, 480, 56, 'f-road') + Poly('96,98 150,98 256,180 196,180', 'f-road') +
        yellow(18) + dash(58) + white(98, 0, 96) + white(98, 152) + white(232, 0, 372) + white(180, 0, 194) + white(180, 258, 372) +
        car(44, 79, 90, 'f-you') + P('M70 79 H104 C130 79 190 206 240 206 H336', 'f-path f-dash') + head(350, 206, 0) + Ln(366, 182, 366, 232, 'f-wl f-thick') +
        R(452, 112, 20, 56, 'f-housing', 5) + C(462, 122, 5, 'f-red') + C(462, 140, 5, 'f-lamp-off') + C(462, 158, 5, 'f-lamp-off') +
        T(330, 84, t('Main lanes', 'Carriles principales'), 'f-t f-tb f-on-road') +
        T(64, 132, t(['Your exit', 'comes early'], ['Tu salida', 'llega antes']), 'f-t f-tb') +
        T(180, 262, t('One-way frontage road', 'Camino lateral de un sentido'), 'f-t f-tb') +
        T(350, 150, t('Cross street', 'Calle que cruza'), 'f-t f-tb');
    }
  });

  // ==================== Module 5 ====================
  function frontCar(x, y, s) {
    return g(x, y, 0, R(-34, -12, 12, 14, 'f-tire', 2) + R(22, -12, 12, 14, 'f-tire', 2) + P('M-26 -38 L-19 -60 H19 L26 -38 Z', 'f-car') + P('M-20 -39 L-15 -55 H15 L20 -39 Z', 'f-glass') +
      R(-38, -39, 76, 32, 'f-car', 8) + C(-28, -26, 6, 'f-yellow') + C(28, -26, 6, 'f-yellow'), s);
  }
  function frontMoto(x, y, s) {
    return g(x, y, 0, R(-4, -22, 8, 24, 'f-tire', 4) + R(-11, -54, 22, 26, 'f-ped', 8) + C(0, -60, 8, 'f-skin') + Ln(-15, -36, 15, -36, 'f-post') + C(0, -30, 6, 'f-yellow'), s);
  }
  def('p2-narrow', {
    label: ['Seen from the front, a car gets much wider as it comes closer. A motorcycle stays narrow.',
            'Visto de frente, un carro se ve mucho más ancho al acercarse. Una motocicleta sigue viéndose angosta.'],
    caption: ['Getting wider is the clue your eyes use to judge speed and distance. A motorcycle is too narrow to give it, so it can look slow and far away when it is coming fast.',
              'Que algo se vea cada vez más ancho es la pista que usan tus ojos para calcular velocidad y distancia. Una moto es muy angosta para darla, así que puede verse lenta y lejana aunque venga rápido.'],
    w: 480, h: 210,
    draw: function () {
      return R(0, 150, 480, 14, 'f-road') + Ln(240, 14, 240, 200, 'f-axis') +
        T(120, 28, t('Car', 'Carro'), 'f-t f-tb') + T(360, 28, t('Motorcycle', 'Motocicleta'), 'f-t f-tb') +
        frontCar(46, 152, 0.45) + frontCar(160, 154, 1.6) + frontMoto(296, 152, 0.45) + frontMoto(404, 154, 1.6) +
        T(46, 190, t('Far', 'Lejos'), 'f-t') + T(160, 190, t('Near', 'Cerca'), 'f-t') + T(296, 190, t('Far', 'Lejos'), 'f-t') + T(404, 190, t('Near', 'Cerca'), 'f-t');
    }
  });

  def('p2-left-turn-scan', {
    label: ['Turning left: look at the oncoming lane once for cars and again for a motorcycle, and check the crosswalk you turn across.',
            'Vuelta a la izquierda: mira el carril de frente una vez para carros y otra para motos, y revisa el cruce peatonal que vas a atravesar.'],
    caption: ['Two checks, not one. A single headlight is probably a motorcycle, and it is closer and faster than it looks. Not sure? Wait. Green car = you.',
              'Dos revisiones, no una. Un solo faro probablemente es una moto, y está más cerca y va más rápido de lo que parece. ¿No estás seguro? Espera. Carro verde = tú.'],
    w: 480, h: 360,
    draw: function () {
      var zebra = '';
      for (var y = 134; y < 228; y += 12) zebra += R(150, y, 24, 6, 'f-zebra');
      return xroads(false) + zebra + car(215, 24, 180, 'f-car') + moto(215, 92, 180, 1.1) + arrow(215, 122, 215, 300, 'f-path f-path-ink', 'f-head-car') +
        car(265, 284, 0, 'f-you') + P('M265 258 Q265 155 196 155', 'f-path f-dash') + head(182, 155, 180) +
        T(384, 32, t('First, cars', 'Primero, carros'), 'f-t f-tb') + Ln(316, 28, 236, 24, 'f-brk') +
        T(384, 84, t(['Then motorcycles', 'and bicycles'], ['Luego, motos', 'y bicicletas']), 'f-t f-tb') + Ln(312, 88, 232, 92, 'f-brk') +
        T(84, 270, t(['Last, the', 'crosswalk'], ['Al final, el', 'cruce peatonal']), 'f-t f-tb') + Ln(118, 252, 150, 224, 'f-brk');
    }
  });

  def('p2-pass-cyclist', {
    label: ['Passing a cyclist: change lanes fully when the other lane is clear, or wait behind when a car is coming.',
            'Rebasar a un ciclista: cambia de carril por completo cuando el otro está libre, o espera detrás si viene un carro.'],
    caption: ['Slow down first and move over as far as you safely can. After passing, don’t cut back in or turn right across the rider’s path. Green car = you.',
              'Primero baja la velocidad y hazte a un lado lo más que puedas con seguridad. Después de rebasar, no te le cierres ni des vuelta a la derecha atravesándote en su camino. Carro verde = tú.'],
    w: 480, h: 282,
    draw: function () {
      function road(y) { return R(0, y, 480, 96, 'f-road') + white(y + 2) + white(y + 94) + Ln(0, y + 48, 480, y + 48, 'f-yl f-dash'); }
      return T(4, 24, t('Other lane clear: change lanes fully', 'Otro carril libre: cámbiate por completo'), 'f-t f-tb', 'start') + road(34) +
        car(44, 106, 90, 'f-you') + bike(236, 116, 90) + P('M70 106 C120 106 120 58 180 58 H290 C350 58 350 106 410 106', 'f-path f-dash') + head(424, 106, 0) +
        T(4, 166, t('Car coming: wait behind the cyclist', 'Viene un carro: espera detrás del ciclista'), 'f-t f-tb', 'start') + road(176) +
        car(110, 248, 90, 'f-you') + bike(236, 258, 90) + car(390, 200, -90, 'f-car') + arrow(362, 200, 290, 200, 'f-path f-path-ink', 'f-head-car');
    }
  });

  def('p2-door', {
    label: ['A parked car door opening into the path of a cyclist who is coming from behind.',
            'La puerta de un carro estacionado que se abre en el camino de un ciclista que viene por detrás.'],
    caption: ['Reaching across with the hand farthest from the door turns your body, so you see a cyclist before your door swings into their path. Green car = you.',
              'Al usar la mano que está más lejos de la puerta, tu cuerpo gira y ves al ciclista antes de que tu puerta se abra en su camino. Carro verde = tú.'],
    w: 480, h: 240,
    draw: function () {
      return R(0, 46, 480, 144, 'f-road') + R(0, 190, 480, 6, 'f-curb') + yellow(48) + dash(146) +
        car(290, 169, 90, 'f-you', 1.2) + Ln(300, 154, 290, 122, 'f-mark') +
        car(400, 169, 90, 'f-car', 1.2) + car(70, 169, 90, 'f-car', 1.2) +
        bike(120, 126, 90, 1.2) + Ln(150, 126, 258, 126, 'f-limit') + head(274, 126, 0, 'f-danger') +
        T(160, 92, t('Cyclist from behind', 'Ciclista por detrás'), 'f-t f-tb f-on-road') +
        T(240, 28, t('Before you open your door', 'Antes de abrir tu puerta'), 'f-t f-tb') +
        T(240, 222, t('Mirror, shoulder, then your far hand', 'Espejo, hombro y la mano más lejana'), 'f-t f-tb');
    }
  });

  function rig(x, y) { // tractor-trailer heading right; (x, y) = rear centre
    return R(x, y - 18, 150, 36, 'f-trailer', 3) + R(x + 154, y - 16, 42, 32, 'f-car', 6) + R(x + 182, y - 12, 8, 24, 'f-glass', 2) +
      R(x + 168, y - 22, 4, 6, 'f-ink') + R(x + 168, y + 16, 4, 6, 'f-ink');
  }
  def('p2-no-zones', {
    label: ['A truck’s four No-Zones: about 20 feet in front, up to 200 feet behind, about two lanes wide on the right, and a smaller one on the left.',
            'Las cuatro No-Zonas de un tráiler: unos 20 pies al frente, hasta 200 pies atrás, unos dos carriles de ancho a la derecha y una más chica a la izquierda.'],
    caption: ['Red = the truck driver can’t see you. The right side is the worst: it runs the whole length of the trailer. Not drawn to scale.',
              'Rojo = el conductor del tráiler no te ve. El lado derecho es el peor: corre todo el largo del remolque. El dibujo no está a escala.'],
    w: 480, h: 268,
    draw: function () {
      return R(0, 16, 480, 188, 'f-road') + yellow(18) + white(202) + dash(62) + dash(109) + dash(156, 0, 186) + dash(156, 394) +
        R(8, 66, 178, 40, 'f-zone', 6) + R(394, 66, 78, 40, 'f-zone', 6) + R(286, 22, 104, 37, 'f-zone', 6) + R(190, 112, 200, 87, 'f-zone', 6) +
        rig(192, 86) +
        T(97, 91, t('Up to 200 ft', 'Hasta 200 pies'), 'f-t f-tb f-on-road') + T(433, 91, t('20 ft', '20 pies'), 'f-t f-tb f-on-road') +
        T(338, 46, t('Left', 'Izquierda'), 'f-t f-tb f-on-road') + T(290, 150, t(['Right: about', '2 lanes wide'], ['Derecha: unos', '2 carriles']), 'f-t f-tb f-on-road') +
        T(240, 230, t(['Can’t see the driver’s face in the mirror?', 'The driver can’t see you.'], ['¿No ves la cara del conductor en su espejo?', 'Entonces no te puede ver a ti.']), 'f-t f-tb');
    }
  });

  def('p2-wide-right', {
    label: ['A truck swings wide to the left before turning right, leaving a gap on its right that is about to close. You stay back.',
            'Un tráiler se abre a la izquierda antes de dar vuelta a la derecha y deja un hueco a su derecha que está por cerrarse. Tú te quedas atrás.'],
    caption: ['When a truck drifts left at an intersection, don’t slip up the right side. Stay back and let the turn finish. Green car = you.',
              'Cuando un tráiler se va a la izquierda en una intersección, no te metas por la derecha. Quédate atrás y deja que termine la vuelta. Carro verde = tú.'],
    w: 480, h: 366,
    draw: function () {
      return R(130, 0, 168, 366, 'f-road') + R(298, 50, 182, 100, 'f-road') + Ln(182, 0, 182, 366, 'f-yl') + yellow(100, 298) +
        Ln(240, 160, 240, 366, 'f-wl f-dash') + Ln(296, 152, 296, 366, 'f-wl') +
        R(244, 150, 50, 130, 'f-zone', 6) +
        g(212, 214, 4, R(-18, -74, 36, 148, 'f-trailer', 3)) + g(232, 114, 44, R(-17, -22, 34, 44, 'f-car', 6) + R(-13, -16, 26, 8, 'f-glass', 2)) +
        P('M256 94 Q282 88 304 108 Q324 125 400 125', 'f-path f-path-ink f-dash') + head(416, 125, 0, 'f-head-car') +
        car(269, 334, 0, 'f-you') +
        T(64, 170, t(['Truck swings', 'left first'], ['Primero se', 'abre a la', 'izquierda']), 'f-t f-tb') +
        T(392, 206, t(['This gap', 'is closing'], ['Este hueco', 'se cierra']), 'f-t f-tb') + Ln(344, 210, 300, 212, 'f-brk') +
        T(392, 334, t('You: stay back', 'Tú: quédate atrás'), 'f-t f-tb');
    }
  });

  def('p2-truck-stop', {
    label: ['From 60 mph on dry pavement, a loaded 18-wheeler needs about 525 feet to stop, nearly double what a car needs.',
            'Desde 60 mph en pavimento seco, un tráiler cargado necesita unos 525 pies para parar, casi el doble que un carro.'],
    caption: ['From 60 mph on dry pavement, that is nearly double what your car needs and close to two football fields. The gap a trucker leaves in front is a stopping cushion, so never cut in and brake. Green car = you.',
              'Desde 60 mph en pavimento seco, es casi el doble de lo que necesita tu carro y casi dos campos de fútbol americano. El hueco que el tráiler deja enfrente es su colchón de frenado, así que nunca te metas ahí a frenar. Carro verde = tú.'],
    w: 480, h: 182,
    draw: function () {
      return T(4, 22, t('Your car', 'Tu carro'), 'f-t f-tb', 'start') + R(0, 34, 480, 46, 'f-road') + car(28, 57, 90, 'f-you') + R(54, 47, 216, 20, 'f-react', 3) + stopBar(274, 40, 74) +
        T(4, 112, t('Loaded 18-wheeler: about 525 ft', 'Tráiler cargado: unos 525 pies'), 'f-t f-tb', 'start') + R(0, 124, 480, 46, 'f-road') +
        R(4, 132, 34, 30, 'f-trailer', 3) + R(39, 134, 13, 26, 'f-car', 4) + R(54, 137, 396, 20, 'f-brake', 3) + stopBar(454, 130, 164);
    }
  });

  def('p2-oversize', {
    caption: ['These loads stop and turn even more slowly than an ordinary truck. Pass only with a long clear view, and don’t cut back in until you see the whole load in your rearview mirror.',
              'Estas cargas frenan y dan vuelta todavía más despacio que un camión normal. Rebasa solo si ves lejos hacia adelante, y no regreses al carril hasta ver toda la carga en tu espejo retrovisor.'],
    html: function () {
      return h.grid([
        { icon: 'megaphone', c: 'gold', h: ['OVERSIZE LOAD banner', 'Manta de OVERSIZE LOAD'], d: ['Wider, longer, taller, or heavier than normal', 'Más ancha, larga, alta o pesada de lo normal'] },
        { icon: 'chequered-flag', c: 'red', h: ['Red or orange flags', 'Banderas rojas o anaranjadas'], d: ['On the corners of the load', 'En las esquinas de la carga'] },
        { icon: 'light-bulb', c: 'orange', h: ['Flashing amber lights', 'Luces ámbar intermitentes'], d: ['Leave a long following distance', 'Deja una distancia de seguimiento larga'] },
        { icon: 'automobile', c: 'blue', h: ['Escort vehicles', 'Vehículos escolta'], d: ['Ahead and behind; follow their directions', 'Adelante y atrás; sigue sus indicaciones'] }
      ]);
    }
  });

  def('p2-move-over-fines', {
    caption: ['Penalties for breaking the Move Over law, Transportation Code §545.157.',
              'Castigos por no cumplir la ley Move Over, Código de Transporte §545.157.'],
    html: function () {
      return h.ladder([
        { lvl: ['First time', 'Primera vez'], h: ['Fine of $500 to $1,250', 'Multa de $500 a $1,250'] },
        { lvl: ['Repeat', 'Reincidencia'], h: ['Fine of $1,000 to $2,000', 'Multa de $1,000 a $2,000'], d: ['Within five years', 'Dentro de cinco años'] },
        { lvl: ['Someone hurt', 'Con lesiones'], h: ['Class A misdemeanor', 'Delito menor Clase A'], d: ['Up to a year in jail and a $4,000 fine', 'Hasta un año de cárcel y una multa de $4,000'] }
      ]);
    }
  });

  def('p2-pull-right', {
    label: ['An ambulance comes up from behind: pull to the right edge and stop. If you are in an intersection, cross it first, then pull over.',
            'Una ambulancia viene por detrás: oríllate a la derecha y detente. Si estás en una intersección, crúzala primero y luego oríllate.'],
    caption: ['Signal, slow smoothly, move right, and stop until it has passed. Then look for a second one before you merge back. Green car = you.',
              'Pon la direccional, baja la velocidad con suavidad, muévete a la derecha y detente hasta que pase. Luego fíjate si viene otro antes de incorporarte. Carro verde = tú.'],
    w: 480, h: 292,
    draw: function () {
      function road(y) { return R(0, y, 480, 72, 'f-road') + R(0, y + 72, 480, 28, 'f-shoulder') + white(y + 2) + white(y + 72) + yellow(y + 30) + yellow(y + 35); }
      return T(4, 24, t('Pull to the right edge and stop', 'Oríllate a la derecha y detente'), 'f-t f-tb', 'start') + road(34) +
        ambulance(50, 88, 90) + P('M84 88 H330', 'f-path f-path-ink') + head(344, 88, 0, 'f-head-car') +
        car(250, 121, 90, 'f-you') + stopBar(284, 108, 134) +
        T(4, 166, t('In an intersection: cross it, then pull over', 'En una intersección: crúzala y luego oríllate'), 'f-t f-tb', 'start') + road(176) +
        R(170, 176, 76, 116, 'f-road') + ambulance(50, 230, 90) + car(208, 230, 90, 'f-you') + P('M234 230 C290 230 300 262 340 262 H376', 'f-path f-dash') + head(390, 262, 0) + stopBar(402, 250, 276);
    }
  });

  def('p2-first-at-crash', {
    caption: ['Don’t move an injured person unless they are in immediate danger, such as from a fire. Leave once responders no longer need you.',
              'No muevas a una persona herida a menos que esté en peligro inmediato, como por un incendio. Vete cuando los rescatistas ya no te necesiten.'],
    html: function () {
      return h.steps([
        { icon: 'motorway', c: 'olive', h: ['Pull well off the road, past the scene', 'Oríllate bien fuera del camino, pasando la escena'], d: ['Don’t become a second crash', 'No te conviertas en un segundo choque'] },
        { icon: 'warning', c: 'orange', h: ['Turn on your hazard lights', 'Prende tus intermitentes de emergencia'] },
        { icon: 'mobile-phone', c: 'blue', h: ['Call 911 with an exact location', 'Llama al 911 con la ubicación exacta'], d: ['Road name, direction, and mile marker, exit, or cross street', 'Nombre del camino, dirección y marcador de milla, salida o calle transversal'] },
        { icon: 'megaphone', c: 'teal', h: ['Say what you see', 'Di lo que ves'], d: ['How many vehicles, anyone hurt, any fire or leaking fuel', 'Cuántos vehículos, si hay heridos, fuego o gasolina derramada'] },
        { icon: 'shield', c: 'green', h: ['Stay off the travel lanes', 'Mantente fuera de los carriles'], d: ['Follow the responders’ directions', 'Sigue las indicaciones de los rescatistas'] }
      ]);
    }
  });

  def('p2-bus-dividers', {
    caption: ['Paint does not stop a child chasing a ball, so paint does not excuse you from stopping. Green car = you.',
              'La pintura no detiene a un niño que persigue una pelota, así que la pintura no te exenta de pararte. Carro verde = tú.'],
    html: function () {
      function base(mid, stop) {
        return R(0, 8, 200, 144, 'f-road') + Ln(0, 10, 200, 10, 'f-wl') + Ln(0, 150, 200, 150, 'f-wl') + mid +
          g(134, 128, 0, bus(0, 0, 90), 0.85) + car(30, 126, 90, 'f-you') + Ln(64, 112, 64, 142, 'f-stopbar') +
          (stop ? car(168, 34, -90, 'f-car') + Ln(134, 20, 134, 48, 'f-stopbar') : car(150, 34, -90, 'f-car') + arrow(122, 34, 60, 34, 'f-path f-path-ink', 'f-head-car'));
      }
      var vb = [200, 160];
      return h.cards([
        { vb: vb, h: ['Double yellow line', 'Doble línea amarilla'], d: ['Both directions stop', 'Se detienen las dos direcciones'], g: function () {
          return base(Ln(0, 77, 200, 77, 'f-yl') + Ln(0, 83, 200, 83, 'f-yl'), true); } },
        { vb: vb, h: ['Center turn lane', 'Carril central de vueltas'], d: ['Both directions stop', 'Se detienen las dos direcciones'], g: function () {
          return base(Ln(0, 56, 200, 56, 'f-yl') + Ln(0, 62, 200, 62, 'f-yl f-dash') + Ln(0, 94, 200, 94, 'f-yl f-dash') + Ln(0, 100, 200, 100, 'f-yl'), true); } },
        { vb: vb, h: ['Median or barrier', 'Camellón o barrera'], d: ['Only the bus’s side stops', 'Solo se detiene el lado del autobús'], g: function () {
          return base(R(-2, 60, 204, 36, 'f-median'), false); } }
      ], 'three');
    }
  });

  def('p2-school-zone', {
    caption: ['The lower limit counts only while the lights flash or a sign says the zone is active. Read the number on the sign: it replaces the normal limit on that stretch.',
              'El límite más bajo cuenta solo mientras las luces parpadean o un letrero dice que la zona está activa. Lee el número del letrero: reemplaza al límite normal en ese tramo.'],
    html: function () {
      function sign(on) {
        return Ln(70, 160, 70, 186, 'f-post') + R(34, 44, 72, 22, 'f-ygreen f-sign-edge', 3) + T(70, 60, 'SCHOOL', 'f-sign-t') +
          R(34, 66, 72, 70, 'f-white f-sign-edge', 3) + T(70, 81, 'SPEED', 'f-sign-t') + T(70, 95, 'LIMIT', 'f-sign-t') + T(70, 127, '20', 'f-sign-n') +
          R(34, 136, 72, 26, 'f-white f-sign-edge', 3) + T(70, 147, 'WHEN', 'f-sign-xs') + T(70, 157, 'FLASHING', 'f-sign-xs') +
          C(70, 24, 11, (on ? 'f-yellow' : 'f-lamp-off') + ' f-sign-edge') + (on ? rays(70, 24, 16, 22, 'f-ray') : '');
      }
      var vb = [140, 186];
      return h.cards([
        { vb: vb, h: ['Lights flashing', 'Luces parpadeando'], d: ['Active: drop to the school-zone limit right away', 'Activa: baja de inmediato al límite de zona escolar'], g: function () { return sign(true); } },
        { vb: vb, h: ['Lights off', 'Luces apagadas'], d: ['Not active: the normal limit applies', 'No está activa: aplica el límite normal'], g: function () { return sign(false); } }
      ], 'two');
    }
  });

  def('p2-bus-lights', {
    caption: ['Stay stopped until the red lights stop flashing, the driver signals you to go, or the bus starts moving. Then check both sides for a late runner.',
              'Quédate detenido hasta que las luces rojas dejen de parpadear, el chofer te indique que avances o el autobús arranque. Luego mira a los dos lados por si viene un niño atrasado.'],
    html: function () {
      function rear(lit) {
        function lamp(x) { return C(x, 34, 7, lit + ' f-sign-edge') + rays(x, 34, 11, 16, 'f-ray'); }
        return R(44, 120, 16, 16, 'f-tire', 3) + R(100, 120, 16, 16, 'f-tire', 3) + R(34, 14, 92, 110, 'f-yellow f-edge', 10) +
          T(80, 64, 'SCHOOL BUS', 'f-sign-xs') + R(50, 70, 60, 26, 'f-glass', 4) + R(38, 110, 84, 7, 'f-ink', 2) + lamp(54) + lamp(106) +
          (lit === 'f-red' ? Ln(34, 84, 26, 84, 'f-post') + octagon(13, 84, 16, 'f-red') : '');
      }
      var vb = [160, 140];
      return h.cards([
        { vb: vb, h: ['Amber lights flashing', 'Luces ámbar parpadeando'], d: ['About to stop: start slowing now', 'Está por pararse: empieza a bajar la velocidad'], g: function () { return rear('f-orange'); } },
        { vb: vb, h: ['Red lights, stop arm out', 'Luces rojas, brazo afuera'], d: ['Stop completely and stay stopped', 'Detente por completo y quédate así'], g: function () { return rear('f-red'); } }
      ], 'two');
    }
  });

  def('p2-danger-zone', {
    label: ['School bus from above with a danger zone of about 10 feet on every side and a child hidden near the front bumper.',
            'Autobús escolar visto desde arriba con una zona de peligro de unos 10 pies por todos lados y un niño escondido junto a la defensa delantera.'],
    caption: ['Inside this area a small child can be hidden from the bus driver and from you, most of all beside the front bumper.',
              'Dentro de esta área un niño pequeño puede quedar escondido del chofer del autobús y de ti, sobre todo junto a la defensa delantera.'],
    w: 480, h: 250,
    draw: function () {
      return R(0, 40, 480, 170, 'f-road') + R(96, 48, 276, 154, 'f-zone', 12) +
        R(146, 94, 176, 62, 'f-yellow f-edge', 8) + R(296, 101, 14, 48, 'f-glass', 3) +
        T(220, 130, 'SCHOOL BUS', 'f-sign-t') + person(344, 130, 'f-ped') +
        Ln(234, 52, 234, 90, 'f-wl') + Ln(228, 52, 240, 52, 'f-wl') + Ln(228, 90, 240, 90, 'f-wl') + T(246, 76, t('10 ft', '10 pies'), 'f-t f-tb f-on-road', 'start') +
        T(234, 26, t('Danger zone on every side', 'Zona de peligro por todos lados'), 'f-t f-tb') +
        Ln(352, 146, 400, 206, 'f-wl') + T(400, 234, t('Hidden child', 'Niño escondido'), 'f-t f-tb');
    }
  });

  def('p2-rail-signs', {
    caption: ['The round yellow sign comes first, before the crossing. At the crossing, the X-shaped crossbuck means the same as a yield sign: the train goes first.',
              'Primero aparece el letrero amarillo redondo, antes del cruce. En el cruce, la cruz de San Andrés significa lo mismo que un ceda el paso: el tren va primero.'],
    html: function () {
      function bar(a) { return '<rect x="-54" y="-10" width="108" height="20" rx="2" class="f-white f-sign-edge" transform="rotate(' + a + ')"/>'; }
      var vb = [120, 120];
      return h.cards([
        { vb: vb, h: ['Advance warning', 'Aviso anticipado'], d: ['A crossing is ahead: slow down and start looking', 'Hay un cruce adelante: baja la velocidad y empieza a mirar'], g: function () {
          return C(60, 60, 50, 'f-yellow f-sign-edge') + Ln(28, 28, 92, 92, 'f-sign-line') + Ln(92, 28, 28, 92, 'f-sign-line') + T(32, 67, 'R', 'f-sign-n2') + T(88, 67, 'R', 'f-sign-n2'); } },
        { vb: vb, h: ['Pavement marking', 'Marca en el pavimento'], d: ['White X with RR, and a stop line', 'X blanca con RR y una línea de alto'], g: function () {
          return R(20, 0, 80, 120, 'f-road') + Ln(20, 12, 100, 12, 'f-wl f-thick') + Ln(34, 38, 86, 108, 'f-mark') + Ln(86, 38, 34, 108, 'f-mark') + T(36, 80, 'R', 'f-sign-inv') + T(84, 80, 'R', 'f-sign-inv'); } },
        { vb: vb, h: ['Crossbuck', 'Cruz de San Andrés'], d: ['Yield: the train always has the right-of-way', 'Cede el paso: el tren siempre tiene el derecho de paso'], g: function () {
          return Ln(60, 50, 60, 120, 'f-post') + g(60, 50, 0, bar(40) + bar(-40)); } },
        { vb: vb, h: ['Number of tracks', 'Número de vías'], d: ['A second train can come on the other track', 'Puede venir un segundo tren por la otra vía'], g: function () {
          return Ln(60, 0, 60, 120, 'f-post') + R(22, 26, 76, 60, 'f-white f-sign-edge', 4) + T(60, 54, '2', 'f-sign-n2') + T(60, 74, 'TRACKS', 'f-sign-t'); } }
      ], 'four');
    }
  });

  def('p2-train-width', {
    label: ['A train seen from the front is wider than the rails: at least 3 feet on each side.',
            'Un tren visto de frente es más ancho que los rieles: por lo menos 3 pies de cada lado.'],
    caption: ['The train overhangs the track, so stopping right at the rail is not safe. That is why the law sets a 15-foot minimum.',
              'El tren sobresale de la vía, así que detenerte justo en el riel no es seguro. Por eso la ley fija un mínimo de 15 pies.'],
    w: 480, h: 262,
    draw: function () {
      return R(0, 182, 480, 14, 'f-dirt') + R(134, 176, 212, 9, 'f-tie', 2) + R(194, 164, 12, 13, 'f-ink', 2) + R(274, 164, 12, 13, 'f-ink', 2) +
        R(149, 16, 182, 138, 'f-train', 14) + R(170, 34, 60, 34, 'f-glass-outline', 5) + R(250, 34, 60, 34, 'f-glass-outline', 5) +
        C(240, 92, 10, 'f-yellow') + C(176, 124, 8, 'f-yellow') + C(304, 124, 8, 'f-yellow') + R(188, 146, 24, 18, 'f-ink', 3) + R(268, 146, 24, 18, 'f-ink', 3) +
        Ln(149, 156, 149, 204, 'f-limit') + Ln(331, 156, 331, 204, 'f-limit') +
        bracket(149, 200, 206, t(['At least', '3 ft'], ['Al menos', '3 pies'])) + bracket(280, 331, 206, t(['At least', '3 ft'], ['Al menos', '3 pies'])) +
        T(72, 80, t(['Wider than', 'the rails'], ['Más ancho que', 'los rieles']), 'f-t f-tb');
    }
  });

  def('p2-room-beyond', {
    label: ['Two crossings: with no room on the far side you wait before the stop line; with room for your whole car past the far rail you may cross.',
            'Dos cruces: si no hay espacio del otro lado, esperas antes de la línea de alto; si cabe todo tu carro más allá del riel lejano, puedes cruzar.'],
    caption: ['Never enter unless your whole vehicle fits on the other side, at least 15 feet past the far rail. Green car = you.',
              'Nunca entres a menos que todo tu vehículo quepa del otro lado, por lo menos 15 pies más allá del riel lejano. Carro verde = tú.'],
    w: 480, h: 280,
    draw: function () {
      function row(y) {
        var ties = '';
        for (var i = 0; i < 4; i++) ties += R(186, y + 4 + i * 15, 50, 6, 'f-tie');
        return R(0, y, 480, 62, 'f-road') + white(y + 2) + white(y + 60) + ties + Ln(198, y - 3, 198, y + 68, 'f-rail') + Ln(224, y - 3, 224, y + 68, 'f-rail') + Ln(142, y + 4, 142, y + 58, 'f-wl f-thick');
      }
      return T(4, 22, t('No room: wait before the stop line', 'No hay espacio: espera antes de la línea'), 'f-t f-tb', 'start') + row(38) +
        car(112, 69, 90, 'f-you') + car(266, 69, 90, 'f-car') + car(326, 69, 90, 'f-car') + car(386, 69, 90, 'f-car') + car(446, 69, 90, 'f-car') +
        T(4, 138, t('Room for your whole car: cross', 'Cabe todo tu carro: cruza'), 'f-t f-tb', 'start') + row(154) +
        car(112, 185, 90, 'f-you') + R(274, 168, 60, 34, 'f-okzone', 7) + car(390, 185, 90, 'f-car') + car(448, 185, 90, 'f-car') +
        Ln(170, 185, 290, 185, 'f-path f-dash') + head(306, 185, 0) + bracket(226, 274, 238, t('15 ft or more', '15 pies o más'));
    }
  });

  def('p2-stalled', {
    label: ['Car stalled on the tracks with a train coming: people move toward the train and away from the tracks at a 45-degree angle, because debris flies forward.',
            'Carro atorado en las vías con un tren en camino: la gente va hacia el tren y lejos de las vías en un ángulo de 45 grados, porque los restos salen hacia adelante.'],
    caption: ['Get everyone out, even if no train is in sight. Once you are safe, call the number on the blue sign and give the crossing’s DOT number. No sign? Call 911. Green car = you.',
              'Saca a todos, aunque no se vea ningún tren. Ya a salvo, llama al número del letrero azul y da el número DOT del cruce. ¿No hay letrero? Llama al 911. Carro verde = tú.'],
    w: 480, h: 310,
    draw: function () {
      var ties = '';
      for (var x = 4; x < 480; x += 22) ties += R(x, 146, 8, 48, 'f-tie');
      return R(220, 0, 80, 310, 'f-road') + Ln(260, 0, 260, 140, 'f-yl') + Ln(260, 200, 260, 310, 'f-yl') + ties + Ln(0, 156, 480, 156, 'f-rail') + Ln(0, 184, 480, 184, 'f-rail') +
        Poly('300,158 478,122 478,218 300,182', 'f-zone') +
        R(4, 142, 104, 56, 'f-train', 8) + R(84, 150, 16, 40, 'f-glass-outline', 3) + arrow(114, 170, 172, 170, 'f-sign-line', 'f-ink') +
        car(280, 170, 0, 'f-you') +
        person(242, 124, 'f-ped') + Ln(224, 106, 166, 48, 'f-path') + head(152, 34, -135, 'f-you', 15) +
        T(82, 66, t(['Toward the train,', 'away from', 'the tracks'], ['Hacia el tren,', 'lejos de', 'las vías']), 'f-t f-tb') +
        T(392, 106, t('Debris flies this way', 'Los restos salen acá'), 'f-t f-tb') +
        Ln(340, 282, 340, 308, 'f-post') + R(314, 232, 52, 50, 'f-blue f-sign-edge', 4) + T(340, 263, 'ENS', 'f-sign-inv2') +
        T(376, 252, t(['Blue sign:', 'call it in'], ['Letrero azul:', 'llama']), 'f-t f-tb', 'start');
    }
  });

  // ==================== Chapters ====================
  GLVisuals.add({
    '2.1': {
      s: [
        { at: 0, t: ['Seat and steering wheel first', 'Primero el asiento y el volante'] },
        { at: 3, t: ['Mirrors and blind spots', 'Espejos y puntos ciegos'] },
        { at: 5, t: ['Belt, head restraint, and phone', 'Cinturón, reposacabezas y teléfono'] },
        { at: 8, t: ['Walk around, start, and move off', 'Da la vuelta, prende y arranca'] },
        { at: 12, t: ['After you stop, and unfamiliar cars', 'Al detenerte, y carros que no conoces'] }
      ],
      f: [{ after: 2, kind: 'p2-seat-setup' }, { after: 3, kind: 'p2-bge-mirrors' }, { after: 4, kind: 'blind-spots' }, { after: 9, kind: 'p2-operating-space' }, { after: 10, kind: 'p2-start-steps' }],
      m: [
        [['BGE mirror setup', 'Espejos con el método BGE'], ['Side mirrors show the next lane, not your own car', 'Los laterales muestran el carril de junto, no tu propio carro']],
        [['Right seat distance', 'Distancia correcta del asiento'], ['Knee still bends slightly with the brake pressed to the floor', 'La rodilla sigue un poco doblada con el freno a fondo']],
        [['Walk-around before you get in', 'Vuelta al carro antes de subirte'], ['Finds children, pets, or toys too low to see from the seat', 'Descubre niños, mascotas o juguetes que no ves desde el asiento']],
        [['Vehicle operating space', 'Espacio de operación del vehículo'], ['The front, rear, sides, and four corners around your car', 'El frente, la parte de atrás, los lados y las cuatro esquinas']],
        [['Red dashboard light stays on', 'Luz roja del tablero que no se apaga'], ['Don’t drive until it is checked', 'No manejes hasta que la revisen']],
        [['Car you have never driven', 'Carro que nunca has manejado'], ['Use the owner’s manual to find lights, wipers, and parking brake', 'Busca faros, limpiaparabrisas y freno de mano en el manual']]
      ]
    },
    '2.2': {
      s: [
        { at: 0, t: ['Look far ahead, not at one bumper', 'Mira lejos, no una sola defensa'] },
        { at: 3, t: ['SEE iT: search, evaluate, execute', 'SEE iT: buscar, evaluar, ejecutar'] },
        { at: 8, t: ['Practice by saying it out loud', 'Practica diciéndolo en voz alta'] },
        { at: 10, t: ['Three distances and one full cycle', 'Tres distancias y un ciclo completo'] },
        { at: 12, t: ['Risk levels and common mistakes', 'Niveles de riesgo y errores comunes'] }
      ],
      f: [{ after: 3, kind: 'p2-see-it' }, { after: 5, kind: 'p2-vision' }, { after: 6, kind: 'p2-spaces' }, { after: 10, kind: 'p2-three-ranges' }, { after: 11, kind: 'p2-see-it-street' }, { after: 12, kind: 'p2-risk-levels' }],
      m: [
        [['12 to 15 seconds ahead', 'De 12 a 15 segundos adelante'], ['Where your eyes should aim most of the time', 'Hacia donde deben apuntar tus ojos casi siempre']],
        [['Central vision', 'Visión central'], ['A narrow cone for reading signs and sharp detail', 'Un cono angosto para leer letreros y ver detalles']],
        [['Peripheral vision', 'Visión periférica'], ['Notices movement at the edges and pulls your eyes there', 'Nota movimiento en las orillas y jala tus ojos hacia ahí']],
        [['Changing space', 'Espacio cambiante'], ['Open now but about to close, like a light green for a while', 'Abierto pero por cerrarse, como un semáforo con rato en verde']],
        [['Commentary driving', 'Manejo comentado'], ['Saying what you see, what it means, and what you’ll do', 'Decir lo que ves, lo que significa y lo que vas a hacer']],
        [['Execute', 'Ejecutar'], ['Change speed, change position, or communicate', 'Cambiar la velocidad, cambiar la posición o comunicarte']]
      ]
    },
    '2.3': {
      s: [
        { at: 0, t: ['The SMOG routine, every time', 'La rutina SMOG, cada vez'] },
        { at: 3, t: ['The law and the right gap', 'La ley y el espacio correcto'] },
        { at: 5, t: ['Traps and bad places to change lanes', 'Trampas y malos lugares para cambiarte'] },
        { at: 7, t: ['Steer gently and help others', 'Gira con suavidad y ayuda a otros'] }
      ],
      f: [{ after: 0, kind: 'blind-spots' }, { after: 1, kind: 'p2-smog' }, { after: 2, kind: 'p2-abort' }, { after: 4, kind: 'p2-gap' }, { after: 5, kind: 'p2-center-lane' }],
      m: [
        [['Car appears after you start moving over', 'Aparece un carro cuando ya te movías'], ['Steer smoothly back into your original lane', 'Regresa suavemente a tu carril original']],
        [['At least 3 seconds', 'Al menos 3 segundos'], ['How long to signal before you move over', 'Cuánto tiempo poner la direccional antes de moverte']],
        [['A cut-off, not a gap', 'Una cerrada, no un espacio'], ['It only works if the driver behind slows down', 'Solo funciona si el conductor de atrás baja la velocidad']],
        [['Double solid white line', 'Doble línea blanca continua'], ['Never cross it', 'Nunca la cruces']],
        [['You need to cross several lanes', 'Necesitas cruzar varios carriles'], ['One at a time, with a full check before each', 'Uno a la vez, con una revisión completa antes de cada uno']],
        [['Someone signals to enter ahead of you', 'Alguien pone la direccional para entrar delante'], ['Ease off and let them in', 'Levanta el pie y déjalo entrar']]
      ]
    },
    '2.5': {
      s: [
        { at: 0, t: ['Why belts matter, and the law', 'Por qué importa el cinturón, y la ley'] },
        { at: 2, t: ['Belts and airbags work together', 'El cinturón y la bolsa de aire, juntos'] },
        { at: 4, t: ['Child seats', 'Asientos para niños'] },
        { at: 6, t: ['Hot cars, pets, and loose objects', 'Carros calientes, mascotas y objetos sueltos'] },
        { at: 9, t: ['Head restraints and how you sit', 'La cabecera y cómo te sientas'] }
      ],
      f: [{ after: 2, kind: 'belt-fit' }, { after: 3, kind: 'p2-ten-inches' }, { after: 4, kind: 'p2-belt-fines' }, { after: 5, kind: 'child-seat-stages' }, { after: 7, kind: 'p2-hot-car' }, { after: 9, kind: 'p2-head-restraint' }],
      m: [
        [['Lap belt', 'Banda de la cadera'], ['Low and snug on the hips, never on the stomach', 'Baja y ajustada en la cadera, nunca en el estómago']],
        [['About 10 inches', 'Unas 10 pulgadas'], ['Space between your breastbone and the steering wheel', 'Espacio entre tu esternón y el volante']],
        [['Rear-facing child seat', 'Asiento infantil orientado hacia atrás'], ['Never goes in front of an active airbag', 'Nunca va frente a una bolsa de aire activa']],
        [['Booster seat', 'Asiento elevador'], ['Raises a child so the adult belt fits', 'Levanta al niño para que le quede el cinturón de adulto']],
        [['Child alone in a hot car', 'Niño solo en un carro caliente'], ['Call 911 right away', 'Llama al 911 de inmediato']],
        [['Head restraint pushed all the way down', 'Cabecera bajada hasta el fondo'], ['Can act as a pivot and make whiplash worse', 'Puede ser un punto de giro que empeora el latigazo']]
      ]
    },
    '3.1': {
      s: [
        { at: 0, t: ['Hands at 9 and 3', 'Manos en el 9 y el 3'] },
        { at: 3, t: ['Your grip and how to turn', 'Tu agarre y cómo dar vuelta'] },
        { at: 6, t: ['Look where you want to go', 'Mira hacia donde quieres ir'] },
        { at: 10, t: ['Sit right, then steer around trouble', 'Siéntate bien y esquiva el peligro'] },
        { at: 12, t: ['Off the pavement, or a heavy wheel', 'Fuera del pavimento, o volante pesado'] }
      ],
      f: [{ after: 2, kind: 'p2-hands' }, { after: 5, kind: 'p2-steer-methods' }, { after: 7, kind: 'p2-look-escape' }, { after: 10, kind: 'p2-ten-inches' }, { after: 12, kind: 'p2-edge-recovery' }],
      m: [
        [['Hands at 9 and 3', 'Manos en el 9 y el 3'], ['Keeps hands beside the airbag’s path, not over it', 'Deja las manos al lado de la bolsa de aire, no encima']],
        [['Push-pull steering', 'Dirección empuja-jala'], ['Everyday turns without crossing your arms', 'Vueltas de todos los días sin cruzar los brazos']],
        [['Hand-over-hand steering', 'Dirección mano-sobre-mano'], ['Only for slow, tight moves like parking', 'Solo para maniobras lentas y cerradas, como estacionarte']],
        [['Target fixation', 'Fijación en el blanco'], ['Steering toward whatever you stare at', 'Dirigir el carro hacia lo que te quedas viendo']],
        [['Right wheels drop off the pavement', 'Las llantas derechas se salen del pavimento'], ['Hold straight until you slow, then ease back on', 'Sigue derecho hasta bajar la velocidad y regresa poco a poco']],
        [['Engine stalls and the wheel gets heavy', 'Se apaga el motor y el volante pesa'], ['It still works: steer harder and pull to a safe spot', 'Todavía funciona: gira con más fuerza y busca un lugar seguro']]
      ]
    },
    '3.2': {
      s: [
        { at: 0, t: ['Stopping is two distances', 'Detenerte son dos distancias'] },
        { at: 4, t: ['Rain and following distance', 'La lluvia y la distancia de seguimiento'] },
        { at: 7, t: ['ABS, work zones, and reaction time', 'ABS, zonas de trabajo y tiempo de reacción'] },
        { at: 10, t: ['Emergency stops and hot brakes', 'Frenadas de emergencia y frenos calientes'] },
        { at: 12, t: ['Smooth everyday stops', 'Frenar con suavidad todos los días'] }
      ],
      f: [{ after: 3, kind: 'p2-double-speed' }, { after: 4, kind: 'p2-dry-wet' }, { after: 6, kind: 'following-distance' }, { after: 10, kind: 'p2-abs' }, { after: 12, kind: 'p2-rear-tires' }],
      m: [
        [['Reaction distance', 'Distancia de reacción'], ['Travel before your foot presses the brake', 'Lo que avanzas antes de que tu pie pise el freno']],
        [['Speed doubles', 'La velocidad se duplica'], ['Braking energy becomes four times as much', 'La energía que hay que frenar se cuadruplica']],
        [['Brake pedal pulses in a hard stop', 'El pedal vibra en una frenada fuerte'], ['ABS is working: keep pressing and steer', 'El ABS está trabajando: sigue pisando y gira']],
        [['Long, steep downhill', 'Bajada larga y empinada'], ['Shift to a lower gear first so the brakes don’t overheat', 'Antes, cambia a una velocidad más baja para no sobrecalentar los frenos']],
        [['Covering the brake', 'Cubrir el freno'], ['Foot held just over the pedal, ready to press', 'El pie justo arriba del pedal, listo para pisar']],
        [['Stopped behind another vehicle', 'Detenido detrás de otro vehículo'], ['You should still see its rear tires on the pavement', 'Todavía debes ver sus llantas traseras en el pavimento']]
      ]
    },
    '3.3': {
      s: [
        { at: 0, t: ['Your tires have a grip budget', 'Tus llantas tienen un presupuesto de agarre'] },
        { at: 4, t: ['How weight moves', 'Cómo se mueve el peso'] },
        { at: 7, t: ['One input at a time', 'Un movimiento a la vez'] },
        { at: 10, t: ['Pitch, roll, yaw, and skids', 'Cabeceo, balanceo, guiñada y derrapes'] },
        { at: 15, t: ['Your body, the road, and the load', 'Tu cuerpo, el camino y la carga'] }
      ],
      f: [{ after: 1, kind: 'p2-grip-budget' }, { after: 5, kind: 'p2-weight' }, { after: 7, kind: 'p2-corner' }, { after: 12, kind: 'p2-pitch-roll-yaw' }, { after: 13, kind: 'p2-skids' }],
      m: [
        [['Hard braking while turning', 'Frenar fuerte mientras das vuelta'], ['Asks the tires for more grip than they have', 'Les pide a las llantas más agarre del que tienen']],
        [['Pitch', 'Cabeceo'], ['Nose dives under braking, lifts under gas', 'El frente se clava al frenar y se levanta al acelerar']],
        [['Roll', 'Balanceo'], ['The body leans toward the outside of a turn', 'La carrocería se inclina hacia afuera de la vuelta']],
        [['Oversteer', 'Sobreviraje'], ['Rear tires lose grip and the back swings out', 'Las llantas traseras pierden agarre y la parte de atrás se abre']],
        [['Understeer', 'Subviraje'], ['Front tires lose grip and the car plows straight', 'Las llantas delanteras pierden agarre y el carro sigue de frente']],
        [['Electronic stability control (ESC)', 'Control electrónico de estabilidad (ESC)'], ['Brakes single wheels to help, but can’t create grip', 'Frena llantas individuales para ayudar, pero no crea agarre']]
      ]
    },
    '4.1': {
      s: [
        { at: 0, t: ['The law says who must yield', 'La ley dice quién debe ceder'] },
        { at: 3, t: ['T-intersections, left turns, and roundabouts', 'Intersecciones en T, vueltas y glorietas'] },
        { at: 6, t: ['Emergency vehicles and pedestrians', 'Vehículos de emergencia y peatones'] },
        { at: 9, t: ['Texas rules, signals, and school buses', 'Reglas de Texas, semáforos y autobuses escolares'] },
        { at: 12, t: ['When other drivers make mistakes', 'Cuando otros conductores se equivocan'] }
      ],
      f: [{ after: 1, kind: 'four-way-stop' }, { after: 3, kind: 'p2-t-intersection' }, { after: 4, kind: 'left-turn-yield' }, { after: 5, kind: 'p2-roundabout' }, { after: 11, kind: 'school-bus' }, { after: 12, kind: 'p2-wave' }],
      m: [
        [['Two cars stop at the same time', 'Dos carros se paran al mismo tiempo'], ['The one on the right goes first', 'Pasa primero el de la derecha']],
        [['Turning left with no green arrow', 'Vuelta a la izquierda sin flecha verde'], ['Yield to oncoming traffic, then go in a real gap', 'Cede al tráfico de frente y espera un hueco real']],
        [['Entering a roundabout', 'Entrar a una glorieta'], ['Yield to traffic already in the circle', 'Cede al tráfico que ya está en el círculo']],
        [['Signal completely dark', 'Semáforo completamente apagado'], ['Treat it as an all-way stop', 'Trátalo como un alto en todas las direcciones']],
        [['Flashing yellow signal', 'Semáforo en amarillo intermitente'], ['Slow down and proceed with caution', 'Baja la velocidad y avanza con precaución']],
        [['Another driver waves you through', 'Otro conductor te hace señas de pasar'], ['Check every lane yourself before you go', 'Revisa tú mismo cada carril antes de avanzar']]
      ]
    },
    '4.2': {
      s: [
        { at: 0, t: ['Why you park rear-first', 'Por qué te estacionas de reversa'] },
        { at: 2, t: ['Find your reference points', 'Encuentra tus puntos de referencia'] },
        { at: 4, t: ['The full sequence, step by step', 'La secuencia completa, paso a paso'] },
        { at: 7, t: ['Where not to park, and hills', 'Dónde no estacionarte, y las pendientes'] },
        { at: 9, t: ['Parking lots and your door', 'Los estacionamientos y tu puerta'] }
      ],
      f: [{ after: 2, kind: 'p2-reference-points' }, { after: 5, kind: 'p2-parallel' }, { after: 7, kind: 'p2-no-parking' }, { after: 8, kind: 'hill-parking' }],
      m: [
        [['18 inches', '18 pulgadas'], ['Farthest your curbside wheels may be from the curb', 'Lo más lejos que pueden quedar tus llantas de la banqueta']],
        [['15 feet', '15 pies'], ['No parking closer than this to a fire hydrant', 'No te estaciones más cerca que esto de un hidrante']],
        [['Reference point', 'Punto de referencia'], ['Spot on your car you line up with a curb or line', 'Parte de tu carro que alineas con una banqueta o línea']],
        [['Parked uphill beside a curb', 'Estacionado en subida junto a una banqueta'], ['Wheels turned away from the curb', 'Llantas giradas en dirección contraria a la banqueta']],
        [['Parked on a hill with no curb', 'Estacionado en pendiente sin banqueta'], ['Wheels turned toward the edge of the road', 'Llantas giradas hacia la orilla del camino']],
        [['Parallel parking ends up crooked', 'Quedaste chueco al estacionarte en paralelo'], ['Pull out and start over', 'Sal y empieza de nuevo']]
      ]
    },
    '4.3': {
      s: [
        { at: 0, t: ['When a U-turn is legal', 'Cuándo es legal una vuelta en U'] },
        { at: 3, t: ['The three-point turn', 'La vuelta en tres puntos'] },
        { at: 5, t: ['Reversing: turn around and look', 'La reversa: voltéate y mira'] },
        { at: 9, t: ['Easier ways to turn around', 'Formas más fáciles de dar la vuelta'] }
      ],
      f: [{ after: 2, kind: 'p2-u-turns' }, { after: 4, kind: 'p2-three-point' }, { after: 6, kind: 'p2-backup-camera' }, { after: 8, kind: 'p2-front-swing' }, { after: 9, kind: 'p2-driveway' }],
      m: [
        [['U-turn on a divided highway', 'Vuelta en U en una carretera dividida'], ['Only at a median opening made for it', 'Solo en una abertura del camellón hecha para eso']],
        [['Road too narrow for a U-turn', 'Camino muy angosto para vuelta en U'], ['Make a three-point turn instead', 'Mejor haz una vuelta en tres puntos']],
        [['Second move of a three-point turn', 'Segundo movimiento, vuelta en tres puntos'], ['Reverse with the wheel turned hard right', 'Reversa con el volante todo a la derecha']],
        [['Backup camera', 'Cámara de reversa'], ['An aid that flattens depth, not a replacement for looking', 'Una ayuda que aplana la profundidad; no reemplaza voltear']],
        [['Backing to the right', 'Retroceder hacia la derecha'], ['Your front end swings to the left', 'Tu frente se abre hacia la izquierda']],
        [['Best speed for reversing', 'Mejor velocidad para la reversa'], ['Idle speed, with your foot covering the brake', 'Velocidad de ralentí, con el pie sobre el freno']]
      ]
    },
    '4.4': {
      s: [
        { at: 0, t: ['Getting on the freeway', 'Entrar a la autopista'] },
        { at: 2, t: ['Exits and lane closures', 'Salidas y cierres de carril'] },
        { at: 4, t: ['Plan the route before you drive', 'Planea la ruta antes de manejar'] },
        { at: 6, t: ['Phones, weather, and curfew', 'Teléfono, clima y horario nocturno'] },
        { at: 8, t: ['Frontage roads and longer trips', 'Caminos laterales y viajes largos'] }
      ],
      f: [{ after: 1, kind: 'p2-merge' }, { after: 2, kind: 'p2-zipper' }, { after: 3, kind: 'p2-exit' }, { after: 5, kind: 'p2-three-rights' }, { after: 7, kind: 'p2-trip-numbers' }, { after: 8, kind: 'p2-frontage' }],
      m: [
        [['Acceleration lane', 'Carril de aceleración'], ['Where you match freeway speed before merging', 'Donde igualas la velocidad de la autopista antes de incorporarte']],
        [['Gore area', 'Área de separación (gore)'], ['Striped triangle by a ramp; never cut across it', 'Triángulo rayado junto a una rampa; nunca lo cruces']],
        [['Zipper merge', 'Incorporación en cremallera'], ['Stay in your lane to the merge point, then alternate', 'Quédate en tu carril hasta el punto de incorporación y alterna']],
        [['You miss your exit', 'Te pasas tu salida'], ['Keep going and take the next one', 'Sigue adelante y toma la siguiente']],
        [['Route changes and you’re under 18', 'Cambia la ruta y eres menor de 18'], ['Hand the phone to a passenger, or park first', 'Dale el teléfono a un pasajero o estaciónate primero']],
        [['Frontage road', 'Camino lateral (frontage road)'], ['One-way road that runs beside the main lanes', 'Camino de un solo sentido paralelo a los carriles principales']]
      ]
    },
    '5.1': {
      s: [
        { at: 0, t: ['Why you look and still don’t see', 'Por qué miras y aun así no ves'] },
        { at: 3, t: ['The law, and SEE iT at left turns', 'La ley, y SEE iT en las vueltas'] },
        { at: 6, t: ['Cyclists and pedestrians', 'Ciclistas y peatones'] },
        { at: 8, t: ['Motorcycles, and your car door', 'Motocicletas, y la puerta de tu carro'] }
      ],
      f: [{ after: 2, kind: 'p2-narrow' }, { after: 5, kind: 'p2-left-turn-scan' }, { after: 6, kind: 'p2-pass-cyclist' }, { after: 9, kind: 'p2-door' }],
      m: [
        [['Looked but didn’t see', 'Mirar pero no ver'], ['Your brain looks for cars and filters out a motorcycle', 'Tu cerebro busca carros y filtra una motocicleta']],
        [['Single headlight coming at you', 'Un solo faro que viene de frente'], ['Probably a motorcycle: closer and faster than it looks', 'Probablemente una moto: más cerca y más rápida de lo que parece']],
        [['Cyclist ahead, car coming the other way', 'Ciclista adelante y carro en sentido contrario'], ['Stay behind until you can pass with room', 'Quédate detrás hasta poder rebasar con espacio']],
        [['Turning right on red', 'Vuelta a la derecha con luz roja'], ['Look for people crossing before you look for a gap', 'Busca a las personas que cruzan antes de buscar un hueco']],
        [['Motorcycle signal keeps blinking', 'Direccional de moto que sigue parpadeando'], ['May be forgotten: watch the rider’s head and lean', 'Quizá se le olvidó: mira la cabeza y la inclinación']],
        [['Opening your door on a street', 'Abrir tu puerta en la calle'], ['Use your far hand so your body turns to look back', 'Usa la mano más lejana para girar y mirar hacia atrás']]
      ]
    },
    '5.2': {
      s: [
        { at: 0, t: ['The four No-Zones', 'Las cuatro No-Zonas'] },
        { at: 4, t: ['Passing, and wide right turns', 'Rebasar, y las vueltas amplias'] },
        { at: 6, t: ['A truck can’t stop like you can', 'Un tráiler no puede parar como tú'] },
        { at: 9, t: ['Give trucks and oversize loads room', 'Dales espacio a tráileres y cargas grandes'] }
      ],
      f: [{ after: 3, kind: 'p2-no-zones' }, { after: 5, kind: 'p2-wide-right' }, { after: 6, kind: 'p2-truck-stop' }, { after: 11, kind: 'p2-oversize' }],
      m: [
        [['No-Zone', 'No-Zona'], ['Area around a truck where its driver can’t see you', 'Área alrededor de un tráiler donde el conductor no te ve']],
        [['Truck driver’s face in the side mirror', 'La cara del trailero en su espejo'], ['If you can’t see it, you are invisible to the truck', 'Si no la ves, eres invisible para el tráiler']],
        [['Truck drifts left at an intersection', 'Tráiler que se abre a la izquierda'], ['May be starting a right turn: stay back', 'Puede que vaya a dar vuelta a la derecha: quédate atrás']],
        [['About 525 feet', 'Unos 525 pies'], ['What a loaded truck needs to stop from 60 mph', 'Lo que un tráiler cargado necesita para parar desde 60 mph']],
        [['Best way to pass a truck', 'Mejor forma de rebasar un tráiler'], ['On the left, without lingering beside the trailer', 'Por la izquierda, sin quedarte junto al remolque']],
        [['Gap in front of a truck', 'Hueco enfrente de un tráiler'], ['Its stopping cushion: don’t cut in and brake', 'Su colchón de frenado: no te metas a frenar']]
      ]
    },
    '5.3': {
      s: [
        { at: 0, t: ['Move Over: the rule and the cost', 'Move Over: la regla y el costo'] },
        { at: 3, t: ['When a siren is coming', 'Cuando viene una sirena'] },
        { at: 6, t: ['The exact numbers, and acting early', 'Los números exactos, y actuar a tiempo'] },
        { at: 8, t: ['Lights at night, and reaching a crash', 'Luces de noche, y llegar a un choque'] }
      ],
      f: [{ after: 1, kind: 'move-over' }, { after: 2, kind: 'p2-move-over-fines' }, { after: 4, kind: 'p2-pull-right' }, { after: 9, kind: 'p2-first-at-crash' }],
      m: [
        [['Tow truck flashing on the shoulder', 'Grúa con luces en el acotamiento'], ['Leave the lane next to it, or slow 20 mph below the limit', 'Deja el carril de junto o baja 20 mph menos del límite']],
        [['Posted limit under 25 mph', 'Límite indicado menor de 25 mph'], ['Slow to 5 mph if you can’t move over', 'Baja a 5 mph si no puedes cambiarte']],
        [['Siren while you’re in an intersection', 'Sirena cuando estás en una intersección'], ['Keep going through, then pull over on the other side', 'Termina de cruzar y oríllate del otro lado']],
        [['500 feet', '500 pies'], ['Closest you may follow a fire truck answering an alarm', 'Lo más cerca que puedes seguir a un camión de bomberos']],
        [['Moth effect', 'Efecto polilla'], ['Drifting toward bright flashing lights you stare at', 'Irte hacia las luces brillantes que te quedas viendo']],
        [['First to reach a crash', 'Eres el primero en un choque'], ['Pull well past it, hazards on, call 911', 'Oríllate pasándolo, prende intermitentes y llama al 911']]
      ]
    },
    '5.4': {
      s: [
        { at: 0, t: ['Who must stop for a school bus', 'Quién se detiene por un autobús escolar'] },
        { at: 3, t: ['When you can go, and the penalty', 'Cuándo avanzar, y la multa'] },
        { at: 5, t: ['School zones: speed and phones', 'Zonas escolares: velocidad y teléfonos'] },
        { at: 8, t: ['Amber lights and unpredictable kids', 'Luces ámbar y niños impredecibles'] }
      ],
      f: [{ after: 2, kind: 'p2-bus-dividers' }, { after: 5, kind: 'p2-school-zone' }, { after: 8, kind: 'p2-bus-lights' }, { after: 10, kind: 'p2-danger-zone' }],
      m: [
        [['Amber lights on a school bus', 'Luces ámbar en un autobús escolar'], ['It is about to stop: start slowing', 'Está por pararse: empieza a bajar la velocidad']],
        [['Center turn lane between you and the bus', 'Carril central de vueltas entre ustedes'], ['You stop too: paint is not a divider', 'Tú también te detienes: la pintura no es un divisor']],
        [['Grass median between you and the bus', 'Camellón de pasto entre ustedes'], ['You may keep going: a physical barrier divides the road', 'Puedes seguir: una barrera física divide el camino']],
        [['10 feet around a school bus', '10 pies alrededor de un autobús escolar'], ['Danger zone where a small child can be hidden', 'Zona de peligro donde un niño puede quedar escondido']],
        [['Crossing guard holds up a STOP sign', 'Guardia escolar levanta un letrero de ALTO'], ['Stop, even if your light is green', 'Detente, aunque tu semáforo esté en verde']],
        [['School-zone lights are flashing', 'Parpadean las luces de la zona escolar'], ['The lower posted limit applies now', 'Ya aplica el límite más bajo del letrero']]
      ]
    },
    '5.6': {
      s: [
        { at: 0, t: ['Know the signs at a crossing', 'Conoce las señales de un cruce'] },
        { at: 2, t: ['When and where you must stop', 'Cuándo y dónde debes hacer alto'] },
        { at: 5, t: ['Why trains are so dangerous', 'Por qué los trenes son tan peligrosos'] },
        { at: 8, t: ['If your car is stuck on the tracks', 'Si tu carro se atora en las vías'] }
      ],
      f: [{ after: 1, kind: 'p2-rail-signs' }, { after: 2, kind: 'rail-crossing' }, { after: 5, kind: 'p2-train-width' }, { after: 6, kind: 'p2-room-beyond' }, { after: 8, kind: 'p2-stalled' }],
      m: [
        [['Crossbuck (white X sign)', 'Cruz de San Andrés (X blanca)'], ['Same as a yield sign: the train goes first', 'Igual que un ceda el paso: el tren va primero']],
        [['Round yellow sign with an X', 'Letrero amarillo redondo con una X'], ['A railroad crossing is ahead', 'Hay un cruce de ferrocarril adelante']],
        [['15 to 50 feet', 'De 15 a 50 pies'], ['Where to stop, measured from the nearest rail', 'Dónde detenerte, medido desde el riel más cercano']],
        [['Traffic backed up past the tracks', 'Tráfico detenido más allá de las vías'], ['Wait until your whole vehicle fits on the other side', 'Espera hasta que todo tu vehículo quepa del otro lado']],
        [['Car stalls on the tracks', 'El carro se apaga sobre las vías'], ['Get everyone out right away and move off the tracks', 'Saca a todos de inmediato y aléjense de las vías']],
        [['Blue-and-white ENS sign', 'Letrero azul y blanco ENS'], ['Has the railroad’s phone number and the crossing’s DOT number', 'Tiene el teléfono del ferrocarril y el número DOT del cruce']]
      ]
    }
  });
})();
