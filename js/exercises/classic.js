'use strict';
/*
  EJERCICIOS DEL CURSO CLÁSICO (como en un libro)
  choice: elegir la opción · gap: completar el espacio · order: ordenar palabras
  translate: traducir al inglés · fix: corregir el error
  En modo Hablar, las respuestas escritas también se pueden dictar con el micrófono.
*/
const CLASSIC_KIND = {
  choice: { icon: 'list', label: 'Elige la opción correcta' },
  gap: { icon: 'pen', label: 'Completa el espacio' },
  order: { icon: 'grid', label: 'Ordena la oración' },
  translate: { icon: 'languages', label: 'Traduce al inglés' },
  fix: { icon: 'check', label: 'Corrige el error' },
};
const TRANSLATE_PASS = 0.93;   // permite un error de tipeo en frases de 5 palabras o más, no una palabra equivocada

const normAnswer = (s) => Text.words(s).join(' ');
const blankHtml = (prompt) => esc(prompt).replace(/_{2,}/g, '<span class="blank">&nbsp;</span>');

/* Mejor coincidencia entre lo escrito y las respuestas aceptadas */
function bestAnswer(answers, value) {
  let best = { score: -1, answer: answers[0], html: '' };
  answers.forEach((answer) => {
    const c = Text.compare(answer, value, { mode: 'write' });
    if (c.score > best.score) best = { score: c.score, answer, html: c.html };
  });
  return best;
}

/* En modo Elegir, los ejercicios escritos se convierten en opciones u oraciones para ordenar */
function chooseVersion(ex, unit) {
  if (ex.kind === 'gap') {
    const pool = uniqueBy(unit.practice.flatMap((r) => (r[0] === 'choice' ? r[2] : r[0] === 'gap' ? [r[2][0]] : []))
      .filter((o) => normAnswer(o) !== normAnswer(ex.answers[0])), normAnswer);
    return { ...ex, kind: 'choice', options: [ex.answers[0], ...shuffle(pool).slice(0, 2)], answer: ex.answers[0] };
  }
  const sentence = ex.answers[0];
  return { ...ex, kind: 'order', words: sentence.replace(/[.!?]+$/, '').split(/\s+/), answers: [sentence], source: ex.kind, sourcePrompt: ex.prompt };
}

Ex.classic = {
  render(item, ctx) {
    if (studyMode() === 'choose' && ['gap', 'translate', 'fix'].includes(item.ex.kind) && !item.chosen) item.chosen = chooseVersion(item.ex, item.unit);
    const ex = item.chosen || item.ex;
    const kind = CLASSIC_KIND[ex.kind];
    const canSpeak = studyMode() === 'speak' && Speech.canListen;
    let answered = false;

    const micButton = canSpeak ? `<button class="btn secondary mic-fill" type="button" title="Responder con la voz">${icon('mic', 'sm')} Decirlo</button>` : '';
    const inputRow = (value = '', placeholder = 'Escribe tu respuesta…') => `
      <div class="classic-input">
        <input class="dict-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${placeholder}" value="${esc(value)}">
        ${micButton}
      </div>`;

    let body = '';
    if (ex.kind === 'choice') {
      if (!item.opts) item.opts = shuffle(ex.options);
      body = `<p class="classic-prompt">${blankHtml(ex.prompt)}</p>${optionsHtml(item.opts)}`;
    } else if (ex.kind === 'gap') {
      body = `<p class="classic-prompt">${blankHtml(ex.prompt)}</p>${inputRow('', 'Escribe lo que va en el espacio…')}`;
    } else if (ex.kind === 'translate') {
      body = `<p class="classic-prompt es">${esc(ex.prompt)}</p>${inputRow('', 'Escribe la oración en inglés…')}`;
    } else if (ex.kind === 'fix') {
      body = `<p class="classic-prompt wrong-line">${esc(ex.prompt)}</p>${inputRow(ex.prompt)}`;
    } else {
      if (!item.bank) item.bank = shuffle(ex.words.map((w, i) => ({ w, i })));
      const source = ex.source === 'translate' ? `<p class="classic-prompt es">${esc(ex.sourcePrompt)}</p>`
        : ex.source === 'fix' ? `<p class="classic-prompt wrong-line">${esc(ex.sourcePrompt)}</p>` : '';
      body = `${source}<div class="answer-zone"></div><div class="bank"></div>`;
    }
    ctx.stage.dataset.exercise = ex.id;
    ctx.stage.innerHTML = `
      ${exLabel(kind.icon, `${esc(item.unit.level.name)} · ${esc(item.unit.title)}`)}
      <p class="prompt"><b>${ex.source === 'translate' ? 'Traduce ordenando las palabras' : ex.source === 'fix' ? 'Corrige el error: ordena la oración correcta' : kind.label}</b>${ex.kind === 'fix' ? ': la oración tiene un error.' : ''}</p>
      ${body}
      <div class="reveal"></div>`;

    function finish(ok, correctHtml, yourAnswer) {
      if (answered) return;
      answered = true;
      $$('input, .tile, .option, .mic-fill', ctx.stage).forEach((el) => { el.disabled = true; });
      ok ? Sfx.ok() : Sfx.bad();
      $('.reveal', ctx.stage).innerHTML = `
        <div class="answer-card">
          <div class="label">${ok ? 'Correcto' : 'Respuesta correcta'}</div>
          <div class="aligned big">${correctHtml}</div>
          ${yourAnswer && !ok ? `<div class="you-wrote">Tu respuesta: ${esc(yourAnswer)}</div>` : ''}
          ${ex.explain ? `<div class="classic-explain">${icon('bulb', 'sm')}<span>${esc(ex.explain)}</span></div>` : ''}
        </div>`;
      ctx.foot({
        state: ok ? 'ok' : 'bad',
        msg: ok ? `${icon('check')}<span>¡Correcto!</span>` : `${icon('x')}<span>No es correcto. Revisa la respuesta.</span>`,
        buttons: [{ label: 'Continuar', primary: true, onClick: () => ctx.done({ xp: ok ? 6 : 1, graded: true, correct: ok }) }],
      });
    }

    function checkTyped() {
      const input = $('.dict-input', ctx.stage);
      const value = input.value.trim();
      if (!value) { input.focus(); return; }
      if (ex.kind === 'gap') {
        const ok = ex.answers.some((a) => normAnswer(a) === normAnswer(value));
        const shown = ex.prompt.replace(/_{2,}/, ex.answers[0]);
        finish(ok, esc(shown), value);
        return;
      }
      const best = bestAnswer(ex.answers, value);
      const ok = best.score >= TRANSLATE_PASS;
      finish(ok, ok ? best.html : esc(best.answer), value);
    }

    if (ex.kind === 'choice') {
      $$('.option', ctx.stage).forEach((b) => {
        b.onclick = () => {
          if (answered) return;
          const pick = item.opts[Number(b.dataset.i)];
          const ok = pick === ex.answer;
          $$('.option', ctx.stage).forEach((x) => { if (item.opts[Number(x.dataset.i)] === ex.answer) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          finish(ok, esc(ex.prompt.replace(/_{2,}/, ex.answer)), '');
        };
      });
      ctx.foot({ msg: '<span class="muted">Elige una opción · teclas 1–4</span>', buttons: [] });
      return;
    }

    if (ex.kind === 'order') {
      const answer = [];
      const zone = $('.answer-zone', ctx.stage);
      const bankEl = $('.bank', ctx.stage);
      const draw = () => {
        zone.innerHTML = answer.length ? '' : '<span class="placeholder">Toca las palabras en orden</span>';
        answer.forEach((t, k) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'tile'; b.textContent = t.w;
          b.onclick = () => { if (answered) return; answer.splice(k, 1); draw(); };
          zone.appendChild(b);
        });
        bankEl.innerHTML = '';
        item.bank.forEach((t) => {
          const used = answer.includes(t);
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'tile' + (used ? ' used' : ''); b.textContent = t.w; b.disabled = used || answered;
          b.onclick = () => { answer.push(t); draw(); };
          bankEl.appendChild(b);
        });
        if (!answered) ctx.foot({ buttons: [{ label: 'Comprobar', primary: true, disabled: answer.length !== item.bank.length, onClick: check }] });
      };
      const check = () => {
        const value = answer.map((t) => t.w).join(' ');
        const ok = normAnswer(value) === normAnswer(ex.answers[0]);
        finish(ok, esc(ex.answers[0]), value);
      };
      draw();
      return;
    }

    // Respuestas escritas (gap, translate, fix)
    const input = $('.dict-input', ctx.stage);
    setTimeout(() => { input.focus(); if (ex.kind === 'fix') input.select(); }, 50);
    input.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!answered) checkTyped(); } };
    const mic = $('.mic-fill', ctx.stage);
    if (mic) {
      mic.onclick = async () => {
        if (answered) return;
        mic.classList.add('on');
        mic.innerHTML = `${icon('mic', 'sm')} Te escucho…`;
        try {
          const alts = await Speech.listen();
          if (alts.length) input.value = alts[0];
        } catch (err) {
          toast(MIC_ERRORS[err] || 'No se pudo usar el micrófono. Escribe tu respuesta.', 4000);
        }
        mic.classList.remove('on');
        mic.innerHTML = `${icon('mic', 'sm')} Decirlo`;
      };
    }
    ctx.foot({ buttons: [
      { label: 'No lo sé', kind: 'ghost', primary: false, onClick: () => finish(false, esc(ex.kind === 'gap' ? ex.prompt.replace(/_{2,}/, ex.answers[0]) : ex.answers[0]), '') },
      { label: 'Comprobar', primary: true, onClick: checkTyped },
    ] });
  },
};
