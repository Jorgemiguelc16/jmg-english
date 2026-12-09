'use strict';
/* Lectura: textos cortos para leer mientras los escuchas, varias veces (como aprendiste español). */

const reader = { showEs: false, slow: false, playing: false, lastCounted: 0, selected: null };

const readingSentences = (r) => r.paragraphs.flat();
const timesRead = (r) => (Store.state.reads[r.id] || {}).count || 0;
const readBadge = (r) => {
  const n = timesRead(r);
  return n ? `<span class="badge ok">${icon('check', 'sm')} Leída ${plural(n, 'vez', 'veces')}</span>` : '<span class="badge">Nueva</span>';
};

/* Cada palabra es tocable para ver su significado */
function sentenceHtml(en, k) {
  const words = en.split(/(\s+)/).map((tok) => {
    if (/^\s+$/.test(tok)) return tok;
    const clean = tok.replace(/^[¿¡"'(]+|[.,!?…:;"')]+$/g, '');
    if (!/[A-Za-z]/.test(clean)) return esc(tok);
    return `<span class="w" data-w="${esc(clean)}" data-s="${k}">${esc(tok)}</span>`;
  }).join('');
  return `<span class="sent" data-sent="${k}">${words}</span>`;
}

function readingTextHtml(r) {
  let k = 0;
  return r.paragraphs.map((para) => {
    const en = para.map(([s]) => sentenceHtml(s, k++)).join(' ');
    const es = para.map(([, s]) => esc(s)).join(' ');
    return `<p class="para">${en}</p>${reader.showEs ? `<p class="para-es">${es}</p>` : ''}`;
  }).join('');
}

function highlightSentence(k) {
  $$('.reading-text .sent').forEach((el) => el.classList.toggle('reading-now', Number(el.dataset.sent) === k));
}

/* Panel de la palabra tocada: significado, la oración y guardar la frase */
async function drawWordPanel(r) {
  const panel = $('#word-panel');
  if (!panel || !reader.selected) return;
  const { word, k } = reader.selected;
  const [en, es] = readingSentences(r)[k];
  const saved = findSavedPhrase(en);
  let meaning = gloss(word);
  panel.innerHTML = `
    <button class="icon-btn wp-close" id="wp-close" type="button" title="Cerrar">${icon('x', 'sm')}</button>
    <div class="wp-word"><button class="play-btn" id="wp-say-word" type="button" title="Escuchar">${icon('volume')}</button><b>${esc(word)}</b><span id="wp-meaning">${esc(meaning || 'Buscando significado…')}</span></div>
    <div class="wp-sent"><button class="play-btn" id="wp-say-sent" type="button" title="Escuchar la oración">${icon('volume')}</button><div><div>${esc(en)}</div><div class="muted">${esc(es)}</div></div></div>
    <div class="row-btns"><button class="btn secondary sm" id="wp-save" type="button" ${saved ? 'disabled' : ''}>${icon(saved ? 'check' : 'bookmark', 'sm')} ${saved ? 'Guardada en Mis frases' : 'Guardar esta oración para memorizar'}</button></div>`;
  panel.classList.remove('hidden');
  $('#wp-close').onclick = () => { reader.selected = null; panel.classList.add('hidden'); highlightSentence(-1); };
  $('#wp-say-word').onclick = () => Speech.say(word);
  $('#wp-say-sent').onclick = () => Speech.say(en, { slow: reader.slow });
  $('#wp-save').onclick = () => {
    Store.addCustom({ en, es, src: r.title });
    registerCustom();
    toast('Oración guardada en “Mis frases”');
    drawWordPanel(r);
  };
  if (!meaning) {
    const found = await TranslateService.wordMeanings([word]);
    meaning = found[word.toLowerCase()] || '';
    if (meaning) learnedMeanings[word.toLowerCase()] = meaning;
    const el = $('#wp-meaning');
    if (el && reader.selected && reader.selected.word === word) el.textContent = meaning || (navigator.onLine ? 'No encontré el significado' : 'Sin internet no encontré el significado');
  }
}

function completeReading(r) {
  if (Date.now() - reader.lastCounted < 20000) return;   // evita contar dos veces seguidas
  reader.lastCounted = Date.now();
  const count = Store.markRead(r.id);
  Store.recordExercise({ xp: 15, sec: 60 });
  const streak = Store.finishSession();
  Sfx.done();
  toast(`Lectura completada · la leíste ${plural(count, 'vez', 'veces')}${streak ? ` · racha de <b>${plural(streak.count, 'día', 'días')}</b>` : ''}`, 4000);
  const badge = $('#reading-count');
  if (badge) badge.innerHTML = readBadge(r);
  renderSidebar('reading');
}

async function playReading(r) {
  if (reader.playing) { Speech.stop(); return; }
  reader.playing = true;
  drawReaderControls(r);
  const finished = await Speech.playLines(readingSentences(r).map(([en]) => ({ text: en })), {
    slow: reader.slow,
    onLine: highlightSentence,
  });
  reader.playing = false;
  if (!$('#reader-controls')) return;   // salió de la pantalla
  highlightSentence(-1);
  drawReaderControls(r);
  if (finished) completeReading(r);
}

function drawReaderControls(r) {
  const box = $('#reader-controls');
  if (!box) return;
  box.innerHTML = `
    <button class="btn primary" id="rd-play" type="button">${reader.playing ? `${icon('pause', 'sm')} Detener` : `${icon('play', 'sm')} Escuchar mientras lees`}</button>
    <button class="btn ${reader.slow ? 'primary' : 'secondary'}" id="rd-slow" type="button" aria-pressed="${reader.slow}">${icon('gauge', 'sm')} Lento</button>
    <button class="btn ${reader.showEs ? 'primary' : 'secondary'}" id="rd-es" type="button" aria-pressed="${reader.showEs}">${icon('eye', 'sm')} Traducción</button>`;
  $('#rd-play').onclick = () => playReading(r);
  $('#rd-slow').onclick = () => { reader.slow = !reader.slow; if (reader.playing) Speech.stop(); drawReaderControls(r); };
  $('#rd-es').onclick = () => { reader.showEs = !reader.showEs; drawReaderText(r); drawReaderControls(r); };
}

function drawReaderText(r) {
  const box = $('#reading-text');
  box.innerHTML = readingTextHtml(r);
  $$('.w', box).forEach((el) => {
    el.onclick = () => {
      reader.selected = { word: el.dataset.w, k: Number(el.dataset.s) };
      highlightSentence(reader.selected.k);
      drawWordPanel(r);
    };
  });
}

/* course: { back, backLabel, eyebrow } cuando la lectura es una lección del curso */
function renderReader(r, course = null) {
  reader.playing = false;
  reader.selected = null;
  const index = READINGS.indexOf(r);
  const next = course ? null : READINGS[index + 1];
  $('#app').innerHTML = `
    <a class="back-link" href="${course ? course.back : '#reading'}">${icon('arrowLeft', 'sm')} ${course ? esc(course.backLabel) : 'Lectura'}</a>
    ${pageHead(esc(r.title), esc(r.titleEs), course ? course.eyebrow : esc(r.topic), `<span id="reading-count">${readBadge(r)}</span>`)}
    <div class="row-btns reader-controls" id="reader-controls"></div>
    <article class="card reading-text" id="reading-text"></article>
    <div class="card word-panel hidden" id="word-panel"></div>
    <div class="reader-foot">
      <p class="muted small">Léelo varias veces: primero escuchando, luego con la traducción si la necesitas y al final en voz alta junto con el audio.</p>
      <div class="row-btns">
        <button class="btn secondary" id="rd-done" type="button">${icon('check', 'sm')} Terminé de leer</button>
        ${next ? `<a class="btn ghost" href="#reading/${next.id}">Siguiente texto ${icon('arrow', 'sm')}</a>` : ''}
        ${course ? `<a class="btn ghost" href="${course.back}">Volver a la unidad ${icon('arrow', 'sm')}</a>` : ''}
      </div>
    </div>`;
  drawReaderControls(r);
  drawReaderText(r);
  $('#rd-done').onclick = () => completeReading(r);
}

function renderReading(sub) {
  if (sub && READING_BY_ID[sub]) return renderReader(READING_BY_ID[sub]);
  $('#app').innerHTML = `
    ${pageHead('Lectura', 'Lee y escucha el mismo texto varias veces, como aprendiste español. Toca cualquier palabra para ver qué significa.')}
    <section class="card note">${icon('bulb')}<div><b>Cómo leer aquí</b><p>1. Escucha mientras lees, sin traducción. 2. Vuelve a escucharlo y mira la traducción solo si la necesitas. 3. Léelo en voz alta junto con el audio. Repite el mismo texto otros días: cada vez entenderás más.</p></div></section>
    <div class="reading-grid">${READINGS.map((r) => `
      <a class="card reading-card" href="#reading/${r.id}">
        <span class="icon-tile">${icon(r.icon)}</span>
        <span class="grow"><b>${esc(r.title)}</b><span class="muted small">${esc(r.titleEs)} · ${readingSentences(r).length} oraciones</span></span>
        ${readBadge(r)}
      </a>`).join('')}</div>`;
}
