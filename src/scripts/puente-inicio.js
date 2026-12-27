(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function preparar(s) {
    if (s.dataset.lista) return; s.dataset.lista = 1;
    var L = window.puenteLogo(s), ya = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.intersectionRatio >= 0.45 && !ya) { ya = true; L.ver(+s.dataset.espera || 0.35); }
        else if (!e.isIntersecting && ya && e.boundingClientRect.top > 0) { ya = false; L.volver(); }
      });
    }, { threshold: [0, 0.45] }).observe(s);
  }
  function todos() { document.querySelectorAll('.pte-anima').forEach(preparar); }
  todos(); document.addEventListener('DOMContentLoaded', todos);
})();
