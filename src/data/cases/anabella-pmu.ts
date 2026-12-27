/* ============================================================
   Caso: Anabella PMU — identidad de marca para un estudio de maquillaje permanente (2023).
   La página se arma en src/components/casos/CasoAnabella.astro
   ============================================================ */
import type { CaseContent } from './types';

export const anabella: CaseContent = {
  theme: { wine: '#AE887B', coral: '#AE9C8F', cream: '#F0DED0', night: '#1D1D1B' },
  meta: {
    context: { es: 'Cliente · Maquillaje permanente', en: 'Client · Permanent makeup' },
    role: { es: 'Identidad visual · Patrones · Piezas para redes · Motion', en: 'Visual identity · Patterns · Social media pieces · Motion' },
    tools: 'Illustrator',
  },
  intro: {
    es: 'Anabella PMU hace maquillaje permanente: cejas, labios y línea de pestañas, trazo por trazo. Su identidad nace de la caligrafía japonesa: una A pintada con pincel, en blanco y negro y con mucho aire.',
    en: 'Anabella PMU does permanent makeup: brows, lips and lash line, stroke by stroke. Its identity comes from Japanese calligraphy: an A painted with a brush, in black and white and with plenty of air.',
  },
  blocks: [
    {
      t: 'os',
      items: [
        {
          label: { es: 'Punto de partida', en: 'Starting point' },
          es: 'Un estudio con un gusto muy definido por lo oriental: la tinta, el pincel, los sellos, los espacios simples. Necesitaba una marca con ese mismo espíritu.',
          en: 'A studio with a very clear taste for East Asian aesthetics: ink, brush, seals, simple spaces. It needed a brand with that same spirit.',
        },
        {
          label: { es: 'Objetivo', en: 'Objective' },
          es: 'Decir mucho con muy poco: blanco y negro como base, el color apenas como compañía y un trazo que hable del trabajo a mano.',
          en: 'To say a lot with very little: black and white as the base, color as quiet company and a stroke that speaks of handwork.',
        },
        {
          label: { es: 'Solución', en: 'Solution' },
          es: 'Un símbolo de dos pinceladas, una tipografía angosta, colores suaves que acompañan, cuatro patrones y un set de piezas para Instagram.',
          en: 'A symbol made of two brushstrokes, a narrow typeface, soft colors as company, four patterns and a set of pieces for Instagram.',
        },
      ],
    },
    { t: 'h', n: '01', es: 'La idea', en: 'The idea' },
    {
      t: 'p',
      es: 'En la caligrafía japonesa alcanza con pocos trazos: se ve la textura del pincel y el espacio vacío también dibuja. La A se pinta de esa manera, con dos pinceladas de tinta. Al lado va el nombre, chico y con aire, como el sello que firma una obra.',
      en: 'In Japanese calligraphy a few strokes are enough: the texture of the brush shows and the empty space draws too. The A is painted that way, with two strokes of ink. The name sits next to it, small and with air, like the seal that signs a piece.',
    },
    { t: 'h', n: '02', es: 'Identidad', en: 'Identity' },
    {
      t: 'p',
      es: 'El símbolo va con el nombre o solo, en blanco o en negro. Para los tamaños chicos hay una versión simplificada, sin la textura del pincel.',
      en: 'The symbol goes with the name or on its own, in black or in white. For small sizes there is a simplified version, without the brush texture.',
    },
    { t: 'h', n: '03', es: 'Color', en: 'Color' },
    {
      t: 'p',
      es: 'Blanco y negro, como la tinta sobre el papel. Los tonos de piel acompañan y el verde aparece apenas, como un detalle.',
      en: 'Black and white, like ink on paper. The skin tones keep them company and green shows up just barely, as a detail.',
    },
    { t: 'h', n: '04', es: 'Patrones', en: 'Patterns' },
    {
      t: 'p',
      es: 'Dos patrones salen de pinceladas sueltas. Los otros dos son más discretos: ondas finas, como el agua en los grabados japoneses, y el nombre repetido como marca de agua.',
      en: 'Two patterns come from loose brushstrokes. The other two are quieter: fine waves, like the water in Japanese prints, and the name repeated as a watermark.',
    },
    { t: 'h', n: '05', es: 'Redes', en: 'Social media' },
    {
      t: 'p',
      es: 'En las publicaciones mandan el trazo y el vacío, en blanco y negro. El color acompaña en las historias destacadas, una por cada tema.',
      en: 'In the posts the stroke and the empty space lead, in black and white. Color keeps them company in the story highlights, one for each topic.',
    },
    { t: 'h', n: '06', es: 'Animación', en: 'Animation' },
    {
      t: 'p',
      es: 'Una pieza corta para abrir o cerrar videos: las pestañas se pintan trazo por trazo, una pincelada negra las cubre y aparece el logo.',
      en: 'A short piece to open or close videos: the lashes are painted stroke by stroke, a black brushstroke covers them and the logo appears.',
    },
  ],
};
