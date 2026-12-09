'use strict';
/* Vocabulario por temas y "Palabras de hoy" (cambian cada día). */

const DAILY_WORDS = 5;
const wordsIn = (cat) => WORDS.filter((w) => w.cat === cat);
const isLearned = (p) => !!Store.state.cards[p.id];
const nextWordIn = (cat) => (skip = []) => wordsIn(cat).find((w) => !isLearned(w) && !skip.includes(w.id)) || null;

// Número estable a partir de un texto: el mismo día da el mismo orden y al día siguiente cambia
function hashText(s) {
  let h = 2166136261;
  for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* Las 5 palabras de hoy. Se guardan para que no cambien durante el día aunque las aprendas. */
function todayWords() {
  const st = Store.state;
  const day = Store.today();
  if (!st.daily || st.daily.day !== day || !st.daily.ids.every((id) => PHRASE_BY_ID[id])) {
    const pool = WORDS.filter((w) => !isLearned(w));
    const ids = pool.map((w) => [hashText(day + w.id), w.id]).sort((a, b) => a[0] - b[0]).slice(0, DAILY_WORDS).map((x) => x[1]);
    st.daily = { day, ids };
    Store.save();
  }
  return st.daily.ids.map((id) => PHRASE_BY_ID[id]);
}
const nextDailyWord = (skip = []) => todayWords().find((w) => !isLearned(w) && !skip.includes(w.id)) || null;

function wordRow(w, { daily = false } = {}) {
  const learned = isLearned(w);
  const [label, cls] = statusInfo(w);
  return `<div class="row-item word-row" data-word-row="${w.id}">
    <button class="play-btn" data-say-word="${w.id}" type="button" title="Escuchar">${icon('volume')}</button>
    <div class="grow">
      <div class="p-en">${esc(w.word)} ${w.sound ? `<span class="w-sound">“${esc(w.sound)}”</span>` : ''}</div>
      <div class="w-es">${esc(w.wordEs)}</div>
      <div class="w-ex">${esc(w.en)} <span>· ${esc(w.es)}</span></div>
    </div>
    ${daily && learned ? `<span class="badge ok">${icon('check', 'sm')} Aprendida</span>` : `<span class="badge ${cls}">${label}</span>`}
    ${learned ? '' : `<button class="btn ghost sm" data-word-known="${w.id}" type="button">Ya la sé</button>`}
    <button class="btn secondary sm" data-word-memo="${w.id}" type="button">${learned ? 'Repetir' : 'Aprender'}</button>
  </div>`;
}

/* Lee en voz alta cada palabra y su ejemplo, resaltando la fila. */
let listeningAll = false;
async function listenToWords(words, button) {
  if (listeningAll) { Speech.stop(); return; }
  listeningAll = true;
  const original = button.innerHTML;
  button.innerHTML = `${icon('pause', 'sm')} Detener`;
  const mark = (id) => $$('[data-word-row]').forEach((row) => row.classList.toggle('playing', row.dataset.wordRow === id));
  await Speech.playLines(words.flatMap((w) => [{ text: w.word }, { text: w.en }]), {
    onLine: (i) => mark(i < 0 ? null : words[Math.floor(i / 2)].id),
  });
  listeningAll = false;
  mark(null);
  if (button.isConnected) button.innerHTML = original;
}

function wireWordRows(root, { pickNext, rerender }) {
  $$('[data-say-word]', root).forEach((b) => {
    b.onclick = () => { const w = PHRASE_BY_ID[b.dataset.sayWord]; Speech.playLines([{ text: w.word }, { text: w.en }]); };
  });
  $$('[data-word-known]', root).forEach((b) => {
    b.onclick = () => { Store.markKnown(b.dataset.wordKnown); toast('Marcada como conocida'); rerender(); };
  });
  $$('[data-word-memo]', root).forEach((b) => {
    b.onclick = () => startMemorize(PHRASE_BY_ID[b.dataset.wordMemo], pickNext);
  });
}

function dailyWordsCard() {
  const words = todayWords();
  if (!words.length) return '';
  const done = words.filter(isLearned).length;
  return `
    <section class="card daily-words" id="daily-words">
      <div class="card-head">
        <div><h2>${icon('sparkles', 'sm')} Palabras de hoy</h2><p>Cambian cada día · ${done} de ${words.length} aprendidas</p></div>
        <button class="btn secondary sm" id="daily-listen" type="button">${icon('volume', 'sm')} Escuchar las ${words.length}</button>
      </div>
      <div class="rows">${words.map((w) => wordRow(w, { daily: true })).join('')}</div>
    </section>`;
}

function wireDailyWords(rerender) {
  const card = $('#daily-words');
  if (!card) return;
  wireWordRows(card, { pickNext: nextDailyWord, rerender });
  $('#daily-listen').onclick = (e) => listenToWords(todayWords(), e.currentTarget);
}

function renderVocabTopic(index) {
  const topic = VOCAB_TOPICS[index];
  const words = wordsIn(topic.cat);
  const learned = words.filter(isLearned).length;
  const next = nextWordIn(topic.cat)();
  $('#app').innerHTML = `
    <a class="back-link" href="#vocab">${icon('arrowLeft', 'sm')} Vocabulario</a>
    ${pageHead(esc(topic.cat), `${words.length} palabras · ${plural(learned, 'aprendida', 'aprendidas')}. Escúchalas varias veces y memoriza las que quieras.`, '',
      `<div class="row-btns"><button class="btn secondary" id="topic-listen" type="button">${icon('volume', 'sm')} Escuchar todas</button><button class="btn secondary" id="topic-match" type="button">${icon('grid', 'sm')} Relacionar</button>${next ? `<button class="btn primary" id="topic-next" type="button">${icon('mic', 'sm')} Aprender la siguiente</button>` : ''}</div>`)}
    <div class="card rows" id="topic-words">${words.map((w) => wordRow(w)).join('')}</div>`;
  const pickNext = nextWordIn(topic.cat);
  wireWordRows($('#topic-words'), { pickNext, rerender: () => renderVocabTopic(index) });
  $('#topic-listen').onclick = (e) => listenToWords(words, e.currentTarget);
  $('#topic-match').onclick = () => startMatch(words, `Relacionar · ${topic.cat}`);
  if (next) $('#topic-next').onclick = () => startMemorize(next, pickNext);
}

function renderVocab(sub) {
  if (sub !== undefined && VOCAB_TOPICS[Number(sub)]) return renderVocabTopic(Number(sub));
  const total = WORDS.length;
  const learned = WORDS.filter(isLearned).length;
  $('#app').innerHTML = `
    ${pageHead('Vocabulario', `${total} palabras en ${VOCAB_TOPICS.length} temas · ${plural(learned, 'aprendida', 'aprendidas')}. Cada palabra trae cómo suena y un ejemplo.`)}
    ${dailyWordsCard()}
    ${savedWordsCard()}
    <div class="section-head"><div><h2>Temas</h2><p>Elige un tema, escucha todas sus palabras y aprende las que te sirvan.</p></div></div>
    <div class="vocab-grid">${VOCAB_TOPICS.map((t, i) => {
      const words = wordsIn(t.cat);
      const n = words.filter(isLearned).length;
      return `<a class="card vocab-topic" href="#vocab/${i}">
        <span class="icon-tile">${icon(t.icon)}</span>
        <span class="grow"><b>${esc(t.cat)}</b><span class="muted small">${n} / ${words.length} aprendidas</span><span class="bar"><span style="width:${words.length ? (n / words.length) * 100 : 0}%"></span></span></span>
      </a>`;
    }).join('')}</div>`;
  wireDailyWords(() => renderVocab());
  wireSavedWords(() => renderVocab());
}
