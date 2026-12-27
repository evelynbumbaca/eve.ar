/* El pincel de Anabella PMU.
   Pinta los trazos reales de la marca por donde pasó el pincel: el dibujo final ya está entero y las cerdas lo van
   descubriendo. Para cambiar de fondo pasa un pincel enorme, así nunca hay un corte de una imagen a otra: la textura
   de las cerdas se ve solo en el borde y atrás el color ya queda pleno. El nombre entra letra por letra.
   Si algo falla o se piden menos animaciones, quedan los dibujos quietos que están debajo. */
import M from '../data/anabella-marca.json';

const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => { x = tope(x); return x * x * (3 - 2 * x); };
const azar = (n) => { const x = Math.sin(n * 127.1 + 74.7) * 43758.5453; return x - Math.floor(x); };
const ruido = (x) => { const i = Math.floor(x), f = x - i; return azar(i) + (azar(i + 1) - azar(i)) * f * f * (3 - 2 * f); };
const hoja = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const TINTA = '#1d1d1b', NUDE = '#f0ded0', ROSA = '#ae887b', BLANCO = '#ffffff';
/* curvas de las animaciones de marca: una llega rápido y se posa; la otra arranca de a poco y frena de a poco */
const posa = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - 2 ** (-9 * x) * (1 - x));
const desliza = (x) => { x = tope(x); return x < 0.5 ? 8 * x ** 4 : 1 - (2 - 2 * x) ** 4 / 2; };

const A = M.a, NOMBRE = [...M.nombre.d, ...M.nombre.p].join('');

/* por dónde va el pincel: curva suave con su largo y su costado en cada punto */
function recorrido(c) {
  const P = [], R = [];
  for (let i = 0; i < c.length; i += 2) P.push([c[i], c[i + 1]]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 3; k++) {
      const t = k / 3, u = t * t, v = u * t;
      R.push([0, 1].map((n) => (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * v) / 2));
    }
  }
  R.push(P[P.length - 1]);
  let L = 0;
  return R.map((p, i) => {
    const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (i) L += Math.hypot(p[0] - a[0], p[1] - a[1]);
    return [p[0], p[1], -(b[1] - a[1]) / h, (b[0] - a[0]) / h, L];
  });
}

/* una cerda avanza hasta q (0 a 1) y deja pintado solo lo que faltaba */
function avanza(g, r, c, q) {
  const L = r[r.length - 1][4], de = c.s, a = Math.min(1, q) * L;
  if (a <= de) return;
  const en = (s) => {
    while (c.i < r.length - 2 && r[c.i + 1][4] < s) c.i++;
    const p = r[c.i], n = r[c.i + 1], f = tope((s - p[4]) / (n[4] - p[4] || 1));
    return [p[0] + (n[0] - p[0]) * f + (p[2] + (n[2] - p[2]) * f) * c.v, p[1] + (n[1] - p[1]) * f + (p[3] + (n[3] - p[3]) * f) * c.v];
  };
  g.lineWidth = c.g;
  g.beginPath();
  g.moveTo(...en(de));
  while (c.i < r.length - 2 && r[c.i + 1][4] < a) { c.i++; g.lineTo(r[c.i][0] + r[c.i][2] * c.v, r[c.i][1] + r[c.i][3] * c.v); }
  g.lineTo(...en(a));
  g.stroke();
  c.s = a;
}

const poligono = (r) => { const p = new Path2D(); for (let i = 0; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); p.closePath(); return p; };

/* dibujo final de una figura, a la resolución de la pantalla */
const MARGEN = 4;
function sello(f, k, color) {
  const cv = hoja(f.b[0] * k + MARGEN * 2, f.b[1] * k + MARGEN * 2), g = cv.getContext('2d');
  g.setTransform(k, 0, 0, k, MARGEN, MARGEN);
  g.fillStyle = color;
  g.fill(f.p = f.p || new Path2D(f.d));
  return cv;
}

/* una figura que se está pintando */
function pintura(ev, z, sellos) {
  const { f, x, y, e, color } = ev, k = e * z, id = f.d.length + color + k.toFixed(3);
  const dib = sellos[id] = sellos[id] || sello(f, k, color), masc = hoja(dib.width, dib.height), tmp = hoja(dib.width, dib.height), m = masc.getContext('2d'), g = tmp.getContext('2d');
  m.setTransform(k, 0, 0, k, MARGEN, MARGEN);
  m.lineCap = m.lineJoin = 'round';
  let ini = 0;
  const T = f.t.map((t, n) => {
    const r = t.R = t.R || recorrido(t.c), L = r[r.length - 1][4], N = tope(Math.round(t.w * e / 3.2), 4, 20), lag = Math.min(0.3, 1.6 * t.w / L + 0.03), sem = ev.t * 31 + x + n * 9;
    const dura = (0.26 + 0.62 * Math.sqrt(L * e / 500)) * (ev.lento || 1), de = ini;
    ini += dura + 0.1 * (ev.lento || 1);
    const borde = t.r && poligono(t.r);
    return { r, borde, de, dura, lag, C: Array.from({ length: N }, (_, i) => ({ v: ((i + 0.5) / N - 0.5) * t.w, g: t.w / N * 2.1, l: lag * (0.6 * ruido(i * 0.7 + sem) + 0.4 * azar(i * 3.3 + sem)), s: 0, i: 0 })) };
  });
  return {
    dib, X: Math.round(x * z) - MARGEN, Y: Math.round(y * z) - MARGEN, w: dib.width, h: dib.height, tmp, dura: ini,
    /* s: segundos desde que empezó; devuelve si ya terminó */
    paso(s) {
      T.forEach(({ r, borde, de, dura, lag, C }) => {
        const u = tope((s - de) / dura);
        if (!u) return;
        const p = (0.22 * u + 0.78 * suave(u)) * (1 + lag);
        m.save();
        if (borde) m.clip(borde);
        C.forEach((c) => avanza(m, r, c, p - c.l));
        m.restore();
      });
      g.globalCompositeOperation = 'copy'; g.drawImage(masc, 0, 0);
      g.globalCompositeOperation = 'source-in'; g.drawImage(dib, 0, 0);
      return s >= ini;
    },
  };
}

/* el nombre: cada letra sube desde su renglón con el borde de abajo difuminado, una detrás de otra, y el espacio entre
   ellas se cierra de a poco */
const ABRE = 7, TARDA = 1.2, ESCRITO = 2.15;
const renglones = [[M.nombre.d, 0], [M.nombre.p, 0.36]].map(([l, de], i) => ({ l, de, r: M.nombre.r[i], x: M.nombre.x[i] }));
function escribe(g, k, x, y, s, color) {
  renglones.forEach((R) => {
    if (s <= R.de) return;
    const [a, b] = R.r, alto = b - a, abre = ABRE * (1 - posa((s - R.de) / (ESCRITO - 0.4)));
    R.P = R.P || R.l.map((d) => new Path2D(d));
    R.P.forEach((p, i) => {
      const q = posa((s - R.de - i * 0.06) / TARDA), falta = 1 - q;
      if (!q) return;
      g.save();
      g.setTransform(k, 0, 0, k, x, y); g.translate(i * abre, 0);
      g.beginPath(); g.rect(R.x[i][0] - 2, a - 1.6, R.x[i][1] - R.x[i][0] + 4, alto + 3.2); g.clip();
      g.translate(0, (alto + 3.4) * falta); g.fillStyle = color; g.fill(p); g.translate(0, -(alto + 3.4) * falta);
      if (falta > 0.002) {
        const m = g.createLinearGradient(0, b + 1.6 - alto * 1.1 * falta, 0, b + 1.6);
        m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(-4, a - 4, 400, alto + 8);
      }
      g.restore();
    });
  });
}
const limpia = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); };
/* algo que se redibuja entero en cada cuadro: pinta(g, s) deja la figura como está a los s segundos */
function escena(ev, z, w, h, dura, pinta) {
  const dib = hoja(w + MARGEN * 2, h + MARGEN * 2), tmp = hoja(dib.width, dib.height), g = tmp.getContext('2d'), d = dib.getContext('2d');
  pinta(d, 1e3);
  return { dib, tmp, X: Math.round(ev.x * z) - MARGEN, Y: Math.round(ev.y * z) - MARGEN, w: dib.width, h: dib.height, paso(s) { limpia(g); pinta(g, s); return s >= dura; } };
}
function rotulo(ev, z) {
  const k = ev.e * z;
  return escena(ev, z, (M.nombre.b[0] + ABRE * 8) * k, M.nombre.b[1] * k + 2, ESCRITO, (g, s) => escribe(g, k, MARGEN, MARGEN, s, ev.color));
}
/* el logo entero, como en una animación de marca: la A se pinta en el centro, se corre a su lugar y ahí entra el nombre */
function logo(ev, z, sellos) {
  const L = M.logo, k = ev.e * z, ka = k * L.a[2], a = pintura({ ...ev, f: A, x: 0, y: 0, e: ev.e * L.a[2] }, z, sellos), corre = (L.b[0] - A.b[0] * L.a[2]) / 2 * k, va = a.dura - 0.1, VIAJE = 1.2, entra = va + 0.5;
  return escena(ev, z, (L.b[0] + ABRE * 8) * k, A.b[1] * ka, entra + ESCRITO, (g, s) => {
    const falta = corre * (1 - desliza((s - va) / VIAJE));
    escribe(g, k, MARGEN + Math.round(L.n[0] * k) + falta * 0.5, MARGEN + Math.round(L.n[1] * k), s - entra, ev.color);
    if (s < a.dura) { a.paso(s); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a.tmp, falta, 0); }
    else { g.setTransform(ka, 0, 0, ka, MARGEN + falta, MARGEN); g.fillStyle = ev.color; g.fill(A.p = A.p || new Path2D(A.d)); }
  });
}

/* puntas de cerda de ancho y largo irregulares: 0 en la punta, 1 en el hueco entre dos */
function puntas(V, min, max, sem) {
  const P = [];
  for (let x = -V, i = 0; x < V + max; i++) {
    const w = min + (max - min) * azar(i * 3.1 + sem) ** 1.6;
    P.push([x, 0.5 + 0.5 * azar(i * 1.9 + sem)], [x + w * (0.22 + 0.56 * azar(i * 2.7 + sem)), 0.55 * azar(i * 4.3 + sem) ** 1.6]);
    x += w;
  }
  let k = 0;
  return (v) => {
    while (k < P.length - 2 && P[k + 1][0] <= v) k++;
    const [xa, a] = P[k], [xb, c] = P[k + 1], f = tope((v - xa) / (xb - xa));
    return k & 1 ? a + (c - a) * f ** 0.7 : c + (a - c) * (1 - f) ** 0.7;
  };
}

/* el pincel enorme: cruza todo el lienzo. Devuelve cómo recortar g a lo que ya cubrió cuando va por u (0 a 1) */
function pasada(ev, W, H) {
  const an = (ev.ang ?? 200) * Math.PI / 180, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, D = Math.min(W, H), sem = ev.t * 17 + 3, borde = 6;
  const L = Math.abs(W * dx) + Math.abs(H * dy), V = Math.abs(W * nx) + Math.abs(H * ny), arco = (ev.arco ?? 0.16) * V, seco = Math.min(0.7 * L, tope(0.52 * D, 110, 460)), R = (V + arco) / 2 + 8, paso = tope(D / 420, 1.2, 2.4);
  const u1 = puntas(R, 0.07 * D, 0.24 * D, sem), u2 = puntas(R, 0.014 * D, 0.06 * D, sem + 5), u3 = puntas(R, 0.004 * D, 0.016 * D, sem + 9), C = [];
  /* cada cerda: dónde está y cuánto se atrasa */
  for (let v = -R; v <= R; v += paso) C.push([v, seco * (0.2 * ruido(v / D * 2.2 + sem) + 0.44 * u1(v) + 0.23 * u2(v) + 0.13 * u3(v))]);
  const en = (g, s, v) => { const c = v + arco * (Math.sin(tope(s / L) * Math.PI) - 0.5); g.lineTo(W / 2 + dx * (s - L / 2) + nx * c, H / 2 + dy * (s - L / 2) + ny * c); };
  return (u, g) => {
    const p = (0.2 * u + 0.8 * suave(u)) * (L + seco + borde * 2) - borde;
    g.beginPath();
    en(g, -borde, -R);
    C.forEach(([v, l]) => en(g, tope(p - l, -borde, L + borde), v));
    en(g, -borde, R);
    g.closePath(); g.clip();
  };
}

/* patrón de ondas, con la misma geometría del original: grupos de siete líneas y, detrás, otros en contrafase.
   s: segundos en movimiento (en 0 queda igual al original): corren de costado y un oleaje largo las sube y las baja */
const LARGO = 230.94, SEPARA = 12.473, GRUPO = 114.68;
const ONDA = [[0, 0, 21, 0, 41.1, 6.7, 57.9, 19.4], [57.9, 19.4, 74.9, 32.2, 95.1, 38.9, 116.4, 38.9], [116.4, 38.9, 137.7, 38.9, 157.9, 32.2, 174.9, 19.4], [174.9, 19.4, 191.2, 7.1, 210.6, 0.4, 230.94, 0]];
function ondas(g, W, H, e, s, fondo, linea) {
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  g.fillStyle = fondo; g.strokeStyle = linea; g.lineWidth = Math.max(1, 1.1 * e);
  const corre = -62 * s, abre = LARGO * 0.11 * Math.sin(s * 1.7), alto = 15 * suave(s / 1.1), n = Math.ceil(H / e / GRUPO) + 1;
  const en = (x, y, k) => [x * e, (y + alto * Math.sin(x / 105 + k * 0.5 + s * 2.9)) * e];
  const una = (x0, y0, k) => {
    let x = ((x0 % LARGO) + LARGO) % LARGO - LARGO;
    g.moveTo(...en(x, y0, k));
    for (; x * e < W; x += LARGO) ONDA.forEach((c) => g.bezierCurveTo(...en(x + c[2], y0 + c[3], k), ...en(x + c[4], y0 + c[5], k), ...en(x + c[6], y0 + c[7], k)));
    return x;
  };
  g.beginPath();
  for (let k = -1; k < n; k++) for (let j = 0; j < 7; j++) una(corre + LARGO / 2 + abre, k * GRUPO + j * SEPARA + 24, k);
  g.stroke();
  for (let k = -1; k < n; k++) {
    const y = k * GRUPO + 24, abajo = y + 6 * SEPARA;
    g.beginPath();
    const fin = una(corre, y, k);
    /* tapa lo que queda detrás del grupo: baja, vuelve por la última línea y cierra */
    g.lineTo(...en(fin, abajo, k));
    for (let x = fin - LARGO; x >= -LARGO; x -= LARGO) [...ONDA].reverse().forEach((c) => g.bezierCurveTo(...en(x + c[4], abajo + c[5], k), ...en(x + c[2], abajo + c[3], k), ...en(x + c[0], abajo + c[1], k)));
    g.closePath(); g.fill();
    g.beginPath();
    for (let j = 0; j < 7; j++) una(corre, y + j * SEPARA, k);
    g.stroke();
  }
}

/* patrón de marca de agua: el nombre, chico y girado. s: segundos en movimiento: cada columna se desliza por su propia
   línea, una para cada lado, y a mitad de camino quedan ordenados como en el original */
let firma;
function agua(g, W, H, e, s) {
  g.fillStyle = BLANCO; g.fillRect(0, 0, W, H);
  firma = firma || new Path2D(NOMBRE);
  const k = 0.6163 * e, [w, h] = M.nombre.b, an = -Math.PI / 12, va = 50 * s + 74 * (1 - Math.exp(-2.4 * s)) - 189, m = Math.abs(va) + 300, dx = va * Math.cos(an), dy = va * Math.sin(an);
  g.fillStyle = 'rgba(0, 0, 0, 0.2)';
  for (let i = -Math.ceil(m / 257.6); i * 257.6 * e < W + m * e; i++) for (let j = -Math.ceil(m / 312) - 1; j * 312 * e < H + m * e; j++) {
    const lado = i & 1 ? -1 : 1, x = (i * 257.6 + 90 + lado * dx) * e, y = (j * 312 + (i & 1 ? 156 : 0) + 70 + lado * dy) * e;
    if (x < -120 * e || y < -90 * e || x > W + 120 * e || y > H + 90 * e) continue;
    g.save();
    g.translate(x, y); g.rotate(an); g.scale(k, k); g.translate(-w / 2, -h / 2);
    g.fill(firma);
    g.restore();
  }
}

/* cada lienzo tiene su guion: qué se pinta, dónde y cuándo. `ciclo`: cuánto dura la vuelta */
const GUIONES = {
  /* portada: la A en tinta sobre el papel; después la tinta cubre todo y la A queda en blanco */
  portada(W, H) {
    const alto = W > H, e = alto ? H * 0.76 / A.b[1] : Math.min(H * 0.69, W * 1.24) / A.b[1], x = (alto ? 0.665 : 0.53) * W - A.b[0] * e / 2, y = alto ? H * 0.105 : H * 0.115, G = [];
    [[BLANCO, TINTA, 198], [TINTA, BLANCO, 205]].forEach(([color, tinta, ang], i) => G.push({ t: i * 6.2, barre: color, dura: 1.45, ang }, { t: i * 6.2 + 1, f: A, x, y, e, color: tinta, lento: 1.4 }));
    return { ciclo: 12.4, eventos: G };
  },
  /* la idea: se pinta la A, se corre y al lado entra el nombre; la misma tinta lo tapa y vuelve a empezar */
  idea(W, H) {
    const { b } = M.logo, e = Math.min(H * 0.72 / b[1], W * 0.78 / b[0]);
    return { ciclo: 10.4, primera: 0.3, eventos: [{ t: 0, barre: TINTA, dura: 1.1, ang: 190 }, { t: 1, logo: true, x: (W - b[0] * e) / 2, y: (H - b[1] * e) / 2, e, color: BLANCO, lento: 1.35 }] };
  },
  /* publicación con la A enorme, en las medidas de la pieza original */
  post2: (W) => pieza(W, 1.3, [[A, 2.5214, -172, 125, 0, 1.4], ['nombre', 0.647, 465, 596, 1.9]]),
};
/* una pieza sobre blanco: [figura, escala, x, y, cuándo, lento]; al final el blanco la tapa y vuelve a pintarse */
function pieza(W, espera, L) {
  const k = W / 1080;
  return { ciclo: 10.5, primera: espera, eventos: [{ t: 0, barre: BLANCO, dura: 1.1, ang: 190 }, ...L.map(([f, e, x, y, t, lento = 1]) => ({ t: 1.4 + t, ...(f === 'nombre' ? { nombre: true } : { f }), x: x * k, y: y * k, e: e * k, color: TINTA, lento }))] };
}
const post1 = (F) => (W) => pieza(W, 0.4, [[F.v3, 2.0424, -280, 126, 0, 1.2], [F.v1, 2.0409, 62, 49, 0.45, 1.2], [F.v5, 2.0369, 329, 993, 1, 1.2], [F.t4, 2.0361, 874, 685, 1.75, 1.2], ['nombre', 0.7138, 460, 650, 2.4]]);

function lienzo(cv, guion) {
  const ctx = cv.getContext('2d', { alpha: false }), base = hoja(1, 1), b = base.getContext('2d', { alpha: false });
  let W = 0, H = 0, z = 1, G, T = 0, reloj = 0, n = 0, id = 0, antes = 0, activas = [], barridos = [], viva = null, sellos = {};
  const cubre = (g, color) => { g.setTransform(1, 0, 0, 1, 0, 0); if (typeof color === 'string') { g.fillStyle = color; g.fillRect(0, 0, cv.width, cv.height); } else g.drawImage(color, 0, 0); };
  const llega = (ev) => (typeof ev.barre === 'function' ? ev.imagen = ev.imagen || ev.barre(cv.width, cv.height, z) : ev.barre);

  const mueve = (v) => { ctx.setTransform(1, 0, 0, 1, 0, 0); v.mueve(ctx, cv.width, cv.height, z, reloj - v.desde); };
  const figura = (ev) => (ev.logo ? logo(ev, z, sellos) : ev.nombre ? rotulo(ev, z) : pintura(ev, z, sellos));

  function activar(ev) {
    if (ev.barre) barridos.push({ ev, recorta: pasada(ev, W, H), desde: reloj - (T - ev.t), color: ev.mueve ? null : llega(ev) });
    else activas.push({ ev, ...figura(ev) });
  }
  /* deja el lienzo como tiene que estar en T, sin pintar nada a la vista */
  function reponer() {
    activas = []; barridos = []; viva = null;
    const E = G.eventos;
    let k = 0;
    E.forEach((ev, i) => { if (ev.barre && ev.t <= T) k = i; });
    if (E[k].mueve) viva = { mueve: E[k].mueve, desde: reloj - (T - E[k].t) };
    else cubre(b, llega(E[k]));
    n = E.length;
    for (let i = k + 1; i < E.length; i++) {
      const ev = E[i];
      if (ev.t > T) { n = i; break; }
      if (!ev.barre) { const p = figura(ev); b.drawImage(p.dib, p.X, p.Y); }
    }
    if (viva) mueve(viva); else cubre(ctx, base);
  }
  function medir() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h || (w === W && h === H)) return false;
    W = w; H = h; z = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H)));
    cv.width = base.width = Math.round(W * z); cv.height = base.height = Math.round(H * z);
    sellos = {}; G = guion(W, H);
    return true;
  }
  function dibuja(dt) {
    T += dt; reloj += dt;
    const E = G.eventos;
    while (n < E.length && E[n].t <= T) activar(E[n++]);
    if (T >= G.ciclo) { T -= G.ciclo; n = 0; [...activas, ...barridos].forEach((a) => { a.resta = G.ciclo; }); }
    /* mientras pasa un pincel, o si el fondo se mueve solo, se dibuja todo de nuevo en cada cuadro */
    const todo = viva || barridos.length;
    if (todo) {
      if (viva) mueve(viva); else cubre(ctx, base);
      barridos = barridos.filter((o) => {
        const u = (T + (o.resta || 0) - o.ev.t) / o.ev.dura;
        ctx.save();
        if (u < 1) { ctx.setTransform(z, 0, 0, z, 0, 0); o.recorta(tope(u), ctx); }
        if (o.ev.mueve) mueve({ mueve: o.ev.mueve, desde: o.desde }); else cubre(ctx, o.color);
        ctx.restore();
        if (u < 1) return true;
        viva = o.ev.mueve ? { mueve: o.ev.mueve, desde: o.desde } : null;
        if (!viva) cubre(b, o.color);
        return false;
      });
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0);
    /* figuras: se repone el fondo donde están y se dibuja lo que ya pasó por el pincel */
    if (activas.length) {
      /* mientras cambia el fondo, lo ya pintado espera arriba */
      const seco = !viva && !barridos.length;
      activas.forEach((a) => { a.lista = a.lista || a.paso(T + (a.resta || 0) - a.ev.t); a.fin = a.lista && seco; if (a.fin) b.drawImage(a.dib, a.X, a.Y); });
      if (!todo) activas.forEach((a) => {
        const x = Math.max(0, a.X), y = Math.max(0, a.Y), w = Math.min(cv.width, a.X + a.w) - x, h = Math.min(cv.height, a.Y + a.h) - y;
        if (w > 0 && h > 0) ctx.drawImage(base, x, y, w, h, x, y, w, h);
      });
      activas = activas.filter((a) => { if (!a.fin) ctx.drawImage(a.tmp, a.X, a.Y); else if (todo) ctx.drawImage(a.dib, a.X, a.Y); return !a.fin; });
    }
  }
  /* la primera vuelta arranca con el fondo ya puesto */
  function empezar() {
    T = Math.max(0, G.eventos.find((ev) => !ev.barre).t - (G.primera ?? 0.25));
    reponer();
  }
  function cuadro(ahora) {
    id = requestAnimationFrame(cuadro);
    const dt = tope((ahora - antes) / 1000, 0, 0.05);
    antes = ahora;
    if (dt) dibuja(dt);
  }
  function andar(si) {
    if (si && !id) { antes = performance.now(); id = requestAnimationFrame(cuadro); }
    else if (!si && id) { cancelAnimationFrame(id); id = 0; }
  }
  medir(); empezar();
  return {
    dibuja, empezar, andar, medir: () => { if (medir()) reponer(); }, get T() { return T; }, get ciclo() { return G.ciclo; },
  };
}

/* la pared: los cuatro patrones, uno por vuelta */
function pared(J) {
  const F = J.t;
  F.a = A;
  /* los trazos del patrón que entran en la pared: cada uno se pinta apenas pasó el pincel del fondo por ahí */
  function trazos(p, W, H, e, color, { t: t0, ang, dura }) {
    const { m: [mx, my], l } = J[p], L = [], ox = (W - Math.ceil(W / e / mx) * mx * e) / 2, an = ang * Math.PI / 180, dx = Math.cos(an), dy = Math.sin(an), largo = Math.abs(W * dx) + Math.abs(H * dy);
    for (let i = -1; (i - 1) * mx * e < W; i++) for (let j = -2; (j * 2 - 2) * my * e < H; j++) l.forEach(([id, x, y, k = 1], q) => {
      const f = F[id], X = ox + (x + i * mx) * e, Y = (y + (i & 1 ? my : 0) + j * 2 * my) * e, w = f.b[0] * k * e, h = f.b[1] * k * e;
      if (X > W || Y > H || X + w < 0 || Y + h < 0) return;
      const orden = tope(0.5 + ((X + w / 2 - W / 2) * dx + (Y + h / 2 - H / 2) * dy) / largo);
      L.push({ t: t0 + dura * (0.32 + 0.76 * orden + 0.18 * azar(i * 7 + j * 13 + q * 3.1)), f, x: X, y: Y, e: k * e, color, lento: 0.6 });
    });
    return L.sort((a, b) => a.t - b.t);
  }
  return (W, H) => {
    const k = tope(Math.max(W / 1440, H / 800) * (W < 600 ? 0.68 : 1), 0.6, 1.7), eo = 1.6 * k, ea = 0.95 * k;
    const pasa = (t, barre, ang) => ({ t, barre, ang, dura: 0.95 }), P1 = pasa(0, NUDE, 197), P2 = pasa(3.3, TINTA, 344);
    return {
      ciclo: 14.2,
      eventos: [
        P1, ...trazos('n', W, H, 0.92 * k, ROSA, P1),
        P2, ...trazos('v', W, H, 0.8 * k, BLANCO, P2),
        { ...pasa(6.5, true, 190), mueve: (g, w, h, z, s) => ondas(g, w, h, eo * z, s, ROSA, NUDE) },
        { ...pasa(10.4, true, 350), mueve: (g, w, h, z, s) => agua(g, w, h, ea * z, s) },
      ],
    };
  };
}

function iniciar() {
  const raiz = document.querySelector('.cz-ana');
  if (!raiz || !raiz.classList.contains('ana-viva')) return;
  raiz.querySelectorAll('canvas[data-pincel]').forEach((cv) => {
    const que = cv.dataset.pincel;
    let l = null, seve = false;
    const listo = (guion) => {
      l = lienzo(cv, guion);
      cv.classList.add('lista');
      new ResizeObserver(() => l.medir()).observe(cv);
      l.andar(seve);
    };
    if (GUIONES[que]) listo(GUIONES[que]);
    else {
      const cerca = new IntersectionObserver(([x]) => {
        if (!x.isIntersecting) return;
        cerca.disconnect();
        fetch(cv.dataset.trazos).then((r) => r.json()).then((J) => listo(que === 'post1' ? post1(J.t) : pared(J))).catch(() => cv.parentNode.classList.add('ana-quieta'));
      }, { rootMargin: '150% 0px' });
      cerca.observe(cv);
    }
    new IntersectionObserver(([x]) => { seve = x.isIntersecting; if (l) l.andar(seve); }, { rootMargin: '-14% 0px' }).observe(cv);
    /* cuando queda abajo de la pantalla vuelve a empezar, como el resto de las entradas */
    if (que !== 'portada') new IntersectionObserver(([x]) => { if (l && !x.isIntersecting && x.boundingClientRect.top > innerHeight) l.empezar(); }, { rootMargin: '0px 0px 10% 0px' }).observe(cv);
  });
}
if (typeof window !== 'undefined') iniciar();
export { lienzo, pared, post1, GUIONES };
