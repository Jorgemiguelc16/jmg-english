'use strict';
/* Inicio: saludo, meta del día, carrusel, los dos cursos y lo de hoy. */

function streakMessage(sv) {
  switch (sv.status) {
    case 'done': return 'Objetivo de hoy cumplido. Todo lo que hagas ahora suma extra.';
    case 'pending': return `Estudia hoy para mantener tu racha de ${plural(sv.count, 'día', 'días')}.`;
    case 'frozen': return `No estudiaste ${plural(sv.missed, 'día', 'días')}. Si estudias hoy, un protector salvará tu racha.`;
    case 'lost': return sv.prev > 1 ? `Tu racha de ${sv.prev} días se reinició. Hoy es un buen día para empezar otra.` : 'Completa una lección hoy para iniciar tu racha.';
    default: return 'Completa tu primera lección para iniciar tu racha.';
  }
}

const pctText = (x) => `${Math.round(x * 100)}%`;

function unitStatus(progress) {
  if (progress.done) return ['Completada', 'ok'];
  if (progress.started) return ['En curso', 'accent'];
  return ['Sin empezar', ''];
}

function unitCard(unit) {
  const p = unitProgress(unit);
  const [label, cls] = unitStatus(p);
  return `
    <li><a class="card unit-card" href="#course/${unit.id}">
      <span class="unit-num">${String(unit.n).padStart(2, '0')}</span>
      <span class="unit-body">
        <span class="unit-kicker">Unidad ${unit.n} · ${plural(unit.lessons.length, 'lección', 'lecciones')}</span>
        <span class="unit-title">${esc(unit.title)}</span>
        <span class="unit-desc">${esc(unit.desc)}</span>
        <span class="unit-progress"><span class="bar"><span style="width:${pctText(p.pct)}"></span></span><span>${p.complete} de ${p.total}</span></span>
      </span>
      <span class="badge ${cls}">${label}</span>
    </a></li>`;
}

/* Carrusel de fotos (cambia cada 5 segundos) */
const HERO_SLIDES = [
  { img: 'assets/img/estudiar-juntos.jpg', kicker: 'Tu curso de inglés', title: 'Aprende a tu ritmo, con dos caminos', text: 'El curso clásico con teoría y práctica, y el curso práctico con tu método de frases y repetición.' },
  { img: 'assets/img/tomar-apuntes.jpg', kicker: 'Curso clásico', title: 'Teoría clara, práctica constante', text: 'Cada unidad explica la gramática paso a paso y la refuerza con ejercicios, como un buen libro.', credit: 'Foto: Shixart1985 · CC BY 2.0' },
  { img: 'assets/img/conversar-cafe.jpg', kicker: 'Curso práctico', title: 'Inglés para la vida real', text: 'Frases y conversaciones que se usan todos los días, en cada situación.' },
  { img: 'assets/img/clase.jpg', kicker: 'Hablar o escribir', title: 'Practica como prefieras', text: 'En voz alta o por escrito, incluso sin internet.' },
];
const HERO_MS = 5000;
let heroTimer = null;
let heroIndex = 0;

function heroHtml() {
  return `
    <section class="hero" id="hero" aria-roledescription="carrusel" aria-label="Presentación">
      ${HERO_SLIDES.map((s, i) => `
        <figure class="hero-slide${i === heroIndex ? ' on' : ''}" aria-hidden="${i !== heroIndex}">
          <img src="${s.img}" alt="" loading="${i === 0 ? 'eager' : 'lazy'}">
          <figcaption>
            <span class="hero-kicker">${esc(s.kicker)}</span>
            <span class="hero-title">${esc(s.title)}</span>
            <span class="hero-text">${esc(s.text)}</span>
          </figcaption>
          ${s.credit ? `<span class="hero-credit">${esc(s.credit)}</span>` : ''}
        </figure>`).join('')}
      <div class="hero-dots" role="tablist">${HERO_SLIDES.map((_, i) => `<button type="button" class="${i === heroIndex ? 'on' : ''}" data-hero="${i}" aria-label="Imagen ${i + 1}"></button>`).join('')}</div>
    </section>`;
}

function showHero(i) {
  const hero = $('#hero');
  if (!hero) return;
  heroIndex = (i + HERO_SLIDES.length) % HERO_SLIDES.length;
  $$('.hero-slide', hero).forEach((el, k) => { el.classList.toggle('on', k === heroIndex); el.setAttribute('aria-hidden', String(k !== heroIndex)); });
  $$('[data-hero]', hero).forEach((el, k) => el.classList.toggle('on', k === heroIndex));
}

function startHero() {
  clearInterval(heroTimer);
  const hero = $('#hero');
  if (!hero) return;
  let paused = false;
  hero.onmouseenter = () => { paused = true; };
  hero.onmouseleave = () => { paused = false; };
  $$('[data-hero]', hero).forEach((b) => { b.onclick = () => showHero(Number(b.dataset.hero)); });
  heroTimer = setInterval(() => {
    if (!$('#hero')) { clearInterval(heroTimer); return; }   // salió de Mi curso
    if (!paused && !document.hidden) showHero(heroIndex + 1);
  }, HERO_MS);
}

/* Texto corto de lo que sigue en cada curso */
function classicNextText() {
  const next = classicNext();
  return next ? `${next.step === 'theory' ? 'Teoría' : 'Práctica'}: ${next.unit.title}` : '¡Nivel completo!';
}
function practicalNextText() {
  const next = continuePoint();
  return next ? `${lessonKind(next.lesson)}: ${lessonTitle(next.lesson)}` : '¡Nivel completo!';
}
const classicOverall = () => CLASSIC.reduce((s, l) => s + classicLevelProgress(l).pct, 0) / CLASSIC.length;
const practicalOverall = () => COURSE.reduce((s, l) => s + levelProgress(l).pct, 0) / COURSE.length;

function courseCard({ id, href, img, kicker, title, desc, meta, pct, next, cta }) {
  return `
    <article class="course-card" data-go="${href}">
      <div class="cc-img" style="background-image:url('${img}')"><span class="cc-kicker">${kicker}</span></div>
      <div class="cc-body">
        <h3>${title}</h3>
        <p class="cc-desc">${desc}</p>
        <p class="cc-meta">${meta}</p>
        <div class="cc-progress"><div class="bar"><div style="width:${pctText(pct)}"></div></div><span>${pctText(pct)}</span></div>
        <p class="cc-next"><span>Siguiente</span>${esc(next)}</p>
        <a class="btn primary lg cc-cta" href="${href}" id="go-${id}">${cta} ${icon('arrow', 'sm')}</a>
      </div>
    </article>`;
}

/* Tarjeta de Mi ruta: la etapa actual y el siguiente paso */
function pathHomeCard() {
  const current = currentStage();
  const next = pathNext(current);
  const p = current ? stageProgress(current) : null;
  const fresh = !pathState().placement && !PATH_STAGES.some((st) => stageProgress(st).pct > 0);
  return `<section class="card path-home">
    <div class="phm-text">
      <span class="tc-kicker">${icon('route', 'sm')} Mi ruta · de cero a C1</span>
      <h2>${current ? `Etapa ${current.n}: ${esc(current.name)}` : '¡Completaste la ruta!'}</h2>
      <p class="muted">${next ? `Siguiente paso: ${esc(next.label)}` : 'Tienes todos los certificados.'}</p>
      ${p ? `<div class="ph-progress"><div class="bar"><div style="width:${pctText(p.pct)}"></div></div><span>${pctText(p.pct)} de la etapa</span></div>` : ''}
    </div>
    <div class="phm-btns">
      ${next ? `<button class="btn primary lg" id="home-path" type="button">Continuar mi ruta ${icon('arrow', 'sm')}</button>` : ''}
      ${fresh ? '<a class="btn secondary" href="#placement">¿Ya sabes algo? Prueba de ubicación</a>' : '<a class="btn ghost" href="#path">Ver toda la ruta</a>'}
    </div>
  </section>`;
}

function renderHome() {
  const st = Store.state;
  const sv = Store.streakView();
  const td = Store.todayRec();
  const due = totalDue();
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const goal = Math.min(1, (td.ex || 0) / DAILY_GOAL);
  const examples = CLASSIC.reduce((s, l) => s + l.units.reduce((a, u) => a + u.theory.reduce((b, sec) => b + (sec.ex || []).length, 0), 0), 0);
  const daily = todayWords().slice(0, 3);
  const nextReading = READINGS.find((r) => !timesRead(r)) || READINGS[0];

  $('#app').innerHTML = `
    <header class="home-head">
      <div>
        <p class="eyebrow">${todayLong()}</p>
        <h1>${hello}${st.name ? ', ' + esc(st.name) : ''}</h1>
        <p class="sub">${esc(streakMessage(sv))}</p>
      </div>
      <div class="goal-card${goal >= 1 ? ' done' : ''}">
        ${goalRing(goal, 54)}
        <div><b>${goal >= 1 ? '¡Meta cumplida!' : 'Meta de hoy'}</b><span>${Math.min(td.ex || 0, DAILY_GOAL)} de ${DAILY_GOAL} ejercicios · ${fmtMinutes(td.sec || 0)} min</span></div>
      </div>
    </header>

    ${pathHomeCard()}

    <section class="card daily-card">
      <div class="dc-text">
        <span class="tc-kicker">${icon('zap', 'sm')} Mi sesión de hoy</span>
        <h2>¿Cuánto tiempo tienes?</h2>
        <p class="muted">Un solo botón arma tu práctica: oído, repasos, tus errores, algo nuevo de tus cursos y relacionar.</p>
      </div>
      <div class="dc-buttons">${[10, 20, 30].map((m) => `<button class="btn ${m === 20 ? 'primary' : 'secondary'} lg" data-daily="${m}" type="button"><b>${m}</b> min</button>`).join('')}</div>
    </section>

    ${heroHtml()}

    ${due ? `<section class="card due-strip">
      <span class="icon-tile">${icon('repeat')}</span>
      <div class="grow"><b>${plural(due, 'repaso pendiente', 'repasos pendientes')}</b><p class="muted small">Repasa ahora lo que aprendiste, justo antes de olvidarlo.</p></div>
      <button class="btn primary" id="go-recall" type="button">Repasar ahora</button>
    </section>` : ''}

    <div class="section-title"><h2>Elige tu curso</h2><p>Dos caminos que se complementan. Cada uno guarda su propio avance.</p></div>
    <div class="course-cards">
      ${courseCard({ id: 'classic', href: '#classic', img: 'assets/img/tomar-apuntes.jpg', kicker: 'Curso clásico', title: 'Teoría y práctica, como un libro', desc: 'La gramática explicada paso a paso, con ejemplos y ejercicios para fijarla.', meta: `${CLASSIC[0].name} a ${CLASSIC[CLASSIC.length - 1].name} · ${CLASSIC.reduce((s, l) => s + l.units.length, 0)} unidades · ${examples} ejemplos`, pct: classicOverall(), next: classicNextText(), cta: 'Entrar al curso clásico' })}
      ${courseCard({ id: 'practical', href: '#practical', img: 'assets/img/conversar-cafe.jpg', kicker: 'Curso práctico', title: 'Tu método: frases y conversaciones', desc: 'Frases del día a día y conversaciones reales para repetir hasta que salgan solas.', meta: `${COURSE.reduce((s, l) => s + l.units.length, 0)} unidades · ${INTERMEDIATE.length + ADVANCED.length} frases · ${SCENES.length} conversaciones`, pct: practicalOverall(), next: practicalNextText(), cta: 'Entrar al curso práctico' })}
    </div>

    <div class="section-title"><h2>Para hoy</h2><p>Pequeñas cosas que suman.</p></div>
    <div class="today-grid">
      <a class="card today-card" href="#vocab">
        <span class="tc-kicker">${icon('sparkles', 'sm')} Palabras de hoy</span>
        <ul class="tc-words">${daily.map((w) => `<li><b>${esc(w.word)}</b><span>${esc(w.wordEs)}</span></li>`).join('')}</ul>
        <span class="tc-link">Ver las 5 palabras ${icon('arrow', 'sm')}</span>
      </a>
      <a class="card today-card" href="#reading/${nextReading.id}">
        <span class="tc-kicker">${icon('bookOpen', 'sm')} Lectura</span>
        <b class="tc-title">${esc(nextReading.title)}</b>
        <span class="muted small">${esc(nextReading.titleEs)} · léela mientras la escuchas</span>
        <span class="tc-link">Leer ahora ${icon('arrow', 'sm')}</span>
      </a>
      ${mistakeList().length ? `<a class="card today-card" href="#mistakes">
        <span class="tc-kicker">${icon('repeat', 'sm')} Mis errores</span>
        <b class="tc-title">${plural(mistakeList().length, 'ejercicio para repasar', 'ejercicios para repasar')}</b>
        <span class="muted small">Lo que fallaste vuelve hasta que lo domines.</span>
        <span class="tc-link">Repasar mis errores ${icon('arrow', 'sm')}</span>
      </a>` : `<div class="card today-card tip">
        <span class="tc-kicker">${icon('bulb', 'sm')} Consejo del día</span>
        <p class="tip-text">${esc(tip)}</p>
      </div>`}
    </div>`;

  startHero();
  if ($('#home-path')) $('#home-path').onclick = () => pathNext().run();
  $$('[data-daily]').forEach((b) => { b.onclick = () => startDaily(Number(b.dataset.daily)); });
  if ($('#go-recall')) $('#go-recall').onclick = startRecallDue;
  $$('.course-card').forEach((c) => { c.onclick = (e) => { if (!e.target.closest('a')) location.hash = c.dataset.go; }; });
}
