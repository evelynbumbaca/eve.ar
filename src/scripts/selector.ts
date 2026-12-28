/* ============================================================
   El selector de Trabajos.
   · `pastilla`: lo elegido queda sobre una pastilla negra que se estira y se desliza hasta la palabra nueva. Es una copia
     negra de la lista, recortada: por eso las letras cambian de color justo donde pasa el borde.
   · `acomoda`: al elegir, los trabajos se mueven como hojas. Los que no van se vuelan, los que siguen se corren a su lugar
     y los nuevos caen y se desenrollan. Se dibujan (scripts/hojas.ts) solo mientras dura el cambio: cada hoja arranca y
     termina exactamente encima de su tarjeta. Sin WebGL hay un fundido corto; con "reducir movimiento", cambia de una.
   ============================================================ */
import { hojas, type Hoja } from './hojas';

const tope = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const suave = (u: number) => u * u * (3 - 2 * u);
const frena = (u: number) => 1 - (1 - u) ** 3;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function pastilla(capa: HTMLElement, botones: HTMLElement[]) {
  /* cada borde es un resorte: el que va adelante llega antes y el de atrás lo sigue, así se estira */
  const p = { l: 0, r: 0, t: 0, b: 0 }, v = { l: 0, r: 0, t: 0, b: 0 }, o = { l: 0, r: 0, t: 0, b: 0 }; type Lado = keyof typeof p; const L: Lado[] = ['l', 'r', 't', 'b'];
  let elegido = -1, raf = 0, antes = 0, der = true;
  const pinta = () => { capa.style.clipPath = `inset(${p.t.toFixed(2)}px ${(capa.offsetWidth - p.r).toFixed(2)}px ${(capa.offsetHeight - p.b).toFixed(2)}px ${p.l.toFixed(2)}px round 99px)`; };
  const mira = () => { const e = botones[elegido]; if (!e) return; const alto = Math.min(e.offsetHeight, 38), y = e.offsetTop + (e.offsetHeight - alto) / 2; o.l = e.offsetLeft; o.r = o.l + e.offsetWidth; o.t = y; o.b = y + alto; };
  const paso = (ahora: number) => {
    const dt = Math.min(0.04, (ahora - antes) / 1000), n = Math.max(1, Math.round(dt * 240)); antes = ahora;
    for (let k = 0; k < n; k++) for (const e of L) { const lider = e === 'l' ? !der : e === 'r' ? der : true, K = lider ? 420 : 170, C = lider ? 31 : 21; v[e] += (-K * (p[e] - o[e]) - C * v[e]) * (dt / n); p[e] += v[e] * (dt / n); }
    const sigue = L.some((e) => Math.abs(p[e] - o[e]) > 0.15 || Math.abs(v[e]) > 2); if (!sigue) for (const e of L) { p[e] = o[e]; v[e] = 0; }
    pinta(); raf = sigue ? requestAnimationFrame(paso) : 0;
  };
  const salta = () => { mira(); for (const e of L) { p[e] = o[e]; v[e] = 0; } pinta(); };
  /* si cambian las medidas (idioma, tipografía, pantalla), se acomoda sin animar */
  new ResizeObserver(() => { if (!raf) salta(); }).observe(capa); botones.forEach((b) => new ResizeObserver(() => { if (!raf) salta(); }).observe(b));
  return (i: number, anima = true) => { const x = o.l; elegido = i; mira(); der = o.l >= x; if (!anima || quieto) { cancelAnimationFrame(raf); raf = 0; salta(); } else if (!raf) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
}

type Caja = { x: number; y: number; w: number; h: number };
type Viaje = { i: number; de: Caja | null; a: Caja | null; dem: number; dura: number; s: number; tapa: number; pasa: number; resto?: Partial<Hoja>; listo?: number };
/* lo que no puede cambiar de golpe si se elige otra cosa en pleno vuelo */
const SIGUE = ['rx', 'ry', 'rz', 'arco', 'dir', 'onda', 'sombra'] as const;

export function acomoda(barra: HTMLElement, grilla: HTMLElement, cards: HTMLElement[], lienzo: HTMLCanvasElement) {
  const papel = quieto ? null : hojas(lienzo, [250, 249, 245]), marcos = cards.map((c) => c.querySelector<HTMLElement>('.card-frame')!), textos = cards.map((c) => c.querySelector<HTMLElement>('.card-meta')!);
  const fotos = cards.map((c) => c.querySelector<HTMLImageElement>('img.card-img')), vids = cards.map((c) => c.querySelector<HTMLVideoElement>('.card-vid'));
  const CORTE = 0.15, FUNDE = 0.18;                           // segundos hasta que la grilla toma su forma nueva · lo que tarda la hoja apoyada en dejar ver su tarjeta
  let raf = 0, t = 0, dt = 0, antes = 0, cuadros = 0, viajes: Viaje[] = [], ultimas: (Hoja | null)[] = [], arma: (() => void) | null = null, y0 = 0, alto: [number, number] = [0, 0], dir = 1, W = 0, H = 0;

  /* ---------- lo impreso en cada hoja: la foto a la medida en que se ve, o la muestra rayada de los que no tienen ---------- */
  const rayado = (i: number, w: number, h: number) => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!, r = Math.SQRT2; c.width = Math.round(w); c.height = Math.round(h);
    g.fillStyle = '#e4e1d8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(22,21,15,.06)'; for (let p = 0; p < (w + h) / r; p += 20) { const a = p * r, b = (p + 10) * r; g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 0); g.lineTo(0, b); g.lineTo(0, a); g.fill(); }
    g.strokeStyle = 'rgba(22,21,15,.12)'; g.strokeRect(0.5, 0.5, w - 1, h - 1); g.fillStyle = 'rgba(22,21,15,.5)'; g.font = '12px "Spline Sans Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '0.72px';
    g.fillText((marcos[i].querySelector<HTMLElement>('.card-img')?.dataset.label ?? '').toUpperCase(), w / 2, h / 2); return c;
  };
  const hechas = new Set<number>();
  const imprime = async (i: number) => {
    if (!papel || hechas.has(i)) return; hechas.add(i); const im = fotos[i], ancho = marcos[i].offsetWidth || grilla.offsetWidth / (innerWidth > 680 ? 3.3 : 1), [pa, pb = 1] = marcos[i].style.aspectRatio.split('/').map(Number), alto = ancho / (pa / pb || 0.8);
    if (!im) return papel.carga(i, rayado(i, ancho, alto));
    try {
      im.loading = 'eager'; await im.decode(); const k = Math.min(1, Math.max(ancho / im.naturalWidth, alto / im.naturalHeight) * Math.min(2, devicePixelRatio || 1)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      papel.carga(i, await createImageBitmap(im, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }).catch(() => im));
    } catch { hechas.delete(i); }
  };
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200));
  const todas = (i = 0) => { if (i < cards.length) void imprime(i).then(() => idle(() => todas(i + 1))); };
  if (papel) addEventListener('load', () => idle(() => todas()), { once: true });

  const caja = (i: number): Caja | null => { if (cards[i].classList.contains('is-hidden')) return null; const r = marcos[i].getBoundingClientRect(), k = devicePixelRatio || 1, m = (v: number) => Math.round(v * k) / k, l = m(r.left), t = m(r.top), d = m(r.right), b = m(r.bottom); return { x: (l + d) / 2, y: (t + b) / 2, w: d - l, h: b - t }; };
  const seVe = (c: Caja | null) => !!c && c.y + c.h / 2 > -30 && c.y - c.h / 2 < innerHeight + 30;

  const llega = (q: Viaje) => { q.listo ??= t; marcos[q.i].style.visibility = ''; textos[q.i].classList.remove('espera'); };
  const termina = (corta = false) => {                        // corta: se eligió otra cosa en pleno vuelo, así que nada aparece todavía
    if (!raf && !arma) return; cancelAnimationFrame(raf); raf = 0; arma?.(); arma = null; if (!corta) viajes.forEach(llega); viajes = []; ultimas = [];
    grilla.style.height = ''; if (corta) return; grilla.classList.remove('cambiando'); papel?.pinta([]); lienzo.style.display = 'none';
  };
  addEventListener('resize', () => { if (innerWidth !== W) termina(); });

  /* cada hoja en este momento: s = su carácter (-1..1), para que no se muevan todas igual */
  const hoja = (q: Viaje, dy: number): Hoja | null => {
    const u = tope((t - q.dem) / q.dura), v = vids[q.i];
    if (v) { if (q.a) q.pasa += tope(+getComputedStyle(v).opacity - q.pasa, -dt / 0.35, dt / 0.35); if (q.pasa > 0.01) papel!.cuadro(q.i, v); }   // el video se ve en la hoja tanto como en su tarjeta; la que se va, como estaba
    const base = { onda: 0, fase: t * 5 + q.i, velo: 0, alfa: 1, sombra: 0, suave: 0, radio: 0, rx: 0, ry: 0, rz: 0, arco: 0, dir: q.s * 0.5, z: q.i * 0.01, video: q.pasa };
    if (q.de && q.a) {                                        // sigue: se levanta apenas, se corre y se apoya
      const e = suave(u), m = Math.sin(Math.PI * u), lejos = Math.min(1, Math.hypot(q.a.x - q.de.x, q.a.y - q.de.y) / 300), f = mez(0.35, 1, lejos);
      return { ...base, x: mez(q.de.x, q.a.x, e), y: mez(q.de.y, q.a.y, e) + dy - m * 14 * f, w: mez(q.de.w, q.a.w, e), h: mez(q.de.h, q.a.h, e), alfa: mez(q.tapa, 1, suave(tope(u * 3))), arco: m * 0.75 * f * (q.s > 0 ? 1 : -1), ry: Math.sign(q.a.x - q.de.x || q.s) * m * 0.3 * f, rz: q.s * m * 0.05 * f, sombra: m * 0.3, z: 2 + base.z };
    }
    if (q.de) {                                               // se vuela
      if (u >= 1) return null; const e = u ** 1.8;
      return { ...base, x: q.de.x - dir * e * W * 0.3, y: q.de.y + dy - e * H * 0.34 - u * 12, w: q.de.w * (1 - 0.3 * e), h: q.de.h * (1 - 0.3 * e), arco: -2.3 * suave(u), dir: q.s * 0.5 + 0.35 * dir, rx: 0.5 * e, ry: dir * 0.95 * e, rz: (-dir * 0.3 + q.s * 0.18) * e, onda: 0.02 * u, alfa: q.tapa * (1 - suave(tope((u - 0.5 * q.tapa) / (1 - 0.5 * q.tapa)))), sombra: 0.32 * tope(u * 5), z: 4 + base.z };
    }
    if (u <= 0) return null; const e = 1 - frena(u), a = q.a!;   // cae y se desenrolla
    return { ...base, x: a.x + dir * e * W * 0.2, y: a.y + dy + e * H * 0.3, w: a.w * (1 - 0.24 * e), h: a.h * (1 - 0.24 * e), arco: 2.4 * e, dir: q.s * 0.5 - 0.35 * dir, rx: -0.55 * e, ry: -dir * 0.8 * e, rz: (dir * 0.22 + q.s * 0.14) * e, onda: 0.018 * e, alfa: suave(tope(u / 0.3)), sombra: 0.34 * tope(e * 6), z: 3 + base.z };
  };

  /* las que se vuelan se desvanecen al llegar a la barra: las palabras se leen siempre */
  let linea = 0, puesta = NaN;
  const asoma = (y: number) => { if (y === puesta) return; puesta = y; const m = `linear-gradient(#0000 ${(y - 46).toFixed(0)}px, #000 ${(y + 18).toFixed(0)}px)`; lienzo.style.setProperty('-webkit-mask-image', m); lienzo.style.setProperty('mask-image', m); };

  const cuadro = (ahora: number) => {
    dt = Math.min(0.05, (ahora - antes) / 1000); t += dt; antes = ahora;
    /* recién cuando la hoja ya está dibujada encima se esconde la tarjeta, y al llegar es al revés: nunca queda un hueco */
    if (++cuadros === 2) viajes.forEach((q) => { if (q.de) marcos[q.i].style.visibility = 'hidden'; });
    if (arma && t >= CORTE) { arma(); arma = null; }
    const u = suave(tope((t - CORTE) / 0.62)), dy = y0 - scrollY; asoma(linea + dy); if (!arma) grilla.style.height = mez(alto[0], alto[1], u).toFixed(1) + 'px';
    const L: (Hoja | null)[] = []; ultimas = []; for (const q of viajes) {
      if (q.a && t >= q.dem + q.dura) llega(q); const posada = q.listo === undefined ? 0 : (t - q.listo) / FUNDE; if (posada >= 1) continue; if (q.a && t > q.dem + q.dura * 0.55) textos[q.i].classList.remove('espera');
      const h = hoja(q, dy); if (h && q.resto) { const k = 1 - suave(tope(t / 0.32)); for (const e of SIGUE) h[e] += (q.resto[e] ?? 0) * k; }
      if (h) h.alfa *= 1 - posada; L[q.i] = h; if (q.listo === undefined) ultimas[q.i] = h;
    }
    papel!.pinta(L); if (t < Math.max(CORTE + 0.63, ...viajes.map((q) => q.dem + q.dura + FUNDE))) raf = requestAnimationFrame(cuadro); else termina();
  };

  return {
    prepara: () => { if (papel) todas(); },
    cambia(va: (c: HTMLElement) => boolean, hacia: number, anima = true) {
      const venian = ultimas, faltaban = new Set(viajes.filter((q) => q.a && q.listo === undefined && !ultimas[q.i]).map((q) => q.i)), alto0 = raf ? grilla.offsetHeight : 0;   // si se elige otra cosa en pleno vuelo
      const vuela = anima && !!papel && !papel.perdido; termina(vuela); const pone = () => cards.forEach((c) => c.classList.toggle('is-hidden', !va(c)));
      if (!anima || quieto) return pone();
      if (!papel || !vuela) { grilla.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.then((a) => { pone(); a.cancel(); grilla.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); }); return; }
      /* mide cómo está y cómo va a quedar, sin que se llegue a ver */
      const eran = cards.map((c) => c.classList.contains('is-hidden')), de = cards.map((_, i) => caja(i)), h0 = alto0 || grilla.offsetHeight; pone(); const a = cards.map((_, i) => caja(i)); alto = [h0, grilla.offsetHeight]; cards.forEach((c, i) => c.classList.toggle('is-hidden', eran[i]));
      dir = hacia; y0 = scrollY; W = innerWidth; H = innerHeight; lienzo.style.display = 'block'; lienzo.style.height = H + 'px'; papel.mide(W, H); t = dt = 0;
      linea = barra.getBoundingClientRect().bottom; asoma(linea); let sale = 0, entra = 0;
      cards.forEach((_, i) => {
        const v = venian[i], enVuelo = v && v.alfa > 0.02 ? { x: v.x, y: v.y, w: v.w, h: v.h } : null;        // si ya venía volando, sigue desde ahí
        const d = enVuelo ?? (seVe(de[i]) && !faltaban.has(i) ? de[i] : null), h = seVe(a[i]) ? a[i] : null, fin = a[i], tapa = v && enVuelo ? v.alfa : 1, pasa = v && enVuelo ? v.video! : d && vids[i] ? +getComputedStyle(vids[i]!).opacity : 0; if ((!d && !h) || !papel.lista(i)) return; const s = ((i * 0.618034) % 1) * 2 - 1;
        /* sigue a la vista (o se va cerca, un poco más abajo): se corre. Si se va lejos o no está más, se vuela. Si no se veía, cae */
        if (d && fin && Math.abs(fin.y - d.y) < H) viajes.push({ i, de: d, a: fin, dem: enVuelo ? 0 : 0.06, dura: 0.66, s, tapa, pasa });
        else if (d) viajes.push({ i, de: d, a: null, dem: enVuelo ? 0 : sale++ * 0.03, dura: 0.52, s, tapa, pasa });
        else viajes.push({ i, de: null, a: h, dem: CORTE + 0.03 + entra++ * 0.055, dura: 0.66, s, tapa, pasa });
        if (v && enVuelo) { const q = viajes[viajes.length - 1], n = hoja(q, 0); if (n) { q.resto = {}; for (const e of SIGUE) q.resto[e] = v[e] - n[e]; } }
      });
      const van = cards.map((_, i) => viajes.find((q) => q.i === i)); grilla.classList.add('cambiando'); cuadros = 0; if (alto0) grilla.style.height = alto0 + 'px';
      cards.forEach((_, i) => { const q = van[i], tapada = q ? !q.de || !!venian[i] : faltaban.has(i); marcos[i].style.visibility = tapada ? 'hidden' : ''; textos[i].classList.toggle('espera', !!q || tapada); });
      arma = () => { pone(); cards.forEach((_, i) => { marcos[i].style.visibility = van[i]?.a ? 'hidden' : ''; if (!van[i]?.a) textos[i].classList.remove('espera'); }); };
      antes = performance.now(); raf = requestAnimationFrame(cuadro);
    },
  };
}
