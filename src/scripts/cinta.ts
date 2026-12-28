/* ============================================================
   La franja de la portada: lo que hace Eve, con una luz entre palabra y palabra.
   Es firme: una sola curva larga que no se mueve, de ancho parejo. Las palabras corren por
   ella como por un riel y cada letra conserva su forma (solo se inclina con la curva).
   ============================================================ */
import letras from '../data/letras-cinta.json';
import { luzFranja, luzPapel, mez, suave, tono, tope, type Punto } from './luz';

type Lienzo = CanvasRenderingContext2D;
const TAU = Math.PI * 2, DS = 3;                             // cada cuántos px se guarda un punto del riel
const AIRE = 1.12, MEDIA = 0.3637;                           // separación donde va la luz, y mitad de la altura de las mayúsculas (en em)
export const TINTA = '#16150f';

/* cada letra: su contorno, con el centro en el cero. Las medidas del archivo son milésimas de em */
const letra = (d: string) => {
  const P = d.match(/[MLQZ]|-?\d+/g)!, xs: number[] = []; let q = '', n = 0; for (const p of P) { if (/[A-Z]/.test(p)) { q = p; n = 0; } else { if (n % 2 === 0) xs.push(+p); n++; } }
  const c = (Math.min(...xs) + Math.max(...xs)) / 2000, f = new Path2D(); let i = 0; const X = () => +P[i++] / 1000 - c, Y = () => MEDIA - +P[i++] / 1000;
  while (i < P.length) { q = P[i++]; if (q === 'M') f.moveTo(X(), Y()); else if (q === 'L') f.lineTo(X(), Y()); else if (q === 'Q') f.quadraticCurveTo(X(), Y(), X(), Y()); else f.closePath(); }
  return { c, f };
};
const PAL = (letras as { t: string; w: number; d: string[] }[]).map((p) => ({ w: p.w / 1000, l: p.d.map(letra) }));
/* color de las letras según cuánta luz les llega */
const BLANCO = [[0, 226, 223, 214], [0.45, 250, 243, 236], [1, 255, 220, 201]], CALOR = [[0, 250, 249, 245], [0.5, 250, 150, 112], [1, 255, 226, 210]];

export function cinta(lienzo: HTMLCanvasElement) {
  const g = lienzo.getContext('2d')!;
  let W = 0, dpr = 1, h = 110, em = 80, arriba = 0, medio = 0, n = 0, ciclo = 1, marcha = 100, corre = NaN, prisa = 0, ritmo = 1, foco = -1;
  let X = new Float32Array(0), Y = X, TX = X, TY = X;          // el riel, en las medidas de la portada: lugar y dirección de cada punto
  const brillo = PAL.map(() => 1), prende = PAL.map(() => 1);

  const en = (s: number): [number, number, number, number] => { const u = tope(s / DS, 0, n - 1.001), i = u | 0, q = u - i; return [mez(X[i], X[i + 1], q), mez(Y[i], Y[i + 1], q), mez(TX[i], TX[i + 1], q), mez(TY[i], TY[i + 1], q)]; };
  /* en qué punto del riel cae una x de la pantalla */
  const cruce = (x: number) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (X[m] < x) a = m; else b = m; } return (a + tope((x - X[a]) / (X[b] - X[a] || 1))) * DS; };
  const cadaPalabra = (ver: (j: number, a: number, b: number) => void) => { const fin = n * DS; let a = -(((corre % ciclo) + ciclo) % ciclo); for (let k = 0; a < fin && k < 60; k++) { const j = k % PAL.length, w = PAL[j].w * em; ver(j, a, a + w); a += w + AIRE * em; } };

  /* el contorno de la franja. `mueve` corre los puntos de arriba y de abajo: así, en la entrada, es toda la pantalla oscura que se achica */
  const contorno = (c: Lienzo, mueve?: (x: number, y: number, abajo: boolean) => number) => {
    const r = h / 2, pon = (i: number, l: number) => { const x = X[i] + TY[i] * r * l, y = Y[i] - TX[i] * r * l; c.lineTo(x, mueve ? mueve(x, y, l < 0) : y); };
    c.beginPath(); for (let i = 0; i < n; i += 2) pon(i, 1); for (let i = n - 1; i >= 0; i -= 2) pon(i, -1); c.closePath();
  };
  /* las palabras y sus luces. `barre`: hasta dónde llegó la luz que las va prendiendo, de derecha a izquierda */
  const palabras = (c: Lienzo, barre = -1e4) => {
    const f = h * 1.15, ve = (x: number) => suave(tope((x - barre) / f + 0.4)), L: [Punto, number][] = [];
    cadaPalabra((j, a, b) => { const s = b + AIRE * em / 2; if (s > -h && s < n * DS + h) { const [x, y] = en(s); L.push([[x, y], prende[j] * ve(x) * (1 + 0.7 * Math.exp(-(((x - barre) / f - 0.5) ** 2) * 3))]); } });
    L.forEach(([p, k]) => luzFranja(c, p, h * 1.24, k * 0.94));
    const color = c.createLinearGradient(0, 0, W, 0), N = Math.ceil(W / 22);
    for (let i = 0; i <= N; i++) {
      const x = W * i / N; let q = 0; for (const [p, k] of L) q += k * Math.exp(-(((x - p[0]) / (h * 0.62)) ** 2)); const d = (x - barre) / f, t = tono(BLANCO, tope(q)), k = tono(CALOR, tope(1.15 - d)), u = suave(tope(1.5 - d));
      color.addColorStop(i / N, `rgba(${t.map((v, m) => mez(v, k[m], u).toFixed(0)).join()},${ve(x).toFixed(3)})`);
    }
    c.fillStyle = color;
    cadaPalabra((j, a, b) => {
      if (b < 0 || a > n * DS) return; const f = new Path2D();
      for (const l of PAL[j].l) { const [x, y, tx, ty] = en(a + l.c * em); f.addPath(l.f, new DOMMatrix([tx * em, ty * em, -ty * em, tx * em, x, y])); }
      c.save(); c.globalAlpha *= brillo[j]; c.fill(f); c.restore();
    });
    return L;
  };
  /* un poco de luz se escapa de la franja y tiñe el papel */
  const escapa = (c: Lienzo, L: [Punto, number][]) => { c.save(); c.globalCompositeOperation = 'destination-over'; L.forEach(([p, k]) => luzPapel(c, p, h * 1.35, k * 0.62)); c.restore(); };

  return {
    get alto() { return h; },
    get arriba() { return arriba; },
    get medio() { return medio; },                              // la altura del medio de la franja, sin la curva
    /* mide todo según la pantalla y dice cuánto lugar ocupa. `piso`: hasta dónde baja, medido desde abajo.
       `techo`: el alto que le dejan los proyectos; si no alcanza, es más chata y más finita.
       `falta`: los segundos de entrada que van a correr antes de que se vea entera */
    mide(ancho: number, altura: number, piso: number, falta = 0, techo = 1e4) {
      W = ancho; const pie = ancho < altura; dpr = Math.min(pie ? 3 : 2, devicePixelRatio || 1);
      h = Math.min(pie ? Math.min(ancho * 0.19, altura * 0.092, 120) : Math.min(ancho * 0.082, altura * 0.135, 156), Math.max(42, techo * 0.66)); em = h * 0.735;
      const la = pie ? ancho * 1.62 : ancho * 1.18; let A = Math.min(ancho * (pie ? 0.036 : 0.0235), Math.max(0, techo - h) / 2); const alto = h + 2 * A;
      const aire = Math.ceil(h * 0.7); arriba = Math.round(altura - piso - alto - aire); const caja = altura - arriba, y0 = medio = altura - piso - alto / 2;
      /* el riel: sube hacia la derecha, como la órbita */
      const y = (x: number) => y0 + A * Math.sin(TAU * (x - ancho * 0.5) / la + Math.PI * 0.92), px: number[] = [], py: number[] = []; let x = -h;
      while (x < ancho + h) { px.push(x); py.push(y(x)); const m = (y(x + 0.5) - y(x - 0.5)); x += DS / Math.hypot(1, m); }
      n = px.length; X = Float32Array.from(px); Y = Float32Array.from(py); TX = new Float32Array(n); TY = new Float32Array(n);
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; TX[i] = dx / l; TY[i] = dy / l; }
      marcha = Math.max(40, Math.min(120, ancho * 0.056)); ciclo = PAL.reduce((s, p) => s + p.w * em + AIRE * em, 0);
      lienzo.style.top = arriba + 'px'; lienzo.style.height = caja + 'px'; lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(caja * dpr);
      if (Number.isNaN(corre)) corre = -cruce(ancho * 0.045) - marcha * falta;                 // la primera vez, "Branding" arranca a la izquierda
      return { arriba, alto, piso };
    },
    /* avanza el tiempo. vel: velocidad del scroll, que la apura; parada: alguien está mirando una palabra */
    paso(dt: number, vel: number, parada: boolean) {
      prisa += (vel - prisa) * (1 - Math.exp(-5 * dt)); ritmo += ((parada ? 0.1 : 1) - ritmo) * (1 - Math.exp(-6 * dt)); corre += dt * marcha * ritmo * (1 + Math.abs(prisa) * 4);
      const u = 1 - Math.exp(-9 * dt); brillo.forEach((b, j) => { brillo[j] = b + ((foco < 0 || foco === j ? 1 : 0.32) - b) * u; prende[j] += ((foco < 0 ? 1 : j === foco || (j + 1) % PAL.length === foco ? 1.25 : 0.6) - prende[j]) * u; });
    },
    pinta() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height); g.setTransform(dpr, 0, 0, dpr, 0, -arriba * dpr);
      contorno(g); g.fillStyle = TINTA; g.fill(); g.save(); g.clip(); const L = palabras(g); g.restore(); escapa(g, L);
    },
    contorno, palabras, escapa, cruce,
    /* la altura de la franja (su medio) en una x de la pantalla */
    altura(x: number) { return en(cruce(x))[1]; },
    mira(j: number) { foco = j; },
    /* qué palabra hay en ese lugar de la portada (-1: ninguna) */
    en(x: number, y: number) {
      if (x < 0 || x > W) return -1; const s = cruce(x), [, cy, tx] = en(s); if (Math.abs(y - cy) * tx > h * 0.56) return -1;
      let r = -1; cadaPalabra((j, a, b) => { if (s > a - AIRE * em / 2 && s < b + AIRE * em / 2) r = j; }); return r;
    },
    /* lleva una palabra al medio (para quien navega con teclado) */
    centra(j: number) { const m = cruce(W / 2); let mejor = 1e9; cadaPalabra((k, a, b) => { const d = (a + b) / 2 - m; if (k === j && Math.abs(d) < Math.abs(mejor)) mejor = d; }); if (mejor < 1e8) corre += mejor; },
  };
}
export type Cinta = ReturnType<typeof cinta>;
