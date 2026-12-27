'use strict';
/*
  MODO ELEGIR: aprender tocando, sin escribir ni hablar.
  - Ex.match:  unir columnas (inglés ↔ español), hasta 10 pares.
  - chooseDrill: memorizar una frase o palabra en 4 pasos de opciones
      Significado → En inglés → Ordenar → Completar
  - chooseRecall: repaso de memoria eligiendo la frase correcta.
  - choicePicker: opciones reutilizables (conversaciones y curso clásico).
*/

const normKey = (s) => Text.words(s).join(' ');
const enOf = (p) => (p.word ? p.word : p.en);
const esOf = (p) => (p.word ? p.wordEs : p.es);

/* Otras frases o palabras del mismo grupo, para armar opciones incorrectas creíbles */
function distractorPool(p) {
  // Primero las del mismo grupo (más parecidas, más difíciles); después otras si faltan
  const near = shuffle(siblings(p).filter((x) => x !== p));
  const far = shuffle(p.word ? WORDS : PHRASES.concat(MOVIES));
  return near.concat(far).filter((x) => x && x !== p && (p.word ? x.word : x.en));
}
function distractors(p, field, n) {
  const target = normKey(field(p));
  return uniqueBy(distractorPool(p).filter((x) => field(x) && normKey(field(x)) !== target), (x) => normKey(field(x)))
    .slice(0, n).map(field);
}

/* Opciones tocables. onAnswer(ok, elegido) se llama una sola vez. */
function choicePicker(container, options, correct, onAnswer) {
  container.innerHTML = optionsHtml(options);
  let done = false;
  $$('.option', container).forEach((b) => {
    b.onclick = () => {
      if (done) return;
      done = true;
      const pick = options[Number(b.dataset.i)];
      const ok = normKey(pick) === normKey(correct);
      $$('.option', container).forEach((x) => {
        x.disabled = true;
        if (normKey(options[Number(x.dataset.i)]) === normKey(correct)) x.classList.add('right');
      });
      if (!ok) b.classList.add('wrong');
      ok ? Sfx.ok() : Sfx.bad();
      onAnswer(ok, pick);
    };
  });
}

/* Fichas para ordenar una oración. onCheck(ok, armado) al comprobar. */
function tileBuilder(stage, ctx, sentence, onCheck, { extra = [] } = {}) {
  const tokens = sentence.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
  const bank = shuffle(tokens.concat(extra)).map((w, i) => ({ w, i }));
  const answer = [];
  let checked = false;
  const zone = $('.answer-zone', stage);
  const bankEl = $('.bank', stage);
  const draw = () => {
    zone.innerHTML = answer.length ? '' : '<span class="placeholder">Toca las palabras en orden</span>';
    answer.forEach((t, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tile'; b.textContent = t.w;
      b.onclick = () => { if (checked) return; answer.splice(k, 1); draw(); };
      zone.appendChild(b);
    });
    bankEl.innerHTML = '';
    bank.forEach((t) => {
      const used = answer.includes(t);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tile' + (used ? ' used' : ''); b.textContent = t.w; b.disabled = used || checked;
      b.onclick = () => { answer.push(t); draw(); };
      bankEl.appendChild(b);
    });
    if (!checked) ctx.foot({ buttons: [{ label: 'Comprobar', primary: true, disabled: answer.length < tokens.length, onClick: check }] });
  };
  const check = () => {
    checked = true;
    const built = answer.map((t) => t.w).join(' ');
    const ok = normKey(built) === normKey(sentence);
    $$('.tile', stage).forEach((t) => { t.disabled = true; });
    ok ? Sfx.ok() : Sfx.bad();
    onCheck(ok, built);
  };
  draw();
}

/* Elige la palabra que se puede tapar para "Completar" */
const STOP = new Set(['the', 'a', 'an', 'to', 'of', 'and', 'in', 'on', 'at', 'is', 'it', 'i', 'you', 'me', 'my', 'for', 'be', 'are']);
function blankWord(p) {
  const tokens = p.en.split(/\s+/);
  const clean = (w) => w.replace(/^[¿¡"'(]+|[.,!?…:;"')]+$/g, '');
  if (p.word) {
    const i = tokens.findIndex((w) => clean(w).toLowerCase() === p.word.toLowerCase());
    if (i >= 0) return { tokens, i, word: clean(tokens[i]) };
  }
  const ranked = tokens.map((w, i) => ({ i, w: clean(w) })).filter((x) => x.w.length >= 3 && /^[A-Za-z']+$/.test(x.w) && !STOP.has(x.w.toLowerCase()))
    .sort((a, b) => b.w.length - a.w.length);
  const pick = ranked[0] || { i: 0, w: clean(tokens[0]) };
  return { tokens, i: pick.i, word: pick.w };
}
function wordOptions(p, word) {
  const words = uniqueBy(distractorPool(p).slice(0, 40).flatMap((x) => (x.en || '').split(/\s+/))
    .map((w) => w.replace(/^[¿¡"'(]+|[.,!?…:;"')]+$/g, ''))
    .filter((w) => w.length >= 3 && /^[A-Za-z']+$/.test(w) && w.toLowerCase() !== word.toLowerCase()), (w) => w.toLowerCase());
  return shuffle([word, ...words.slice(0, 3)]);
}

/* ===================== Memorizar eligiendo ===================== */
function chooseDrill(item, ctx) {
  const p = item.phrase;
  const STAGES = ['Entender', 'Significado', 'En inglés', 'Ordenar', 'Completar'];
  const isNew = !Store.state.cards[p.id];
  let si = 0, correct = 0;

  const stepper = () => `<ol class="stepper">${STAGES.map((s, i) => `<li class="${i < si ? 'done' : i === si ? 'on' : ''}"><span class="st-n">${i < si ? icon('check', 'sm') : i + 1}</span><span class="st-l">${s}</span></li>`).join('')}</ol>`;
  const next = () => { si++; Speech.stop(); draw(); };
  const result = (ok) => {
    if (ok) correct++;
    ctx.foot({
      state: ok ? 'ok' : 'bad',
      msg: ok ? `${icon('check')}<span>¡Correcto!</span>` : `${icon('x')}<span>Mira la respuesta correcta y sigue.</span>`,
      buttons: [{ label: si === STAGES.length - 1 ? `Terminar ${icon('check', 'sm')}` : 'Continuar', primary: true, onClick: si === STAGES.length - 1 ? finish : next }],
    });
    Speech.say(p.en);
  };

  function draw() {
    if (si === 0) return understand();
    if (si === 1) return pickStage('¿Qué significa?', `<div class="phrase-en">${esc(enOf(p))}</div>${p.word ? `<div class="phrase-es">${esc(p.en)}</div>` : ''}${audioRow()}`, shuffle([esOf(p), ...distractors(p, esOf, 3)]), esOf(p), true);
    if (si === 2) return pickStage('¿Cómo se dice en inglés?', `<div class="memory-card"><span class="label">En español</span><div class="phrase-en sm">${esc(esOf(p))}</div></div>`, shuffle([enOf(p), ...distractors(p, enOf, 3)]), enOf(p), false);
    if (si === 3) return orderStage();
    return completeStage();
  }

  function understand() {
    ctx.stage.innerHTML = `
      ${stepper()}
      <div class="memo-source">${sourceBadge(p)}</div>
      ${p.word ? `<div class="word-head"><span class="wh-word">${esc(p.word)}</span><span class="wh-es">${esc(p.wordEs)}</span>${soundFor(p) ? `<span class="wh-sound">suena “${esc(soundFor(p))}”</span>` : ''}</div>` : ''}
      <div class="phrase-en">${esc(p.en)}</div>
      <div class="phrase-es">${esc(p.es)}</div>
      ${audioRow(true)}
      <div class="section-label">Palabra por palabra · toca cada bloque para escucharlo</div>
      ${breakdownHtml(p)}
      ${tipBox(p)}`;
    wireAudio(ctx.stage, p.en);
    wireChunks(ctx.stage, p);
    autoSay(p.en);
    const buttons = [];
    if (isNew) buttons.push({ label: `${icon('check', 'sm')} Ya me la sé`, kind: 'ghost', primary: false, onClick: () => { Speech.stop(); Store.markKnown(p.id); toast('Marcada como conocida'); ctx.done({ known: true }); } });
    buttons.push({ label: `Empezar a practicar ${icon('arrow', 'sm')}`, primary: true, onClick: next });
    ctx.foot({ msg: '<span class="muted">Cuando la entiendas, practícala eligiendo opciones.</span>', buttons });
  }

  function pickStage(question, show, options, answer, audio) {
    ctx.stage.innerHTML = `${stepper()}<p class="prompt"><b>${question}</b></p>${show}<div class="pick"></div>`;
    if (audio) { wireAudio(ctx.stage, p.en); autoSay(p.en); }
    ctx.foot({ msg: '<span class="muted">Elige una opción · teclas 1–4</span>', buttons: [] });
    choicePicker($('.pick', ctx.stage), options, answer, (ok) => result(ok));
  }

  function orderStage() {
    ctx.stage.innerHTML = `${stepper()}<p class="prompt"><b>Ordena la frase en inglés</b></p>
      <div class="memory-card"><span class="label">En español</span><div class="phrase-en sm">${esc(p.es)}</div></div>
      <div class="answer-zone"></div><div class="bank"></div><div class="reveal"></div>`;
    tileBuilder(ctx.stage, ctx, p.en, (ok) => {
      $('.reveal', ctx.stage).innerHTML = `<div class="answer-card"><div class="label">Frase correcta</div><div class="phrase-en sm">${esc(p.en)}</div></div>`;
      result(ok);
    });
  }

  function completeStage() {
    const { tokens, i, word } = blankWord(p);
    const shown = tokens.map((w, k) => (k === i ? w.replace(word, '___') : w)).join(' ');
    ctx.stage.innerHTML = `${stepper()}<p class="prompt"><b>Completa la frase</b></p>
      <p class="classic-prompt">${blankHtml(shown)}</p><div class="phrase-es">${esc(p.es)}</div><div class="pick"></div>`;
    ctx.foot({ msg: '<span class="muted">Elige la palabra que falta</span>', buttons: [] });
    choicePicker($('.pick', ctx.stage), wordOptions(p, word), word, (ok) => {
      $('.classic-prompt', ctx.stage).innerHTML = esc(p.en);
      result(ok);
    });
  }

  function finish() {
    const score = correct / 4;
    if (isNew) Store.learn(p.id);
    else Store.rate(p.id, score >= 0.75 ? 2 : 1);
    ctx.done({ xp: 8 + correct * 3, learned: p, graded: true, correct: score >= 0.75 });
  }

  draw();
}

/* ===================== Repaso eligiendo ===================== */
function chooseRecall(item, ctx) {
  const p = item.phrase;
  ctx.stage.innerHTML = `
    ${exLabel('brain', 'Repaso de memoria · Elegir')}
    <div class="memo-source">${sourceBadge(p)}</div>
    <div class="memory-card"><span class="label">¿Cómo se dice en inglés?</span><div class="phrase-en">${esc(p.es)}</div></div>
    <div class="pick"></div>`;
  ctx.foot({ msg: '<span class="muted">Elige una opción · teclas 1–4</span>', buttons: [] });
  choicePicker($('.pick', ctx.stage), shuffle([p.en, ...distractors(p, (x) => x.en, 3)]), p.en, (ok) => {
    Speech.say(p.en);
    if (item.free) { if (!ok) Store.practice(p.id, 0.3); }
    else if (!item.requeued) Store.rate(p.id, ok ? 2 : 0);
    ctx.foot({
      state: ok ? 'ok' : 'bad',
      msg: ok ? `${icon('check')}<span>¡Correcto!</span>` : `${icon('x')}<span>Volverá al final para que la repases.</span>`,
      buttons: [{ label: 'Continuar', primary: true, onClick: () => ctx.done({ xp: ok ? 6 : 2, graded: true, correct: ok, requeue: !ok }) }],
    });
  });
}

/* ===================== Unir columnas ===================== */
Ex.match = {
  render(item, ctx) {
    const pairs = item.pairs;
    const heads = item.heads || ['Inglés', 'Español'];
    if (!item.leftOrder) { item.leftOrder = shuffle(pairs.map((_, i) => i)); item.rightOrder = shuffle(pairs.map((_, i) => i)); }
    const done = new Set();
    let mistakes = 0;
    let picked = null;   // { side, i }
    ctx.stage.innerHTML = `
      ${exLabel('grid', item.label || 'Relaciona las columnas')}
      <p class="prompt">${item.prompt || 'Toca una palabra en inglés y luego su significado en español.'}</p>
      <div class="match-board">
        <div class="match-col" data-side="en"><div class="match-head">${esc(heads[0])}</div>${item.leftOrder.map((i) => `<button type="button" class="match-item en" data-i="${i}">${esc(pairs[i].en)}</button>`).join('')}</div>
        <div class="match-col" data-side="es"><div class="match-head">${esc(heads[1])}</div>${item.rightOrder.map((i) => `<button type="button" class="match-item${item.rightEn ? ' en' : ''}" data-i="${i}">${esc(pairs[i].es)}</button>`).join('')}</div>
      </div>`;
    const counter = () => `<span class="muted">${done.size} de ${pairs.length} unidas${mistakes ? ` · ${plural(mistakes, 'error', 'errores')}` : ''}</span>`;
    const foot = () => ctx.foot({ msg: counter(), buttons: [{ label: 'Saltar', kind: 'ghost', primary: false, onClick: () => ctx.done({ graded: true, correct: false, xp: 1 }) }] });
    const el = (side, i) => $(`.match-col[data-side="${side}"] [data-i="${i}"]`, ctx.stage);
    const clear = () => { $$('.match-item.sel', ctx.stage).forEach((b) => b.classList.remove('sel')); picked = null; };

    $$('.match-item', ctx.stage).forEach((b) => {
      b.onclick = () => {
        const side = b.closest('.match-col').dataset.side;
        const i = Number(b.dataset.i);
        if (done.has(i)) return;
        if (side === 'en') Speech.say(pairs[i].en);
        else if (item.rightEn) Speech.say(pairs[i].es);
        if (!picked || picked.side === side) { clear(); picked = { side, i }; b.classList.add('sel'); return; }
        const other = picked;
        clear();
        if (other.i === i) {
          done.add(i);
          ['en', 'es'].forEach((s) => { const x = el(s, i); x.classList.add('ok'); x.disabled = true; });
          Sfx.ok();
          if (done.size === pairs.length) {
            const good = mistakes <= Math.max(1, Math.floor(pairs.length / 5));
            ctx.foot({
              state: good ? 'ok' : '',
              msg: `${icon('check')}<span>¡Todas unidas! ${mistakes ? plural(mistakes, 'error', 'errores') : 'Sin errores'}.</span>`,
              buttons: [{ label: 'Continuar', primary: true, onClick: () => ctx.done({ xp: 6 + pairs.length * 2 - mistakes, graded: true, correct: good }) }],
            });
            return;
          }
        } else {
          mistakes++;
          Sfx.bad();
          [el(other.side, other.i), b].forEach((x) => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 600); });
        }
        foot();
      };
    });
    foot();
  },
};

/* Prepara una ronda de unir columnas con hasta 10 elementos (palabras o frases) */
function matchPairs(items, n = 10) {
  const usable = uniqueBy(items.filter((p) => enOf(p) && esOf(p)), (p) => normKey(enOf(p)));
  const chosen = uniqueBy(shuffle(usable), (p) => esOf(p).toLowerCase()).slice(0, n);
  return chosen.map((p) => ({ id: p.id, en: enOf(p), es: esOf(p) }));
}
const matchItem = (pairs, extra = {}) => ({ type: 'match', pairs, key: 'match:' + pairs.map((x) => x.id || x.en).join(','), ...extra });

/* opts.onFinish(s) se llama al terminar la ronda (para marcar una lección como hecha) */
function startMatch(items, title = 'Relacionar columnas', opts = {}) {
  const pairs = matchPairs(items);
  if (pairs.length < 4) { toast('Hacen falta al menos 4 palabras o frases para relacionar.'); return; }
  Session.start([matchItem(pairs)], title, {
    onFinish: opts.onFinish,
    again: { label: 'Otra ronda', run: () => startMatch(items, title, opts) },
  });
}

/* Ronda de un tipo de pares (pregunta y respuesta, verbo y pasado, contrarios...) */
function startMatchSet(set) {
  const pairs = shuffle(set.pairs).slice(0, 10).map(([en, es], i) => ({ id: `${set.id}-${i}`, en, es }));
  Session.start([matchItem(pairs, { heads: set.heads, rightEn: set.rightEn, label: set.title, prompt: set.desc })], `Relacionar · ${set.title}`, {
    again: { label: 'Otra ronda', run: () => startMatchSet(set) },
  });
}
