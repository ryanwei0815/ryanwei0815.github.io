/* Ryan's Studio client: language, theme, mobile menu, filters, icon lab, UTM on purchase links, local event queue. No network calls. */
(function () {
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* Events: queued locally. No analytics service is configured, so nothing is sent anywhere. */
  window.rsEvents = window.rsEvents || [];
  window.rsTrack = function (name, data) { window.rsEvents.push({ name: name, data: data || {}, t: Date.now() }); };
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (el) window.rsTrack(el.getAttribute('data-track'), { id: el.getAttribute('data-id') || el.getAttribute('data-purchase') || el.getAttribute('data-copy'), page: document.body.dataset.page });
  });
  var page = document.body.dataset.page || '';
  if (/^products\//.test(page)) window.rsTrack('view_product', { page: page });

  /* Language: English default, Chinese on toggle */
  function setLang(l) {
    root.classList.toggle('lang-zh', l === 'zh'); root.classList.toggle('lang-en', l !== 'zh');
    root.lang = l === 'zh' ? 'zh-CN' : 'en'; store.set('rs-lang', l);
  }
  setLang(store.get('rs-lang') || 'en');
  var lb = document.getElementById('lang');
  if (lb) lb.addEventListener('click', function () { setLang(root.classList.contains('lang-zh') ? 'en' : 'zh'); });

  /* Theme: follows the system until the visitor picks one with the header toggle */
  var tb = document.getElementById('theme'), mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function curTheme() { return root.getAttribute('data-theme') || (mq && mq.matches ? 'light' : 'dark'); }
  if (tb) tb.addEventListener('click', function () {
    var t = curTheme() === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', t); store.set('rs-theme', t);
  });

  /* Mobile menu */
  var mb = document.getElementById('menu'), nav = document.getElementById('nav');
  if (mb && nav) {
    mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); } });
  }

  /* UTM: pass incoming utm_* through to purchase links; otherwise label the source as this site and page */
  var q = new URLSearchParams(location.search), utm = {};
  q.forEach(function (v, k) { if (k.indexOf('utm_') === 0) utm[k] = v; });
  document.querySelectorAll('a[data-purchase]').forEach(function (a) {
    try {
      var u = new URL(a.href);
      var params = Object.keys(utm).length ? utm : { utm_source: 'ryans-studio-site', utm_medium: 'referral', utm_campaign: a.getAttribute('data-purchase'), utm_content: page.replace(/\.html$/, '') || 'home' };
      Object.keys(params).forEach(function (k) { u.searchParams.set(k, params[k]); });
      a.href = u.toString();
    } catch (e) {}
  });

  /* Filters (products by category, outputs by type and product) */
  var state = {};
  function applyFilters() {
    var list = document.querySelector('[data-list]'); if (!list) return;
    var items = list.querySelectorAll(list.dataset.list === 'category' ? '[data-category]' : '[data-type]');
    var shown = 0;
    items.forEach(function (it) {
      var ok = true;
      Object.keys(state).forEach(function (key) {
        var v = state[key]; if (v === 'all') return;
        var attr = (it.getAttribute('data-' + key) || '').split(' ');
        if (attr.indexOf(v) === -1) ok = false;
      });
      it.hidden = !ok; if (ok) shown++;
    });
    var empty = document.querySelector('[data-empty]'); if (empty) empty.hidden = shown !== 0;
    var c = document.querySelector('[data-count]');
    if (c) c.textContent = root.classList.contains('lang-zh') ? ('显示 ' + shown + ' 件作品') : ('Showing ' + shown + (shown === 1 ? ' output' : ' outputs'));
  }
  document.querySelectorAll('[data-filter]').forEach(function (g) {
    var key = g.dataset.filter; state[key] = 'all';
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      state[key] = b.dataset.value; applyFilters();
    });
  });
  applyFilters();
  if (lb) lb.addEventListener('click', applyFilters);

  /* Skill switcher (home): tabs with arrow-key support */
  var sw = document.querySelector('[data-switch]');
  if (sw) {
    var tabs = Array.prototype.slice.call(sw.querySelectorAll('[role=tab]'));
    function sel(t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      window.rsTrack('view_product', { id: t.id.replace('tab-', ''), source: 'switcher' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); sel(n);
      });
    });
  }

  /* noslop before/after: show or hide the slop markers */
  var sig = document.getElementById('sigToggle'), cmp = document.getElementById('cmp');
  if (sig && cmp) sig.addEventListener('click', function () {
    var hidden = cmp.classList.toggle('hide-signals'); sig.setAttribute('aria-pressed', String(!hidden));
    sig.querySelector('.en').textContent = hidden ? 'Show slop signals' : 'Hide slop signals';
    sig.querySelector('.zh').textContent = hidden ? '显示 AI 味标注' : '隐藏 AI 味标注';
    window.rsTrack('try_demo', { id: 'noslop-compare' });
  });

  /* Icon lab */
  var grid = document.getElementById('ic-grid');
  if (grid) {
    var data = JSON.parse(document.getElementById('ic-data').textContent);
    var qs = document.getElementById('ic-q'), sz = document.getElementById('ic-s'), sw = document.getElementById('ic-w');
    var so = document.getElementById('ic-s-o'), wo = document.getElementById('ic-w-o'), empty = document.getElementById('ic-empty'), toast = document.getElementById('ic-toast');
    function upd() {
      var s = sz.value, w = sw.value, term = qs.value.trim().toLowerCase(), n = 0;
      so.textContent = s; wo.textContent = w;
      grid.querySelectorAll('li').forEach(function (li) {
        var svg = li.querySelector('svg'); svg.setAttribute('width', s); svg.setAttribute('height', s); svg.setAttribute('stroke-width', w);
        var ok = !term || li.dataset.name.indexOf(term) !== -1; li.hidden = !ok; if (ok) n++;
      });
      empty.hidden = n !== 0;
    }
    [qs, sz, sw].forEach(function (el) { el.addEventListener('input', upd); });
    document.getElementById('ic-replay').addEventListener('click', function () {
      grid.querySelectorAll('svg').forEach(function (s) { s.classList.remove('draw'); void s.getBBox(); s.classList.add('draw'); });
    });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.ic-copy'); if (!b) return;
      var ic = data.find(function (x) { return x.name === b.dataset.copy; });
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + sz.value + '" height="' + sz.value + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw.value + '" stroke-linecap="square" stroke-linejoin="miter">' + ic.d + '</svg>';
      var zh = root.classList.contains('lang-zh');
      function ok() { b.classList.add('done'); toast.textContent = zh ? ('已复制 ' + ic.name + '.svg') : ('Copied ' + ic.name + '.svg'); setTimeout(function () { b.classList.remove('done'); }, 1400); }
      function fail() {
        var ta = document.createElement('textarea'); ta.value = svg; ta.setAttribute('aria-label', 'SVG code'); ta.style.width = '100%'; ta.rows = 4;
        toast.textContent = zh ? '浏览器不允许自动复制，请手动复制下面的代码：' : 'Your browser blocked copying. Select the code below:';
        toast.appendChild(ta); ta.select();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(svg).then(ok, fail); else fail();
    });
    upd();
  }
})();

/* Long Noon card: a small live ruler, drag or use arrow keys */
(function () {
  var r = document.querySelector('.ln-mini-r'); if (!r) return;
  var s = r.querySelector('.ln-mini-s'), lab = r.parentNode.querySelector('.ln-mini-d'), W = 60;
  var now = new Date(), y = now.getFullYear(), m = now.getMonth(), n = new Date(y, m + 1, 0).getDate(), v = now.getDate();
  var zh = function () { return document.documentElement.classList.contains('lang-zh'); };
  for (var d = 1; d <= n; d++) { var b = document.createElement('b'); b.textContent = d; b.dataset.d = d; s.appendChild(b); }
  var B = s.children, x = 0, drag = null, moved = false;
  r.setAttribute('aria-valuemin', 1); r.setAttribute('aria-valuemax', n);
  function pos(px, anim) { s.style.transition = anim ? 'transform .35s cubic-bezier(.2,.8,.2,1)' : 'none'; x = px; s.style.transform = 'translateX(' + px + 'px)'; }
  function at(day) { return r.clientWidth / 2 - (day - .5) * W; }
  function set(day, anim) {
    v = Math.max(1, Math.min(n, day)); pos(at(v), anim);
    for (var i = 0; i < B.length; i++) B[i].classList.toggle('on', i === v - 1);
    var dt = new Date(y, m, v);
    lab.textContent = dt.toLocaleDateString(zh() ? 'zh-CN' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    r.setAttribute('aria-valuenow', v); r.setAttribute('aria-valuetext', lab.textContent);
  }
  function light(cx) { var rb = r.getBoundingClientRect(); for (var i = 0; i < B.length; i++) { var bb = B[i].getBoundingClientRect(); B[i].classList.toggle('lit', cx != null && Math.abs(bb.left + bb.width / 2 - cx) < W * .6 && cx > rb.left && cx < rb.right); } }
  r.addEventListener('pointerdown', function (e) { drag = { x0: e.clientX, p0: x, t: e.target }; moved = false; r.setPointerCapture(e.pointerId); r.classList.add('mv'); });
  r.addEventListener('pointermove', function (e) {
    light(e.clientX);
    if (!drag) return; var dx = e.clientX - drag.x0; if (Math.abs(dx) > 3) moved = true; pos(drag.p0 + dx, false);
  });
  function end(e) {
    if (!drag) return; r.classList.remove('mv');
    if (!moved && drag.t.dataset && drag.t.dataset.d) set(+drag.t.dataset.d, true);
    else set(Math.round((r.clientWidth / 2 - x) / W + .5), true);
    drag = null;
  }
  r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
  r.addEventListener('pointerleave', function () { if (!drag) light(null); });
  r.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (k) { e.preventDefault(); set(v + k, true); } else if (e.key === 'Home') { e.preventDefault(); set(1, true); } else if (e.key === 'End') { e.preventDefault(); set(n, true); }
  });
  window.addEventListener('resize', function () { set(v, false); });
  if (window.MutationObserver) new MutationObserver(function () { set(v, false); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  set(v, false);
})();
