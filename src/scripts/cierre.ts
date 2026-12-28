/* ============================================================
   El final de la portada. Es el mismo punto de luz de la entrada, que vuelve:
   · con el scroll: se junta, escribe la "v" del logo, vuelve a su bolita y nos mete adentro;
   · ya en lo oscuro, sola: prende "Trabajemos juntos" letra por letra, queda de punto final, salta
     al botón (lo abre), cae, pica en la última "e" y entra en la v: desde ahí se enciende "eve".
   Hacia arriba se deshace todo. Los botones que llevan al formulario pasan de largo.
   ============================================================ */
import { ALTO, EJE_V, LARGO, entraSale, estela, farol, mez, rebota, suave, tope, tramo, trazo, type Punto } from './arranque';
import { luzDe } from './luz-boton';

/* con el scroll. Medido en pantallas desde que la sección asoma por abajo (1 = la ocupa entera) */
const A = { junta: [0.34, 0.56], v: [0.55, 1.08], vuelve: [1.1, 1.27], entra: [1.24, 1.74] } as const;
const NEGRO = A.entra[1];
/* sola, en segundos */
const Q = { va: 0.32, lee: 1.12, sube: [1.62, 2.28], alBoton: [2.16, 2.56], abre: [2.52, 3], cae: [2.76, 3.52], prende: [3.5, 4.5], datos: [4, 4.55] } as const;
const PICA = 3.03, FIN = 4.6;
const BOLA: Punto = [54.16, 14.97], RB = 3.42;                // la bolita de la v: centro y radio, en las medidas del logo
const CV: Punto = [72.2, 25.6];                               // el medio de la v

export function cierre(raiz: HTMLElement) {
  const $ = <E extends Element = HTMLElement>(s: string) => raiz.querySelector<E>(`[data-ci-${s}]`)!;
  const fijo = $('fijo'), cartel = $('cartel'), titulo = $('t'), punto = $('punto'), boton = $('btn'), eve = $('eve'), hoja = $('hoja');
  const tela = $<HTMLCanvasElement>('tela'), g = tela.getContext('2d')!, ponLuz = farol($('luz'), $('halo'));
  const palabras = Array.from(titulo.querySelectorAll<HTMLElement>('.ci-p')), datos = cartel.querySelector<HTMLElement>('.foot-datos')!;
  const letras = Array.from(eve.querySelectorAll('.ci-logo path')).map((p) => p.getAttribute('d')!), V = trazo(EJE_V, letras[1]);
  const foco = $<SVGPathElement>('foco'), onda = $<SVGPathElement>('onda'), gFoco = raiz.querySelector('#ci-f')!, gOnda = raiz.querySelector('#ci-g')!;
  foco.setAttribute('d', letras.join(' ')); onda.setAttribute('d', letras.join(' '));

  let W = 0, H = 0, alto = 0, dpr = 1, r0 = 11, s0 = 1, s1 = 1, tope1 = 2.7;
  let P = 0, q = 0, D = 0, prev = 0, vel = 0, raf = 0, last = 0, pasa = false, quieto = 0, modo = '';

  /* ---------- medidas del cartel, con todo en su lugar final ---------- */
  type Caja = { x: number; y: number; w: number; h: number };
  type Renglon = { a: number; b: number; y: number; t0: number; t1: number };
  let em = 80, caja: Caja[] = [], ren: Renglon[] = [], tb: Caja, K = 1, d1: Punto = [0, 0], pf: Punto = [0, 0], rp = 5, bp: Punto = [0, 0], bt: Caja, lb: Punto = [0, 0], ob: Punto = [0, 0], pe: Punto = [0, 0], rb = 30, esc = 1, ev: Caja;
  const mideCartel = () => {
    titulo.style.transform = ''; boton.style.translate = 'none';
    const o = fijo.getBoundingClientRect(), c = (e: Element): Caja => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    em = parseFloat(getComputedStyle(titulo).fontSize); tb = c(titulo); caja = palabras.map((p) => { const r = c(p), arma = modo === 'arma' ? 0.1 * em : 0; return { x: r.x + arma, y: r.y, w: r.w - 2 * arma, h: r.h }; });
    const p = c(punto); pf = [p.x + p.w / 2, p.y + p.h / 2]; rp = p.w / 2;
    /* en grande: el título ocupa todo el ancho */
    const x0 = Math.min(...caja.map((r) => r.x)), x1 = Math.max(pf[0] + rp, ...caja.map((r) => r.x + r.w)), y0 = Math.min(...caja.map((r) => r.y)), y1 = Math.max(...caja.map((r) => r.y + r.h)), pad = parseFloat(getComputedStyle(cartel).paddingLeft);
    K = Math.max(1, Math.min((W - 2 * pad) / (x1 - x0), (H * 0.7) / (y1 - y0), 3.2)); d1 = [(W - (x1 - x0) * K) / 2 - tb.x - (x0 - tb.x) * K, H * 0.5 - (y1 - y0) * K / 2 - tb.y - (y0 - tb.y) * K];
    /* renglones que recorre la luz, y cuánto tarda en cada uno */
    const dos = caja[1].y > caja[0].y + em * 0.4, largo = caja[0].w + caja[1].w; ren = [];
    const y = (r: Caja) => r.y + r.h * 0.575; let t: number = Q.va;
    if (dos) { const salto = 0.16, l = Q.lee - salto; caja.forEach((r) => { const d = l * r.w / largo; ren.push({ a: r.x - em * 0.12, b: r.x + r.w, y: y(r), t0: t, t1: t + d }); t += d + salto; }); } else ren.push({ a: x0 - em * 0.12, b: caja[1].x + caja[1].w, y: y(caja[0]), t0: t, t1: t + Q.lee });
    bt = c(boton); lb = luzDe(boton); bp = [bt.x + lb[0], bt.y + lb[1]]; ev = c(eve); esc = ev.w / LARGO; ob = [ev.x + ev.w * 0.381, ev.y + ev.h * 0.2915]; pe = [ev.x + 124.5 * esc, ev.y + 0.3 * esc - r0 * 0.8]; rb = ev.w * 0.0295;
    boton.style.translate = '';
  };
  const mide = () => {
    W = fijo.clientWidth; H = fijo.clientHeight; alto = Math.max(H, tela.offsetHeight || H); const chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1, Math.sqrt(5.5e6 / (W * alto)));
    r0 = chico ? 9.5 : Math.max(11, W * 0.0085); s0 = Math.min(0.6 * H / ALTO, 0.7 * W / 51.6); s1 = Math.hypot(W, alto) / 2 / RB * 1.08; tope1 = hoja.offsetTop / H;
    tela.width = Math.round(W * dpr); tela.height = Math.round(alto * dpr); mideCartel();
  };

  /* ---------- con el scroll: la v y la entrada ---------- */
  const bola0 = (): Punto => [W / 2 + (BOLA[0] - CV[0]) * s0, H * 0.5 + (BOLA[1] - CV[1]) * s0];
  const escena = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height);
    const e = tramo(P, A.entra[0], A.entra[1]), z = mez(e, e * e, 0.55), s = s0 * (s1 / s0) ** z, b0 = bola0(), m = suave(tope(e * 1.15)), b: Punto = [mez(b0[0], W / 2, m), mez(b0[1], H / 2, m)];
    const ox = b[0] - BOLA[0] * s, oy = b[1] - BOLA[1] * s, en = (p: Punto): Punto => [ox + p[0] * s, oy + p[1] * s];
    const u0 = tramo(P, A.v[0], A.v[1]), u = mez(u0, suave(u0), 0.6);
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy); V.pinta(g, u, 1 - tramo(P, A.v[1], A.vuelve[1])); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (P < A.v[0]) {                                          // la luz se junta donde empieza la v
      const j = entraSale(tramo(P, A.junta[0], A.junta[1])), p = en(V.punta(0)); ponLuz([p[0], p[1] - (1 - j) * H * 0.07], r0 * tope((j - 0.3) / 0.7), mez(Math.min(p[1] * 0.92, W * 0.5), r0 * 9, j), tope(tramo(P, A.junta[0], A.junta[1]) * 4));
    } else if (P < A.vuelve[0]) ponLuz(en(V.punta(u)), r0, r0 * 9, 1);
    else {                                                     // de la punta de la v salta a la bolita, y queda ahí
      const camino = (x: number): Punto => { const v = suave(tramo(x, A.vuelve[0], A.vuelve[1])), f = V.punta(1); return en([mez(f[0], BOLA[0], v), mez(f[1], BOLA[1], v) - 13 * 4 * v * (1 - v)]); };
      if (P < A.vuelve[1] + 0.07) estela(g, camino, Math.max(A.vuelve[0], P - 0.07), P, r0 * 0.9);
      ponLuz(camino(P), r0, r0 * mez(9, 13, e), 1);
    }
  };

  /* ---------- sola: el cartel se arma ---------- */
  const deTitulo = (p: Punto, e: number): Punto => { const k = K ** (1 - e); return [tb.x + d1[0] * (1 - e) + (p[0] - tb.x) * k, tb.y + d1[1] * (1 - e) + (p[1] - tb.y) * k]; };
  const salto = (a: Punto, b: Punto, u: number, h: number): Punto => [mez(a[0], b[0], u), mez(a[1], b[1], u) - h * 4 * u * (1 - u)];
  const donde = (t: number): Punto => {
    const e = entraSale(tramo(t, Q.sube[0], Q.sube[1])), finLee = ren[ren.length - 1].t1;
    if (t < ren[0].t0) { const u = suave(t / ren[0].t0), a = deTitulo([ren[0].a, ren[0].y], 0); return salto([W / 2, H / 2], a, u, H * 0.05); }
    for (let i = 0; i < ren.length; i++) {
      const l = ren[i]; if (t < l.t0) return deTitulo(salto([ren[i - 1].b, ren[i - 1].y], [l.a, l.y], suave(tramo(t, ren[i - 1].t1, l.t0)), em * 0.5), 0);
      if (t <= l.t1) { const u0 = tramo(t, l.t0, l.t1), u = mez(u0, suave(u0), 0.7), ultimo = i === ren.length - 1, x = mez(l.a, ultimo ? pf[0] : l.b, u), baja = ultimo ? suave(tope((u - 0.86) / 0.14)) : 0; return deTitulo([x, mez(l.y + Math.sin((x - l.a) / em * 2.1) * em * 0.17 * (1 - baja), pf[1], baja)], 0); }   // va haciendo ondas
    }
    if (t < Q.alBoton[0]) { const b = tope((t - finLee) / 0.34); return deTitulo([pf[0], pf[1] - em * 0.16 * Math.abs(Math.sin(b * Math.PI * 1.5)) * (1 - b) ** 1.4], e); }
    if (t < Q.alBoton[1]) return salto(deTitulo(pf, e), bp, suave(tramo(t, Q.alBoton[0], Q.alBoton[1])), Math.min(H * 0.07, bp[1] * 0.6));
    if (t < Q.cae[0]) return bp;
    if (t < PICA) { const u = tramo(t, Q.cae[0], PICA) ** 1.9; return [mez(bp[0], pe[0], u), mez(bp[1], pe[1], u)]; }
    return salto(pe, ob, tramo(t, PICA, Q.cae[1]), Math.min(H * 0.16, (pe[1] - bp[1]) * 0.8));
  };
  const arma = () => {
    const finLee = ren[ren.length - 1].t1, e = entraSale(tramo(q, Q.sube[0], Q.sube[1])), p = donde(q), k = K ** (1 - e);
    titulo.style.transform = e < 1 ? `translate(${(d1[0] * (1 - e)).toFixed(2)}px,${(d1[1] * (1 - e)).toFixed(2)}px) scale(${k.toFixed(4)})` : '';
    /* cada palabra se prende al paso de la luz y se enfría detrás */
    palabras.forEach((w, i) => { const l = ren[Math.min(i, ren.length - 1)], x = q < l.t0 ? -9 : ((q >= l.t1 ? l.b : (donde(q)[0] - deTitulo([0, 0], 0)[0]) / K) - caja[i].x) / em + 0.1 + 3 * tramo(q, l.t1 - 0.05, l.t1 + 0.55); w.style.setProperty('--x', x.toFixed(3)); });
    punto.style.visibility = q >= finLee + 0.34 ? 'visible' : '';
    /* el botón nace de la luz */
    const a = tramo(q, Q.abre[0], Q.abre[1]), R = Math.hypot(Math.max(lb[0], bt.w - lb[0]), bt.h) * 1.02; boton.style.clipPath = a >= 1 ? '' : `circle(${(a <= 0 ? 0 : mez(r0 * 0.6, R, entraSale(a) * 0.6 + a * 0.4)).toFixed(1)}px at ${lb[0].toFixed(1)}px 50%)`;
    /* la luz: del tamaño del punto final cuando está en el título, y de la bolita cuando cae */
    const cae = tramo(q, Q.cae[0], Q.cae[1]), pr = tramo(q, Q.prende[0], Q.prende[1]), enT = mez(r0, rp * k, suave(tramo(q, finLee - 0.2, finLee))), r = q < Q.alBoton[0] ? enT : q < Q.cae[0] ? mez(rp, r0 * 0.62, tramo(q, Q.alBoton[0], Q.alBoton[1])) : pr <= 0 ? mez(r0 * 0.62, r0 * 1.05, cae) : mez(r0 * 1.05, rb, rebota(tope(pr / 0.42), 2.2));
    const ant = donde(Math.max(0, q - 0.012)), v = Math.hypot(p[0] - ant[0], p[1] - ant[1]) / 0.012, golpe = pr > 0 ? Math.exp(-pr * 5) : 0;
    ponLuz(pr > 0 ? ob : p, r, pr > 0 ? mez(r0 * 11, ev.w * 0.31, suave(tope(pr / 0.5))) * (1 + 0.25 * golpe) : r0 * mez(13, 10, tope(q / Q.va)), 1, pr > 0 ? 0 : Math.min(0.42, v / 5200), Math.atan2(p[1] - ant[1], p[0] - ant[0]));
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (q > Q.alBoton[0] && q < Q.alBoton[1] + 0.2) estela(g, donde, Math.max(Q.alBoton[0], q - 0.2), Math.min(q, Q.alBoton[1]), r0 * 0.58); if (q > Q.cae[0] + 0.08 && q < Q.cae[1] + 0.2) estela(g, donde, Math.max(Q.cae[0] + 0.08, q - 0.2), Math.min(q, Q.cae[1]), r0 * 0.8);
    /* al pasar cerca, la luz deja ver el logo; al caer en la v, lo enciende desde ahí */
    gFoco.setAttribute('cx', ((p[0] - ev.x) / esc).toFixed(2)); gFoco.setAttribute('cy', ((p[1] - ev.y) / esc).toFixed(2)); foco.style.opacity = tramo(q, Q.alBoton[1], Q.cae[0] + 0.1).toFixed(3);
    gOnda.setAttribute('r', (pr <= 0 ? 0.01 : mez(4, 148, 1 - (1 - pr) ** 2.1)).toFixed(2)); onda.style.visibility = pr > 0 ? 'visible' : 'hidden';
    const dt = tramo(q, Q.datos[0], Q.datos[1]); datos.style.opacity = dt.toFixed(3); datos.style.transform = dt < 1 ? `translateY(${((1 - rebota(dt, 0.6)) * 16).toFixed(1)}px)` : '';
  };

  /* ---------- qué se ve ---------- */
  const pon = (m: string) => {
    if (m === modo) return; modo = m;
    fijo.classList.toggle('viva', m !== 'fin'); fijo.classList.toggle('negro', m === 'arma' || m === 'fin'); fijo.classList.toggle('arma', m === 'arma');
    if (m === 'fin' || m === 'nada') { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela.width, tela.height); ponLuz([0, 0], 1, 1, 0); }
    if (m === 'fin') { titulo.style.transform = boton.style.clipPath = datos.style.opacity = datos.style.transform = punto.style.visibility = ''; }
    if (m === 'arma') mideCartel();
  };
  const muestra = () => {
    if (q >= FIN) pon('fin'); else if (q > 0) { pon('arma'); arma(); } else if (P > A.junta[0]) { pon('escena'); escena(); } else pon('nada');
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    const b = raiz.getBoundingClientRect(); D = (H - b.top) / H; vel += ((D - prev) / dt - vel) * (1 - Math.exp(-10 * dt)); quieto = Math.abs(D - prev) < 0.0005 ? quieto + dt : 0; prev = D;
    const lejos = D < 0.05 || b.bottom < 0;
    /* los botones que van al formulario pasan de largo: la hoja llega sobre blanco y el cartel queda listo atrás */
    if (pasa && (D >= tope1 + 0.995 || quieto > 0.3)) { if (D >= tope1 + 0.995) { P = NEGRO + 0.3; q = FIN; } pasa = false; fijo.classList.remove('pasa'); }
    if (!pasa) {
      const dentro = D >= NEGRO - 0.02;
      if (lejos) { P = tope(D, 0, NEGRO + 0.3); q = dentro ? FIN : 0; } else {
        if (q > 0 && !dentro) { q = Math.max(0, q - dt * 7); P = NEGRO; } else P += (tope(D, 0, NEGRO + 0.3) - P) * (1 - Math.exp(-9 * dt));
        if (dentro && P >= NEGRO - 0.02 && q < FIN) q = Math.min(FIN, q + dt * (1 + tope(vel * 1.1, 0, 2.5)));
      }
      muestra();
    }
    const h = hoja.getBoundingClientRect(); document.documentElement.classList.toggle('con-cartel', b.top < 40 && (modo === 'fin' || (modo === 'arma' && q > Q.sube[0])) && (h.top > 60 || h.bottom < 30));
    const sigue = pasa || (!lejos && ((q > 0 && q < FIN) || Math.abs(tope(D, 0, NEGRO + 0.3) - P) > 0.0006 || (D >= NEGRO - 0.02 && q < FIN))) || Math.abs(vel) > 0.002;
    raf = sigue ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  /* pone todo como corresponde a este lugar de la página, sin animar (carga, cambio de tamaño) */
  const acomoda = () => { modo = ''; pon('fin'); mide(); const b = raiz.getBoundingClientRect(); D = prev = (H - b.top) / H; P = tope(D, 0, NEGRO + 0.3); q = D >= NEGRO - 0.02 ? FIN : 0; vel = 0; if (!pasa) muestra(); };

  acomoda();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('load', () => { if (modo !== 'arma') acomoda(); }, { once: true });
  document.fonts?.ready.then(() => { if (modo !== 'arma') acomoda(); });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => { if (fijo.clientWidth !== W || fijo.clientHeight !== H) { acomoda(); kick(); } }, 120); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  addEventListener('eve:al-form', () => { if (D < 1 && q === 0) { pasa = true; quieto = 0; fijo.classList.add('pasa'); kick(); } });
  /* con teclado: si el foco entra al cartel antes de que se vea, se lo muestra ya armado */
  cartel.addEventListener('focusin', () => { if (q < FIN) { scrollTo({ top: raiz.getBoundingClientRect().top + scrollY + (NEGRO - 0.9) * H, behavior: 'instant' }); D = prev = NEGRO + 0.1; P = NEGRO + 0.3; q = FIN; muestra(); } });
}
