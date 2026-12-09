'use strict';
/* Prepara las sesiones: qué se memoriza, qué se repasa y qué sigue. */

function registerCustom() {
  COLLECTION_BY_ID.mine.items = Store.state.custom.map((c) => {
    const p = { ...c, col: 'mine' };
    PHRASE_BY_ID[p.id] = p;
    return p;
  });
}

/* Siguiente frase de una colección, opcionalmente solo de una situación (Intermedio / Avanzado) */
function nextInSituation(colId, situation, skip = []) {
  const col = COLLECTION_BY_ID[colId];
  return (col && col.items.find((p) => (!situation || p.cat === situation) && !Store.state.cards[p.id] && !skip.includes(p.id))) || null;
}

function nextToMemorize(colId, skip = []) {
  const col = COLLECTION_BY_ID[colId];
  return (col && col.items.find((p) => !Store.state.cards[p.id] && !skip.includes(p.id))) || null;
}

function memoItem(p, mode = studyMode()) { return { type: 'memorize', phrase: p, mode, key: 'memorize:' + p.id }; }

/* pickNext elige la siguiente (por ejemplo, la siguiente de la misma lección). Por defecto, de la misma colección. */
function startMemorize(p, pickNext = (skip) => nextToMemorize(p.col, skip), mode = studyMode()) {
  Session.start([memoItem(p, mode)], { write: 'Aprender escribiendo', choose: 'Aprender eligiendo', speak: 'Aprender hablando' }[mode], {
    onKnown: () => { const n = pickNext([p.id]); return n ? memoItem(n, mode) : null; },
    again: {
      label: p.word ? 'Siguiente palabra' : 'Siguiente frase',
      available: () => !!pickNext([p.id]),
      run: () => { const n = pickNext([p.id]); if (n) startMemorize(n, pickNext, mode); },
    },
  });
}

/* Conversaciones */
const nextScene = (group, skip = []) => SCENES.find((d) => (!group || d.group === group) && !Store.state.cards[d.id] && !skip.includes(d.id)) || null;
function sceneItem(d, review = false, mode = studyMode()) { return { type: 'scene', scene: d, review, mode, key: (review ? 'scene-review:' : 'scene:') + d.id }; }
function startScene(d, mode = studyMode(), pickNext = (skip) => nextScene(d.group, skip)) {
  Session.start([sceneItem(d, false, mode)], { write: 'Conversación · escritura', choose: 'Conversación · elegir', speak: 'Conversación · oral' }[mode], {
    onKnown: () => { const n = pickNext([d.id]); return n ? sceneItem(n, false, mode) : null; },
    again: {
      label: 'Siguiente conversación',
      available: () => !!pickNext([d.id]),
      run: () => { const n = pickNext([d.id]); if (n) startScene(n, mode, pickNext); },
    },
  });
}
const totalDue = () => Store.dueIds().length + Store.dueSceneIds().length;

function recallItems(ids, { free = false, mode = null } = {}) {
  const m = mode || studyMode();
  return ids.map((id) => ({ type: 'recall', phrase: PHRASE_BY_ID[id], key: 'recall:' + id, free, mode: m }));
}
function startRecallDue() {
  const scenes = Store.dueSceneIds().slice(0, 3).map((id) => sceneItem(SCENE_BY_ID[id], true));
  Session.start(scenes.concat(recallItems(Store.dueIds().slice(0, 20))), 'Repaso de memoria');
}
function startRecallFree(mode) {
  const ids = shuffle(Store.learnedIds()).slice(0, 10);
  Session.start(recallItems(ids, { free: true, mode }), mode === 'write' ? 'Escritura de memoria' : 'Repetir de memoria');
}
