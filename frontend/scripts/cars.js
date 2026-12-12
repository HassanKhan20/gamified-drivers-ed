// APEX — car catalog (mirrors backend/main.py CAR_CATALOG).
// Each car has a level unlock + driving-feel stats + simple geometry params.
// The simulator (drive.html) picks geometry colors and dimensions from here.

window.APEX_CARS = [
  {
    id: 'sedan-base', name: 'Origin Sedan', tagline: 'Where everyone starts.', tagline_es: 'Donde todos empiezan.',
    class: 'A', level: 1,
    topSpeed: 120, accel: 8.5,            // mph, 0-60 sec
    color: 0x9ca3af, accentColor: 0xffffff,
    body: { length: 4.6, width: 1.85, height: 1.42, hood: 0.8, trunk: 0.7, cabinHeight: 0.55 }
  },
  {
    id: 'coupe-sport', name: 'Vector Coupe', tagline: 'First taste of speed.', tagline_es: 'Tu primer gusto de velocidad.',
    class: 'B', level: 5,
    topSpeed: 180, accel: 6.5,
    color: 0x00d4ff, accentColor: 0x00f5a0,
    body: { length: 4.5, width: 1.92, height: 1.30, hood: 1.0, trunk: 0.8, cabinHeight: 0.45 }
  },
  {
    id: 'super-mint', name: 'Mint Apex', tagline: 'Your name. Your car.', tagline_es: 'Tu nombre. Tu carro.',
    class: 'S', level: 10,
    topSpeed: 240, accel: 4.2,
    color: 0x00f5a0, accentColor: 0x0a0a0d,
    body: { length: 4.7, width: 2.00, height: 1.18, hood: 1.2, trunk: 0.6, cabinHeight: 0.40 }
  },
  {
    id: 'hyper-cyan', name: 'Hyper One', tagline: 'Bend physics, slightly.', tagline_es: 'Dobla la física, un poco.',
    class: 'S+', level: 15,
    topSpeed: 290, accel: 3.0,
    color: 0x22d3ee, accentColor: 0x00f5a0,
    body: { length: 4.8, width: 2.04, height: 1.10, hood: 1.4, trunk: 0.5, cabinHeight: 0.36 }
  },
  {
    id: 'f1-prototype', name: 'Prototype X', tagline: 'For the road test final.', tagline_es: 'Para el examen práctico final.',
    class: 'F1', level: 20,
    topSpeed: 340, accel: 2.2,
    color: 0xffb020, accentColor: 0x0a0a0d,
    body: { length: 5.2, width: 1.85, height: 0.94, hood: 1.7, trunk: 0.5, cabinHeight: 0.32 }
  },
  {
    id: 'concept-exotic', name: 'Concept Z', tagline: 'You earned this.', tagline_es: 'Te lo ganaste.',
    class: 'X', level: 25,
    topSpeed: 400, accel: 1.8,
    color: 0xff3b5c, accentColor: 0x00f5a0,
    body: { length: 4.9, width: 2.10, height: 1.08, hood: 1.5, trunk: 0.5, cabinHeight: 0.34 }
  },
];

window.APEX_CAR_BY_ID = Object.fromEntries(window.APEX_CARS.map(c => [c.id, c]));

// ---------------------------------------------------------------------------
// "New car unlocked" notice (garage.html + drive.html).
// Cars unlock at levels 1/5/10/15/20/25; the server enforces it in
// /api/cars/select. Which unlocks the user has already been told about is
// remembered in localStorage so the notice shows once per car.
// ---------------------------------------------------------------------------
window.APEX_CAR_UNLOCKS = (function () {
  var SEEN_KEY = 'apex_cars_seen_v1';
  var STYLE_ID = 'apex-car-unlock-css';

  function lang() {
    try { var v = localStorage.getItem('apex_lang'); if (v === 'es' || v === 'en') return v; } catch (e) {}
    return 'en';
  }
  function T(en, es) { return lang() === 'es' ? es : en; }
  function seen() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function markSeen(ids) {
    var cur = seen();
    ids.forEach(function (id) { if (cur.indexOf(id) < 0) cur.push(id); });
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(cur)); } catch (e) {}
  }
  // Unlocked cars (beyond the starter) the user has not been told about, newest first.
  function pending(level) {
    var s = seen();
    return (window.APEX_CARS || [])
      .filter(function (c) { return c.level > 1 && level >= c.level && s.indexOf(c.id) < 0; })
      .sort(function (a, b) { return b.level - a.level; });
  }

  // POST /api/cars/select. Resolves { ok, status, message }.
  function select(carId) {
    return fetch('/api/cars/select', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ car_id: carId })
    }).then(function (r) {
      if (r.ok) return { ok: true, status: r.status };
      var car = (window.APEX_CAR_BY_ID || {})[carId];
      var msg = r.status === 403
        ? T('That car is still locked' + (car ? ' — reach level ' + car.level + ' to drive it.' : '.'),
            'Ese carro sigue bloqueado' + (car ? ' — llega al nivel ' + car.level + ' para manejarlo.' : '.'))
        : r.status === 401
          ? T('Sign in to choose a car.', 'Inicia sesión para elegir un carro.')
          : T('Could not select that car. Try again.', 'No se pudo seleccionar ese carro. Intenta de nuevo.');
      return { ok: false, status: r.status, message: msg };
    }).catch(function () {
      return { ok: false, status: 0, message: T('Could not reach the server. Try again.', 'No se pudo conectar con el servidor. Intenta de nuevo.') };
    });
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.car-unlock-mask { position: fixed; inset: 0; z-index: 90; padding: 16px; display: flex; align-items: center; justify-content: center; background: rgba(13,17,23,0.55); backdrop-filter: blur(8px); }',
      '.car-unlock-card { max-width: 420px; width: 100%; padding: 24px; background: var(--bg-2); border: 1px solid var(--hairline); border-radius: 14px; box-shadow: var(--shadow-lg); text-align: left; }',
      '.car-unlock-card .mono { font-family: var(--font-body); font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--signal-deep); }',
      '.car-unlock-card h2 { font-family: var(--font-display); font-optical-sizing: auto; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; color: var(--ink-50); margin: 6px 0 6px; }',
      '.car-unlock-card p { font-size: 14px; line-height: 1.55; color: var(--ink-500); margin: 0 0 18px; }',
      '.car-unlock-card .row { display: flex; gap: 10px; flex-wrap: wrap; }',
      '.car-unlock-card .err { color: var(--danger); font-size: 13px; margin: -6px 0 14px; }',
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  // Show the notice if a newly unlocked car exists. opts.onSelected(car) runs
  // after a successful select (garage re-renders; drive reloads).
  function notify(level, opts) {
    opts = opts || {};
    var list = pending(level || 1);
    if (!list.length || document.querySelector('.car-unlock-mask')) return false;
    var car = list[0];
    injectStyles();
    var mask = document.createElement('div');
    mask.className = 'car-unlock-mask';
    mask.setAttribute('role', 'dialog');
    mask.setAttribute('aria-modal', 'true');
    mask.setAttribute('aria-labelledby', 'carUnlockTitle');
    var card = document.createElement('div');
    card.className = 'car-unlock-card';
    var eyebrow = document.createElement('div');
    eyebrow.className = 'mono';
    eyebrow.textContent = T('New car unlocked · Level ' + car.level, 'Carro nuevo desbloqueado · Nivel ' + car.level);
    var h = document.createElement('h2');
    h.id = 'carUnlockTitle';
    h.textContent = car.name;
    var p = document.createElement('p');
    p.textContent = (lang() === 'es' ? (car.tagline_es || car.tagline) : car.tagline) + ' ' +
      T('Select it to drive it in the simulator. Graded drills keep every car near the speed limit.',
        'Selecciónalo para manejarlo en el simulador. Los ejercicios calificados mantienen a todos los carros cerca del límite.');
    var err = document.createElement('div');
    err.className = 'err';
    err.setAttribute('role', 'alert');
    err.hidden = true;
    var row = document.createElement('div');
    row.className = 'row';
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn btn-primary';
    go.textContent = T('Select ' + car.name, 'Seleccionar ' + car.name);
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'btn btn-secondary';
    later.textContent = T('Not now', 'Ahora no');
    row.appendChild(go); row.appendChild(later);
    card.appendChild(eyebrow); card.appendChild(h); card.appendChild(p); card.appendChild(err); card.appendChild(row);
    mask.appendChild(card);
    document.body.appendChild(mask);
    // Everything unlocked so far counts as announced once the notice is shown.
    markSeen(list.map(function (c) { return c.id; }));

    function close() { if (mask.parentNode) mask.parentNode.removeChild(mask); }
    later.addEventListener('click', close);
    go.addEventListener('click', function () {
      go.disabled = true;
      select(car.id).then(function (res) {
        go.disabled = false;
        if (!res.ok) { err.textContent = res.message; err.hidden = false; return; }
        close();
        if (typeof opts.onSelected === 'function') opts.onSelected(car);
      });
    });
    go.focus();
    return true;
  }

  return { pending: pending, markSeen: markSeen, select: select, notify: notify };
})();
