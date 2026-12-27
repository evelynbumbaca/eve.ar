/* El símbolo de Puente cobra vida: una persona en palitos se estira hacia atrás hasta hacer el puente
   y después la línea de arriba entra de una punta a la otra. Los tiempos están en segundos. */
window.puenteLogo = function (svg) {
  var G = Math.PI / 180, PISO = 184, q = function (s) { return svg.querySelector(s); };
  var fig = q('.pte-fig'), P = {}, real = {}, masc = {};
  ['cuerpo', 'brazo', 'brazo2', 'pierna', 'cabeza'].forEach(function (n) { P[n] = q('.pf-' + n); });
  'abcde'.split('').forEach(function (k) { real[k] = q('.pr-' + k); masc[k] = svg.querySelectorAll('.pm-' + k); });
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tr(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function sale(x) { return 1 - Math.pow(1 - x, 3); }
  function mez(a, b, w) { return a + (b - a) * w; }
  function linea(p) { return 'M' + p.map(function (v) { return v[0].toFixed(2) + ' ' + v[1].toFixed(2); }).join('L'); }
  /* recorrido final: recto, media vuelta y recto otra vez */
  var R = 98, RECTO = PISO - 139, LARGO = RECTO * 2 + Math.PI * R, BRAZO = 84, CUERPO = LARGO - BRAZO;
  function giro(s) { return 180 * lim((s - RECTO) / (Math.PI * R)); }
  function curva(u) { /* segunda pierna, ya en su lugar */
    if (u < 0.36) return [204.6, mez(PISO, 142, u / 0.36)];
    var v = (u - 0.36) / 0.64, w = 1 - v;
    return [w * w * w * 204.6 + 3 * w * w * v * 204.6 + 3 * w * v * v * 196 + v * v * v * 182.5, w * w * w * 142 + 3 * w * w * v * 120 + 3 * w * v * v * 104 + v * v * v * 91.5];
  }
  function local(o, h, x, y) { /* x: a lo largo del cuerpo, y: hacia adentro del arco */
    return [o[0] + Math.cos(h) * x - Math.sin(h) * y, o[1] - Math.sin(h) * x - Math.cos(h) * y];
  }
  function cadena(o, desde, hasta, escala, rumbo) {
    var p = [o], n = 44, ds = (hasta - desde) / n, x = o[0], y = o[1];
    for (var i = 0; i < n; i++) { var h = rumbo(desde + (i + 0.5) * ds) * G; x += Math.cos(h) * ds * escala; y -= Math.sin(h) * ds * escala; p.push([x, y]); }
    return p;
  }
  function pose(t) {
    var nace = sale(tr(t, 0, 0.7)), sube = suave(tr(t, 0.75, 1.35)), w = suave(tr(t, 1.25, 2.65)), toma = tr(t, 1.25, 1.6);
    /* antes de irse hacia atrás se inclina apenas hacia adelante */
    var impulso = -7 * Math.sin(Math.PI * tr(t, 0.85, 1.55)) * (1 - w);
    var esc = mez(0.52, 1, w), CAD = CUERPO * 0.53;
    var rumbo = function (s) { return 90 + giro(s) * w + (1 - w) * (s < CAD ? 11 : impulso); };
    var pie = [236.1, PISO], c = cadena(pie, 0, CUERPO, esc, rumbo), hom = c[c.length - 1], hh = rumbo(CUERPO);
    var cad = c[Math.round(44 * 0.53)];
    /* al nacer crece desde el piso */
    var cre = function (p) { return p.map(function (v) { return [mez(221, v[0], nace), PISO - (PISO - v[1]) * nace]; }); };
    P.cuerpo.setAttribute('d', linea(cre(c)));
    var bra = cadena(hom, CUERPO, LARGO, mez(0.86, 1, w), function (s) { return rumbo(s) - 152 * (1 - sube); });
    P.brazo.setAttribute('d', linea(cre(bra)));
    var h2 = hh - 208 * (1 - sube), fin = [[72.6, 142], [72.6, PISO]], largo2 = mez(72, 48, w), b0 = [mez(hom[0], fin[0][0], w * w), mez(hom[1], fin[0][1], w * w)];
    var a2 = mez(h2, 270, w) * G, b1 = [b0[0] + Math.cos(a2) * largo2, b0[1] - Math.sin(a2) * largo2];
    P.brazo2.setAttribute('d', linea(cre([b0, b1])));
    var pi = []; for (var i = 0; i <= 24; i++) { var u = i / 24, f = curva(u); pi.push([mez(mez(204, cad[0], u), f[0], w), mez(mez(PISO, cad[1], u), f[1], w)]); }
    P.pierna.setAttribute('d', linea(cre(pi)));
    var ca = local(hom, hh * G, 27, 0), cb = cre([[mez(ca[0], 66, w * w), mez(ca[1], 102, w * w)]])[0];
    P.cabeza.setAttribute('cx', cb[0]); P.cabeza.setAttribute('cy', cb[1]); P.cabeza.setAttribute('r', 13.6 * nace);
  }
  var FIN = 4.3;
  function cuadro(t) {
    var firme = tr(t, 2.65, 2.85);
    if (t < 2.85) pose(Math.min(t, 2.65));
    fig.style.opacity = t <= 0 ? 0 : 1 - firme;
    'bce'.split('').forEach(function (k) { real[k].style.visibility = t >= 2.65 ? 'visible' : 'hidden'; });
    function corre(k, x) { masc[k].forEach(function (m) { m.style.strokeDashoffset = 1.02 * (1 - x); }); real[k].style.visibility = x > 0 ? 'visible' : 'hidden'; }
    'bce'.split('').forEach(function (k) { masc[k].forEach(function (m) { m.style.strokeDashoffset = 0; }); });
    corre('d', suave(tr(t, 2.45, 3.15))); corre('a', suave(tr(t, 2.95, FIN)));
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
