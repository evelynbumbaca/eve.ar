/* ============================================================
   La luz de la página. Hay una sola regla: la luz está en la página, así que LO NEGRO SIEMPRE LA TAPA.
   · Sobre el papel es un resplandor suave, sin redondel ni borde: es la que sigue al mouse (BackLight). En la
     entrada, además, saca de la penumbra a toda la página (`pagina`).
   · Detrás de lo negro no se ve. Solo asoma por las letras, que son como ventanas (`ventana`).
   · `luzFranja`: las lucecitas que separan las palabras de la franja.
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
/* un pelín de grano en la transparencia: sin eso se marcan anillos */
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
const enFranja = resplandor([[0, 255, 240, 226], [0.2, 247, 212, 190], [0.5, 190, 150, 128], [1, 110, 84, 68]], (r) => (0.9 * baja(r, 0.2, 1.5) + 0.1 * baja(r, 0.55, 1.6)) * borde(r));

const pone = (que: () => HTMLCanvasElement) => (g: Lienzo, p: Punto, R: number, fuerza = 1, estira = 0, ang = 0) => {
  if (fuerza <= 0.002 || R <= 0) return; g.save(); g.globalAlpha *= tope(fuerza); g.translate(p[0], p[1]);
  if (estira) { g.rotate(ang); g.scale(1 + estira, 1 - estira * 0.42); }
  g.drawImage(que(), -R, -R, 2 * R, 2 * R); g.restore();
};
export const luzFranja = pone(enFranja);

/* la luz del mouse (BackLight): pintada sobre el color del papel y con el mismo grano, para que no se marquen anillos */
export function lumbre() {
  const n = 320, m = n / 2, c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = n;
  const im = g.createImageData(n, n), d = im.data;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) {
    const r = Math.min(1, Math.hypot(x + 0.5 - m, y + 0.5 - m) / m), a = 0.92 * baja(r, 0.5, 1.6) * borde(r), T = tono([[0, 255, 205, 172], [0.7, 251, 190, 152]], r);
    for (let k = 0; k < 3; k++) d[i + k] = mez([250, 249, 245][k], T[k], a) + azar() - 0.5; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

/* ---------- la página iluminada ----------
   La luz sobre toda la página, calculada en un mapa chico que el navegador agranda: así es pareja aunque se
   mueva rápido y deje estela. Donde no llega, el papel está en penumbra. */
export interface Foco { x: number; y: number; R: number; f: number }   // dónde, de qué tamaño y con cuánta fuerza
const CAE = Float32Array.from({ length: 513 }, (_, i) => { const r = Math.sqrt(i / 512); return 0.88 * baja(r, 0.46, 1.5) * borde(r); }), LEJOS = Float32Array.from({ length: 513 }, (_, i) => { const r = Math.sqrt(i / 512); return baja(r, 0.5, 2) * borde(r); });
const GRANO = Float32Array.from({ length: 8192 }, () => (azar() - 0.5) * 1.7);
export function pagina(lienzo: HTMLCanvasElement) {
  const g = lienzo.getContext('2d')!; let w = 0, h = 0, c = 6, im: ImageData, A = new Float32Array(0);
  return {
    mide(W: number, H: number) { c = Math.max(5, Math.sqrt(W * H / 30000)); w = lienzo.width = Math.ceil(W / c); h = lienzo.height = Math.ceil(H / c); im = g.createImageData(w, h); A = new Float32Array(w * h); },
    /* la primera luz es la que está ahora; las demás, su estela */
    pinta(luces: Foco[], noche: number) {
      A.fill(0); const D = im.data, [l] = luces, k2 = 1 / (l.R * 2.3) ** 2;
      for (const { x, y, R, f } of luces) {
        if (f < 0.004) continue; const x0 = Math.max(0, Math.floor((x - R) / c)), x1 = Math.min(w, Math.ceil((x + R) / c)), y1 = Math.min(h, Math.ceil((y + R) / c)), k = 512 / (R * R);
        for (let j = Math.max(0, Math.floor((y - R) / c)); j < y1; j++) { const dy = ((j + 0.5) * c - y) ** 2; for (let i = x0, n = j * w + x0; i < x1; i++, n++) { const q = (((i + 0.5) * c - x) ** 2 + dy) * k; if (q < 512) A[n] += CAE[q | 0] * f * (1 - A[n]); } }
      }
      for (let j = 0, n = 0, m = 0; j < h; j++) { const dy = ((j + 0.5) * c - l.y) ** 2; for (let i = 0; i < w; i++, n++, m += 4) {
        const a = A[n], q = (((i + 0.5) * c - l.x) ** 2 + dy) * k2, b = noche > 0 ? noche * (1 - (q < 1 ? LEJOS[(q * 512) | 0] : 0)) : 0;
        const r1 = 250 - 34 * b, g1 = 249 - 46 * b, b1 = 245 - 57 * b; D[m] = r1 + (255 - r1) * a + GRANO[m & 8191]; D[m + 1] = g1 + (206 + 18 * a - g1) * a + GRANO[(m + 1) & 8191]; D[m + 2] = b1 + (172 + 26 * a - b1) * a + GRANO[(m + 2) & 8191]; D[m + 3] = 255;
      } }
      g.putImageData(im, 0, 0);
    },
    nada() { g.clearRect(0, 0, w, h); },
  };
}

/* ---------- las letras como ventanas ----------
   La luz pasa por detrás de lo negro y se ve solo a través de las letras. Cuando se enciende, quedan del color del papel.
   Se calcula en un mapa chico (una celda por unidad del logo) y se recorta con la forma de las letras. */
export const LARGO = 141.732, ALTO = 51.6241;                 // tamaño del logo
export const PAPEL = '#faf9f5';
export const VENTANA = [[0, 22, 21, 15], [0.1, 36, 32, 26], [0.3, 92, 78, 67], [0.55, 179, 155, 138], [0.78, 238, 217, 200], [1, 255, 248, 240]];
export function ventana(letras: string[]) {
  const forma = new Path2D(letras.join(' ')), w = 142, h = 52, c = document.createElement('canvas'); c.width = w; c.height = h;
  const m = c.getContext('2d')!, im = m.createImageData(w, h), d = im.data, C = Array.from({ length: 129 }, (_, i) => tono(VENTANA, i / 128));
  return {
    forma,
    /* con el lienzo puesto en las medidas del logo. p: dónde está la luz; fuerza: cuánto alumbra; prende: de 0 a 1, cuánto se encendió todo (se abre desde la luz);
       cola: hacia dónde queda un rato lo que ya iluminó (1: a la izquierda, -1: a la derecha) */
    pinta(g: Lienzo, p: Punto, fuerza: number, prende: number, cola = 1) {
      if (prende >= 1) { g.fillStyle = PAPEL; g.fill(forma); return; }
      for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
        const dx = x + 0.5 - p[0], dy = y + 0.5 - p[1], a = Math.hypot(dx / (dx * cola < 0 ? 50 : 27), dy / 34), v = Math.exp(-(a ** 1.7)) * fuerza, k = suave(tope((prende * 270 - Math.hypot(dx, dy)) / 110)), t = C[(Math.max(v, k) * 128) | 0];
        d[j] = mez(t[0], 250, k); d[j + 1] = mez(t[1], 249, k); d[j + 2] = mez(t[2], 245, k); d[j + 3] = 255;
      }
      m.putImageData(im, 0, 0); g.save(); g.clip(forma); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore();
    },
  };
}
