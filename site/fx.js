/* Small, calm motion helpers: number count-up and scroll reveal. Both do nothing when the phone asks for reduced motion. */
(function () {
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  /* Counts every plain number in the text up from zero. Skips times, dates and non-English digits.
     If anything else changes the text while it runs (language switch, edits), it stops and leaves that text alone. */
  var NUM = /\d[\d,]*(?:\.\d+)?/g;
  function count(el, dur) {
    if (calm() || el.__counted) return;
    var txt = el.textContent; if (!txt || /\d:\d|\d[-\/]\d{1,2}[-\/]\d/.test(txt)) return;
    var toks = txt.match(NUM); if (!toks) return;
    var spec = toks.map(function (k) { var d = (k.split('.')[1] || '').length; return { v: parseFloat(k.replace(/,/g, '')), d: d, c: k.indexOf(',') > -1, k: k }; });
    if (txt.indexOf('/') > -1) spec.forEach(function (x, j) { if (j) x.f = 1; });
    if (!spec.some(function (x) { return x.v >= 2 && x.v < 1e9; })) return;
    el.__counted = true; dur = dur || 1300;
    var t0 = performance.now(), last = txt, fmt = function (x, p) {
      if (x.f) return x.k; var v = x.v >= 2 ? x.v * p : x.v, s = x.d ? v.toFixed(x.d) : String(Math.round(v));
      return x.c ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: x.d, maximumFractionDigits: x.d }) : s;
    };
    (function step(t) {
      if (!el.isConnected || el.textContent !== last) return;
      var p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p), i = 0;
      last = p === 1 ? txt : txt.replace(NUM, function () { return fmt(spec[i++], e); });
      el.textContent = last;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function countAll(root) { [].forEach.call((root || document).querySelectorAll('.stat b, .kp b'), function (e) { count(e); }); }
  function reveal(sel) {
    var els = [].slice.call(document.querySelectorAll(sel)); if (!els.length) return;
    if (!('IntersectionObserver' in window) || calm()) return;
    var groups = new Map();
    els.forEach(function (el) { var p = el.parentNode, i = groups.get(p) || 0; groups.set(p, i + 1); el.classList.add('rv'); el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms'; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(function () { t.classList.remove('rv', 'in'); t.style.transitionDelay = ''; }, 1100); [].forEach.call(e.target.querySelectorAll('.kp b'), function (b) { count(b); }); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  window.BrookieFX = { count: count, countAll: countAll, reveal: reveal };
})();
