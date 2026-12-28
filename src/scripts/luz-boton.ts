/* La luz de los botones: asoma por el borde de abajo (la dibuja HoverMotion con ::after).
   Devuelve dónde está su centro, medido desde la esquina de arriba a la izquierda del botón. */
export const luzDe = (b: HTMLElement): [number, number] => [b.offsetWidth / 2, b.offsetHeight];
