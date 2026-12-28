/* ============================================================
   La entrada de la portada, en tres segundos. La luz está siempre atrás de lo negro:
   1. todo oscuro; la luz pasa por detrás y se va viendo que dice "eve", solo a través de las letras;
   2. se enciende;
   3. lo negro cae con el borde curvo, como el telón de las transiciones, y la luz que tenía atrás ilumina la página
      (que arranca en penumbra). El logo cambia de blanco a negro en el mismo borde;
   4. la luz queda suelta y da una vuelta y media, rápida, alrededor del logo: por donde pasa aparecen los trabajos;
   5. lo negro se apoya abajo de todo y queda como la franja, con las palabras que entran corriendo y se calman.
   Se ve una vez por visita y cualquier gesto (rueda, dedo, teclado, clic) la termina enseguida.
   ============================================================ */
import { ALTO, LARGO, mez, pagina, suave, tope, tramo, ventana, type Foco } from './luz';
import { TINTA, type Cinta } from './cinta';

/* tiempos, en segundos */
const T = { pasa: [0.04, 0.9], prende: [0.86, 1.2], baja: [1.04, 1.96], camara: [1.02, 1.94], franja: [1.66, 2.9], fin: 3 } as const;
export const DURA = T.fin;                                    // para que la franja sepa dónde va a estar cada palabra
const TAU = Math.PI * 2, ADELANTE = Math.PI / 2, VUELTAS = 1.5;   // la vuelta sale de adelante (abajo del logo) y termina atrás
/* arranca despacio y se apoya suave */
const cae = (x: number) => mez(suave(x), 1 - (1 - x) ** 2.6, 0.45 * x);

type Camara = { z: number; x: number; y: number };
export interface Escena {
  stage: HTMLElement; eve: HTMLElement; tela: HTMLCanvasElement; fondo: HTMLCanvasElement; cinta: Cinta;
  n: number;                                                  // cuántos proyectos hay
  orbita: (th: number, cam: Camara) => [number, number, number];   // punto de la órbita en la pantalla y si está adelante (1) o atrás (-1)
  angulo: (i: number) => number;                              // dónde está cada proyecto ahora
  demora: number;                                             // segundos de espera antes de empezar
}

export function arranque({ stage, eve, tela, fondo, cinta, n, orbita, angulo, demora }: Escena) {
  const g = tela.getContext('2d')!, papel = pagina(fondo), svg = eve.querySelector('svg')!, logo = ventana(Array.from(svg.querySelectorAll('path')).map((e) => e.getAttribute('d')!));
  let W = 0, H = 0, dpr = 1, chico = false, caja = { x: 0, y: 0, w: 1, h: 1 }, Z = 2, t = -demora, apuro = 1, activo = true, suelta = 1.5, caida = 0;
  const nacio: number[] = Array(n).fill(-1), falta: number[] = [];

  /* ---------- cámara: "eve" empieza grande y en el medio, y termina en su lugar ---------- */
  const camara = (q = t): Camara => { const e = cae(tramo(q, T.camara[0], T.camara[1])), z = Z ** (1 - e); return { z, x: mez(W / 2 - caja.x - caja.w / 2, 0, e), y: mez(H * 0.5 - caja.y - caja.h / 2, 0, e) }; };

  /* ---------- lo negro: su borde de arriba en cada x ---------- */
  const borde = (q: number, x: number) => {
    const e = cae(tramo(q, T.baja[0], T.baja[1])), panza = H * (chico ? 0.1 : 0.15), c = 1 - Math.sqrt(Math.max(0, 1 - ((x - W / 2) / (W * 0.525)) ** 2)), f = suave(tramo(e, 0.55, 1));
    return mez(cinta.cresta(W / 2) + panza * c * (1 - e ** 4), cinta.cresta(x), f) - (1 - e) * (cinta.cresta(W / 2) + panza + 4);
  };

  /* ---------- la luz sobre la página ---------- */
  const gira = (u: number) => ADELANTE + VUELTAS * TAU * (1 - (1 - u ** 1.35) ** 2.15);
  const sol = (q: number): Foco => {
    const grande = chico ? H * 0.4 : Math.max(W * 0.36, H * 0.6), paso = chico ? W * 0.44 : Math.min(W * 0.19, 330), aparece = suave(tramo(q, T.baja[0], T.baja[0] + 0.22));
    if (q <= suelta) return { x: mez(W / 2, orbita(ADELANTE, camara(suelta))[0], suave(tramo(q, T.baja[0], suelta))), y: borde(q, W / 2) + H * 0.03, R: grande, f: aparece };
    /* se suelta con la velocidad que traía y dobla hacia la órbita */
    const s = q - suelta, u = tramo(q, suelta, T.fin - 0.02), o = orbita(gira(u), camara(q)), fin = suave(tramo(u, 0.72, 1)), cx = caja.x + caja.w / 2, cy = caja.y + caja.h / 2, r = paso * mez(0.8, 1.12, (o[2] + 1) / 2);
    return { x: mez(o[0], cx, fin * 0.75), y: mez(o[1], cy, fin * 0.75) + caida * s * Math.exp(-s / 0.085), R: mez(mez(grande, r, suave(tope(s / 0.3))), grande * 0.9, fin), f: aparece * (1 - suave(tramo(u, 0.74, 1))) };
  };

  const mide = () => {
    if (!activo) return; const b = stage.getBoundingClientRect(); W = b.width; H = b.height; chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1, Math.sqrt(6e6 / (W * H)));
    svg.style.transform = ''; const q = svg.getBoundingClientRect(); caja = { x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height };
    Z = Math.max(1, Math.min((chico ? 0.86 : 0.66) * W / caja.w, 0.56 * H / caja.h)); tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); papel.mide(W, H);
    /* la luz se suelta cuando lo negro pasa por la parte de adelante de la órbita */
    let a: number = T.baja[0], z: number = T.baja[1]; for (let i = 0; i < 20; i++) { const m = (a + z) / 2; if (borde(m, W / 2) + H * 0.03 < orbita(ADELANTE, camara(m))[1]) a = m; else z = m; } suelta = a; caida = (borde(a, W / 2) - borde(a - 0.02, W / 2)) / 0.02;
    pinta();
  };

  /* ---------- la página, iluminada desde atrás de lo negro ---------- */
  const ilumina = () => {
    if (t < T.baja[0]) return papel.nada(); const l = sol(t), luces = [l];
    /* la estela: lo que tarda el ojo en soltar una luz que pasa rápido */
    for (let k = 1, a = l; k <= 14 && t - (k - 1) * 0.014 > suelta; k++) { const q = sol(Math.max(suelta, t - k * 0.014)); luces.push({ x: (q.x + a.x) / 2, y: (q.y + a.y) / 2, R: q.R * mez(1, 0.6, k / 14), f: q.f * (1 - k / 15) ** 1.2 * tope(Math.hypot(q.x - a.x, q.y - a.y) / (q.R * 0.7)) }); a = q; }
    papel.pinta(luces, 1 - suave(tramo(t, suelta - 0.05, suelta + 0.8)));
  };

  const pinta = () => {
    const c = camara(); svg.style.transform = t < T.camara[1] ? `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px) scale(${c.z.toFixed(5)})` : '';
    ilumina();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cinta.loma(g, (x) => borde(t, x)); g.fillStyle = TINTA; g.fill(); g.save(); g.clip();
    /* "eve": una ventana en lo negro */
    if (t < T.baja[1]) {
      const u = tramo(t, T.pasa[0], T.pasa[1]), x = mez(-30, 146, mez(u, suave(u), 0.35)), y = 25 - 7 * Math.sin(Math.PI * u);
      g.save(); g.translate(caja.x + caja.w / 2 + c.x, caja.y + caja.h / 2 + c.y); g.scale(caja.w / LARGO * c.z, caja.h / ALTO * c.z); g.translate(-LARGO / 2, -ALTO / 2);
      logo.pinta(g, [x, y], suave(tramo(t, 0, 0.16)), tramo(t, T.prende[0], T.prende[1])); g.restore();
    }
    /* las palabras de la franja entran corriendo desde la derecha y se calman */
    const f = tramo(t, T.franja[0], T.franja[1]); if (f > 0) cinta.palabras(g, W * (1 - f) ** 3.4, suave(tope(f / 0.12)));
    g.restore();
  };

  const fin = () => {
    activo = false; nacio.fill(-99); svg.style.transform = ''; for (const c of [tela, fondo]) { c.width = c.height = 1; c.style.display = 'none'; }
    const b = stage.getBoundingClientRect(); dispatchEvent(new CustomEvent('eve:luz', { detail: [caja.x + caja.w / 2 + b.left, caja.y + caja.h / 2 + b.top] }));
  };

  mide();
  return {
    get activo() { return activo; },
    get apuro() { return apuro; },
    get cam() { return camara(); },                            // la portada entera se aleja junto con el logo
    get rol() { return activo ? tramo(t, 2.1, 2.6) : 1; },
    /* cuánto más rápido gira la órbita: salen lanzados y se van calmando */
    get impulso() { return activo && t > suelta ? 1 + 26 * Math.exp(-2.4 * (t - suelta)) : 1; },
    /* cada proyecto: 0 = todavía no está, 1 = ya terminó de aparecer */
    nace: (i: number) => (nacio[i] === -99 ? 1 : nacio[i] < 0 ? 0 : tope((t - nacio[i]) / 0.62)),
    apura: () => { if (activo) apuro = 4; },
    termina: () => { if (activo) fin(); },
    mide,
    paso(dt: number) {
      if (!activo) return; t += dt * apuro;
      if (t >= suelta) {
        /* aparecen cuando la luz pasa por su lugar */
        if (!falta.length) for (let i = 0; i < n; i++) falta[i] = ((((angulo(i) - ADELANTE) % TAU) + TAU) % TAU) - angulo(i);
        const u = tramo(t, suelta, T.fin - 0.02), va = gira(u) - ADELANTE; for (let i = 0; i < n; i++) if (nacio[i] < 0 && nacio[i] > -99 && (va >= falta[i] + angulo(i) || u > 0.62)) nacio[i] = t;
      }
      if (t >= T.fin) fin(); else pinta();
    },
  };
}
