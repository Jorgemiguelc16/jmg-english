'use strict';
/*
  RELACIONAR · tipos de pares además de palabra ↔ significado.
  { id, title, desc, icon, heads: [izquierda, derecha], rightEn (la derecha también está en inglés), pairs: [[izquierda, derecha], ...] }
  Cada ronda toma 10 pares al azar.
*/
const MATCH_SETS = [
  { id: 'qa', title: 'Pregunta y respuesta', desc: 'Une cada pregunta con la respuesta que tiene sentido.', icon: 'help', heads: ['Pregunta', 'Respuesta'], rightEn: true,
    pairs: [
      ['How are you?', "I'm fine, thanks."], ['Where are you from?', "I'm from Peru."], ['What do you do?', "I'm an engineer."], ['How old are you?', "I'm twenty-five."],
      ['What time is it?', "It's half past six."], ['Do you like coffee?', 'Yes, I love it.'], ['Can you help me?', 'Sure, what do you need?'], ['How much is it?', 'Ten dollars.'],
      ['Where is the bathroom?', "It's down the hall."], ['When is your birthday?', 'In March.'], ['Have you ever been to Cusco?', "No, I haven't."], ['Why are you late?', 'Because of the traffic.'],
      ['How was your weekend?', 'It was great!'], ['Would you like something to drink?', 'A glass of water, please.'], ['What are you doing?', "I'm cooking dinner."], ['Who is that?', "That's my brother."],
      ['How long does it take?', 'About twenty minutes.'], ['Did you sleep well?', 'Not really.'], ['Is this seat free?', "Sorry, it's taken."], ['What does it mean?', 'It means "happy".'],
    ] },
  { id: 'past', title: 'Verbo y su pasado', desc: 'Los verbos irregulares más usados con su forma en pasado.', icon: 'clock', heads: ['Verbo', 'Pasado'], rightEn: true,
    pairs: [
      ['go', 'went'], ['have', 'had'], ['do', 'did'], ['see', 'saw'], ['buy', 'bought'], ['eat', 'ate'], ['get', 'got'], ['make', 'made'], ['take', 'took'], ['come', 'came'],
      ['give', 'gave'], ['know', 'knew'], ['think', 'thought'], ['say', 'said'], ['tell', 'told'], ['write', 'wrote'], ['speak', 'spoke'], ['drink', 'drank'], ['sleep', 'slept'], ['leave', 'left'],
      ['find', 'found'], ['bring', 'brought'], ['run', 'ran'], ['sit', 'sat'], ['pay', 'paid'], ['meet', 'met'], ['break', 'broke'], ['forget', 'forgot'], ['lose', 'lost'], ['feel', 'felt'],
    ] },
  { id: 'participle', title: 'Verbo y su participio', desc: 'Para el presente perfecto y la voz pasiva: have + participio.', icon: 'layers', heads: ['Verbo', 'Participio'], rightEn: true,
    pairs: [
      ['go', 'gone'], ['see', 'seen'], ['be', 'been'], ['eat', 'eaten'], ['do', 'done'], ['write', 'written'], ['speak', 'spoken'], ['take', 'taken'], ['give', 'given'], ['know', 'known'],
      ['break', 'broken'], ['forget', 'forgotten'], ['drive', 'driven'], ['choose', 'chosen'], ['steal', 'stolen'], ['begin', 'begun'], ['drink', 'drunk'], ['swim', 'swum'], ['fly', 'flown'], ['wear', 'worn'],
    ] },
  { id: 'opposites', title: 'Palabras contrarias', desc: 'Une cada palabra con su contrario.', icon: 'repeat', heads: ['Palabra', 'Contrario'], rightEn: true,
    pairs: [
      ['hot', 'cold'], ['big', 'small'], ['cheap', 'expensive'], ['early', 'late'], ['easy', 'difficult'], ['happy', 'sad'], ['open', 'close'], ['buy', 'sell'], ['win', 'lose'], ['always', 'never'],
      ['remember', 'forget'], ['arrive', 'leave'], ['strong', 'weak'], ['full', 'empty'], ['near', 'far'], ['fast', 'slow'], ['young', 'old'], ['clean', 'dirty'], ['push', 'pull'], ['start', 'finish'],
      ['noisy', 'quiet'], ['safe', 'dangerous'], ['rich', 'poor'], ['light', 'heavy'],
    ] },
  { id: 'synonyms', title: 'Sinónimos', desc: 'Dos palabras distintas que significan casi lo mismo.', icon: 'sparkles', heads: ['Palabra', 'Sinónimo'], rightEn: true,
    pairs: [
      ['big', 'large'], ['small', 'little'], ['happy', 'glad'], ['begin', 'start'], ['finish', 'end'], ['fast', 'quick'], ['smart', 'intelligent'], ['angry', 'mad'], ['scared', 'afraid'], ['tired', 'exhausted'],
      ['beautiful', 'pretty'], ['buy', 'purchase'], ['help', 'assist'], ['choose', 'pick'], ['correct', 'right'], ['enough', 'sufficient'], ['maybe', 'perhaps'], ['rich', 'wealthy'],
    ] },
  { id: 'situations', title: 'Frase y situación', desc: '¿En qué situación dirías cada frase?', icon: 'messages', heads: ['Frase', 'Situación'], rightEn: false,
    pairs: [
      ['Can we have the bill, please?', 'Al terminar de comer en un restaurante'], ["I'd like to check in.", 'Al llegar a un hotel'], ['Excuse me, where is the station?', 'Cuando estás perdido en la calle'],
      ['Nice to meet you.', 'Cuando conoces a alguien'], ['Sorry, I didn\'t catch that.', 'Cuando no entendiste lo que te dijeron'], ['Bless you!', 'Cuando alguien estornuda'],
      ['Congratulations!', 'Cuando alguien da una buena noticia'], ["I'm sorry for your loss.", 'Cuando alguien perdió a un ser querido'], ['Help! Call an ambulance!', 'En una emergencia médica'],
      ['Can I try it on?', 'Al comprar ropa en una tienda'], ['Keep the change.', 'Al pagar un taxi'], ['Happy birthday!', 'En un cumpleaños'], ['Cheers!', 'Al brindar'],
      ['I\'m running late.', 'Cuando vas a llegar tarde'], ["I'm just looking, thanks.", 'Cuando un vendedor te ofrece ayuda'], ['Get well soon!', 'Cuando alguien está enfermo'],
      ['Sorry to bother you.', 'Antes de interrumpir a alguien'], ['Have a safe trip!', 'Cuando alguien se va de viaje'],
    ] },
  { id: 'false-friends', title: 'Falsos amigos', desc: 'Palabras que parecen español pero significan otra cosa. ¡Mucho cuidado con ellas!', icon: 'shield', heads: ['Inglés', 'Significa'], rightEn: false,
    pairs: [
      ['embarrassed', 'avergonzado (no embarazada)'], ['actually', 'en realidad (no actualmente)'], ['library', 'biblioteca (no librería)'], ['carpet', 'alfombra (no carpeta)'],
      ['exit', 'salida (no éxito)'], ['success', 'éxito (no suceso)'], ['assist', 'ayudar (no asistir)'], ['attend', 'asistir (no atender)'], ['realize', 'darse cuenta (no realizar)'],
      ['sensible', 'sensato (no sensible)'], ['constipated', 'estreñido (no resfriado)'], ['pretend', 'fingir (no pretender)'], ['lecture', 'conferencia (no lectura)'], ['eventually', 'al final (no eventualmente)'],
      ['fabric', 'tela (no fábrica)'], ['remove', 'quitar (no remover)'], ['record', 'grabar (no recordar)'], ['parents', 'padres (no parientes)'],
    ] },
];
const MATCH_SET_BY_ID = Object.fromEntries(MATCH_SETS.map((s) => [s.id, s]));
