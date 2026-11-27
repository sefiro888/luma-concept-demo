/* Lumá Concept · redes: botón flotante de Instagram + escaparate de historias (móvil que reproduce los destacados) */
(function () {
  'use strict';
  var d = document, w = window;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* botón de Instagram: aparece con el de WhatsApp */
  var ig = d.querySelector('.fab-ig');
  if (ig) {
    var onS = function () { ig.classList.toggle('on', w.scrollY > 120); };
    w.addEventListener('scroll', onS, { passive: true }); onS();
  }

  /* escaparate */
  var grid = d.querySelector('[data-stage]'), ph = d.querySelector('[data-st-ph]');
  if (!grid || !ph) return;
  var all = $$('.st-c', grid), list = all.slice(), k = 0, timer = null, hoverLock = false, visible = false;
  var img = ph.querySelector('.st-ph__media img'), vid = ph.querySelector('.st-ph__media video'), bars = ph.querySelector('.st-ph__bars');
  var DUR = 6000;

  function setBars(i) {
    bars.innerHTML = list.map(function (_, j) { return '<i class="' + (j < i ? 'done' : '') + '"><b></b></i>'; }).join('');
    if (list.length > 14) bars.innerHTML = '<i><b></b></i>';
  }
  function fill(ms) {
    var b = bars.querySelector(list.length > 14 ? 'i b' : 'i:nth-child(' + (k + 1) + ') b');
    if (!b) return;
    b.style.transition = 'none'; b.style.width = '0';
    void b.offsetWidth;
    b.style.transition = 'width ' + ms + 'ms linear'; b.style.width = '100%';
  }
  function show(i, auto) {
    if (!list.length) return;
    k = (i + list.length) % list.length;
    var c = list[k];
    all.forEach(function (x) { x.classList.toggle('is-live', x === c); });
    ph.classList.add('swap');
    setTimeout(function () {
      ph.querySelector('.st-ph__head img').src = c.dataset.a;
      ph.querySelector('.st-ph__head b').textContent = c.dataset.t;
      ph.querySelector('.st-ph__head small').textContent = '@' + c.dataset.u;
      img.src = c.dataset.p;
      ph.classList.remove('has-v');
      vid.pause();
      if (c.dataset.v && !reduce) {
        vid.src = c.dataset.v; vid.muted = true;
        vid.oncanplay = function () { ph.classList.add('has-v'); };
        vid.play().catch(function () {});
      } else { vid.removeAttribute('src'); }
      ph.classList.remove('swap');
      setBars(k); fill(DUR);
    }, 220);
    clearTimeout(timer);
    if (auto !== false && !reduce) timer = setTimeout(function () { if (visible && !hoverLock) show(k + 1); }, DUR + 220);
  }

  /* solo se mueve cuando está en pantalla */
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) show(k); else { clearTimeout(timer); vid.pause(); }
    }, { threshold: .35 }).observe(ph);
  } else { visible = true; show(0); }

  /* pasar el ratón por un círculo lo enseña en el móvil (en táctil, el toque abre el visor completo) */
  all.forEach(function (c) {
    c.addEventListener('mouseenter', function () { if (w.matchMedia('(hover: hover)').matches) { hoverLock = true; var i = list.indexOf(c); if (i > -1 && i !== k) show(i, false); } });
    c.addEventListener('mouseleave', function () { hoverLock = false; clearTimeout(timer); timer = setTimeout(function () { if (visible && !hoverLock) show(k + 1); }, 2500); });
  });

  /* abrir el visor completo desde el móvil */
  ph.addEventListener('click', function (e) {
    var nv = e.target.closest('[data-ph]');
    if (nv) { e.stopPropagation(); show(k + +nv.dataset.ph); return; }
    var c = list[k]; if (c) c.click();
  });

  /* filtros por cuenta */
  $$('.st-chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.st-chips button').forEach(function (x) { x.classList.toggle('on', x === b); });
      var a = b.dataset.acc;
      all.forEach(function (c) { var on = a === 'all' || c.dataset.acc === a; c.hidden = !on; c.classList.remove('in'); if (on) { void c.offsetWidth; c.classList.add('in'); } });
      list = all.filter(function (c) { return !c.hidden; });
      grid.scrollLeft = 0;
      show(0);
    });
  });
})();
