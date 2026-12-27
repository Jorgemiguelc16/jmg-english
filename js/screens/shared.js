'use strict';
/* Piezas que comparten varias pantallas: menú, encabezados y selector de acento. */

const learnedIn = (col) => col.items.filter((p) => Store.state.cards[p.id]).length;

/*
  Menú lateral delgado (solo íconos con nombre corto).
  m: aparece en la barra inferior del celular. sep: línea separadora antes del ítem.
*/
const NAV = [
  { id: 'home', icon: 'home', label: 'Inicio', title: 'Inicio', m: true },
  { id: 'path', icon: 'route', label: 'Mi ruta', title: 'Mi ruta: de cero a C1', m: true },
  { id: 'classic', icon: 'graduation', label: 'Clásico', title: 'Curso clásico: teoría y práctica', m: true },
  { id: 'practical', icon: 'chat', label: 'Práctico', title: 'Curso práctico: frases y conversaciones', m: true },
  { id: 'reading', icon: 'bookOpen', label: 'Lectura', title: 'Lectura', sep: true },
  { id: 'listen', icon: 'headphones', label: 'Oído', title: 'Oído: entrenamiento para entender cuando te hablan' },
  { id: 'vocab', icon: 'layers', label: 'Palabras', title: 'Vocabulario' },
  { id: 'match', icon: 'link', label: 'Relacionar', title: 'Relacionar: une palabras, frases y significados' },
  { id: 'library', icon: 'book', label: 'Frases', title: 'Frases y diálogos' },
  { id: 'translate', icon: 'languages', label: 'Traducir', title: 'Traductor' },
  { id: 'practice', icon: 'target', label: 'Práctica', title: 'Práctica libre' },
  { id: 'resources', icon: 'grid', label: 'Recursos', title: 'Recursos', m: true, mobileOnly: true },
  { id: 'settings', icon: 'sliders', label: 'Ajustes', title: 'Ajustes', m: true, bottom: true },
];
const RESOURCE_ROUTES = ['reading', 'listen', 'mistakes', 'vocab', 'match', 'library', 'translate', 'practice', 'add', 'resources'];
const DAILY_GOAL = 5;   // ejercicios para cumplir la meta del día

/* Interruptor general Hablar / Escribir */
function studyModeSwitch() {
  const mode = studyMode();
  return `<div class="mode-switch" role="group" aria-label="Modo de estudio">${[['speak', 'mic', 'Hablar'], ['write', 'pen', 'Escribir'], ['choose', 'grid', 'Elegir']]
    .map(([k, ic, label]) => `<button type="button" class="${mode === k ? 'on' : ''}" data-study-mode="${k}" aria-pressed="${mode === k}">${icon(ic, 'sm')}<span>${label}</span></button>`).join('')}</div>`;
}
function wireStudyMode() {
  $$('[data-study-mode]').forEach((b) => {
    b.onclick = () => {
      if (studyMode() === b.dataset.studyMode) return;
      Store.state.settings.studyMode = b.dataset.studyMode;
      Store.save();
      toast({ write: 'Modo Escribir: practicarás escribiendo, sin micrófono', choose: 'Modo Elegir: practicarás tocando opciones, sin escribir ni hablar', speak: 'Modo Hablar: practicarás en voz alta' }[b.dataset.studyMode], 4000);
      App.render();
    };
  });
}

function fmtMinutes(sec) { const m = Math.round(sec / 60); return m < 1 && sec > 0 ? '<1' : String(m); }
function plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }
function todayLong() {
  const s = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function pageHead(title, sub, eyebrow = '', actions = '') {
  return `<header class="page-head"><div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${actions}</header>`;
}
function accentSwitch(label = true) {
  const cur = Store.state.settings.accent || 'us';
  return `<div class="accent-switch" role="group" aria-label="Acento">${label ? '<span>Acento</span>' : ''}${[['us', 'Americano'], ['uk', 'Británico']].map(([k, l]) => `<button type="button" class="${cur === k ? 'on' : ''}" data-accent="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
}
function wireAccent(after) {
  $$('[data-accent]').forEach((b) => {
    b.onclick = () => {
      const st = Store.state.settings;
      if ((st.accent || 'us') === b.dataset.accent) return;
      st.accent = b.dataset.accent;
      st.voice = '';            // la voz elegida era del otro acento
      Store.save();
      after();
      Speech.ready.then(() => {
        if (st.accent === 'uk' && !Speech.hasBritish()) toast('Este navegador no tiene voces británicas. Prueba en Edge o Chrome.', 5000);
        else Speech.say(st.accent === 'uk' ? 'Hello, lovely to meet you.' : 'Hi, nice to meet you.');
      });
    };
  });
}
const sayOpts = (p) => (p.col === 'british' ? { accent: 'uk' } : {});
function statusInfo(p) {
  const c = Store.state.cards[p.id];
  if (!c) return ['Nueva', ''];
  if (c.due <= Store.today()) return ['Por repasar', 'warn'];
  return Store.status(p.id) === 'mastered' ? ['Dominada', 'ok'] : ['Memorizada', 'accent'];
}

function goalRing(pct, size = 30) {
  const c = 2 * Math.PI * 15;
  return `<svg class="ring" viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true"><circle class="ring-bg" cx="18" cy="18" r="15"/><circle class="ring-fg" cx="18" cy="18" r="15" stroke-dasharray="${(pct * c).toFixed(1)} ${c.toFixed(1)}"/></svg>`;
}

function renderSidebar(route) {
  const active = route === 'course' ? 'practical' : ['placement', 'write', 'certificate'].includes(route) ? 'path' : route;
  const item = (n) => {
    const on = n.id === active || (n.mobileOnly && RESOURCE_ROUTES.includes(active));
    return `${n.sep ? '<span class="nav-sep"></span>' : ''}<a class="nav-item${on ? ' active' : ''}${n.m ? ' m' : ''}${n.mobileOnly ? ' mobile-only' : ''}${n.bottom ? ' bottom' : ''}" href="#${n.id}" title="${n.title}" aria-label="${n.title}">${icon(n.icon)}<span>${n.label}</span></a>`;
  };
  $('#nav').innerHTML = NAV.map(item).join('');
  const sv = Store.streakView();
  const td = Store.todayRec();
  const goal = Math.min(1, (td.ex || 0) / DAILY_GOAL);
  $('#topbar').innerHTML = `
    <a class="tb-brand" href="#home"><span class="brand-mark">J</span><span>JMG English</span></a>
    <div class="tb-right">
      <span class="chip${sv.status === 'done' ? ' lit' : ''}" title="Racha: días seguidos estudiando">${icon('flame', 'sm')}<b>${sv.count}</b><span class="chip-l">${sv.count === 1 ? 'día' : 'días'}</span></span>
      <span class="chip goal" title="Meta de hoy: ${DAILY_GOAL} ejercicios">${goalRing(goal, 22)}<b>${Math.min(td.ex || 0, DAILY_GOAL)}/${DAILY_GOAL}</b><span class="chip-l">hoy</span></span>
      ${studyModeSwitch()}
    </div>`;
}
