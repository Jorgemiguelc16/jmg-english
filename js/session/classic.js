'use strict';
/* Curso clásico: índices, progreso (teoría leída, práctica aprobada) y sesiones de ejercicios. */

const CLASSIC_PASS = 0.7;   // 70 % en la práctica para aprobar la unidad
const CLASSIC_UNIT_BY_ID = {};
const CLASSIC_LEVEL_BY_ID = {};
CLASSIC.forEach((level) => {
  CLASSIC_LEVEL_BY_ID[level.id] = level;
  level.units.forEach((unit, i) => {
    unit.id = `${level.id}-${i + 1}`;
    unit.n = i + 1;
    unit.level = level;
    CLASSIC_UNIT_BY_ID[unit.id] = unit;
    // Ejemplos extra (js/data/classic/examples.js), sección por sección
    const extra = CLASSIC_EXTRA_EXAMPLES[unit.id] || [];
    unit.theory.forEach((sec, k) => { if (extra[k] && extra[k].length) sec.ex = (sec.ex || []).concat(extra[k]); });
  });
});

function classicState() {
  const st = Store.state;
  if (!st.classic || typeof st.classic !== 'object') st.classic = { level: CLASSIC[0].id, units: {} };
  if (!st.classic.units) st.classic.units = {};
  if (!CLASSIC_LEVEL_BY_ID[st.classic.level]) st.classic.level = CLASSIC[0].id;
  return st.classic;
}
function classicRecord(unit) {
  const units = classicState().units;
  if (!units[unit.id]) units[unit.id] = { theory: null, best: 0, passed: false };
  return units[unit.id];
}
const classicVocab = (unit) => WORDS.filter((w) => w.cat === unit.vocab);

/* Convierte la forma compacta de los datos en un ejercicio con nombre */
function classicExercise(raw, unit, index) {
  const [kind, prompt, a, b] = raw;
  const ex = { kind, prompt, id: `${unit.id}:${index}` };
  if (kind === 'choice') { ex.options = a; ex.answer = a[0]; ex.explain = b || ''; }
  else if (kind === 'order') { ex.words = prompt.split('/').map((w) => w.trim()).filter(Boolean); ex.answers = [a]; }
  else { ex.answers = a; ex.explain = b || ''; }
  return ex;
}
const classicItems = (unit, list) => list.map((ex) => ({ type: 'classic', ex, unit, key: 'classic:' + ex.id }));

function classicProgress(unit) {
  const rec = classicRecord(unit);
  const vocab = classicVocab(unit);
  const vocabDone = vocab.filter((w) => Store.state.cards[w.id]).length;
  const steps = [!!rec.theory, rec.passed, vocab.length ? vocabDone / vocab.length : 1];
  const pct = (Number(steps[0]) + Number(steps[1]) + steps[2]) / 3;
  return { theory: !!rec.theory, passed: rec.passed, best: rec.best, vocabDone, vocabTotal: vocab.length, pct, done: !!rec.theory && rec.passed, started: !!rec.theory || rec.best > 0 || vocabDone > 0 };
}
function classicLevelProgress(level) {
  const units = level.units.map(classicProgress);
  return { pct: units.reduce((s, u) => s + u.pct, 0) / units.length, unitsDone: units.filter((u) => u.done).length, total: units.length };
}

/* Siguiente paso: la primera unidad sin aprobar del nivel (teoría, luego práctica) */
function classicNext(levelId = classicState().level) {
  for (const unit of CLASSIC_LEVEL_BY_ID[levelId].units) {
    const p = classicProgress(unit);
    if (!p.theory) return { unit, step: 'theory' };
    if (!p.passed) return { unit, step: 'practice' };
  }
  return null;
}

function markTheoryRead(unit) {
  const rec = classicRecord(unit);
  if (!rec.theory) { rec.theory = Store.today(); Store.save(); }
}

function startClassicPractice(unit) {
  const exercises = unit.practice.map((raw, i) => classicExercise(raw, unit, i));
  const vocabPairs = matchPairs(classicVocab(unit));
  const queue = classicItems(unit, exercises).concat(vocabPairs.length >= 4 ? [matchItem(vocabPairs, { label: `Vocabulario · ${unit.vocab}` })] : []);
  Session.start(queue, `Práctica · ${unit.title}`, {
    onFinish: (s) => {
      const score = s.graded ? s.correct / s.graded : 0;
      const rec = classicRecord(unit);
      rec.best = Math.max(rec.best || 0, score);
      if (score >= CLASSIC_PASS) rec.passed = true;
      Store.save();
      setTimeout(() => toast(score >= CLASSIC_PASS ? `Unidad aprobada con ${Math.round(score * 100)}%` : `${Math.round(score * 100)}%: necesitas ${Math.round(CLASSIC_PASS * 100)}% para aprobar. Repasa la teoría e inténtalo otra vez.`, 4500), 400);
    },
  });
}

/* Prueba rápida: 5 ejercicios al azar. Con 4 o más correctos, la unidad queda aprobada. */
function startClassicTest(unit) {
  const exercises = shuffle(unit.practice.map((raw, i) => classicExercise(raw, unit, i))).slice(0, 5);
  Session.start(classicItems(unit, exercises), `Prueba rápida · ${unit.title}`, {
    onFinish: (s) => {
      const ok = s.correct >= 4;
      if (ok) {
        const rec = classicRecord(unit);
        rec.theory = rec.theory || Store.today();
        rec.passed = true;
        rec.best = Math.max(rec.best || 0, s.correct / s.graded);
        Store.save();
      }
      setTimeout(() => toast(ok ? '¡Ya dominas esta unidad! Quedó aprobada.' : `${s.correct} de 5. Mejor estudia la teoría y haz la práctica completa.`, 4500), 400);
    },
  });
}

function startClassicVocab(unit) {
  const words = classicVocab(unit);
  const pick = (skip = []) => words.find((w) => !Store.state.cards[w.id] && !skip.includes(w.id)) || null;
  const first = pick();
  if (first) startMemorize(first, pick);
  else Session.start(recallItems(shuffle(words.map((w) => w.id)).slice(0, 12), { free: true }), `Vocabulario · ${unit.vocab}`);
}
