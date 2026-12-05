/* Small, calm motion helpers: number count-up and scroll reveal. Both do nothing when the phone asks for reduced motion. */
(function () {
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function count(el, dur) {
    if (calm() || el.__counted) return; el.__counted = true;
    var txt = el.textContent, m = txt.match(/^([^\d]*)(\d[\d,]*)(\.\d+)?(.*)$/); if (!m) return;
    var pre = m[1], num = +m[2].replace(/,/g, ''), dec = m[3] || '', post = m[4], comma = m[2].indexOf(',') > -1;
    if (num < 2 || num > 1e9) return;
    var t0 = performance.now(); dur = dur || 800;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = Math.round(num * e);
      el.textContent = pre + (comma ? v.toLocaleString('en-IN') : v) + (p < 1 ? '' : dec) + post;
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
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
