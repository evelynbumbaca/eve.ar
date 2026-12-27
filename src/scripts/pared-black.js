/* La pared de Black Lounge Studio: los cuatro patrones, uno detrás del otro.
   Trazos negros → la cámara se mete en el garabato → pinceladas crema → se mete en una línea → trazos rosas →
   se pegan los stickers → una pasada de aerosol negro → pinceladas crema → se mete en otra línea → trazos negros.
   Si algo falla quedan las franjas quietas que están debajo. */
import D from '../data/pared-black.json';

const VS = `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec2 q;
layout(location = 1) in vec4 c;   // centro, medio ancho, medio alto
layout(location = 2) in vec4 uv;  // recorte en la hoja
layout(location = 3) in vec4 g;   // coseno, seno, arranque, duración
layout(location = 4) in vec4 k;   // color y dato
uniform vec2 tam, corre, lugar;
uniform mat2 cam;
uniform float t;
uniform int modo;
out vec2 w, l;
flat out vec4 col;
flat out float p;
void main() {
  float a = clamp((t - g.z) / g.w, 0., 1.);
  vec2 d = q * c.zw, e = c.xy + corre;
  l = d; col = k; p = a;
  if (modo == 1) {
    /* el sticker llega grande y girado, se apoya y se asienta */
    float b = 1. - a, s = 1. + b * b * (1.15 * b - .28), r = k.x * b * b;
    d = mat2(cos(r), sin(r), -sin(r), cos(r)) * d * s;
    if (k.w > .5) e += vec2(16., 34.) * b;
  }
  vec2 z = (cam * (e + mat2(g.x, g.y, -g.y, g.x) * d) + lugar) / tam * 2. - 1.;
  gl_Position = a > 0. ? vec4(z.x, -z.y, 0., 1.) : vec4(2., 2., 2., 1.);
  w = mix(uv.xy, uv.zw, q * .5 + .5);
}`;

const FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D tinta, gesto, pegas;
uniform vec2 tam;
uniform float t;
uniform int modo;
in vec2 w, l;
flat in vec4 col;
flat in float p;
out vec4 o;
float h(vec2 v) { v = fract(v * vec2(.1031, .1130)); v += dot(v, v.yx + 33.33); return fract((v.x + v.y) * v.x); }
float r(vec2 v) { vec2 i = floor(v), f = fract(v); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
/* de cerca: muestreo cúbico, para que los bordes queden curvos y no escalonados */
float cerca(vec2 v) {
  vec2 N = vec2(textureSize(tinta, 0)), q = v * N - .5, f = fract(q), g = 1. - f; q -= f;
  vec2 a = g * g * g / 6., b = 2. / 3. - .5 * f * f * (2. - f), c = 2. / 3. - .5 * g * g * (2. - g), d = f * f * f / 6., m = a + b, n = c + d;
  vec2 x = (q - .5 + b / m) / N, y = (q + 1.5 + d / n) / N;
  return (textureLod(tinta, x, 0.).r * m.x + textureLod(tinta, vec2(y.x, x.y), 0.).r * n.x) * m.y + (textureLod(tinta, vec2(x.x, y.y), 0.).r * m.x + textureLod(tinta, y, 0.).r * n.x) * n.y;
}
void main() {
  if (modo == 0) {
    /* la tinta aparece siguiendo el recorrido del pincel; z: puntos de pantalla por punto de la hoja */
    vec2 N = vec2(textureSize(tinta, 0));
    float a = texture(tinta, w, -.5).r, e = p * 1.1 - texture(gesto, w).r - .055 * r(l * .16), z = 1. / max(length(dFdx(w) * N), length(dFdy(w) * N));
    if (z > 1.) a = clamp((mix(a, cerca(w), min(1., (z - 1.) * 1.5)) - .5) * z + .5, 0., 1.);
    a *= smoothstep(0., .035, e);
    o = vec4(col.rgb * a, a);
  } else if (modo == 1) {
    float b = 1. - p, v = smoothstep(0., .14, p);
    if (col.w > .5) o = vec4(0., 0., 0., texture(pegas, w, 2.6).a * .42 * v * min(1., b * 2.2));
    else o = texture(pegas, w, -.5) * v;
  } else {
    /* aerosol: cinco pasadas en zigzag, con grano en el borde, gotas sueltas y alguna chorreada */
    const float PASA = .23;
    vec2 v = l + tam * .5;
    float alto = tam.y / 5., R = alto * 1.08, f = 0., a = 0.;
    for (int i = 0; i < 5; i++) {
      float k = float(i), q = (t - k * PASA) / PASA;
      if (q <= 0.) continue;
      bool ida = i % 2 == 0;
      float x = ida ? v.x : tam.x - v.x, y = (k + .5) * alto + 12. * sin(v.x * .0065 + k * 1.9);
      f = max(f, 1. - smoothstep(R * .42, R * 1.2, length(vec2(max(0., x - mix(-.1, 1.1, min(q, 1.)) * tam.x), v.y - y))));
      float n = floor(v.x / 92.), b = h(vec2(n + 9., k)), m = (n + .2 + .6 * b) * 92., s = t - (k + clamp(((ida ? m : tam.x - m) / tam.x + .1) / 1.2, 0., 1.)) * PASA;
      if (s > 0. && h(vec2(n, k + 3.)) > .42) {
        float cae = (70. + 210. * h(vec2(k + 5., n))) * (1. - exp(-s * 2.6)), fin = y + R * .55 + cae;
        a = max(a, smoothstep(.8, -.6, length(vec2(v.x - m, v.y - clamp(v.y, y + R * .4, fin))) - 1.8 - 2.2 * b - 1.4 * smoothstep(18., 0., fin - v.y)));
      }
    }
    float n = mix(h(floor(v * 1.1) + 7.), r(v * .8), .35), u = .8 + 3. * pow(h(floor(v / 19.) + 11.), 3.);
    vec2 c = floor(v / 19.);
    a = max(a, smoothstep(n * .92, n * .92 + .13, pow(f, 1.25) * 1.16));
    if (f > .015 && h(c + 3.) > .72) a = max(a, smoothstep(u + .6, u - .6, length(v - (c + .25 + .5 * vec2(h(c + 1.), h(c + 2.))) * 19.)));
    o = vec4(col.rgb * a, a);
  }
}`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const azar = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const tope = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (x) => { x = tope(x, 0, 1); return x * x * (3 - 2 * x); };
const mezcla = (a, b, x) => a.map((v, i) => v + (b[i] - v) * x);

/* Cada parada: patrón, fondo, tamaño y cuánto dura.
   pinta: arranque, cuánto tarda en abrirse, azar y si va de arriba abajo (si no, del centro a los bordes)
   ojo: la figura en la que se mete la cámara para irse: dibujo, punto más macizo y su radio; llena: su color
   tapa: se pone encima del patrón anterior, que se sigue viendo ese tiempo; rocia: primero lo cubre el aerosol
   o: encuadre (donde hay ojo se calcula solo, para que la figura llegue al centro) */
const ESC = [
  { p: 'negro', fondo: '#ffffff', s: 0.86, dura: 4.6, pinta: [0.05, 1.05, 0.5], ojo: [5, 0.551, 0.458, 28.3], llena: '#1d1d1d' },
  { p: 'crema', fondo: '#1d1d1d', s: 0.74, dura: 4.3, pinta: [0, 0.95, 0.35], ojo: [4, 0.28, 0.202, 10.9], llena: '#fefdf8' },
  { p: 'rosa', fondo: '#ffffff', s: 0.4, dura: 3.5, pinta: [0, 1.05, 0.5], o: [1100, 1180] },
  { p: 'pegas', fondo: '#1d1d1d', s: 0.68, dura: 4.1, tapa: 3, o: [420, 330] },
  { p: 'crema', fondo: '#1d1d1d', s: 0.74, dura: 5, tapa: 1.7, rocia: true, pinta: [0.45, 0.95, 0.6, true], ojo: [6, 0.156, 0.703, 10.8], llena: '#fefdf8' },
];
const N = ESC.length, sigue = (i) => (i + 1) % N, previa = (i) => (i + N - 1) % N;
const VEL = [-13, -5]; // corrimiento lento, en px por segundo
const ZOOM = 1.75, ANTES = 0.32; // lo que tarda en meterse, y cuánto antes arranca el que sigue
const LEJOS = 0.8, GIRO = 0.1; // después de un zoom, el patrón nuevo empieza un poco más lejos y apenas girado
let CICLO = 0;
ESC.forEach((e, i) => { e.ini = CICLO; CICLO += e.dura; e.llega = !!ESC[previa(i)].ojo; e.vive = e.dura + (ESC[sigue(i)].tapa || 0); });

/* punto del patrón en el que se mete la cámara */
function ojo(e) {
  const [g, u, v] = e.ojo, [k, x, y, z, giro, m] = D[e.p].g[g][0], [, , , , w, h] = D.u[k];
  const a = giro * Math.PI / 180, X = (u - 0.5) * w * z * m, Y = (v - 0.5) * h * z;
  return [x + Math.cos(a) * X - Math.sin(a) * Y, y + Math.sin(a) * X + Math.cos(a) * Y];
}

/* celdas del patrón que entran en la pared (con lo que se corre mientras se ve) */
function celdas(P, e, M, hacer) {
  const [ax, ay] = P.a, [bx, by] = P.b, det = ax * by - ay * bx, s = e.s;
  const x0 = -e.mw / s - M, x1 = (e.mw - VEL[0] * e.vive) / s + M, y0 = -e.mh / s - M, y1 = (e.mh - VEL[1] * e.vive) / s + M;
  let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9;
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => {
    x += e.o[0]; y += e.o[1];
    const i = (x * by - y * bx) / det, j = (y * ax - x * ay) / det;
    i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j);
  });
  for (let i = Math.floor(i0) - 1; i <= i1 + 1; i++) for (let j = Math.floor(j0) - 1; j <= j1 + 1; j++) hacer(i, j, i * ax + j * bx - e.o[0], i * ay + j * by - e.o[1], (x, y) => x > x0 && x < x1 && y > y0 && y < y1);
}

function trazos(P, e, W, H) {
  const L = [], s = e.s, col = P.col.map(rgb), [de, abre, suelto, baja] = e.pinta, R = Math.hypot(W, H) / 2;
  celdas(P, e, 160 * (e.p === 'rosa' ? 2 : 1), (i, j, dx, dy, dentro) => P.g.forEach((g, n) => {
    const cx = dx + g.reduce((a, t) => a + t[1], 0) / g.length, cy = dy + g.reduce((a, t) => a + t[2], 0) / g.length;
    if (!dentro(cx, cy)) return;
    let t = de + abre * (baja ? tope(cy * s / H + 0.5, 0, 1) : Math.min(1.2, Math.hypot(cx, cy) * s / R)) + suelto * azar(i, j, n);
    g.forEach(([k, x, y, z, giro, m, c, l]) => {
      const [u, v, w, h, aw, ah] = D.u[k], a = giro * Math.PI / 180, d = tope(l * s / 640, 0.26, 0.85);
      L.push([c, [(x + dx) * s + W / 2, (y + dy) * s + H / 2, aw / 2 * z * s * m, ah / 2 * z * s, u / D.hoja[0], v / D.hoja[1], (u + w) / D.hoja[0], (v + h) / D.hoja[1], Math.cos(a), Math.sin(a), t, d, ...col[c], 1]]);
      t += d * 0.8;
    });
  }));
  return L.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

function stickers(P, e, W, H) {
  const L = [], s = e.s, [A, B] = P.hoja;
  celdas(P, e, 900, (i, j, dx, dy) => {
    const x = dx * s + W / 2, y = dy * s + H / 2;
    if (x > W + 200 || y > H + 200 || x < -900 * s || y < -500 * s) return;
    const t = 0.05 + 1.85 * tope((y + 500 * s) / (H + 500 * s), 0, 1) + 0.28 * tope(x / W, 0, 1) + 0.08 * azar(i, j, 1);
    P.u.forEach(([u, v, w, h, cx, cy, aw, ah], n) => {
      const g = (azar(i, j, n + 5) - 0.5) * 0.9, base = [(dx + cx) * s + W / 2, (dy + cy) * s + H / 2, aw / 2 * s, ah / 2 * s, u / A, v / B, (u + w) / A, (v + h) / B, 1, 0, t + (n ? 0.1 + n * 0.07 : 0), 0.34, g, 0, 0];
      L.push([y * 1e4 + x + n * 1e-3, [...base, 1]], [y * 1e4 + x + n * 1e-3 + 5e-4, [...base, 0]]);
    });
  });
  return L.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

function pared(caja) {
  const cv = caja.querySelector('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); });
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const U = Object.fromEntries(['tam', 'corre', 'lugar', 'cam', 't', 'modo', 'tinta', 'gesto', 'pegas'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function grupo(L) {
    const va = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.flat()), gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    return { va, b, n: L.length };
  }
  function textura(n, img, dentro, formato) {
    gl.activeTexture(gl.TEXTURE0 + n);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, formato === gl.RGBA);
    gl.texImage2D(gl.TEXTURE_2D, 0, dentro, formato, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n === 1 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    if (n !== 1) gl.generateMipmap(gl.TEXTURE_2D);
  }

  let W = 0, H = 0, T = 0, antes = 0, id = 0, lista = false, seve = false, vistas = [];
  function medir() {
    const w = caja.clientWidth, h = caja.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h;
    const z = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H)));
    cv.width = Math.round(W * z); cv.height = Math.round(H * z);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.tam, W, H);
    vistas.forEach((e) => [e.G, e.R].forEach((x) => { if (x) { gl.deleteVertexArray(x.va); gl.deleteBuffer(x.b); } }));
    /* mismo dibujo en todas las pantallas, a la escala de la pared */
    const k = tope(Math.max(W / 1440, H / 800) * (W < 600 ? 0.86 : 1), 0.6, 1.8);
    vistas = ESC.map((x) => {
      const e = { ...x, s: x.s * k, mw: W / 2, mh: H / 2 };
      if (e.llega) { e.mw = (W + H * GIRO) / 2 / LEJOS; e.mh = (H + W * GIRO) / 2 / LEJOS; }
      if (e.ojo) { e.o = ojo(e).map((v, n) => v + VEL[n] * e.dura / e.s); e.lleno = Math.log(Math.hypot(W, H) / 2 / (e.ojo[3] * e.s) * 1.12); }
      e.G = grupo(e.p === 'pegas' ? stickers(D.pegas, e, W, H) : trazos(D[e.p], e, W, H));
      if (e.rocia) e.R = grupo([[W / 2, H / 2, W / 2, H / 2, 0, 0, 1, 1, 1, 0, 0, 1e-3, ...rgb(e.fondo), 1]]);
      return e;
    });
  }

  /* la cámara: si viene de un zoom arranca un poco lejos y se acomoda; al final se mete en la figura */
  function camara(e, i, s) {
    const lado = i % 2 ? 1 : -1, falta = e.llega ? (1 - tope((s + ANTES) / 1.8, 0, 1)) ** 3 : 0, a = e.ojo ? tope((s - e.dura + ZOOM) / ZOOM, 0, 1) : 0, z = 1 - (1 - LEJOS) * falta;
    if (!a) return [W / 2, H / 2, W / 2, H / 2, z, lado * GIRO * falta];
    const q = (a < 0.5 ? a * a : a - 0.25) / 0.75, x = W / 2 + VEL[0] * (s - e.dura), y = H / 2 + VEL[1] * (s - e.dura), m = suave(a * 1.35);
    return [x, y, x + (W / 2 - x) * m, y + (H / 2 - y) * m, z * Math.exp(e.lleno * q), lado * 0.3 * q];
  }
  function capa(G, modo, t, corre, [x, y, X, Y, z, g] = [0, 0, 0, 0, 1, 0]) {
    const co = Math.cos(g) * z, si = Math.sin(g) * z;
    gl.uniform1i(U.modo, modo); gl.uniform1f(U.t, t); gl.uniform2f(U.corre, VEL[0] * corre, VEL[1] * corre);
    gl.uniformMatrix2fv(U.cam, false, [co, si, -si, co]); gl.uniform2f(U.lugar, X - co * x + si * y, Y - si * x - co * y);
    gl.bindVertexArray(G.va);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.n);
  }
  const patron = (i, s) => { const e = vistas[i]; capa(e.G, e.p === 'pegas' ? 1 : 0, s + (e.llega ? ANTES : 0), s, camara(e, i, s)); };
  function dibuja() {
    const n = Math.floor(T / CICLO), t = T - n * CICLO;
    let i = N - 1;
    while (ESC[i].ini > t) i--;
    const e = ESC[i], a = ESC[previa(i)], s = t - e.ini, encima = e.tapa && s < e.tapa;
    let f = rgb(e.fondo);
    if (encima) f = mezcla(rgb(a.fondo), f, suave((s - e.tapa + 0.8) / 0.5));
    else if (a.ojo && (i || n)) f = mezcla(rgb(a.llena), f, suave(s / 0.35));
    gl.clearColor(...f, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (encima) { patron(previa(i), s + a.dura); if (e.rocia) capa(vistas[i].R, 2, s, 0); }
    patron(i, s);
    if (e.ojo && s > e.dura - ANTES) patron(sigue(i), s - e.dura);
  }
  function cuadro(ahora) {
    id = requestAnimationFrame(cuadro);
    T += Math.min(0.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora;
    dibuja();
  }
  function andar() {
    if (lista && seve && !id) { antes = performance.now(); id = requestAnimationFrame(cuadro); }
    else if (!seve && id) { cancelAnimationFrame(id); id = 0; }
  }
  const foto = (n) => { const i = new Image(); i.src = caja.dataset.hojas + n; return i.decode().then(() => i); };
  function cargar() {
    Promise.all([foto('trazos.webp'), foto('gesto.webp'), foto('stickers.webp')]).then(([a, b, c]) => {
      textura(0, a, gl.R8, gl.RED); textura(1, b, gl.R8, gl.RED); textura(2, c, gl.RGBA8, gl.RGBA);
      gl.uniform1i(U.tinta, 0); gl.uniform1i(U.gesto, 1); gl.uniform1i(U.pegas, 2);
      medir(); dibuja(); lista = true; caja.classList.add('viva'); andar();
      new ResizeObserver(() => { medir(); if (!id) dibuja(); }).observe(caja);
    }).catch(() => {});
  }
  cv.addEventListener('webglcontextlost', () => { lista = false; cancelAnimationFrame(id); id = 0; caja.classList.remove('viva'); });
  const cerca = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cerca.disconnect(); cargar(); } }, { rootMargin: '150% 0px' });
  cerca.observe(caja);
  new IntersectionObserver(([e]) => { seve = e.isIntersecting; andar(); }, { rootMargin: '-12% 0px' }).observe(caja);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.cz-pared').forEach(pared);
