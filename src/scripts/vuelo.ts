/* ============================================================
   El vuelo de las hojas: dónde está cada trabajo mientras gira alrededor del logo.
   Todas van en la misma vuelta y para el mismo lado, repartidas en alto: la mitad pasa por arriba y la otra por abajo.
   · Atrás, chicas y lavadas, cruzan por detrás de "eve" y se ven entre las letras.
   · Adelante, grandes y a pleno, pasan por arriba o por abajo del logo: nunca lo tapan.
   En compu la vuelta es ancha y baja; en el celu, angosta y alta: usa el lugar que haya.
   ============================================================ */
import type { Hoja } from './hojas';

export interface Lugar {
  W: number; cx: number; cy: number;           // ancho de la pantalla y centro del logo
  lw: number; lh: number;                      // tamaño del logo
  techo: number; piso: number;                 // hasta dónde pueden subir y bajar las hojas
  ancho: number;                               // ancho de una hoja cuando pasa adelante
}
const RAD = Math.PI / 180, TAU = Math.PI * 2, LEJOS = 2.8;   // desde dónde se mira la vuelta, en radios
const mez = (a: number, b: number, t: number) => a + (b - a) * t;
const tope = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/* siempre los mismos números "al azar": cada hoja tiene su carácter y no cambia entre visitas */
const azar = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export function vuelo(formas: number[]) {
  const n = formas.length; let L: Lugar, R = 600;
  const alto = (i: number, c: number) => {               // altura en la pantalla según qué tan adelante está (c: 1 adelante, 0 al costado, -1 atrás)
    const s = i % 2 ? -1 : 1, lugar = s > 0 ? L.piso - L.cy : L.cy - L.techo, h = L.ancho / Math.sqrt(formas[i] * 1.12) * 0.98;
    const cerca = L.lh / 2 + h * 0.56 + 12, lejos = Math.max(cerca, lugar - h * 0.56), fr = Math.min(mez(cerca, lejos, azar(i, 3)), lugar - h * 0.5);
    const co = mez(0.12, 0.82, azar(i, 2)) * (lugar - h * 0.34), at = mez(-0.1, 0.62, azar(i, 6)) * L.lh;
    return s * (co + (fr - at) / 2 * c + ((fr + at) / 2 - co) * c * c);
  };
  const punto = (i: number, th: number): [number, number, number, number] => {
    const c = Math.sin(th), r = R * (1 + (azar(i, 1) - 0.5) * 0.16), f = LEJOS / (LEJOS - c);
    return [r * Math.cos(th) * f, alto(i, c), f, c];
  };
  return {
    n,
    angulo: (i: number, vueltas: number) => (i / n + vueltas) * TAU,
    get radio() { return R; },
    /* la vuelta más ancha que entra sin que ninguna hoja se salga por los costados */
    mide(l: Lugar) { L = l; R = Math.min(780, (Math.min(L.cx, L.W - L.cx) - 10 - L.ancho * 0.4) / 1.16); },
    /* th = ángulo en la vuelta, t = segundos (para que cada hoja se mueva con el aire) */
    hoja(i: number, th: number, t: number): Hoja {
      const [x, y, f, c] = punto(i, th), a = punto(i, th - 0.03), b = punto(i, th + 0.03), dx = b[0] - a[0], dy = b[1] - a[1];
      const as = formas[i], w = L.ancho * (1 - 1 / LEJOS) * f * Math.sqrt(as / 1.12), aire = Math.sin(t * 0.62 + i * 1.7);
      const lado = Math.cos(th);
      const cae = Math.atan2(dy * Math.sign(dx || 1), Math.abs(dx) + 1e-6) * Math.abs(c) * 0.45;       // se inclina siguiendo el camino
      return {
        x: L.cx + x, y: L.cy + y, w, h: w / as, z: c,
        rx: (azar(i, 7) - 0.5) * 16 * RAD + 0.07 * Math.sin(t * 0.43 + i), ry: -lado * 45 * RAD + 0.12 * Math.sin(t * 0.37 + i * 2.1), rz: cae + (azar(i, 5) - 0.5) * 13 * RAD + 0.035 * Math.sin(t * 0.5 + i * 1.3),
        arco: (azar(i, 8) > 0.45 ? 1 : -1) * (54 + 30 * azar(i, 4) + 13 * aire) * (1 - 0.38 * lado * lado) * RAD, dir: (azar(i, 9) - 0.5) * (azar(i, 10) > 0.72 ? 230 : 74) * RAD, onda: 0.011, fase: t * 0.95 + i * 2,
        velo: mez(0.58, 0, tope((c + 0.85) / 1.25)), alfa: 1, sombra: mez(0.08, 0.34, (c + 1) / 2), suave: Math.max(0, -c) * 0.7,
      };
    },
  };
}
