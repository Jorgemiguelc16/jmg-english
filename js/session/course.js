'use strict';
/* Lógica del curso: qué contiene cada lección, cuánto llevas y por dónde seguir. */

const LESSON_TYPES = {
  vocab: { label: 'Vocabulario', icon: 'layers' },
  phrases: { label: 'Frases', icon: 'messages' },
  reading: { label: 'Lectura', icon: 'bookOpen' },
  scenes: { label: 'Conversación', icon: 'chat' },
  match: { label: 'Relacionar', icon: 'grid' },
  review: { label: 'Repaso', icon: 'repeat' },
};

/* Hablar o Escribir (interruptor general) */
const STUDY_MODES = ['speak', 'write', 'choose'];
const studyMode = () => (STUDY_MODES.includes(Store.state.settings.studyMode) ? Store.state.settings.studyMode : 'speak');

function courseState() {
  const st = Store.state;
  if (!st.course || typeof st.course !== 'object') st.course = { level: 'int', reviews: {} };
  if (!st.course.reviews) st.course.reviews = {};
  if (!st.course.matches) st.course.matches = {};
  if (!LEVEL_BY_ID[st.course.level]) st.course.level = 'int';
  return st.course;
}

const isLearnedItem = (x) => !!Store.state.cards[x.id];

function lessonItems(lesson) {
  if (lesson.type === 'vocab') return WORDS.filter((w) => lesson.cats.includes(w.cat));
  if (lesson.type === 'scenes') return lesson.ids.map((id) => SCENE_BY_ID[id]).filter(Boolean);
  if (lesson.type === 'match') return lesson.unit.lessons.filter((l) => l.type === 'vocab' || l.type === 'phrases').flatMap(lessonItems);
  if (lesson.type !== 'phrases') return [];
  let items = COLLECTION_BY_ID[lesson.col].items;
  if (lesson.cats) items = items.filter((p) => lesson.cats.includes(p.cat));
  if (lesson.topic) items = items.filter((p) => p.topic === lesson.topic);
  if (lesson.range) items = items.slice(lesson.range[0], lesson.range[1]);
  return items;
}

function lessonKind(lesson) {
  if (lesson.type === 'phrases' && lesson.col === 'advanced') return 'Expresiones';
  return LESSON_TYPES[lesson.type].label;
}

function lessonTitle(lesson) {
  if (lesson.title) return lesson.title;
  if (lesson.type === 'vocab') return lesson.cats.join(' y ');
  if (lesson.type === 'phrases') {
    if (lesson.cats) return lesson.cats.join(' · ');
    if (lesson.topic) return TOPIC_BY_ID[lesson.topic].name;
    return COLLECTION_BY_ID[lesson.col].name;
  }
  if (lesson.type === 'reading') return READING_BY_ID[lesson.id].title;
  if (lesson.type === 'scenes') return lessonItems(lesson).map((d) => d.title).join(' · ');
  if (lesson.type === 'match') return 'Relacionar lo aprendido';
  return 'Repaso de la unidad';
}

/* Frases, palabras y conversaciones ya aprendidas de una unidad (para el repaso final) */
function unitLearned(unit) {
  const phrases = [];
  const scenes = [];
  unit.lessons.forEach((lesson) => {
    if (lesson.type === 'scenes') scenes.push(...lessonItems(lesson).filter(isLearnedItem));
    else if (lesson.type === 'vocab' || lesson.type === 'phrases') phrases.push(...lessonItems(lesson).filter(isLearnedItem));
  });
  return { phrases, scenes };
}

function lessonProgress(lesson) {
  if (lesson.type === 'reading') {
    const reads = timesRead(READING_BY_ID[lesson.id]);
    return { done: reads ? 1 : 0, total: 1, complete: reads > 0, reads };
  }
  if (lesson.type === 'match') {
    const done = !!courseState().matches[lesson.unit.id];
    return { done: done ? 1 : 0, total: 1, complete: done };
  }
  if (lesson.type === 'review') {
    const done = !!courseState().reviews[lesson.unit.id];
    const learned = unitLearned(lesson.unit);
    return { done: done ? 1 : 0, total: 1, complete: done, available: learned.phrases.length + learned.scenes.length > 0 };
  }
  const items = lessonItems(lesson);
  const done = items.filter(isLearnedItem).length;
  return { done, total: items.length, complete: items.length > 0 && done === items.length };
}

function unitProgress(unit) {
  const parts = unit.lessons.map(lessonProgress);
  const complete = parts.filter((p) => p.complete).length;
  const pct = parts.reduce((sum, p) => sum + (p.total ? p.done / p.total : 0), 0) / parts.length;
  return { complete, total: parts.length, pct, started: parts.some((p) => p.done > 0), done: complete === parts.length };
}

function levelProgress(level) {
  const units = level.units.map(unitProgress);
  return {
    pct: units.reduce((sum, u) => sum + u.pct, 0) / units.length,
    unitsDone: units.filter((u) => u.done).length,
    total: units.length,
  };
}

/* La primera lección sin terminar de una unidad (el repaso solo cuando ya hay algo aprendido) */
function nextLessonIn(unit) {
  return unit.lessons.find((lesson) => {
    const p = lessonProgress(lesson);
    return !p.complete && (lesson.type !== 'review' || p.available);
  }) || null;
}

/* Dónde continuar: primera unidad sin terminar del nivel elegido */
function continuePoint(levelId = courseState().level) {
  const level = LEVEL_BY_ID[levelId];
  for (const unit of level.units) {
    const lesson = nextLessonIn(unit);
    if (lesson) return { unit, lesson };
  }
  return null;
}

/* ---------- Empezar una lección ---------- */
function startLesson(lesson) {
  const mode = studyMode();
  if (lesson.type === 'reading') { location.hash = `#course/${lesson.unit.id}/${lesson.n}`; return; }
  if (lesson.type === 'review') { startUnitReview(lesson.unit); return; }
  if (lesson.type === 'match') {
    startMatch(lessonItems(lesson), `Relacionar · Unidad ${lesson.unit.n}`, {
      onFinish: (s) => { if (s.correct) { courseState().matches[lesson.unit.id] = Store.today(); Store.save(); } },
    });
    return;
  }
  const items = lessonItems(lesson);
  const pick = (skip = []) => items.find((x) => !isLearnedItem(x) && !skip.includes(x.id)) || null;
  const first = pick();
  if (lesson.type === 'scenes') {
    if (first) startScene(first, mode, pick);
    else Session.start(items.map((d) => sceneItem(d, true, mode)), 'Repaso de conversación');
    return;
  }
  if (first) startMemorize(first, pick, mode);
  else Session.start(recallItems(shuffle(items.map((p) => p.id)).slice(0, 12), { free: true, mode }), `Práctica · ${lessonTitle(lesson)}`);
}

function startUnitReview(unit) {
  const mode = studyMode();
  const { phrases, scenes } = unitLearned(unit);
  const queue = shuffle(scenes).slice(0, 2).map((d) => sceneItem(d, true, mode))
    .concat(recallItems(shuffle(phrases.map((p) => p.id)).slice(0, 15), { mode }));
  Session.start(queue, `Repaso · Unidad ${unit.n}`, {
    onFinish: () => { courseState().reviews[unit.id] = Store.today(); Store.save(); },
  });
}
