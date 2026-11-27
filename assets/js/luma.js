/* Lumá Concept · luma.js — reserva integrada con Booksy, buscador de la carta y cronograma Truss */
(function () {
  'use strict';
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- eventos que envía el widget oficial de Booksy (mismo protocolo que su code.js) ---------- */
  var sizers = {};
  w.addEventListener('message', function (e) {
    if (!/^https:\/\/([a-z0-9-]+\.)*booksy\.(com|net)$/.test(e.origin || '')) return;
    var t = e.data || {};
    if (!t.uniqueId || !t.events) return;
    var ev = t.events;
    if (ev.resize && sizers[t.uniqueId]) sizers[t.uniqueId](ev.resize.height);
    if (ev.close && t.uniqueId === 'lu-modal') closeModal();
    if (ev.goToUrl && ev.goToUrl.url) w.open(ev.goToUrl.url, '_blank', 'noopener');
    if (ev.sendPost) {
      var f = d.createElement('form'); f.method = 'post'; f.action = ev.sendPost.action; f.target = '_blank';
      Object.keys(ev.sendPost.data || {}).forEach(function (k) { var i = d.createElement('input'); i.type = 'hidden'; i.name = k; i.value = ev.sendPost.data[k]; f.appendChild(i); });
      d.body.appendChild(f); f.submit(); f.remove();
    }
  });

  /* ---------- ventana de reserva ---------- */
  var modal = $('#bk-modal'), lastFocus = null, VAR = {}, cur = null;
  try { VAR = JSON.parse($('#bk-var').textContent); } catch (e) {}
  var TX = (d.documentElement.lang || 'es').slice(0, 2);
  var MSG = { es: ['Servicio: ', ' · agenda abierta en este servicio', ' · búscalo en la agenda', 'Agenda oficial en Booksy · confirmación inmediata'],
              pt: ['Serviço: ', ' · agenda aberta neste serviço', ' · procure-o na agenda', 'Agenda oficial na Booksy · confirmação imediata'],
              en: ['Service: ', ' · calendar opened on this service', ' · find it in the calendar', 'Official Booksy calendar · instant confirmation'] }[TX] || null;
  function openModal(serv, v) {
    if (!modal) return false;
    var fr = $('iframe', modal), load = $('.bk-load', modal);
    v = v || (serv && VAR[serv]) || '';
    if (!fr.dataset.bound) { fr.dataset.bound = 1; fr.addEventListener('load', function () { load.style.display = 'none'; }); }
    if (!fr.src || cur !== v) {
      load.style.display = '';
      fr.src = fr.dataset.src + (v ? '&variantId=' + v : '') + '&uniqueId=lu-modal';
      cur = v;
    }
    var m = MSG || ['Servicio: ', ' · agenda abierta en este servicio', ' · búscalo en la agenda', 'Agenda oficial en Booksy · confirmación inmediata'];
    $('[data-bk-serv]', modal).textContent = serv ? m[0] + serv + (v ? m[1] : m[2]) : m[3];
    lastFocus = d.activeElement;
    modal.hidden = false; d.documentElement.classList.add('bk-open');
    $('.bk-modal__x', modal).focus();
    return true;
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true; d.documentElement.classList.remove('bk-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal) {
    $$('[data-bk-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-booksy],[data-booksy-btn]');
    if (!a) return;
    // en pantallas muy pequeñas sin espacio, la agenda se abre igualmente a pantalla completa
    if (openModal(a.dataset.serv, a.dataset.var)) {
      e.preventDefault();
      var mm = $('.m-menu'); if (d.body.classList.contains('menu-open') && mm) { var b = $('.burger'); if (b) b.click(); }
    }
  });
  if (/[?&]reservar=1/.test(location.search)) openModal();

  /* ---------- agenda incrustada (reservar.html) ---------- */
  $$('[data-booksy-inline]').forEach(function (box, i) {
    var id = 'lu-inline-' + i, fr = d.createElement('iframe');
    fr.title = 'Agenda de reservas de Lumá Concept en Booksy';
    fr.height = 680; fr.loading = 'lazy';
    fr.src = (modal ? $('iframe', modal).dataset.src : '') + '&uniqueId=' + id;
    sizers[id] = function (h) { if (h > 200) fr.style.height = h + 'px'; };
    box.appendChild(fr);
  });

  /* ---------- buscador de la carta ---------- */
  var q = $('[data-carta-q]');
  if (q) {
    var list = $('#carta-lista'), rows = $$('.price-row', list), groups = $$('.price-group', list), n = $('[data-carta-n]'), empty = $('[data-carta-empty]');
    var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    rows.forEach(function (r) { r._t = norm(r.textContent); });
    q.addEventListener('input', function () {
      var v = norm(q.value.trim()), shown = 0;
      if (v) $$('.price-tabs .chip').forEach(function (c) { c.classList.toggle('on', c.dataset.f === 'all'); });
      groups.forEach(function (g) {
        var any = 0;
        $$('.price-row', g).forEach(function (r) { var ok = !v || r._t.indexOf(v) > -1; r.hidden = !ok; r.classList.toggle('is-hit', !!v && ok); if (ok) any++; });
        g.hidden = !any; shown += any;
      });
      n.textContent = shown + (shown === 1 ? ' servicio' : ' servicios');
      empty.hidden = shown > 0;
    });
    $$('.price-tabs .chip').forEach(function (c) { c.addEventListener('click', function () { if (q.value) { q.value = ''; rows.forEach(function (r) { r.hidden = false; r.classList.remove('is-hit'); }); empty.hidden = true; }
      setTimeout(function () { var s = 0; groups.forEach(function (g) { if (!g.hidden) s += $$('.price-row', g).length; }); n.textContent = s + ' servicios'; }, 0); }); });
  }

  /* ---------- cronograma Truss ---------- */
  $$('.weeks').forEach(function (wk) {
    var tabs = $$('.wk', wk), panels = $$('.wk-p', wk), k = 0, timer;
    function show(i) { k = i; tabs.forEach(function (t, j) { t.classList.toggle('on', j === i); }); panels.forEach(function (p, j) { p.classList.toggle('on', j === i); }); }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { clearInterval(timer); show(i); }); });
    if (!w.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(function () { show((k + 1) % tabs.length); }, 4200);
      wk.addEventListener('mouseenter', function () { clearInterval(timer); });
    }
  });
})();
