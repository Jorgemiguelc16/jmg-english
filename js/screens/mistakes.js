'use strict';
/* Mis errores: lo que fallaste, para repasarlo hasta dominarlo. */
function renderMistakes() {
  const list = mistakeList();
  const rows = list.map((e) => ({ e, t: mistakeText(e) })).filter((x) => x.t);
  $('#app').innerHTML = `
    ${pageHead('Mis errores', `Cada ejercicio que fallas se guarda aquí. Vuelve en tus sesiones y sale de la lista cuando lo respondes bien ${MISTAKE_FIX} veces seguidas.`, 'Práctica',
      rows.length ? `<button class="btn primary" id="mk-start" type="button">${icon('repeat', 'sm')} Practicar mis errores (${rows.length})</button>` : '')}
    ${rows.length ? `<div class="card rows">${rows.map(({ e, t }) => `
      <div class="row-item">
        <span class="icon-tile neutral">${icon(e.t === 'classic' ? 'graduation' : e.t === 'phrase' ? 'messages' : 'headphones')}</span>
        <div class="grow"><div class="p-en">${esc(t.title)}</div><div class="p-es">${esc(t.sub)}</div></div>
        <span class="badge warn">${plural(e.n, 'error', 'errores')}</span>
        <button class="btn ghost sm" data-mk-del="${esc(e.key)}" type="button">Quitar</button>
      </div>`).join('')}</div>`
      : `<section class="card empty-hint saved-words">${icon('check')}<div><b>No tienes errores pendientes</b><p class="muted small">Cuando falles un ejercicio aparecerá aquí para que lo repases.</p></div></section>`}`;
  if ($('#mk-start')) $('#mk-start').onclick = () => startMistakes();
  $$('[data-mk-del]').forEach((b) => { b.onclick = () => { delete mistakesState()[b.dataset.mkDel]; Store.save(); renderMistakes(); }; });
}
