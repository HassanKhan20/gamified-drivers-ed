// Goodlane drive simulator: scenario layouts as plain data.
//
// drive.html turns these into meshes and runs them through the pure helpers in
// ./grading.js. Keeping the layouts here (not inline in drive.html) lets the
// node tests check the geometry: every graded zone sits between the spawn and
// the end of the run, steps must happen in order, and nothing can be "passed"
// by holding W in a straight line.
//
// World facts (see drive.html): streets run along x = i*60 and z = i*60,
// 9 m wide. Facing +Z, the driver's RIGHT is -X, so the northbound right lane
// is centred on x = -2.25.

import { makeStopZone, SIGNAL_MIN_DIST_M } from './grading.js';

export const ROAD_HALF = 4.5;
export const LANE = 2.25;

export function intersectionRect(cx, cz) {
  return { minX: cx - ROAD_HALF, maxX: cx + ROAD_HALF, minZ: cz - ROAD_HALF, maxZ: cz + ROAD_HALF };
}

// Shared rubric item builders. `invariant` items pass by surviving a
// completed run; everything else must be earned by an explicit event.
function withinLimit(limit, points) {
  return { id: 'within_limit', points, invariant: true,
    en: 'Stayed at or under the ' + limit + ' mph limit',
    es: 'Te mantuviste en el límite de ' + limit + ' mph o menos' };
}
function noCollision(points, en, es) {
  return { id: 'no_collision', points, invariant: true, en: en || 'No collisions', es: es || 'Sin colisiones' };
}
function completion(points, en, es) {
  return { id: 'full_completion', points, en, es };
}

const PARK_SPOT = { minX: -7.0, maxX: -4.4, minZ: -4.0, maxZ: 4.0 };

export const SCENARIOS = {
  // -------------------------------------------------------------------------
  // First-drive tutorial: two real turns, a real stop, real signals.
  freedrive: {
    limitMph: 30,
    spawn: { x: -LANE, z: -54, rot: 0 },
    checks: [
      { id: 'basic_controls', points: 20, en: 'Practiced accelerate, brake, and steer', es: 'Practicaste acelerar, frenar y girar' },
      { id: 'signaled_right', points: 15, en: 'Signaled RIGHT (E) 100 ft before the right turn', es: 'Direccional DER (E) 100 pies antes de la vuelta a la derecha' },
      { id: 'full_stop_practiced', points: 25, en: 'Came to a full stop at the stop flag', es: 'Paraste por completo en la bandera de alto' },
      { id: 'signaled_left', points: 15, en: 'Signaled LEFT (Q) 100 ft before the left turn', es: 'Direccional IZQ (Q) 100 pies antes de la vuelta a la izquierda' },
      completion(25, 'Finished all 5 tutorial steps', 'Completaste los 5 pasos'),
    ],
    signals: [
      { check: 'signaled_right', side: 'right', step: 1, minDistM: SIGNAL_MIN_DIST_M, at: { rect: intersectionRect(0, 0) } },
      { check: 'signaled_left', side: 'left', step: 3, minDistM: SIGNAL_MIN_DIST_M, at: { rect: intersectionRect(-60, 0) } },
    ],
    steps: [
      { gate: { circle: { x: -LANE, z: -44, r: 3 } }, target: { x: -LANE, z: -44 }, icon: '🎯',
        title: ['STEP 1 · GO', 'PASO 1 · AVANZA'],
        en: '1) Press W (or ↑) to accelerate. Drive to the green marker.',
        es: '1) Presiona W (o ↑) para acelerar. Maneja hasta la marca verde.' },
      { gate: { circle: { x: -12, z: -LANE, r: 3.5 }, headingDeg: -90, headingTolDeg: 35 }, target: { x: -12, z: -LANE }, icon: '➡️',
        title: ['STEP 2 · SIGNAL RIGHT', 'PASO 2 · DIRECCIONAL DER'],
        en: '2) Press E now to signal RIGHT (100 ft before the turn). Slow down, then turn right (D) at the intersection.',
        es: '2) Presiona E ahora para la direccional DERECHA (100 pies antes de la vuelta). Baja la velocidad y da vuelta a la derecha (D) en el cruce.' },
      { gate: { circle: { x: -22, z: -LANE, r: 3 }, stopped: true }, target: { x: -22, z: -LANE }, icon: '🛑',
        title: ['STEP 3 · FULL STOP', 'PASO 3 · ALTO TOTAL'],
        en: '3) Come to a FULL STOP at the marker. Hold S until the speed reads 0.',
        es: '3) Haz un ALTO TOTAL en la marca. Mantén S hasta que la velocidad marque 0.' },
      { gate: { circle: { x: -60 - LANE, z: 14, r: 3.5 }, headingDeg: 0, headingTolDeg: 35 }, target: { x: -60 - LANE, z: 14 }, icon: '⬅️',
        title: ['STEP 4 · SIGNAL LEFT', 'PASO 4 · DIRECCIONAL IZQ'],
        en: '4) Press Q now to signal LEFT (100 ft before the turn), then turn left (A) at the next intersection.',
        es: '4) Presiona Q ahora para la direccional IZQUIERDA (100 pies antes de la vuelta) y da vuelta a la izquierda (A) en el siguiente cruce.' },
      { gate: { circle: { x: -60 - LANE, z: 36, r: 3.5 } }, target: { x: -60 - LANE, z: 36 }, icon: '✅',
        title: ['STEP 5 · LAST MARKER', 'PASO 5 · ÚLTIMA MARCA'],
        en: '5) Cancel your signal and drive to the last marker. Then the city is yours.',
        es: '5) Apaga la direccional y maneja a la última marca. Luego la ciudad es tuya.' },
    ],
  },

  // -------------------------------------------------------------------------
  parking: {
    limitMph: 15,
    spawn: { x: -LANE, z: -52, rot: 0 },
    route: [{ x: 0, z: 48 }, { x: 60, z: 0 }, { x: 0, z: -48 }],
    checks: [withinLimit(15, 30), noCollision(20, 'No collisions with buildings', 'Sin colisiones con edificios'),
      completion(50, 'Reached every stop, in order', 'Llegaste a cada parada, en orden')],
  },
  checkpoint: {
    limitMph: 30,
    spawn: { x: -LANE, z: -52, rot: 0 },
    route: [{ x: 0, z: 52 }, { x: 60, z: 60 }, { x: 60, z: -60 }, { x: -60, z: -60 }, { x: -60, z: 60 }, { x: 0, z: 0 }],
    checks: [withinLimit(30, 30), noCollision(20, 'No collisions with buildings', 'Sin colisiones con edificios'),
      completion(50, 'Hit every checkpoint, in order', 'Pasaste cada punto de control, en orden')],
  },
  // Road test: a clockwise loop of right turns on real lanes. The final flag
  // is nowhere near the spawn or the outbound leg, and order is enforced.
  finaltest: {
    limitMph: 30,
    spawn: { x: -LANE, z: -52, rot: 0 },
    route: [
      { x: -LANE, z: -20 }, { x: -LANE, z: 30 }, { x: -30, z: 60 - LANE },
      { x: -60 + LANE, z: 30 }, { x: -30, z: LANE }, { x: -12, z: LANE },
    ],
    checks: [withinLimit(30, 30), noCollision(20, 'No collisions with buildings', 'Sin colisiones con edificios'),
      completion(50, 'Hit every checkpoint, in order', 'Pasaste cada punto de control, en orden')],
  },

  // -------------------------------------------------------------------------
  // Parallel park on the right: two parked cars with an 8 m gap, a curb, and
  // a painted space. "Done" means the whole car is inside the space.
  parallel_park: {
    limitMph: 10,
    spawn: { x: -LANE, z: -40, rot: 0 },
    spot: PARK_SPOT,
    props: [
      { type: 'asphalt', rect: { minX: -7.0, maxX: -4.5, minZ: -26, maxZ: 26 } },
      { type: 'curb', x: -7.3, z: 0, w: 0.6, d: 52 },
      { type: 'parkedCar', x: -5.75, z: -6.25, rot: 0 },
      { type: 'parkedCar', x: -5.75, z: 6.25, rot: 0 },
      { type: 'spot', rect: PARK_SPOT },
    ],
    checks: [
      { id: 'signaled_right', points: 25, en: 'Signaled RIGHT (E) 100 ft before pulling over', es: 'Direccional DER (E) 100 pies antes de orillarte' },
      withinLimit(10, 15),
      noCollision(35, 'No collision with parked cars or the curb', 'Sin chocar con carros estacionados ni la banqueta'),
      completion(25, 'Parked fully inside the space, straight and stopped', 'Estacionado dentro del espacio, derecho y detenido'),
    ],
    signals: [{ check: 'signaled_right', side: 'right', step: 0, minDistM: SIGNAL_MIN_DIST_M, at: 'gate' }],
    steps: [
      { gate: { rect: { minX: -3.7, maxX: -1.8, minZ: 4.0, maxZ: 8.5 }, stopped: true, headingDeg: 0, headingTolDeg: 15 },
        target: { x: -3.1, z: 6.25 }, icon: '🅿️', title: ['STEP 1', 'PASO 1'],
        en: '1) Signal RIGHT (E) now. Pull up beside the front parked car, about 2 ft away, and stop.',
        es: '1) Pon la direccional DERECHA (E) ahora. Ponte al lado del carro estacionado de adelante, a unos 2 pies, y para.' },
      { gate: { rect: { minX: -7.0, maxX: -3.5, minZ: -6, maxZ: 4.5 }, minReverseM: 2 },
        target: { x: -5.0, z: 1.5 }, icon: '↩️', title: ['STEP 2', 'PASO 2'],
        en: '2) Hold X to reverse slowly. Turn the wheel hard right (D) and back in at about 45°.',
        es: '2) Mantén X para ir en reversa despacio. Gira todo a la derecha (D) y entra en reversa a unos 45°.' },
      { gate: { boxInside: { rect: PARK_SPOT, tol: 0.15 }, headingDeg: 0, headingTolDeg: 12, stopped: true },
        target: { x: -5.7, z: 0 }, icon: '✅', title: ['STEP 3', 'PASO 3'],
        en: '3) As the front clears the front car, turn hard left (A). Straighten out, center in the space, and stop.',
        es: '3) Cuando tu frente libre el carro de adelante, gira todo a la izquierda (A). Endereza, céntrate en el espacio y para.' },
    ],
  },

  // -------------------------------------------------------------------------
  // Three-point turn between two curbs. Steps are defined by heading change,
  // direction of travel and stopping, so position alone can never finish it.
  three_point: {
    limitMph: 15,
    spawn: { x: -LANE, z: -30, rot: 0 },
    props: [
      { type: 'curb', x: -4.8, z: -30, w: 0.6, d: 44 },
      { type: 'curb', x: 4.8, z: -30, w: 0.6, d: 44 },
    ],
    checks: [
      { id: 'signaled_left', points: 30, en: 'Signal LEFT (Q) on before starting the turn', es: 'Direccional IZQ (Q) encendida antes de empezar' },
      withinLimit(15, 20),
      noCollision(30, 'Did not hit the curb', 'No tocaste la banqueta'),
      completion(20, 'Turned around in three moves, in the right lane', 'Diste la vuelta en tres movimientos, en el carril derecho'),
    ],
    signals: [{ check: 'signaled_left', side: 'left', step: 0, minDistM: 0, at: { minOdoM: 0.3 } }],
    steps: [
      { gate: { minTurnDeg: 45, stopped: true, minForwardM: 2 }, target: { x: 2.5, z: -24 }, icon: '⬅️', title: ['STEP 1', 'PASO 1'],
        en: '1) Signal LEFT (Q) before you move. Check both ways, then pull forward turning hard left (A). Stop before the far curb.',
        es: '1) Pon la direccional IZQUIERDA (Q) antes de moverte. Mira a ambos lados y avanza girando todo a la izquierda (A). Para antes de la banqueta.' },
      { gate: { minTurnDeg: 110, stopped: true, minReverseM: 1.5 }, target: { x: -1.5, z: -26 }, icon: '↩️', title: ['STEP 2', 'PASO 2'],
        en: '2) Hold X to reverse, turning the wheel hard right (D). Stop before the curb behind you.',
        es: '2) Mantén X para ir en reversa, girando todo a la derecha (D). Para antes de la banqueta de atrás.' },
      { gate: { headingDeg: 180, headingTolDeg: 20, minX: 0.5, minForwardM: 3 }, target: { x: LANE, z: -38 }, icon: '✅', title: ['STEP 3', 'PASO 3'],
        en: '3) Pull forward turning left, then straighten in the right lane facing the other way.',
        es: '3) Avanza girando a la izquierda y endereza en el carril derecho, en sentido contrario.' },
    ],
  },

  // -------------------------------------------------------------------------
  pedestrian: {
    limitMph: 25,
    spawn: { x: -LANE, z: -40, rot: 0 },
    stopZone: makeStopZone({ x0: -ROAD_HALF, x1: ROAD_HALF, lineZ: 8.5, depth: 6, holdMs: 2500 }),
    pedestrian: { startX: -6.0, endX: 6.0, z: 10, walkMs: 5000, triggerBumperZ: -8 },
    props: [
      { type: 'parkedCar', x: -5.6, z: 4, rot: 0, color: 0x444b56 },
      { type: 'crosswalk', z0: 9, z1: 11, x0: -4, x1: 4 },
      { type: 'stopLine', x0: -ROAD_HALF, x1: 0, z: 8.5 },
    ],
    checks: [
      { id: 'full_stop_at_bar', points: 40, en: 'Stopped behind the crosswalk', es: 'Paraste antes del cruce peatonal' },
      { id: 'held_stop_3sec', points: 20, en: 'Stayed stopped until the pedestrian crossed', es: 'Te quedaste parado hasta que cruzó el peatón' },
      withinLimit(25, 15),
      noCollision(25, 'No collision with the pedestrian or van', 'Sin chocar con el peatón ni la camioneta'),
    ],
    steps: [
      { gate: { minZ: -12 }, target: { x: -LANE, z: -12 }, icon: '👀', title: ['COVER THE BRAKE', 'CUBRE EL FRENO'],
        en: 'Cover the brake. The van blocks your view of the crosswalk — slow down and scan.',
        es: 'Cubre el freno. La camioneta tapa tu vista del cruce — baja la velocidad y observa.' },
      { gate: { stopResolved: true }, target: { x: -LANE, z: 5.5 }, icon: '🚶', title: ['STOP & YIELD', 'ALTO Y CEDE'],
        en: 'A pedestrian is stepping out. Stop behind the crosswalk and stay stopped until they reach the far side.',
        es: 'Un peatón va a cruzar. Para antes del cruce y quédate parado hasta que llegue al otro lado.' },
      { gate: { minZ: 18 }, target: { x: -LANE, z: 20 }, icon: '✅', title: ['CLEAR', 'LIBRE'],
        en: 'Clear. Check again, then proceed through the crosswalk.',
        es: 'Libre. Revisa otra vez y luego avanza por el cruce.' },
    ],
  },

  // -------------------------------------------------------------------------
  yellow: {
    limitMph: 30,
    spawn: { x: -LANE, z: -50, rot: 0 },
    stopZone: makeStopZone({ x0: -ROAD_HALF, x1: ROAD_HALF, lineZ: -5.5, depth: 6, holdMs: 3000 }),
    light: { x: -5.6, z: -4.6, yellowMs: 3000 },
    props: [{ type: 'stopLine', x0: -ROAD_HALF, x1: 0, z: -5.5 }],
    checks: [
      { id: 'full_stop_at_bar', points: 45, en: 'Stopped behind the white stop line', es: 'Paraste detrás de la línea blanca' },
      { id: 'held_stop_3sec', points: 20, en: 'Stayed stopped until the light turned green', es: 'Te quedaste parado hasta el verde' },
      withinLimit(30, 15),
      noCollision(20),
    ],
    steps: [
      { gate: { minZ: -34 }, target: { x: -LANE, z: -34 }, icon: '👀', title: ['APPROACH', 'ACERCAMIENTO'],
        en: 'Drive toward the intersection at the speed limit.',
        es: 'Maneja hacia el cruce al límite de velocidad.' },
      { gate: { stopResolved: true }, target: { x: -LANE, z: -8.5 }, icon: '🟡', title: ['YELLOW', 'AMARILLO'],
        en: 'The light just turned yellow and you have room to stop. Stop behind the white line.',
        es: 'Acaba de cambiar a amarillo y tienes espacio para parar. Para detrás de la línea blanca.' },
      { gate: { minZ: 10 }, target: { x: -LANE, z: 12 }, icon: '✅', title: ['GREEN', 'VERDE'],
        en: 'Green light. Check left and right, then proceed.',
        es: 'Luz verde. Mira a la izquierda y a la derecha, y avanza.' },
    ],
  },

  // -------------------------------------------------------------------------
  // Lane change on a one-way, two-lane stretch. A car paces you in your left
  // blind spot, then passes; only then is the move safe.
  lane_change: {
    limitMph: 35,
    spawn: { x: -LANE, z: -110, rot: 0 },
    oneWay: { z0: -118, z1: -2 },
    traffic: { x: LANE, startZ: -115, paceGap: 3.0, releaseOdoM: 35, releaseMs: 3000, passBoost: 7 },
    checks: [
      { id: 'signaled_left', points: 25, en: 'Signaled LEFT (Q) 100 ft before changing lanes', es: 'Direccional IZQ (Q) 100 pies antes del cambio' },
      { id: 'waited_for_gap', points: 20, en: 'Waited for the car in your blind spot to pass', es: 'Esperaste a que pasara el carro en tu punto ciego' },
      withinLimit(35, 15),
      noCollision(20, 'No collision with the other car', 'Sin chocar con el otro carro'),
      { id: 'canceled_signal', points: 10, en: 'Canceled the signal after the lane change', es: 'Apagaste la direccional después del cambio' },
      completion(10, 'Finished in the left lane', 'Terminaste en el carril izquierdo'),
    ],
    signals: [{ check: 'signaled_left', side: 'left', step: 1, minDistM: SIGNAL_MIN_DIST_M, at: { minX: -1.0 } }],
    gapCheck: { check: 'waited_for_gap', at: { minX: -1.0 } },
    steps: [
      { gate: { trafficPassed: true }, target: { x: -LANE, z: -70 }, icon: '↖️', title: ['SIGNAL · MIRROR', 'DIRECCIONAL · ESPEJO'],
        en: 'Signal LEFT (Q) now. Check your mirror: a car is in your left blind spot. Stay in your lane until it passes.',
        es: 'Pon la direccional IZQUIERDA (Q) ahora. Revisa el espejo: hay un carro en tu punto ciego izquierdo. Sigue en tu carril hasta que pase.' },
      { gate: { minX: 1.4, headingDeg: 0, headingTolDeg: 15 }, target: { x: LANE, z: -45 }, icon: '👀', title: ['SHOULDER CHECK', 'REVISA EL HOMBRO'],
        en: 'It passed. Check over your left shoulder, then move smoothly into the left lane.',
        es: 'Ya pasó. Revisa sobre tu hombro izquierdo y cámbiate suavemente al carril izquierdo.' },
      { gate: { minZ: -12, minX: 0.5 }, target: { x: LANE, z: -12 }, icon: '✅', title: ['CANCEL SIGNAL', 'APAGA DIRECCIONAL'],
        en: 'Cancel your signal (Q) and continue in the left lane.',
        es: 'Apaga la direccional (Q) y sigue en el carril izquierdo.' },
    ],
  },

  // -------------------------------------------------------------------------
  four_way: {
    limitMph: 25,
    spawn: { x: -LANE, z: -40, rot: 0 },
    stopZone: makeStopZone({ x0: -ROAD_HALF, x1: ROAD_HALF, lineZ: -5.5, depth: 6, holdMs: 3000 }),
    props: [
      { type: 'stopLine', x0: -ROAD_HALF, x1: 0, z: -5.5 },
      { type: 'stopLine', x0: 0, x1: ROAD_HALF, z: 5.5 },
      { type: 'stopLineX', z0: 0, z1: ROAD_HALF, x: -5.5 },
      { type: 'stopLineX', z0: -ROAD_HALF, z1: 0, x: 5.5 },
      { type: 'stopSign', x: -6, z: -6 }, { type: 'stopSign', x: 6, z: -6 },
      { type: 'stopSign', x: -6, z: 6 }, { type: 'stopSign', x: 6, z: 6 },
    ],
    checks: [
      { id: 'full_stop_at_bar', points: 40, en: 'Came to a complete stop behind the line', es: 'Paraste por completo detrás de la línea' },
      { id: 'held_stop_3sec', points: 30, en: 'Held the stop for 3 full seconds', es: 'Mantuviste el alto 3 segundos completos' },
      withinLimit(25, 15),
      noCollision(15, 'No collisions with signs or buildings', 'Sin colisiones con señales ni edificios'),
    ],
    steps: [
      { gate: { stopResolved: true }, target: { x: -LANE, z: -8.5 }, icon: '🛑', title: ['FULL STOP', 'ALTO TOTAL'],
        en: 'Come to a complete stop behind the white line and count three full seconds.',
        es: 'Para por completo detrás de la línea blanca y cuenta tres segundos completos.' },
      { gate: { minZ: 12 }, target: { x: -LANE, z: 14 }, icon: '✅', title: ['PROCEED', 'AVANZA'],
        en: 'First to stop goes first; yield to anyone who stopped before you. It is clear — proceed straight.',
        es: 'El primero en parar avanza primero; cede a quien paró antes. Está libre — sigue derecho.' },
    ],
  },

  // -------------------------------------------------------------------------
  wet_weather: {
    limitMph: 30,
    spawn: { x: -LANE, z: -110, rot: 0 },
    puddle: { rect: { minX: -ROAD_HALF, maxX: ROAD_HALF, minZ: -50, maxZ: -43 }, maxMph: 25, hydroplaneMs: 1400 },
    checks: [
      withinLimit(30, 25),
      { id: 'slowed_for_water', points: 35, en: 'Entered the standing water at 25 mph or less', es: 'Entraste al agua a 25 mph o menos' },
      noCollision(15),
      completion(25, 'Reached the end of the wet stretch', 'Llegaste al final del tramo mojado'),
    ],
    steps: [
      { gate: { minZ: -75 }, target: { x: -LANE, z: -75 }, icon: '🌧️', title: ['EASE OFF', 'CON CALMA'],
        en: 'Wet pavement — leave 4–5 seconds of following distance and keep your speed down.',
        es: 'Pavimento mojado — deja 4–5 segundos de distancia y mantén baja la velocidad.' },
      { gate: { minZ: -40 }, target: { x: -LANE, z: -46 }, icon: '💧', title: ['STANDING WATER', 'AGUA ESTANCADA'],
        en: 'Standing water ahead. Be at 25 mph or less before you reach it. In the water: no sudden steering or braking.',
        es: 'Agua estancada adelante. Llega a 25 mph o menos. En el agua: nada de volantazos ni frenazos.' },
      { gate: { minZ: -16 }, target: { x: -LANE, z: -16 }, icon: '✅', title: ['FINISHED', 'TERMINADO'],
        en: 'You stayed in control. Drive to the end marker.',
        es: 'Mantuviste el control. Maneja hasta la marca final.' },
    ],
  },

  // -------------------------------------------------------------------------
  skid: {
    limitMph: 25,
    spawn: { x: -LANE, z: -112, rot: 0 },
    ice: { rect: { minX: -ROAD_HALF, maxX: ROAD_HALF, minZ: -95, maxZ: -85 }, minMph: 12 },
    checks: [
      withinLimit(25, 25),
      { id: 'recovered_skid', points: 40, en: 'Recovered from the skid: eased off, steered, no braking', es: 'Recuperaste el derrape: soltaste el gas, giraste, sin frenar' },
      noCollision(15),
      completion(20, 'Reached the end marker', 'Llegaste a la marca final'),
    ],
    steps: [
      { gate: { minZ: -95 }, target: { x: -LANE, z: -95 }, icon: '🌀', title: ['ICE AHEAD', 'HIELO ADELANTE'],
        en: 'Build up to about 15–20 mph. There is ice ahead — if the car slides, look and steer where you want to go.',
        es: 'Sube a unas 15–20 mph. Hay hielo adelante — si el carro se desliza, mira y gira hacia donde quieres ir.' },
      { gate: { minZ: -72, skidSettled: true }, target: { x: -LANE, z: -72 }, icon: '🌀', title: ['EYES = HANDS', 'OJOS = MANOS'],
        en: 'On the ice: if the car slides, ease off the gas, do not brake, and steer smoothly where you want to go.',
        es: 'En el hielo: si el carro se desliza, suelta el gas, no frenes y gira suave hacia donde quieres ir.' },
      { gate: { minZ: -45 }, target: { x: -LANE, z: -45 }, icon: '✅', title: ['RECOVERED', 'RECUPERADO'],
        en: 'Straighten out and continue to the end marker.',
        es: 'Endereza y sigue hasta la marca final.' },
    ],
  },
};

export const SCENARIO_IDS = Object.keys(SCENARIOS);
