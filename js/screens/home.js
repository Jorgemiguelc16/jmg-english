'use strict';
/* Mi curso: dónde continuar, niveles, unidades y tu progreso. */

const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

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

function activityDays() {
  const st = Store.state;
  const t = Store.today();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const key = Store.addDays(t, -i);
    const [y, m, d] = key.split('-').map(Number);
    const rec = st.days[key];
    const lvl = !Store.dayCounted(key) ? (rec && rec.ex ? 1 : 0) : (rec.reps || 0) >= 25 || rec.sec >= 1500 ? 3 : 2;
    days.push({ letter: DAY_LETTERS[new Date(y, m - 1, d).getDay()], lvl, isToday: i === 0, title: `${d}/${m} · ${rec ? `${rec.ex || 0} ejercicios · ${fmtMinutes(rec.sec)} min` : 'sin estudio'}` });
  }
  return days;
}

function resumeCard(levelId) {
  const level = LEVEL_BY_ID[levelId];
  const next = continuePoint(levelId);
  if (!next) {
    return `<section class="card resume">
      <p class="eyebrow">${esc(level.title)}</p>
      <h2 class="resume-title">¡Completaste todas las unidades de este nivel!</h2>
      <p class="muted">Sigue con otro nivel o repasa las unidades para no olvidar lo aprendido.</p>
    </section>`;
  }
  const { unit, lesson } = next;
  const p = unitProgress(unit);
  const mode = studyMode();
  const write = mode === 'write';
  return `<section class="card resume">
    <p class="eyebrow">Continúa donde te quedaste</p>
    <p class="resume-meta">${esc(level.title)} · Unidad ${unit.n}: ${esc(unit.title)} · Lección ${lesson.n} de ${unit.lessons.length}</p>
    <h2 class="resume-title">${esc(lessonKind(lesson))}: ${esc(lessonTitle(lesson))}</h2>
    <div class="resume-bar"><div class="bar"><div style="width:${pctText(p.pct)}"></div></div><span>${pctText(p.pct)} de la unidad</span></div>
    <div class="row-btns">
      <button class="btn primary lg" id="resume-go" type="button">${icon(lesson.type === 'reading' ? 'bookOpen' : mode === 'choose' ? 'grid' : write ? 'pen' : 'mic', 'sm')} Continuar lección</button>
      <a class="btn secondary lg" href="#course/${unit.id}">Ver la unidad</a>
    </div>
    <p class="muted small resume-mode">Modo ${mode === 'choose' ? '<b>Elegir</b>: practicarás tocando opciones.' : write ? '<b>Escribir</b>: practicarás escribiendo, sin micrófono.' : '<b>Hablar</b>: practicarás en voz alta.'} Puedes cambiarlo arriba.</p>
  </section>`;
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

function courseSwitch(kind) {
  const classicPct = CLASSIC.reduce((s, l) => s + classicLevelProgress(l).pct, 0) / CLASSIC.length;
  const practicalPct = COURSE.reduce((s, l) => s + levelProgress(l).pct, 0) / COURSE.length;
  const option = (id, kicker, title, meta, pct) => `
    <button type="button" class="card course-option${kind === id ? ' on' : ''}" data-course-kind="${id}" aria-pressed="${kind === id}">
      <span class="co-kicker">${kicker}</span>
      <span class="co-title">${title}</span>
      <span class="co-meta">${meta}</span>
      <span class="co-progress"><span class="bar"><span style="width:${pctText(pct)}"></span></span><span>${pctText(pct)}</span></span>
    </button>`;
  const classicUnits = CLASSIC.reduce((s, l) => s + l.units.length, 0);
  const practicalUnits = COURSE.reduce((s, l) => s + l.units.length, 0);
  return `<div class="course-switch">
    ${option('classic', 'Curso clásico', 'Teoría y práctica, como un libro', `A1 a B2 · ${classicUnits} unidades de gramática`, classicPct)}
    ${option('practical', 'Curso práctico', 'Tu método: frases y conversaciones', `Intermedio, avanzado y fundamentos · ${practicalUnits} unidades`, practicalPct)}
  </div>`;
}

function renderHome() {
  const st = Store.state;
  const cs = courseState();
  const kind = cs.kind === 'practical' ? 'practical' : 'classic';
  const sv = Store.streakView();
  const lv = Store.levelInfo();
  const td = Store.todayRec();
  const due = totalDue();
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const days = activityDays();

  let courseBody;
  if (kind === 'classic') {
    const cls = classicState();
    const level = CLASSIC_LEVEL_BY_ID[cls.level];
    const lp = classicLevelProgress(level);
    courseBody = `
      ${classicResumeCard(level.id)}
      <div class="level-tabs" role="tablist" aria-label="Niveles">
        ${CLASSIC.map((l) => `<button class="level-tab${l.id === level.id ? ' on' : ''}" data-clevel="${l.id}" type="button" role="tab" aria-selected="${l.id === level.id}"><span>${esc(l.name)}</span><small>${pctText(classicLevelProgress(l).pct)}</small></button>`).join('')}
      </div>
      <div class="level-head">
        <div><h2>${esc(level.title)}</h2><p class="muted">${esc(level.desc)}</p></div>
        <div class="level-meter"><b>${pctText(lp.pct)}</b><span>${lp.unitsDone} de ${lp.total} unidades aprobadas</span></div>
      </div>
      <ol class="unit-list">${level.units.map(classicUnitCard).join('')}</ol>`;
  } else {
    const level = LEVEL_BY_ID[cs.level];
    const lp = levelProgress(level);
    courseBody = `
      ${resumeCard(level.id)}
      <div class="level-tabs" role="tablist" aria-label="Niveles">
        ${COURSE.map((l) => `<button class="level-tab${l.id === level.id ? ' on' : ''}" data-level="${l.id}" type="button" role="tab" aria-selected="${l.id === level.id}"><span>${esc(l.name)}</span><small>${pctText(levelProgress(l).pct)}</small></button>`).join('')}
      </div>
      <div class="level-head">
        <div><h2>${esc(level.title)}</h2><p class="muted">${esc(level.desc)}</p></div>
        <div class="level-meter"><b>${pctText(lp.pct)}</b><span>${lp.unitsDone} de ${lp.total} unidades</span></div>
      </div>
      <ol class="unit-list">${level.units.map(unitCard).join('')}</ol>`;
  }

  $('#app').innerHTML = `
    ${pageHead('Mi curso', `${hello}${st.name ? ', ' + esc(st.name) : ''}. ${esc(streakMessage(sv))}`, `Curso de inglés · ${todayLong()}`,
      `<div class="head-tools">${studyModeSwitch()}${accentSwitch(false)}</div>`)}

    ${heroHtml()}
    ${courseSwitch(kind)}

    <div class="course-grid">
      <div class="course-main">
        ${due ? `<section class="card due-strip">
          <span class="icon-tile">${icon('repeat')}</span>
          <div class="grow"><b>${plural(due, 'repaso pendiente', 'repasos pendientes')}</b><p class="muted small">Repasa ahora lo que aprendiste, justo antes de olvidarlo.</p></div>
          <button class="btn secondary" id="go-recall" type="button">Repasar</button>
        </section>` : ''}
        ${courseBody}
      </div>

      <aside class="course-side">
        <section class="card side-card">
          <h3>Tu progreso</h3>
          <dl class="stat-pairs">
            <div><dt>Racha</dt><dd>${plural(sv.count, 'día', 'días')}</dd></div>
            <div><dt>Récord</dt><dd>${plural(st.streak.best, 'día', 'días')}</dd></div>
            <div><dt>Nivel</dt><dd>${lv.level} · ${lv.title}</dd></div>
            <div><dt>Hoy</dt><dd>${td.ex || 0} ejercicios · ${fmtMinutes(td.sec || 0)} min</dd></div>
            <div><dt>Unidades de gramática</dt><dd>${CLASSIC.reduce((s, l) => s + classicLevelProgress(l).unitsDone, 0)} aprobadas</dd></div>
            <div><dt>Frases y palabras</dt><dd>${Store.learnedIds().length}</dd></div>
            <div><dt>Conversaciones</dt><dd>${Store.learnedSceneIds().length} de ${SCENES.length}</dd></div>
          </dl>
        </section>
        <section class="card side-card">
          <h3>Actividad</h3>
          <p class="muted small">Últimos 14 días</p>
          <div class="activity">${days.map((d) => `<div class="act-cell${d.isToday ? ' today' : ''}" title="${d.title}"><div class="act-box l${d.lvl}"></div><span class="act-lbl">${d.letter}</span></div>`).join('')}</div>
        </section>
        <section class="card side-card">
          <h3>Consejo del día</h3>
          <p class="tip-text">${esc(tip)}</p>
        </section>
      </aside>
    </div>`;

  const rerender = () => { renderHome(); wireStudyMode(); };
  wireAccent(rerender);
  startHero();
  if ($('#go-recall')) $('#go-recall').onclick = startRecallDue;
  $$('[data-course-kind]').forEach((b) => { b.onclick = () => { cs.kind = b.dataset.courseKind; Store.save(); rerender(); }; });
  if (kind === 'classic') {
    wireClassicResume(classicState().level);
    $$('[data-clevel]').forEach((b) => { b.onclick = () => { classicState().level = b.dataset.clevel; Store.save(); rerender(); }; });
  } else {
    const next = continuePoint(cs.level);
    if (next) $('#resume-go').onclick = () => startLesson(next.lesson);
    $$('[data-level]').forEach((b) => { b.onclick = () => { cs.level = b.dataset.level; Store.save(); rerender(); }; });
  }
}
