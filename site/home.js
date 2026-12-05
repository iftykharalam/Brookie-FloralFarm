/* BloomTracker landing: lilies bloom on load/scroll, lines brighten as they rise, gentle pointer motion. All skipped for Reduce Motion. */
(function () {
  BrookieTheme.mount(document.getElementById('tc'));
  BrookieI18n.init(document.body);
  BrookieFX.reveal('.imp-r,.imp-f,.sec-h,.sdg-g>*,.nums>*,.nums-cta,.rm,.close .wrap>*');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var nv = $('#nav'), prog = $('#prog'), art = $('.hero-art'), lenis = null;

  /* lilies: --b is how open the flower is (0 bud, 1 full bloom) */
  var setB = function (el, v) { el.style.setProperty('--b', v.toFixed(3)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  function bloomTo(el, ms, delay) {
    if (calm) { setB(el, 1); return; }
    var t0 = null;
    setTimeout(function () { requestAnimationFrame(function step(t) { if (t0 === null) t0 = t; var k = clamp((t - t0) / ms, 0, 1); setB(el, ease(k)); if (k < 1) requestAnimationFrame(step); }); }, delay || 0);
  }
  var hero = $('.lily[data-bloom=hero]'); if (hero) bloomTo(hero, 3200, 350);
  $$('.fl[data-bloom=hero]').forEach(function (f, i) { bloomTo(f, 2600, 1500 + i * 380); });
  var mobile = innerWidth <= 900;
  var viewL = $$('.lily[data-bloom=view],.fl[data-bloom=view]');
  if (mobile) { var sl = $('.story-lily'); if (sl) { sl.setAttribute('data-bloom', 'view'); viewL.push(sl); } }
  if (!('IntersectionObserver' in window) || calm) viewL.forEach(function (l) { setB(l, 1); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var l = e.target, i = viewL.indexOf(l); bloomTo(l, 2400, (i % 3) * 220); io.unobserve(l); } }); }, { threshold: .4 });
    viewL.forEach(function (l) { io.observe(l); });
  }

  /* scroll-linked bits */
  var lines = $$('.ln'), steps = $$('.step'), list = $('.steps'), sLily = $('.story-lily'), road = $('.road2'), pend = 0;
  function onScroll() {
    var h = document.documentElement, y = lenis ? lenis.scroll : h.scrollTop, vh = innerHeight;
    nv.classList.toggle('sc', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + (y / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4) + ')';
    if (art && !calm) art.style.setProperty('--sy', Math.min(90, y * .1) + 'px');
    if (calm) return;
    lines.forEach(function (el) { var r = el.getBoundingClientRect(), c = (r.top + r.height / 2) / vh; el.style.setProperty('--o', clamp((.94 - c) / .3, 0, 1).toFixed(3)); });
    if (list && !mobile) {
      var f = innerWidth <= 1100 ? .72 : .5, r = list.getBoundingClientRect(), p = clamp((vh * f - r.top) / r.height, 0, 1);
      if (sLily) { setB(sLily, .3 + .7 * ease(clamp(p * 1.3, 0, 1))); sLily.style.setProperty('--rot', (p * 120).toFixed(1) + 'deg'); }
      var best = 0, bd = 1e9; steps.forEach(function (s, i) { var q = s.getBoundingClientRect(), d = Math.abs(q.top + q.height / 2 - vh * f); if (d < bd) { bd = d; best = i; } });
      steps.forEach(function (s, i) { s.classList.toggle('on', i === best); });
    }
    if (road) { var q = road.getBoundingClientRect(); road.style.setProperty('--p', clamp((vh * .8 - q.top) / (vh * .55), 0, 1).toFixed(3)); }
  }
  function queue() { if (!pend) { pend = 1; requestAnimationFrame(function () { pend = 0; onScroll(); }); } }
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); onScroll();
  if (calm) { steps.forEach(function (s) { s.classList.add('on'); }); return; }

  /* smooth scroll */
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .085, wheelMultiplier: .95, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    lenis.on('scroll', queue);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href');
      var el = id === '#top' ? 0 : $(id); if (el === null) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -70, duration: 1.5, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    });
  }

  if (fine) {
    /* hero follows the pointer a little */
    if (art) {
      var tx = 0, ty = 0, cx = 0, cy = 0, run = 0;
      addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; if (!run) { run = 1; requestAnimationFrame(loop); } });
      var loop = function () { cx += (tx - cx) * .06; cy += (ty - cy) * .06; art.style.setProperty('--px', (cx * -18).toFixed(2) + 'px'); art.style.setProperty('--py', (cy * -14).toFixed(2) + 'px'); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = 0; };
    }
    /* buttons lean toward the cursor */
    $$('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .14).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    /* SDG tile tilts */
    var tile = $('.sdgtile'), tw = $('.tilt');
    if (tile && tw) { tw.addEventListener('pointermove', function (e) { var r = tile.getBoundingClientRect(); tile.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg'); tile.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 14).toFixed(1) + 'deg'); }); tw.addEventListener('pointerleave', function () { tile.style.setProperty('--rx', '0deg'); tile.style.setProperty('--ry', '0deg'); }); }
  }

  /* numbers count up once */
  var nums = $('.nums');
  if (nums && 'IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { BrookieFX.countAll(nums); o.disconnect(); } }, { threshold: .4 }).observe(nums);
})();
