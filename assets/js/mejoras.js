/* Lumá Concept · mejoras 27/11/2026: barra de reserva móvil y filtros del muro de opiniones */
(function () {
  'use strict';
  var d = document, w = window;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* barra fija de reserva (móvil): aparece tras la cabecera y se esconde al llegar a precios o al final */
  var bar = d.querySelector('[data-sbar]');
  if (bar) {
    d.documentElement.classList.add('has-sbar');
    var precios = d.getElementById('precios'), cta = d.querySelector('.cta');
    var vis = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.top < w.innerHeight && r.bottom > 0; };
    var onS = function () { bar.classList.toggle('on', w.scrollY > w.innerHeight * .7 && !vis(precios) && !vis(cta)); };
    w.addEventListener('scroll', onS, { passive: true }); onS();
  }

  /* muro de opiniones: filtros por servicio (y #servicio en la dirección) */
  var wall = d.querySelector('[data-rw]');
  if (wall) {
    var cards = $$('.rw', wall), chips = $$('[data-rf]');
    var apply = function (k) {
      if (!chips.some(function (c) { return c.dataset.rf === k; })) k = 'all';
      chips.forEach(function (c) { c.classList.toggle('on', c.dataset.rf === k); });
      cards.forEach(function (c) {
        var on = k === 'all' || (' ' + c.dataset.c + ' ').indexOf(' ' + k + ' ') > -1;
        c.hidden = !on; c.classList.remove('in-f');
        if (on) { void c.offsetWidth; c.classList.add('in-f', 'in', 'is-in', 'visible'); }
      });
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.dataset.rf); if (history.replaceState) history.replaceState(null, '', c.dataset.rf === 'all' ? location.pathname + '#muro' : location.pathname + '?s=' + c.dataset.rf + '#muro'); }); });
    var h = new URLSearchParams(location.search).get('s');
    if (h) apply(h);
  }
  /* selector de idioma: se cierra al pulsar fuera o con Escape */
  var cerrar = function (x) { x.open = false; };
  d.addEventListener('click', function (e) { $$('details.lang[open]').forEach(function (x) { if (!x.contains(e.target)) cerrar(x); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('details.lang[open]').forEach(cerrar); });

  /* intro: polvo dorado flotando */
  var spc = d.querySelector('.sp-dust');
  if (spc && !w.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var cx = spc.getContext('2d'), W, Hh, P = [], t0 = performance.now();
    var size = function () { W = spc.width = spc.offsetWidth * (w.devicePixelRatio || 1); Hh = spc.height = spc.offsetHeight * (w.devicePixelRatio || 1); };
    size();
    for (var i = 0; i < 70; i++) P.push({ x: Math.random() * W, y: Math.random() * Hh, r: (Math.random() * 1.6 + .4) * (w.devicePixelRatio || 1), vy: -(Math.random() * .35 + .08), vx: (Math.random() - .5) * .2, a: Math.random() * .6 + .2, f: Math.random() * 6 });
    (function loop(now) {
      if (!d.body.contains(spc)) return;
      cx.clearRect(0, 0, W, Hh);
      var k = Math.min(1, (now - t0) / 1200);
      P.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; if (p.y < -5) { p.y = Hh + 5; p.x = Math.random() * W; }
        var al = p.a * k * (.6 + .4 * Math.sin(now / 600 + p.f));
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fillStyle = 'rgba(240,205,130,' + al.toFixed(3) + ')'; cx.fill();
      });
      w.requestAnimationFrame(loop);
    })(t0);
  }
})();
