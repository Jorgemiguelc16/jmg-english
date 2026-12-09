'use strict';
/*
  CURSO CLÁSICO (teoría + práctica, como un libro). Nivel A1.
  Unidad: { title, goal, vocab (tema de vocabulario), theory: [secciones], practice: [ejercicios] }
  Sección: { h, p, table: { head, rows }, ex: [[inglés, español]], note }
  Ejercicios:
    ['choice', enunciado, [correcta, incorrecta, ...], explicación]
    ['gap', enunciado con ___, [respuestas aceptadas], explicación]
    ['order', 'palabras / separadas / por / barras', 'Oración correcta.']
    ['translate', 'frase en español', [traducciones aceptadas]]
    ['fix', 'oración con un error', [correcciones aceptadas], explicación]
  IMPORTANTE: agrega unidades nuevas al FINAL del nivel (los ids dependen de la posición).
*/
const CLASSIC = [];

CLASSIC.push({
  id: 'a1', name: 'A1', title: 'A1 · Principiante',
  desc: 'Las bases: el verbo to be, el presente, hablar de ti, de tu casa y de tu día.',
  units: [
    {
      title: 'El verbo to be', goal: 'Presentarte, decir de dónde eres y describir personas.', vocab: 'Familia y personas',
      theory: [
        { h: 'Forma afirmativa', p: '"To be" significa ser y estar a la vez. En inglés casi siempre se usa la forma corta (contracción) al hablar.',
          table: { head: ['Sujeto', 'Forma larga', 'Contracción'], rows: [['I', 'I am', "I'm"], ['You', 'you are', "you're"], ['He / She / It', 'he is', "he's / she's / it's"], ['We / They', 'we are', "we're / they're"]] },
          ex: [["I'm a student.", 'Soy estudiante.'], ["She's tired.", 'Ella está cansada.'], ["We're from Peru.", 'Somos de Perú.']] },
        { h: 'Negativa', p: 'Se agrega "not" después del verbo: am not, is not (isn\'t), are not (aren\'t).',
          ex: [["I'm not ready.", 'No estoy listo.'], ["He isn't at home.", 'Él no está en casa.'], ["They aren't my friends.", 'No son mis amigos.']] },
        { h: 'Preguntas y respuestas cortas', p: 'Para preguntar se invierte el orden: el verbo va antes del sujeto. Las respuestas cortas repiten el verbo.',
          ex: [['Are you a teacher?', '¿Eres profesor?'], ['Yes, I am. / No, I\'m not.', 'Sí. / No.'], ['Is she your sister?', '¿Es tu hermana?']],
          note: 'En inglés siempre hay sujeto: "Es tarde" = "It\'s late", nunca solo "Is late". Y la edad va con be: "I\'m 25", no "I have 25".' },
      ],
      practice: [
        ['choice', 'My brother ___ a doctor.', ['is', 'are', 'am'], 'He / she / it → is.'],
        ['choice', 'We ___ from Lima.', ['are', 'is', 'am'], 'We → are.'],
        ['choice', '___ you tired?', ['Are', 'Is', 'Am'], 'Pregunta con you → Are you...?'],
        ['gap', 'I ___ (not) hungry.', ["'m not", 'am not'], 'I + am not → I\'m not.'],
        ['gap', 'They ___ (not) at school today.', ["aren't", 'are not'], 'They + are not → aren\'t.'],
        ['gap', '___ your mother a teacher? Yes, she is.', ['is'], 'Pregunta con she → Is...?'],
        ['order', 'name / is / my / Jorge', 'My name is Jorge.'],
        ['translate', 'Tengo veinticinco años.', ["I'm twenty-five years old.", "I'm twenty-five.", 'I am twenty-five years old.', 'I am twenty-five.']],
        ['translate', 'Ella no está en casa.', ["She isn't at home.", "She's not at home.", 'She is not at home.']],
        ['fix', 'I have 30 years.', ["I'm 30.", 'I am 30.', "I'm 30 years old.", 'I am 30 years old.'], 'La edad se dice con be.'],
      ],
    },
    {
      title: 'Posesivos y demostrativos', goal: 'Hablar de lo que es tuyo y señalar cosas cercanas o lejanas.', vocab: 'Cosas y personas',
      theory: [
        { h: 'Adjetivos posesivos', p: 'Van antes del sustantivo y no cambian si el sustantivo es plural.',
          table: { head: ['Sujeto', 'Posesivo', 'Ejemplo'], rows: [['I', 'my', 'my car'], ['you', 'your', 'your keys'], ['he', 'his', 'his phone'], ['she', 'her', 'her bag'], ['it', 'its', 'its name'], ['we', 'our', 'our house'], ['they', 'their', 'their kids']] },
          note: 'His = de él, her = de ella. En español "su" sirve para los dos, en inglés no.' },
        { h: 'El genitivo \'s', p: 'Para decir de quién es algo se agrega \'s a la persona: "Ana\'s car" = el carro de Ana.',
          ex: [["This is my sister's room.", 'Este es el cuarto de mi hermana.'], ["Where is Tom's phone?", '¿Dónde está el celular de Tom?']] },
        { h: 'This, that, these, those', p: 'This / these para lo que está cerca; that / those para lo que está lejos. These y those son plurales.',
          table: { head: ['', 'Cerca', 'Lejos'], rows: [['Singular', 'this', 'that'], ['Plural', 'these', 'those']] },
          ex: [['This coffee is cold.', 'Este café está frío.'], ['Those shoes are expensive.', 'Esos zapatos son caros.']] },
      ],
      practice: [
        ['choice', 'Maria loves ___ dog.', ['her', 'his', 'their'], 'Maria es ella → her.'],
        ['choice', 'Carlos and his wife sold ___ house.', ['their', 'his', 'her'], 'De ellos → their.'],
        ['choice', '___ shoes over there are mine.', ['Those', 'This', 'These'], 'Plural y lejos → those.'],
        ['gap', 'Is this ___ (you) pen?', ['your'], 'You → your.'],
        ['gap', 'This is ___ (Pedro) car.', ["Pedro's"], 'El carro de Pedro → Pedro\'s car.'],
        ['gap', '___ (cerca, plural) apples are delicious.', ['these'], 'Plural y cerca → these.'],
        ['order', 'is / brother / this / my', 'This is my brother.'],
        ['translate', 'Ese es su teléfono (de él).', ["That's his phone.", 'That is his phone.']],
        ['translate', 'Estas son mis llaves.', ['These are my keys.']],
        ['fix', 'She lives with his parents.', ['She lives with her parents.'], 'De ella → her.'],
      ],
    },
    {
      title: 'Presente simple', goal: 'Hablar de tu rutina, tus gustos y cosas que siempre son verdad.', vocab: 'Acciones diarias',
      theory: [
        { h: 'Para qué se usa', p: 'El presente simple habla de hábitos, rutinas y verdades generales: lo que haces normalmente, no lo que haces ahora mismo.',
          ex: [['I work in an office.', 'Trabajo en una oficina.'], ['She drinks coffee every morning.', 'Ella toma café todas las mañanas.']] },
        { h: 'La -s de la tercera persona', p: 'Con he, she e it, el verbo lleva -s. Es el error más común de los hispanohablantes.',
          table: { head: ['Regla', 'Ejemplo'], rows: [['La mayoría: + s', 'work → works'], ['Termina en -s, -sh, -ch, -x, -o: + es', 'watch → watches, go → goes'], ['Consonante + y: y → ies', 'study → studies'], ['Irregular', 'have → has']] },
          note: 'Solo con he / she / it: "He works", pero "They work".' },
        { h: 'Expresiones de tiempo', p: 'Every day, every morning, on Mondays, at night y on weekends acompañan al presente simple.',
          ex: [['We play soccer on Saturdays.', 'Jugamos fútbol los sábados.'], ['My dad watches the news at night.', 'Mi papá ve las noticias en la noche.']] },
      ],
      practice: [
        ['choice', 'She ___ in a bank.', ['works', 'work', 'working'], 'She → verbo + s.'],
        ['choice', 'My parents ___ in Arequipa.', ['live', 'lives', 'living'], 'They → sin -s.'],
        ['choice', 'He ___ English every night.', ['studies', 'studys', 'study'], 'Consonante + y → ies.'],
        ['gap', 'My sister ___ (watch) TV every evening.', ['watches'], 'Termina en -ch → watches.'],
        ['gap', 'Tom ___ (have) two cats.', ['has'], 'Have es irregular: has.'],
        ['gap', 'The bus ___ (go) to the airport.', ['goes'], 'Go → goes.'],
        ['order', 'breakfast / at / have / I / seven', 'I have breakfast at seven.'],
        ['translate', 'Ella trabaja los sábados.', ['She works on Saturdays.', 'She works on Saturday.']],
        ['translate', 'Vivo con mis padres.', ['I live with my parents.']],
        ['fix', 'My brother play the guitar.', ['My brother plays the guitar.'], 'He → plays.'],
      ],
    },
    {
      title: 'Presente simple: negativas y preguntas', goal: 'Preguntar por la rutina de otros y decir lo que no haces.', vocab: 'Días y horas',
      theory: [
        { h: 'Negativa con don\'t / doesn\'t', p: 'Se usa don\'t (do not) o doesn\'t (does not) + verbo en forma base. Con doesn\'t, el verbo pierde la -s.',
          ex: [["I don't eat meat.", 'No como carne.'], ["She doesn't like coffee.", 'A ella no le gusta el café.']],
          note: 'Se dice "She doesn\'t like", nunca "She doesn\'t likes": la -s ya está en doesn\'t.' },
        { h: 'Preguntas con do / does', p: 'Do o does + sujeto + verbo base. Para preguntas con palabra interrogativa: Where / What / When + do / does...',
          ex: [['Do you speak English?', '¿Hablas inglés?'], ['Does he work here?', '¿Él trabaja aquí?'], ['Where do you live?', '¿Dónde vives?']] },
        { h: 'Adverbios de frecuencia', p: 'Always, usually, often, sometimes, rarely y never van antes del verbo principal, pero después de be.',
          table: { head: ['Adverbio', 'Significado'], rows: [['always', 'siempre'], ['usually', 'normalmente'], ['often', 'a menudo'], ['sometimes', 'a veces'], ['rarely', 'casi nunca'], ['never', 'nunca']] },
          ex: [['I usually get up early.', 'Normalmente me levanto temprano.'], ["He's always late.", 'Él siempre llega tarde.']] },
      ],
      practice: [
        ['choice', '___ your brother live in Lima?', ['Does', 'Do', 'Is'], 'He → Does.'],
        ['choice', 'They ___ work on Sundays.', ["don't", "doesn't", "isn't"], 'They → don\'t.'],
        ['choice', 'She ___ coffee.', ["doesn't drink", "don't drinks", "doesn't drinks"], 'Doesn\'t + verbo base.'],
        ['gap', 'Where ___ you work?', ['do'], 'You → do.'],
        ['gap', 'My dad ___ (not / like) spicy food.', ["doesn't like", 'does not like'], 'He → doesn\'t + like.'],
        ['gap', 'What time ___ the class start?', ['does'], 'The class (it) → does.'],
        ['order', 'late / am / never / I', 'I am never late.'],
        ['translate', '¿Hablas inglés?', ['Do you speak English?']],
        ['translate', 'Normalmente me levanto a las siete.', ['I usually get up at seven.', 'I usually wake up at seven.']],
        ['fix', 'He doesn\'t works on Mondays.', ["He doesn't work on Mondays."], 'Doesn\'t + verbo sin -s.'],
      ],
    },
    {
      title: 'There is / there are, a, an, some, any', goal: 'Describir tu casa, tu barrio y lo que hay en un lugar.', vocab: 'Casa',
      theory: [
        { h: 'There is / there are', p: '"Hay" se dice there is con singular y there are con plural.',
          ex: [["There's a park near my house.", 'Hay un parque cerca de mi casa.'], ['There are two bedrooms.', 'Hay dos dormitorios.']],
          note: 'Pregunta: Is there...? / Are there...? Negativa: There isn\'t... / There aren\'t...' },
        { h: 'A / an', p: 'A antes de sonido de consonante; an antes de sonido de vocal. Lo que importa es el sonido, no la letra.',
          ex: [['a car, a university', 'un carro, una universidad'], ['an apple, an hour', 'una manzana, una hora']] },
        { h: 'Some / any', p: 'Some en oraciones afirmativas; any en negativas y preguntas. Se usan con plurales y con cosas que no se cuentan.',
          ex: [['There are some eggs in the fridge.', 'Hay algunos huevos en el refri.'], ["There isn't any milk.", 'No hay nada de leche.'], ['Do you have any questions?', '¿Tienes alguna pregunta?']] },
      ],
      practice: [
        ['choice', 'There ___ three chairs in the kitchen.', ['are', 'is', 'be'], 'Plural → there are.'],
        ['choice', 'I need ___ umbrella.', ['an', 'a', 'some'], 'Umbrella empieza con sonido de vocal → an.'],
        ['choice', 'Is there ___ sugar?', ['any', 'some', 'a'], 'Pregunta → any.'],
        ['gap', 'There ___ a bank on the corner.', ['is', "'s"], 'Singular → there is.'],
        ['gap', 'We don\'t have ___ bread.', ['any'], 'Negativa → any.'],
        ['gap', 'She is ___ engineer.', ['an'], 'Engineer empieza con sonido de vocal.'],
        ['order', 'there / a / is / near / pharmacy / here', 'Is there a pharmacy near here?'],
        ['translate', 'Hay dos baños en mi casa.', ['There are two bathrooms in my house.']],
        ['translate', 'No hay leche.', ["There isn't any milk.", 'There is no milk.', "There's no milk."]],
        ['fix', 'There is two cars outside.', ['There are two cars outside.'], 'Plural → there are.'],
      ],
    },
    {
      title: 'Can, imperativos y preposiciones', goal: 'Decir lo que sabes hacer, dar instrucciones y ubicar cosas en el tiempo y el espacio.', vocab: 'Ciudad y lugares',
      theory: [
        { h: 'Can / can\'t', p: 'Can expresa habilidad y permiso. No cambia con he / she y va seguido del verbo base, sin "to".',
          ex: [['I can swim.', 'Sé nadar.'], ["She can't come today.", 'Ella no puede venir hoy.'], ['Can I sit here?', '¿Me puedo sentar aquí?']] },
        { h: 'Imperativos', p: 'Para dar órdenes o instrucciones se usa el verbo base. En negativa: Don\'t + verbo.',
          ex: [['Turn left at the corner.', 'Voltea a la izquierda en la esquina.'], ["Don't worry.", 'No te preocupes.']] },
        { h: 'In, on, at (tiempo)', p: 'Las tres significan "en", pero se usan en casos distintos.',
          table: { head: ['Preposición', 'Se usa con', 'Ejemplos'], rows: [['at', 'horas y momentos', 'at 7:00, at night'], ['on', 'días y fechas', 'on Monday, on May 3rd'], ['in', 'meses, años, partes del día', 'in July, in 2026, in the morning']] },
          note: 'Para lugares: at home / at work, in the kitchen (dentro), on the table (encima).' },
      ],
      practice: [
        ['choice', 'My son ___ play the piano.', ['can', 'cans', 'can to'], 'Can no cambia y no lleva "to".'],
        ['choice', 'The meeting is ___ Monday.', ['on', 'in', 'at'], 'Días → on.'],
        ['choice', 'I was born ___ 1999.', ['in', 'on', 'at'], 'Años → in.'],
        ['gap', 'The movie starts ___ eight o\'clock.', ['at'], 'Horas → at.'],
        ['gap', '___ (no) touch that, it\'s hot!', ["don't", 'do not'], 'Imperativo negativo → Don\'t.'],
        ['gap', 'I study ___ the evening.', ['in'], 'Partes del día → in the evening.'],
        ['order', 'you / me / help / can', 'Can you help me?'],
        ['translate', 'No sé cocinar.', ["I can't cook.", 'I cannot cook.']],
        ['translate', 'Gira a la derecha en el banco.', ['Turn right at the bank.']],
        ['fix', 'She can to speak French.', ['She can speak French.'], 'Can + verbo, sin "to".'],
      ],
    },
  ],
});
