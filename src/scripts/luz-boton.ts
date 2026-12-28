/* La luz de los botones: la que va después del texto (la dibuja HoverMotion con ::after).
   Devuelve dónde está su centro, medido desde la esquina de arriba a la izquierda del botón. */
export const luzDe = (b: HTMLElement): [number, number] => {
  const R = document.createRange(); R.selectNodeContents(b);
  const t = R.getBoundingClientRect(), r = b.getBoundingClientRect(), s = getComputedStyle(b, '::after');
  return [t.right - r.left + (parseFloat(s.marginLeft) || 0) + (parseFloat(s.width) || 0) / 2, r.height / 2];
};
