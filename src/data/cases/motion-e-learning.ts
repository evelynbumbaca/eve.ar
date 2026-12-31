/* ============================================================
   Caso: Motion para e-learning — banco de piezas animadas para armar videos de cursos internos (2026).
   La página se arma en src/components/casos/CasoMotion.astro
   Los títulos y textos que se leen en los videos son de ejemplo.
   ============================================================ */
import type { CaseContent } from './types';

export const motion: CaseContent = {
  theme: { wine: '#B23A12', coral: '#E2552D', cream: '#FACFBF', night: '#3A1206' },
  meta: {
    context: { es: 'Capacitación interna', en: 'In-house training' },
    role: { es: 'Diseño y animación de recursos para video · Manual de uso', en: 'Design and animation of video resources · User manual' },
    tools: 'After Effects · Premiere Pro',
  },
  intro: {
    es: 'Un banco de piezas animadas para armar los videos de los cursos internos de una empresa: portadas, zócalos, carteles, transiciones y elementos, reunidos en un manual que explica para qué sirve cada uno.',
    en: 'A kit of animated pieces to put together the videos for a company’s in-house courses: openers, lower thirds, signs, transitions and elements, all in a manual that explains what each one is for.',
  },
  blocks: [
    {
      t: 'os',
      items: [
        {
          label: { es: 'Punto de partida', en: 'Starting point' },
          es: 'Los cursos ya tenían una identidad visual. Faltaba llevarla al video, para que cada uno abra, explique y pase de un tema a otro con las mismas piezas.',
          en: 'The courses already had a visual identity. It still had to be taken to video, so that each one opens, explains and moves from one topic to the next with the same pieces.',
        },
        {
          label: { es: 'Objetivo', en: 'Objective' },
          es: 'Que el equipo pueda armar un video con piezas ya animadas, sin empezar de cero y sin salirse de la línea gráfica.',
          en: 'For the team to put a video together with pieces that are already animated, without starting from scratch or straying from the visual style.',
        },
        {
          label: { es: 'Solución', en: 'Solution' },
          es: 'Un banco de elementos listos para After Effects y Premiere, un manual con la ficha de cada uno y un generador que arma las portadas de unidad desde el navegador.',
          en: 'A kit of elements ready for After Effects and Premiere, a manual with a page for each one and a generator that builds the unit covers in the browser.',
        },
      ],
    },
    { t: 'h', n: '01', es: 'Un video hecho con estas piezas', en: 'A video made with these pieces' },
    {
      t: 'p',
      es: 'Portada, zócalo, punteo, cartel, pasos y anotador, unidos por las transiciones. Quien edita elige las piezas y cambia los textos.',
      en: 'Opener, lower third, bullets, sign, steps and notepad, joined by the transitions. Whoever edits picks the pieces and changes the text.',
    },
    { t: 'h', n: '02', es: 'Portadas de video', en: 'Video openers' },
    {
      t: 'p',
      es: 'Van en los primeros segundos. El título se repite en toda la pantalla, gira y queda solo en el centro.',
      en: 'They go in the first few seconds. The title repeats all over the screen, turns and ends up alone in the center.',
    },
    { t: 'h', n: '03', es: 'Zócalos y carteles', en: 'Lower thirds and signs' },
    {
      t: 'p',
      es: 'El zócalo presenta a quien habla y el cartel destaca una idea corta. Los pasos ordenan un proceso, el punteo enumera y el anotador deja lo que hay que retener.',
      en: 'The lower third introduces the person speaking and the sign highlights a short idea. Steps put a process in order, bullets list and the notepad keeps what has to be remembered.',
    },
    { t: 'h', n: '04', es: 'Transiciones y elementos', en: 'Transitions and elements' },
    {
      t: 'p',
      es: 'Las olas llevan de un bloque del video al siguiente. Las flechas y los trazos señalan, subrayan o encierran algo en pantalla, y el fondo animado sostiene los bloques sin filmación.',
      en: 'The waves lead from one block of the video to the next. Arrows and strokes point at, underline or circle something on screen, and the animated background holds the blocks with no footage.',
    },
    { t: 'h', n: '05', es: 'Portadas de unidad', en: 'Unit covers' },
    {
      t: 'p',
      es: 'Abren cada unidad de un curso. El título entra letra por letra y el fondo se aclara un tono de una unidad a la siguiente. La primera, sin número, presenta el curso.',
      en: 'They open each unit of a course. The title comes in letter by letter and the background turns one tone lighter from one unit to the next. The first one, with no number, introduces the course.',
    },
    { t: 'h', n: '06', es: 'El manual', en: 'The manual' },
    {
      t: 'p',
      es: 'Reúne todas las piezas en un solo lugar. Se busca la pieza, se entra a su ficha y ahí está qué es, cuándo usarla, qué se puede cambiar y cómo exportarla. Para las portadas de unidad hay además un generador: se escribe el título, se pone el número y el video se descarga listo.',
      en: 'It brings all the pieces together in one place. Look for the piece, open its page and there it is: what it is, when to use it, what can be changed and how to export it. For the unit covers there is also a generator: type the title, set the number and the video downloads ready to use.',
    },
  ],
};

/* para qué sirve cada pieza, como está explicado en el manual */
export const banco = [
  { es: 'Portada de video', en: 'Video opener', cuando: { es: 'En los primeros segundos de cada video.', en: 'In the first few seconds of every video.' } },
  { es: 'Zócalo', en: 'Lower third', cuando: { es: 'Cuando habla una persona o hay un dato que sostener en pantalla.', en: 'When a person is speaking or there is a fact to keep on screen.' } },
  { es: 'Cartel animado', en: 'Animated sign', cuando: { es: 'Para reforzar un concepto puntual dentro de una explicación.', en: 'To stress one specific concept within an explanation.' } },
  { es: 'Pasos', en: 'Steps', cuando: { es: 'Cuando el contenido describe un proceso con orden fijo.', en: 'When the content describes a process with a fixed order.' } },
  { es: 'Punteo', en: 'Bullets', cuando: { es: 'Para enumerar puntos sin un orden obligatorio.', en: 'To list points with no set order.' } },
  { es: 'Anotador', en: 'Notepad', cuando: { es: 'En síntesis, recordatorios o conclusiones de un bloque.', en: 'For summaries, reminders or the conclusions of a block.' } },
  { es: 'Plantillas de texto', en: 'Text templates', cuando: { es: 'En títulos, subtítulos y citas dentro del video.', en: 'For titles, subtitles and quotes within the video.' } },
  { es: 'Elementos', en: 'Elements', cuando: { es: 'Para señalar, subrayar o encerrar algo en pantalla.', en: 'To point at, underline or circle something on screen.' } },
  { es: 'Fondo animado', en: 'Animated background', cuando: { es: 'En bloques sin material filmado, como base de la composición.', en: 'In blocks with no footage, as the base of the composition.' } },
  { es: 'Transiciones', en: 'Transitions', cuando: { es: 'Entre bloques o cambios de tema dentro del video.', en: 'Between blocks or changes of topic within the video.' } },
  { es: 'Portada de unidad', en: 'Unit cover', cuando: { es: 'Al inicio de cada unidad del curso.', en: 'At the start of each unit of the course.' } },
  { es: 'Subtítulos', en: 'Captions', cuando: { es: 'En todo video con voz, antes de exportar.', en: 'In every video with voice, before exporting.' } },
];
