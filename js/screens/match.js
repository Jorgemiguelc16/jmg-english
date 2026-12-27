'use strict';
/* Relacionar: muchas rondas de unir columnas, por tipo de pares y por tema. */

function matchTile({ attr, icon: ic, title, desc, meta }) {
  return `<button type="button" class="card match-tile" ${attr}>
    <span class="icon-tile">${icon(ic)}</span>
    <span class="grow"><b>${esc(title)}</b><span class="muted small">${esc(desc)}</span>${meta ? `<span class="mt-meta">${esc(meta)}</span>` : ''}</span>
    ${icon('arrow', 'sm')}
  </button>`;
}

function renderMatch() {
  const saved = savedWords();
  const phraseCols = COLLECTIONS.filter((c) => c.items.length >= 4 && c.id !== 'mine');
  $('#app').innerHTML = `
    ${pageHead('Relacionar', 'Une cada elemento con su pareja tocando una columna y luego la otra. Cada ronda tiene 10 pares al azar: puedes repetirla las veces que quieras.', 'Recursos')}

    <div class="section-title"><h2>Tipos de relacionar</h2><p>Practica de formas distintas: preguntas, verbos, contrarios y más.</p></div>
    <div class="match-grid">
      ${MATCH_SETS.map((s) => matchTile({ attr: `data-set="${s.id}"`, icon: s.icon, title: s.title, desc: s.desc, meta: `${s.pairs.length} pares · ${s.heads.join(' ↔ ')}` })).join('')}
      ${matchTile({ attr: 'data-phrasal="1"', icon: 'zap', title: 'Phrasal verb y significado', desc: 'Los verbos con partícula más usados.', meta: `${WORDS.filter((w) => w.cat === 'Phrasal verbs').length} pares · Inglés ↔ Español` })}
    </div>

    <div class="section-title"><h2>Palabra y significado, por tema</h2><p>Une cada palabra en inglés con lo que significa.</p></div>
    <div class="chip-grid">${VOCAB_TOPICS.map((t, i) => `<button type="button" class="chip-btn" data-topic="${i}">${icon(t.icon, 'sm')}<span>${esc(t.cat)}</span><span class="count">${WORDS.filter((w) => w.cat === t.cat).length}</span></button>`).join('')}
      ${saved.length >= 4 ? `<button type="button" class="chip-btn" data-saved="1">${icon('bookmark', 'sm')}<span>Mis palabras</span><span class="count">${saved.length}</span></button>` : ''}
    </div>

    <div class="section-title"><h2>Frase y traducción</h2><p>Une frases completas con su traducción.</p></div>
    <div class="chip-grid">${phraseCols.map((c) => `<button type="button" class="chip-btn" data-col="${c.id}">${icon(c.icon, 'sm')}<span>${esc(c.short)}</span><span class="count">${c.items.length}</span></button>`).join('')}</div>
    ${SITUATIONS.length ? `<div class="chip-grid sit-grid">${SITUATIONS.map((s, i) => `<button type="button" class="chip-btn" data-sit="${i}">${icon(s.icon, 'sm')}<span>${esc(s.cat)}</span></button>`).join('')}</div>` : ''}`;

  $$('[data-set]').forEach((b) => { b.onclick = () => startMatchSet(MATCH_SET_BY_ID[b.dataset.set]); });
  $$('[data-phrasal]').forEach((b) => { b.onclick = () => startMatch(WORDS.filter((w) => w.cat === 'Phrasal verbs'), 'Relacionar · Phrasal verbs'); });
  $$('[data-topic]').forEach((b) => { const t = VOCAB_TOPICS[Number(b.dataset.topic)]; b.onclick = () => startMatch(WORDS.filter((w) => w.cat === t.cat), `Relacionar · ${t.cat}`); });
  $$('[data-saved]').forEach((b) => { b.onclick = () => startMatch(savedWords().map((w, i) => ({ id: 'saved-' + i, word: w.word, wordEs: w.es || '' })), 'Relacionar · Mis palabras'); });
  $$('[data-col]').forEach((b) => { const c = COLLECTION_BY_ID[b.dataset.col]; b.onclick = () => startMatch(c.items, `Relacionar · ${c.name}`); });
  $$('[data-sit]').forEach((b) => { const s = SITUATIONS[Number(b.dataset.sit)]; b.onclick = () => startMatch(INTERMEDIATE.concat(ADVANCED).filter((p) => p.cat === s.cat), `Relacionar · ${s.cat}`); });
}
