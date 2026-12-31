/* ============================================================
   eve.ar — Datos del sitio (estructura, bilingue)
   El contenido editorial vive aca; las piezas de UI en src/i18n/ui.ts
   ============================================================ */

export type Lang = 'es' | 'en';
export type ProjectCat = 'branding' | 'uxui' | 'motion' | 'editorial' | 'packaging' | 'art';

export interface Bilingual { es: string; en: string; }

export interface NavItem {
  es: string;
  en: string;
  href: string;
  /* etiqueta chica opcional (p.ej. "Pronto" para la tienda) */
  tagEs?: string;
  tagEn?: string;
}

export interface Project {
  id: string;
  cat: ProjectCat;
  year: string;
  title: string;
  titleEn?: string; // solo si el nombre cambia en inglés
  corto?: string; // nombre breve para las letras gigantes del inicio
  disc: Bilingual;
  ratio: string;
  /* imagen de portada real (ruta en /public, sin barra inicial). Si falta, va placeholder */
  hero?: string;
  /* video corto del proyecto (WebM + MP4 de respaldo): se reproduce al frente de la pila,
     al pasar el mouse y en el archivo de trabajos. Se descarga recién cuando va a sonar. */
  heroLoop?: { webm: string; mp4: string };
  giro?: { img: string; mp4: string }; // versión apaisada para las tarjetas que giran en el inicio
  invierte?: boolean; // tapa con fondos claros: el título de la tarjeta se invierte con lo que tiene detrás
}

/* ---------- identidad ---------- */
export const site = {
  name: 'EVE',
  domain: 'eve.ar',
  location: { es: 'Buenos Aires, Argentina', en: 'Buenos Aires, Argentina' },
  email: 'bumbacaevelyn@gmail.com',
  // TODO: pegar la access key de web3forms.com (gratis) para que el formulario
  // envíe directo al mail; mientras esté vacía, compone un mail en el cliente.
  formKey: 'feede08f-89d9-4fe2-a4ec-7c5cb9406641',
};

export const social: { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://instagram.com/evebumbaca' },
  { label: 'Behance', href: 'https://www.behance.net/evelynbumbaca' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/evelyn-macarena-bumbaca-36a431140/' },
  // TODO: sumar Gumroad cuando exista la tienda.
];

/* ---------- navegacion ---------- */
/* one-page: el menú ancla a las secciones del inicio;
   las páginas de detalle (archivo, casos, tienda) siguen debajo */
export const nav: NavItem[] = [
  { es: 'Inicio', en: 'Index', href: '/' },
  { es: 'Casos de estudio', en: 'Case studies', href: '/trabajos' },
  { es: 'Packs', en: 'Packs', href: '/#packs' },
  { es: 'Sobre mí', en: 'About', href: '/estudio' },
  { es: 'Tienda', en: 'Shop', href: '/tienda', tagEs: 'Pronto', tagEn: 'Soon' },
  { es: 'Contacto', en: 'Contact', href: '/contacto/' },
];

/* ---------- filtros de la grilla ---------- */
export const filters: { key: string; label: Bilingual }[] = [
  { key: 'all', label: { es: 'Todos', en: 'All' } },
  { key: 'branding', label: { es: 'Branding', en: 'Branding' } },
  { key: 'uxui', label: { es: 'UX/UI', en: 'UX/UI' } },
  { key: 'motion', label: { es: 'Motion', en: 'Motion' } },
  { key: 'editorial', label: { es: 'Editorial', en: 'Editorial' } },
  { key: 'packaging', label: { es: 'Packaging', en: 'Packaging' } },
  { key: 'art', label: { es: 'Dirección de Arte', en: 'Art Direction' } },
];

/* ---------- proyectos (placeholders por ahora) ---------- */
export const projects: Project[] = [
  { id: 'puente', cat: 'branding', year: '2025', title: 'Puente', disc: { es: 'Identidad de Marca', en: 'Brand Identity' }, ratio: '4 / 5', hero: 'projects/puente/cover.jpg', heroLoop: { webm: 'projects/puente/loop.webm', mp4: 'projects/puente/loop.mp4' } },
  { id: 'black-lounge', cat: 'branding', year: '2025', title: 'Black Lounge Studio', disc: { es: 'Rebranding · Identidad', en: 'Rebranding · Identity' }, ratio: '4 / 5', hero: 'projects/black-lounge/cover.jpg', giro: { img: 'projects/black-lounge/cover.jpg', mp4: 'projects/black-lounge/giro.mp4' }, heroLoop: { webm: 'projects/black-lounge/loop.webm', mp4: 'projects/black-lounge/loop.mp4' } },
  { id: 'magnolia', cat: 'branding', year: '2023', title: 'Magnolia', disc: { es: 'Identidad de Marca', en: 'Brand Identity' }, ratio: '4 / 5', hero: 'projects/magnolia/cover.jpg', heroLoop: { webm: 'projects/magnolia/loop.webm', mp4: 'projects/magnolia/loop.mp4' } },
  { id: 'anabella-pmu', cat: 'branding', year: '2023', title: 'Anabella PMU', disc: { es: 'Identidad de Marca', en: 'Brand Identity' }, ratio: '4 / 5', hero: 'projects/anabella-pmu/cover.jpg', giro: { img: 'projects/anabella-pmu/giro.jpg', mp4: 'projects/anabella-pmu/giro.mp4' }, invierte: true, heroLoop: { webm: 'projects/anabella-pmu/loop.webm', mp4: 'projects/anabella-pmu/loop.mp4' } },
  { id: 'lookap', cat: 'uxui', year: '2021', title: 'Lookap', disc: { es: 'Diseño UX/UI · App', en: 'UX/UI Design · App' }, ratio: '4 / 5', hero: 'projects/lookap/mockup-jeans.jpg', heroLoop: { webm: 'projects/lookap/loop.webm', mp4: 'projects/lookap/loop.mp4' } },
  { id: 'planon', cat: 'uxui', year: '2022', title: 'PLANON', disc: { es: 'Diseño UX/UI · App', en: 'UX/UI Design · App' }, ratio: '4 / 5', hero: 'projects/planon/cover.jpg', giro: { img: 'projects/planon/giro.jpg', mp4: 'projects/planon/giro.mp4' }, heroLoop: { webm: 'projects/planon/loop.webm', mp4: 'projects/planon/loop.mp4' } },
  { id: 'motion-e-learning', cat: 'motion', year: '2026', title: 'Motion para e-learning', titleEn: 'Motion for e-learning', corto: 'Motion', disc: { es: 'Sistema de motion · Plantillas', en: 'Motion system · Templates' }, ratio: '4 / 5', hero: 'projects/motion-e-learning/cover.jpg', giro: { img: 'projects/motion-e-learning/giro.jpg', mp4: 'projects/motion-e-learning/giro.mp4' }, heroLoop: { webm: 'projects/motion-e-learning/loop.webm', mp4: 'projects/motion-e-learning/loop.mp4' } },
  { id: 'marcas-en-movimiento', cat: 'motion', year: '2025', title: 'Marcas en Movimiento', disc: { es: 'Motion · Animación de logos', en: 'Motion · Logo animation' }, ratio: '4 / 5' },
  { id: 'revista-sur', cat: 'editorial', year: '2024', title: 'Revista Sur', disc: { es: 'Editorial', en: 'Editorial' }, ratio: '4 / 5' },
  { id: 'cafe-tostado', cat: 'packaging', year: '2024', title: 'Café Tostado', disc: { es: 'Packaging', en: 'Packaging' }, ratio: '4 / 5' },
  { id: 'bienal-ba', cat: 'art', year: '2024', title: 'Bienal BA', disc: { es: 'Dirección de Arte', en: 'Art Direction' }, ratio: '4 / 5' },
  { id: 'catalogo-delta', cat: 'editorial', year: '2025', title: 'Catálogo Delta', disc: { es: 'Editorial · Catálogo', en: 'Editorial · Catalogue' }, ratio: '4 / 5' },
  { id: 'estudio-pampa', cat: 'uxui', year: '2023', title: 'Estudio Pampa', disc: { es: 'Diseño Web · UX', en: 'Web Design · UX' }, ratio: '4 / 5' },
  { id: 'fundacion-rio', cat: 'branding', year: '2023', title: 'Fundación Río', disc: { es: 'Identidad de Marca', en: 'Brand Identity' }, ratio: '4 / 5' },
  { id: 'tipo-festival', cat: 'art', year: '2023', title: 'Tipo Festival', disc: { es: 'Campaña · Dirección de Arte', en: 'Campaign · Art Direction' }, ratio: '4 / 5' },
];

/* ---------- contenido de caso (placeholder, bilingue) ---------- */
export const caseSample = {
  role: { es: 'Identidad · Dirección de Arte · Diseño Web', en: 'Identity · Art Direction · Web Design' },
  intro: {
    es: 'Una identidad construida sobre el contraste entre lo artesanal y lo sistemático. El proyecto buscaba traducir una energía local en un sistema visual flexible, capaz de vivir tanto en lo impreso como en pantalla.',
    en: 'An identity built on the contrast between the handmade and the systematic. The project set out to translate a local energy into a flexible visual system, able to live across print and screen alike.',
  },
  objetivo: {
    label: { es: 'Objetivo', en: 'Objective' },
    es: 'Unificar una marca dispersa en una voz coherente, sin perder el carácter espontáneo que la hacía reconocible.',
    en: 'Unify a fragmented brand into one coherent voice, without losing the spontaneous character that made it recognizable.',
  },
  solucion: {
    label: { es: 'Solución', en: 'Solution' },
    es: 'Un sistema modular de tipografía y color, anclado en una grilla flexible que permite componer piezas rápidas con la misma lógica estructural.',
    en: 'A modular system of type and color, anchored in a flexible grid that lets pieces be composed quickly with the same structural logic.',
  },
  quote: {
    es: 'El diseño no decora: ordena, amplifica y vuelve memorable.',
    en: "Design doesn't decorate — it orders, amplifies, and makes memorable.",
  },
  sections: [
    { es: 'Sistema tipográfico', en: 'Type system' },
    { es: 'Paleta y materiales', en: 'Palette & materials' },
    { es: 'Aplicaciones', en: 'Applications' },
  ],
};
