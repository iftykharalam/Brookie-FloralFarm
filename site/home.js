/* Brookie landing: start-up, smooth scroll (Lenis), parallax, cursor glow, count-up. Calm and skipped for Reduce Motion. */
(function () {
  BrookieTheme.mount(document.getElementById('tc'));
  BrookieI18n.init(document.body);
  BrookieFX.reveal('.sec-h,.trio>div,.sdg,.feat>div,.devs>*,.road>div,.cta-s .wrap>*');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
  var nv = document.getElementById('nav'), prog = document.getElementById('prog'), art = document.querySelector('.hero-art'), lenis = null;
  function onScroll() {
    var h = document.documentElement, y = lenis ? lenis.scroll : h.scrollTop;
    nv.classList.toggle('sc', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + (y / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4) + ')';
    if (art && !calm) art.style.setProperty('--sy', Math.min(70, y * .09) + 'px');
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (calm) return;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .085, wheelMultiplier: .95, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    lenis.on('scroll', onScroll);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href');
      var el = id === '#top' ? 0 : document.querySelector(id); if (el === null) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -70, duration: 1.4, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    });
  }
  document.querySelectorAll('.feat>div').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
  if (art && fine) {
    var tx = 0, ty = 0, cx = 0, cy = 0, run = 0;
    addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; if (!run) { run = 1; requestAnimationFrame(loop); } });
    function loop() { cx += (tx - cx) * .07; cy += (ty - cy) * .07; art.style.setProperty('--px', (cx * 16).toFixed(2) + 'px'); art.style.setProperty('--py', (cy * 12).toFixed(2) + 'px'); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = 0; }
  }
  var pv = document.querySelector('.pv');
  if (pv && 'IntersectionObserver' in window) new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { BrookieFX.countAll(pv); io.disconnect(); } }, { threshold: .4 }).observe(pv);
})();

/* phone frame: render the app at a true 390px phone width and scale it to fit the frame */
(function () {
  var f = document.querySelector('.phone iframe'); if (!f) return;
  function fit() {
    var ph = f.parentElement, w = ph.clientWidth - 22, h = ph.clientHeight - 22; if (w <= 0) return;
    var k = w / 390;
    f.style.width = '390px'; f.style.height = (h / k) + 'px'; f.style.transform = 'scale(' + k + ')'; f.style.borderRadius = (36 / k) + 'px';
  }
  fit(); window.addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(f.parentElement);
})();
