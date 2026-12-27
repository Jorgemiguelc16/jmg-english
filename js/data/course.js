'use strict';
/*
  PLAN DEL CURSO: niveles → unidades → lecciones.
  Las lecciones usan el contenido que ya existe (no lo copian):
    { type: 'vocab', cats: [...] }                     palabras de esos temas de vocabulario
    { type: 'phrases', col, cats | topic | range }     frases de una colección (filtradas)
    { type: 'reading', id }                            una lectura
    { type: 'scenes', ids: [...] }                     conversaciones
    { type: 'review' }                                 repaso final de la unidad
  IMPORTANTE: agrega unidades nuevas al FINAL de cada nivel (los ids dependen de la posición).
*/
const INT = 'intermediate';
const ADV = 'advanced';

const COURSE = [
  {
    id: 'int', name: 'Intermedio', title: 'Nivel Intermedio',
    desc: 'Frases que se usan todos los días en situaciones reales: emociones, amigos, trabajo y emergencias.',
    units: [
      { title: 'Buenas noticias y gratitud', desc: 'Compartir alegrías, felicitar a alguien y agradecer con naturalidad.',
        lessons: [
          { type: 'vocab', cats: ['Emociones'] },
          { type: 'phrases', col: INT, cats: ['Alegría y buenas noticias'] },
          { type: 'phrases', col: INT, cats: ['Agradecer y halagar'] },
          { type: 'reading', id: 'rd-12' },
          { type: 'scenes', ids: ['s-10', 's-14'] },
          { type: 'review' },
        ] },
      { title: 'Momentos difíciles', desc: 'Hablar de cómo te sientes, consolar a alguien y dar ánimo.',
        lessons: [
          { type: 'vocab', cats: ['Familia y personas'] },
          { type: 'phrases', col: INT, cats: ['Tristeza y consolar'] },
          { type: 'phrases', col: INT, cats: ['Animar y motivar'] },
          { type: 'reading', id: 'rd-2' },
          { type: 'scenes', ids: ['s-4', 's-8'] },
          { type: 'review' },
        ] },
      { title: 'Conflictos y disculpas', desc: 'Expresar enojo sin perder el respeto, pedir perdón y arreglar las cosas.',
        lessons: [
          { type: 'vocab', cats: ['Cómo es / cómo estás'] },
          { type: 'phrases', col: INT, cats: ['Enojo y frustración'] },
          { type: 'phrases', col: INT, cats: ['Disculpas y perdón'] },
          { type: 'reading', id: 'rd-5' },
          { type: 'scenes', ids: ['s-20', 's-13'] },
          { type: 'review' },
        ] },
      { title: 'Estrés, nervios y salud', desc: 'Decir que estás cansado o nervioso y describir cómo te sientes físicamente.',
        lessons: [
          { type: 'vocab', cats: ['Cuerpo y salud'] },
          { type: 'phrases', col: INT, cats: ['Estrés y cansancio'] },
          { type: 'phrases', col: INT, cats: ['Miedo y nervios'] },
          { type: 'reading', id: 'rd-11' },
          { type: 'scenes', ids: ['s-21', 's-42'] },
          { type: 'review' },
        ] },
      { title: 'Vida social y planes', desc: 'Conversar con amigos, hacer bromas, invitar y organizar salidas.',
        lessons: [
          { type: 'vocab', cats: ['Días y horas'] },
          { type: 'phrases', col: INT, cats: ['Con amigos y bromas'] },
          { type: 'phrases', col: INT, cats: ['Planes e invitaciones'] },
          { type: 'reading', id: 'rd-7' },
          { type: 'scenes', ids: ['s-11', 's-12'] },
          { type: 'review' },
        ] },
      { title: 'Sorpresas y opiniones', desc: 'Reaccionar ante noticias, dar tu opinión y discutir con respeto.',
        lessons: [
          { type: 'vocab', cats: ['Tiempo y conectores'] },
          { type: 'phrases', col: INT, cats: ['Sorpresa'] },
          { type: 'phrases', col: INT, cats: ['Opinar y discutir'] },
          { type: 'reading', id: 'rd-6' },
          { type: 'scenes', ids: ['s-17', 's-19'] },
          { type: 'review' },
        ] },
      { title: 'Trabajo y servicios', desc: 'Comunicarte en el trabajo, pedir ayuda y hacer un reclamo.',
        lessons: [
          { type: 'vocab', cats: ['Trabajo y estudio'] },
          { type: 'vocab', cats: ['Dinero y compras'] },
          { type: 'phrases', col: INT, cats: ['En el trabajo'] },
          { type: 'phrases', col: INT, cats: ['Quejarse y reclamar'] },
          { type: 'reading', id: 'rd-8' },
          { type: 'scenes', ids: ['s-24', 's-26'] },
          { type: 'review' },
        ] },
      { title: 'Relaciones y decisiones', desc: 'Hablar de cariño y relaciones, y expresar dudas o indiferencia.',
        lessons: [
          { type: 'vocab', cats: ['Tecnología'] },
          { type: 'phrases', col: INT, cats: ['Cariño y relaciones'] },
          { type: 'phrases', col: INT, cats: ['Indiferencia y dudas'] },
          { type: 'reading', id: 'rd-3' },
          { type: 'scenes', ids: ['s-15', 's-9'] },
          { type: 'review' },
        ] },
      { title: 'Emergencias', desc: 'Pedir ayuda, explicar un problema de salud, denunciar un robo o encontrar el camino.',
        lessons: [
          { type: 'vocab', cats: ['Ciudad y lugares'] },
          { type: 'phrases', col: 'emergency', cats: ['Pedir ayuda', 'Salud', 'Farmacia'], title: 'Pedir ayuda y salud' },
          { type: 'phrases', col: 'emergency', cats: ['Policía y robos', 'Si te pierdes', 'Accidentes y problemas', 'Dar tus datos'], title: 'Robos, accidentes y si te pierdes' },
          { type: 'reading', id: 'rd-10' },
          { type: 'scenes', ids: ['s-41', 's-43', 's-44'] },
          { type: 'scenes', ids: ['s-45', 's-46', 's-47', 's-48'] },
          { type: 'review' },
        ] },
      { title: 'Viajes y hoteles', desc: 'Moverte en el aeropuerto, registrarte en un hotel y pedir ayuda de viaje.',
        lessons: [
          { type: 'vocab', cats: ['Viajes y hotel'] },
          { type: 'phrases', col: INT, cats: ['Viajes y hoteles'] },
          { type: 'reading', id: 'rd-18' },
          { type: 'scenes', ids: ['s-50', 's-51'] },
          { type: 'review' },
        ] },
      { title: 'Restaurantes y compras', desc: 'Pedir en un restaurante, hacer cambios en una tienda y pagar.',
        lessons: [
          { type: 'vocab', cats: ['En el restaurante'] },
          { type: 'phrases', col: INT, cats: ['Restaurantes y comida'] },
          { type: 'phrases', col: INT, cats: ['Compras y servicios'] },
          { type: 'reading', id: 'rd-17' },
          { type: 'scenes', ids: ['s-49', 's-52'] },
          { type: 'review' },
        ] },
      { title: 'Salud y bienestar', desc: 'Explicar cómo te sientes, ir al médico y hablar de deporte y tiempo libre.',
        lessons: [
          { type: 'vocab', cats: ['Deportes y tiempo libre'] },
          { type: 'phrases', col: INT, cats: ['Salud y médico'] },
          { type: 'reading', id: 'rd-16' },
          { type: 'review' },
        ] },
      { title: 'Vida profesional', desc: 'Pedir un aumento, hacer llamadas de trabajo y describir cómo eres.',
        lessons: [
          { type: 'vocab', cats: ['Personalidad'] },
          { type: 'vocab', cats: ['Phrasal verbs'] },
          { type: 'reading', id: 'rd-13' },
          { type: 'scenes', ids: ['s-55', 's-56'] },
          { type: 'review' },
        ] },
    ],
  },
  {
    id: 'adv', name: 'Avanzado', title: 'Nivel Avanzado',
    desc: 'Expresiones y modismos que usan los nativos, para sonar natural en cada situación.',
    units: [
      { title: 'Celebrar y agradecer', desc: 'Expresiones para celebrar, felicitar y agradecer como un nativo.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Alegría y buenas noticias'] },
          { type: 'phrases', col: ADV, cats: ['Agradecer y halagar'] },
          { type: 'scenes', ids: ['s-32'] },
          { type: 'review' },
        ] },
      { title: 'Consolar y motivar', desc: 'Acompañar a alguien en un mal momento y levantarle el ánimo.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Tristeza y consolar'] },
          { type: 'phrases', col: ADV, cats: ['Animar y motivar'] },
          { type: 'scenes', ids: ['s-35'] },
          { type: 'review' },
        ] },
      { title: 'Discusiones y disculpas', desc: 'Poner límites, decir que algo te molesta y reconciliarte.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Enojo y frustración'] },
          { type: 'phrases', col: ADV, cats: ['Disculpas y perdón'] },
          { type: 'scenes', ids: ['s-29'] },
          { type: 'review' },
        ] },
      { title: 'Presión y nervios', desc: 'Hablar del estrés, la presión y los nervios con expresiones naturales.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Estrés y cansancio'] },
          { type: 'phrases', col: ADV, cats: ['Miedo y nervios'] },
          { type: 'scenes', ids: ['s-28'] },
          { type: 'review' },
        ] },
      { title: 'Amigos y planes', desc: 'Bromear, invitar, aceptar y cancelar planes como lo hace un nativo.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Con amigos y bromas'] },
          { type: 'phrases', col: ADV, cats: ['Planes e invitaciones'] },
          { type: 'scenes', ids: ['s-31', 's-37'] },
          { type: 'review' },
        ] },
      { title: 'Sorpresa y debate', desc: 'Reaccionar con fuerza y defender tu punto de vista.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Sorpresa'] },
          { type: 'phrases', col: ADV, cats: ['Opinar y discutir'] },
          { type: 'scenes', ids: ['s-16'] },
          { type: 'review' },
        ] },
      { title: 'Trabajo y reclamos', desc: 'El inglés de oficina y cómo reclamar con firmeza.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['En el trabajo'] },
          { type: 'phrases', col: ADV, cats: ['Quejarse y reclamar'] },
          { type: 'scenes', ids: ['s-39', 's-36'] },
          { type: 'review' },
        ] },
      { title: 'Relaciones y decisiones', desc: 'Hablar de relaciones y de lo que te importa (o no).',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Cariño y relaciones'] },
          { type: 'phrases', col: ADV, cats: ['Indiferencia y dudas'] },
          { type: 'scenes', ids: ['s-30'] },
          { type: 'review' },
        ] },
      { title: 'Inglés británico', desc: 'Las expresiones, palabras y sonidos del inglés de Reino Unido.',
        lessons: [
          { type: 'phrases', col: 'british', range: [0, 22], title: 'Expresiones británicas' },
          { type: 'phrases', col: 'british', range: [22, 44], title: 'Palabras y sonidos británicos' },
          { type: 'scenes', ids: ['s-33', 's-34'] },
          { type: 'scenes', ids: ['s-38', 's-40'] },
          { type: 'review' },
        ] },
      { title: 'Viajar y comer como nativo', desc: 'Expresiones naturales para viajes, hoteles y restaurantes.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Viajes y hoteles'] },
          { type: 'phrases', col: ADV, cats: ['Restaurantes y comida'] },
          { type: 'scenes', ids: ['s-53'] },
          { type: 'review' },
        ] },
      { title: 'Compras, servicios y salud', desc: 'Regatear, reclamar un servicio y hablar de tu salud con naturalidad.',
        lessons: [
          { type: 'phrases', col: ADV, cats: ['Compras y servicios'] },
          { type: 'phrases', col: ADV, cats: ['Salud y médico'] },
          { type: 'reading', id: 'rd-20' },
          { type: 'review' },
        ] },
    ],
  },
  {
    id: 'base', name: 'Fundamentos', title: 'Fundamentos',
    desc: 'Repaso de lo básico: preguntas, respuestas y la vida diaria. Marca como sabido lo que ya dominas.',
    units: [
      { title: 'Preguntar y responder', desc: 'Todos los tipos de preguntas y las respuestas más naturales.',
        lessons: [
          { type: 'phrases', col: 'questions' },
          { type: 'phrases', col: 'replies' },
          { type: 'scenes', ids: ['s-2', 's-6'] },
          { type: 'review' },
        ] },
      { title: 'Vida diaria', desc: 'Saludar, conversar y contar lo que haces cada día.',
        lessons: [
          { type: 'vocab', cats: ['Verbos'] },
          { type: 'vocab', cats: ['Acciones diarias'] },
          { type: 'phrases', col: 'conv', topic: 't1' },
          { type: 'phrases', col: 'conv', topic: 't3' },
          { type: 'reading', id: 'rd-1' },
          { type: 'scenes', ids: ['s-1', 's-3', 's-5'] },
          { type: 'review' },
        ] },
      { title: 'Comer, comprar y moverse', desc: 'Restaurantes, tiendas, direcciones y transporte.',
        lessons: [
          { type: 'vocab', cats: ['Comida y bebida'] },
          { type: 'vocab', cats: ['Ropa'] },
          { type: 'vocab', cats: ['Transporte y viajes'] },
          { type: 'phrases', col: 'conv', topic: 't4' },
          { type: 'phrases', col: 'conv', topic: 't5' },
          { type: 'phrases', col: 'conv', topic: 't6' },
          { type: 'reading', id: 'rd-4' },
          { type: 'scenes', ids: ['s-7', 's-18'] },
          { type: 'review' },
        ] },
      { title: 'Sonar natural', desc: 'Sentimientos, opiniones, phrasal verbs y frases que usan los nativos.',
        lessons: [
          { type: 'vocab', cats: ['Casa', 'Clima y naturaleza'] },
          { type: 'phrases', col: 'conv', topic: 't8' },
          { type: 'phrases', col: 'conv', topic: 't11' },
          { type: 'phrases', col: 'conv', topic: 't12' },
          { type: 'reading', id: 'rd-9' },
          { type: 'scenes', ids: ['s-22', 's-23', 's-25', 's-27'] },
          { type: 'review' },
        ] },
      { title: 'Ocio, series y citas', desc: 'Hablar de tus series, tu música, tus planes y conocer a alguien.',
        lessons: [
          { type: 'vocab', cats: ['Música, cine y series'] },
          { type: 'reading', id: 'rd-14' },
          { type: 'reading', id: 'rd-15' },
          { type: 'reading', id: 'rd-19' },
          { type: 'scenes', ids: ['s-54'] },
          { type: 'review' },
        ] },
    ],
  },
];

/* ---- Índices (no tocar) ---- */
const LEVEL_BY_ID = {};
const UNIT_BY_ID = {};
COURSE.forEach((level) => {
  LEVEL_BY_ID[level.id] = level;
  level.units.forEach((unit, i) => {
    unit.id = `${level.id}-${i + 1}`;
    unit.n = i + 1;
    unit.level = level;
    UNIT_BY_ID[unit.id] = unit;
    const reviewAt = unit.lessons.findIndex((l) => l.type === 'review');
    if (unit.lessons.some((l) => l.type === 'vocab' || l.type === 'phrases') && reviewAt >= 0) unit.lessons.splice(reviewAt, 0, { type: 'match' });
    unit.lessons.forEach((lesson, k) => { lesson.n = k + 1; lesson.unit = unit; });
  });
});
