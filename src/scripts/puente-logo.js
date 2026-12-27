/* El símbolo de Puente cobra vida. El personaje es el propio logo desenrollado: las dos líneas del cuerpo,
   el espacio del medio y las patitas. Se estira hacia atrás hasta hacer el puente y después la línea de arriba
   entra de derecha a izquierda. Un filtro funde la cabeza y redondea los bordes como en el logo. Tiempos en segundos. */
window.puenteLogo = function (svg) {
  var G = Math.PI / 180, q = function (s) { return svg.querySelector(s); }, P = {}, real = svg.querySelectorAll('.pte-real');
  var fig = q('.pte-fig');
  ['fuera', 'dentro', 'brazo', 'pierna', 'cabeza', 'arco'].forEach(function (n) { P[n] = q('.pf-' + n); });
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tr(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rebote(x) { var c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function mez(a, b, w) { return a + (b - a) * w; }
  /* medidas del logo: el eje del cuerpo pasa entre la línea de afuera (98) y la de adentro (33) */
  var PISO = 190.5, CX = 138.2, CY = 139, EJE = 66, RECTO = PISO - CY, S = RECTO * 2 + Math.PI * EJE + 1.5, HOMBRO = 206, CAB = 232;
  function giro(s) { return 180 * lim((s - RECTO) / (Math.PI * EJE)); }
  function pose(t) {
    var nace = rebote(tr(t, 0, 0.75)), abre = suave(tr(t, 0.8, 1.2)), br = suave(tr(t, 1.02, 1.6)), w = suave(tr(t, 1.45, 2.85));
    var agacha = Math.sin(Math.PI * tr(t, 0.72, 1.12)) * 0.07, atras = -6 * Math.sin(Math.PI * tr(t, 1.0, 1.75)) * (1 - w);
    var esc = mez(0.78, 1, w) * (1 - agacha), N = 160, ds = S / N, eje = [], x = CX + EJE, y = PISO;
    for (var i = 0; i <= N; i++) {
      var s = i * ds, h = (90 + giro(s) * w + atras * lim(s / 120)) * G; eje.push([x, y, h]);
      x += Math.cos(h) * ds * esc; y -= Math.sin(h) * ds * esc;
    }
    function en(s, d) { /* s: a lo largo del cuerpo, d: hacia afuera del eje */
      var f = lim(s / S) * N, a = Math.min(N - 1, Math.floor(f)), r = f - a, A = eje[a], B = eje[a + 1], h = mez(A[2], B[2], r);
      return [mez(A[0], B[0], r) + Math.sin(h) * d, mez(A[1], B[1], r) + Math.cos(h) * d, h];
    }
    function nacer(p) { return [mez(CX + EJE, p[0], nace), mez(PISO, p[1], nace)]; }
    function linea(s0, s1, d) {
      var o = []; for (var i = 0; i <= 70; i++) {
        var s = mez(s0, s1, i / 70), k = 1 - (1 - abre) * 0.62 * Math.pow(tr(s, HOMBRO - 52, HOMBRO), 2);
        var p = nacer(en(s, d * k)); o.push(p[0].toFixed(2) + ' ' + p[1].toFixed(2));
      }
      return 'M' + o.join('L');
    }
    var alto = mez(HOMBRO, S, br);
    P.fuera.setAttribute('d', linea(0, alto, 32.1)); P.dentro.setAttribute('d', linea(0, alto, -33));
    P.pierna.setAttribute('d', linea(0, 113, 0));
    var b0 = mez(272, 261.5, w); P.brazo.setAttribute('d', linea(b0, mez(b0, S, br), 0)); P.brazo.style.visibility = br > 0.25 ? 'visible' : 'hidden';
    var c = en(mez(HOMBRO, CAB, br), 14.1 * w * w), sube = mez(18, 25, abre) * (1 - br), cc = nacer([c[0] + Math.cos(c[2]) * sube, c[1] - Math.sin(c[2]) * sube]);
    P.cabeza.setAttribute('cx', cc[0]); P.cabeza.setAttribute('cy', cc[1]); P.cabeza.setAttribute('r', Math.max(0, 14.9 * nace * mez(0.9, 1, w)));
    fig.setAttribute('stroke-width', Math.max(0.01, 15.9 * Math.min(1, nace)));
    P.cabeza.setAttribute('stroke-width', Math.max(0.01, 13.8 * Math.min(1, nace) * mez(0.9, 1, w)));
  }
  var FIN = 4.5;
  function cuadro(t) {
    if (t < FIN) pose(Math.min(t, 2.85));
    var a = suave(tr(t, 2.95, 4.25)), listo = tr(t, 4.3, FIN);
    if (P.arco) { P.arco.style.visibility = a > 0 ? 'visible' : 'hidden'; P.arco.style.strokeDashoffset = 1.01 * (1 - a); }
    fig.style.opacity = t <= 0 ? 0 : 1 - listo;
    real.forEach(function (r) { r.style.visibility = t >= 4.3 ? 'visible' : 'hidden'; });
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
