/* ============================================================
   La franja de la portada: lo que hace Eve. Es lo negro que quedó apoyado abajo de todo: una loma muy
   suave, pegada al borde de la pantalla. Las palabras corren por ella y cada letra conserva su forma
   (solo se inclina con la curva). Entre palabra y palabra va una lucecita.
   ============================================================ */
import letras from '../data/letras-cinta.json';
import { luzFranja, mez, tono, tope, type Punto } from './luz';

type Lienzo = CanvasRenderingContext2D;
const DS = 4;                                                // cada cuántos px se guarda un punto del riel
const AIRE = 2.3, MEDIA = 0.3637;                            // separación donde va la luz, y mitad de la altura de las mayúsculas (en em)
export const TINTA = '#16150f';

/* cada letra: su contorno, con el centro en el cero. Las medidas del archivo son milésimas de em */
const letra = (d: string) => {
  const P = d.match(/[MLQZ]|-?\d+/g)!, xs: number[] = []; let q = '', n = 0; for (const p of P) { if (/[A-Z]/.test(p)) { q = p; n = 0; } else { if (n % 2 === 0) xs.push(+p); n++; } }
  const c = (Math.min(...xs) + Math.max(...xs)) / 2000, f = new Path2D(); let i = 0; const X = () => +P[i++] / 1000 - c, Y = () => MEDIA - +P[i++] / 1000;
  while (i < P.length) { q = P[i++]; if (q === 'M') f.moveTo(X(), Y()); else if (q === 'L') f.lineTo(X(), Y()); else if (q === 'Q') f.quadraticCurveTo(X(), Y(), X(), Y()); else f.closePath(); }
  return { c, f };
};
const PAL = (letras as { t: string; w: number; d: string[] }[]).map((p) => ({ w: p.w / 1000, l: p.d.map(letra) }));
/* color de las letras según qué tan cerca tienen una luz */
const COLOR = [[0, 226, 223, 215], [1, 255, 243, 233]];

export function cinta(lienzo: HTMLCanvasElement) {
  const g = lienzo.getContext('2d')!;
  let W = 0, H = 0, dpr = 1, em = 30, alto = 84, comba = 26, arriba = 0, n = 0, ciclo = 1, marcha = 50, corre = NaN, prisa = 0, ritmo = 1, foco = -1;
  let X = new Float32Array(0), Y = X, TX = X, TY = X;          // el riel, en las medidas de la portada: lugar y dirección de cada punto
  const brillo = PAL.map(() => 1), prende = PAL.map(() => 1);

  /* la altura de lo negro en cada x: más alta en el medio */
  const cresta = (x: number) => H - alto + comba * (2 * x / W - 1) ** 2;
  const en = (s: number): [number, number, number, number] => { const u = tope(s / DS, 0, n - 1.001), i = u | 0, q = u - i; return [mez(X[i], X[i + 1], q), mez(Y[i], Y[i + 1], q), mez(TX[i], TX[i + 1], q), mez(TY[i], TY[i + 1], q)]; };
  /* en qué punto del riel cae una x de la pantalla */
  const cruce = (x: number) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (X[m] < x) a = m; else b = m; } return (a + tope((x - X[a]) / (X[b] - X[a] || 1))) * DS; };
  /* recorre las palabras que se ven. `lejos`: cuánto les falta para llegar (en la entrada vienen todas juntas desde la derecha, con "Branding" adelante) */
  const cadaPalabra = (ver: (j: number, a: number, b: number) => void, lejos = 0) => {
    const fin = n * DS; let k = Math.floor(corre / ciclo) * PAL.length, a = Math.floor(corre / ciclo) * ciclo - corre + lejos;
    for (; a < fin; k++) { const j = ((k % PAL.length) + PAL.length) % PAL.length, w = PAL[j].w * em; if (a + w + AIRE * em > 0 && !(lejos > 0 && k < 0)) ver(j, a, a + w); a += w + AIRE * em; }
  };

  /* lo negro, de borde a borde y hasta abajo. `y`: su altura en cada x (en la entrada es toda la pantalla, que baja) */
  const loma = (c: Lienzo, y: (x: number) => number = cresta) => { c.beginPath(); c.moveTo(-2, H + 4); for (let x = -2; x < W + 8; x += 8) c.lineTo(x, y(x)); c.lineTo(W + 8, H + 4); c.closePath(); };
  /* las palabras y sus luces */
  const palabras = (c: Lienzo, lejos = 0, alfa = 1) => {
    const L: [number, number, number, number][] = [];
    cadaPalabra((j, a, b) => { for (const s of lejos > 0 ? [a, b] : [b]) { const q = s + (s === a ? -1 : 1) * AIRE * em / 2; if (q > -em * 2 && q < n * DS + em * 2 && !L.some((l) => Math.abs(l[3] - q) < 1)) L.push([...en(q).slice(0, 2) as Punto, prende[j], q]); } }, lejos);
    c.save(); c.globalAlpha *= alfa;
    for (const [x, y, k] of L) luzFranja(c, [x, y], em * 1.5, k);
    const color = c.createLinearGradient(0, 0, W, 0), N = Math.ceil(W / 14);
    for (let i = 0; i <= N; i++) { const x = W * i / N; let q = 0; for (const l of L) q += Math.exp(-(((x - l[0]) / (em * 1.35)) ** 2)); color.addColorStop(i / N, `rgb(${tono(COLOR, tope(q * 1.6)).map((v) => v.toFixed(0)).join()})`); }
    c.fillStyle = color;
    cadaPalabra((j, a, b) => {
      if (b < 0 || a > n * DS) return; const f = new Path2D();
      for (const l of PAL[j].l) { const [x, y, tx, ty] = en(a + l.c * em); f.addPath(l.f, new DOMMatrix([tx * em, ty * em, -ty * em, tx * em, x, y])); }
      c.save(); c.globalAlpha *= brillo[j]; c.fill(f); c.restore();
    }, lejos);
    c.restore();
  };

  return {
    get arriba() { return arriba; },
    /* mide todo según la pantalla y dice cuánto ocupa: en el medio y en las puntas. `falta`: los segundos de entrada que van a correr antes de que se quede quieta en su lugar */
    mide(ancho: number, altura: number, falta = 0) {
      W = ancho; H = altura; const pie = ancho < altura; dpr = Math.min(pie ? 3 : 2, devicePixelRatio || 1);
      em = Math.min(pie ? tope(ancho * 0.056, 18, 30) : tope(ancho * 0.0185, 18, 36), altura * 0.05); comba = Math.min(ancho * (pie ? 0.03 : 0.0165), altura * 0.05, 32); alto = Math.round(comba + em * 1.92);
      arriba = H - alto - 2; const y = (x: number) => cresta(x) + em * 0.98, px: number[] = [], py: number[] = []; let x = -em * 2;
      while (x < W + em * 2) { px.push(x); py.push(y(x)); x += DS / Math.hypot(1, y(x + 0.5) - y(x - 0.5)); }
      n = px.length; X = Float32Array.from(px); Y = Float32Array.from(py); TX = new Float32Array(n); TY = new Float32Array(n);
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; TX[i] = dx / l; TY[i] = dy / l; }
      marcha = tope(ancho * 0.034, 30, 60); ciclo = PAL.reduce((s, p) => s + p.w * em + AIRE * em, 0);
      const caja = H - arriba; lienzo.style.top = arriba + 'px'; lienzo.style.height = caja + 'px'; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(caja * dpr);
      if (Number.isNaN(corre)) corre = -cruce(AIRE * em * 0.94) - marcha * falta;             // la primera vez, "Branding" arranca a la izquierda
      return { medio: alto, puntas: alto - comba };
    },
    /* avanza el tiempo. vel: velocidad del scroll, que la apura; parada: alguien está mirando una palabra */
    paso(dt: number, vel: number, parada: boolean) {
      prisa += (vel - prisa) * (1 - Math.exp(-5 * dt)); ritmo += ((parada ? 0.12 : 1) - ritmo) * (1 - Math.exp(-6 * dt)); corre += dt * marcha * ritmo * (1 + Math.abs(prisa) * 6);
      const u = 1 - Math.exp(-9 * dt); brillo.forEach((b, j) => { brillo[j] = b + ((foco < 0 || foco === j ? 1 : 0.36) - b) * u; prende[j] += ((foco < 0 ? 1 : j === foco || (j + 1) % PAL.length === foco ? 1 : 0.4) - prende[j]) * u; });
    },
    pinta() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height); g.setTransform(dpr, 0, 0, dpr, 0, -arriba * dpr);
      loma(g); g.fillStyle = TINTA; g.fill(); g.save(); g.clip(); palabras(g); g.restore();
    },
    cresta, loma, palabras,
    mira(j: number) { foco = j; },
    /* qué palabra hay en ese lugar de la portada (-1: ninguna) */
    en(x: number, y: number) {
      if (x < 0 || x > W || y < cresta(x) || y > H) return -1; const s = cruce(x);
      let r = -1; cadaPalabra((j, a, b) => { if (s > a - AIRE * em / 2 && s < b + AIRE * em / 2) r = j; }); return r;
    },
    /* lleva una palabra al medio (para quien navega con teclado) */
    centra(j: number) { const m = cruce(W / 2); let mejor = 1e9; cadaPalabra((k, a, b) => { const d = (a + b) / 2 - m; if (k === j && Math.abs(d) < Math.abs(mejor)) mejor = d; }); if (mejor < 1e8) corre += mejor; },
  };
}
export type Cinta = ReturnType<typeof cinta>;
