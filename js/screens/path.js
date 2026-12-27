'use strict';
/*
  Pantallas de la ruta completa:
  #path (Mi ruta) · #placement (prueba de ubicación) · #write y #write/<id> (escritura guiada) · #certificate/<etapa>
*/

/* ---------- Mi ruta ---------- */
function stageState(stage, current) {
  if (stageCertificate(stage)) return ['done', 'Aprobada'];
  if (current && stage.id === current.id) return ['current', 'Estás aquí'];
  if (stage.n < PATH_BY_ID[pathState().start].n) return ['skipped', 'Saltada por la prueba de ubicación'];
  return ['next', 'Próxima'];
}

function pathStageHtml(stage, current) {
  const p = stageProgress(stage);
  const [state, label] = stageState(stage, current);
  const exam = pathState().exams[stage.id];
  const cert = stageCertificate(stage);
  const open = state === 'current';
  const level = CLASSIC_LEVEL_BY_ID[stage.classic];
  return `
    <li class="path-stage ${state}" id="stage-${stage.id}">
      <span class="ps-dot">${state === 'done' ? icon('check', 'sm') : stage.n}</span>
      <details class="card ps-card"${open ? ' open' : ''}>
        <summary>
          <span class="ps-head">
            <span class="ps-kicker">Etapa ${stage.n} · ${esc(stage.cefr)}</span>
            <b class="ps-title">${esc(stage.name)}</b>
            <span class="ps-goal">${esc(stage.goal)}</span>
          </span>
          <span class="ps-side"><span class="badge ${state === 'done' ? 'ok' : state === 'current' ? 'accent' : ''}">${label}</span><b>${pctText(p.pct)}</b></span>
        </summary>
        <div class="ps-body">
          <div class="bar"><div style="width:${pctText(p.pct)}"></div></div>
          <p class="ps-can"><b>Al terminar podrás:</b> ${stage.can.map(esc).join(' · ')}</p>
          <ul class="ps-steps">
            <li><span class="icon-tile">${icon('graduation')}</span><span class="grow"><b>Gramática · Curso clásico ${esc(level.name)}</b><span class="muted small">${p.classic.unitsDone} de ${p.classic.total} unidades aprobadas · ${pctText(p.classic.pct)}</span></span>
              <button class="btn secondary" type="button" data-go-classic="${stage.classic}">Abrir</button></li>
            <li><span class="icon-tile">${icon('chat')}</span><span class="grow"><b>Práctica · Curso práctico</b><span class="muted small">${p.unitsDone} de ${p.unitsTotal} unidades completas</span>
              <span class="ps-chips">${stageUnits(stage).map((u) => `<a class="chip-link${unitProgress(u).done ? ' done' : ''}" href="#course/${u.id}">${esc(u.level.name)} ${u.n}: ${esc(u.title)}</a>`).join('')}</span></span></li>
            <li><span class="icon-tile">${icon('pen')}</span><span class="grow"><b>Escritura guiada</b><span class="muted small">${p.tasksDone} de ${p.tasksTotal} textos escritos</span>
              <span class="ps-chips">${stageWriting(stage).map((t) => `<a class="chip-link${writingDone(t) ? ' done' : ''}" href="#write/${t.id}">${writingDone(t) ? icon('check', 'sm') : ''}${esc(t.title)}</a>`).join('')}</span></span></li>
            <li><span class="icon-tile">${icon('award')}</span><span class="grow"><b>Examen final y certificado</b><span class="muted small">${cert ? `Aprobado con ${Math.round(cert.score * 100)} %` : exam ? `Mejor nota: ${Math.round(exam.best * 100)} % · se necesita ${Math.round(EXAM_PASS * 100)} %` : `${EXAM_GRAMMAR} preguntas de gramática y ${EXAM_LISTEN} de oído · se aprueba con ${Math.round(EXAM_PASS * 100)} %`}</span></span>
              ${cert ? `<a class="btn secondary" href="#certificate/${stage.id}">Ver certificado</a>` : `<button class="btn ${p.content >= 0.75 ? 'primary' : 'secondary'}" type="button" data-exam="${stage.id}">Dar el examen</button>`}</li>
          </ul>
        </div>
      </details>
    </li>`;
}

function renderPath() {
  const ps = pathState();
  const current = currentStage();
  const next = pathNext(current);
  const anyProgress = PATH_STAGES.some((st) => stageProgress(st).pct > 0);
  const certs = PATH_STAGES.filter(stageCertificate);
  const total = PATH_STAGES.reduce((s, st) => s + stageProgress(st).pct, 0) / PATH_STAGES.length;
  $('#app').innerHTML = `
    ${pageHead('Mi ruta', 'De cero a C1, paso a paso. Cada etapa une la gramática del curso clásico, la práctica del curso práctico, escritura guiada y un examen con certificado.', 'Ruta completa')}

    <section class="card path-hero">
      <div class="ph-main">
        <span class="tc-kicker">${icon('route', 'sm')} ${current ? `Etapa ${current.n} de ${PATH_STAGES.length} · ${esc(current.cefr)}` : 'Ruta terminada'}</span>
        <h2>${current ? esc(current.name) : '¡Completaste toda la ruta!'}</h2>
        <p class="muted">${next ? `Siguiente paso: <b>${esc(next.label)}</b>` : 'Tienes los seis certificados. Sigue con Mi sesión de hoy para no perder lo aprendido.'}</p>
        <div class="ph-progress"><div class="bar"><div style="width:${pctText(total)}"></div></div><span>${pctText(total)} de toda la ruta</span></div>
      </div>
      <div class="ph-actions">
        ${next ? `<button class="btn primary lg" id="path-go" type="button">Continuar mi ruta ${icon('arrow', 'sm')}</button>` : ''}
        ${!ps.placement ? `<a class="btn secondary" href="#placement">${anyProgress ? 'Hacer la prueba de ubicación' : '¿Ya sabes algo? Prueba de ubicación'}</a>` : `<a class="btn ghost" href="#placement">Repetir la prueba de ubicación</a>`}
      </div>
    </section>

    ${certs.length ? `<div class="cert-strip">${certs.map((st) => `<a class="cert-chip" href="#certificate/${st.id}">${icon('award', 'sm')}<span>${esc(st.cefr)}</span></a>`).join('')}</div>` : ''}

    <ol class="path-list">${PATH_STAGES.map((st) => pathStageHtml(st, current)).join('')}</ol>

    <section class="card path-tip">
      ${icon('bulb')}
      <p><b>Cómo usar la ruta:</b> toca "Continuar mi ruta" cada día y la app te lleva al paso que toca, alternando gramática y práctica. Cuando termines una etapa, da el examen final. Además, usa <a href="#home">Mi sesión de hoy</a> para repasar lo aprendido y no olvidarlo.</p>
    </section>`;
  if ($('#path-go')) $('#path-go').onclick = () => next.run();
  $$('[data-go-classic]').forEach((b) => { b.onclick = () => { classicState().level = b.dataset.goClassic; Store.save(); location.hash = '#classic'; }; });
  $$('[data-exam]').forEach((b) => {
    b.onclick = () => {
      const stage = PATH_BY_ID[b.dataset.exam];
      if (stageProgress(stage).content < 0.75 && !confirm(`Todavía te falta estudiar parte de ${stage.name}. ¿Quieres dar el examen de todas formas?`)) return;
      startStageExam(stage);
    };
  });
}

/* ---------- Prueba de ubicación ---------- */
let PL = null;

function renderPlacement() {
  if (!PL) {
    $('#app').innerHTML = `
      ${pageHead('Prueba de ubicación', 'Descubre en qué etapa de la ruta te conviene empezar.', 'Mi ruta')}
      <section class="card placement-intro">
        <p>Son preguntas cortas de opción múltiple, nivel por nivel, desde cero hasta C1. Si aciertas ${PLACEMENT_OK} de ${PLACEMENT_PER}, pasas al siguiente nivel; si no, la prueba termina y te recomienda dónde empezar.</p>
        <ul class="muted"><li>Dura entre 2 y 10 minutos.</li><li>Si no sabes una respuesta, toca "No lo sé": es mejor que adivinar.</li><li>No borra nada de tu progreso.</li></ul>
        <div class="row-btns"><button class="btn primary lg" id="pl-start" type="button">Empezar la prueba</button><a class="btn ghost" href="#path">Volver a Mi ruta</a></div>
      </section>`;
    $('#pl-start').onclick = () => { PL = { si: 0, qs: placementQuestions(PATH_STAGES[0]), qi: 0, right: 0, results: [] }; drawPlacement(); };
    return;
  }
  drawPlacement();
}

function drawPlacement() {
  if (PL.finished) { drawPlacementResult(); return; }
  const stage = PATH_STAGES[PL.si];
  const ex = PL.qs[PL.qi];
  const opts = PL.opts || (PL.opts = shuffle(ex.options));
  const done = PL.results.length * PLACEMENT_PER + PL.qi;
  $('#app').innerHTML = `
    ${pageHead('Prueba de ubicación', '', 'Mi ruta')}
    <section class="card placement-q">
      <div class="pq-top"><span class="badge accent">Nivel ${esc(stage.cefr)}</span><span class="muted small">Pregunta ${PL.qi + 1} de ${PL.qs.length}</span></div>
      <div class="bar"><div style="width:${Math.round((done / (PATH_STAGES.length * PLACEMENT_PER)) * 100)}%"></div></div>
      <p class="classic-prompt">${blankHtml(ex.prompt)}</p>
      <div class="options">${opts.map((o, i) => `<button class="option" data-pl="${i}" type="button"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="row-btns"><button class="btn ghost" id="pl-skip" type="button">No lo sé</button></div>
    </section>`;
  const answer = (i) => {
    if (PL.locked) return;
    PL.locked = true;
    const ok = i !== null && opts[i] === ex.answer;
    $$('[data-pl]').forEach((b) => { b.disabled = true; if (opts[Number(b.dataset.pl)] === ex.answer) b.classList.add('right'); else if (Number(b.dataset.pl) === i) b.classList.add('wrong'); });
    if (ok) { PL.right++; Sfx.ok(); } else Sfx.bad();
    setTimeout(() => { PL.locked = false; advancePlacement(); }, ok ? 550 : 1100);
  };
  $$('[data-pl]').forEach((b) => { b.onclick = () => answer(Number(b.dataset.pl)); });
  $('#pl-skip').onclick = () => answer(null);
}

function advancePlacement() {
  PL.opts = null;
  PL.qi++;
  if (location.hash !== '#placement') return;
  if (PL.qi < PL.qs.length) { drawPlacement(); return; }
  const passed = PL.right >= Math.min(PLACEMENT_OK, PL.qs.length);
  PL.results.push({ stage: PATH_STAGES[PL.si], right: PL.right, total: PL.qs.length, passed });
  if (passed && PL.si < PATH_STAGES.length - 1) {
    PL.si++;
    PL.qs = placementQuestions(PATH_STAGES[PL.si]);
    PL.qi = 0;
    PL.right = 0;
    drawPlacement();
    return;
  }
  PL.finished = true;
  PL.recommended = passed ? PATH_STAGES[PATH_STAGES.length - 1] : PATH_STAGES[PL.si];
  PL.all = passed;
  drawPlacementResult();
}

function drawPlacementResult() {
  const rec = PL.recommended;
  $('#app').innerHTML = `
    ${pageHead('Resultado de la prueba', '', 'Mi ruta')}
    <section class="card placement-result">
      <span class="tc-kicker">${icon('target', 'sm')} Te recomendamos empezar en</span>
      <h2>Etapa ${rec.n} · ${esc(rec.cefr)}</h2>
      <p class="muted">${PL.all ? 'Respondiste bien en todos los niveles. Empieza en C1 para perfeccionarte, y da los exámenes de las etapas anteriores para obtener sus certificados.' : rec.n === 1 ? 'Lo mejor es empezar desde la base: así no te quedan huecos.' : `Ya dominas lo básico de las etapas anteriores. Siempre puedes abrirlas para repasar o dar sus exámenes.`}</p>
      <ul class="pl-results">${PL.results.map((r) => `<li class="${r.passed ? 'ok' : 'bad'}">${icon(r.passed ? 'check' : 'x', 'sm')}<span>${esc(r.stage.cefr)}</span><b>${r.right} de ${r.total}</b></li>`).join('')}</ul>
      <div class="row-btns">
        <button class="btn primary lg" id="pl-apply" type="button">Empezar en ${esc(rec.name)}</button>
        ${rec.n > 1 ? '<button class="btn ghost" id="pl-zero" type="button">Prefiero empezar desde cero</button>' : ''}
      </div>
    </section>`;
  const apply = (id) => { applyPlacement(id); PL = null; toast(`Tu ruta empieza en ${PATH_BY_ID[id].name}`); location.hash = '#path'; };
  $('#pl-apply').onclick = () => apply(rec.id);
  if ($('#pl-zero')) $('#pl-zero').onclick = () => apply('starter');
}

/* ---------- Escritura guiada ---------- */
const wordCount = (s) => (s.trim().match(/[A-Za-z0-9'’-]+/g) || []).length;
function writingChecks(task, text) {
  const t = ' ' + text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ') + ' ';
  return task.check.map(([pattern, label]) => ({ label, ok: new RegExp(pattern, 'i').test(t) }));
}

function renderWrite(sub) {
  pathState();
  const task = sub && WRITING_BY_ID[sub];
  if (!task) { renderWriteList(); return; }
  const stage = PATH_BY_ID[task.stage];
  const rec = Store.state.writing[task.id] || {};
  const list = stageWriting(stage);
  const nextTask = WRITING_TASKS[WRITING_TASKS.indexOf(task) + 1];
  $('#app').innerHTML = `
    ${pageHead(esc(task.title), esc(task.prompt), `Escritura guiada · ${esc(stage.cefr)} · ${list.indexOf(task) + 1} de ${list.length}`, `<a class="btn ghost" href="#write">${icon('arrowLeft', 'sm')} Todas las tareas</a>`)}
    <div class="write-layout">
      <section class="card write-main">
        <div class="write-top"><b>Tu texto</b><span class="muted small" id="wr-count"></span></div>
        <textarea class="input write-area" id="wr-text" rows="10" spellcheck="true" lang="en" placeholder="Escribe aquí en inglés…">${esc(rec.text || '')}</textarea>
        <div class="row-btns">
          ${Speech.canListen ? `<button class="btn secondary" id="wr-mic" type="button">${icon('mic', 'sm')} Dictar</button>` : ''}
          <button class="btn secondary" id="wr-check" type="button">${icon('check', 'sm')} Revisar mi texto</button>
          <button class="btn primary" id="wr-done" type="button">${rec.done ? 'Guardar cambios' : 'Marcar como hecha'}</button>
        </div>
        <div id="wr-review"></div>
        ${rec.done ? `<p class="write-done">${icon('check', 'sm')} Hiciste esta tarea el ${esc(rec.done)}.${nextTask ? ` <a href="#write/${nextTask.id}">Siguiente tarea: ${esc(nextTask.title)}</a>` : ''}</p>` : ''}
      </section>
      <aside class="write-side">
        <section class="card">
          <h3>Frases útiles</h3>
          <ul class="write-phrases">${task.phrases.map(([en, es]) => `<li><button class="play-btn" type="button" data-say="${esc(en)}" title="Escuchar">${icon('volume', 'sm')}</button><span><b>${esc(en)}</b><span class="muted small">${esc(es)}</span></span></li>`).join('')}</ul>
        </section>
        <section class="card">
          <h3>Tu texto debe tener</h3>
          <ul class="write-checks" id="wr-checks"></ul>
        </section>
        <section class="card">
          <details class="write-model">
            <summary>Ver el texto modelo</summary>
            <p class="model-en">${esc(task.model).replace(/\n/g, '<br>')}</p>
            <button class="btn ghost" type="button" data-say="${esc(task.model.replace(/\n/g, ' '))}">${icon('volume', 'sm')} Escuchar</button>
            <p class="muted small">${esc(task.modelEs)}</p>
          </details>
          <p class="muted small">Consejo: escribe primero tu propio texto y mira el modelo después. Copia las expresiones que te gusten.</p>
        </section>
      </aside>
    </div>`;
  const area = $('#wr-text');
  let timer = null;
  const update = () => {
    const n = wordCount(area.value);
    $('#wr-count').innerHTML = `<b class="${n >= task.words ? 'ok-text' : ''}">${n}</b> de ${task.words} palabras como mínimo`;
    $('#wr-checks').innerHTML = writingChecks(task, area.value).map((c) => `<li class="${c.ok ? 'ok' : ''}">${icon(c.ok ? 'check' : 'x', 'sm')}<span>${esc(c.label)}</span></li>`).join('');
  };
  const save = () => { Store.state.writing[task.id] = { ...(Store.state.writing[task.id] || {}), text: area.value }; Store.save(); };
  area.oninput = () => { update(); clearTimeout(timer); timer = setTimeout(save, 600); };
  update();
  $$('[data-say]').forEach((b) => { b.onclick = () => Speech.say(b.dataset.say); });
  $('#wr-check').onclick = () => {
    const n = wordCount(area.value);
    const checks = writingChecks(task, area.value);
    const ok = checks.filter((c) => c.ok).length;
    $('#wr-review').innerHTML = `<div class="callout">${icon('bulb')}<span>${n < task.words ? `Te faltan ${task.words - n} palabras. ` : 'El largo está bien. '}${ok === checks.length ? 'Usaste todo lo que pide la tarea. ¡Muy bien!' : `Cumples ${ok} de ${checks.length} puntos: revisa los que tienen una X.`} Luego compara con el texto modelo y léelo en voz alta.</span></div>`;
  };
  $('#wr-done').onclick = () => {
    save();
    const n = wordCount(area.value);
    if (n < task.words) { toast(`Escribe al menos ${task.words} palabras (llevas ${n}).`); area.focus(); return; }
    const first = !Store.state.writing[task.id].done;
    Store.state.writing[task.id].done = Store.state.writing[task.id].done || Store.today();
    if (first) Store.recordExercise({ xp: 20, sec: 0 });
    Store.save();
    toast(first ? '¡Tarea de escritura hecha! +20 XP' : 'Cambios guardados');
    location.hash = '#path';
  };
  const mic = $('#wr-mic');
  if (mic) {
    mic.onclick = async () => {
      mic.classList.add('on');
      mic.innerHTML = `${icon('mic', 'sm')} Te escucho…`;
      try {
        const alts = await Speech.listen();
        if (alts.length) {
          const t = alts[0].charAt(0).toUpperCase() + alts[0].slice(1);
          area.value = (area.value.trim() ? area.value.trim() + ' ' : '') + t + (/[.!?]$/.test(t) ? '' : '.');
          area.oninput();
        }
      } catch (err) {
        toast(MIC_ERRORS[err] || 'No se pudo usar el micrófono.', 4000);
      }
      mic.classList.remove('on');
      mic.innerHTML = `${icon('mic', 'sm')} Dictar`;
    };
  }
}

function renderWriteList() {
  $('#app').innerHTML = `
    ${pageHead('Escritura guiada', 'Escribir te obliga a construir tus propias oraciones. Cada tarea trae frases útiles, una revisión automática y un texto modelo.', 'Mi ruta')}
    ${PATH_STAGES.map((st) => `
      <div class="section-title"><h2>${esc(st.cefr)}</h2><p>${stageWriting(st).filter(writingDone).length} de ${stageWriting(st).length} hechas</p></div>
      <div class="resource-grid">${stageWriting(st).map((t) => `
        <a class="card resource-card" href="#write/${t.id}"><span class="icon-tile">${icon(writingDone(t) ? 'check' : 'pen')}</span><span><b>${esc(t.title)}</b><span class="muted small">${esc(t.prompt)}</span></span>${icon('arrow', 'sm')}</a>`).join('')}
      </div>`).join('')}`;
}

/* ---------- Certificado ---------- */
function renderCertificate(sub) {
  pathState();
  const stage = PATH_BY_ID[sub];
  if (!stage) { location.hash = '#path'; return; }
  const cert = stageCertificate(stage);
  if (!cert) {
    $('#app').innerHTML = `
      ${pageHead(`Certificado · ${esc(stage.cefr)}`, 'Todavía no tienes este certificado.', 'Mi ruta')}
      <section class="card placement-intro"><p>Aprueba el examen final de la etapa con ${Math.round(EXAM_PASS * 100)} % o más para obtenerlo.</p>
      <div class="row-btns"><button class="btn primary" id="cert-exam" type="button">Dar el examen</button><a class="btn ghost" href="#path">Volver a Mi ruta</a></div></section>`;
    $('#cert-exam').onclick = () => startStageExam(stage);
    return;
  }
  const date = new Date(cert.date + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#app').innerHTML = `
    <div class="cert-actions no-print"><a class="btn ghost" href="#path">${icon('arrowLeft', 'sm')} Mi ruta</a><button class="btn primary" id="cert-print" type="button">Imprimir o guardar en PDF</button></div>
    <article class="certificate">
      <div class="cert-inner">
        <div class="cert-brand"><span class="brand-mark">J</span><span>JMG English</span></div>
        <p class="cert-kicker">Certificado de nivel</p>
        <p class="cert-line">Se certifica que</p>
        <h1 class="cert-name">${esc(Store.state.name || 'Estudiante de JMG English')}</h1>
        <p class="cert-line">completó y aprobó la etapa</p>
        <h2 class="cert-level">${esc(stage.cefr)} · ${esc(stage.name)}</h2>
        <p class="cert-score">con una nota de <b>${Math.round(cert.score * 100)} %</b> en el examen final</p>
        <div class="cert-can"><b>Puede:</b><ul>${stage.can.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
        <div class="cert-foot"><span>${esc(date)}</span><span class="cert-seal">${icon('award')}</span><span>Etapa ${stage.n} de ${PATH_STAGES.length}</span></div>
      </div>
    </article>`;
  $('#cert-print').onclick = () => window.print();
}
