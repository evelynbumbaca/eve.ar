/* La pared de Black Lounge Studio: los cuatro patrones, uno encima del otro, cada uno con su gesto.
   Trazos que se pintan de a uno → stickers que se pegan → rodillo negro y pinceladas → rodillo blanco y trazos rosas.
   Si algo falla quedan las franjas quietas que están debajo. */
import D from '../data/pared-black.json';

const VS = `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec2 q;
layout(location = 1) in vec4 c;   // centro, medio ancho, medio alto
layout(location = 2) in vec4 uv;  // recorte en la hoja
layout(location = 3) in vec4 g;   // coseno, seno, arranque, duración
layout(location = 4) in vec4 k;   // color y dato
uniform vec2 tam, corre;
uniform float t;
uniform int modo;
out vec2 w, l;
flat out vec4 col;
flat out vec3 p;
void main() {
  float a = clamp((t - g.z) / g.w, 0., 1.);
  vec2 d = q * c.zw, e = c.xy + corre;
  l = d; col = k; p = vec3(a, c.zw);
  if (modo == 1) {
    /* el sticker llega grande y girado, se apoya y se asienta */
    float b = 1. - a, s = 1. + b * b * (1.15 * b - .28), r = k.x * b * b;
    d = mat2(cos(r), sin(r), -sin(r), cos(r)) * d * s;
    if (k.w > .5) e += vec2(16., 34.) * b;
  } else if (modo == 2) e = c.xy;
  vec2 z = (e + mat2(g.x, g.y, -g.y, g.x) * d) / tam * 2. - 1.;
  gl_Position = a > 0. ? vec4(z.x, -z.y, 0., 1.) : vec4(2., 2., 2., 1.);
  w = mix(uv.xy, uv.zw, q * .5 + .5);
}`;

const FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D tinta, gesto, pegas;
uniform int modo;
in vec2 w, l;
flat in vec4 col;
flat in vec3 p;
out vec4 o;
float h(vec2 v) { v = fract(v * vec2(.1031, .1130)); v += dot(v, v.yx + 33.33); return fract((v.x + v.y) * v.x); }
float r(vec2 v) { vec2 i = floor(v), f = fract(v); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() {
  if (modo == 0) {
    /* la tinta aparece siguiendo el recorrido del pincel */
    float a = texture(tinta, w, -.5).r, e = p.x * 1.1 - texture(gesto, w).r - .055 * r(l * .16);
    a *= smoothstep(0., .035, e);
    o = vec4(col.rgb * a, a);
  } else if (modo == 1) {
    float b = 1. - p.x, v = smoothstep(0., .14, p.x);
    if (col.w > .5) o = vec4(0., 0., 0., texture(pegas, w, 2.6).a * .42 * v * min(1., b * 2.2));
    else o = texture(pegas, w, -.5) * v;
  } else {
    /* rodillo: el frente va con cerdas desparejas y los bordes quedan rústicos */
    float u = l.x + p.y, s = p.x * p.x * (3. - 2. * p.x);
    float d = s * (2. * p.y + 420.) - u - 110. * r(vec2(l.y * .3, 3.7)) - 130. * r(vec2(l.y * .05, 9.));
    float a = smoothstep(0., 2.5, d);
    a *= smoothstep(-.02, .1, r(vec2(u * .011, l.y * .75)) - .74 + d / 300.);
    a *= smoothstep(0., 1.6, p.z - 3. * (1. - col.w) - abs(l.y) - 9. * r(vec2(u * .017, sign(l.y) * 5.)) - 6. * r(vec2(u * .12, sign(l.y) * 9.)));
    o = vec4(col.rgb * a, a);
  }
}`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const azar = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const tope = (x, a, b) => Math.min(b, Math.max(a, x));
const BLANCO = '#ffffff', NEGRO = '#1d1d1d', ROSA = '#f33283', CLARO = '#ff80b5';

/* fondo de cada patrón, borde del rodillo, tamaño en pantalla, encuadre y cuánto se queda */
const ESC = [
  { p: 'negro', fondo: BLANCO, borde: NEGRO, s: 0.86, o: [560, 640], dura: 4.9, tapa: 1.5 },
  { p: 'pegas', fondo: NEGRO, s: 0.68, o: [420, 330], dura: 4.9, tapa: 3 },
  { p: 'crema', fondo: NEGRO, borde: ROSA, s: 0.74, o: [480, 260], dura: 4.7, tapa: 1.5 },
  { p: 'rosa', fondo: BLANCO, borde: CLARO, s: 0.4, o: [1100, 1180], dura: 5.4, tapa: 1.5 },
];
let CICLO = 0;
ESC.forEach((e) => { e.ini = CICLO; CICLO += e.dura; });
const VEL = [-13, -5];

/* celdas del patrón que entran en la pared (con lo que se corre mientras se ve) */
function celdas(P, e, W, H, M, hacer) {
  const [ax, ay] = P.a, [bx, by] = P.b, det = ax * by - ay * bx, s = e.s, T = e.dura + 2;
  const x0 = -W / 2 / s - M, x1 = (W / 2 - VEL[0] * T) / s + M, y0 = -H / 2 / s - M, y1 = (H / 2 - VEL[1] * T) / s + M;
  let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9;
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => {
    x += e.o[0]; y += e.o[1];
    const i = (x * by - y * bx) / det, j = (y * ax - x * ay) / det;
    i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j);
  });
  for (let i = Math.floor(i0) - 1; i <= i1 + 1; i++) for (let j = Math.floor(j0) - 1; j <= j1 + 1; j++) hacer(i, j, i * ax + j * bx - e.o[0], i * ay + j * by - e.o[1], (x, y) => x > x0 && x < x1 && y > y0 && y < y1);
}

function trazos(P, e, W, H) {
  const L = [], s = e.s, col = P.col.map(rgb);
  celdas(P, e, W, H, 160 * (e.p === 'rosa' ? 2 : 1), (i, j, dx, dy, dentro) => P.g.forEach((g, n) => {
    const cx = dx + g.reduce((a, t) => a + t[1], 0) / g.length, cy = dy + g.reduce((a, t) => a + t[2], 0) / g.length;
    if (!dentro(cx, cy)) return;
    let t = 0.62 + 0.55 * tope(cy * s / H + 0.5, 0, 1) + 1.1 * azar(i, j, n) ** 1.35;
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
  celdas(P, e, W, H, 900, (i, j, dx, dy) => {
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

function rodillos(e, W, H) {
  const a = -0.085, co = Math.cos(a), si = Math.sin(a), alto = H * co + W * Math.abs(si), n = tope(Math.round(alto / 165), 4, 7), paso = alto / n, largo = W * co + H * Math.abs(si), L = [];
  for (let i = 0; i < n; i++) {
    const m = (i - (n - 1) / 2) * paso, ida = i % 2 ? -1 : 1;
    [[e.borde, 0], [e.fondo, 0.09]].forEach(([c, d], v) => L.push([W / 2 - si * m, H / 2 + co * m, largo / 2 + 30, paso * 0.68, 0, 0, 1, 1, co * ida, si * ida, i * 0.11 + d, 0.62, ...rgb(c), v]));
  }
  return L;
}

function pared(caja) {
  const cv = caja.querySelector('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); });
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const U = Object.fromEntries(['tam', 'corre', 't', 'modo', 'tinta', 'gesto', 'pegas'].map((n) => [n, gl.getUniformLocation(pr, n)]));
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

  let W = 0, H = 0, T = 0, antes = 0, id = 0, lista = false, seve = false;
  function medir() {
    const w = caja.clientWidth, h = caja.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h;
    const z = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H)));
    cv.width = Math.round(W * z); cv.height = Math.round(H * z);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.tam, W, H);
    /* mismo dibujo en todas las pantallas, a la escala de la pared */
    const k = tope(Math.max(W / 1440, H / 800) * (W < 600 ? 0.86 : 1), 0.6, 1.8);
    ESC.forEach((e, i) => {
      const f = { ...e, s: e.s * k }, G = grupos[i];
      if (G) [G.m, G.r].forEach((x) => { if (x) { gl.deleteVertexArray(x.va); gl.deleteBuffer(x.b); } });
      grupos[i] = { m: grupo(e.p === 'pegas' ? stickers(D.pegas, f, W, H) : trazos(D[e.p], f, W, H)), r: e.borde && grupo(rodillos(e, W, H)) };
    });
  }
  const grupos = [];
  function capa(G, modo, t) {
    gl.uniform1i(U.modo, modo); gl.uniform1f(U.t, t); gl.uniform2f(U.corre, VEL[0] * t, VEL[1] * t);
    gl.bindVertexArray(G.va);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.n);
  }
  const marcas = (i, t) => capa(grupos[i].m, ESC[i].p === 'pegas' ? 1 : 0, t);
  function dibuja() {
    const n = Math.floor(T / CICLO), t = T - n * CICLO;
    let i = 3;
    while (ESC[i].ini > t) i--;
    const e = ESC[i], s = t - e.ini, tapa = s < e.tapa, a = i ? i - 1 : n ? 3 : -1;
    gl.clearColor(...rgb(tapa ? (a < 0 ? BLANCO : ESC[a].fondo) : e.fondo), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (tapa) {
      if (a >= 0) marcas(a, s + ESC[a].dura);
      if (grupos[i].r) capa(grupos[i].r, 2, s);
    }
    marcas(i, s);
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
