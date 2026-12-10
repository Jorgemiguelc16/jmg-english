'use strict';
/*
  EJEMPLOS EXTRA DE LA TEORÍA del curso clásico.
  Clave: 'nivel-unidad' (ej. 'a1-1'). Valor: una lista por sección, en el mismo orden que la teoría.
  Se agregan después de los ejemplos que ya trae cada sección.
*/
const CLASSIC_EXTRA_EXAMPLES = {
  'a1-1': [
    [["You're my best friend.", 'Eres mi mejor amigo.'], ["It's very cold today.", 'Hoy hace mucho frío.'], ["They're at the office.", 'Están en la oficina.']],
    [["We aren't late.", 'No llegamos tarde.'], ["It isn't expensive.", 'No es caro.'], ["You aren't alone.", 'No estás solo.']],
    [['Is it far from here?', '¿Está lejos de aquí?'], ['Are they your parents? Yes, they are.', '¿Son tus padres? Sí.'], ['Where are you from?', '¿De dónde eres?']],
  ],
  'a1-2': [
    [['Their house is very big.', 'Su casa (de ellos) es muy grande.'], ['Our teacher is from London.', 'Nuestro profesor es de Londres.'], ['The dog is eating its food.', 'El perro está comiendo su comida.']],
    [["My parents' car is blue.", 'El carro de mis padres es azul.'], ["It's my friend's birthday today.", 'Hoy es el cumpleaños de mi amigo.'], ["Is this Maria's bag?", '¿Esta es la bolsa de María?']],
    [['That restaurant is very good.', 'Ese restaurante es muy bueno.'], ['These are my friends.', 'Estos son mis amigos.'], ['Who are those people?', '¿Quiénes son esas personas?']],
  ],
  'a1-3': [
    [['We live in an apartment.', 'Vivimos en un departamento.'], ['The sun rises in the east.', 'El sol sale por el este.'], ['I like rock music.', 'Me gusta la música rock.']],
    [['She goes to the gym every day.', 'Ella va al gimnasio todos los días.'], ['My dad fixes cars.', 'Mi papá arregla carros.'], ['He has breakfast at seven.', 'Él toma desayuno a las siete.']],
    [['I call my mom every night.', 'Llamo a mi mamá todas las noches.'], ['They travel on weekends.', 'Viajan los fines de semana.'], ['She studies in the morning.', 'Ella estudia en la mañana.']],
  ],
  'a1-4': [
    [["We don't have time.", 'No tenemos tiempo.'], ["He doesn't speak French.", 'Él no habla francés.'], ["My phone doesn't work.", 'Mi celular no funciona.']],
    [['Does she like pizza?', '¿A ella le gusta la pizza?'], ['What do you do on Sundays?', '¿Qué haces los domingos?'], ['When does the store open?', '¿Cuándo abre la tienda?']],
    [['We often eat out on Fridays.', 'A menudo comemos fuera los viernes.'], ['She sometimes works at home.', 'A veces ella trabaja desde casa.'], ['I never drink coffee at night.', 'Nunca tomo café de noche.']],
  ],
  'a1-5': [
    [['There are a lot of people here.', 'Hay mucha gente aquí.'], ["There isn't a bank near here.", 'No hay un banco cerca de aquí.'], ['Are there any good restaurants?', '¿Hay buenos restaurantes?']],
    [['an orange and a banana', 'una naranja y un plátano'], ['an interesting book', 'un libro interesante'], ['a European city', 'una ciudad europea']],
    [['I need some help.', 'Necesito ayuda.'], ['Are there any tickets left?', '¿Quedan boletos?'], ["We don't have any plans.", 'No tenemos ningún plan.']],
  ],
  'a1-6': [
    [['Can you speak English?', '¿Sabes hablar inglés?'], ["I can't find my keys.", 'No encuentro mis llaves.'], ['Can I pay by card?', '¿Puedo pagar con tarjeta?']],
    [['Please sit down.', 'Siéntate, por favor.'], ['Call me when you arrive.', 'Llámame cuando llegues.'], ["Don't be late.", 'No llegues tarde.']],
    [['I get up at six on weekdays.', 'Me levanto a las seis entre semana.'], ['My birthday is on June 5th.', 'Mi cumpleaños es el 5 de junio.'], ["We're going to Cusco in August.", 'Vamos a Cusco en agosto.']],
  ],
  'a2-1': [
    [["Please be quiet. I'm working.", 'Silencio, por favor. Estoy trabajando.'], ["We're waiting for the bus.", 'Estamos esperando el bus.'], ['Is it raining?', '¿Está lloviendo?']],
    [['stop → stopping', 'parar → parando'], ['write → writing', 'escribir → escribiendo'], ['play → playing', 'jugar → jugando']],
    [['He usually takes the bus, but today he is walking.', 'Normalmente toma el bus, pero hoy camina.'], ["We're having dinner with my parents tonight.", 'Esta noche cenamos con mis padres.'], ['I love this song.', 'Me encanta esta canción.']],
  ],
  'a2-2': [
    [['I was very tired yesterday.', 'Ayer estaba muy cansado.'], ['The tickets were expensive.', 'Los boletos estaban caros.'], ["She wasn't at the meeting.", 'Ella no estaba en la reunión.']],
    [['Was it a good movie?', '¿Fue una buena película?'], ['There were many people at the concert.', 'Había mucha gente en el concierto.'], ['Why were you so happy?', '¿Por qué estabas tan feliz?']],
  ],
  'a2-3': [
    [['We watched a series last night.', 'Anoche vimos una serie.'], ['They stopped at a gas station.', 'Pararon en un grifo.'], ['I cooked dinner for my family.', 'Cociné la cena para mi familia.']],
    [['I made a cake for her birthday.', 'Hice una torta para su cumpleaños.'], ['We got home very late.', 'Llegamos a casa muy tarde.'], ['She saw her friends at the mall.', 'Ella vio a sus amigos en el centro comercial.']],
    [['I started this job two months ago.', 'Empecé este trabajo hace dos meses.'], ['We met in 2019.', 'Nos conocimos en 2019.'], ['She called me last night.', 'Ella me llamó anoche.']],
  ],
  'a2-4': [
    [["We didn't have enough time.", 'No tuvimos suficiente tiempo.'], ["He didn't come to class.", 'Él no vino a clase.'], ["I didn't know that.", 'No sabía eso.']],
    [['When did you arrive?', '¿Cuándo llegaste?'], ['Did they like the food?', '¿Les gustó la comida?'], ['How did you meet?', '¿Cómo se conocieron?']],
    [['Did you sleep well? Yes, I did.', '¿Dormiste bien? Sí.'], ["Did she pass the exam? No, she didn't.", '¿Aprobó el examen? No.']],
  ],
  'a2-5': [
    [["We're going to move next year.", 'Nos vamos a mudar el próximo año.'], ['She is going to have a baby.', 'Ella va a tener un bebé.'], ['Be careful! You are going to fall.', '¡Cuidado! Te vas a caer.']],
    [["It's late. I'll take a taxi.", 'Es tarde. Voy a tomar un taxi.'], ["I'll send you the photos tonight.", 'Te mando las fotos esta noche.'], ["Don't worry, it won't take long.", 'No te preocupes, no va a tardar.']],
    [["I'm going to study medicine. (plan)", 'Voy a estudiar medicina. (plan)'], ["The phone is ringing. I'll answer it. (decisión ahora)", 'Suena el teléfono. Yo contesto. (decisión ahora)']],
  ],
  'a2-6': [
    [['My new phone is better than the old one.', 'Mi celular nuevo es mejor que el viejo.'], ['Buses are cheaper than taxis.', 'Los buses son más baratos que los taxis.'], ['This exam was more difficult than the last one.', 'Este examen fue más difícil que el anterior.']],
    [['Mount Everest is the highest mountain in the world.', 'El Everest es la montaña más alta del mundo.'], ["That was the worst day of my life.", 'Ese fue el peor día de mi vida.'], ['She is the youngest in her family.', 'Ella es la menor de su familia.']],
    [['My English is getting better.', 'Mi inglés está mejorando.'], ['Today is worse than yesterday.', 'Hoy está peor que ayer.'], ["It's the easiest way to learn.", 'Es la forma más fácil de aprender.']],
  ],
  'b1-1': [
    [['I have finished my homework.', 'He terminado mi tarea.'], ['She has lost her keys.', 'Ella ha perdido sus llaves.'], ['They have bought a new car.', 'Han comprado un carro nuevo.']],
    [['Have you ever ridden a horse?', '¿Alguna vez has montado a caballo?'], ["She's never been on a plane.", 'Ella nunca ha subido a un avión.'], ["We've seen that movie three times.", 'Hemos visto esa película tres veces.']],
    [["Have you finished yet? Not yet.", '¿Ya terminaste? Todavía no.'], ["I've already called him.", 'Ya lo llamé.'], ["They've just got married.", 'Acaban de casarse.']],
  ],
  'b1-2': [
    [['I went to Mexico in 2018.', 'Fui a México en 2018.'], ["I've been to Mexico twice.", 'He ido a México dos veces.'], ["She's broken her arm, so she can't write.", 'Se ha roto el brazo, así que no puede escribir.']],
    [["I haven't seen him for a long time.", 'No lo veo desde hace mucho tiempo.'], ["We've been friends since school.", 'Somos amigos desde el colegio.'], ["It's rained since Monday.", 'Ha llovido desde el lunes.']],
    [['How long have you known her?', '¿Hace cuánto la conoces?'], ['How long have they been married?', '¿Cuánto tiempo llevan casados?']],
  ],
  'b1-3': [
    [['It was raining all night.', 'Estuvo lloviendo toda la noche.'], ['What were you thinking?', '¿En qué estabas pensando?'], ["We weren't listening.", 'No estábamos escuchando.']],
    [['I was cooking when the lights went out.', 'Estaba cocinando cuando se fue la luz.'], ['While we were driving, we saw an accident.', 'Mientras manejábamos, vimos un accidente.'], ['She was sleeping when I got home.', 'Ella estaba durmiendo cuando llegué a casa.']],
  ],
  'b1-4': [
    [['We have to be there at nine.', 'Tenemos que estar ahí a las nueve.'], ['She has to wear a uniform.', 'Ella tiene que usar uniforme.'], ['I must remember to call my mom.', 'Debo acordarme de llamar a mi mamá.']],
    [["You don't have to bring anything.", 'No hace falta que traigas nada.'], ["You mustn't park here.", 'No puedes estacionar aquí.'], ["We don't have to work tomorrow.", 'Mañana no tenemos que trabajar.']],
    [['You should drink more water.', 'Deberías tomar más agua.'], ['Should I call her?', '¿Debería llamarla?'], ["We shouldn't spend so much money.", 'No deberíamos gastar tanto dinero.']],
  ],
  'b1-5': [
    [["If you need help, I'll be here.", 'Si necesitas ayuda, aquí estaré.'], ["If we don't hurry, we'll miss the train.", 'Si no nos apuramos, perderemos el tren.'], ["She'll be angry if you don't call her.", 'Se enojará si no la llamas.']],
    [["I'll buy it if it's on sale.", 'Lo compraré si está en oferta.'], ["If I see him, I'll tell him.", 'Si lo veo, le diré.']],
    [["I'll call you as soon as I land.", 'Te llamo apenas aterrice.'], ["When I finish, I'll help you.", 'Cuando termine, te ayudo.'], ["You won't pass unless you study.", 'No vas a aprobar a menos que estudies.']],
  ],
  'b1-6': [
    [['I need some information.', 'Necesito información.'], ['Can you give me some advice?', '¿Me puedes dar un consejo?'], ['We bought some new furniture.', 'Compramos muebles nuevos.']],
    [["There isn't much traffic today.", 'Hoy no hay mucho tráfico.'], ['How much does it cost?', '¿Cuánto cuesta?'], ['She has a lot of friends.', 'Ella tiene muchos amigos.']],
    [['We have a little time before the movie.', 'Tenemos un poco de tiempo antes de la película.'], ['A few people came to the meeting.', 'Algunas personas vinieron a la reunión.'], ['I speak a little English.', 'Hablo un poco de inglés.']],
  ],
  'b2-1': [
    [["If I lived near the beach, I'd go every day.", 'Si viviera cerca de la playa, iría todos los días.'], ['What would you do if you were the president?', '¿Qué harías si fueras el presidente?'], ["If she had a car, she wouldn't take the bus.", 'Si ella tuviera carro, no tomaría el bus.']],
    [["If I were you, I wouldn't worry.", 'Yo que tú, no me preocuparía.'], ["If I were you, I'd apologize.", 'Yo que tú, pediría disculpas.']],
    [["I wish I lived closer to my family.", 'Ojalá viviera más cerca de mi familia.'], ['I wish I could sing.', 'Ojalá supiera cantar.'], ["She wishes she didn't have to work today.", 'Ella desearía no tener que trabajar hoy.']],
  ],
  'b2-2': [
    [['The windows are cleaned every week.', 'Las ventanas se limpian cada semana.'], ['The meeting was cancelled.', 'La reunión fue cancelada.'], ['Your order has been sent.', 'Tu pedido ha sido enviado.']],
    [['The book was written by Gabriel García Márquez.', 'El libro fue escrito por Gabriel García Márquez.'], ['The thief was caught by the police.', 'El ladrón fue atrapado por la policía.'], ['Breakfast is served from seven to ten.', 'El desayuno se sirve de siete a diez.']],
  ],
  'b2-3': [
    [['"We are busy." → They said they were busy.', '"Estamos ocupados." → Dijeron que estaban ocupados.'], ['"I have finished." → She said she had finished.', '"He terminado." → Dijo que había terminado.'], ['"I will be there." → He said he would be there.', '"Estaré ahí." → Dijo que estaría ahí.']],
    [['She told us to wait.', 'Nos dijo que esperáramos.'], ['He said it was too late.', 'Dijo que era demasiado tarde.'], ['Tell me what happened.', 'Cuéntame qué pasó.']],
    [['He asked me what time it was.', 'Me preguntó qué hora era.'], ['She asked if I could help her.', 'Me preguntó si podía ayudarla.'], ['They asked where the station was.', 'Preguntaron dónde estaba la estación.']],
  ],
  'b2-4': [
    [["She's the teacher who helped me most.", 'Es la profesora que más me ayudó.'], ['This is the phone which I told you about.', 'Este es el celular del que te hablé.'], ["That's the café where we met.", 'Ese es el café donde nos conocimos.'], ['I met a woman whose son lives in Lima.', 'Conocí a una señora cuyo hijo vive en Lima.']],
    [['The movie (that) we watched was great.', 'La película que vimos era genial.'], ['The people (who) I work with are friendly.', 'La gente con la que trabajo es amable.']],
  ],
  'b2-5': [
    [["We've been living here since 2020.", 'Vivimos aquí desde 2020.'], ["You look tired. Have you been running?", 'Te ves cansado. ¿Has estado corriendo?'], ["It's been snowing all day.", 'Ha estado nevando todo el día.']],
    [["She had never seen the sea before that trip.", 'Ella nunca había visto el mar antes de ese viaje.'], ['By the time we arrived, the party had finished.', 'Cuando llegamos, la fiesta ya había terminado.'], ['I knew him because we had studied together.', 'Lo conocía porque habíamos estudiado juntos.']],
  ],
  'b2-6': [
    [['I finished working at six.', 'Terminé de trabajar a las seis.'], ['She avoids eating sugar.', 'Ella evita comer azúcar.'], ["I'm good at cooking.", 'Soy bueno cocinando.']],
    [['I hope to see you soon.', 'Espero verte pronto.'], ['We plan to travel in July.', 'Planeamos viajar en julio.'], ['He promised to call me.', 'Prometió llamarme.']],
    [["I'll never forget meeting you.", 'Nunca olvidaré haberte conocido.'], ["Don't forget to lock the door.", 'No olvides cerrar la puerta con llave.'], ['We stopped to buy some water.', 'Paramos para comprar agua.']],
  ],
};
