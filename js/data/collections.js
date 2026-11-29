'use strict';
/* Colecciones de frases sueltas e índices (no tocar los ids). */
INTERMEDIATE.forEach((p, i) => { p.id = `i-${i + 1}`; p.col = 'intermediate'; p.level = 'Intermedio'; PHRASE_BY_ID[p.id] = p; });
ADVANCED.forEach((p, i) => { p.id = `a-${i + 1}`; p.col = 'advanced'; p.level = 'Avanzado'; PHRASE_BY_ID[p.id] = p; });
MOVIES.forEach((m, i) => { m.id = `m-${i + 1}`; m.col = 'movies'; PHRASE_BY_ID[m.id] = m; });
WORDS.forEach((w, i) => { w.id = `w-${i + 1}`; w.col = 'words'; PHRASE_BY_ID[w.id] = w; });
BRITISH.forEach((b, i) => { b.id = `b-${i + 1}`; b.col = 'british'; PHRASE_BY_ID[b.id] = b; });
QUESTIONS.forEach((q, i) => { q.id = `q-${i + 1}`; q.col = 'questions'; PHRASE_BY_ID[q.id] = q; });
REPLIES.forEach((r, i) => { r.id = `r-${i + 1}`; r.col = 'replies'; PHRASE_BY_ID[r.id] = r; });
EMERGENCY.forEach((e, i) => { e.id = `e-${i + 1}`; e.col = 'emergency'; PHRASE_BY_ID[e.id] = e; });
PHRASES.forEach((p) => { p.col = 'conv'; });

const COLLECTIONS = [
  { id: 'intermediate', name: 'Día a día · Intermedio', short: 'Intermedio', icon: 'trending', desc: 'Frases muy usadas en cada situación: alegría, enojo, tristeza, trabajo, amigos...', items: INTERMEDIATE, bySituation: true },
  { id: 'advanced', name: 'Día a día · Avanzado', short: 'Avanzado', icon: 'award', desc: 'Expresiones y modismos que usan los nativos todos los días', items: ADVANCED, bySituation: true },
  { id: 'movies', name: 'Películas y series', short: 'Películas', icon: 'film', desc: 'Frases famosas para repetir hasta que salgan solas', items: MOVIES },
  { id: 'words', name: 'Palabras cotidianas', short: 'Palabras', icon: 'type', desc: 'Las palabras más usadas, siempre dentro de una frase', items: WORDS },
  { id: 'conv', name: 'Conversación', short: 'Conversación', icon: 'messages', desc: 'Frases útiles para hablar en el día a día', items: PHRASES },
  { id: 'questions', name: 'Cómo preguntar y responder', short: 'Preguntas', icon: 'help', desc: 'Cada tipo de pregunta y cómo se responde', items: QUESTIONS },
  { id: 'replies', name: 'Responder en conversación', short: 'Respuestas', icon: 'reply', desc: 'Formas naturales de contestar, opinar y reaccionar', items: REPLIES },
  { id: 'emergency', name: 'Emergencias', short: 'Emergencias', icon: 'siren', desc: 'Pedir ayuda, salud, farmacia, policía y si te pierdes', items: EMERGENCY },
  { id: 'british', name: 'Inglés británico', short: 'Británico', icon: 'globe', desc: 'Expresiones y palabras que se usan en Reino Unido', items: BRITISH },
  { id: 'mine', name: 'Mis frases', short: 'Mis frases', icon: 'bookmark', desc: 'Frases que tú agregaste de tus películas, series y canciones', items: [] },
];
const COLLECTION_BY_ID = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));

// Las palabras del vocabulario también sirven para el desglose palabra por palabra
WORDS.forEach((w) => {
  const key = w.word.toLowerCase();
  if (!GLOSSARY[key]) GLOSSARY[key] = w.wordEs;
});
