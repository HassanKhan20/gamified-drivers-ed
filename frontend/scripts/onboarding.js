// Goodlane first-run orientation. Six short screens that explain what the
// course is, the road to a Texas license, how chapters and the timer work,
// identity checks, the parent's role, and where to start.
//
// Shown once on the dashboard (localStorage flag); replayable with
// window.GoodlaneOnboarding.open(). Bilingual, DESIGN.md tokens only.
(function () {
  const FLAG = 'goodlane_onboarded_v2';

  function lang() {
    try { return localStorage.getItem('apex_lang') === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; }
  }

  const STEPS = [
    {
      en: { title: 'Welcome to Goodlane',
            body: ['Goodlane is a Texas Parent-Taught Driver Education course. You (the student) complete the classroom part online. A parent or guardian is your driving instructor in the car.',
                   'This quick tour takes about a minute. You can replay it any time from the dashboard.'] },
      es: { title: 'Bienvenido a Goodlane',
            body: ['Goodlane es un curso de educación vial enseñado por padres en Texas. Tú (el estudiante) haces la parte teórica en línea. Tu padre, madre o tutor es tu instructor de manejo en el carro.',
                   'Este recorrido toma como un minuto. Puedes verlo otra vez desde tu panel cuando quieras.'] },
    },
    {
      en: { title: 'Your road to a license',
            list: ['Your parent applies to TDLR to be your instructor ($20), then reads the Parent Taught Program Guide TDLR emails.',
                   'Finish Module 1 (the first 6 hours) to earn the learner-license part of your certificate.',
                   'Pass the knowledge test and get your learner license at DPS (age 15+).',
                   'Hold your learner license for 6 months while you keep studying and driving.',
                   'Finish all chapters to earn the driver-license part of your certificate.',
                   'Log 44 hours of driving with your parent: 7 instruction, 7 observation, 30 practice (10 at night).',
                   'Complete Impact Texas Teen Drivers (ITTD) within 90 days before your road test.',
                   'Take the road test at DPS (age 16+).'] },
      es: { title: 'Tu camino a la licencia',
            list: ['Tu padre, madre o tutor solicita a TDLR ser tu instructor ($20) y lee la Guía del Programa que TDLR le envía por correo.',
                   'Termina el Módulo 1 (las primeras 6 horas) para obtener la parte de permiso de aprendiz de tu certificado.',
                   'Aprueba el examen de conocimientos y obtén tu permiso de aprendiz en DPS (15 años o más).',
                   'Mantén tu permiso de aprendiz 6 meses mientras sigues estudiando y manejando.',
                   'Termina todos los capítulos para obtener la parte de licencia de manejo de tu certificado.',
                   'Registra 44 horas de manejo con tu padre o tutor: 7 de instrucción, 7 de observación y 30 de práctica (10 de noche).',
                   'Completa Impact Texas Teen Drivers (ITTD) dentro de los 90 días antes de tu examen de manejo.',
                   'Presenta el examen de manejo en DPS (16 años o más).'] },
    },
    {
      en: { title: 'How each chapter works',
            list: ['Chapters open one at a time, in order.',
                   'Each chapter has a minimum time. The timer at the top shows how much is left.',
                   'The timer pauses when you switch tabs or stop scrolling, tapping or typing for a minute. Interact with the page to keep it counting.',
                   'Up to 2 hours of class time count per day, so plan on at least 12 days.',
                   'Answer the chapter questions. You need at least 70% to continue, and you can try again.'] },
      es: { title: 'Cómo funciona cada capítulo',
            list: ['Los capítulos se abren uno a la vez, en orden.',
                   'Cada capítulo tiene un tiempo mínimo. El temporizador de arriba muestra cuánto falta.',
                   'El temporizador se pausa si cambias de pestaña o si no te desplazas, tocas ni escribes durante un minuto. Interactúa con la página para que siga contando.',
                   'Cuentan hasta 2 horas de clase por día, así que calcula al menos 12 días.',
                   'Responde las preguntas del capítulo. Necesitas al menos 70% para continuar y puedes intentarlo otra vez.'] },
    },
    {
      en: { title: 'Identity checks',
            body: ['Texas requires us to confirm that you are the one taking the course. Now and then we ask one of the personal questions you set up, and you have 90 seconds to answer.',
                   'If too many answers are wrong (more than 30%), the course pauses until our support team verifies you. Your progress is never deleted.'] },
      es: { title: 'Verificación de identidad',
            body: ['Texas nos pide confirmar que eres tú quien toma el curso. De vez en cuando te hacemos una de las preguntas personales que configuraste y tienes 90 segundos para responder.',
                   'Si demasiadas respuestas son incorrectas (más del 30%), el curso se pausa hasta que nuestro equipo de soporte te verifique. Tu progreso nunca se borra.'] },
    },
    {
      en: { title: 'Your parent’s part',
            body: ['Your parent or guardian is your instructor behind the wheel. They need their own Goodlane parent account (18+) to read the parent guide and keep your driving log.',
                   'Practice tools like the drive simulator and sign games are optional. They are good practice but do not count toward your course hours.'] },
      es: { title: 'La parte de tu padre o tutor',
            body: ['Tu padre, madre o tutor es tu instructor al volante. Necesita su propia cuenta de padre en Goodlane (18 años o más) para leer la guía para padres y llevar tu registro de manejo.',
                   'Las herramientas de práctica, como el simulador de manejo y los juegos de señales, son opcionales. Sirven para practicar, pero no cuentan para las horas del curso.'] },
    },
    {
      en: { title: 'Ready to start',
            body: ['Your first chapter is 1.1. Go at your own pace: the course saves your place, so you can stop and come back on any device.'] },
      es: { title: 'Listo para empezar',
            body: ['Tu primer capítulo es el 1.1. Ve a tu ritmo: el curso guarda tu lugar, así que puedes parar y regresar desde cualquier dispositivo.'] },
    },
  ];

  const CSS = `
  .gl-ob-backdrop { position: fixed; inset: 0; background: rgba(14,40,26,0.55); display: flex;
    align-items: center; justify-content: center; padding: 20px; z-index: 1000; }
  .gl-ob { background: var(--bg-2); color: var(--ink-50); border: 1px solid var(--hairline);
    border-radius: 22px; box-shadow: var(--shadow-lg); width: 100%; max-width: 560px;
    max-height: calc(100vh - 40px); overflow: auto; padding: 28px 28px 22px; font-family: var(--font-body); }
  .gl-ob-step { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 700;
    color: var(--signal-deep); margin-bottom: 8px; }
  .gl-ob h2 { font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -0.02em;
    line-height: 1.2; margin: 0 0 14px; }
  .gl-ob p { font-size: 15px; line-height: 1.6; color: var(--ink-300); margin: 0 0 12px; }
  .gl-ob ol { margin: 0 0 12px; padding-left: 22px; color: var(--ink-300); font-size: 15px; line-height: 1.55; }
  .gl-ob li { margin-bottom: 6px; }
  .gl-ob-dots { display: flex; gap: 6px; margin: 18px 0 16px; }
  .gl-ob-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--hairline-strong); }
  .gl-ob-dot.on { background: var(--signal); }
  .gl-ob-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .gl-ob-btn { font: 700 14px var(--font-body); border-radius: 999px; padding: 11px 18px; cursor: pointer;
    border: 1px solid var(--hairline-strong); background: transparent; color: var(--ink-300); }
  .gl-ob-btn.primary { background: var(--signal-soft); border-color: var(--signal-soft); color: var(--signal-ink); }
  .gl-ob-btn:focus-visible { outline: 2px solid var(--signal); outline-offset: 2px; }
  @media (prefers-reduced-motion: no-preference) { .gl-ob { animation: gl-ob-in 0.18s ease-out; } }
  @keyframes gl-ob-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  `;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function open(opts) {
    opts = opts || {};
    if (document.querySelector('.gl-ob-backdrop')) return;
    if (!document.getElementById('gl-ob-css')) {
      const st = document.createElement('style'); st.id = 'gl-ob-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    const prevFocus = document.activeElement;
    const back = document.createElement('div');
    back.className = 'gl-ob-backdrop';
    back.innerHTML = '<div class="gl-ob" role="dialog" aria-modal="true" aria-labelledby="glObTitle"></div>';
    document.body.appendChild(back);
    const box = back.firstChild;
    let i = 0;

    function T(en, es) { return lang() === 'es' ? es : en; }

    function render() {
      const s = STEPS[i][lang()];
      const last = i === STEPS.length - 1;
      box.innerHTML =
        '<div class="gl-ob-step">' + esc(T('Step ', 'Paso ') + (i + 1) + T(' of ', ' de ') + STEPS.length) + '</div>' +
        '<h2 id="glObTitle">' + esc(s.title) + '</h2>' +
        (s.body ? s.body.map(p => '<p>' + esc(p) + '</p>').join('') : '') +
        (s.list ? '<ol>' + s.list.map(li => '<li>' + esc(li) + '</li>').join('') + '</ol>' : '') +
        '<div class="gl-ob-dots" aria-hidden="true">' + STEPS.map((_, k) => '<span class="gl-ob-dot' + (k === i ? ' on' : '') + '"></span>').join('') + '</div>' +
        '<div class="gl-ob-actions">' +
          '<button type="button" class="gl-ob-btn" data-act="' + (i === 0 ? 'skip' : 'back') + '">' +
            esc(i === 0 ? T('Skip tour', 'Saltar recorrido') : T('Back', 'Atrás')) + '</button>' +
          '<button type="button" class="gl-ob-btn primary" data-act="' + (last ? 'start' : 'next') + '">' +
            esc(last ? T('Start Chapter 1.1', 'Empezar Capítulo 1.1') : T('Next', 'Siguiente')) + '</button>' +
        '</div>';
      box.querySelector('.primary').focus();
    }

    function close(go) {
      try { localStorage.setItem(FLAG, '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
      back.remove();
      if (prevFocus && prevFocus.focus) prevFocus.focus();
      if (go && opts.startHref) location.href = opts.startHref;
    }

    function onKey(e) {
      if (e.key === 'Escape') close(false);
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = box.querySelectorAll('button');
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }

    box.addEventListener('click', (e) => {
      const act = e.target.getAttribute && e.target.getAttribute('data-act');
      if (act === 'next') { i++; render(); }
      else if (act === 'back') { i--; render(); }
      else if (act === 'skip') close(false);
      else if (act === 'start') close(true);
    });
    document.addEventListener('keydown', onKey);
    render();
  }

  function seen() {
    try { return localStorage.getItem(FLAG) === '1'; } catch (e) { return true; }
  }

  window.GoodlaneOnboarding = { open, seen };
})();
