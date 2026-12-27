'use strict';
/* Página propia de cada curso (#classic y #practical) y página de Recursos (#resources). */

function courseCover({ kind, img, kicker, title, desc, stats, pct, next, cta }) {
  return `
    <section class="course-cover ${kind}" style="background-image:url('${img}')">
      <div class="cover-inner">
        <p class="cover-kicker">${kicker}</p>
        <h1>${title}</h1>
        <p class="cover-desc">${desc}</p>
        <ul class="cover-stats">${stats.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
        <div class="cover-progress"><div class="bar"><div style="width:${pctText(pct)}"></div></div><span>${pctText(pct)} completado</span></div>
      </div>
      <div class="cover-next">
        <span class="cn-label">Continúa donde te quedaste</span>
        <b class="cn-title">${esc(next)}</b>
        ${cta ? `<button class="btn lg cover-btn" id="resume-go" type="button">${cta} ${icon('arrow', 'sm')}</button>` : ''}
      </div>
    </section>`;
}

/* ---------- Curso clásico ---------- */
function renderClassicHome() {
  const cls = classicState();
  courseState().kind = 'classic';
  Store.save();
  const level = CLASSIC_LEVEL_BY_ID[cls.level];
  const lp = classicLevelProgress(level);
  const next = classicNext(level.id);
  const units = CLASSIC.reduce((s, l) => s + l.units.length, 0);
  const examples = CLASSIC.reduce((s, l) => s + l.units.reduce((a, u) => a + u.theory.reduce((b, sec) => b + (sec.ex || []).length, 0), 0), 0);
  const exercises = CLASSIC.reduce((s, l) => s + l.units.reduce((a, u) => a + u.practice.length, 0), 0);
  $('#app').innerHTML = `
    ${courseCover({
      kind: 'classic', img: 'assets/img/tomar-apuntes.jpg', kicker: 'Curso clásico', title: 'Teoría y práctica, como un libro',
      desc: 'Cada unidad explica la gramática en español, con tablas y ejemplos con audio, y la refuerza con ejercicios. Si ya dominas una unidad, apruébala con la prueba rápida.',
      stats: [[String(CLASSIC.length), 'niveles'], [String(units), 'unidades'], [String(examples), 'ejemplos'], [String(exercises), 'ejercicios']],
      pct: classicOverall(),
      next: next ? `${level.name} · Unidad ${next.unit.n} · ${next.step === 'theory' ? 'Teoría' : 'Práctica'}: ${next.unit.title}` : `¡Aprobaste todo ${level.title}!`,
      cta: next ? (next.step === 'theory' ? 'Estudiar la teoría' : 'Hacer la práctica') : '',
    })}

    <div class="level-tabs" role="tablist" aria-label="Niveles">
      ${CLASSIC.map((l) => `<button class="level-tab${l.id === level.id ? ' on' : ''}" data-clevel="${l.id}" type="button" role="tab" aria-selected="${l.id === level.id}"><span>${esc(l.name)}</span><small>${pctText(classicLevelProgress(l).pct)}</small></button>`).join('')}
    </div>
    <div class="level-head">
      <div><h2>${esc(level.title)}</h2><p class="muted">${esc(level.desc)}</p></div>
      <div class="level-meter"><b>${pctText(lp.pct)}</b><span>${lp.unitsDone} de ${lp.total} unidades aprobadas</span></div>
    </div>
    <ol class="unit-list">${level.units.map(classicUnitCard).join('')}</ol>`;
  wireClassicResume(level.id);
  $$('[data-clevel]').forEach((b) => { b.onclick = () => { cls.level = b.dataset.clevel; Store.save(); renderClassicHome(); wireStudyMode(); }; });
}

/* ---------- Curso práctico ---------- */
function renderPracticalHome() {
  const cs = courseState();
  cs.kind = 'practical';
  Store.save();
  const level = LEVEL_BY_ID[cs.level];
  const lp = levelProgress(level);
  const next = continuePoint(level.id);
  const units = COURSE.reduce((s, l) => s + l.units.length, 0);
  $('#app').innerHTML = `
    ${courseCover({
      kind: 'practical', img: 'assets/img/conversar-cafe.jpg', kicker: 'Curso práctico', title: 'Tu método: frases y conversaciones',
      desc: 'Aprende como un actor aprende un guion: entiende cada palabra, repite hasta que salga sola y actúa conversaciones reales del día a día.',
      stats: [['3', 'niveles'], [String(units), 'unidades'], [String(INTERMEDIATE.length + ADVANCED.length), 'frases del día a día'], [String(SCENES.length), 'conversaciones']],
      pct: practicalOverall(),
      next: next ? `${level.name} · Unidad ${next.unit.n} · ${lessonKind(next.lesson)}: ${lessonTitle(next.lesson)}` : `¡Completaste ${level.title}!`,
      cta: next ? 'Continuar lección' : '',
    })}

    <div class="level-tabs" role="tablist" aria-label="Niveles">
      ${COURSE.map((l) => `<button class="level-tab${l.id === level.id ? ' on' : ''}" data-level="${l.id}" type="button" role="tab" aria-selected="${l.id === level.id}"><span>${esc(l.name)}</span><small>${pctText(levelProgress(l).pct)}</small></button>`).join('')}
    </div>
    <div class="level-head">
      <div><h2>${esc(level.title)}</h2><p class="muted">${esc(level.desc)}</p></div>
      <div class="level-meter"><b>${pctText(lp.pct)}</b><span>${lp.unitsDone} de ${lp.total} unidades</span></div>
    </div>
    <ol class="unit-list">${level.units.map(unitCard).join('')}</ol>`;
  if (next) $('#resume-go').onclick = () => startLesson(next.lesson);
  $$('[data-level]').forEach((b) => { b.onclick = () => { cs.level = b.dataset.level; Store.save(); renderPracticalHome(); wireStudyMode(); }; });
}

/* ---------- Recursos (sobre todo para el celular) ---------- */
function renderResources() {
  const items = [
    ['reading', 'bookOpen', 'Lectura', `${READINGS.length} textos para leer mientras los escuchas`],
    ['vocab', 'layers', 'Vocabulario', `${WORDS.length} palabras por temas y tus palabras guardadas`],
    ['write', 'pen', 'Escritura guiada', `${WRITING_TASKS.length} textos para escribir, con frases útiles y un modelo`],
    ['listen', 'headphones', 'Oído', 'Palabras parecidas, inglés hablado real y modo audio manos libres'],
    ['mistakes', 'repeat', 'Mis errores', 'Lo que fallaste, para repasarlo hasta dominarlo'],
    ['match', 'link', 'Relacionar', 'Une palabras, frases, preguntas y respuestas con su pareja'],
    ['library', 'book', 'Frases y diálogos', 'Todo el contenido para consultar libremente'],
    ['translate', 'languages', 'Traductor', 'Escribe en español y descubre cómo se dice'],
    ['practice', 'target', 'Práctica libre', 'Repasos, relacionar columnas y ejercicios por habilidad'],
    ['add', 'plus', 'Agregar frase', 'Guarda una frase que escuchaste'],
  ];
  $('#app').innerHTML = `
    ${pageHead('Recursos', 'Herramientas para practicar fuera del orden de los cursos.')}
    <div class="resource-grid">${items.map(([id, ic, title, desc]) => `
      <a class="card resource-card" href="#${id}"><span class="icon-tile">${icon(ic)}</span><span><b>${title}</b><span class="muted small">${desc}</span></span>${icon('arrow', 'sm')}</a>`).join('')}
    </div>`;
}
