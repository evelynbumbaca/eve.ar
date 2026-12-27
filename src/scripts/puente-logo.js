/* El símbolo de Puente cobra vida. Arranca como un dibujo de línea fina: una persona de pie, con los brazos al costado
   (dos líneas cada uno). Crece, sube los brazos, se arquea hacia atrás y, mientras se dobla, el trazo va tomando
   el grosor del logo. La cabeza se funde con el cuerpo y la última línea entra de derecha a izquierda.
   Tiempos en segundos. */
window.puenteLogo = function (svg) {
  var G = Math.PI / 180, q = function (s) { return svg.querySelector(s); }, real = svg.querySelectorAll('.pte-real');
  var fig = q('.pte-fig'), mueve = q('.pf-mueve'), nombre = q('.pte-n'), fina = q('.pf-fina'), cuerpo = q('.pf-cuerpo'), union = q('.pf-union'), arco = q('.pf-arco'), cabeza = q('.pf-cabeza');
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tr(t, a, b) { return lim((t - a) / (b - a)); }
  function mez(a, b, w) { return a + (b - a) * w; }
  function suave(x) { return x * x * x * (x * (6 * x - 15) + 10); }
  function pasa(x) { return x * x * (3 - 2 * x); }
  function onda(t, a, b) { var x = Math.sin(Math.PI * tr(t, a, b)); return x * x; }

  /* medidas del logo: el eje del cuerpo pasa entre la línea de afuera (radio 98) y la de adentro (33) */
  var PISO = 190.5, CX = 138.2, EJE = 66, X0 = CX + EJE, RECTO = PISO - 139, S = RECTO * 2 + Math.PI * EJE + 1.5;
  var FUERA = 32.1, DENTRO = -33, GR = 7.95, N = 170;
  /* medidas de la persona, tomadas del boceto */
  var AXILA = 138, ESC = 0.8, CORTO = 0.42, FINO = 2.8, CAB = 219, RCAB = 20.5, MANO = 266;
  var T = { crece: [0, 1], sube: [1.4, 2.25], dobla: [2.45, 3.65], empuje: [3.72, 4.35], arco: [4.05, 5.15] }, FIN = 5.45;
  function giro(s) { return 180 * lim((s - RECTO) / (Math.PI * EJE)); }

  var ex = [], ey = [], eh = [];
  function en(s, d) { /* s: a lo largo del cuerpo, d: hacia afuera del eje */
    var f = lim(s / S) * N, a = Math.min(N - 1, Math.floor(f)), r = f - a, h = mez(eh[a], eh[a + 1], r);
    return [mez(ex[a], ex[a + 1], r) + Math.sin(h) * d, mez(ey[a], ey[a + 1], r) + Math.cos(h) * d];
  }
  function gira(x, y, a) { var c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  function pt(p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }

  /* cinta: una línea con ancho propio en cada punto (g) y puntas redondeadas (ka al inicio, kb al final; 1 = punta redonda) */
  function cinta(p, g, ka, kb) {
    var n = p.length - 1, ac = [0], i, K = 0.4477, I = [], D = [];
    for (i = 1; i <= n; i++) ac[i] = ac[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    var tot = ac[n]; if (tot < 0.4) return '';
    var ra = Math.min(ka * g[0], tot * 0.48), rb = Math.min(kb * g[n], tot * 0.48);
    function normal(a, b) { var x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }
    function mas(a, m, l) { return [a[0] + m[0] * l, a[1] + m[1] * l]; }
    for (i = 1; i < n; i++) if (ac[i] > ra * 1.02 && ac[i] < tot - rb * 1.02) { var m = normal(p[i - 1], p[i + 1]); I.push(mas(p[i], m, g[i])); D.push(mas(p[i], m, -g[i])); }
    function lejos(desde, paso, r) { var j = desde; while (j + paso >= 0 && j + paso <= n && Math.abs(ac[j] - ac[desde]) < r) j += paso; return p[j]; }
    function punta(E, nn, h, r) {
      var T = [nn[1], -nn[0]], a = mas(mas(E, T, -r), nn, h), c = mas(E, nn, h), b = mas(E, nn, h - r), b2 = mas(E, nn, r - h), c2 = mas(E, nn, -h), a2 = mas(mas(E, T, -r), nn, -h);
      function cur(x, y, z) { return 'C' + pt([mez(y[0], x[0], K), mez(y[1], x[1], K)]) + ' ' + pt([mez(y[0], z[0], K), mez(y[1], z[1], K)]) + ' ' + pt(z); }
      return 'L' + pt(a) + cur(a, c, b) + 'L' + pt(b2) + cur(b2, c2, a2);
    }
    var mb = normal(lejos(n, -1, rb), p[n]), ma = normal(p[0], lejos(0, 1, ra)); ma = [-ma[0], -ma[1]];
    var o = I.map(pt).join('L'); o = (o ? 'M' + o : 'M' + pt(mas(p[0], ma, -g[0]))) + punta(p[n], mb, g[n], rb);
    D.reverse(); if (D.length) o += 'L' + D.map(pt).join('L');
    return o + punta(p[0], ma, g[0], ra) + 'Z';
  }

  function pose(t) {
    var i, s;
    function crece(x) { x = tr(x, T.crece[0], T.crece[1]); var c = 1.1; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
    var ky = crece(t + 0.03), kx = crece(t), kc = crece(t + 0.012), nace = lim(kx);
    var LB = 0.13, LD = 0.32;
    function sube(u) { return suave(tr(t - LB * u, T.sube[0], T.sube[1])); }
    function dobla(s) { return suave(tr(t - LD * (1 - s / S), T.dobla[0], T.dobla[1])); }
    var suelta = onda(t, 0.4, 1.3), sb = sube(0.35), wm = dobla(S * 0.5), respira = onda(t, 0.95, 1.6), estira = onda(t, T.sube[0] + 0.45, T.dobla[0] + 0.6), cadera = onda(t, T.dobla[0] - 0.15, T.dobla[1] + 0.05);
    /* el eje del cuerpo: de pie es una recta y se curva desde las manos hacia los pies */
    var x = X0, y = PISO, ds = S / N;
    for (i = 0; i <= N; i++) {
      s = i * ds; var w = dobla(s), h = (90 + giro(s) * w - 9 * cadera * suave(lim(s / 90))) * G;
      ex[i] = x; ey[i] = y; eh[i] = h;
      var e = mez(ESC, 1, w) * (1 + 0.035 * estira - 0.02 * respira); x += Math.cos(h) * ds * e; y -= Math.sin(h) * ds * e;
    }
    /* el grosor sube por el cuerpo desde los pies, mientras se dobla */
    var f0 = mez(FINO * mez(0.12, 1, nace), 3.3, sb), gm;
    function gros(s) { return mez(f0, GR, suave(tr(t - 0.22 * s / S, T.dobla[0] + 0.05, T.dobla[1] + 0.05))); }
    gm = gros(S * 0.5); var k = mez(1, 0.56, (gm - f0) / (GR - f0)), linea = gros(0) - f0 < 0.02;
    function crecer(p) { return [mez(X0, p[0], kx), mez(PISO, p[1], ky)]; }
    var trazo = '', relleno = '';
    function dibuja(P, g) { P = P.map(crecer); if (linea) trazo += 'M' + P.map(pt).join('L'); else relleno += cinta(P, g, k, k); }

    /* brazos: el ángulo va de "al costado" a "arriba"; las manos llegan un poco después que los hombros */
    function ang(u) { return (180 - mez(24, 18, u) - 6 * suelta) * (1 - sube(u)) * G; }
    function largo(u) { return mez(CORTO, 1, sube(u)); }
    var abre = 5 * G * sb * (1 - suave(tr(t, T.dobla[0], T.dobla[1]))), LARGO = S - AXILA, codo = mez(3, 44, sb), nn = 44;
    /* dónde empieza la línea de arriba del brazo: en el hombro, junto al cuello y, al final, sobre la cabeza */
    var h1 = 0.4, sh = sube(0.1), ini = sh < h1 ? -0.41 * (1 - suave(sh / h1)) : (mez(MANO, 261.5, wm) - AXILA) / LARGO * pasa((sh - h1) / (1 - h1));
    [[FUERA, 1], [DENTRO, -1]].forEach(function (L) {
      var d = L[0], lado = L[1], P = [], g = [], a = en(AXILA, d), c = en(AXILA, 0), b, p, st, u, j;
      for (i = 0; i <= 40; i++) { s = AXILA * i / 40; P.push(en(s, d)); g.push(gros(s)); }
      var v0 = gira(c[0] - a[0], c[1] - a[1], lado * ang(0)), aire = mez(0.64, 1, sb), base = [a[0] + v0[0] * aire, a[1] + v0[1] * aire], F = [base], gf = [gros(AXILA)];
      p = a;
      for (i = 1; i <= nn; i++) {
        u = i / nn; s = AXILA + LARGO * u; b = en(s, d);
        st = gira(b[0] - a[0], b[1] - a[1], lado * (ang(u) * suave(lim(LARGO * u / codo)) + abre * Math.sin(Math.PI * Math.min(1, u * 1.15)))); p = [p[0] + st[0] * largo(u), p[1] + st[1] * largo(u)]; P.push(p); g.push(gros(s)); a = b;
      }
      dibuja(P, g);
      p = base; a = c; var ff = mez(0.86, 1, sb);
      for (i = 1; i <= nn; i++) { u = ff * i / nn; s = AXILA + LARGO * u; b = en(s, 0); st = gira(b[0] - a[0], b[1] - a[1], lado * ang(u)); p = [p[0] + st[0] * largo(u), p[1] + st[1] * largo(u)]; F.push(p); gf.push(gros(s)); a = b; }
      if (ini < 0) { /* el hombro: sigue la dirección del brazo y se curva apenas hacia el cuello */
        var H = [], dir = en(AXILA + 1, 0), un = gira(c[0] - dir[0], c[1] - dir[1], lado * ang(0)), m = Math.hypot(un[0], un[1]), lh = -ini * LARGO * ESC * CORTO, nh = 14; p = base;
        for (i = 1; i <= nh; i++) { var gi = gira(un[0] / m, un[1] / m, -lado * 26 * G * Math.pow(i / nh, 2)); p = [p[0] + gi[0] * lh / nh, p[1] + gi[1] * lh / nh]; H.push(p); }
        F = H.reverse().concat(F); gf = H.map(function () { return gf[0]; }).concat(gf);
      } else { var pos = ini / ff * nn, r; j = Math.min(nn - 1, Math.floor(pos)); r = pos - j; F = [[mez(F[j][0], F[j + 1][0], r), mez(F[j][1], F[j + 1][1], r)]].concat(F.slice(j + 1)); gf = gf.slice(j); }
      dibuja(F, gf);
    });
    /* la línea que separa las piernas */
    var P = [], g = [], fin = mez(mez(52, 90, sb), 113, wm); for (i = 0; i <= 26; i++) { s = fin * i / 26; P.push(en(s, 0)); g.push(gros(s)); } dibuja(P, g);
    fina.setAttribute('d', trazo); fina.setAttribute('stroke-width', (2 * f0).toFixed(2)); cuerpo.setAttribute('d', relleno);

    /* cabeza: un círculo abierto que se va cerrando; acompaña el arco y recién al final se apoya en el cuerpo */
    var wc = suave(tr(t, T.dobla[0] + 0.55, T.dobla[1] + 0.38)), gg = suave(tr(t, T.dobla[0], T.dobla[1] + 0.1));
    var sc = mez(mez(CAB, CAB + 3, sb), 231.3, wm) + 3 * respira, dc = 14.1 * wc, c = en(sc, dc);
    var R = mez(RCAB, 14.9, gg), rg = mez(f0 * 2, 13.8, gg), kr = nace, cc = [mez(X0, c[0], kx), mez(PISO, c[1], kc)];
    cabeza.setAttribute('cx', cc[0].toFixed(2)); cabeza.setAttribute('cy', cc[1].toFixed(2)); cabeza.setAttribute('r', (R * kr).toFixed(2)); cabeza.setAttribute('stroke-width', rg.toFixed(2));
    /* donde la cabeza toca el cuerpo, la unión se redondea como en el logo */
    var re = R + rg / 2, gb = gros(sc), borde = FUERA - gb, ov = dc + re - borde, ro = 4.2 * suave(lim(ov / 9)), un2 = '';
    if (ro > 0.05) [-1, 1].forEach(function (m) {
      function raiz(D, dist) { var a = sc, b = sc + m * 60; for (var z = 0; z < 16; z++) { var x = (a + b) / 2, p = en(x, D); if (Math.hypot(p[0] - c[0], p[1] - c[1]) < dist) a = x; else b = x; } return a; }
      var sj = raiz(borde - ro, re + ro), f = en(sj, borde - ro), E = en(sj, borde), Ei = en(sj, borde + 2), sk = raiz(borde, re), Kp = en(sk, borde + 1.5);
      function hacia(p, l) { var x = p[0] - c[0], y = p[1] - c[1], h = Math.hypot(x, y); return [c[0] + x / h * l, c[1] + y / h * l]; }
      var Tj = hacia(f, re), Ti = hacia(f, re - 2), Kh = hacia(Kp, re - 2), cr = (E[0] - f[0]) * (Tj[1] - f[1]) - (E[1] - f[1]) * (Tj[0] - f[0]);
      un2 += 'M' + pt(E) + 'A' + ro.toFixed(2) + ' ' + ro.toFixed(2) + ' 0 0 ' + (cr > 0 ? 1 : 0) + ' ' + pt(Tj) + 'L' + pt(Ti) + 'L' + pt(Kh) + 'L' + pt(Kp) + 'L' + pt(Ei) + 'Z';
    });
    union.setAttribute('d', un2);
    /* la persona arranca centrada y se acomoda a medida que se arquea; al apoyar las manos, el puente empuja apenas hacia arriba */
    var em = 1 + 0.03 * onda(t, T.empuje[0], T.empuje[1]);
    mueve.setAttribute('transform', 'translate(' + (-EJE * (1 - suave(tr(t, T.dobla[0] + 0.05, T.dobla[1] + 0.15)))).toFixed(2) + ' ' + (PISO * (1 - em)).toFixed(2) + ') scale(1 ' + em.toFixed(4) + ')');
  }

  /* la línea de arriba: entra por la derecha con la punta fina y se completa a la izquierda */
  var RA = 130.1, REC = PISO - 138.2, LA = REC * 2 + Math.PI * RA;
  function enArco(x) { if (x < REC) return [268.2, PISO - x]; if (x > LA - REC) return [8, 138.2 + x - (LA - REC)]; var a = (x - REC) / RA; return [138.1 + RA * Math.cos(a), 138.2 - RA * Math.sin(a)]; }
  function traza(t) {
    var e = suave(tr(t, T.arco[0], T.arco[1])), cola = 260, f = e * (LA + cola), l = Math.min(f, LA), P = [], g = [], n = 90, i;
    if (l < 2) { arco.setAttribute('d', ''); return; }
    for (i = 0; i <= n; i++) { var x = l * i / n; P.push(enArco(x)); g.push(mez(FINO, GR, suave(lim((f - x) / cola)))); }
    arco.setAttribute('d', cinta(P, g, mez(1, 0.56, lim(l / 60)), mez(1, 0.56, suave(tr(f, LA, LA + cola)))));
  }

  function cuadro(t) {
    var listo = tr(t, FIN - 0.2, FIN);
    if (t < FIN) { pose(t); if (arco) traza(t); }
    if (nombre) nombre.style.opacity = suave(tr(t, T.arco[0] + 0.1, T.arco[1]));
    fig.style.opacity = tr(t, 0, 0.12) * (1 - listo); 
    var entra = tr(t, FIN - 0.4, FIN - 0.2); real.forEach(function (r) { r.style.visibility = entra > 0 ? 'visible' : 'hidden'; r.style.opacity = entra; });
  }
  svg.classList.add('pte-viva'); cuadro(0);
  var id = 0;
  return {
    fin: FIN, cuadro: cuadro,
    ver: function (espera) {
      cancelAnimationFrame(id); var t0 = 0;
      id = requestAnimationFrame(function paso(ms) { t0 = t0 || ms; var t = (ms - t0) / 1000 - (espera || 0); cuadro(Math.min(t, FIN)); if (t < FIN) id = requestAnimationFrame(paso); });
    },
    volver: function () { cancelAnimationFrame(id); cuadro(0); }
  };
};
