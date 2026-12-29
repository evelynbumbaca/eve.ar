/* ============================================================
   Las hojas de la portada: cada trabajo es una hoja de papel que se curva de verdad.
   Se dibujan todas en un solo lienzo (WebGL), detrás del logo. Cada hoja es una malla que se enrolla sobre un cilindro
   y se ondula apenas; la luz viene de arriba a la izquierda, así que una punta queda clara y la otra en sombra.
   Este archivo solo dibuja: dónde va cada una lo decide la portada. Si el navegador no puede, devuelve null y la
   portada usa las tarjetas planas.
   ============================================================ */
export interface Hoja {
  x: number; y: number;                        // centro en el lienzo (px)
  w: number; h: number;                        // tamaño de la hoja abierta (px)
  rx: number; ry: number; rz: number;          // giros en radianes, en el mismo orden que el CSS de las tarjetas
  arco: number; dir: number;                   // cuánto se curva de punta a punta y hacia qué lado (radianes)
  onda: number; fase: number;                  // ondulación, en partes del largo
  velo: number;                                // 0 = pleno, 1 = del color del papel (las que están lejos)
  alfa: number; sombra: number; suave: number; // opacidad, fuerza de la sombra, desenfoque
  z: number;                                   // orden: las de más z se dibujan arriba
  zoom?: number; fx?: number; fy?: number;     // encuadre de la imagen: aumento y punto que queda en el centro (0..1)
  video?: number;                              // cuánto se ve el video en lugar de la imagen
  mx?: number; my?: number;                    // cuánto se corre la imagen adentro de la hoja (px)
  pie?: number; altoPie?: number;              // sombra de abajo para que se lea el título: fuerza (0..1) y alto (en partes de la hoja)
  radio?: number;                              // esquinas redondeadas (px); si no se dice, apenas, según el tamaño
}

const FORMA = `#version 300 es
in vec2 a; uniform vec2 uRes, uCorre; uniform vec4 uCaja, uCurva; uniform vec3 uGiro; uniform float uFuga, uAire; out vec2 vP; out vec3 vN;
void main() {
  vP = a * (uCaja.zw + 2. * uAire);
  vec2 d = vec2(cos(uCurva.y), sin(uCurva.y)); float L = dot(abs(d), uCaja.zw), s = dot(vP, d), k = uCurva.x / L, q = k * s, X = s, Z = 0.;
  if (abs(uCurva.x) > .6) { float m = uCurva.x * .5; X = sin(q) / k; Z = (sin(m) / m - cos(q)) / k; }
  else {   // casi plana: la misma curva escrita de otra forma, porque con números tan chicos la de arriba pierde precisión y la hoja se encoge
    float S = s * s, M = L * L * .25, K = k * k, Q = q * q; X = s * (1. - Q / 6. * (1. - Q / 20. * (1. - Q / 42.)));
    Z = k * (S * .5 - M / 6. - K * (S * S / 24. - M * M / 120. - K * (S * S * S / 720. - M * M * M / 5040.)));
  }
  float f = 6.9115 / L, o = f * s + uCurva.w; Z += uCurva.z * L * sin(o); float dz = sin(q) + uCurva.z * L * f * cos(o);
  vec3 c = cos(uGiro), n = sin(uGiro);
  mat3 g = mat3(1., 0., 0., 0., c.x, n.x, 0., -n.x, c.x) * mat3(c.y, 0., -n.y, 0., 1., 0., n.y, 0., c.y) * mat3(c.z, n.z, 0., -n.z, c.z, 0., 0., 0., 1.);
  vec3 p = g * vec3(vP + (X - s) * d, Z); vN = g * vec3(-dz * d, cos(q));
  float w = max(.05, 1. - p.z / uFuga); vec2 e = ((uCaja.xy + uCorre) / uRes * 2. - 1.) * w + p.xy * 2. / uRes; gl_Position = vec4(e.x, -e.y, 0., w);
}`;
const COLOR = `#version 300 es
precision highp float;
in vec2 vP; in vec3 vN; uniform sampler2D uFoto, uVideo; uniform vec4 uCaja, uRecF, uRecV; uniform float uMez, uAlfa, uVelo, uSuave, uRadio, uAire, uSombra; uniform vec3 uLuz, uPapel; uniform vec2 uPie; out vec4 o;
float borde(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  float d = borde(vP, uCaja.zw * .5, uRadio);
  if (uSombra > .5) { float s = smoothstep(uAire, -uAire * 1.3, d); o = vec4(.086, .082, .059, 1.) * s * s * uAlfa; return; }
  float a = clamp(.5 - d / max(fwidth(d), 1e-4), 0., 1.) * uAlfa; if (a <= .002) discard;
  vec2 uv = vP / uCaja.zw; vec3 c = texture(uFoto, uv * uRecF.xy + uRecF.zw, uSuave).rgb; if (uMez > .002) c = mix(c, texture(uVideo, uv * uRecV.xy + uRecV.zw).rgb, uMez);
  if (uPie.x > 0.) c = mix(c, vec3(.055, .051, .039), .74 * uPie.x * clamp((uv.y - .5) / uPie.y + 1., 0., 1.));
  vec3 n = normalize(vN); if (n.z < 0.) { n = -n; c = uPapel * .95; }
  float l = dot(n, uLuz) / uLuz.z, s = clamp(1. - l, 0., 1.), b = clamp(l - 1., 0., .5);
  c *= 1. - vec3(.50, .515, .54) * s; c += (1. - c) * b * .75;
  o = vec4(mix(c, uPapel, uVelo) * a, a);
}`;

type Foto = { t: WebGLTexture; w: number; h: number; lista: boolean };
const LUZ = [-0.42, -0.5, 0.86].map((v, _, a) => v / Math.hypot(a[0], a[1], a[2]));
const FUGA = 3.4;                                                         // desde qué tan cerca se mira cada hoja (en anchos): más chico = más 3D

/* dónde cae en la pantalla un punto de la hoja (en px desde su centro, con la hoja abierta): la misma cuenta que FORMA.
   Sirve para que el título, que es texto de verdad, vaya pegado al papel. */
export function punto(h: Hoja, a: number, b: number): [number, number] {
  const dx = Math.cos(h.dir), dy = Math.sin(h.dir), L = Math.abs(dx) * h.w + Math.abs(dy) * h.h, arco = Math.abs(h.arco) < 1e-3 ? 1e-3 : h.arco, k = arco / L, s = a * dx + b * dy, m = arco / 2;
  const X = Math.sin(k * s) / k, Z = (Math.sin(m) / m - Math.cos(k * s)) / k + h.onda * L * Math.sin(6.9115 / L * s + h.fase);
  let x = a + (X - s) * dx, y = b + (X - s) * dy, z = Z, t: number;
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(h.rx), Math.sin(h.rx), Math.cos(h.ry), Math.sin(h.ry), Math.cos(h.rz), Math.sin(h.rz)];
  t = x * cz - y * sz; y = x * sz + y * cz; x = t; t = x * cy + z * sy; z = z * cy - x * sy; x = t; t = y * cx - z * sx; z = y * sx + z * cx; y = t;
  const f = Math.max(0.05, 1 - z / (FUGA * Math.sqrt(h.w * h.h))); return [h.x + x / f, h.y + y / f];
}

export function hojas(lienzo: HTMLCanvasElement, papel: [number, number, number]) {
  const g = lienzo.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });   // si la placa no ayuda, mejor las tarjetas planas
  if (!g) return null;
  let W = 1, H = 1, dpr = 1, tapa = 3, perdido = false;
  const nitido = g.getExtension('EXT_texture_filter_anisotropic');         // las que se ven de costado, sin lavarse
  const fotos: Foto[] = [], videos = new Map<number, Foto>(); let u: Record<string, WebGLUniformLocation | null> = {}, vueltas = 0;
  const N = 26, M = 20;

  const prepara = () => {
    const p = g.createProgram()!;
    for (const [tipo, texto] of [[g.VERTEX_SHADER, FORMA], [g.FRAGMENT_SHADER, COLOR]] as const) { const s = g.createShader(tipo)!; g.shaderSource(s, texto); g.compileShader(s); g.attachShader(p, s); }
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false;
    g.useProgram(p); u = {};
    for (const n of ['uRes', 'uCorre', 'uCaja', 'uCurva', 'uGiro', 'uFuga', 'uAire', 'uFoto', 'uVideo', 'uRecF', 'uRecV', 'uMez', 'uAlfa', 'uVelo', 'uSuave', 'uRadio', 'uSombra', 'uLuz', 'uPapel', 'uPie']) u[n] = g.getUniformLocation(p, n);
    const v: number[] = [], k: number[] = [];
    for (let y = 0; y <= M; y++) for (let x = 0; x <= N; x++) v.push(x / N - 0.5, y / M - 0.5);
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x, b = a + N + 1; k.push(a, b, a + 1, a + 1, b, b + 1); }
    vueltas = k.length;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(k), g.STATIC_DRAW);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniform1i(u.uFoto, 0); g.uniform1i(u.uVideo, 1); g.uniform3f(u.uPapel, papel[0] / 255, papel[1] / 255, papel[2] / 255); g.uniform3f(u.uLuz, LUZ[0], LUZ[1], LUZ[2]);
    return true;
  };
  if (!prepara()) return null;

  /* con versiones cada vez más chicas de la misma imagen (mipmaps): achicada se ve lisa, sin líneas cortadas */
  const sube = (f: Foto, que: TexImageSource, w: number, h: number) => {
    f.w = w; f.h = h; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, f.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, que);
    for (const e of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, e, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.generateMipmap(g.TEXTURE_2D); if (nitido) g.texParameterf(g.TEXTURE_2D, nitido.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    f.lista = true;
  };
  const nueva = (): Foto => ({ t: g.createTexture()!, w: 1, h: 1, lista: false });

  /* cómo se recorta la imagen para llenar la hoja sin deformarse (igual que object-fit: cover) */
  const recorte = (f: Foto, h: Hoja): [number, number, number, number] => {
    const r = (h.w / h.h) / (f.w / f.h), z = h.zoom ?? 1, sx = Math.min(1, r) / z, sy = Math.min(1, 1 / r) / z, m = (c: number, s: number) => Math.min(1 - s / 2, Math.max(s / 2, c));
    return [sx, sy, m((h.fx ?? 0.5) - (h.mx ?? 0) / h.w * sx, sx), m((h.fy ?? 0.5) - (h.my ?? 0) / h.h * sy, sy)];
  };

  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); perdido = true; });

  return {
    get perdido() { return perdido; },
    mide(w: number, h: number) {
      W = w; H = h; dpr = Math.min(w < 640 ? 3 : 2, tapa, devicePixelRatio || 1); const a = Math.round(W * dpr), b = Math.round(H * dpr);
      if (lienzo.width !== a || lienzo.height !== b) { lienzo.width = a; lienzo.height = b; } g.viewport(0, 0, a, b);
    },
    /* equipo lento: dibuja con menos definición */
    alivia() { if (dpr > 1) { tapa = Math.max(1, dpr * 0.7); this.mide(W, H); } },
    carga(i: number, im: HTMLImageElement | HTMLCanvasElement | ImageBitmap) { fotos[i] ??= nueva(); const foto = im instanceof HTMLImageElement; if (!perdido) sube(fotos[i], im, foto ? im.naturalWidth : im.width, foto ? im.naturalHeight : im.height); },
    lista: (i: number) => !!fotos[i]?.lista,
    /* el cuadro actual del video de una hoja */
    cuadro(i: number, v: HTMLVideoElement) { if (perdido || v.readyState < 2 || !v.videoWidth) return false; let f = videos.get(i); if (!f) videos.set(i, (f = nueva())); sube(f, v, v.videoWidth, v.videoHeight); return true; },
    pinta(L: (Hoja | null)[]) {
      if (perdido) return; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(u.uRes, W, H);
      const orden = L.map((h, i) => ({ h, i })).filter((e): e is { h: Hoja; i: number } => !!e.h && e.h.alfa > 0.004 && !!fotos[e.i]?.lista).sort((a, b) => a.h.z - b.h.z);
      for (const { h, i } of orden) {
        const f = fotos[i], v = h.video ? videos.get(i) : undefined, lado = Math.sqrt(h.w * h.h), aire = lado * 0.13;
        g.uniform4f(u.uCaja, h.x, h.y, h.w, h.h); g.uniform4f(u.uCurva, h.arco, h.dir, h.onda, h.fase); g.uniform3f(u.uGiro, h.rx, h.ry, h.rz); g.uniform1f(u.uFuga, FUGA * lado); g.uniform1f(u.uRadio, h.radio ?? lado * 0.02);
        if (h.sombra > 0.01) { g.uniform1f(u.uSombra, 1); g.uniform1f(u.uAire, aire); g.uniform2f(u.uCorre, lado * 0.035, lado * 0.1); g.uniform1f(u.uAlfa, h.sombra * h.alfa); g.drawElements(g.TRIANGLES, vueltas, g.UNSIGNED_SHORT, 0); }
        g.uniform1f(u.uSombra, 0); g.uniform1f(u.uAire, 1.5); g.uniform2f(u.uCorre, 0, 0); g.uniform1f(u.uAlfa, h.alfa); g.uniform1f(u.uVelo, h.velo); g.uniform1f(u.uSuave, h.suave); g.uniform2f(u.uPie, h.pie ?? 0, h.altoPie ?? 0.3); g.uniform4f(u.uRecF, ...recorte(f, h));
        g.uniform1f(u.uMez, v?.lista ? h.video! : 0); if (v?.lista) { g.uniform4f(u.uRecV, ...recorte(v, h)); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, v.t); }
        g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, f.t); g.drawElements(g.TRIANGLES, vueltas, g.UNSIGNED_SHORT, 0);
      }
    },
  };
}
export type Hojas = NonNullable<ReturnType<typeof hojas>>;
