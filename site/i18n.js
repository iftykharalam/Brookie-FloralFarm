/* English / Bangla for the landing page and the app. Walks text nodes; the dictionary maps exact English text to Bangla.
   Digits stay as they are (plain digits are easier to read in business records). Dynamic strings use the PAT rules in bn.js. */
(function () {
  var DICT = {}, PAT = [];
  var get = function () { try { return localStorage.getItem('brookie.lang') || 'en'; } catch (e) { return 'en'; } };
  var lang = get();
  /* a hair space between an English digit and Bangla after it, so "1টি" does not merge into one shape */
  function gap(x) { return typeof x === 'string' ? x.replace(/(\d)(?=[\u0980-\u09FF])/g, '$1\u2009') : x; }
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
      var r = tr(n.__en); if (r) { var lead = n.__en.match(/^\s*/)[0], trail = n.__en.match(/\s*$/)[0]; n.nodeValue = lead + r + trail; } else n.nodeValue = n.__en;
    });
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    [].forEach.call(els, function (el) {
      ATTR.forEach(function (a) {
        if (!el.hasAttribute(a)) return; var key = '__en_' + a;
        if (el[key] === undefined) { if (!bn) return; el[key] = el.getAttribute(a); }
        var r = bn ? tr(el[key]) : null; el.setAttribute(a, r || el[key]);
      });
    });
    document.documentElement.lang = bn ? 'bn' : 'en';
  }
  function set(l) { lang = l; try { localStorage.setItem('brookie.lang', l); } catch (e) { } }
  function init(root) {
    var box = document.getElementById('lang');
    function sync() { if (box) [].forEach.call(box.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.dataset.l === lang); }); }
    if (box) box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { set(b.dataset.l); sync(); apply(root); var t = document.querySelector('meta[data-t]'); } });
    addEventListener('storage', function () { lang = get(); sync(); apply(root); });
    sync(); apply(root);
  }
  window.BrookieI18n = { add: function (d) { for (var k in d) DICT[k] = d[k]; }, pat: function (p) { PAT = PAT.concat(p); }, t: function (s) { return lang === 'bn' ? (tr(s) || s) : s; }, apply: apply, init: init, set: set, get: function () { return lang; }, dict: DICT };
})();
