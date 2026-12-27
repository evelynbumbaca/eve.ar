/* ============================================================
   Caso: Puente — identidad de marca para yoga Iyengar online (2025).
   La página se arma en src/components/casos/CasoPuente.astro
   ============================================================ */
import type { CaseContent } from './types';

export const puente: CaseContent = {
  theme: { wine: '#3C5245', coral: '#BB97B1', cream: '#DBD9CD', night: '#24332B' },
  meta: {
    context: { es: 'Cliente · Yoga Iyengar online', en: 'Client · Online Iyengar yoga' },
    role: { es: 'Identidad visual · Patrones · Íconos · Piezas para redes', en: 'Visual identity · Patterns · Icons · Social media pieces' },
    tools: 'Illustrator',
  },
  intro: {
    es: 'Puente enseña yoga Iyengar online. Su identidad parte de un arco que une dos lados: el cuerpo y la pantalla, lo espiritual y lo terrenal.',
    en: 'Puente teaches Iyengar yoga online. Its identity starts from an arch that joins two sides: the body and the screen, the spiritual and the earthly.',
  },
  blocks: [
    {
      t: 'os',
      items: [
        {
          label: { es: 'Punto de partida', en: 'Starting point' },
          es: 'Una práctica que nace en la sala, con sogas, sillas y madera, y que también llega a cada casa a través de una pantalla.',
          en: 'A practice born in the studio, with ropes, chairs and wood, that also reaches every home through a screen.',
        },
        {
          label: { es: 'Objetivo', en: 'Objective' },
          es: 'Una marca cálida y serena que hable de yoga y de conexión, y que se reconozca hasta en el tamaño de una foto de perfil.',
          en: 'A warm, calm brand that speaks of yoga and connection, and is recognizable even at profile-picture size.',
        },
        {
          label: { es: 'Solución', en: 'Solution' },
          es: 'Un símbolo de arcos que reúne tres ideas en un solo trazo, con una paleta natural, patrones e íconos dibujados con la misma línea.',
          en: 'A symbol made of arches that brings three ideas together in a single stroke, with a natural palette, patterns and icons drawn with the same line.',
        },
      ],
    },
    { t: 'h', n: '01', es: 'La idea', en: 'The idea' },
    {
      t: 'p',
      es: 'En Puente, el yoga Iyengar se practica a distancia y lo que une a cada persona con la clase es internet. Por eso los arcos del símbolo se abren como una señal que viaja de una pantalla a otra.',
      en: 'At Puente, Iyengar yoga is practiced from afar, and the internet is what joins each person to the class. That is why the arches of the symbol open like a signal traveling from one screen to another.',
    },
    {
      t: 'p',
      es: 'Esos mismos arcos forman un arcoíris, que para sus profesoras representa la vida y la conexión entre lo espiritual y lo terrenal. Y en el centro, un cuerpo se arquea hacia atrás en una de las posturas más conocidas de esta práctica, que también es un puente.',
      en: 'Those same arches form a rainbow, which for its teachers represents life and the connection between the spiritual and the earthly. And at the center, a body arches back in one of the best-known poses of this practice, which is also a bridge.',
    },
    { t: 'h', n: '02', es: 'Color', en: 'Color' },
    {
      t: 'p',
      es: 'Tonos suaves y apagados, cercanos a la naturaleza, para que la marca transmita la misma calma que la práctica.',
      en: 'Soft, muted tones, close to nature, so the brand conveys the same calm as the practice.',
    },
    { t: 'h', n: '03', es: 'Identidad', en: 'Identity' },
    {
      t: 'p',
      es: 'El símbolo funciona a color, en un solo tono y sobre el degradé, con el nombre o sin él.',
      en: 'The symbol works in full color, in a single tone and over the gradient, with or without the name.',
    },
    { t: 'h', n: '04', es: 'Patrones', en: 'Patterns' },
    {
      t: 'p',
      es: 'Los arcos del símbolo se repiten, se estiran y se achican: una misma línea, tres ritmos distintos.',
      en: 'The arches of the symbol repeat, stretch and shrink: a single line, three different rhythms.',
    },
    { t: 'h', n: '05', es: 'Aplicaciones', en: 'Applications' },
    {
      t: 'p',
      es: 'Los patrones visten las historias, seis íconos ordenan las destacadas de Instagram y el símbolo llega a la ropa de práctica.',
      en: 'The patterns dress the stories, six icons organize the Instagram highlights and the symbol reaches the practice clothes.',
    },
    {
      t: 'brand',
      es: 'Color y tipografía',
      en: 'Color and typography',
      logo: 'projects/puente/letra.svg',
      icon: 'projects/puente/letra.svg',
      swatches: [
        { name: { es: 'Verde bosque', en: 'Forest green' }, tone: 'wine', hex: '#3C5245' },
        { name: { es: 'Verde agua', en: 'Sea green' }, tone: 'sage', hex: '#95BCA9' },
        { name: { es: 'Lila', en: 'Lilac' }, tone: 'coral', hex: '#BB97B1' },
        { name: { es: 'Hueso', en: 'Bone' }, tone: 'cream', hex: '#DBD9CD' },
        { name: { es: 'Crudo', en: 'Ecru' }, tone: 'lime', hex: '#9D9777' },
      ],
      labels: {
        logo: { es: 'Logo', en: 'Logo' },
        icon: { es: 'Símbolo', en: 'Symbol' },
        palette: { es: 'Paleta', en: 'Palette' },
        type: { es: 'Tipografía', en: 'Typography' },
      },
      font: { name: 'Pompiere', specs: [] },
    },
  ],
};
