/* Lumá Concept · traduce los textos que los scripts escriben en tiempo real (estado abierto/cerrado, contadores, ritual…) en /pt/ y /en/ */
(function () {
  'use strict';
  var d = document, L = (d.documentElement.lang || 'es').slice(0, 2);
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var R = {
    pt: { dias: ['no domingo', 'na segunda-feira', 'na terça-feira', 'na quarta-feira', 'na quinta-feira', 'na sexta-feira', 'no sábado'],
      t: [[/Abierto ahora · cierra a las /g, 'Aberto agora · fecha às '], [/Cerrado ahora · abre /g, 'Fechado agora · abre '], [/ a las /g, ' às '],
          [/\bhoy\b/g, 'hoje'], [/\bmañana\b/g, 'amanhã'], [/(\d+) servicios\b/g, '$1 serviços'], [/(\d+) servicio\b/g, '$1 serviço'],
          [/^desde /, 'a partir de '], [/Todavía no has añadido servicios\./, 'Você ainda não adicionou serviços.'], [/Pulsa «\+» en cualquier servicio de la carta\./, 'Toque em «+» em qualquer serviço do menu.']] },
    en: { dias: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'],
      t: [[/Abierto ahora · cierra a las /g, 'Open now · closes at '], [/Cerrado ahora · abre /g, 'Closed now · opens '], [/ a las /g, ' at '],
          [/\bhoy\b/g, 'today'], [/\bmañana\b/g, 'tomorrow'], [/(\d+) servicios\b/g, '$1 services'], [/(\d+) servicio\b/g, '$1 service'],
          [/^desde /, 'from '], [/Todavía no has añadido servicios\./, 'You haven’t added any services yet.'], [/Pulsa «\+» en cualquier servicio de la carta\./, 'Tap «+» on any service in the menu.']] }
  }[L];
  if (!R) return;
  var busy = false;
  function fix(node) {
    var v = node.nodeValue, o = v;
    if (!v || !/[a-záéíóúñ]/i.test(v)) return;
    DIAS.forEach(function (x, i) { v = v.replace(new RegExp('\\bel ' + x + '\\b', 'g'), R.dias[i]); });
    R.t.forEach(function (p) { v = v.replace(p[0], p[1]); });
    if (v !== o) node.nodeValue = v;
  }
  function walk(root) {
    if (root.nodeType === 3) return fix(root);
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { var p = n.parentNode && n.parentNode.nodeName; if (p !== 'SCRIPT' && p !== 'STYLE') fix(n); }
  }
  var targets = '[data-open-status],.rit,.rit-fab,[data-count-label],.carta-count,.cf__n,.cf-n,[data-n]';
  function run() { Array.prototype.forEach.call(d.querySelectorAll(targets), walk); }
  new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    ms.forEach(function (m) {
      if (m.type === 'characterData') fix(m.target);
      else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 3 || n.nodeType === 1) walk(n); });
    });
    busy = false;
  }).observe(d.documentElement, { childList: true, subtree: true, characterData: true });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
})();
