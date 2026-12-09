'use strict';
/*
  TOCAR UNA PALABRA: en cualquier texto en inglés de la app, tocas una palabra y aparece
  su significado, cómo suena y botones para guardarla o aprenderla.
  Funciona sin internet con el glosario; con internet completa las palabras que falten.
*/

// Dónde se puede tocar (texto en inglés) y dónde no (español, botones, textos con su propio panel)
const TAP_ZONES = ['.phrase-en', '.np-en', '.t-en', '.ex-en', '.p-en', '.tr-en', '.w-ex', '.aligned', '.classic-prompt', '.wh-word', '.answer-card .phrase-en', '.grammar-table td'];
const TAP_EXCLUDE = ['.memory-card', '.turn-card', '.masked', '.reading-text', '.w-ex span', '.classic-prompt.es', 'button', 'a', 'input', '.scene-chat:not(.act) .t-bubble', '.mic-fill', '#word-pop'];
const TAP_ZONE_SEL = TAP_ZONES.join(',');
const TAP_EXCLUDE_SEL = TAP_EXCLUDE.join(',');

/* Palabra bajo el dedo o el puntero (sin modificar el texto de la página) */
function wordAtPoint(x, y) {
  let node, offset;
  if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y);
    if (!r) return null;
    node = r.startContainer; offset = r.startOffset;
  } else if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    if (!p) return null;
    node = p.offsetNode; offset = p.offset;
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const text = node.textContent;
  const isWordChar = (c) => /[A-Za-z'’-]/.test(c || '');
  let start = offset, end = offset;
  while (start > 0 && isWordChar(text[start - 1])) start--;
  while (end < text.length && isWordChar(text[end])) end++;
  const raw = text.slice(start, end).replace(/^['’-]+|['’-]+$/g, '');
  if (!/[A-Za-z]{1,}/.test(raw)) return null;
  // Confirmar que el toque cae sobre la palabra (y no en un espacio vacío al lado)
  const range = document.createRange();
  range.setStart(node, start); range.setEnd(node, end);
  const rect = range.getBoundingClientRect();
  if (x < rect.left - 4 || x > rect.right + 4 || y < rect.top - 4 || y > rect.bottom + 4) return null;
  return { word: raw.replace(/’/g, "'"), rect, sentence: (node.parentElement.closest(TAP_ZONE_SEL) || node.parentElement).textContent.trim() };
}

const savedWords = () => {
  if (!Array.isArray(Store.state.savedWords)) Store.state.savedWords = [];
  return Store.state.savedWords;
};
const isSavedWord = (w) => savedWords().some((x) => x.word.toLowerCase() === w.toLowerCase());
const wordEntry = (w) => WORDS.find((x) => x.word.toLowerCase() === w.toLowerCase()) || null;

/* Aprender una palabra tocada: si existe en el vocabulario, con su ejemplo; si no, como frase propia */
function learnTappedWord(word, meaning) {
  const entry = wordEntry(word);
  if (entry) { startMemorize(entry, () => null); return; }
  let item = Store.state.custom.find((c) => c.en.toLowerCase() === word.toLowerCase());
  if (!item) { item = Store.addCustom({ en: word, es: meaning || '', src: 'Palabra tocada' }); registerCustom(); }
  startMemorize(PHRASE_BY_ID[item.id], () => null);
}

function saveTappedWord(word, meaning) {
  if (isSavedWord(word)) return;
  savedWords().push({ word, es: meaning || '', added: Store.today() });
  Store.save();
}

let popState = null;
function closeWordPop() {
  const pop = $('#word-pop');
  if (pop) pop.classList.add('hidden');
  $$('.tap-hit').forEach((x) => x.classList.remove('tap-hit'));
  popState = null;
}

function placePop(pop, rect) {
  if (window.innerWidth < 600) { pop.style.left = ''; pop.style.top = ''; pop.classList.add('sheet'); return; }
  pop.classList.remove('sheet');
  const w = pop.offsetWidth, h = pop.offsetHeight;
  let left = Math.min(Math.max(12, rect.left + rect.width / 2 - w / 2), window.innerWidth - w - 12);
  let top = rect.bottom + 10;
  if (top + h > window.innerHeight - 12) top = Math.max(12, rect.top - h - 10);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

async function openWordPop(hit) {
  let pop = $('#word-pop');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'word-pop';
    pop.className = 'word-pop hidden';
    pop.setAttribute('role', 'dialog');
    document.body.appendChild(pop);
  }
  const { word, rect } = hit;
  const entry = wordEntry(word);
  let meaning = entry ? entry.wordEs : gloss(word);
  const inSession = Session.active;
  popState = { word };
  const draw = () => {
    const saved = isSavedWord(word);
    pop.innerHTML = `
      <div class="wp-top">
        <button class="play-btn" id="wpp-say" type="button" title="Escuchar">${icon('volume')}</button>
        <div class="grow"><div class="wpp-word">${esc(word)}</div>${entry && entry.sound ? `<div class="wpp-sound">suena “${esc(entry.sound)}”</div>` : ''}</div>
        <button class="icon-btn" id="wpp-close" type="button" title="Cerrar">${icon('x', 'sm')}</button>
      </div>
      <div class="wpp-meaning" id="wpp-meaning">${meaning ? esc(meaning) : `<span class="muted">${navigator.onLine ? 'Buscando el significado…' : 'Sin internet no encontré el significado.'}</span>`}</div>
      ${entry ? `<div class="wpp-example"><span>${esc(entry.en)}</span><span class="muted">${esc(entry.es)}</span></div>` : ''}
      <div class="wpp-actions">
        <button class="btn secondary sm" id="wpp-save" type="button" ${saved ? 'disabled' : ''}>${icon(saved ? 'check' : 'bookmark', 'sm')} ${saved ? 'Guardada' : 'Guardar para aprender'}</button>
        ${inSession ? '' : `<button class="btn primary sm" id="wpp-learn" type="button">${icon('play', 'sm')} Aprender ahora</button>`}
      </div>`;
    $('#wpp-say').onclick = () => Speech.say(word);
    $('#wpp-close').onclick = closeWordPop;
    $('#wpp-save').onclick = () => { saveTappedWord(word, meaning); toast('Guardada en Vocabulario → Mis palabras'); draw(); };
    if ($('#wpp-learn')) $('#wpp-learn').onclick = () => { closeWordPop(); learnTappedWord(word, meaning); };
    placePop(pop, rect);
  };
  pop.classList.remove('hidden');
  draw();
  Speech.say(word);
  if (!meaning) {
    const found = await TranslateService.wordMeanings([word]);
    if (!popState || popState.word !== word) return;
    meaning = found[word.toLowerCase()] || '';
    if (meaning) learnedMeanings[word.toLowerCase()] = meaning;
    else { const el = $('#wpp-meaning'); if (el) el.innerHTML = '<span class="muted">No encontré el significado de esta palabra.</span>'; return; }
    draw();
  }
}

document.addEventListener('click', (e) => {
  const pop = $('#word-pop');
  if (pop && pop.contains(e.target)) return;
  const zone = e.target.closest && e.target.closest(TAP_ZONE_SEL);
  if (!zone || e.target.closest(TAP_EXCLUDE_SEL)) { if (popState) closeWordPop(); return; }
  const hit = wordAtPoint(e.clientX, e.clientY);
  if (!hit) { if (popState) closeWordPop(); return; }
  $$('.tap-hit').forEach((x) => x.classList.remove('tap-hit'));
  zone.classList.add('tap-hit');
  openWordPop(hit);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popState) closeWordPop(); });
window.addEventListener('resize', () => { if (popState) closeWordPop(); });
document.addEventListener('scroll', () => { if (popState && window.innerWidth >= 600) closeWordPop(); }, true);

/* Mis palabras (guardadas al tocarlas) en Vocabulario */
function savedWordsCard() {
  const list = savedWords();
  if (!list.length) {
    return `<section class="card saved-words empty-hint">${icon('bookmark')}<div><b>Mis palabras</b><p class="muted small">Toca cualquier palabra en inglés de la app para ver qué significa y guardarla aquí para aprenderla.</p></div></section>`;
  }
  return `
    <section class="card saved-words">
      <div class="card-head">
        <div><h2>${icon('bookmark', 'sm')} Mis palabras</h2><p>${plural(list.length, 'palabra guardada', 'palabras guardadas')} al tocarlas</p></div>
        ${list.length >= 4 ? `<button class="btn secondary sm" id="saved-match" type="button">${icon('grid', 'sm')} Relacionar</button>` : ''}
      </div>
      <div class="rows">${list.slice().reverse().map((w) => `
        <div class="row-item">
          <button class="play-btn" data-saved-say="${esc(w.word)}" type="button" title="Escuchar">${icon('volume')}</button>
          <div class="grow"><div class="p-en">${esc(w.word)}</div><div class="p-es">${esc(w.es || '—')}</div></div>
          <button class="btn ghost sm" data-saved-del="${esc(w.word)}" type="button">Quitar</button>
          <button class="btn secondary sm" data-saved-learn="${esc(w.word)}" type="button">Aprender</button>
        </div>`).join('')}</div>
    </section>`;
}
function wireSavedWords(rerender) {
  $$('[data-saved-say]').forEach((b) => { b.onclick = () => Speech.say(b.dataset.savedSay); });
  $$('[data-saved-del]').forEach((b) => {
    b.onclick = () => { Store.state.savedWords = savedWords().filter((x) => x.word !== b.dataset.savedDel); Store.save(); rerender(); };
  });
  $$('[data-saved-learn]').forEach((b) => {
    b.onclick = () => { const w = savedWords().find((x) => x.word === b.dataset.savedLearn); learnTappedWord(w.word, w.es); };
  });
  if ($('#saved-match')) $('#saved-match').onclick = () => startMatch(savedWords().map((w, i) => ({ id: 'saved-' + i, word: w.word, wordEs: w.es || '' })), 'Relacionar · Mis palabras');
}
