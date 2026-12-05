/* English / Bangla for the landing page and the app. Walks text nodes; the dictionary maps exact English text to Bangla.
   In Bangla, digits are shown as Bangla digits (IDs such as E101 or ORD-1058 stay as printed). Dynamic strings use the PAT rules in bn.js. */
(function () {
  var DICT = {}, PAT = [];
  var get = function () { try { return localStorage.getItem('brookie.lang') || 'en'; } catch (e) { return 'en'; } };
  var lang = get();
  /* English digits -> Bangla digits, except inside codes that mix letters and digits (E101, ORD-1058) */
  var BD = '০১২৩৪৫৬৭৮৯';
  function bnd(x) { return typeof x === 'string' ? x.replace(/[A-Za-z][A-Za-z0-9]*(?:-\d+)+|[A-Za-z]+\d[A-Za-z0-9]*|\d/g, function (m) { return m.length === 1 && m >= '0' && m <= '9' ? BD[m] : m; }) : x; }
  function gap(x) { return x; }
  function tr(s) {
    var k = s.replace(/\s+/g, ' ').trim(); if (!k) return null;
    if (DICT[k]) return gap(DICT[k]);
    for (var i = 0; i < PAT.length; i++) { var m = k.match(PAT[i][0]); if (m) return gap(PAT[i][1].apply(null, m)); }
    return null;
  }
  var ATTR = ['placeholder', 'title', 'aria-label'];
  function apply(root, force) {
    root = root || document.body; var bn = lang === 'bn';
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      if (n.__en === undefined) { if (!bn) return; n.__en = n.nodeValue; }
      if (!bn) { n.nodeValue = n.__en; return; }
      var r = tr(n.__en), v; if (r) { var lead = n.__en.match(/^\s*/)[0], trail = n.__en.match(/\s*$/)[0]; v = lead + r + trail; } else v = n.__en;
      v = bnd(v); n.__mine = v; if (n.nodeValue !== v) n.nodeValue = v;
    });
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    [].forEach.call(els, function (el) {
      ATTR.forEach(function (a) {
        if (!el.hasAttribute(a)) return; var key = '__en_' + a;
        if (el[key] === undefined) { if (!bn) return; el[key] = el.getAttribute(a); }
        var r = bn ? bnd(tr(el[key]) || el[key]) : null; el.setAttribute(a, r || el[key]);
      });
    });
    document.documentElement.lang = bn ? 'bn' : 'en';
  }
  function live(n) {
    if (lang !== 'bn' || n.nodeType !== 3 || n.nodeValue === n.__mine) return;
    var p = n.parentNode && n.parentNode.nodeName; if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') return;
    if (!/[0-9]/.test(n.nodeValue)) return;
    n.__en = n.nodeValue; var t = tr(n.__en), v = bnd(t ? n.__en.match(/^\s*/)[0] + t + n.__en.match(/\s*$/)[0] : n.__en); n.__mine = v; if (v !== n.nodeValue) n.nodeValue = v;
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    if (lang !== 'bn') return;
    ms.forEach(function (m) {
      if (m.type === 'characterData') live(m.target);
      else [].forEach.call(m.addedNodes, function (a) { if (a.nodeType === 3) live(a); else if (a.nodeType === 1) { var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), x; while ((x = w.nextNode())) live(x); } });
    });
  }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  function set(l) { lang = l; try { localStorage.setItem('brookie.lang', l); } catch (e) { } }
  function init(root) {
    var box = document.getElementById('lang');
    function sync() { if (box) [].forEach.call(box.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.dataset.l === lang); }); }
    if (box) box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { set(b.dataset.l); sync(); apply(root); var t = document.querySelector('meta[data-t]'); } });
    addEventListener('storage', function () { lang = get(); sync(); apply(root); });
    sync(); apply(root);
  }
  window.BrookieI18n = { add: function (d) { for (var k in d) DICT[k] = d[k]; }, pat: function (p) { PAT = PAT.concat(p); }, t: function (s) { return lang === 'bn' ? (tr(s) || s) : s; }, apply: apply, digits: bnd, init: init, set: set, get: function () { return lang; }, dict: DICT };
})();
