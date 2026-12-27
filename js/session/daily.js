'use strict';
/*
  CUADERNO DE ERRORES Y MI SESIÓN DE HOY
  - Cada ejercicio que fallas se guarda en state.mistakes. Vuelve en tus sesiones hasta que
    lo respondas bien MISTAKE_FIX veces seguidas.
  - "Mi sesión de hoy" arma una práctica completa según los minutos que tengas.
*/
const MISTAKE_FIX = 2;

function mistakesState() {
  if (!Store.state.mistakes || typeof Store.state.mistakes !== 'object') Store.state.mistakes = {};
  return Store.state.mistakes;
}

/* Referencia guardable de un ejercicio (null si no se puede volver a armar) */
function mistakeRef(item) {
  if (item.type === 'classic') return { key: 'classic:' + item.ex.id, t: 'classic', id: item.ex.id };
  if (item.type === 'minimal') return { key: `minimal:${item.pi}:${item.k}`, t: 'minimal', pi: item.pi, k: item.k };
  if (item.type === 'reduce') return { key: 'reduce:' + item.r, t: 'reduce', r: item.r };
  if (item.phrase && PHRASE_BY_ID[item.phrase.id]) return { key: 'phrase:' + item.phrase.id, t: 'phrase', id: item.phrase.id };
  return null;
}

function trackMistake(item, correct) {
  const ref = mistakeRef(item);
  if (!ref) return;
  const all = mistakesState();
  const prev = all[ref.key];
  if (!correct) all[ref.key] = { ...ref, n: (prev ? prev.n : 0) + 1, ok: 0, last: Store.today() };
  else if (prev) { prev.ok += 1; if (prev.ok >= MISTAKE_FIX) delete all[ref.key]; }
  else return;
  Store.save();
}

/* Vuelve a armar el ejercicio guardado */
function mistakeItem(e) {
  if (e.t === 'classic') {
    const [uid, idx] = e.id.split(':');
    const unit = CLASSIC_UNIT_BY_ID[uid];
    const raw = unit && unit.practice[Number(idx)];
    return raw ? classicItems(unit, [classicExercise(raw, unit, Number(idx))])[0] : null;
  }
  if (e.t === 'minimal') return MINIMAL_PAIRS[e.pi] ? minimalItem(e.pi, e.k) : null;
  if (e.t === 'reduce') return REDUCTIONS[e.r] ? reduceItem(e.r) : null;
  if (e.t === 'phrase') return PHRASE_BY_ID[e.id] ? recallItems([e.id], { free: true })[0] : null;
  return null;
}

const mistakeList = () => Object.values(mistakesState()).sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : -1));

function mistakeText(e) {
  if (e.t === 'classic') {
    const [uid, idx] = e.id.split(':');
    const unit = CLASSIC_UNIT_BY_ID[uid];
    const raw = unit && unit.practice[Number(idx)];
    return raw ? { title: raw[1], sub: `Curso clásico · ${unit.level.name} · ${unit.title}` } : null;
  }
  if (e.t === 'minimal') { const p = MINIMAL_PAIRS[e.pi]; return p ? { title: `${p[0]} / ${p[2]}`, sub: `Oído · ${p[4]}` } : null; }
  if (e.t === 'reduce') { const r = REDUCTIONS[e.r]; return r ? { title: `${r.reduced} = ${r.full}`, sub: `Oído · ${r.ex}` } : null; }
  const p = PHRASE_BY_ID[e.id];
  return p ? { title: p.word || p.en, sub: p.word ? p.wordEs : p.es } : null;
}

function startMistakes(limit = 15) {
  const items = mistakeList().map(mistakeItem).filter(Boolean).slice(0, limit);
  if (!items.length) { toast('No tienes errores pendientes. ¡Muy bien!'); return; }
  Session.start(shuffle(items), 'Mis errores', { again: { label: 'Seguir con mis errores', available: () => mistakeList().length > 0, run: () => startMistakes(limit) } });
}

/* ---------- Mi sesión de hoy ---------- */
function buildDailySession(minutes) {
  const k = minutes >= 30 ? 3 : minutes >= 20 ? 2 : 1;
  const mode = studyMode();
  const warmup = listeningItems(2 * k);
  const reviews = recallItems(Store.dueIds().slice(0, 4 * k));
  const scenes = k >= 2 ? Store.dueSceneIds().slice(0, k - 1).map((id) => sceneItem(SCENE_BY_ID[id], true, mode)) : [];
  const errors = mistakeList().map(mistakeItem).filter(Boolean).slice(0, 3 * k);
  const fresh = [];
  const next = continuePoint();
  if (next && (next.lesson.type === 'vocab' || next.lesson.type === 'phrases')) {
    lessonItems(next.lesson).filter((x) => !isLearnedItem(x)).slice(0, k).forEach((p) => fresh.push(memoItem(p, mode)));
  } else if (next && next.lesson.type === 'scenes') {
    const d = lessonItems(next.lesson).find((x) => !isLearnedItem(x));
    if (d) fresh.push(sceneItem(d, false, mode));
  }
  // Curso clásico: la primera unidad (en cualquier nivel) cuya teoría ya leíste pero aún no apruebas
  const cunit = CLASSIC.flatMap((l) => l.units).find((u) => { const p = classicProgress(u); return p.theory && !p.passed; });
  const classic = cunit ? classicItems(cunit, shuffle(cunit.practice.map((raw, i) => classicExercise(raw, cunit, i))).slice(0, 3 * k)) : [];
  const learned = Store.learnedIds().map((id) => PHRASE_BY_ID[id]).filter(Boolean);
  const pairs = matchPairs(learned.length >= 6 ? learned : WORDS);
  return warmup.concat(reviews, scenes, errors, fresh, classic, pairs.length >= 4 ? [matchItem(pairs, { label: 'Relacionar lo que sabes' })] : []);
}

function startDaily(minutes) {
  const queue = buildDailySession(minutes);
  Session.start(queue, `Mi sesión de hoy · ${minutes} min`, {
    again: { label: 'Otra sesión de 10 min', run: () => startDaily(10) },
  });
}
