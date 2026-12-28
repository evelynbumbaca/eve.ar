/* ============================================================
   El final de la portada. Es la misma luz de la entrada, que vuelve:
   · con el scroll: escribe la "v" del logo, entra en su bolita y nos mete adentro;
   · ya en lo oscuro, sola: cruza "Trabajemos juntos" y lo prende, dobla hasta el botón y lo abre,
     vuelve cruzando "eve" de punta a punta y se queda en la v. Es un solo recorrido, sin cortes.
   Hacia arriba se deshace todo. Los botones que llevan al formulario pasan de largo.
   ============================================================ */
import { ALTO, LARGO, curva, entraSale, luz, luzPapel, mez, rebota, suave, tope, tramo, type Punto } from './luz';
import { trazoV } from './trazo';
import { luzDe } from './luz-boton';

/* con el scroll. Medido en pantallas desde que la sección asoma por abajo (1 = la ocupa entera) */
const A = { junta: [0.3, 0.56], v: [0.52, 1.08], vuelve: [1.08, 1.28], entra: [1.24, 1.74] } as const;
const NEGRO = A.entra[1];
/* sola, en segundos */
const Q = { va: 0.34, lee: 1.24, sube: [1.24, 1.96], boton: 1.8, abre: [1.72, 2.3], dobla: 2.34, cruza: 3.06, llega: 3.66, datos: [3.2, 3.8], fin: 3.9 } as const;
const FIN = Q.fin;
const BOLA: Punto = [54.16, 14.97], RB = 3.42;                // la bolita de la v: centro y radio, en las medidas del logo
const CV: Punto = [72.2, 25.6];                               // el medio de la v

export function cierre(raiz: HTMLElement) {
  const $ = <E extends Element = HTMLElement>(s: string) => raiz.querySelector<E>(`[data-ci-${s}]`)!;
  const fijo = $('fijo'), cartel = $('cartel'), titulo = $('t'), boton = $('btn'), eve = $('eve'), hoja = $('hoja'), brasa = $('brasa'), lumbre = raiz.querySelector<SVGElement>('.ci-lumbre')!, onda = raiz.querySelector<SVGElement>('.ci-onda')!;
  const tela = $<HTMLCanvasElement>('tela'), g = tela.getContext('2d')!, gOnda = raiz.querySelector('#ci-g')!;
  const palabras = Array.from(titulo.querySelectorAll<HTMLElement>('.ci-p')), datos = cartel.querySelector<HTMLElement>('.foot-datos')!;
  const V = trazoV(eve.querySelectorAll('.ci-logo path')[1].getAttribute('d')!);

  let W = 0, H = 0, alto = 0, dpr = 1, rl = 150, s0 = 1, s1 = 1, tope1 = 2.7;
  let P = 0, q = 0, D = 0, prev = 0, vel = 0, raf = 0, last = 0, pasa = false, quieto = 0, modo = '';

  /* ---------- medidas del cartel, con todo en su lugar final ---------- */
  type Caja = { x: number; y: number; w: number; h: number };
  type Renglon = { a: number; b: number; y: number; t0: number; t1: number };
  type Nudo = [t: number, x: number, y: number, vx: number, vy: number, r: number];     // por dónde pasa la luz, a qué velocidad y de qué tamaño
  let em = 80, caja: Caja[] = [], ren: Renglon[] = [], nudos: Nudo[] = [], tb: Caja, K = 1, d1: Punto = [0, 0], bt: Caja, lb: Punto = [0, 0], esc = 1, ev: Caja;
  const mideCartel = () => {
    titulo.style.transform = ''; boton.style.translate = 'none';
    const o = fijo.getBoundingClientRect(), c = (e: Element): Caja => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    em = parseFloat(getComputedStyle(titulo).fontSize); tb = c(titulo); const m = modo === 'arma' ? 0.1 * em : 0; caja = palabras.map((p) => { const r = c(p); return { x: r.x + m, y: r.y, w: r.w - 2 * m, h: r.h }; });
    /* en grande: el título ocupa todo el ancho */
    const x0 = Math.min(...caja.map((r) => r.x)), x1 = Math.max(...caja.map((r) => r.x + r.w)), y0 = Math.min(...caja.map((r) => r.y)), y1 = Math.max(...caja.map((r) => r.y + r.h)), pad = parseFloat(getComputedStyle(cartel).paddingLeft);
    K = Math.max(1, Math.min((W - 2 * pad) / (x1 - x0), (H * 0.7) / (y1 - y0), 3.2)); d1 = [(W - (x1 - x0) * K) / 2 - tb.x - (x0 - tb.x) * K, H * 0.5 - (y1 - y0) * K / 2 - tb.y - (y0 - tb.y) * K];
    /* renglones que recorre la luz, y cuánto tarda en cada uno */
    const dos = caja[1].y > caja[0].y + em * 0.4, total = Q.lee - Q.va, y = (r: Caja) => r.y + r.h * 0.56, ren1 = (r: Caja, b: number, t0: number, t1: number): Renglon => ({ a: r.x - em * 0.5, b: b + em * 0.35, y: y(r), t0, t1 });
    ren = dos ? [ren1(caja[0], caja[0].x + caja[0].w, Q.va, Q.va + total * 0.44), ren1(caja[1], caja[1].x + caja[1].w, Q.va + total * 0.62, Q.lee)] : [ren1(caja[0], x1, Q.va, Q.lee)];
    bt = c(boton); lb = luzDe(boton); ev = c(eve); esc = ev.w / LARGO; boton.style.translate = '';
    /* el recorrido entero, de un tirón */
    const bp: Punto = [bt.x + lb[0], bt.y + lb[1]], ob: Punto = [ev.x + ev.w * 0.381, ev.y + ev.h * 0.2915], rt = Math.min(em * K * 2.1, W * 0.75), re = Math.max(ev.h * 1.05, W * 0.3), k = ev.h * 0.5;
    nudos = [[0, W / 2, H / 2, -W * 0.5, -H * 0.5, rl * 2.2]];
    ren.forEach((l, i) => { const a = deTitulo([l.a, l.y], 0), b = deTitulo([l.b, l.y], 0), v = (b[0] - a[0]) / (l.t1 - l.t0); nudos.push([l.t0, a[0], a[1], i ? v * 0.5 : 0, em * K * (i ? 0.6 : 1.5), rt], [l.t1, b[0], b[1], i === ren.length - 1 ? v * 0.75 : v * 0.3, i === ren.length - 1 ? -H * 0.12 : em * K * 2, rt]); });
    nudos.push([Q.boton, bp[0], bp[1], -W * 0.12, -H * 0.05, Math.min(rt, bt.h * 3.4)], [(Q.boton + Q.dobla) / 2, bp[0] - Math.min(18, W * 0.02), bp[1] + bt.h * 0.1, 0, H * 0.12, Math.min(rt, bt.h * 3.8)],
      [Q.dobla, Math.min(ev.x + ev.w * 1.02, W * 1.04), ev.y + k * 0.75, 0, ev.h * 1.7, re], [mez(Q.dobla, Q.cruza, 0.5), ev.x + ev.w * 0.5, ev.y + k * 1.18, -ev.w * 2.1, 0, re], [Q.cruza, ev.x - ev.w * 0.02, ev.y + k * 0.86, 0, -ev.h * 1.5, re], [Q.llega, ob[0], ob[1], 0, 0, ev.w * 0.3]);
  };
  const mide = () => {
    W = fijo.clientWidth; H = fijo.clientHeight; alto = Math.max(H, tela.offsetHeight || H); const chico = W < H; dpr = Math.min(chico ? 3 : 2, devicePixelRatio || 1, Math.sqrt(5.5e6 / (W * alto)));
    rl = Math.min(W * 0.42, H * 0.27); s0 = Math.min(0.6 * H / ALTO, 0.7 * W / 51.6); s1 = Math.hypot(W, alto) / 2 / RB * 1.08; tope1 = hoja.offsetTop / H;
    tela.width = Math.round(W * dpr); tela.height = Math.round(alto * dpr); mideCartel();
  };
  const limpia = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, tela.width, tela.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); };

  /* ---------- con el scroll: la v y la entrada ---------- */
  const escena = () => {
    limpia();
    const e = tramo(P, A.entra[0], A.entra[1]), z = mez(e, e * e, 0.55), s = s0 * (s1 / s0) ** z, m = suave(tope(e * 1.15)), b: Punto = [mez(W / 2 + (BOLA[0] - CV[0]) * s0, W / 2, m), mez(H * 0.5 + (BOLA[1] - CV[1]) * s0, H / 2, m)];
    const ox = b[0] - BOLA[0] * s, oy = b[1] - BOLA[1] * s, en = (p: Punto): Punto => [ox + p[0] * s, oy + p[1] * s], u0 = tramo(P, A.v[0], A.v[1]), u = mez(u0, suave(u0), 0.6), j = suave(tramo(P, A.junta[0], A.junta[1]));
    /* de la punta de la v dobla y vuelve a la bolita */
    const v = suave(tramo(P, A.vuelve[0], A.vuelve[1])), f = V.punta(1), p = P < A.vuelve[0] ? en(V.punta(u)) : en([mez(f[0], BOLA[0], v), mez(f[1], BOLA[1], v) - 13 * 4 * v * (1 - v)]);
    if (P < A.v[0]) p[1] -= (1 - j) * H * 0.05;
    g.save(); g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy); V.pinta(g, u, tramo(P, A.v[1] - 0.02, A.v[1] + 0.12), 1 - tramo(P, A.v[1], A.vuelve[1])); g.restore();
    /* sobre la tinta es luz; sobre el papel, un tinte que se escapa */
    const R = mez(rl * mez(2, 1, j), rl * 2.2, suave(e)); g.globalCompositeOperation = 'source-atop'; luz(g, p, R * mez(0.5, 1, suave(e)), j * mez(0.8, 1, e)); g.globalCompositeOperation = 'destination-over'; luzPapel(g, p, R * 1.5, j);
    /* mientras la sección todavía está subiendo, se apaga hacia su borde de arriba: así no se ve cortada */
    const b0 = 1 - tramo(P, 0.8, 1); if (b0 > 0) { const d = g.createLinearGradient(0, 0, 0, H * 0.24); for (let i = 0; i <= 8; i++) d.addColorStop(i / 8, `rgba(0,0,0,${(b0 * (1 - suave(i / 8))).toFixed(3)})`); g.globalCompositeOperation = 'destination-out'; g.fillStyle = d; g.fillRect(0, 0, W, H * 0.24); }
  };

  /* ---------- sola: el cartel se arma ---------- */
  const deTitulo = (p: Punto, e: number): Punto => { const k = K ** (1 - e); return [tb.x + d1[0] * (1 - e) + (p[0] - tb.x) * k, tb.y + d1[1] * (1 - e) + (p[1] - tb.y) * k]; };
  const donde = (t: number): [number, number, number] => { let i = 1; while (i < nudos.length - 1 && t > nudos[i][0]) i++; const a = nudos[i - 1], b = nudos[i]; return [curva(t, a[0], b[0], a[1], b[1], a[3], b[3]), curva(t, a[0], b[0], a[2], b[2], a[4], b[4]), mez(a[5], b[5], suave(tramo(t, a[0], b[0])))]; };
  const arma = () => {
    const e = entraSale(tramo(q, Q.sube[0], Q.sube[1])), k = K ** (1 - e), [x, y, R] = donde(q), an = donde(Math.max(0, q - 0.012)), v = Math.hypot(x - an[0], y - an[1]) / 0.012;
    titulo.style.transform = e < 1 ? `translate(${(d1[0] * (1 - e)).toFixed(2)}px,${(d1[1] * (1 - e)).toFixed(2)}px) scale(${k.toFixed(4)})` : '';
    /* cada palabra se prende al paso de la luz y se enfría detrás */
    palabras.forEach((w, i) => { const l = ren[Math.min(i, ren.length - 1)], b = l.b - em * 0.35, u = q < l.t0 ? -9 : (((q >= l.t1 ? l.b : (donde(q)[0] - deTitulo([0, 0], 0)[0]) / K) - caja[i].x) / em + 0.1 + 4.6 * tramo(q, l.t1 - 0.04, l.t1 + 0.7)); w.style.setProperty('--x', Math.min(u, (b - caja[i].x) / em + 6).toFixed(3)); });
    /* el botón aparece iluminado, desde su luz */
    const a = tramo(q, Q.abre[0], Q.abre[1]), lejos = Math.hypot(bt.w / 2, bt.h) + 90, r = a <= 0 ? 0 : mez(0, lejos, entraSale(a) * 0.5 + a * 0.5), mascara = a >= 1 ? '' : `radial-gradient(circle at 50% 100%, #000 ${Math.max(0, r - 90).toFixed(1)}px, transparent ${Math.max(0.1, r).toFixed(1)}px)`; boton.style.maskImage = mascara; boton.style.setProperty('-webkit-mask-image', mascara);
    /* "eve": la luz la cruza de derecha a izquierda y la deja encendida */
    const xl = q < Q.dobla ? 200 : q >= Q.cruza ? -40 - 60 * tramo(q, Q.cruza, Q.cruza + 0.35) : (x - ev.x) / esc, RO = 150; gOnda.setAttribute('cx', (xl + RO).toFixed(2)); gOnda.setAttribute('cy', ((y - ev.y) / esc * 0.4 + ALTO * 0.3).toFixed(2)); gOnda.setAttribute('r', (RO + 26).toFixed(2)); onda.style.visibility = q > Q.dobla - 0.25 ? 'visible' : 'hidden';
    const fin = suave(tramo(q, Q.cruza + 0.05, FIN)); brasa.style.opacity = lumbre.style.opacity = fin.toFixed(3);
    limpia(); luz(g, [x, y], R, mez(1, 0.25, fin) * (1 - tramo(q, Q.llega, FIN)), Math.min(0.45, v / 4600), Math.atan2(y - an[1], x - an[0]));
    const dt = tramo(q, Q.datos[0], Q.datos[1]); datos.style.opacity = dt.toFixed(3); datos.style.transform = dt < 1 ? `translateY(${((1 - rebota(dt, 0.6)) * 16).toFixed(1)}px)` : '';
  };

  /* ---------- qué se ve ---------- */
  const pon = (m: string) => {
    if (m === modo) return; modo = m;
    fijo.classList.toggle('viva', m !== 'fin'); fijo.classList.toggle('negro', m === 'arma' || m === 'fin'); fijo.classList.toggle('arma', m === 'arma');
    if (m === 'fin' || m === 'nada') limpia();
    if (m === 'fin') { titulo.style.transform = boton.style.maskImage = datos.style.opacity = datos.style.transform = brasa.style.opacity = lumbre.style.opacity = ''; boton.style.removeProperty('-webkit-mask-image'); }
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
