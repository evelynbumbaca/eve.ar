/* ============================================================
   La luz de la página: un resplandor difuso, sin redondel ni borde (baja pareja desde el centro).
   Es la misma en la entrada, en la franja y en el final. Se dibuja una sola vez y después se estira y se mueve.
   · `luz`: para pintar sobre lo oscuro (tibia en el medio, naranja alrededor).
   · `luzFranja`: las que van entre palabra y palabra: más anchas y parejas, para que no se vea un punto.
   · `luzPapel`: para pintar sobre el fondo claro (un naranja que se va aclarando).
   ============================================================ */
export type Punto = [number, number];
type Lienzo = CanvasRenderingContext2D;

/* cuentas que se repiten en todas las escenas */
export const tope = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tramo = (t: number, a: number, b: number) => tope((t - a) / (b - a));
export const mez = (a: number, b: number, u: number) => a + (b - a) * u;
export const suave = (x: number) => x * x * (3 - 2 * x);
export const entraSale = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const rebota = (x: number, s = 1.5) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
/* pasa por dos puntos con la velocidad que se le pide en cada uno: así un recorrido de varios tramos no se nota partido */
export const curva = (t: number, a: number, b: number, pa: number, pb: number, va: number, vb: number) => {
  const d = b - a, u = tope((t - a) / d), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pa + (u3 - 2 * u2 + u) * d * va + (3 * u2 - 2 * u3) * pb + (u3 - u2) * d * vb;
};
/* color según una lista de paradas [posición, r, g, b] */
export const tono = (P: number[][], x: number): [number, number, number] => {
  let i = 1; while (i < P.length - 1 && x > P[i][0]) i++;
  const a = P[i - 1], b = P[i], u = tope((x - a[0]) / (b[0] - a[0] || 1)); return [mez(a[1], b[1], u), mez(a[2], b[2], u), mez(a[3], b[3], u)];
};

/* ---------- el resplandor ---------- */
const LADO = 512;
const azar = (() => { let z = 7; return () => (z = (z * 16807) % 2147483647) / 2147483647; })();
/* un pelín de grano en la transparencia: sin eso, en lo oscuro se marcan anillos */
const resplandor = (color: number[][], fuerza: (r: number) => number) => {
  let c: HTMLCanvasElement | null = null;
  return () => {
    if (c) return c; c = document.createElement('canvas'); c.width = c.height = LADO;
    const g = c.getContext('2d')!, im = g.createImageData(LADO, LADO), d = im.data, m = LADO / 2;
    for (let y = 0, i = 0; y < LADO; y++) for (let x = 0; x < LADO; x++, i += 4) {
      const r = Math.hypot(x + 0.5 - m, y + 0.5 - m) / m; if (r >= 1) continue;
      const [R, G, B] = tono(color, r); d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = tope(fuerza(r)) * 255 + azar() - 0.5;
    }
    g.putImageData(im, 0, 0); return c;
  };
};
const baja = (r: number, s: number, n: number) => Math.exp(-((r / s) ** n)), borde = (r: number) => (1 - r * r) ** 2;
const enOscuro = resplandor([[0, 255, 178, 140], [0.12, 246, 124, 82], [0.3, 228, 88, 48], [0.6, 206, 70, 35], [1, 180, 56, 26]], (r) => (0.84 * baja(r, 0.27, 1.35) + 0.11 * baja(r, 0.7, 2)) * borde(r));
const enFranja = resplandor([[0, 252, 154, 112], [0.18, 241, 112, 70], [0.4, 226, 85, 45], [1, 180, 56, 26]], (r) => (0.82 * baja(r, 0.34, 1.6) + 0.08 * baja(r, 0.75, 2)) * borde(r));
const enPapel = resplandor([[0, 226, 85, 45], [1, 226, 85, 45]], (r) => 0.46 * baja(r, 0.44, 1.5) * borde(r));

const pone = (que: () => HTMLCanvasElement) => (g: Lienzo, p: Punto, R: number, fuerza = 1, estira = 0, ang = 0) => {
  if (fuerza <= 0.002 || R <= 0) return; g.save(); g.globalAlpha *= tope(fuerza); g.translate(p[0], p[1]);
  if (estira) { g.rotate(ang); g.scale(1 + estira, 1 - estira * 0.42); }
  g.drawImage(que(), -R, -R, 2 * R, 2 * R); g.restore();
};
export const luz = pone(enOscuro), luzFranja = pone(enFranja), luzPapel = pone(enPapel);

/* grano muy fino para lo oscuro: le da cuerpo a la luz */
let tramaG: HTMLCanvasElement | null = null;
export const grano = (g: Lienzo, w: number, h: number, a: number) => {
  if (!tramaG) { tramaG = document.createElement('canvas'); tramaG.width = tramaG.height = 192; const t = tramaG.getContext('2d')!, im = t.createImageData(192, 192); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = 14; im.data[i + 1] = 13; im.data[i + 2] = 10; im.data[i + 3] = 255 * azar(); } t.putImageData(im, 0, 0); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = g.createPattern(tramaG, 'repeat')!; g.fillRect(0, 0, w, h); g.restore();
};

/* ---------- las letras que la luz va mostrando ----------
   Un mapa chico (una celda por unidad del logo) recuerda cuánto se iluminó cada lugar y cuán tibio está.
   Donde la luz ya pasó queda encendido; recién iluminado es naranja y se va enfriando. */
export const LARGO = 141.732, ALTO = 51.6241;                 // tamaño del logo
export function revela(letras: string[]) {
  const forma = new Path2D(letras.join(' ')), w = 142, h = 52, luzEn = new Float32Array(w * h), calor = new Float32Array(w * h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const m = c.getContext('2d')!, im = m.createImageData(w, h), d = im.data;
  const T = Array.from({ length: 65 }, (_, i) => tono([[0, 250, 249, 245], [0.28, 253, 214, 196], [0.62, 250, 142, 102], [0.86, 255, 190, 158], [1, 255, 232, 217]], i / 64));
  const LLENO = 27, NADA = 78, TIBIO = 25;                    // hasta dónde alumbra, en unidades del logo
  return {
    forma,
    get listo() { return luzEn[0] > 0.999 && luzEn[w - 1] > 0.999 && calor[w * 26 + w - 2] < 0.004 && calor[w * 26 + 1] < 0.004; },
    /* la luz está en p (en las medidas del logo) y pasaron dt segundos */
    paso(p: Punto, dt: number, fuerza = 1) {
      const k = Math.exp(-dt / 0.15);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const r = Math.hypot(x + 0.5 - p[0], y + 0.5 - p[1]), a = r > NADA ? 0 : suave(tope((NADA - r) / (NADA - LLENO))) * fuerza; if (a > luzEn[i]) luzEn[i] = a;
        const q = calor[i] * k, n = r > 90 ? 0 : Math.exp(-((r / TIBIO) ** 2)) * fuerza; calor[i] = n > q ? n : q;
      }
    },
    /* con el lienzo ya puesto en las medidas del logo */
    pinta(g: Lienzo) {
      for (let i = 0, j = 0; i < luzEn.length; i++, j += 4) { const a = luzEn[i], t = T[(calor[i] * 64) | 0], k = (1 - a) ** 0.6; d[j] = mez(t[0], 232, k); d[j + 1] = mez(t[1], 90, k); d[j + 2] = mez(t[2], 50, k); d[j + 3] = a * 255; }   // lo que recién empieza a verse es naranja, como la luz
      m.putImageData(im, 0, 0); g.save(); g.clip(forma); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore();
    },
  };
}
