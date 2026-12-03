/* Calvo: pointer tilt for the navbar logo and the All-tools panels (mouse only, skipped for reduced motion). */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function tilt(el, vx, vy, max, e) {
    var r = el.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    el.style.setProperty(vx, (-py * max).toFixed(2) + 'deg');
    el.style.setProperty(vy, (px * max).toFixed(2) + 'deg');
  }
  function reset(el, vx, vy, x, y) { el.style.setProperty(vx, x); el.style.setProperty(vy, y); }
  var brand = document.getElementById('topbarBrand');
  if (brand) {
    brand.addEventListener('pointermove', function (e) { tilt(brand, '--bx', '--by', 70, e); });
    brand.addEventListener('pointerleave', function () { reset(brand, '--bx', '--by', '-8deg', '14deg'); });
  }
  var host = document.getElementById('homeTools');
  if (host) {
  }
  [host, document.getElementById('exploreTools')].forEach(function (h) {
    if (!h) return;
    var sel = h.id === 'homeTools' ? '.home-group' : 'a';
    h.addEventListener('pointermove', function (e) {
      var g = e.target.closest && e.target.closest(sel);
      if (g && h.contains(g)) tilt(g, '--gx', '--gy', h.id === 'homeTools' ? 5 : 8, e);
    });
    h.addEventListener('pointerout', function (e) {
      var g = e.target.closest && e.target.closest(sel);
      if (g && h.contains(g) && !g.contains(e.relatedTarget)) reset(g, '--gx', '--gy', '0deg', '0deg');
    });
  });
})();
