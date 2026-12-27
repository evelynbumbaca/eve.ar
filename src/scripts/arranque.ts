/* ============================================================
   El punto de luz de la portada. Hay uno solo y es el que hace todo:
   1. la luz se junta en un punto y escribe "eve";
   2. da una vuelta alrededor del logo y va prendiendo los proyectos, que quedan en órbita;
   3. cae y les pone los puntos a las íes de lo que hace Eve.
   Después se queda saltando de palabra en palabra. Se ve una vez por visita y cualquier
   gesto (rueda, dedo, teclado, clic) lo termina enseguida.
   ============================================================ */

/* recorrido de la luz dentro de cada letra, en las medidas del logo: [camino, ancho que descubre, punta redonda] */
const EJE_E: [string, number, boolean][] = [
  ['M 12.4 20.2 L 39.4 20.2', 8.5, false],
  ['M 39.2 21.6 C 40.4 8.2 34.8 1.6 24.6 1.6 C 12 1.6 4.9 12 4.9 24.6 C 4.9 39 12.6 47.9 24.2 47.9 C 32 47.9 38.6 44.7 43 37.6', 15.5, false],
];
const EJE_V: [string, number, boolean][] = [
  ['M 54.4 15.4 C 49.6 18.2 46.9 14.4 47.4 10.2 C 48 5.6 53 4.6 60 4.6 L 74.6 4.6 C 72 11.4 67.4 18 62.6 24.4 C 57 31.6 54.8 37 54.8 42 C 54.8 47.4 58.6 49.8 64 49 C 74 47.4 84 34.6 90 22.4 C 93 15.8 94 9.8 93.9 5', 14, true],
];
const LARGO = 141.732, ALTO = 51.6241, OTRA_E = 96.7266;   // tamaño del logo y distancia entre las dos "e"

/* tiempos, en segundos */
const T = { junta: 0.5, e: [0.46, 1.3], camara: [1.02, 2.1], v: [1.38, 1.9], e2: [1.97, 2.4], vuela: [2.4, 3.62], cae: 0.36, salto: 0.27 } as const;
const TAU = Math.PI * 2, VUELTA = 1.21;                    // vueltas que da la luz alrededor del logo

type Punto = [number, number];
const tope = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (t: number, a: number, b: number) => tope((t - a) / (b - a));
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const suave = (x: number) => x * x * (3 - 2 * x);
const entraSale = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const expo = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
/* cuando cae el punto, la palabra se hunde un poco y vuelve: arranca desde cero, sin escalón */
const hunde = (k: number) => (k < 1.2 ? 1.4 * Math.exp(-7.5 * k) * Math.sin(23 * k) : 0);
export const rebota = (x: number, s = 1.5) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;

export interface Escena {
  stage: HTMLElement; eve: HTMLElement; tela: HTMLCanvasElement; luz: HTMLElement; halo: HTMLElement; palabras: HTMLElement[];
  n: number;                                                  // cuántos proyectos hay
  orbita: (th: number) => [number, number, number];           // punto de la órbita en pantalla y si va adelante (1) o atrás (-1)
  angulo: (i: number) => number;                              // dónde está cada proyecto ahora
  completo: boolean;                                          // con la intro, o directo al final
  demora: number;                                             // segundos de espera antes de empezar
}

export function arranque(o: Escena) {
  const { stage, eve, tela, luz, halo, palabras } = o, lista = palabras[0].parentElement!, g = tela.getContext('2d')!, svg = eve.querySelector('svg')!;
  const letras = Array.from(svg.querySelectorAll('path')).map((p) => new Path2D(p.getAttribute('d')!));
  const medir = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const eje = (E: [string, number, boolean][], dx: number) => {
    const partes = E.map(([d, w, redondo]) => { medir.setAttribute('d', d); const largo = medir.getTotalLength(), P: Punto[] = []; for (let i = 0; i <= 90; i++) { const q = medir.getPointAtLength(largo * i / 90); P.push([q.x + dx, q.y]); } const c = new Path2D(); c.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, dx, 0])); return { c, w, redondo, largo, P }; });
    return { partes, total: partes.reduce((a, p) => a + p.largo, 0) };
  };
  const EJES = [eje(EJE_E, 0), eje(EJE_V, 0), eje(EJE_E, OTRA_E)];
  /* punto del recorrido de una letra, de 0 a 1 */
  const punta = (k: number, u: number): Punto => { let l = tope(u) * EJES[k].total; for (const p of EJES[k].partes) { if (l <= p.largo || p === EJES[k].partes.at(-1)) { const x = tope(l / p.largo) * 90, i = Math.min(89, Math.floor(x)), f = x - i; return [mez(p.P[i][0], p.P[i + 1][0], f), mez(p.P[i][1], p.P[i + 1][1], f)]; } l -= p.largo; } return p0; };
  const p0: Punto = [0, 0];

  let W = 0, H = 0, dpr = 1, chico = false, R = 6;
  let caja = { x: 0, y: 0, w: 1, h: 1 }, s1 = 1, s1y = 1, s0 = 1;   // el logo en su lugar (ancho y alto) y en primer plano
  let metas: Punto[] = [];                                      // el punto de cada i, en pantalla
  let t = -o.demora, apuro = 1, activo = o.completo, puesto = !o.completo, tapado = 0;
  const nacio: number[] = Array(o.n).fill(o.completo ? -1 : -99);
  let lx = 0, ly = 0;
  /* saltos entre palabras */
  let pal = 0, sal: { a: Punto; b: Punto; t: number; dur: number; alto: number; lado: number } | null = null, espera = 0, golpe = palabras.map(() => 9), pedida = -1, sube: number[] = palabras.map(() => (o.completo ? -1 : 9));
  const EMPIEZA = T.vuela[1] + T.cae;                         // cuándo toca la primera i
  const toca = (j: number) => EMPIEZA + j * T.salto;
  const FIN = toca(palabras.length - 1) + 0.5;

  const mide = () => {
    const b = stage.getBoundingClientRect(); W = b.width; H = b.height; chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1);
    const q = svg.getBoundingClientRect(); if (q.width && !eve.style.transform) caja = { x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height };
    s1 = caja.w / LARGO; s1y = caja.h / ALTO; s0 = Math.min(0.6 * H / ALTO, 0.72 * W / 44);
    if (activo) { tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); }
    metas = palabras.map((p) => { const m = p.querySelector('[data-punto]')!.getBoundingClientRect(), y = p.querySelector('[data-sube]') as HTMLElement, corre = y ? new DOMMatrix(getComputedStyle(y).transform).m42 : 0; return [m.left - b.left + m.width / 2, m.top - b.top + m.height / 2 - corre]; });
    const m = palabras[0]?.querySelector('[data-punto]')?.getBoundingClientRect(); R = Math.max(4, (m?.width ?? 11) * 0.56);
  };

  /* ---------- cámara y recorrido ---------- */
  const camara = () => { const e = entraSale(tramo(t, T.camara[0], T.camara[1])), s = s0 * (s1 / s0) ** e, sy = s * mez(1, s1y / s1, e), fx = mez(22.2, LARGO / 2, e), cx = mez(W / 2, caja.x + caja.w / 2, e), cy = mez(H * (chico ? 0.46 : 0.5), caja.y + caja.h / 2, e); return { s, sy, x: cx - fx * s, y: cy - ALTO / 2 * sy }; };
  const av = (u: number) => mez(u, suave(u), 0.75);
  const escrito = (k: number) => av(tramo(t, ...([T.e, T.v, T.e2][k] as unknown as [number, number])));
  /* la vuelta: arranca donde termina la última letra y se abre hasta la órbita */
  const girar = (u: number) => { const e = mez(u, 1 - (1 - u) ** 1.7, 0.55); return e * VUELTA * TAU; };
  const vuelo = (u: number): Punto => { const q = punta(2, 1), a: Punto = [caja.x + q[0] * s1, caja.y + q[1] * s1y], th = girar(u), r = o.orbita(th), m = suave(tope(u / 0.17)); return [mez(a[0], r[0], m), mez(a[1], r[1], m)]; };
  /* de la órbita a la primera i: sale con la velocidad que trae y cae */
  const caida = (u: number): Punto => { const a = vuelo(1), b = vuelo(0.985), k = (T.cae / (0.015 * (T.vuela[1] - T.vuela[0]))) / 3 * 0.7, c1: Punto = [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k], d = metas[0], c2: Punto = [d[0], d[1] - Math.max(60, H * 0.12)], v = 1 - u; return [v ** 3 * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u ** 3 * d[0], v ** 3 * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u ** 3 * d[1]]; };
  const arco = (a: Punto, b: Punto, u: number, alto: number, lado = 0): Punto => [mez(a[0], b[0], u) + lado * 4 * u * (1 - u), mez(a[1], b[1], u) - alto * 4 * u * (1 - u)];
  const alto = (a: Punto, b: Punto) => (Math.abs(a[0] - b[0]) < 30 ? 16 : Math.max(38, Math.abs(a[0] - b[0]) * 0.2));
  const volando = (q: number): Punto => (q < T.vuela[1] ? vuelo(tramo(q, T.vuela[0], T.vuela[1])) : q < EMPIEZA ? caida(tramo(q, T.vuela[1], EMPIEZA)) : (() => { const j = Math.min(palabras.length - 1, Math.floor((q - EMPIEZA) / T.salto)); return j >= palabras.length - 1 ? metas[palabras.length - 1] : arco(metas[j], metas[j + 1], (q - toca(j)) / T.salto, alto(metas[j], metas[j + 1])); })());

  /* ---------- dibujo ---------- */
  const TINTA = '#16150f', naranja = (a: number) => `rgba(226,85,45,${a.toFixed(3)})`;
  const mezcla = (a: number) => `rgb(${mez(22, 226, a).toFixed(0)},${mez(21, 85, a).toFixed(0)},${mez(15, 45, a).toFixed(0)})`;
  const letra = (k: number, u: number, c: { s: number; sy: number; x: number; y: number }) => {
    if (u <= 0) return;
    g.save(); g.setTransform(dpr * c.s, 0, 0, dpr * c.sy, dpr * c.x, dpr * c.y);
    if (u >= 1) { g.fillStyle = TINTA; g.fill(letras[k]); }
    g.clip(letras[k]);
    const { partes, total } = EJES[k]; let l = u * total;
    if (u < 1) { g.strokeStyle = TINTA; let q = l; for (const p of partes) { if (q <= 0) break; g.lineCap = p.redondo ? 'round' : 'butt'; g.lineWidth = p.w; g.setLineDash([Math.min(q, p.largo), 9999]); g.stroke(p.c); q -= p.largo; } }
    /* la tinta recién escrita sale encendida y se enfría */
    const calor = 1 - tramo(t, [T.e, T.v, T.e2][k][1], [T.e, T.v, T.e2][k][1] + 0.3), cola = 30, N = 22;
    /* de la más fría a la más caliente, cada una llega hasta la punta: así no quedan rayitas entre un tono y otro */
    /* se pinta solo sobre la tinta que ya está (source-atop): el borde de la letra no se engrosa */
    g.globalCompositeOperation = 'source-atop';
    if (calor > 0) for (let i = N - 1; i >= 0; i--) { const a = l - cola * (i + 1) / N; let base = 0; g.strokeStyle = mezcla(calor * (1 - i / N) ** 1.5); for (const p of partes) { const x1 = tope(a - base, 0, p.largo), x2 = tope(l - base, 0, p.largo); if (x2 > x1) { g.lineCap = p.redondo ? 'round' : 'butt'; g.lineWidth = p.w; g.setLineDash([x2 - x1, 9999]); g.lineDashOffset = -x1; g.stroke(p.c); } base += p.largo; } }
    g.restore();
  };
  /* la cola: un trazo lleno que se afina, como de pincel */
  const estela = (hasta: number, dur: number, r: number) => {
    const N = 52, desde = Math.max(T.vuela[0], hasta - dur); if (hasta - desde < 0.004) return; let q = volando(desde);
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = 'round'; g.strokeStyle = naranja(1);
    for (let i = 1; i <= N; i++) { const f = i / N, p = volando(mez(desde, hasta, f)); g.lineWidth = 2 * r * f ** 1.5; if (g.lineWidth > 0.12) { g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke(); } q = p; } g.restore();
  };
  /* la línea de la órbita queda marcada un instante detrás de la luz */
  const linea = (a: number) => { if (a <= 0) return; const th = girar(tramo(t, T.vuela[0], T.vuela[1])), des = Math.max(0.3, th - TAU); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = naranja(0.34 * a); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 90; i++) { const q = o.orbita(mez(des, th, i / 90)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); g.restore(); };

  const ponLuz = (p: Punto, r: number, h: number, fuerza: number, estira = 0, ang = 0, atras = false) => {
    lx = p[0]; ly = p[1]; const donde = `translate3d(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px,0)`, op = (fuerza * (1 - tapado)).toFixed(3);
    luz.style.transform = halo.style.transform = donde; luz.style.opacity = halo.style.opacity = op;
    luz.style.zIndex = atras ? '191' : '1002'; halo.style.zIndex = atras ? '190' : '1000';
    luz.style.setProperty('--r', r.toFixed(2) + 'px'); halo.style.setProperty('--h', h.toFixed(1) + 'px');
    luz.style.setProperty('--f', `rotate(${ang.toFixed(3)}rad) scale(${(1 + estira).toFixed(3)},${(1 - estira * 0.55).toFixed(3)})`);
  };
  const mueve = (j: number) => {                               // la palabra sube, y cuando le cae el punto se hunde un poco
    const p = palabras[j], y = p.querySelector('[data-sube]') as HTMLElement, i = p.querySelector('[data-i]') as HTMLElement, s = sube[j], k = golpe[j], im = hunde(k);
    p.style.visibility = s < 0 ? 'hidden' : '';
    const e = expo(tope(s < 0 ? 0 : s / 0.62)); y.style.transform = e >= 1 && Math.abs(im) < 0.004 ? '' : `translateY(${((1 - e) * 112).toFixed(2)}%) translateY(${(im * 5).toFixed(2)}px)`;
    i.style.transform = Math.abs(im) < 0.004 ? '' : `scaleY(${(1 - 0.24 * im).toFixed(3)})`;
  };
  const enciende = (j: number) => { palabras.forEach((p, i) => p.classList.toggle('con-luz', i === j)); palabras[j].classList.add('puesto'); };
  const cae = (j: number) => { golpe[j] = 0; enciende(j); pal = j; };

  const fin = () => { activo = false; dispatchEvent(new CustomEvent('eve:luz', { detail: [lx + stage.getBoundingClientRect().left, ly + stage.getBoundingClientRect().top] })); puesto = true; nacio.fill(-99); sube.fill(9); golpe = golpe.map((x) => x); palabras.forEach((p) => p.classList.add('puesto')); g.setTransform(1, 0, 0, 1, 0, 0); tela.width = tela.height = 1; tela.style.display = 'none'; lista.classList.remove('espera'); espera = 1.5; document.documentElement.classList.remove('arranque'); palabras.forEach((_, j) => mueve(j)); };

  const intro = (dt: number) => {
    t += dt * apuro;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height);
    const c = camara(), cu = tramo(t, T.camara[0], T.camara[1]), rg = mez(chico ? 9 : 12, R, entraSale(cu));
    const enLogo = t < T.vuela[0];
    if (!puesto && t >= T.e2[1] + 0.3) puesto = true;           // desde acá se ve el logo de la página, en el mismo lugar (nunca los dos juntos: se vería más gordo)
    if (!puesto) for (let k = 0; k < 3; k++) letra(k, escrito(k), c);
    if (enLogo) {
      const a = [T.e, T.v, T.e2] as const; let p: Punto, k = 0;
      if (t < a[0][1]) p = punta(0, escrito(0)); else if (t < a[1][0]) p = arco(punta(0, 1), punta(1, 0), suave(tramo(t, a[0][1], a[1][0])), 5);
      else if (t < a[1][1]) p = punta(k = 1, escrito(1)); else if (t < a[2][0]) p = arco(punta(1, 1), punta(2, 0), suave(tramo(t, a[1][1], a[2][0])), 3); else p = punta(k = 2, escrito(2));
      const j = entraSale(tope(t / T.junta)), late = 1 + 0.35 * Math.exp(-(((t - T.junta) / 0.09) ** 2)), gr = Math.max(W, H);
      ponLuz([c.x + p[0] * c.s, c.y + p[1] * c.sy], rg * mez(0, 1, tope((j - 0.35) / 0.65)) * late, mez(gr * 0.5, rg * 9, j), tope(t / 0.22));
    } else {
      const u = tramo(t, T.vuela[0], T.vuela[1]), p = volando(t), q = volando(t - 0.012), th = girar(u), adel = u >= 1 || u < 0.08 || o.orbita(th)[2] > 0;
      linea((1 - tramo(t, T.vuela[1] - 0.25, T.vuela[1] + 0.35)) * tramo(u, 0.02, 0.12)); estela(t, 0.3, R); tela.style.zIndex = adel ? '640' : '190';
      const v = Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.012; ponLuz(p, R * 1.05, R * 8, 1, Math.min(0.42, v / 5200), Math.atan2(p[1] - q[1], p[0] - q[0]), !adel);
      /* cada proyecto nace cuando la luz pasa por su lugar */
      for (let i = 0; i < o.n; i++) if (nacio[i] < 0) { const a = ((o.angulo(i) % TAU) + TAU) % TAU; if (th >= a || u >= 1) nacio[i] = t; }
    }
    palabras.forEach((_, j) => { sube[j] = t - (toca(j) - 0.46); if (t >= toca(j) && golpe[j] > 8) cae(j); });
    if (t > FIN) fin();
  };

  /* salto desde donde está la luz hasta otra palabra */
  const salta = (va: number) => {
    const a: Punto = [lx, ly], b = metas[va], d = Math.abs(a[0] - b[0]), vuelve = d < 30 && b[1] < a[1];
    sal = { a, b, t: 0, dur: d < 30 ? (vuelve ? 0.62 : 0.34) : mez(0.42, 0.72, tope(d / 1100)), alto: vuelve ? 26 : alto(a, b), lado: vuelve ? Math.min(150, W * 0.3) : 0 }; pal = va;
  };
  const rutina = (dt: number, quieto: boolean) => {
    if (sal && pedida >= 0 && pedida !== pal) salta(pedida);   // la llaman mientras está en el aire: cambia de rumbo desde ahí
    if (sal) {
      sal.t += dt; const u = tope(sal.t / sal.dur), p = arco(sal.a, sal.b, u, sal.alto, sal.lado), v = 1 - Math.abs(2 * u - 1); ponLuz(p, R, R * 8, 1, 0.14 * v, Math.atan2(sal.b[1] - sal.a[1] - sal.alto * 4 * (1 - 2 * u), sal.b[0] - sal.a[0] + 0.01));
      if (u >= 1) { sal = null; cae(pal); espera = 2.5; }
    } else if (metas[pal]) {
      const k = golpe[pal], im = hunde(k); ponLuz([metas[pal][0], metas[pal][1] + im * 4], R * 1.05, R * (8 + 1.2 * Math.sin(performance.now() / 620)), 1, 0.2 * im);
      espera -= dt; const va = pedida >= 0 ? pedida : (pal + 1) % palabras.length;
      if (!quieto && va !== pal && (espera <= 0 || pedida >= 0)) salta(va);
    }
  };

  return {
    get activo() { return activo; },
    get logo() { return puesto; },                             // el logo de la página ya puede verse
    get rol() { return activo ? tramo(t, EMPIEZA - 0.1, EMPIEZA + 0.5) : 1; },
    tapa: (f: number) => { tapado = f; if (f >= 1) luz.style.opacity = halo.style.opacity = '0'; },
    /* cuánto más rápido gira la órbita: salen lanzados y se van calmando */
    get impulso() { return activo && t > T.vuela[0] ? 1 + 30 * Math.exp(-2.5 * (t - T.vuela[0])) : 1; },
    nace: (i: number) => (nacio[i] === -99 ? 1 : nacio[i] < 0 ? 0 : tope((t - nacio[i]) / 0.7)),
    apura: () => { if (activo) apuro = 6; },
    termina: () => { if (activo) { t = FIN; fin(); cae(palabras.length - 1); } },
    va: (j: number) => { pedida = j; },                        // -1: que siga solo
    mide,
    paso: (dt: number, quieto = false) => { golpe = golpe.map((x) => x + dt); if (activo) intro(dt); else rutina(dt, quieto); palabras.forEach((_, j) => mueve(j)); },
    listo: () => { lista.classList.toggle('espera', o.completo); mide(); if (!o.completo) { tela.style.display = 'none'; palabras.forEach((p) => p.classList.add('puesto')); enciende(0); golpe.fill(9); } },
  };
}
