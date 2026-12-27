/* ============================================================
   Caso: Anabella PMU — identidad de marca para un estudio de maquillaje permanente (2023).
   La página se arma en src/components/casos/CasoAnabella.astro
   ============================================================ */
import type { CaseContent } from './types';

export const anabella: CaseContent = {
  theme: { wine: '#AE887B', coral: '#A7B579', cream: '#F0DED0', night: '#1D1D1B' },
  meta: {
    context: { es: 'Cliente · Maquillaje permanente', en: 'Client · Permanent makeup' },
    role: { es: 'Identidad visual · Patrones · Piezas para redes', en: 'Visual identity · Patterns · Social media pieces' },
    tools: 'Illustrator',
  },
  intro: {
    es: 'Anabella PMU hace maquillaje permanente: cejas, labios y línea de pestañas, trazo por trazo. De ahí sale su identidad, una A pintada con dos pinceladas.',
    en: 'Anabella PMU does permanent makeup: brows, lips and lash line, stroke by stroke. That is where its identity comes from, an A painted with two brushstrokes.',
  },
  blocks: [
    {
      t: 'os',
      items: [
        {
          label: { es: 'Punto de partida', en: 'Starting point' },
          es: 'Un estudio que empezaba una etapa nueva y necesitaba una imagen propia, lista para las redes y para mandar a imprimir.',
          en: 'A studio starting a new chapter that needed an image of its own, ready for social media and for print.',
        },
        {
          label: { es: 'Objetivo', en: 'Objective' },
          es: 'Una marca simple y delicada, con aire, que hable del trabajo a mano y que el estudio pueda usar por su cuenta.',
          en: 'A simple, delicate brand with room to breathe, one that speaks of handwork and that the studio can use on its own.',
        },
        {
          label: { es: 'Solución', en: 'Solution' },
          es: 'Un símbolo de dos pinceladas, una tipografía condensada, seis colores, cuatro patrones y un set de piezas para Instagram.',
          en: 'A symbol made of two brushstrokes, a condensed typeface, six colors, four patterns and a set of pieces for Instagram.',
        },
      ],
    },
    { t: 'h', n: '01', es: 'La idea', en: 'The idea' },
    {
      t: 'p',
      es: 'La referencia es la caligrafía japonesa: pocos trazos, la textura del pincel a la vista y mucho espacio en blanco. La inicial del nombre se resuelve en dos pinceladas: una baja y se abre, y la otra sale del mismo punto y se afina hasta desaparecer, como un pelo dibujado en una ceja.',
      en: 'The reference is Japanese calligraphy: few strokes, the texture of the brush in plain sight and plenty of white space. The initial of the name is solved in two brushstrokes: one comes down and opens out, and the other leaves from the same point and thins until it disappears, like a hair drawn on a brow.',
    },
    { t: 'h', n: '02', es: 'Identidad', en: 'Identity' },
    {
      t: 'p',
      es: 'El símbolo va con el nombre o solo. Para los tamaños chicos hay una versión simplificada, sin la textura del pincel.',
      en: 'The symbol goes with the name or on its own. For small sizes there is a simplified version, without the brush texture.',
    },
    { t: 'h', n: '03', es: 'Color', en: 'Color' },
    {
      t: 'p',
      es: 'Tonos de piel y de pigmento para los servicios, y dos verdes para el estudio y su gente.',
      en: 'Skin and pigment tones for the services, and two greens for the studio and its people.',
    },
    { t: 'h', n: '04', es: 'Patrones', en: 'Patterns' },
    {
      t: 'p',
      es: 'Dos patrones nacen de las pinceladas. Los otros dos son más discretos: ondas finas y el nombre repetido como marca de agua.',
      en: 'Two patterns come from the brushstrokes. The other two are quieter: fine waves and the name repeated as a watermark.',
    },
    { t: 'h', n: '05', es: 'Redes', en: 'Social media' },
    {
      t: 'p',
      es: 'Los mismos elementos arman las publicaciones, la foto de perfil y las historias destacadas, una por cada tema.',
      en: 'The same elements build the posts, the profile picture and the story highlights, one for each topic.',
    },
  ],
};
