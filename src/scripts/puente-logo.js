/* El símbolo de Puente cobra vida. El personaje es el propio logo desenrollado: las dos líneas del cuerpo,
   el espacio del medio y las patitas. Crece desde el piso con los brazos al costado, los lleva hacia arriba,
   se estira hacia atrás hasta hacer el puente y la línea de arriba entra de derecha a izquierda.
   Un filtro funde la cabeza y redondea los bordes como en el logo. Tiempos en segundos. */
window.puenteLogo = function (svg) {
  var G = Math.PI / 180, q = function (s) { return svg.querySelector(s); }, P = {}, real = svg.querySelectorAll('.pte-real');
  var fig = q('.pte-fig'), nombre = q('.pte-n');
  ['fuera', 'dentro', 'brazo', 'pierna', 'cabeza', 'arco'].forEach(function (n) { P[n] = q('.pf-' + n); });
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tr(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mez(a, b, w) { return a + (b - a) * w; }
  /* medidas del logo: el eje del cuerpo pasa entre la línea de afuera (98) y la de adentro (33) */
  var PISO = 190.5, CX = 138.2, CY = 139, EJE = 66, RECTO = PISO - CY, S = RECTO * 2 + Math.PI * EJE + 1.5, HOMBRO = 182, CAB = 232;
  function giro(s) { return 180 * lim((s - RECTO) / (Math.PI * EJE)); }
  /* de HOMBRO en adelante cada línea es un brazo: cuelga al costado del cuerpo y se abre hasta quedar arriba */
  function pose(t) {
    var nace = suave(tr(t, -0.25, 1.05)), sube = suave(tr(t, 1.2, 2.1)), w = suave(tr(t, 2, 3.45)), mano = suave(tr(t, 1.85, 2.4));
    var agacha = Math.sin(Math.PI * tr(t, 1.02, 1.5)) * 0.06, atras = -6 * Math.sin(Math.PI * tr(t, 1.6, 2.35)) * (1 - w);
    var esc = mez(0.78, 1, w) * (1 - agacha), N = 160, ds = S / N, eje = [], x = CX + EJE, y = PISO;
    for (var i = 0; i <= N; i++) {
      var s = i * ds, h = (90 + giro(s) * w + atras * lim(s / 120)) * G; eje.push([x, y, h]);
      x += Math.cos(h) * ds * esc; y -= Math.sin(h) * ds * esc;
    }
    function en(s, d) { /* s: a lo largo del cuerpo, d: hacia afuera del eje */
      var f = lim(s / S) * N, a = Math.min(N - 1, Math.floor(f)), r = f - a, A = eje[a], B = eje[a + 1], h = mez(A[2], B[2], r), m = Math.max(0, s - S) * esc;
      return [mez(A[0], B[0], r) + Math.sin(h) * d + Math.cos(h) * m, mez(A[1], B[1], r) + Math.cos(h) * d - Math.sin(h) * m, h];
    }
    var tam = Math.max(0, nace);
    function nacer(p) { return [mez(CX + EJE, p[0], tam), mez(PISO, p[1], tam)]; }
    function linea(s0, s1, d, lado) {
      var o = [], n = 110, p, ant, cur, caida = 180 * G * (1 - sube) * lado;
      for (var i = 0; i <= n; i++) {
        var s = mez(s0, s1, i / n), k = 1 - (1 - sube) * 0.32 * suave(tr(s, HOMBRO - 105, HOMBRO));
        cur = en(s, d * k);
        if (i && lado && s > HOMBRO) {
          var g = caida * tr(s, HOMBRO, HOMBRO + 72), vx = cur[0] - ant[0], vy = cur[1] - ant[1];
          p = [p[0] + vx * Math.cos(g) - vy * Math.sin(g), p[1] + vx * Math.sin(g) + vy * Math.cos(g)];
        } else p = [cur[0], cur[1]];
        ant = cur; var f = nacer(p); o.push(f[0].toFixed(2) + ' ' + f[1].toFixed(2));
      }
      return 'M' + o.join('L');
    }
    var largo = S + 38 * (1 - sube); /* los brazos bajan hasta la cadera */
    P.fuera.setAttribute('d', linea(0, largo, 32.1, 1)); P.dentro.setAttribute('d', linea(0, largo, -33, -1));
    P.pierna.setAttribute('d', linea(0, 113, 0, 0));
    var b0 = mez(272, 261.5, w); P.brazo.setAttribute('d', linea(mez(S - 4, b0, mano), S, 0, 0));
    P.brazo.setAttribute('stroke-width', 15.9 * Math.min(1, mano * 2.5)); P.brazo.style.visibility = mano > 0.02 ? 'visible' : 'hidden';
    var c = nacer(en(mez(HOMBRO + 37, CAB, sube), 14.1 * w * w)), g = mez(0.94, 1, w);
    P.cabeza.setAttribute('cx', c[0]); P.cabeza.setAttribute('cy', c[1]); P.cabeza.setAttribute('r', 14.9 * tam * g);
    fig.setAttribute('stroke-width', Math.max(0.01, 15.9 * Math.min(1, tam)));
    P.cabeza.setAttribute('stroke-width', Math.max(0.01, 13.8 * Math.min(1, tam) * g));
  }
  var FIN = 5;
  function cuadro(t) {
    if (t < FIN) pose(Math.min(t, 3.45));
    var a = suave(tr(t, 3.5, 4.75)), listo = tr(t, 4.8, FIN);
    if (P.arco) { P.arco.style.visibility = a > 0 ? 'visible' : 'hidden'; P.arco.style.strokeDashoffset = 1.01 * (1 - a); }
    if (nombre) nombre.style.opacity = suave(tr(t, 3.5, 4.4));
    fig.style.opacity = t <= 0 ? 0 : 1 - listo;
    real.forEach(function (r) { r.style.visibility = t >= 4.8 ? 'visible' : 'hidden'; });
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
