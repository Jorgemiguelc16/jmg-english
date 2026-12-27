'use strict';
/*
  MI RUTA: de cero a C1. Une los dos cursos en un solo camino, etapa por etapa.
  Cada etapa = un nivel del curso clásico + unidades del curso práctico + 3 escrituras guiadas + examen final.
  Al aprobar el examen (70 % o más) se gana el certificado de la etapa.
*/
const PATH_STAGES = [
  { id: 'starter', name: 'Desde cero', cefr: 'Inicial', classic: 'starter', units: ['base-1', 'base-2'],
    goal: 'Saludar, presentarte, deletrear, contar y sobrevivir con frases básicas.',
    can: ['Saludar, presentarte y despedirte', 'Deletrear tu nombre y dar tu teléfono', 'Decir números, colores y objetos', 'Pedir que te repitan o hablen más despacio'] },
  { id: 'a1', name: 'A1', cefr: 'A1 · Principiante', classic: 'a1', units: ['base-3', 'base-5'],
    goal: 'Hablar de ti, tu familia, tu casa y tu rutina, y moverte en situaciones simples.',
    can: ['Describir a tu familia y tu casa', 'Contar tu rutina diaria', 'Pedir comida, comprar y preguntar direcciones', 'Hablar de lo que te gusta'] },
  { id: 'a2', name: 'A2', cefr: 'A2 · Elemental', classic: 'a2', units: ['base-4', 'int-1', 'int-2', 'int-3', 'int-4', 'int-5'],
    goal: 'Contar lo que pasó, hacer planes, comparar y expresar cómo te sientes.',
    can: ['Contar lo que hiciste en pasado', 'Hacer planes e invitar', 'Comparar cosas y personas', 'Expresar emociones y dar ánimo'] },
  { id: 'b1', name: 'B1', cefr: 'B1 · Intermedio', classic: 'b1', units: ['int-6', 'int-7', 'int-8', 'int-9', 'int-10', 'int-11', 'int-12', 'int-13'],
    goal: 'Desenvolverte en el trabajo, viajes y emergencias, y dar tu opinión con razones.',
    can: ['Contar experiencias con el presente perfecto', 'Resolver problemas en viajes, tiendas y con el médico', 'Escribir correos y reclamos', 'Dar tu opinión y discutir con respeto'] },
  { id: 'b2', name: 'B2', cefr: 'B2 · Intermedio alto', classic: 'b2', units: ['adv-1', 'adv-2', 'adv-3', 'adv-4', 'adv-5', 'adv-6'],
    goal: 'Hablar con naturalidad y matices: hipótesis, arrepentimientos, debates y expresiones nativas.',
    can: ['Hablar de lo que habría pasado', 'Usar expresiones y phrasal verbs nativos', 'Debatir y defender tu punto de vista', 'Escribir textos con conectores variados'] },
  { id: 'c1', name: 'C1', cefr: 'C1 · Avanzado', classic: 'c1', units: ['adv-7', 'adv-8', 'adv-9', 'adv-10', 'adv-11'],
    goal: 'Expresarte con precisión y estilo, en registro formal e informal, como un usuario avanzado.',
    can: ['Usar inversión, cleft sentences y condicionales mixtos', 'Escribir ensayos e informes formales', 'Entender inglés británico y americano real', 'Manejar el trabajo, los reclamos y las negociaciones'] },
];
const PATH_BY_ID = {};
PATH_STAGES.forEach((st, i) => { st.n = i + 1; PATH_BY_ID[st.id] = st; });

const EXAM_PASS = 0.7;
const EXAM_GRAMMAR = 20;   // preguntas de gramática en el examen final
const EXAM_LISTEN = 4;     // preguntas de oído

function pathState() {
  const st = Store.state;
  if (!st.path || typeof st.path !== 'object') st.path = { start: 'starter' };
  if (!PATH_BY_ID[st.path.start]) st.path.start = 'starter';
  if (!st.path.exams) st.path.exams = {};          // { stageId: { best, last, tries } }
  if (!st.certificates) st.certificates = {};      // { stageId: { date, score } }
  if (!st.writing) st.writing = {};                // { taskId: { text, done } }
  return st.path;
}

const stageUnits = (stage) => stage.units.map((id) => UNIT_BY_ID[id]).filter(Boolean);
const stageWriting = (stage) => WRITING_TASKS.filter((t) => t.stage === stage.id);
const writingDone = (task) => !!(Store.state.writing && Store.state.writing[task.id] && Store.state.writing[task.id].done);
const stageCertificate = (stage) => (Store.state.certificates || {})[stage.id] || null;

function stageProgress(stage) {
  pathState();
  const classic = classicLevelProgress(CLASSIC_LEVEL_BY_ID[stage.classic]);
  const units = stageUnits(stage).map(unitProgress);
  const practical = units.length ? units.reduce((s, u) => s + u.pct, 0) / units.length : 1;
  const tasks = stageWriting(stage);
  const writing = tasks.length ? tasks.filter(writingDone).length / tasks.length : 1;
  const passed = !!stageCertificate(stage);
  const pct = passed ? 1 : classic.pct * 0.4 + practical * 0.35 + writing * 0.1;
  return {
    pct, classic, practical, writing, passed,
    unitsDone: units.filter((u) => u.done).length, unitsTotal: units.length,
    tasksDone: tasks.filter(writingDone).length, tasksTotal: tasks.length,
    content: (classic.pct + practical) / 2,
  };
}

/* Etapa actual: la primera sin certificado desde donde empezaste */
function currentStage() {
  const start = PATH_BY_ID[pathState().start].n - 1;
  return PATH_STAGES.slice(start).find((st) => !stageCertificate(st)) || null;
}

/* Siguiente práctica pendiente de las unidades del curso práctico de una etapa */
function stagePracticalNext(stage) {
  for (const unit of stageUnits(stage)) {
    const lesson = nextLessonIn(unit);
    if (lesson) return { unit, lesson };
  }
  return null;
}

/*
  El siguiente paso de una etapa, alternando gramática y práctica:
  - Las escrituras se desbloquean al 25 %, 50 % y 75 % del contenido.
  - El examen, cuando ya no queda nada (también se puede dar antes, desde la ruta).
*/
function pathNext(stage = currentStage()) {
  if (!stage) return null;
  const p = stageProgress(stage);
  const tasks = stageWriting(stage);
  const pendingTask = tasks.find((t, k) => !writingDone(t) && p.content >= (k + 1) / (tasks.length + 1));
  if (pendingTask) return { kind: 'writing', stage, task: pendingTask, label: `Escritura guiada: ${pendingTask.title}`, run: () => { location.hash = `#write/${pendingTask.id}`; } };
  const cn = classicNext(stage.classic);
  const pn = stagePracticalNext(stage);
  const classicStep = cn && { kind: 'classic', stage, label: `Gramática · Unidad ${cn.unit.n}: ${cn.unit.title} (${cn.step === 'theory' ? 'teoría' : 'práctica'})`,
    run: () => { classicState().level = stage.classic; Store.save(); if (cn.step === 'theory') location.hash = `#classic/${cn.unit.id}/teoria`; else startClassicPractice(cn.unit); } };
  const practicalStep = pn && { kind: 'practical', stage, label: `Práctica · ${lessonKind(pn.lesson)}: ${lessonTitle(pn.lesson)}`,
    run: () => { courseState().level = pn.unit.level.id; Store.save(); startLesson(pn.lesson); } };
  if (classicStep && practicalStep) return p.classic.pct <= p.practical ? classicStep : practicalStep;
  if (classicStep || practicalStep) return classicStep || practicalStep;
  const left = tasks.find((t) => !writingDone(t));
  if (left) return { kind: 'writing', stage, task: left, label: `Escritura guiada: ${left.title}`, run: () => { location.hash = `#write/${left.id}`; } };
  return { kind: 'exam', stage, label: `Examen final de ${stage.name}`, run: () => startStageExam(stage) };
}

/* ---------- Examen final de etapa ---------- */
function buildStageExam(stage) {
  const units = CLASSIC_LEVEL_BY_ID[stage.classic].units;
  const per = Math.ceil(EXAM_GRAMMAR / units.length);
  const picked = units.flatMap((unit) => shuffle(unit.practice.map((raw, i) => classicExercise(raw, unit, i))).slice(0, per).map((ex) => ({ type: 'classic', ex, unit, key: 'exam:' + ex.id })));
  return shuffle(shuffle(picked).slice(0, EXAM_GRAMMAR).concat(listeningItems(EXAM_LISTEN)));
}

function startStageExam(stage) {
  const ps = pathState();
  Session.start(buildStageExam(stage), `Examen final · ${stage.name}`, {
    onFinish: (s) => {
      const score = s.graded ? s.correct / s.graded : 0;
      const rec = ps.exams[stage.id] || (ps.exams[stage.id] = { best: 0, tries: 0 });
      rec.tries++;
      rec.last = score;
      rec.best = Math.max(rec.best, score);
      rec.date = Store.today();
      if (score >= EXAM_PASS && !stageCertificate(stage)) Store.state.certificates[stage.id] = { date: Store.today(), score };
      else if (score >= EXAM_PASS && score > Store.state.certificates[stage.id].score) Store.state.certificates[stage.id] = { date: Store.today(), score };
      Store.save();
    },
    summaryHtml: (s) => {
      const score = s.graded ? s.correct / s.graded : 0;
      const ok = score >= EXAM_PASS;
      return `<div class="exam-result ${ok ? 'pass' : 'fail'}">
        <b>${ok ? `¡Aprobaste ${esc(stage.cefr)}!` : 'Todavía no aprobaste'}</b>
        <span>${Math.round(score * 100)} % de respuestas correctas · se necesita ${Math.round(EXAM_PASS * 100)} %</span>
        ${ok ? `<a class="btn primary" href="#certificate/${stage.id}" data-close-session>Ver mi certificado</a>` : '<span class="muted small">Repasa las unidades donde fallaste (están en Mis errores) y vuelve a intentarlo.</span>'}
      </div>`;
    },
    again: { label: 'Repetir el examen', run: () => startStageExam(stage) },
  });
}

/* ---------- Prueba de ubicación ---------- */
const PLACEMENT_PER = 5;    // preguntas por nivel
const PLACEMENT_OK = 4;     // aciertos para pasar al siguiente nivel

function placementQuestions(stage) {
  const units = CLASSIC_LEVEL_BY_ID[stage.classic].units;
  const pool = units.flatMap((unit) => unit.practice.map((raw, i) => ({ raw, unit, i })).filter((x) => x.raw[0] === 'choice'));
  // de unidades distintas, para cubrir todo el nivel
  const byUnit = shuffle(units).map((u) => shuffle(pool.filter((x) => x.unit === u))[0]).filter(Boolean);
  return byUnit.slice(0, PLACEMENT_PER).map(({ raw, unit, i }) => classicExercise(raw, unit, i));
}

function applyPlacement(stageId) {
  const ps = pathState();
  ps.start = stageId;
  ps.placement = { level: stageId, date: Store.today() };
  classicState().level = PATH_BY_ID[stageId].classic;
  const firstUnit = stageUnits(PATH_BY_ID[stageId])[0];
  if (firstUnit) courseState().level = firstUnit.level.id;
  Store.save();
}
