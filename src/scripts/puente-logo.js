/* El símbolo de Puente cobra vida. El personaje es el propio logo desenrollado: las dos líneas del cuerpo,
   el espacio del medio y las patitas. Crece desde el piso con los brazos al costado (dos líneas cada uno), los lleva hacia arriba,
   se estira hacia atrás hasta hacer el puente y la línea de arriba entra de derecha a izquierda.
   Un filtro funde la cabeza y redondea los bordes como en el logo. Tiempos en segundos. */
window.puenteLogo = function (svg) {
  var G = Math.PI / 180, q = function (s) { return svg.querySelector(s); }, P = {}, real = svg.querySelectorAll('.pte-real');
  var fig = q('.pte-fig'), nombre = q('.pte-n');
  ['fuera', 'dentro', 'brazo', 'brazob', 'pierna', 'cabeza', 'arco'].forEach(function (n) { P[n] = q('.pf-' + n); });
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tr(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mez(a, b, w) { return a + (b - a) * w; }
  /* medidas del logo: el eje del cuerpo pasa entre la línea de afuera (98) y la de adentro (33) */
  var PISO = 190.5, CX = 138.2, CY = 139, EJE = 66, RECTO = PISO - CY, S = RECTO * 2 + Math.PI * EJE + 1.5, AXILA = 157, CAB = 232;
  function giro(s) { return 180 * lim((s - RECTO) / (Math.PI * EJE)); }
  function pose(t) {
    var nace = suave(tr(t, -0.25, 1.05)), sube = suave(tr(t, 1.2, 2.1)), w = suave(tr(t, 2, 3.45));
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
    /* desde la axila, el brazo gira entero: en reposo cuelga abierto y al final continúa la línea del cuerpo */
    var caida = 153 * G * (1 - sube), corto = mez(0.6, 1, sube);
    function brazo(s, d, lado, d2) {
      var H = en(AXILA, d), p = en(s, d), q2 = en(s, d2), g = caida * lado;
      var vx = (p[0] - H[0]) * corto + q2[0] - p[0], vy = (p[1] - H[1]) * corto + q2[1] - p[1];
      return [H[0] + vx * Math.cos(g) - vy * Math.sin(g), H[1] + vx * Math.sin(g) + vy * Math.cos(g)];
    }
    function linea(s0, s1, punto) {
      var o = [], n = 90; for (var i = 0; i <= n; i++) { var f = nacer(punto(mez(s0, s1, i / n))); o.push(f[0].toFixed(2) + ' ' + f[1].toFixed(2)); }
      return 'M' + o.join('L');
    }
    function lado(d, l) { return function (s) { return s > AXILA ? brazo(s, d, l, d) : en(s, d); }; }
    P.fuera.setAttribute('d', linea(0, S, lado(32.1, 1))); P.dentro.setAttribute('d', linea(0, S, lado(-33, -1)));
    P.pierna.setAttribute('d', linea(0, mez(66, 113, sube), function (s) { return en(s, 0); }));
    /* la otra línea de cada brazo: sale del hombro y, con los brazos arriba, las dos se juntan entre las manos */
    var b0 = mez(mez(AXILA - 48, 272, suave(tr(sube, 0.36, 0.97))), 261.5, w), aire = mez(0.86, 1, sube);
    P.brazo.setAttribute('d', linea(b0, S, function (s) { return brazo(s, 32.1, 1, 32.1 * (1 - aire)); }));
    P.brazob.setAttribute('d', linea(b0, S, function (s) { return brazo(s, -33, -1, -33 * (1 - aire)); }));
    var c = nacer(en(mez(243, CAB, sube), 14.1 * w * w)), g = mez(0.94, 1, w);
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
