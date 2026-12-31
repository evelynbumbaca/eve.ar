/* ============================================================
   Caso: Motion para e-learning — sistema de piezas animadas para cursos internos (2026).
   La página se arma en src/components/casos/CasoMotion.astro
   Los títulos que se leen en los videos son de ejemplo.
   ============================================================ */
import type { CaseContent } from './types';

export const motion: CaseContent = {
  theme: { wine: '#50148C', coral: '#E66ED2', cream: '#C896F0', night: '#2A0B4A' },
  meta: {
    context: { es: 'Capacitación interna', en: 'In-house training' },
    role: { es: 'Sistema de motion · Animación · Plantillas · Manual de uso', en: 'Motion system · Animation · Templates · User manual' },
    tools: 'After Effects · Premiere Pro',
  },
  intro: {
    es: 'Un sistema de piezas animadas para los cursos internos de una empresa: portadas, aperturas, transiciones y textos en pantalla que comparten la misma lógica y cambian de color según el área.',
    en: 'A system of animated pieces for a company’s in-house courses: covers, openers, transitions and on-screen text that share the same logic and change color by area.',
  },
  blocks: [
    {
      t: 'os',
      items: [
        {
          label: { es: 'Punto de partida', en: 'Starting point' },
          es: 'Cursos de áreas muy distintas, con temas y personas diferentes en cada video. Tenían que reconocerse como parte de lo mismo sin verse todos iguales.',
          en: 'Courses from very different areas, with different topics and people in every video. They had to be recognized as part of the same thing without all looking alike.',
        },
        {
          label: { es: 'Objetivo', en: 'Objective' },
          es: 'Que el equipo pueda armar un video con las mismas piezas, sin animar desde cero y sin salirse de la línea gráfica.',
          en: 'For the team to put a video together with the same pieces, without animating from scratch or straying from the visual style.',
        },
        {
          label: { es: 'Solución', en: 'Solution' },
          es: 'Plantillas con tiempos, tipografías y colores ya definidos, un manual que explica cuándo usar cada una y un generador que arma las portadas desde el navegador.',
          en: 'Templates with timing, typefaces and colors already defined, a manual that explains when to use each one and a generator that builds the covers in the browser.',
        },
      ],
    },
    { t: 'h', n: '01', es: 'Portadas', en: 'Covers' },
    {
      t: 'p',
      es: 'Los cursos largos abren con una ola de color y los cortos, sobre blanco. Después, cada unidad tiene su portada: el fondo se aclara un tono de una a la siguiente y el título entra letra por letra.',
      en: 'Long courses open with a wave of color and short ones on white. Then each unit gets its own cover: the background turns one tone lighter from one to the next and the title comes in letter by letter.',
    },
    { t: 'h', n: '02', es: 'Un color por área', en: 'A color for each area' },
    {
      t: 'p',
      es: 'Son 26 paletas, una por área, con seis tonos cada una. La animación no cambia: alcanza con el color para saber de qué área es el curso.',
      en: 'There are 26 palettes, one for each area, with six tones each. The animation stays the same: color is enough to know which area a course belongs to.',
    },
    { t: 'h', n: '03', es: 'Textos en pantalla', en: 'On-screen text' },
    {
      t: 'p',
      es: 'Zócalos, puntos, carteles y listas que acompañan a la persona que explica. Entran cuando hacen falta, se leen rápido y no la tapan.',
      en: 'Lower thirds, bullets, signs and lists that go along with the person explaining. They come in when needed, read quickly and never cover them.',
    },
    { t: 'h', n: '04', es: 'Aperturas y transiciones', en: 'Openers and transitions' },
    {
      t: 'p',
      es: 'La apertura repite el título hasta dejarlo solo, en el centro. Las olas, siempre del color del área, llevan de una escena a la otra.',
      en: 'The opener repeats the title until it stands alone in the center. The waves, always in the color of the area, lead from one scene to the next.',
    },
    { t: 'h', n: '05', es: 'El manual', en: 'The manual' },
    {
      t: 'p',
      es: 'Cada pieza tiene su ficha: qué es, cuándo usarla, colores, tipografías y márgenes. Y para las portadas hay un generador: se elige el área, se escribe el título y el video se descarga listo.',
      en: 'Each piece has its own page: what it is, when to use it, colors, typefaces and margins. And for the covers there is a generator: choose the area, type the title and the video downloads ready to use.',
    },
  ],
};
