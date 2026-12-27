'use strict';
/*
  ENTRENAMIENTO DE OÍDO
  REDUCTIONS: cómo se habla de verdad (formas rápidas).
    { reduced, full, es, sound, ex: frase como suena, exFull: frase completa, exEs }
  MINIMAL_PAIRS: palabras que suenan parecido. [palabra1, significado1, palabra2, significado2, qué cambia]
*/
const REDUCTIONS = [
  { reduced: 'gonna', full: 'going to', es: 'voy a / vas a', sound: 'gána', ex: "I'm gonna call you later.", exFull: "I'm going to call you later.", exEs: 'Te voy a llamar más tarde.' },
  { reduced: 'wanna', full: 'want to', es: 'quiero / quieres', sound: 'uána', ex: 'Do you wanna grab a coffee?', exFull: 'Do you want to grab a coffee?', exEs: '¿Quieres ir por un café?' },
  { reduced: 'gotta', full: 'have got to', es: 'tengo que', sound: 'gára', ex: "I gotta go now.", exFull: 'I have got to go now.', exEs: 'Me tengo que ir ya.' },
  { reduced: 'hafta', full: 'have to', es: 'tengo que', sound: 'jáfta', ex: 'We hafta finish this today.', exFull: 'We have to finish this today.', exEs: 'Tenemos que terminar esto hoy.' },
  { reduced: 'gimme', full: 'give me', es: 'dame', sound: 'guími', ex: 'Gimme a second.', exFull: 'Give me a second.', exEs: 'Dame un segundo.' },
  { reduced: 'lemme', full: 'let me', es: 'déjame', sound: 'lémi', ex: 'Lemme see.', exFull: 'Let me see.', exEs: 'Déjame ver.' },
  { reduced: 'dunno', full: "don't know", es: 'no sé', sound: 'danóu', ex: 'I dunno what happened.', exFull: "I don't know what happened.", exEs: 'No sé qué pasó.' },
  { reduced: 'kinda', full: 'kind of', es: 'medio / un poco', sound: 'káinda', ex: "I'm kinda tired.", exFull: "I'm kind of tired.", exEs: 'Estoy medio cansado.' },
  { reduced: 'sorta', full: 'sort of', es: 'más o menos', sound: 'sórda', ex: 'It was sorta weird.', exFull: 'It was sort of weird.', exEs: 'Fue algo raro.' },
  { reduced: 'lotta', full: 'a lot of', es: 'mucho / muchos', sound: 'lára', ex: "There's a lotta traffic today.", exFull: "There's a lot of traffic today.", exEs: 'Hay mucho tráfico hoy.' },
  { reduced: 'outta', full: 'out of', es: 'fuera de / sin', sound: 'áura', ex: "We're outta milk.", exFull: "We're out of milk.", exEs: 'Nos quedamos sin leche.' },
  { reduced: 'whatcha', full: 'what are you', es: 'qué estás / qué vas', sound: 'uácha', ex: 'Whatcha doing?', exFull: 'What are you doing?', exEs: '¿Qué estás haciendo?' },
  { reduced: 'didja', full: 'did you', es: '¿(tú) ...? en pasado', sound: 'díya', ex: 'Didja see that?', exFull: 'Did you see that?', exEs: '¿Viste eso?' },
  { reduced: 'd\'you', full: 'do you', es: '¿(tú) ...?', sound: 'diú', ex: "D'you know what I mean?", exFull: 'Do you know what I mean?', exEs: '¿Sabes a qué me refiero?' },
  { reduced: 'wouldja', full: 'would you', es: '¿podrías...?', sound: 'uúya', ex: 'Wouldja help me with this?', exFull: 'Would you help me with this?', exEs: '¿Me ayudarías con esto?' },
  { reduced: 'coulda', full: 'could have', es: 'podría haber', sound: 'kúda', ex: 'You coulda told me.', exFull: 'You could have told me.', exEs: 'Me podrías haber dicho.' },
  { reduced: 'shoulda', full: 'should have', es: 'debería haber', sound: 'shúda', ex: 'I shoulda known.', exFull: 'I should have known.', exEs: 'Debí haberlo sabido.' },
  { reduced: 'woulda', full: 'would have', es: 'habría', sound: 'uúda', ex: 'I woulda come if I knew.', exFull: 'I would have come if I knew.', exEs: 'Habría venido si lo sabía.' },
  { reduced: 'ya', full: 'you', es: 'tú / te', sound: 'ya', ex: 'See ya tomorrow!', exFull: 'See you tomorrow!', exEs: '¡Nos vemos mañana!' },
  { reduced: "'cause", full: 'because', es: 'porque', sound: 'kós', ex: "I'm late 'cause of the traffic.", exFull: "I'm late because of the traffic.", exEs: 'Llego tarde por el tráfico.' },
  { reduced: 'gotcha', full: 'got you', es: 'entendido / te pillé', sound: 'gácha', ex: 'Gotcha, no problem.', exFull: 'Got you, no problem.', exEs: 'Entendido, no hay problema.' },
  { reduced: 'betcha', full: 'bet you', es: 'apuesto a que', sound: 'bécha', ex: "I betcha he's late again.", exFull: "I bet you he's late again.", exEs: 'Apuesto a que llega tarde otra vez.' },
  { reduced: 'innit', full: "isn't it", es: '¿no? (británico)', sound: 'ínit', ex: "It's cold, innit?", exFull: "It's cold, isn't it?", exEs: 'Hace frío, ¿no?' },
  { reduced: "ain't", full: "isn't / am not", es: 'no es / no estoy', sound: 'éint', ex: "That ain't true.", exFull: "That isn't true.", exEs: 'Eso no es verdad.' },
  { reduced: 'y\'all', full: 'you all', es: 'ustedes', sound: 'yól', ex: "Are y'all coming tonight?", exFull: 'Are you all coming tonight?', exEs: '¿Ustedes vienen esta noche?' },
  { reduced: 'gonna have', full: 'going to have', es: 'voy a tener', sound: 'gána jav', ex: "We're gonna have a party.", exFull: "We're going to have a party.", exEs: 'Vamos a hacer una fiesta.' },
  { reduced: 'whaddaya', full: 'what do you', es: 'qué (tú) ...', sound: 'uádaya', ex: 'Whaddaya think?', exFull: 'What do you think?', exEs: '¿Qué opinas?' },
  { reduced: 'hadda', full: 'had to', es: 'tuve que', sound: 'jáda', ex: 'I hadda work late.', exFull: 'I had to work late.', exEs: 'Tuve que trabajar hasta tarde.' },
  { reduced: 'useta', full: 'used to', es: 'solía', sound: 'iústa', ex: 'I useta live there.', exFull: 'I used to live there.', exEs: 'Yo vivía ahí.' },
  { reduced: 'tryna', full: 'trying to', es: 'tratando de', sound: 'tráina', ex: "I'm tryna sleep.", exFull: "I'm trying to sleep.", exEs: 'Estoy tratando de dormir.' },
];

const MINIMAL_PAIRS = [
  ['ship', 'barco', 'sheep', 'oveja', 'i corta / i larga'], ['live', 'vivir', 'leave', 'irse', 'i corta / i larga'], ['sit', 'sentarse', 'seat', 'asiento', 'i corta / i larga'],
  ['fill', 'llenar', 'feel', 'sentir', 'i corta / i larga'], ['bit', 'pedacito', 'beat', 'vencer', 'i corta / i larga'], ['hit', 'golpear', 'heat', 'calor', 'i corta / i larga'],
  ['full', 'lleno', 'fool', 'tonto', 'u corta / u larga'], ['pull', 'jalar', 'pool', 'piscina', 'u corta / u larga'], ['look', 'mirar', 'Luke', 'Luke (nombre)', 'u corta / u larga'],
  ['bed', 'cama', 'bad', 'malo', 'e / a abierta'], ['men', 'hombres', 'man', 'hombre', 'e / a abierta'], ['pen', 'lapicero', 'pan', 'sartén', 'e / a abierta'],
  ['cap', 'gorra', 'cup', 'taza', 'a abierta / a corta'], ['hat', 'sombrero', 'hut', 'choza', 'a abierta / a corta'], ['cat', 'gato', 'cut', 'cortar', 'a abierta / a corta'],
  ['hot', 'caliente', 'hut', 'choza', 'o / a corta'], ['walk', 'caminar', 'work', 'trabajar', 'o larga / er'], ['want', 'querer', "won't", 'no hará', 'a / ou'],
  ['three', 'tres', 'tree', 'árbol', 'th / t'], ['think', 'pensar', 'sink', 'lavadero', 'th / s'], ['thank', 'agradecer', 'tank', 'tanque', 'th / t'],
  ['they', 'ellos', 'day', 'día', 'th suave / d'], ['very', 'muy', 'berry', 'baya', 'v / b'], ['vote', 'votar', 'boat', 'bote', 'v / b'],
  ['vest', 'chaleco', 'best', 'mejor', 'v / b'], ['sheep', 'oveja', 'cheap', 'barato', 'sh / ch'], ['shoes', 'zapatos', 'choose', 'elegir', 'sh / ch'],
  ['wash', 'lavar', 'watch', 'mirar', 'sh / ch'], ['jam', 'mermelada', 'yam', 'camote', 'j / y'], ['jet', 'avión', 'yet', 'todavía', 'j / y'],
  ['rice', 'arroz', 'lice', 'piojos', 'r / l'], ['right', 'correcto', 'light', 'luz', 'r / l'], ['hear', 'oír', 'here', 'aquí', 'se escriben distinto, suenan igual'],
  ['sea', 'mar', 'see', 'ver', 'suenan igual'], ['buy', 'comprar', 'bye', 'chau', 'suenan igual'], ['eyes', 'ojos', 'ice', 'hielo', 's sonora / s sorda'],
  ['price', 'precio', 'prize', 'premio', 's sorda / z'], ['coast', 'costa', 'cost', 'costo', 'ou / o'], ['law', 'ley', 'low', 'bajo', 'o abierta / ou'],
  ['said', 'dijo', 'sad', 'triste', 'e / a abierta'], ['fun', 'diversión', 'fan', 'fan / ventilador', 'a corta / a abierta'],
];
