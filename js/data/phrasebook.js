'use strict';
/*
  FRASES PARA PREGUNTAR, RESPONDER Y EMERGENCIAS
  { en, es, cat (grupo), tip (cómo responder o cuándo usarla) }
  IMPORTANTE: agrega siempre al FINAL de cada lista. Los ids dependen de la posición.
*/

/* Cómo hacer preguntas. En "tip" va cómo se responde. */
const QUESTIONS = [
  // What
  { cat: 'What · qué', en: "What's your name?", es: '¿Cómo te llamas?', tip: "Responde: My name is ... / I'm ..." },
  { cat: 'What · qué', en: 'What do you do?', es: '¿A qué te dedicas?', tip: "Responde: I'm a student. / I work in sales. No preguntan qué haces ahora, sino tu trabajo." },
  { cat: 'What · qué', en: 'What are you doing?', es: '¿Qué estás haciendo?', tip: "Responde: I'm cooking. / Nothing much." },
  { cat: 'What · qué', en: 'What time is it?', es: '¿Qué hora es?', tip: "Responde: It's three o'clock. / It's half past five." },
  { cat: 'What · qué', en: 'What does it mean?', es: '¿Qué significa?', tip: "Responde: It means ... Útil cuando no entiendes una palabra." },
  { cat: 'What · qué', en: 'What kind of music do you like?', es: '¿Qué tipo de música te gusta?', tip: "Responde: I like rock. / I'm into reggaeton. 'What kind of...' = ¿qué tipo de...?" },
  // Where
  { cat: 'Where · dónde', en: 'Where are you from?', es: '¿De dónde eres?', tip: "Responde: I'm from Peru. / I'm from Arequipa." },
  { cat: 'Where · dónde', en: 'Where do you live?', es: '¿Dónde vives?', tip: 'Responde: I live in Lima. / I live near the university.' },
  { cat: 'Where · dónde', en: 'Where is the bathroom?', es: '¿Dónde está el baño?', tip: "Responde: It's over there. / It's at the end of the hall." },
  { cat: 'Where · dónde', en: 'Where did you go?', es: '¿A dónde fuiste?', tip: 'Responde: I went to the beach. Con did, el verbo va en presente: go, no went.' },
  // When
  { cat: 'When · cuándo', en: 'When is your birthday?', es: '¿Cuándo es tu cumpleaños?', tip: "Responde: It's on May 3rd. / It's in May." },
  { cat: 'When · cuándo', en: 'When do you finish work?', es: '¿Cuándo terminas de trabajar?', tip: 'Responde: I finish at six. / Around six.' },
  { cat: 'When · cuándo', en: 'When can we meet?', es: '¿Cuándo nos podemos ver?', tip: 'Responde: How about Friday? / Any day after five.' },
  // Who
  { cat: 'Who · quién', en: 'Who is that?', es: '¿Quién es ese?', tip: "Responde: That's my cousin. / That's my boss." },
  { cat: 'Who · quién', en: 'Who do you live with?', es: '¿Con quién vives?', tip: 'Responde: I live with my parents. / I live alone.' },
  { cat: 'Who · quién', en: 'Who called you?', es: '¿Quién te llamó?', tip: "Responde: My mom did. Cuando 'who' es el que hace la acción, no se usa did." },
  // Why
  { cat: 'Why · por qué', en: 'Why are you learning English?', es: '¿Por qué estás aprendiendo inglés?', tip: 'Responde: Because I want a better job. / For my career.' },
  { cat: 'Why · por qué', en: 'Why not?', es: '¿Por qué no?', tip: "También sirve para aceptar: 'Do you want to come?' 'Why not?' = ¡claro!" },
  { cat: 'Why · por qué', en: 'Why did you leave early?', es: '¿Por qué te fuiste temprano?', tip: 'Responde: Because I was tired. / I had to work.' },
  // How
  { cat: 'How · cómo', en: 'How are you?', es: '¿Cómo estás?', tip: "Responde: I'm good, thanks. And you? / Not bad." },
  { cat: 'How · cómo', en: 'How was your weekend?', es: '¿Cómo estuvo tu fin de semana?', tip: 'Responde: It was great! / It was relaxing. I stayed home.' },
  { cat: 'How · cómo', en: 'How do you say this in English?', es: '¿Cómo se dice esto en inglés?', tip: 'Una de las preguntas más útiles para aprender. Señala algo y pregúntala.' },
  { cat: 'How · cómo', en: 'How do I get to the station?', es: '¿Cómo llego a la estación?', tip: 'Responde: Go straight and turn left. / Take bus 20.' },
  { cat: 'How · cómo', en: 'How long does it take?', es: '¿Cuánto tiempo toma?', tip: 'Responde: About twenty minutes. / It takes an hour.' },
  { cat: 'How · cómo', en: 'How old are you?', es: '¿Cuántos años tienes?', tip: "Responde: I'm twenty-two. En inglés la edad va con 'be': I am 22, nunca 'I have 22'." },
  { cat: 'How · cómo', en: 'How often do you exercise?', es: '¿Cada cuánto haces ejercicio?', tip: 'Responde: Three times a week. / Every day. / Almost never.' },
  // How much / how many
  { cat: 'How much / many · cuánto', en: 'How much is it?', es: '¿Cuánto cuesta?', tip: "Responde: It's ten dollars. / It's twenty soles." },
  { cat: 'How much / many · cuánto', en: 'How much time do we have?', es: '¿Cuánto tiempo tenemos?', tip: "'How much' para cosas que no se cuentan: time, money, water." },
  { cat: 'How much / many · cuánto', en: 'How many people are coming?', es: '¿Cuántas personas vienen?', tip: "'How many' para cosas que se cuentan: people, days, friends. Responde: About ten." },
  // Which
  { cat: 'Which · cuál', en: 'Which one do you want?', es: '¿Cuál quieres?', tip: 'Responde: This one. / The red one. / Either is fine.' },
  { cat: 'Which · cuál', en: 'Which bus goes downtown?', es: '¿Qué bus va al centro?', tip: "'Which' cuando eliges entre opciones. Responde: The number 15." },
  // Do / Does
  { cat: 'Do / Does · preguntas de sí o no', en: 'Do you like coffee?', es: '¿Te gusta el café?', tip: "Responde corto: Yes, I do. / No, I don't." },
  { cat: 'Do / Does · preguntas de sí o no', en: 'Do you speak English?', es: '¿Hablas inglés?', tip: 'Responde: Yes, a little. / I\'m learning.' },
  { cat: 'Do / Does · preguntas de sí o no', en: 'Does she work here?', es: '¿Ella trabaja aquí?', tip: "Con he / she / it se usa does. Responde: Yes, she does. / No, she doesn't." },
  { cat: 'Do / Does · preguntas de sí o no', en: 'Do you have any questions?', es: '¿Tienes alguna pregunta?', tip: 'Responde: Yes, one question. / No, everything is clear.' },
  // Did
  { cat: 'Did · preguntas en pasado', en: 'Did you sleep well?', es: '¿Dormiste bien?', tip: "Responde: Yes, I did. / No, not really." },
  { cat: 'Did · preguntas en pasado', en: 'Did you see the game?', es: '¿Viste el partido?', tip: "Responde: Yes, I did! What a game! / No, I missed it." },
  { cat: 'Did · preguntas en pasado', en: 'What did you do yesterday?', es: '¿Qué hiciste ayer?', tip: 'Responde con el verbo en pasado: I stayed home. / I went out with friends.' },
  // Are / Is
  { cat: 'Are / Is · preguntas con ser y estar', en: 'Are you ready?', es: '¿Estás listo?', tip: "Responde: Yes, I am. / Almost. / Not yet." },
  { cat: 'Are / Is · preguntas con ser y estar', en: 'Is this seat free?', es: '¿Está libre este asiento?', tip: "Responde: Yes, go ahead. / Sorry, it's taken." },
  { cat: 'Are / Is · preguntas con ser y estar', en: 'Is there a bank near here?', es: '¿Hay un banco cerca?', tip: "'Is there...?' = ¿hay...? Responde: Yes, there is one on the corner." },
  { cat: 'Are / Is · preguntas con ser y estar', en: 'Are there any tickets left?', es: '¿Quedan boletos?', tip: "Para varias cosas: 'Are there...?' Responde: Yes, a few. / No, they're sold out." },
  // Can / Could / Would
  { cat: 'Can / Could / Would · pedir con cortesía', en: 'Can you help me?', es: '¿Me puedes ayudar?', tip: 'Responde: Sure! / Of course. What do you need?' },
  { cat: 'Can / Could / Would · pedir con cortesía', en: 'Could you speak more slowly, please?', es: '¿Podría hablar más despacio, por favor?', tip: "'Could' es más amable que 'can'. Úsala con desconocidos." },
  { cat: 'Can / Could / Would · pedir con cortesía', en: 'Would you like something to drink?', es: '¿Quisieras algo de tomar?', tip: "Responde: Yes, please. A coffee would be great. / No, thanks. I'm fine." },
  { cat: 'Can / Could / Would · pedir con cortesía', en: 'Can I ask you something?', es: '¿Te puedo preguntar algo?', tip: 'Responde: Sure, go ahead.' },
  // Have you ever
  { cat: 'Have you ever · experiencias', en: 'Have you ever been to Cusco?', es: '¿Alguna vez has ido a Cusco?', tip: "Responde: Yes, I have. It's beautiful. / No, never." },
  { cat: 'Have you ever · experiencias', en: 'Have you ever tried ceviche?', es: '¿Alguna vez has probado el ceviche?', tip: "Responde: Yes, I love it! / No, I haven't. What is it?" },
  // Preguntas cortas para seguir la conversación
  { cat: 'Preguntas para seguir hablando', en: 'Really?', es: '¿En serio?', tip: 'Muestra interés y la otra persona sigue contando.' },
  { cat: 'Preguntas para seguir hablando', en: 'And then what happened?', es: '¿Y luego qué pasó?', tip: 'Perfecta cuando alguien te cuenta una historia.' },
  { cat: 'Preguntas para seguir hablando', en: "What about you?", es: '¿Y tú?', tip: 'Devuelve cualquier pregunta. Así la conversación no se corta.' },
  { cat: 'Preguntas para seguir hablando', en: 'How come?', es: '¿Y eso? ¿Cómo así?', tip: "Forma informal de 'why'. Responde explicando el motivo." },
];

/* Formas naturales de responder en una conversación */
const REPLIES = [
  // Estar de acuerdo
  { cat: 'Estar de acuerdo', en: 'Exactly.', es: 'Exacto.' },
  { cat: 'Estar de acuerdo', en: "That's true.", es: 'Es verdad.' },
  { cat: 'Estar de acuerdo', en: 'I agree with you.', es: 'Estoy de acuerdo contigo.' },
  { cat: 'Estar de acuerdo', en: 'You\'re right.', es: 'Tienes razón.' },
  { cat: 'Estar de acuerdo', en: 'Me too.', es: 'Yo también.', tip: "Para frases negativas se dice 'Me neither' (yo tampoco)." },
  { cat: 'Estar de acuerdo', en: 'Me neither.', es: 'Yo tampoco.', tip: "Responde a frases negativas: 'I don't like it.' 'Me neither.'" },
  // No estar de acuerdo con respeto
  { cat: 'No estar de acuerdo', en: "I'm not sure about that.", es: 'No estoy seguro de eso.', tip: 'Forma suave de no estar de acuerdo.' },
  { cat: 'No estar de acuerdo', en: 'I see your point, but...', es: 'Entiendo lo que dices, pero...' },
  { cat: 'No estar de acuerdo', en: "I don't think so.", es: 'No creo.' },
  { cat: 'No estar de acuerdo', en: "That's not what I meant.", es: 'No quise decir eso.' },
  // No entendí
  { cat: 'Cuando no entiendes', en: 'Sorry, I didn\'t catch that.', es: 'Perdón, no te entendí.', tip: "'Catch' aquí significa captar o entender lo que dijeron." },
  { cat: 'Cuando no entiendes', en: 'Could you say that again?', es: '¿Lo podrías repetir?' },
  { cat: 'Cuando no entiendes', en: 'What do you mean?', es: '¿Qué quieres decir?' },
  { cat: 'Cuando no entiendes', en: "Sorry, my English isn't very good.", es: 'Perdón, mi inglés no es muy bueno.', tip: 'Dila con calma. La gente suele hablarte más despacio después.' },
  { cat: 'Cuando no entiendes', en: 'Can you write it down?', es: '¿Me lo puedes escribir?' },
  { cat: 'Cuando no entiendes', en: 'How do you spell that?', es: '¿Cómo se escribe eso?' },
  // Ganar tiempo
  { cat: 'Para pensar un momento', en: 'Let me think.', es: 'Déjame pensar.' },
  { cat: 'Para pensar un momento', en: "That's a good question.", es: 'Buena pregunta.', tip: 'Te da unos segundos para pensar tu respuesta.' },
  { cat: 'Para pensar un momento', en: 'Well, it depends.', es: 'Bueno, depende.' },
  { cat: 'Para pensar un momento', en: "How can I say this...", es: 'Cómo te lo digo...' },
  // Dar tu opinión
  { cat: 'Dar tu opinión', en: 'I think it\'s a great idea.', es: 'Creo que es una gran idea.' },
  { cat: 'Dar tu opinión', en: 'In my opinion, it\'s too expensive.', es: 'En mi opinión, es demasiado caro.' },
  { cat: 'Dar tu opinión', en: 'To be honest, I didn\'t like it.', es: 'La verdad, no me gustó.' },
  { cat: 'Dar tu opinión', en: 'I prefer the first one.', es: 'Prefiero el primero.' },
  // Reaccionar
  { cat: 'Reaccionar', en: "That's awesome!", es: '¡Qué genial!' },
  { cat: 'Reaccionar', en: 'No way!', es: '¡No puede ser!' },
  { cat: 'Reaccionar', en: "I'm sorry to hear that.", es: 'Lamento escuchar eso.', tip: 'Cuando alguien te cuenta algo malo.' },
  { cat: 'Reaccionar', en: 'Good for you!', es: '¡Qué bien por ti!' },
  { cat: 'Reaccionar', en: 'That makes sense.', es: 'Tiene sentido.' },
  { cat: 'Reaccionar', en: 'Oh, I see.', es: 'Ah, ya veo.' },
  // Aceptar y rechazar
  { cat: 'Aceptar y rechazar', en: 'Sure, why not?', es: 'Claro, ¿por qué no?' },
  { cat: 'Aceptar y rechazar', en: 'Sounds good to me.', es: 'Me parece bien.' },
  { cat: 'Aceptar y rechazar', en: "I'd love to.", es: 'Me encantaría.' },
  { cat: 'Aceptar y rechazar', en: "Thanks, but I can't today.", es: 'Gracias, pero hoy no puedo.' },
  { cat: 'Aceptar y rechazar', en: 'Maybe next time.', es: 'Quizás la próxima.' },
  { cat: 'Aceptar y rechazar', en: "No, thanks. I'm good.", es: 'No, gracias. Así estoy bien.', tip: "'I'm good' aquí significa 'no necesito nada'." },
  // Agradecer y disculparse
  { cat: 'Agradecer y disculparse', en: 'Thanks a lot.', es: 'Muchas gracias.' },
  { cat: 'Agradecer y disculparse', en: "You're welcome.", es: 'De nada.' },
  { cat: 'Agradecer y disculparse', en: "Don't worry about it.", es: 'No te preocupes.' },
  { cat: 'Agradecer y disculparse', en: "I'm so sorry. It was my fault.", es: 'Lo siento mucho. Fue mi culpa.' },
  { cat: 'Agradecer y disculparse', en: 'No problem at all.', es: 'No hay ningún problema.' },
];

/* Situaciones de emergencia */
const EMERGENCY = [
  // Pedir ayuda
  { cat: 'Pedir ayuda', en: 'Help!', es: '¡Ayuda!' },
  { cat: 'Pedir ayuda', en: 'Please help me!', es: '¡Ayúdeme, por favor!' },
  { cat: 'Pedir ayuda', en: 'Call an ambulance!', es: '¡Llame a una ambulancia!' },
  { cat: 'Pedir ayuda', en: 'Call the police!', es: '¡Llame a la policía!' },
  { cat: 'Pedir ayuda', en: "It's an emergency.", es: 'Es una emergencia.' },
  { cat: 'Pedir ayuda', en: 'Is anyone a doctor?', es: '¿Alguien es médico?' },
  { cat: 'Pedir ayuda', en: 'Fire! Get out of the building!', es: '¡Fuego! ¡Salgan del edificio!' },
  // Salud
  { cat: 'Salud', en: 'I need a doctor.', es: 'Necesito un médico.' },
  { cat: 'Salud', en: "I don't feel well.", es: 'No me siento bien.' },
  { cat: 'Salud', en: "I can't breathe.", es: 'No puedo respirar.' },
  { cat: 'Salud', en: 'I have a pain in my chest.', es: 'Tengo un dolor en el pecho.' },
  { cat: 'Salud', en: "I'm allergic to penicillin.", es: 'Soy alérgico a la penicilina.', tip: "Cambia 'penicillin' por lo que te dé alergia: peanuts (maní), seafood (mariscos)." },
  { cat: 'Salud', en: 'He fainted.', es: 'Se desmayó.' },
  { cat: 'Salud', en: "She's bleeding.", es: 'Ella está sangrando.' },
  { cat: 'Salud', en: 'I think my arm is broken.', es: 'Creo que tengo el brazo roto.' },
  { cat: 'Salud', en: 'Where is the nearest hospital?', es: '¿Dónde está el hospital más cercano?' },
  { cat: 'Salud', en: 'I take medicine for diabetes.', es: 'Tomo medicina para la diabetes.' },
  // Farmacia
  { cat: 'Farmacia', en: 'I need something for a headache.', es: 'Necesito algo para el dolor de cabeza.' },
  { cat: 'Farmacia', en: 'Do I need a prescription?', es: '¿Necesito receta?' },
  { cat: 'Farmacia', en: 'How many times a day should I take it?', es: '¿Cuántas veces al día lo tomo?' },
  // Policía y robos
  { cat: 'Policía y robos', en: 'Someone stole my wallet.', es: 'Alguien me robó la billetera.' },
  { cat: 'Policía y robos', en: 'My phone was stolen.', es: 'Me robaron el celular.' },
  { cat: 'Policía y robos', en: 'I want to report a robbery.', es: 'Quiero denunciar un robo.' },
  { cat: 'Policía y robos', en: 'He ran that way.', es: 'Corrió por allá.' },
  { cat: 'Policía y robos', en: 'He was tall, with a black jacket.', es: 'Era alto, con una casaca negra.' },
  { cat: 'Policía y robos', en: 'I need a police report for my insurance.', es: 'Necesito una denuncia policial para mi seguro.' },
  // Perdido
  { cat: 'Si te pierdes', en: "I'm lost.", es: 'Estoy perdido.' },
  { cat: 'Si te pierdes', en: 'Can you show me where we are on the map?', es: '¿Me puede mostrar en el mapa dónde estamos?' },
  { cat: 'Si te pierdes', en: "I can't find my hotel.", es: 'No encuentro mi hotel.' },
  { cat: 'Si te pierdes', en: 'I lost my passport.', es: 'Perdí mi pasaporte.' },
  { cat: 'Si te pierdes', en: 'Where is the embassy?', es: '¿Dónde está la embajada?' },
  { cat: 'Si te pierdes', en: "I can't find my friend.", es: 'No encuentro a mi amigo.' },
  // Accidentes y problemas
  { cat: 'Accidentes y problemas', en: 'There was an accident.', es: 'Hubo un accidente.' },
  { cat: 'Accidentes y problemas', en: 'Is everyone okay?', es: '¿Están todos bien?' },
  { cat: 'Accidentes y problemas', en: "Don't move. Help is coming.", es: 'No se mueva. Ya viene la ayuda.' },
  { cat: 'Accidentes y problemas', en: 'My car broke down.', es: 'Mi carro se malogró.' },
  { cat: 'Accidentes y problemas', en: 'I smell gas.', es: 'Huele a gas.' },
  { cat: 'Accidentes y problemas', en: "I'm locked out.", es: 'Me quedé afuera sin llaves.' },
  { cat: 'Accidentes y problemas', en: 'Can I use your phone? Mine is dead.', es: '¿Puedo usar su teléfono? El mío no tiene batería.' },
  // Dar datos
  { cat: 'Dar tus datos', en: 'My address is 25 Garden Street.', es: 'Mi dirección es calle Garden 25.', tip: 'En inglés el número va antes del nombre de la calle.' },
  { cat: 'Dar tus datos', en: 'My phone number is 987 654 321.', es: 'Mi número es 987 654 321.', tip: "Los números se dicen uno por uno. El 0 se dice 'zero' u 'oh'." },
  { cat: 'Dar tus datos', en: "I'm staying at the Central Hotel, room 204.", es: 'Me estoy quedando en el Hotel Central, habitación 204.' },
];
