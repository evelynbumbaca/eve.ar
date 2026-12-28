/* ============================================================
   La "v" del logo escrita por la luz: aparece por donde pasa, con el frente difuso;
   la tinta sale clara, como si la luz la atravesara, y enseguida se pone negra.
   Cada lugar de la letra sabe a qué altura del recorrido le toca; con eso alcanza para todo.
   ============================================================ */
import { mez, suave, tono, tope, type Punto } from './luz';

/* por dónde va la luz adentro de la letra, en las medidas del logo */
const EJE = 'M 54.4 15.4 C 49.6 18.2 46.9 14.4 47.4 10.2 C 48 5.6 53 4.6 60 4.6 L 74.6 4.6 C 72 11.4 67.4 18 62.6 24.4 C 57 31.6 54.8 37 54.8 42 C 54.8 47.4 58.6 49.8 64 49 C 74 47.4 84 34.6 90 22.4 C 93 15.8 94 9.8 93.9 5';
const FRENTE = 19, COLA = 15, X0 = 45, ANCHO = 56, ALTO = 54, Y0 = -1, FINO = 2;    // largo del frente difuso y de lo tibio; zona del mapa y celdas por unidad
const TIBIO = Array.from({ length: 65 }, (_, i) => tono([[0, 22, 21, 15], [0.3, 56, 48, 41], [0.65, 134, 111, 96], [1, 226, 196, 175]], i / 64));

export function trazoV(letra: string) {
  const forma = new Path2D(letra), m = document.createElementNS('http://www.w3.org/2000/svg', 'path'); m.setAttribute('d', EJE);
  const largo = m.getTotalLength(), N = 240, P: Punto[] = Array.from({ length: N + 1 }, (_, i) => { const q = m.getPointAtLength(largo * i / N); return [q.x, q.y]; });
  const w = ANCHO * FINO, h = ALTO * FINO, turno = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const px = X0 + (x + 0.5) / FINO, py = Y0 + (y + 0.5) / FINO; let d = 1e9, k = 0; for (let j = 0; j <= N; j++) { const q = (P[j][0] - px) ** 2 + (P[j][1] - py) ** 2; if (q < d) { d = q; k = j; } } turno[i] = largo * k / N + Math.sqrt(d) * 0.4; }
  /* se empareja con los vecinos: así, donde el recorrido dobla en punta, el frente no se ve partido */
  for (let v = 0; v < 3; v++) for (const paso of [1, w]) { const o = turno.slice(); for (let i = 0; i < o.length; i++) { let s = 0, n = 0; for (let k = -4; k <= 4; k++) { const j = i + k * paso; if (j < 0 || j >= o.length || (paso === 1 && ((j / w) | 0) !== ((i / w) | 0))) continue; s += o[j]; n++; } turno[i] = s / n; } }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g2 = c.getContext('2d')!, im = g2.createImageData(w, h), D = im.data;
  return {
    /* dónde está la luz cuando va por u (de 0 a 1) */
    punta(u: number): Punto { const x = tope(u) * N, i = Math.min(N - 1, x | 0), f = x - i; return [mez(P[i][0], P[i + 1][0], f), mez(P[i][1], P[i + 1][1], f)]; },
    /* cierra: de 0 a 1, cuánto se completó el final; calor: de 1 a 0, cuánto falta para que se enfríe */
    pinta(g: CanvasRenderingContext2D, u: number, cierra: number, calor: number) {
      if (u <= 0) return; if (cierra >= 1 && calor <= 0) { g.fillStyle = '#16150f'; g.fill(forma); return; }
      const L = mez(-FRENTE * 0.5, largo, tope(u)) + cierra * FRENTE * 0.75;
      for (let i = 0, j = 0; i < turno.length; i++, j += 4) { const q = L - turno[i], a = suave(tope(q / FRENTE + 0.5)), t = TIBIO[(Math.max(1 - a, Math.min(1, Math.exp(-(q - FRENTE * 0.3) / COLA)) * calor) * 64) | 0]; D[j] = t[0]; D[j + 1] = t[1]; D[j + 2] = t[2]; D[j + 3] = a * 255; }
      g2.putImageData(im, 0, 0); g.save(); g.clip(forma); g.imageSmoothingQuality = 'high'; g.drawImage(c, X0, Y0, ANCHO, ALTO); g.restore();
    },
  };
}
