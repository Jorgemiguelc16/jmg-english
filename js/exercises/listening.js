'use strict';
/*
  EJERCICIOS DE OÍDO
  - Ex.minimal: escuchas una palabra y eliges cuál de dos parecidas fue (ship / sheep).
  - Ex.reduce:  escuchas inglés hablado real (gonna, wanna...) y eliges qué significa en forma completa.
*/
const minimalItem = (pi, k = Math.random() < 0.5 ? 0 : 1) => ({ type: 'minimal', pair: MINIMAL_PAIRS[pi], pi, k, key: `minimal:${pi}:${k}` });
const reduceItem = (r) => ({ type: 'reduce', r, red: REDUCTIONS[r], key: `reduce:${r}` });

function listeningItems(n) {
  const out = [];
  const pairs = shuffle(MINIMAL_PAIRS.map((_, i) => i));
  const reds = shuffle(REDUCTIONS.map((_, i) => i));
  for (let i = 0; i < n; i++) out.push(i % 2 === 0 ? minimalItem(pairs[i]) : reduceItem(reds[i]));
  return out;
}

Ex.minimal = {
  render(item, ctx) {
    const [w1, es1, w2, es2, hint] = item.pair;
    const target = item.k === 0 ? w1 : w2;
    const words = [[w1, es1], [w2, es2]];
    ctx.stage.innerHTML = `
      ${exLabel('headphones', 'Oído · Palabras que suenan parecido')}
      <p class="prompt"><b>¿Qué palabra escuchaste?</b></p>
      ${audioRow(true)}
      <div class="pair-options">${words.map(([w, es], i) => `<button type="button" class="pair-option" data-key="${i + 1}" data-i="${i}"><span class="k">${i + 1}</span><b>${esc(w)}</b><span>${esc(es)}</span></button>`).join('')}</div>
      <div class="reveal"></div>`;
    wireAudio(ctx.stage, target);
    setTimeout(() => Speech.say(target), 300);
    ctx.foot({ msg: '<span class="muted">Escucha las veces que quieras · teclas 1–2</span>', buttons: [] });
    let answered = false;
    $$('.pair-option', ctx.stage).forEach((b) => {
      b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = Number(b.dataset.i) === item.k;
        $$('.pair-option', ctx.stage).forEach((x) => { x.disabled = true; if (Number(x.dataset.i) === item.k) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        ok ? Sfx.ok() : Sfx.bad();
        $('.reveal', ctx.stage).innerHTML = `
          <div class="answer-card">
            <div class="label">La diferencia</div>
            <p class="pair-hint">${esc(hint)}</p>
            <div class="row-btns center-row">
              <button class="btn secondary sm" data-pair-say="${esc(w1)}" type="button">${icon('volume', 'sm')} ${esc(w1)}</button>
              <button class="btn secondary sm" data-pair-say="${esc(w2)}" type="button">${icon('volume', 'sm')} ${esc(w2)}</button>
            </div>
          </div>`;
        $$('[data-pair-say]', ctx.stage).forEach((x) => { x.onclick = () => Speech.say(x.dataset.pairSay, { slow: true }); });
        ctx.foot({
          state: ok ? 'ok' : 'bad',
          msg: ok ? `${icon('check')}<span>¡Bien! Era <b>${esc(target)}</b>.</span>` : `${icon('x')}<span>Era <b>${esc(target)}</b>. Escucha las dos y compáralas.</span>`,
          buttons: [{ label: 'Continuar', primary: true, onClick: () => ctx.done({ xp: ok ? 5 : 1, graded: true, correct: ok }) }],
        });
      };
    });
  },
};

Ex.reduce = {
  render(item, ctx) {
    const red = item.red;
    if (!item.opts) {
      const others = shuffle(REDUCTIONS.filter((x) => x !== red)).slice(0, 2).map((x) => x.exFull);
      item.opts = shuffle([red.exFull, ...others]);
    }
    ctx.stage.innerHTML = `
      ${exLabel('ear', 'Oído · Inglés hablado real')}
      <p class="prompt"><b>Escucha cómo se dice de verdad.</b> ¿Qué significa?</p>
      ${audioRow(true)}
      <div class="pick"></div>
      <div class="reveal"></div>`;
    wireAudio(ctx.stage, red.ex);
    setTimeout(() => Speech.say(red.ex), 300);
    ctx.foot({ msg: '<span class="muted">Elige la frase completa · teclas 1–3</span>', buttons: [] });
    choicePicker($('.pick', ctx.stage), item.opts, red.exFull, (ok) => {
      $('.reveal', ctx.stage).innerHTML = `
        <div class="answer-card">
          <div class="label">Así se escucha</div>
          <div class="reduce-line"><b>${esc(red.ex)}</b><span>= ${esc(red.exFull)}</span><span class="muted">${esc(red.exEs)}</span></div>
          <p class="pair-hint"><b>${esc(red.reduced)}</b> = ${esc(red.full)} (${esc(red.es)}) · suena “${esc(red.sound)}”</p>
        </div>`;
      ctx.foot({
        state: ok ? 'ok' : 'bad',
        msg: ok ? `${icon('check')}<span>¡Bien entendido!</span>` : `${icon('x')}<span>Escúchala otra vez y fíjate en “${esc(red.reduced)}”.</span>`,
        buttons: [{ label: 'Continuar', primary: true, onClick: () => ctx.done({ xp: ok ? 6 : 1, graded: true, correct: ok }) }],
      });
    });
  },
};

function startMinimalPairs() {
  Session.start(shuffle(MINIMAL_PAIRS.map((_, i) => i)).slice(0, 10).map((i) => minimalItem(i)), 'Oído · Palabras que suenan parecido', {
    again: { label: 'Otra ronda', run: startMinimalPairs },
  });
}
function startReductions() {
  Session.start(shuffle(REDUCTIONS.map((_, i) => i)).slice(0, 10).map(reduceItem), 'Oído · Inglés hablado real', {
    again: { label: 'Otra ronda', run: startReductions },
  });
}
/* Comprensión a velocidad normal: escuchas una frase sin texto y eliges qué significa */
function startListeningComprehension() {
  const learned = Store.learnedIds().map((id) => PHRASE_BY_ID[id]).filter((p) => p && !p.word);
  const pool = learned.length >= 10 ? learned : learned.concat(shuffle(INTERMEDIATE)).slice(0, 30);
  Session.start(shuffle(pool).slice(0, 10).map((p) => ({ type: 'choice', phrase: p, key: 'choice:' + p.id })), 'Oído · Comprensión', {
    again: { label: 'Otra ronda', run: startListeningComprehension },
  });
}
