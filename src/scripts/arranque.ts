/* ============================================================
   La entrada de la portada, en dos segundos y medio:
   1. todo oscuro; una luz difusa cruza y va mostrando "eve";
   2. lo oscuro baja con el borde curvo, como el telón de las transiciones: por donde pasa
      aparece la página, y el logo cambia de blanco a negro en el mismo borde;
   3. abajo se queda convertido en la franja, y la luz la recorre prendiendo las palabras.
   Se ve una vez por visita y cualquier gesto (rueda, dedo, teclado, clic) la termina enseguida.
   ============================================================ */
import { ALTO, LARGO, curva, grano, luz, luzPapel, mez, revela, suave, tope, tramo, type Punto } from './luz';
import { TINTA, type Cinta } from './cinta';

/* tiempos, en segundos */
const T = { cruza: 0.95, camara: [0.84, 1.88], baja: [0.86, 1.92], piso: [1.4, 2], gira: 1.38, entra: 1.78, sale: 2.36, fin: 2.5 } as const;
export const DURA = T.fin;                                    // para que la franja sepa dónde va a estar cada palabra
/* arranca despacio y se apoya suave */
const cae = (x: number) => mez(suave(x), 1 - (1 - x) ** 2.6, 0.45 * x);

export interface Escena { stage: HTMLElement; eve: HTMLElement; tela: HTMLCanvasElement; cinta: Cinta; demora: number }

export function arranque({ stage, eve, tela, cinta, demora }: Escena) {
  const g = tela.getContext('2d')!, svg = eve.querySelector('svg')!, logo = revela(Array.from(svg.querySelectorAll('path')).map((p) => p.getAttribute('d')!));
  let W = 0, H = 0, dpr = 1, chico = false, caja = { x: 0, y: 0, w: 1, h: 1 }, Z = 2, t = -demora, hecho = 0, apuro = 1, activo = true, final: Punto = [0, 0];

  /* ---------- cámara: "eve" empieza grande y en el medio, y termina en su lugar ---------- */
  const camara = (q = t) => { const e = cae(tramo(q, T.camara[0], T.camara[1])), z = Z ** (1 - e); return { z, x: mez(W / 2 - caja.x - caja.w / 2, 0, e), y: mez(H * 0.5 - caja.y - caja.h / 2, 0, e) }; };
  const enLogo = (ux: number, uy: number): Punto => [W / 2 + (ux - LARGO / 2) * caja.w * Z / LARGO, H * 0.5 + (uy - ALTO / 2) * caja.h * Z / ALTO];
  /* ---------- por dónde va la luz: cruza el logo, dobla con lo oscuro y vuelve por la franja ---------- */
  const donde = (q: number): Punto => {
    const a = enLogo(-34, 33), b = enLogo(LARGO / 2, 22), c = enLogo(chico ? 143 : 158, 27), xe = W * 0.86, ye = cinta.altura(xe), d: Punto = [chico ? W * 0.9 : Math.min(W * 1.02, c[0] + W * 0.03), mez(c[1], ye, 0.6)], xs = -W * 0.16;
    const m = T.cruza / 2, vx = (c[0] - a[0]) / T.cruza, ve = -(xe - xs) / (T.sale - T.entra) * 0.82, vy = (ye - c[1]) / (T.entra - T.cruza);
    if (q < m) return [curva(q, 0, m, a[0], b[0], vx * 0.9, vx * 1.08), curva(q, 0, m, a[1], b[1], (b[1] - a[1]) / m * 1.5, 0)];
    if (q < T.cruza) return [curva(q, m, T.cruza, b[0], c[0], vx * 1.08, vx * 0.7), curva(q, m, T.cruza, b[1], c[1], 0, vy * 0.35)];
    if (q < T.gira) return [curva(q, T.cruza, T.gira, c[0], d[0], vx * 0.7, 0), curva(q, T.cruza, T.gira, c[1], d[1], vy * 0.35, vy * 1.35)];
    if (q < T.entra) return [curva(q, T.gira, T.entra, d[0], xe, 0, ve * 0.75), curva(q, T.gira, T.entra, d[1], ye, vy * 1.35, 0)];
    const x = curva(q, T.entra, T.sale, xe, xs, ve * 0.75, ve * 1.3); return [x, cinta.altura(x)];
  };

  const mide = () => {
    if (!activo) return; const b = stage.getBoundingClientRect(); W = b.width; H = b.height; chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1, Math.sqrt(6e6 / (W * H)));
    svg.style.transform = ''; const q = svg.getBoundingClientRect(); caja = { x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height };
    Z = Math.max(1, Math.min((chico ? 0.86 : 0.66) * W / caja.w, 0.56 * H / caja.h)); tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); pinta();
  };

  const pinta = () => {
    const c = camara(), p = donde(Math.max(0, t)), an = donde(Math.max(0, t - 0.012)), v = Math.hypot(p[0] - an[0], p[1] - an[1]) / 0.012, ang = Math.atan2(p[1] - an[1], p[0] - an[0]);
    svg.style.transform = t < T.camara[1] ? `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px) scale(${c.z.toFixed(5)})` : '';
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* lo oscuro: toda la pantalla, que baja con el borde curvo hasta ser la franja */
    const e = cae(tramo(t, T.baja[0], T.baja[1])), f = cae(tramo(t, T.piso[0], T.piso[1])), panza = H * (chico ? 0.1 : 0.15), curvo = (x: number) => 1 - Math.sqrt(Math.max(0, 1 - ((x - W / 2) / (W * 0.525)) ** 2));
    /* un arco parejo, igual que el telón; la curva de la franja recién aparece cuando se apoya */
    const m = cinta.medio, r = cinta.alto / 2, ea = suave(tramo(e, 0.45, 1)), fa = suave(tramo(f, 0.35, 1));
    cinta.contorno(g, (x, y, abajo) => (abajo ? mez(m + r, y, fa) + (1 - f) * (H * 0.34 + panza) - panza * 0.6 * curvo(x) * Math.sin(Math.PI * f) : mez(m - r, y, ea) - (1 - e) * (H * 1.02 + panza) + panza * curvo(x) * (1 - e ** 3)));
    g.fillStyle = TINTA; g.fill(); g.save(); g.clip();
    /* la luz sobre lo oscuro */
    const s = caja.w * Z / LARGO, enFranja = suave(tramo(t, T.gira, T.entra)), R = mez(chico ? 92 * s : 80 * s, cinta.alto * 3.2, enFranja), fuerza = suave(tramo(t, 0, 0.3)) * (1 - tramo(t, T.sale - 0.06, T.sale));
    luz(g, p, R, fuerza * mez(0.94, 1, enFranja), Math.min(0.5, v / 4200), ang);
    if (e < 1) grano(g, tela.width, tela.height, 0.07 * (1 - e));
    /* "eve", encendida por donde pasó la luz */
    if (e < 0.999) { g.save(); g.translate(caja.x + caja.w / 2 + c.x, caja.y + caja.h / 2 + c.y); g.scale(caja.w / LARGO * c.z, caja.h / ALTO * c.z); g.translate(-LARGO / 2, -ALTO / 2); if (logo.listo) { g.fillStyle = '#faf9f5'; g.fill(logo.forma); } else logo.pinta(g); g.restore(); }
    /* las palabras de la franja */
    const L = t > T.gira ? cinta.palabras(g, p[0]) : []; g.restore(); if (L.length) cinta.escapa(g, L);
    /* lo que se escapa sobre el papel */
    if (t > T.baja[0]) { g.save(); g.globalCompositeOperation = 'destination-over'; luzPapel(g, p, R * 1.1, fuerza * 0.9); g.restore(); }
    final = p;
  };

  const fin = () => { activo = false; svg.style.transform = ''; tela.width = tela.height = 1; tela.style.display = 'none'; const b = stage.getBoundingClientRect(); dispatchEvent(new CustomEvent('eve:luz', { detail: [tope(final[0], 0, W) + b.left, final[1] + b.top] })); };

  mide();
  return {
    get activo() { return activo; },
    get apuro() { return apuro; },
    get cam() { return camara(); },                            // la portada entera se aleja junto con el logo
    get rol() { return activo ? tramo(t, 1.75, 2.2) : 1; },
    /* cuánto más rápido gira la órbita: salen lanzados y se van calmando */
    get impulso() { return activo && t > T.baja[0] ? 1 + 24 * Math.exp(-2.6 * (t - T.baja[0])) : 1; },
    apura: () => { if (activo) apuro = 4; },
    termina: () => { if (activo) fin(); },
    mide,
    paso(dt: number) {
      if (!activo) return; t += dt * apuro;
      /* las letras se iluminan en pasos cortos y parejos: se ve igual en cualquier pantalla */
      const s = caja.w * Z / LARGO, sy = caja.h * Z / ALTO; for (; hecho < Math.min(t, T.gira); hecho += 1 / 200) { const p = donde(hecho); if (!logo.listo || hecho < T.cruza) logo.paso([(p[0] - W / 2) / s + LARGO / 2, (p[1] - H * 0.5) / sy + ALTO / 2], 1 / 200, suave(tramo(hecho, 0, 0.22))); }
      if (t >= T.fin) fin(); else pinta();
    },
  };
}
