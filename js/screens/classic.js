'use strict';
/* Curso clásico: unidad y teoría. Rutas: #classic/<unidad> y #classic/<unidad>/teoria. */

function classicUnitCard(unit) {
  const p = classicProgress(unit);
  const [label, cls] = unitStatus(p);
  return `
    <li><a class="card unit-card" href="#classic/${unit.id}">
      <span class="unit-num">${String(unit.n).padStart(2, '0')}</span>
      <span class="unit-body">
        <span class="unit-kicker">${esc(unit.level.name)} · Unidad ${unit.n} · Gramática</span>
        <span class="unit-title">${esc(unit.title)}</span>
        <span class="unit-desc">${esc(unit.goal)}</span>
        <span class="unit-progress"><span class="bar"><span style="width:${pctText(p.pct)}"></span></span><span>${pctText(p.pct)}</span></span>
      </span>
      <span class="badge ${cls}">${label}</span>
    </a></li>`;
}

function classicResumeCard(levelId) {
  const level = CLASSIC_LEVEL_BY_ID[levelId];
  const next = classicNext(levelId);
  if (!next) {
    return `<section class="card resume">
      <p class="eyebrow">${esc(level.title)}</p>
      <h2 class="resume-title">¡Aprobaste todas las unidades de este nivel!</h2>
      <p class="muted">Sigue con el siguiente nivel o repasa la teoría cuando quieras.</p>
    </section>`;
  }
  const { unit, step } = next;
  const p = classicProgress(unit);
  return `<section class="card resume">
    <p class="eyebrow">Continúa donde te quedaste</p>
    <p class="resume-meta">${esc(level.title)} · Unidad ${unit.n} de ${level.units.length}</p>
    <h2 class="resume-title">${step === 'theory' ? 'Teoría' : 'Práctica'}: ${esc(unit.title)}</h2>
    <div class="resume-bar"><div class="bar"><div style="width:${pctText(p.pct)}"></div></div><span>${pctText(p.pct)} de la unidad</span></div>
    <div class="row-btns">
      <button class="btn primary lg" id="resume-go" type="button">${icon(step === 'theory' ? 'bookOpen' : 'pen', 'sm')} ${step === 'theory' ? 'Estudiar la teoría' : 'Hacer la práctica'}</button>
      <a class="btn secondary lg" href="#classic/${unit.id}">Ver la unidad</a>
    </div>
  </section>`;
}

function wireClassicResume(levelId) {
  const next = classicNext(levelId);
  if (!next || !$('#resume-go')) return;
  $('#resume-go').onclick = () => {
    if (next.step === 'theory') location.hash = `#classic/${next.unit.id}/teoria`;
    else startClassicPractice(next.unit);
  };
}

function classicPager(unit, suffix = '') {
  const all = CLASSIC.flatMap((l) => l.units);
  const i = all.indexOf(unit);
  const prev = all[i - 1];
  const nxt = all[i + 1];
  return `<nav class="pager">
    ${prev ? `<a class="btn ghost" href="#classic/${prev.id}${suffix}">${icon('arrowLeft', 'sm')} ${esc(prev.level.name)} · Unidad ${prev.n}</a>` : '<span></span>'}
    ${nxt ? `<a class="btn ghost" href="#classic/${nxt.id}${suffix}">${esc(nxt.level.name)} · Unidad ${nxt.n} ${icon('arrow', 'sm')}</a>` : '<span></span>'}
  </nav>`;
}

function renderClassicUnit(unit) {
  const p = classicProgress(unit);
  const rows = [
    { n: 1, kind: 'Teoría', icon: 'bookOpen', title: `${unit.theory.length} temas explicados con ejemplos`, meta: p.theory ? 'Leída' : 'Lee la explicación y los ejemplos.', done: p.theory, action: `<a class="btn ${!p.theory ? 'primary' : 'secondary'} sm" href="#classic/${unit.id}/teoria">${p.theory ? 'Repasar' : 'Estudiar'}</a>` },
    { n: 2, kind: 'Práctica', icon: 'pen', title: `${unit.practice.length} ejercicios`, meta: p.best ? `Mejor resultado: ${pctText(p.best)}${p.passed ? ' · aprobada' : ` · necesitas ${pctText(CLASSIC_PASS)}`}` : `Aprueba con ${pctText(CLASSIC_PASS)} o más.`, done: p.passed, action: `<button class="btn ${p.theory && !p.passed ? 'primary' : 'secondary'} sm" id="cl-practice" type="button">${p.best ? 'Practicar otra vez' : 'Empezar'}</button>` },
    { n: 4, kind: 'Relacionar', icon: 'grid', title: `Une las palabras de ${esc(unit.vocab)} con su significado`, meta: '10 pares por ronda, tocando.', done: false, action: `<button class="btn secondary sm" id="cl-match" type="button">Relacionar</button>`, order: 4 },
    { n: 3, kind: 'Vocabulario', icon: 'layers', title: esc(unit.vocab), meta: `${plural(p.vocabTotal, 'palabra', 'palabras')} · ${p.vocabDone} aprendidas`, done: p.vocabTotal > 0 && p.vocabDone === p.vocabTotal, action: `<button class="btn secondary sm" id="cl-vocab" type="button">${p.vocabDone ? 'Continuar' : 'Empezar'}</button>`, prog: p.vocabTotal ? p.vocabDone / p.vocabTotal : 0 },
  ];
  $('#app').innerHTML = `
    <a class="back-link" href="#home">${icon('arrowLeft', 'sm')} Mi curso</a>
    ${pageHead(esc(unit.title), esc(unit.goal), `Curso clásico · ${esc(unit.level.title)} · Unidad ${unit.n}`, studyModeSwitch())}

    <section class="card unit-summary">
      <div class="unit-meter"><b>${pctText(p.pct)}</b><span>${p.done ? 'Unidad aprobada' : 'de la unidad'}</span></div>
      <div class="grow"><div class="bar"><div style="width:${pctText(p.pct)}"></div></div></div>
      ${p.done ? `<span class="badge ok">${icon('check', 'sm')} Aprobada</span>` : `<button class="btn ghost" id="cl-test" type="button">${icon('zap', 'sm')} ¿Ya lo sabes? Prueba rápida</button>`}
    </section>

    <ol class="card lesson-list">
      ${rows.sort((a, b) => a.n - b.n).map((r) => `<li class="lesson-row${r.done ? ' complete' : ''}">
        <span class="lesson-n">${r.done ? icon('check', 'sm') : r.n}</span>
        <div class="grow">
          <div class="lesson-kind">${icon(r.icon, 'sm')} ${r.kind}</div>
          <span class="lesson-title">${r.title}</span>
          <div class="lesson-meta">${esc(r.meta)}</div>
        </div>
        <div class="lesson-prog">${r.prog !== undefined && p.vocabTotal ? `<div class="bar"><div style="width:${pctText(r.prog)}"></div></div><span>${p.vocabDone}/${p.vocabTotal}</span>` : ''}</div>
        ${r.action}
      </li>`).join('')}
    </ol>
    <p class="muted small classic-hint">La prueba rápida tiene 5 ejercicios. Con 4 correctos, la unidad queda aprobada y puedes pasar a la siguiente.</p>
    ${classicPager(unit)}`;
  $('#cl-practice').onclick = () => startClassicPractice(unit);
  $('#cl-vocab').onclick = () => startClassicVocab(unit);
  $('#cl-match').onclick = () => startMatch(classicVocab(unit), `Relacionar · ${unit.vocab}`);
  if ($('#cl-test')) $('#cl-test').onclick = () => startClassicTest(unit);
}

function grammarTable(table) {
  return `<div class="grammar-table-wrap"><table class="grammar-table">
    <thead><tr>${table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${table.rows.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

function renderClassicTheory(unit) {
  const p = classicProgress(unit);
  let exIndex = 0;
  const examples = [];
  $('#app').innerHTML = `
    <a class="back-link" href="#classic/${unit.id}">${icon('arrowLeft', 'sm')} ${esc(unit.level.name)} · Unidad ${unit.n}: ${esc(unit.title)}</a>
    <article class="theory">
      <header class="theory-head">
        <p class="eyebrow">Curso clásico · ${esc(unit.level.title)} · Unidad ${unit.n} · Teoría</p>
        <h1>${esc(unit.title)}</h1>
        <div class="theory-goal">${icon('target', 'sm')}<span><b>Al terminar podrás:</b> ${esc(unit.goal)}</span></div>
      </header>
      ${unit.theory.map((sec, i) => `
        <section class="theory-sec">
          <h2><span class="sec-n">${unit.n}.${i + 1}</span> ${esc(sec.h)}</h2>
          ${sec.p ? `<p>${esc(sec.p)}</p>` : ''}
          ${sec.table ? grammarTable(sec.table) : ''}
          ${sec.ex ? `<ul class="ex-list">${sec.ex.map(([en, es]) => { examples.push(en); return `<li><button class="play-btn" data-ex="${exIndex++}" type="button" title="Escuchar">${icon('volume')}</button><span><span class="ex-en">${esc(en)}</span><span class="ex-es">${esc(es)}</span></span></li>`; }).join('')}</ul>` : ''}
          ${sec.note ? `<div class="theory-note"><b>Ojo</b><span>${esc(sec.note)}</span></div>` : ''}
        </section>`).join('')}
      <footer class="theory-foot">
        <p class="muted">${p.theory ? 'Ya leíste esta teoría. Puedes repasarla cuando quieras.' : 'Cuando la entiendas, márcala como leída y pasa a la práctica.'}</p>
        <div class="row-btns">
          <button class="btn primary lg" id="th-practice" type="button">${icon('pen', 'sm')} ${p.theory ? 'Ir a la práctica' : 'Marcar como leída y practicar'}</button>
          <a class="btn secondary lg" href="#classic/${unit.id}">Volver a la unidad</a>
        </div>
      </footer>
    </article>
    ${classicPager(unit, '/teoria')}`;
  $$('[data-ex]').forEach((b) => { b.onclick = () => Speech.say(examples[Number(b.dataset.ex)]); });
  // Al terminar la práctica se vuelve a la unidad, donde se ve el resultado
  $('#th-practice').onclick = () => { markTheoryRead(unit); location.hash = `#classic/${unit.id}`; startClassicPractice(unit); };
}

function renderClassic(sub = '') {
  const [unitId, page] = sub.split('/');
  const unit = CLASSIC_UNIT_BY_ID[unitId];
  if (!unit) { location.hash = '#home'; return; }
  if (page === 'teoria') renderClassicTheory(unit);
  else renderClassicUnit(unit);
}
