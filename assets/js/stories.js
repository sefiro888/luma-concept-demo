/* Lumá Concept · historias destacadas: visor propio tipo Instagram (datos en assets/stories/stories.json) */
(function () {
  'use strict';
  var d = document, stv = d.getElementById('stv');
  if (!stv) return;
  var DATA = null, order = [], hi = 0, ii = 0, timer = null, t0 = 0, dur = 5000, left = 0, paused = false, sound = true;
  var img = stv.querySelector('.stv__media img'), vid = stv.querySelector('.stv__media video'), bars = stv.querySelector('.stv__bars');

  function load(cb) {
    if (DATA) return cb();
    var B = d.documentElement.dataset.base || '', P = function (u) { return u && !/^(https?:|\/)/.test(u) ? B + u : u; };
    fetch(B + 'assets/stories/stories.json').then(function (r) { return r.json(); }).then(function (j) { Object.keys(j).forEach(function (k) { j[k].a = P(j[k].a); j[k].items.forEach(function (x) { x.i = P(x.i); x.v = P(x.v); }); }); DATA = j; order = Object.keys(j); cb(); });
  }
  function hl() { return DATA[order[hi]]; }
  function fill(ms) {
    var b = bars.children[ii].firstChild;
    b.style.transition = 'none'; b.style.width = Math.max(0, 100 - ms / dur * 100) + '%';
    void b.offsetWidth; b.style.transition = 'width ' + ms + 'ms linear'; b.style.width = '100%';
  }
  function tick(ms) { clearTimeout(timer); left = ms; t0 = Date.now(); fill(ms); timer = setTimeout(next, ms); }
  function freeze() {
    var b = bars.children[ii].firstChild, wpx = getComputedStyle(b).width;
    b.style.transition = 'none'; b.style.width = wpx; clearTimeout(timer); left = Math.max(300, left - (Date.now() - t0));
  }
  function show() {
    clearTimeout(timer); vid.pause();
    var h = hl(), it = h.items[ii];
    Array.prototype.forEach.call(bars.children, function (el, k) { el.firstChild.style.transition = 'none'; el.firstChild.style.width = k < ii ? '100%' : '0'; });
    stv.querySelector('[data-st-date]').textContent = it.f || '';
    paused = false;
    stv.classList.add('loading');
    if (it.v) {
      img.hidden = true; vid.hidden = false;
      vid.poster = it.i; vid.src = it.v; vid.muted = !sound;
      vid.onloadedmetadata = function () { dur = Math.min((vid.duration || 6) * 1000, 30000); };
      vid.onplaying = function () { stv.classList.remove('loading'); if (!paused) tick(Math.max(300, dur - vid.currentTime * 1000)); };
      vid.onended = next;
      var p = vid.play();
      if (p && p.catch) p.catch(function () { vid.muted = true; sound = false; stv.classList.remove('sound'); vid.play().catch(function () {}); });
    } else {
      vid.hidden = true; vid.removeAttribute('src'); img.hidden = false;
      img.onload = function () { stv.classList.remove('loading'); dur = 5000; tick(5000); };
      img.src = it.i;
      if (img.complete && img.naturalWidth) img.onload();
    }
    var nx = h.items[ii + 1];
    if (nx) { var pre = new Image(); pre.src = nx.i; }
  }
  function openHl(k, from) {
    hi = Math.max(0, Math.min(order.length - 1, k)); ii = from || 0;
    var h = hl();
    bars.innerHTML = h.items.map(function () { return '<i><b></b></i>'; }).join('');
    stv.querySelector('.stv__head img').src = h.a;
    stv.querySelector('[data-st-user]').textContent = h.u;
    stv.querySelector('[data-st-title]').textContent = h.t;
    stv.querySelector('[data-st-ig]').href = 'https://www.instagram.com/' + h.u + '/';
    Array.prototype.forEach.call(d.querySelectorAll('.st-c[data-story="' + order[hi] + '"]'), function (c) { c.classList.add('seen'); });
    show();
  }
  function next() { var h = hl(); if (ii < h.items.length - 1) { ii++; show(); } else if (hi < order.length - 1) openHl(hi + 1); else close(); }
  function prev() { if (ii > 0) { ii--; show(); } else if (hi > 0) openHl(hi - 1); else show(); }
  function open(id) {
    load(function () {
      var k = order.indexOf(id);
      stv.hidden = false; d.documentElement.classList.add('st-open-doc');
      sound = true; stv.classList.add('sound');
      openHl(k < 0 ? 0 : k);
    });
  }
  function close() { clearTimeout(timer); vid.pause(); vid.removeAttribute('src'); vid.load(); stv.hidden = true; d.documentElement.classList.remove('st-open-doc'); }
  function pause(on) {
    if (on === paused) return;
    paused = on;
    if (on) { freeze(); vid.pause(); }
    else if (!vid.hidden) vid.play().catch(function () {});
    else tick(left);
  }

  d.addEventListener('click', function (e) { var b = e.target.closest('[data-story]'); if (b) { e.preventDefault(); open(b.dataset.story); } });
  Array.prototype.forEach.call(stv.querySelectorAll('[data-st-close]'), function (b) { b.addEventListener('click', close); });
  stv.querySelector('.stv__next').addEventListener('click', function () { if (!held) next(); });
  stv.querySelector('.stv__prev').addEventListener('click', function () { if (!held) prev(); });
  stv.querySelector('.stv__nav--n').addEventListener('click', function () { if (hi < order.length - 1) openHl(hi + 1); });
  stv.querySelector('.stv__nav--p').addEventListener('click', function () { if (hi > 0) openHl(hi - 1); });
  stv.querySelector('.stv__snd').addEventListener('click', function () { sound = !sound; vid.muted = !sound; stv.classList.toggle('sound', sound); });
  stv.querySelector('.stv__foot [data-booksy]').addEventListener('click', close);

  /* mantener pulsado = pausa (como en Instagram) */
  var box = stv.querySelector('.stv__box'), holdT = null, held = false;
  box.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,.stv__x,.stv__snd')) return;
    held = false; holdT = setTimeout(function () { held = true; pause(true); }, 250);
  });
  box.addEventListener('pointerup', function () { clearTimeout(holdT); if (held) { pause(false); setTimeout(function () { held = false; }, 50); } });
  /* deslizar: abajo cierra, lados cambian de destacado */
  var sx = 0, sy = 0;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (dy > 90 && Math.abs(dx) < 60) close();
    else if (Math.abs(dx) > 70) { if (dx < 0 && hi < order.length - 1) openHl(hi + 1); else if (dx > 0 && hi > 0) openHl(hi - 1); }
  });
  d.addEventListener('keydown', function (e) {
    if (stv.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === ' ') { e.preventDefault(); pause(!paused); }
  });
  d.addEventListener('visibilitychange', function () { if (!stv.hidden && d.hidden) pause(true); });
})();
