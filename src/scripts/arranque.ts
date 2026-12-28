/* ============================================================
   El punto de luz de la portada. Hay uno solo y es el que hace todo:
   1. la luz se junta en un punto y escribe "eve";
   2. da una vuelta alrededor del logo y va prendiendo los proyectos, que quedan en órbita;
   3. sale por un costado y vuelve a entrar pintando la cinta con lo que hace Eve; donde pasa, deja una luz.
   Se ve una vez por visita y cualquier gesto (rueda, dedo, teclado, clic) la termina enseguida.
   Al bajar, el mismo punto se lleva la cinta.
   ============================================================ */

/* cuánto dura todo, para que la cinta sepa dónde va a estar cada palabra */
export const DURA = 4.9;

/* recorrido de la luz dentro de cada letra, en las medidas del logo: [camino, ancho que descubre, punta redonda] */
export type Eje = [string, number, boolean][];
const EJE_E: Eje = [
  ['M 12.4 20.2 L 39.4 20.2', 8.5, false],
  ['M 39.2 21.6 C 40.4 8.2 34.8 1.6 24.6 1.6 C 12 1.6 4.9 12 4.9 24.6 C 4.9 39 12.6 47.9 24.2 47.9 C 32 47.9 38.6 44.7 43 37.6', 15.5, false],
];
export const EJE_V: Eje = [
  ['M 54.4 15.4 C 49.6 18.2 46.9 14.4 47.4 10.2 C 48 5.6 53 4.6 60 4.6 L 74.6 4.6 C 72 11.4 67.4 18 62.6 24.4 C 57 31.6 54.8 37 54.8 42 C 54.8 47.4 58.6 49.8 64 49 C 74 47.4 84 34.6 90 22.4 C 93 15.8 94 9.8 93.9 5', 14, true],
];
export const LARGO = 141.732, ALTO = 51.6241;                 // tamaño del logo
const OTRA_E = 96.7266;                                      // distancia entre las dos "e"

/* tiempos, en segundos */
const T = { junta: 0.5, e: [0.46, 1.3], camara: [1.02, 2.1], v: [1.38, 1.9], e2: [1.97, 2.4], vuela: [2.4, 3.66], sale: 0.18, cinta: 0.98 } as const;
const TAU = Math.PI * 2, VUELTA = 1.4;                      // vueltas que da la luz alrededor del logo

export type Punto = [number, number];
export const tope = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tramo = (t: number, a: number, b: number) => tope((t - a) / (b - a));
export const mez = (a: number, b: number, u: number) => a + (b - a) * u;
export const suave = (x: number) => x * x * (3 - 2 * x);
export const entraSale = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const rebota = (x: number, s = 1.5) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
const TINTA = '#16150f', naranja = (a: number) => `rgba(226,85,45,${a.toFixed(3)})`;
const mezcla = (a: number) => `rgb(${mez(22, 226, a).toFixed(0)},${mez(21, 85, a).toFixed(0)},${mez(15, 45, a).toFixed(0)})`;

/* ---------- la tinta que escribe la luz: una letra del logo, de 0 a 1 ---------- */
const medir = (d: string) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; };
export function trazo(E: Eje, letra: string, dx = 0) {
  const forma = new Path2D(letra);
  const partes = E.map(([d, w, redondo]) => { const m = medir(d), largo = m.getTotalLength(), P: Punto[] = []; for (let i = 0; i <= 90; i++) { const q = m.getPointAtLength(largo * i / 90); P.push([q.x + dx, q.y]); } const c = new Path2D(); c.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, dx, 0])); return { c, w, redondo, largo, P }; });
  const total = partes.reduce((a, p) => a + p.largo, 0);
  return {
    /* dónde está la punta */
    punta(u: number): Punto { let l = tope(u) * total; for (const p of partes) { if (l <= p.largo || p === partes[partes.length - 1]) { const x = tope(l / p.largo) * 90, i = Math.min(89, Math.floor(x)), f = x - i; return [mez(p.P[i][0], p.P[i + 1][0], f), mez(p.P[i][1], p.P[i + 1][1], f)]; } l -= p.largo; } return [0, 0]; },
    /* la tinta recién escrita sale encendida y se enfría: `calor` de 1 a 0 */
    pinta(g: CanvasRenderingContext2D, u: number, calor: number) {
      if (u <= 0) return; g.save();
      if (u >= 1) { g.fillStyle = TINTA; g.fill(forma); }
      g.clip(forma); const l = u * total;
      if (u < 1) { g.strokeStyle = TINTA; let q = l; for (const p of partes) { if (q <= 0) break; g.lineCap = p.redondo ? 'round' : 'butt'; g.lineWidth = p.w; g.setLineDash([Math.min(q, p.largo), 9999]); g.stroke(p.c); q -= p.largo; } }
      /* de la más fría a la más caliente, y solo sobre la tinta que ya está: así no quedan rayitas ni se engrosa el borde */
      const cola = 30, N = 22; g.globalCompositeOperation = 'source-atop';
      if (calor > 0) for (let i = N - 1; i >= 0; i--) { const a = l - cola * (i + 1) / N; let base = 0; g.strokeStyle = mezcla(calor * (1 - i / N) ** 1.5); for (const p of partes) { const x1 = tope(a - base, 0, p.largo), x2 = tope(l - base, 0, p.largo); if (x2 > x1) { g.lineCap = p.redondo ? 'round' : 'butt'; g.lineWidth = p.w; g.setLineDash([x2 - x1, 9999]); g.lineDashOffset = -x1; g.stroke(p.c); } base += p.largo; } }
      g.restore();
    },
  };
}
/* la cola de la luz: un trazo lleno que se afina, como de pincel */
export const estela = (g: CanvasRenderingContext2D, camino: (q: number) => Punto, desde: number, hasta: number, r: number) => {
  if (hasta - desde < 0.004) return; const N = 52; let q = camino(desde); g.save(); g.lineCap = 'round'; g.strokeStyle = naranja(1);
  for (let i = 1; i <= N; i++) { const f = i / N, p = camino(mez(desde, hasta, f)); g.lineWidth = 2 * r * f ** 1.5; if (g.lineWidth > 0.12) { g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke(); } q = p; } g.restore();
};
/* la luz: un punto y su resplandor, que son dos elementos de la página */
export const farol = (luz: HTMLElement, halo: HTMLElement) => (p: Punto, r: number, h: number, fuerza: number, estira = 0, ang = 0) => {
  const donde = `translate3d(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px,0)`, op = fuerza.toFixed(3);
  luz.style.transform = halo.style.transform = donde; luz.style.opacity = halo.style.opacity = op;
  luz.style.setProperty('--r', r.toFixed(2) + 'px'); halo.style.setProperty('--h', h.toFixed(1) + 'px');
  luz.style.setProperty('--f', `rotate(${ang.toFixed(3)}rad) scale(${(1 + estira).toFixed(3)},${(1 - estira * 0.55).toFixed(3)})`);
};

export interface Escena {
  stage: HTMLElement; eve: HTMLElement; tela: HTMLCanvasElement; luz: HTMLElement; halo: HTMLElement;
  n: number;                                                  // cuántos proyectos hay
  orbita: (th: number) => [number, number, number];           // punto de la órbita en pantalla y si va adelante (1) o atrás (-1)
  angulo: (i: number) => number;                              // dónde está cada proyecto ahora
  cinta: (u: number) => Punto;                                // punto de la cinta en pantalla, de -1 (entra) a 1 (sale)
  cruce: (x: number) => number;                               // al revés: en qué punto de la cinta está esa x
  radio: () => number;                                        // tamaño de las luces de la cinta
  demora: number;                                             // segundos de espera antes de empezar
}

export function arranque(o: Escena) {
  const { stage, eve, tela, luz, halo } = o, g = tela.getContext('2d')!, svg = eve.querySelector('svg')!, ponLuz = farol(luz, halo);
  const d = Array.from(svg.querySelectorAll('path')).map((p) => p.getAttribute('d')!);
  const L = [trazo(EJE_E, d[0]), trazo(EJE_V, d[1]), trazo(EJE_E, d[2], OTRA_E)];
  let W = 0, H = 0, dpr = 1, chico = false, R = 7;
  let caja = { x: 0, y: 0, w: 1, h: 1 }, s1 = 1, s1y = 1, s0 = 1;   // el logo en su lugar (ancho y alto) y en primer plano
  let t = -o.demora, apuro = 1, activo = true, puesto = false, final: Punto = [0, 0];
  const nacio: number[] = Array(o.n).fill(-1);
  const ENTRA = T.vuela[1] + T.sale, FIN = ENTRA + T.cinta;

  const mide = () => {
    if (!activo) return; const b = stage.getBoundingClientRect(); W = b.width; H = b.height; chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1);
    const q = svg.getBoundingClientRect(); if (q.width && !eve.style.transform) caja = { x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height };
    s1 = caja.w / LARGO; s1y = caja.h / ALTO; s0 = Math.min(0.6 * H / ALTO, 0.72 * W / 44); R = o.radio();
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
  };

  /* ---------- cámara y recorrido ---------- */
  const camara = () => { const e = entraSale(tramo(t, T.camara[0], T.camara[1])), s = s0 * (s1 / s0) ** e, sy = s * mez(1, s1y / s1, e), fx = mez(22.2, LARGO / 2, e), cx = mez(W / 2, caja.x + caja.w / 2, e), cy = mez(H * (chico ? 0.46 : 0.5), caja.y + caja.h / 2, e); return { s, sy, x: cx - fx * s, y: cy - ALTO / 2 * sy }; };
  const TR = [T.e, T.v, T.e2] as const, escrito = (k: number) => { const u = tramo(t, TR[k][0], TR[k][1]); return mez(u, suave(u), 0.75); };
  /* la vuelta: arranca donde termina la última letra y se abre hasta la órbita */
  const girar = (u: number) => mez(u, 1 - (1 - u) ** 1.7, 0.55) * VUELTA * TAU;
  const vuelo = (u: number): Punto => { const q = L[2].punta(1), a: Punto = [caja.x + q[0] * s1, caja.y + q[1] * s1y], r = o.orbita(girar(u)), m = suave(tope(u / 0.17)); return [mez(a[0], r[0], m), mez(a[1], r[1], m)]; };
  /* de la órbita sale por el costado izquierdo, con la velocidad que trae */
  const sale = (u: number): Punto => { const a = vuelo(1), b = vuelo(0.985), k = (T.sale / (0.015 * (T.vuela[1] - T.vuela[0]))) / 2, c: Punto = [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k], f: Punto = [-R * 10, Math.max(a[1], o.cinta(o.cruce(0))[1] - H * 0.16)], v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * f[0], v * v * a[1] + 2 * v * u * c[1] + u * u * f[1]]; };
  const avance = (q = t) => { const u = tramo(q, ENTRA, FIN); return mez(o.cruce(-R * 8), o.cruce(W + R * 13), mez(u, 1 - (1 - u) ** 1.7, 0.6)); };
  const volando = (q: number): Punto => (q < T.vuela[1] ? vuelo(tramo(q, T.vuela[0], T.vuela[1])) : sale(tramo(q, T.vuela[1], ENTRA)));

  /* la línea de la órbita queda marcada un instante detrás de la luz */
  const linea = (a: number) => { if (a <= 0) return; const th = girar(tramo(t, T.vuela[0], T.vuela[1])), des = Math.max(0.3, th - TAU); g.strokeStyle = naranja(0.34 * a); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 90; i++) { const q = o.orbita(mez(des, th, i / 90)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); };
  const capa = (adelante: boolean) => { luz.style.zIndex = adelante ? '1002' : '191'; halo.style.zIndex = adelante ? '1000' : '190'; tela.style.zIndex = adelante ? '640' : '190'; };

  const fin = () => { activo = false; puesto = true; nacio.fill(-99); luz.style.opacity = halo.style.opacity = '0'; capa(true); tela.width = tela.height = 1; tela.style.display = 'none'; document.documentElement.classList.remove('arranque'); const b = stage.getBoundingClientRect(); dispatchEvent(new CustomEvent('eve:luz', { detail: [tope(final[0], 0, W) + b.left, final[1] + b.top] })); };

  const intro = (dt: number) => {
    t += dt * apuro; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height);
    const c = camara(), rg = mez(chico ? 9 : 12, R * 0.62, entraSale(tramo(t, T.camara[0], T.camara[1])));
    if (!puesto && t >= T.e2[1] + 0.3) puesto = true;             // desde acá se ve el logo de la página, en el mismo lugar (nunca los dos juntos: se vería más gordo)
    if (!puesto) { g.setTransform(dpr * c.s, 0, 0, dpr * c.sy, dpr * c.x, dpr * c.y); L.forEach((l, k) => l.pinta(g, escrito(k), 1 - tramo(t, TR[k][1], TR[k][1] + 0.3))); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (t < T.vuela[0]) {
      const arco = (a: Punto, b: Punto, u: number, alto: number): Punto => [mez(a[0], b[0], u), mez(a[1], b[1], u) - alto * 4 * u * (1 - u)]; let p: Punto;
      if (t < TR[0][1]) p = L[0].punta(escrito(0)); else if (t < TR[1][0]) p = arco(L[0].punta(1), L[1].punta(0), suave(tramo(t, TR[0][1], TR[1][0])), 5);
      else if (t < TR[1][1]) p = L[1].punta(escrito(1)); else if (t < TR[2][0]) p = arco(L[1].punta(1), L[2].punta(0), suave(tramo(t, TR[1][1], TR[2][0])), 3); else p = L[2].punta(escrito(2));
      const j = entraSale(tope(t / T.junta)), late = 1 + 0.35 * Math.exp(-(((t - T.junta) / 0.09) ** 2)), gr = Math.max(W, H);
      ponLuz([c.x + p[0] * c.s, c.y + p[1] * c.sy], rg * tope((j - 0.35) / 0.65) * late, mez(gr * 0.5, rg * 9, j), tope(t / 0.22));
    } else if (t < ENTRA) {
      const u = tramo(t, T.vuela[0], T.vuela[1]), p = volando(t), q = volando(t - 0.012), th = girar(u), adelante = u >= 1 || u < 0.08 || o.orbita(th)[2] > 0, r = mez(R * 0.62, R, u);
      linea((1 - tramo(t, T.vuela[1] - 0.25, ENTRA + 0.2)) * tramo(u, 0.02, 0.12)); estela(g, volando, Math.max(T.vuela[0], t - 0.3), t, r * 0.95); capa(adelante);
      const v = Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.012; ponLuz(p, r, r * 8, 1, Math.min(0.42, v / 5200), Math.atan2(p[1] - q[1], p[0] - q[0]));
      /* cada proyecto nace cuando la luz pasa por su lugar */
      for (let i = 0; i < o.n; i++) if (nacio[i] < 0) { const a = ((o.angulo(i) % TAU) + TAU) % TAU; if (th >= a || u >= 1) nacio[i] = t; }
    } else {
      linea(1 - tramo(t, T.vuela[1] - 0.25, ENTRA + 0.2)); for (let i = 0; i < o.n; i++) if (nacio[i] < 0) nacio[i] = t;
      final = o.cinta(avance()); const q = o.cinta(avance(t - 0.012)); ponLuz(final, R * 1.15, R * 11, 1, 0.22, Math.atan2(final[1] - q[1], final[0] - q[0]));
      if (t >= FIN) fin();
    }
  };

  return {
    get activo() { return activo; },
    get logo() { return puesto; },                             // el logo de la página ya puede verse
    get rol() { return activo ? tramo(t, ENTRA + 0.5, ENTRA + 1) : 1; },
    get cinta() { return activo ? (t < ENTRA ? -1.001 : avance()) : 1; },   // hasta dónde está pintada la cinta
    /* cuánto más rápido gira la órbita: salen lanzados y se van calmando */
    get impulso() { return activo && t > T.vuela[0] ? 1 + 30 * Math.exp(-2.5 * (t - T.vuela[0])) : 1; },
    nace: (i: number) => (nacio[i] === -99 ? 1 : nacio[i] < 0 ? 0 : tope((t - nacio[i]) / 0.7)),
    apura: () => { if (activo) apuro = 6; },
    termina: () => { if (activo) { t = FIN; final = o.cinta(1); fin(); } },
    mide,
    paso: (dt: number) => { if (activo) intro(dt); },
  };
}
