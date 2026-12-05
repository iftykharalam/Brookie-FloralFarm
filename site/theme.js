/* Shared by the landing page and the app: light / dark / auto, three bloom colours, language. Runs before paint. */
(function () {
  var d = document.documentElement; d.classList.add('js'); var mq = matchMedia('(prefers-color-scheme: dark)');
  var get = function (k, v) { try { return localStorage.getItem(k) || v; } catch (e) { return v; } };
  var put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
  function apply() {
    d.classList.add('tswap'); clearTimeout(apply._t); apply._t = setTimeout(function () { d.classList.remove('tswap'); }, 450);
    var m = get('brookie.theme', 'auto'), dark = m === 'dark' || (m === 'auto' && mq.matches);
    d.dataset.theme = dark ? 'dark' : 'light'; d.dataset.mode = m; d.dataset.bloom = 'rose';
    var mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = dark ? '#0f070b' : '#6e1b44';
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  if (mq.addEventListener) mq.addEventListener('change', apply);
  addEventListener('storage', apply);
  var ICON = {
    light: solIcon('light'),
    dark: solIcon('dark'),
    auto: solIcon('auto')
  };
  var NAME = { light: 'Light', dark: 'Dark', auto: 'Auto' }, BLOOMS = [['rose', '#b02a62', 'Rose'], ['orchid', '#7b3a98', 'Orchid'], ['coral', '#c8472f', 'Coral']];
  function mount(el, opts) {
    opts = opts || {};
    function draw() {
      var m = get('brookie.theme', 'auto'), b = get('brookie.bloom', 'rose');
      el.innerHTML = (opts.button === false ? '' : '<button class="tbtn" type="button" data-th title="Theme: ' + NAME[m] + '" aria-label="Theme: ' + NAME[m] + '">' + ICON[m] + '</button>') +
        (true ? '' : '<span class="dots">' + BLOOMS.map(function (x) { return '<button type="button" data-bl="' + x[0] + '" class="' + (x[0] === b ? 'on' : '') + '" style="background:' + x[1] + '" title="' + x[2] + '" aria-label="' + x[2] + '"></button>'; }).join('') + '</span>');
    }
    el.classList.add('tc'); draw(); window.addEventListener('brookie-theme', draw);
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-th]'), b = e.target.closest('[data-bl]');
      if (t) { var order = ['light', 'dark', 'auto'], m = get('brookie.theme', 'auto'); put('brookie.theme', order[(order.indexOf(m) + 1) % 3]); }
      if (b) put('brookie.bloom', b.dataset.bl);
      if (t || b) { apply(); draw(); }
    });
  }
  function toggle() { put('brookie.theme', d.dataset.theme === 'dark' ? 'light' : 'dark'); apply(); window.dispatchEvent(new Event('brookie-theme')); }
  window.BrookieTheme = { mount: mount, apply: apply, toggle: toggle };
})();
