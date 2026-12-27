'use strict';
/* Oído: ejercicios de escucha y modo audio manos libres (como un podcast). */

const audioPlayer = { src: 'reading', key: '', list: [], i: 0, playing: false, token: 0, repeat: 1, gap: true, spanish: false, slow: false };

/* Fuentes del modo audio */
function audioSources() {
  return {
    reading: { label: 'Lecturas', options: READINGS.map((r) => [r.id, `${r.title} · ${r.titleEs}`]) },
    scenes: { label: 'Conversaciones', options: SCENE_GROUPS.map((g) => [g.id, g.name]) },
    vocab: { label: 'Vocabulario', options: VOCAB_TOPICS.map((t, i) => [String(i), t.cat]) },
    phrases: { label: 'Frases del día a día', options: SITUATIONS.map((s, i) => [String(i), s.cat]) },
    reductions: { label: 'Inglés hablado real', options: [['all', 'Formas rápidas: gonna, wanna, gotta...']] },
  };
}

function buildPlaylist(src, key) {
  if (src === 'reading') return readingSentences(READING_BY_ID[key]).map(([en, es]) => ({ en, es }));
  if (src === 'scenes') {
    return SCENES.filter((d) => d.group === key).flatMap((d) => {
      const V = sceneVoices(d);
      return [{ en: d.title, es: d.context, title: true }].concat(sceneLines(d).map((l) => ({ en: l.en, es: l.es, voice: V[l.sp] })));
    });
  }
  if (src === 'vocab') return WORDS.filter((w) => w.cat === VOCAB_TOPICS[Number(key)].cat).flatMap((w) => [{ en: w.word, es: w.wordEs }, { en: w.en, es: w.es }]);
  if (src === 'phrases') { const cat = SITUATIONS[Number(key)].cat; return INTERMEDIATE.concat(ADVANCED).filter((p) => p.cat === cat).map((p) => ({ en: p.en, es: p.es })); }
  return REDUCTIONS.flatMap((r) => [{ en: r.ex, es: `${r.reduced} = ${r.full} · ${r.exEs}` }]);
}

function stopAudio() {
  audioPlayer.token++;
  audioPlayer.playing = false;
  Speech.stop();
}

async function playAudio() {
  const t = ++audioPlayer.token;
  audioPlayer.playing = true;
  drawPlayer();
  const alive = () => t === audioPlayer.token && $('#audio-player');
  while (audioPlayer.i < audioPlayer.list.length) {
    const item = audioPlayer.list[audioPlayer.i];
    drawPlayer();
    if (item.title) {
      await Speech.say(item.en, { keepSeq: true });
      if (!alive()) return;
      await wait(700);
    } else {
      for (let r = 0; r < audioPlayer.repeat; r++) {
        await Speech.say(item.en, { ...(item.voice || {}), slow: audioPlayer.slow, keepSeq: true });
        if (!alive()) return;
        await wait(audioPlayer.gap ? Math.max(1400, item.en.length * 70) : 450);   // pausa para repetir en voz alta
        if (!alive()) return;
      }
      const es = Speech.spanishVoice();
      if (audioPlayer.spanish && es) {
        await Speech.say(item.es, { voice: es, keepSeq: true });
        if (!alive()) return;
        await wait(500);
      }
    }
    if (!alive()) return;
    audioPlayer.i++;
  }
  audioPlayer.playing = false;
  audioPlayer.i = 0;
  drawPlayer();
  toast('Terminaste de escuchar. ¡Muy bien!');
}

function drawPlayer() {
  const box = $('#audio-player');
  if (!box) return;
  const p = audioPlayer;
  const cur = p.list[p.i] || { en: '', es: '' };
  box.innerHTML = `
    <div class="ap-now">
      <span class="ap-count">${p.list.length ? `${p.i + 1} / ${p.list.length}` : ''}</span>
      <p class="ap-en">${esc(cur.en)}</p>
      <p class="ap-es">${esc(cur.es)}</p>
    </div>
    <div class="ap-bar"><div style="width:${p.list.length ? ((p.i + (p.playing ? 0.5 : 0)) / p.list.length) * 100 : 0}%"></div></div>
    <div class="ap-controls">
      <button class="icon-btn" id="ap-prev" type="button" title="Anterior">${icon('arrowLeft')}</button>
      <button class="btn primary lg ap-play" id="ap-play" type="button">${p.playing ? `${icon('pause', 'sm')} Pausa` : `${icon('play', 'sm')} ${p.i ? 'Seguir' : 'Escuchar'}`}</button>
      <button class="icon-btn" id="ap-next" type="button" title="Siguiente">${icon('arrow')}</button>
    </div>`;
  $('#ap-play').onclick = () => (p.playing ? (stopAudio(), drawPlayer()) : playAudio());
  $('#ap-prev').onclick = () => { const was = p.playing; stopAudio(); p.i = Math.max(0, p.i - 1); was ? playAudio() : drawPlayer(); };
  $('#ap-next').onclick = () => { const was = p.playing; stopAudio(); p.i = Math.min(p.list.length - 1, p.i + 1); was ? playAudio() : drawPlayer(); };
}

function loadPlaylist() {
  stopAudio();
  audioPlayer.list = buildPlaylist(audioPlayer.src, audioPlayer.key);
  audioPlayer.i = 0;
  drawPlayer();
}

function renderListen() {
  const sources = audioSources();
  const p = audioPlayer;
  if (!sources[p.src].options.some(([k]) => k === p.key)) p.key = sources[p.src].options[0][0];
  const toggle = (id, on, label) => `<label class="ap-toggle"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  $('#app').innerHTML = `
    ${pageHead('Oído', 'El entrenamiento para entender el inglés cuando te hablan: escucha mucho, compara sonidos parecidos y acostúmbrate a cómo se habla de verdad.', 'Recursos')}

    <div class="listen-grid">
      <button type="button" class="card match-tile" id="ls-minimal"><span class="icon-tile">${icon('headphones')}</span><span class="grow"><b>Palabras que suenan parecido</b><span class="muted small">ship o sheep, live o leave: escucha y elige cuál fue.</span><span class="mt-meta">${MINIMAL_PAIRS.length} pares · 10 por ronda</span></span>${icon('arrow', 'sm')}</button>
      <button type="button" class="card match-tile" id="ls-reduce"><span class="icon-tile">${icon('ear')}</span><span class="grow"><b>Inglés hablado real</b><span class="muted small">gonna, wanna, gotta, lemme: cómo hablan los nativos.</span><span class="mt-meta">${REDUCTIONS.length} formas · 10 por ronda</span></span>${icon('arrow', 'sm')}</button>
      <button type="button" class="card match-tile" id="ls-comp"><span class="icon-tile">${icon('messages')}</span><span class="grow"><b>Comprensión a velocidad normal</b><span class="muted small">Escuchas una frase sin texto y eliges qué significa.</span><span class="mt-meta">10 frases por ronda</span></span>${icon('arrow', 'sm')}</button>
      <button type="button" class="card match-tile" id="ls-dict" ${studyMode() === 'choose' ? 'disabled' : ''}><span class="icon-tile">${icon('pen')}</span><span class="grow"><b>Dictado</b><span class="muted small">${studyMode() === 'choose' ? 'Disponible en modo Hablar o Escribir.' : 'Escucha y escribe lo que oyes.'}</span><span class="mt-meta">10 frases por ronda</span></span>${icon('arrow', 'sm')}</button>
    </div>

    <section class="card audio-mode">
      <div class="card-head"><div><h2>${icon('headphones', 'sm')} Modo audio manos libres</h2><p>Escucha como un podcast mientras caminas, cocinas o vas en el bus. Repite en voz alta en las pausas.</p></div></div>
      <div class="card-body">
        <div class="ap-source">
          <div class="tabs ap-tabs">${Object.entries(sources).map(([k, s]) => `<button type="button" class="tab${k === p.src ? ' on' : ''}" data-ap-src="${k}"><span>${s.label}</span></button>`).join('')}</div>
          <select class="select" id="ap-key">${sources[p.src].options.map(([k, l]) => `<option value="${esc(k)}"${k === p.key ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>
        </div>
        <div class="ap-options">
          <label class="ap-toggle">Repetir cada frase <select class="select sm" id="ap-repeat">${[1, 2, 3].map((n) => `<option${n === p.repeat ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          ${toggle('ap-gap', p.gap, 'Pausa para repetir')}
          ${toggle('ap-slow', p.slow, 'Lento')}
          ${toggle('ap-spanish', p.spanish, 'Escuchar también en español')}
        </div>
        <div id="audio-player" class="audio-player"></div>
      </div>
    </section>`;

  $('#ls-minimal').onclick = startMinimalPairs;
  $('#ls-reduce').onclick = startReductions;
  $('#ls-comp').onclick = startListeningComprehension;
  $('#ls-dict').onclick = () => Session.start(buildModeSession('listen'), 'Dictado');
  $$('[data-ap-src]').forEach((b) => { b.onclick = () => { p.src = b.dataset.apSrc; p.key = ''; renderListen(); wireStudyMode(); }; });
  $('#ap-key').onchange = (e) => { p.key = e.target.value; loadPlaylist(); };
  $('#ap-repeat').onchange = (e) => { p.repeat = Number(e.target.value); };
  $('#ap-gap').onchange = (e) => { p.gap = e.target.checked; };
  $('#ap-slow').onchange = (e) => { p.slow = e.target.checked; };
  $('#ap-spanish').onchange = (e) => {
    p.spanish = e.target.checked;
    if (p.spanish && !Speech.spanishVoice()) toast('Este navegador no tiene voz en español. Verás la traducción en pantalla.', 4500);
  };
  loadPlaylist();
}
