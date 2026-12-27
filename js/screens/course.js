'use strict';
/* Unidad y lección del curso. Rutas: #course/<unidad> y #course/<unidad>/<lección>. */

function lessonMeta(lesson, p) {
  if (lesson.type === 'vocab') return `${plural(p.total, 'palabra', 'palabras')} · ${p.done} aprendidas`;
  if (lesson.type === 'phrases') return `${plural(p.total, lesson.col === 'advanced' ? 'expresión' : 'frase', lesson.col === 'advanced' ? 'expresiones' : 'frases')} · ${p.done} aprendidas`;
  if (lesson.type === 'scenes') return `${plural(p.total, 'conversación', 'conversaciones')} · ${p.done} aprendidas`;
  if (lesson.type === 'reading') {
    const r = READING_BY_ID[lesson.id];
    return `${r.titleEs} · ${readingSentences(r).length} oraciones${p.reads ? ` · leída ${plural(p.reads, 'vez', 'veces')}` : ''}`;
  }
  if (lesson.type === 'match') return 'Une palabras y frases de la unidad con su significado · 10 pares por ronda.';
  return p.available ? 'Repasa de memoria todo lo que aprendiste en la unidad.' : 'Disponible cuando aprendas algo de esta unidad.';
}

function lessonButton(lesson, p, isNext) {
  if (lesson.type === 'review') {
    if (!p.available) return `<button class="btn secondary sm" type="button" disabled>Repasar</button>`;
    return `<button class="btn ${isNext ? 'primary' : 'secondary'} sm" data-lesson="${lesson.n}" type="button">${p.complete ? 'Repasar otra vez' : 'Repasar'}</button>`;
  }
  if (lesson.type === 'reading') return `<button class="btn ${isNext ? 'primary' : 'secondary'} sm" data-lesson="${lesson.n}" type="button">${p.complete ? 'Leer otra vez' : 'Leer'}</button>`;
  if (lesson.type === 'match') return `<button class="btn ${isNext ? 'primary' : 'secondary'} sm" data-lesson="${lesson.n}" type="button">${p.complete ? 'Otra ronda' : 'Relacionar'}</button>`;
  const label = p.complete ? 'Practicar' : p.done ? 'Continuar' : 'Empezar';
  return `<button class="btn ${isNext ? 'primary' : 'secondary'} sm" data-lesson="${lesson.n}" type="button">${label}</button>`;
}

function wireLessonButtons(unit) {
  $$('[data-lesson]').forEach((b) => { b.onclick = () => startLesson(unit.lessons[Number(b.dataset.lesson) - 1]); });
}

function renderUnit(unit) {
  const p = unitProgress(unit);
  const next = nextLessonIn(unit);
  $('#app').innerHTML = `
    <a class="back-link" href="#practical">${icon('arrowLeft', 'sm')} Curso práctico</a>
    ${pageHead(esc(unit.title), esc(unit.desc), `${esc(unit.level.title)} · Unidad ${unit.n}`, studyModeSwitch())}

    <section class="card unit-summary">
      <div class="unit-meter"><b>${pctText(p.pct)}</b><span>${p.complete} de ${p.total} lecciones completas</span></div>
      <div class="grow"><div class="bar"><div style="width:${pctText(p.pct)}"></div></div></div>
      ${next ? `<button class="btn primary" id="unit-next" type="button">${p.started ? 'Continuar' : 'Empezar'}: lección ${next.n}</button>` : `<span class="badge ok">${icon('check', 'sm')} Unidad completada</span>`}
    </section>

    <ol class="card lesson-list">
      ${unit.lessons.map((lesson) => {
        const lp = lessonProgress(lesson);
        const type = LESSON_TYPES[lesson.type];
        const clickable = lesson.type !== 'review' && lesson.type !== 'match';
        return `<li class="lesson-row${lp.complete ? ' complete' : ''}${lesson === next ? ' next' : ''}">
          <span class="lesson-n">${lp.complete ? icon('check', 'sm') : lesson.n}</span>
          <div class="grow">
            <div class="lesson-kind">${icon(type.icon, 'sm')} ${esc(lessonKind(lesson))}</div>
            ${clickable ? `<a class="lesson-title" href="#course/${unit.id}/${lesson.n}">${esc(lessonTitle(lesson))}</a>` : `<span class="lesson-title">${esc(lessonTitle(lesson))}</span>`}
            <div class="lesson-meta">${esc(lessonMeta(lesson, lp))}</div>
          </div>
          ${lp.total > 1 ? `<div class="lesson-prog"><div class="bar"><div style="width:${pctText(lp.done / lp.total)}"></div></div><span>${lp.done}/${lp.total}</span></div>` : '<div class="lesson-prog"></div>'}
          ${lessonButton(lesson, lp, lesson === next)}
        </li>`;
      }).join('')}
    </ol>
    ${unitPager(unit)}`;
  wireLessonButtons(unit);
  if (next) $('#unit-next').onclick = () => startLesson(next);
}

function unitPager(unit) {
  const units = unit.level.units;
  const prev = units[unit.n - 2];
  const nxt = units[unit.n];
  return `<nav class="pager">
    ${prev ? `<a class="btn ghost" href="#course/${prev.id}">${icon('arrowLeft', 'sm')} Unidad ${prev.n}</a>` : '<span></span>'}
    ${nxt ? `<a class="btn ghost" href="#course/${nxt.id}">Unidad ${nxt.n} ${icon('arrow', 'sm')}</a>` : '<span></span>'}
  </nav>`;
}

/* Fila de una frase o expresión */
function phraseRow(p) {
  const [label, cls] = statusInfo(p);
  const learned = isLearnedItem(p);
  return `<div class="row-item">
    <button class="play-btn" data-say-phrase="${p.id}" type="button" title="Escuchar">${icon('volume')}</button>
    <div class="grow"><div class="p-en">${esc(p.en)}</div><div class="p-es">${esc(p.es)}</div>${p.tip ? `<div class="p-tip">${esc(p.tip)}</div>` : ''}</div>
    <span class="badge ${cls}">${label}</span>
    ${learned ? '' : `<button class="btn ghost sm" data-known="${p.id}" type="button">Ya me la sé</button>`}
    <button class="btn secondary sm" data-item="${p.id}" type="button">${learned ? 'Repetir' : 'Aprender'}</button>
  </div>`;
}

function sceneRow(d) {
  const [label, cls] = statusInfo(d);
  const learned = isLearnedItem(d);
  return `<div class="row-item">
    <span class="icon-tile neutral">${icon(SCENE_GROUP_BY_ID[d.group].icon)}</span>
    <div class="grow"><div class="p-en">${esc(d.title)}</div><div class="p-es">${esc(d.context)} · ${d.lines.length} líneas</div></div>
    <span class="badge ${cls}">${label}</span>
    ${learned ? '' : `<button class="btn ghost sm" data-known="${d.id}" type="button">Ya me la sé</button>`}
    <button class="btn secondary sm" data-item="${d.id}" type="button">${learned ? 'Practicar' : 'Aprender'}</button>
  </div>`;
}

function lessonIntro(lesson) {
  const mode = studyMode();
  const write = mode === 'write';
  if (mode === 'choose') {
    if (lesson.type === 'scenes') return 'Escucha y lee el diálogo; luego elige cada línea en inglés entre varias opciones.';
    return 'Entiende cada una y practícala tocando: elige su significado, ordena las palabras y completa lo que falta.';
  }
  if (lesson.type === 'vocab') return write ? 'Aprende cada palabra con su ejemplo y escríbela hasta que te salga de memoria.' : 'Aprende cada palabra con su ejemplo y repítela en voz alta hasta que te salga sola.';
  if (lesson.type === 'scenes') return write ? 'Lee el diálogo y escribe cada línea; al final escribe tu parte de memoria.' : 'Escucha el diálogo, repite cada línea y actúa tu parte de memoria.';
  return write ? 'Entiende cada frase palabra por palabra y escríbela hasta poder hacerlo de memoria.' : 'Entiende cada frase palabra por palabra y repítela en voz alta hasta decirla de memoria.';
}

function renderLesson(unit, lesson) {
  const eyebrow = `${esc(unit.level.title)} · Unidad ${unit.n} · Lección ${lesson.n}`;
  if (lesson.type === 'reading') {
    renderReader(READING_BY_ID[lesson.id], { back: `#course/${unit.id}`, backLabel: `Unidad ${unit.n}: ${unit.title}`, eyebrow });
    return;
  }
  if (lesson.type === 'review' || lesson.type === 'match') { renderUnit(unit); return; }
  const items = lessonItems(lesson);
  const p = lessonProgress(lesson);
  const pick = (skip = []) => items.find((x) => !isLearnedItem(x) && !skip.includes(x.id)) || null;
  const rerender = () => { renderLesson(unit, lesson); wireStudyMode(); };
  const prev = unit.lessons[lesson.n - 2];
  const nxt = unit.lessons[lesson.n];
  const rows = lesson.type === 'vocab' ? items.map((w) => wordRow(w)).join('') : lesson.type === 'scenes' ? items.map(sceneRow).join('') : items.map(phraseRow).join('');

  $('#app').innerHTML = `
    <a class="back-link" href="#course/${unit.id}">${icon('arrowLeft', 'sm')} Unidad ${unit.n}: ${esc(unit.title)}</a>
    ${pageHead(`${esc(lessonKind(lesson))}: ${esc(lessonTitle(lesson))}`, esc(lessonIntro(lesson)), eyebrow, studyModeSwitch())}

    <section class="card unit-summary">
      <div class="unit-meter"><b>${p.done}/${p.total}</b><span>aprendidas</span></div>
      <div class="grow"><div class="bar"><div style="width:${pctText(p.total ? p.done / p.total : 0)}"></div></div></div>
      <div class="row-btns">
        ${lesson.type !== 'scenes' && items.length >= 4 ? `<button class="btn secondary" id="lesson-match" type="button">${icon('grid', 'sm')} Relacionar columnas</button>` : ''}
        <button class="btn primary" id="lesson-go" type="button">${p.complete ? 'Practicar la lección' : p.done ? 'Continuar la lección' : 'Empezar la lección'}</button>
      </div>
    </section>

    <div class="card rows" id="lesson-items">${rows}</div>

    <nav class="pager">
      ${prev ? `<a class="btn ghost" href="#course/${unit.id}/${prev.n}">${icon('arrowLeft', 'sm')} Lección ${prev.n}</a>` : '<span></span>'}
      ${nxt && nxt.type !== 'review' ? `<a class="btn ghost" href="#course/${unit.id}/${nxt.n}">Lección ${nxt.n} ${icon('arrow', 'sm')}</a>` : `<a class="btn ghost" href="#course/${unit.id}">Volver a la unidad ${icon('arrow', 'sm')}</a>`}
    </nav>`;

  $('#lesson-go').onclick = () => startLesson(lesson);
  if ($('#lesson-match')) $('#lesson-match').onclick = () => startMatch(items, `Relacionar · ${lessonTitle(lesson)}`);
  const root = $('#lesson-items');
  if (lesson.type === 'vocab') wireWordRows(root, { pickNext: pick, rerender });
  $$('[data-say-phrase]', root).forEach((b) => { b.onclick = () => { const x = PHRASE_BY_ID[b.dataset.sayPhrase]; Speech.say(x.en, sayOpts(x)); }; });
  $$('[data-known]', root).forEach((b) => { b.onclick = () => { Store.markKnown(b.dataset.known); toast('Marcada como conocida'); rerender(); }; });
  $$('[data-item]', root).forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.item;
      if (lesson.type === 'scenes') startScene(SCENE_BY_ID[id], studyMode(), pick);
      else startMemorize(PHRASE_BY_ID[id], pick);
    };
  });
}

function renderCourse(sub = '') {
  const [unitId, lessonN] = sub.split('/');
  const unit = UNIT_BY_ID[unitId];
  if (!unit) { location.hash = '#practical'; return; }
  const lesson = lessonN && unit.lessons[Number(lessonN) - 1];
  if (lesson) renderLesson(unit, lesson);
  else renderUnit(unit);
}
