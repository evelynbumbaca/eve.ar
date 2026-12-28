/* ============================================================
   La cinta con ondas de la portada: lo que hace Eve, con un punto de luz entre palabra y palabra.
   Las letras no van pegadas encima: cada una se dobla con la onda (se dibuja con su contorno).
   La cinta está viva: el mouse la mueve como a una soga, y el scroll la apura.
   ============================================================ */
import letras from '../data/letras-cinta.json';

const TAU = Math.PI * 2, M = 240;                            // tramos en que se parte la cinta
const tope = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rebota = (x: number, s = 1.6) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
const PAPEL = [250, 249, 245], SOMBRA = [184, 180, 168], TINTA = [22, 21, 15], CLARO = [56, 53, 44], NEGRO = [5, 5, 3];
const mezcla = (a: number[], b: number[], u: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * u)).join()})`;
const naranja = (a: number) => `rgba(226,85,45,${a.toFixed(3)})`;

/* los contornos, en unidades de la letra. 0 = mover · 1 = recta · 2 = curva · 4 = cerrar.
   Las rectas largas se cortan en tramos cortos: así también se doblan */
const contorno = (d: string) => {
  const o: number[] = [], P = d.match(/[MLQZ]|-?\d+/g)!; let i = 0, x = 0, y = 0, mx = 0, my = 0;
  const n = () => +P[i++] / 1000;
  const recta = (X: number, Y: number) => { const k = Math.max(1, Math.ceil(Math.abs(X - x) / 0.09)); for (let j = 1; j <= k; j++) o.push(1, x + (X - x) * j / k, y + (Y - y) * j / k); x = X; y = Y; };
  while (i < P.length) {
    const q = P[i++];
    if (q === 'M') { x = mx = n(); y = my = n(); o.push(0, x, y); } else if (q === 'L') recta(n(), n()); else if (q === 'Q') { const a = n(), b = n(); x = n(); y = n(); o.push(2, a, b, x, y); } else { recta(mx, my); o.push(4); }
  }
  return new Float32Array(o);
};
const PAL = (letras as { t: string; w: number; d: string[] }[]).map((p) => ({ w: p.w / 1000, c: p.d.map(contorno) }));
const AIRE = 1.15, MEDIA = 0.3637;                           // separación donde va la luz, y mitad de la altura de las mayúsculas (en em)

export function cinta(lienzo: HTMLCanvasElement) {
  const g = lienzo.getContext('2d')!;
  let W = 0, dpr = 1, h = 120, em = 90, th = 0.62, la = 800, y0 = 0, S = 900, ds = 1, alto = 0, ciclo = 1, marcha = 100;
  let t = 0, corre = NaN, prisa = 0, foco = -1;
  const X = new Float32Array(M + 1), Y = new Float32Array(M + 1), TX = new Float32Array(M + 1), TY = new Float32Array(M + 1), F = new Float32Array(M + 1);
  const brillo = PAL.map(() => 1), prende = PAL.map(() => 1);
  /* la soga: cuánto se corre cada punto de su onda, con rebote */
  const N = 90, f = new Float32Array(N), v = new Float32Array(N);
  let px = -1, py = -1, tira = 0, resto = 0;

  const angulo = (s: number) => th * Math.cos(TAU / la * s - 0.36 * t + 1.2) + 0.1 * Math.cos(2.7 / la * s + 0.23 * t + 1.3);
  const fuera = (x: number) => { const u = tope(x / W, 0, 0.9999) * (N - 1), i = u | 0; return f[i] + (f[i + 1] - f[i]) * (u - i); };
  const geometria = () => {
    const m = M / 2; let x = 0, y = 0; X[m] = Y[m] = 0;
    for (let i = m; i < M; i++) { const a = angulo((i + 0.5 - m) * ds); X[i + 1] = x += Math.cos(a) * ds; Y[i + 1] = y += Math.sin(a) * ds; }
    x = y = 0; for (let i = m; i > 0; i--) { const a = angulo((i - 0.5 - m) * ds); X[i - 1] = x -= Math.cos(a) * ds; Y[i - 1] = y -= Math.sin(a) * ds; }
    let suma = 0, peso = 0; for (let i = 0; i <= M; i++) { const w = 0.5 - 0.5 * Math.cos(TAU * i / M); suma += Y[i] * w; peso += w; }
    for (let i = 0; i <= M; i++) { X[i] += W / 2; Y[i] += y0 - suma / peso + fuera(X[i]); F[i] = 0.74 * Math.cos(TAU / la * (i - m) * ds - 0.36 * t + 1.2); }
    for (let i = 0; i <= M; i++) { const a = Math.max(0, i - 1), b = Math.min(M, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; TX[i] = dx / l; TY[i] = dy / l; }
  };
  /* en qué parte de la cinta (-1 a 1) se cruza una x de la pantalla */
  const cruce = (x: number) => { let i = 1; while (i < M && X[i] < x) i++; return (i - 1 + tope((x - X[i - 1]) / (X[i] - X[i - 1] || 1)) - M / 2) * ds / S; };
  /* un punto de la cinta: s a lo largo, b a lo ancho (se inclina y da un poco de perspectiva) */
  let rx = 0, ry = 0;
  const en = (s: number, b: number) => {
    const u = tope(s / ds + M / 2, 0, M - 0.001), i = u | 0, q = u - i, p = 1 - q, a = F[i] * p + F[i + 1] * q, k = b * Math.cos(a) * 900 / (900 - b * Math.sin(a));
    rx = X[i] * p + X[i + 1] * q + (TY[i] * p + TY[i + 1] * q) * k; ry = Y[i] * p + Y[i + 1] * q - (TX[i] * p + TX[i + 1] * q) * k;
  };
  const soga = (dt: number) => {
    resto = Math.min(0.06, resto + dt); const paso = 1 / 240, dx = W / (N - 1), c2 = (W < 700 ? 620 : 980) ** 2 / dx ** 2, sg = h * 1.25; if (!W) return;
    const quiere = px < 0 ? 0 : tope(1 - Math.max(0, Math.abs(py - centro(px)) - h * 0.5) / (h * 0.7)); tira += (quiere - tira) * (1 - Math.exp(-10 * dt));
    const meta = px < 0 ? 0 : tope((py - centro(px)) * 0.8, -h * 0.34, h * 0.34) * tira;
    while (resto >= paso) {
      resto -= paso;
      for (let i = 1; i < N - 1; i++) { const z = Math.exp(-(((i * dx - px) / sg) ** 2) / 2) * (px < 0 ? 0 : tira); v[i] += (c2 * (f[i - 1] - 2 * f[i] + f[i + 1]) - 150 * f[i] - 5.2 * v[i] + 420 * z * (meta - f[i])) * paso; }
      for (let i = 1; i < N - 1; i++) f[i] += v[i] * paso; f[0] = f[1]; f[N - 1] = f[N - 2];
    }
  };
  /* altura del centro de la cinta en una x de la pantalla, sin contar lo que la mueve el mouse */
  const centro = (x: number) => { let i = 1; while (i < M && X[i] < x) i++; const q = tope((x - X[i - 1]) / (X[i] - X[i - 1] || 1)); return Y[i - 1] + (Y[i] - Y[i - 1]) * q - fuera(x); };
  const cadaPalabra = (ver: (j: number, a: number, b: number) => void) => { let a = -S - (((corre - S) % ciclo) + ciclo) % ciclo; for (let k = 0; a < S && k < 60; k++) { const j = k % PAL.length, w = PAL[j].w * em; ver(j, a, a + w); a += w + AIRE * em; } };

  /* desde y hasta: qué parte de la cinta existe (en la entrada la va pintando la luz; al bajar se la lleva) */
  const pinta = (desde = -1, hasta = 1) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height); if (hasta <= desde) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); geometria();
    const a = Math.max(-S, desde * S), b = Math.min(S, hasta * S), n = Math.max(2, Math.ceil((b - a) / ds)), r = h / 2;
    /* las puntas son redondas */
    const punta = (s: number, sentido: number) => { for (let i = 0; i <= 14; i++) { const q = -Math.PI / 2 + Math.PI * i / 14; en(s + sentido * r * Math.cos(q), sentido * -r * Math.sin(q)); g.lineTo(rx, ry); } };
    g.beginPath(); for (let i = 0; i <= n; i++) { en(a + (b - a) * i / n, r); i ? g.lineTo(rx, ry) : g.moveTo(rx, ry); }
    if (hasta < 1) punta(b, 1); for (let i = n; i >= 0; i--) { en(a + (b - a) * i / n, -r); g.lineTo(rx, ry); } if (desde > -1) punta(a, -1); g.closePath();
    const negro = g.createLinearGradient(0, 0, W, 0), blanco = g.createLinearGradient(0, 0, W, 0);
    for (let i = 0, x0 = -1; i <= M; i += 3) { const x = X[i] / W; if (x < 0 || x > 1 || x <= x0) continue; x0 = x; const l = Math.sin(F[i]); negro.addColorStop(x, l > 0 ? mezcla(TINTA, CLARO, l) : mezcla(TINTA, NEGRO, -l)); blanco.addColorStop(x, l > 0 ? mezcla(PAPEL, PAPEL, 0) : mezcla(PAPEL, SOMBRA, -l)); }
    g.fillStyle = negro; g.fill(); g.save(); g.clip();
    const luces: [number, number, number][] = [];
    cadaPalabra((j, x0, x1) => {
      luces.push([x1 + AIRE * em / 2, prende[j], hasta >= 1 ? 9 : (b - x1 - AIRE * em / 2) / h]);
      if (x1 < a || x0 > b) return;
      const nace = (s: number) => (hasta >= 1 ? 1 : rebota(tope((b - s) / (h * 1.9)), 1.2));   // al paso de la luz las letras se abren
      g.beginPath();
      for (const c of PAL[j].c) { const z = nace(x0 + c[1] * em); if (z <= 0) continue; let i = 0; const o = (k: number) => en(x0 + c[i + k] * em, (c[i + k + 1] - MEDIA) * em * z);
        while (i < c.length) { const q = c[i++]; if (q === 0) { o(0); g.moveTo(rx, ry); i += 2; } else if (q === 1) { o(0); g.lineTo(rx, ry); i += 2; } else if (q === 2) { o(0); const cx = rx, cy = ry; o(2); g.quadraticCurveTo(cx, cy, rx, ry); i += 4; } else g.closePath(); } }
      g.globalAlpha = brillo[j]; g.fillStyle = blanco; g.fill(); g.globalAlpha = 1;
    });
    const bola = (l: [number, number, number], ver: (x: number, y: number, k: number, fogonazo: number) => void) => { if (l[0] < a - h || l[0] > b + h || l[2] < 0) return; en(l[0], 0); ver(rx, ry, rebota(tope(l[2] / 1.4), 2.4) * l[1], Math.exp(-l[2] * 0.7)); };
    const foco1 = (x: number, y: number, R: number, A: [number, number][]) => { const z = g.createRadialGradient(x, y, 0, x, y, R); A.forEach(([p, o]) => z.addColorStop(p, naranja(o))); g.fillStyle = z; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
    luces.forEach((l) => bola(l, (x, y, k, q) => foco1(x, y, h * (1.08 + 0.5 * q) * k, [[0, 0.95], [0.16, 0.62], [0.42, 0.2], [1, 0]])));
    g.restore();
    luces.forEach((l) => bola(l, (x, y, k, q) => {
      const R = h * 0.104 * (0.4 + 0.6 * k); const z = g.createRadialGradient(x, y, 0, x, y, R); z.addColorStop(0, '#ffa27a'); z.addColorStop(0.5, '#f06a3f'); z.addColorStop(1, '#e2552d'); g.fillStyle = z; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      g.globalCompositeOperation = 'destination-over'; foco1(x, y, h * (0.95 + 0.4 * q) * k, [[0, 0.3], [0.4, 0.09], [1, 0]]); g.globalCompositeOperation = 'source-over';
    }));
  };

  return {
    get radio() { return h * 0.104; },                         // el de sus luces
    /* mide todo según la pantalla y dice cuánto lugar ocupa. `piso`: hasta dónde baja, medido desde abajo.
       `techo`: el alto que le dejan los proyectos; si no alcanza, las ondas son más bajas */
    mide(ancho: number, altura: number, piso: number, falta = 0, techo = 1e4) {
      W = ancho; const pie = ancho < altura; dpr = Math.min(pie ? 3 : 2, devicePixelRatio || 1);
      h = Math.min(pie ? Math.min(ancho * 0.2, altura * 0.098, 128) : Math.min(ancho * 0.092, altura * 0.145, 172), Math.max(44, techo * 0.56)); em = h * 0.745;
      th = pie ? 1.02 : 0.62; la = pie ? Math.max(h * 7, Math.min(ancho * 1.5, h * 9)) : h * 6.3;
      const sube = () => (th - th ** 3 / 9 + th ** 5 / 225) * la / TAU + (0.1 * la) / 2.7 * 0.85;
      while (th > 0.2 && 2 * sube() + h > techo) th -= 0.01; alto = 2 * sube() + h;
      S = ancho * (pie ? 0.86 : 0.62) + h * 1.5; ds = 2 * S / M; marcha = Math.max(46, Math.min(150, ancho * 0.072)); ciclo = PAL.reduce((a, p) => a + p.w * em + AIRE * em, 0);
      const aire = h * 0.95, arriba = altura - piso - alto - aire, caja = altura - arriba; y0 = aire + alto / 2;
      lienzo.style.top = arriba + 'px'; lienzo.style.height = caja + 'px'; lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(caja * dpr);
      /* la primera vez, "Branding" arranca a la izquierda. `falta`: los segundos de intro que se van a mover antes de verse entera */
      geometria(); if (Number.isNaN(corre)) corre = -cruce(ancho * 0.045) * S - marcha * falta;
      return { arriba, alto, piso };
    },
    /* avanza el tiempo. dentro: el mouse, en las medidas del lienzo (o -1) */
    paso(dt: number, dentro: [number, number] | null, vel: number, parada: boolean) {
      t += dt; [px, py] = dentro ?? [-1, -1]; prisa += (vel - prisa) * (1 - Math.exp(-5 * dt)); corre += dt * marcha * (parada ? 0.12 : 1) * (1 + Math.abs(prisa) * 5); soga(dt);
      const u = 1 - Math.exp(-9 * dt); brillo.forEach((b, j) => { brillo[j] = b + ((foco < 0 || foco === j ? 1 : 0.34) - b) * u; prende[j] += ((foco < 0 ? 1 : j === foco || (j + 1) % PAL.length === foco ? 1.3 : 0.7) - prende[j]) * u; });
    },
    pinta,
    mira(j: number) { foco = j; },
    /* golpe en la soga, donde cae la luz */
    golpea(x: number, fuerza: number) { const c = x / W * (N - 1); for (let i = 1; i < N - 1; i++) v[i] += fuerza * Math.exp(-(((i - c) * W / N / h) ** 2)); },
    cruce,
    /* dónde está la punta cuando existe hasta u (de -1 a 1); lado -1: la punta de atrás */
    punta(u: number, lado = 1): [number, number] { geometria(); en(tope(u, -1, 1) * S + lado * h * 0.18, 0); return [rx, ry]; },
    /* qué palabra hay en ese lugar del lienzo (-1: ninguna) */
    en(x: number, y: number) {
      let mejor = 1e9, s = 0; for (let i = 0; i <= M; i++) { const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < mejor) { mejor = d; s = (i - M / 2) * ds; } }
      if (Math.sqrt(mejor) > h * 0.62) return -1; let r = -1; cadaPalabra((j, a, b) => { if (s > a - AIRE * em / 2 && s < b + AIRE * em / 2) r = j; }); return r;
    },
    /* lleva una palabra al medio (para quien navega con teclado) */
    centra(j: number) { let mejor = 1e9; cadaPalabra((k, a, b) => { if (k === j && Math.abs((a + b) / 2) < Math.abs(mejor)) mejor = (a + b) / 2; }); if (mejor < 1e8) corre += mejor; },
  };
}
