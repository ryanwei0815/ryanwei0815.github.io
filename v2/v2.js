/* Ryan's Studio 2.0: language, UTM on purchase links, hero collage drift, scroll-filled manifesto, sticky steps. No network calls. */
(function () {
  var root = document.documentElement;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function setLang(l) {
    root.classList.toggle('lang-zh', l === 'zh'); root.classList.toggle('lang-en', l !== 'zh');
    root.lang = l === 'zh' ? 'zh-CN' : 'en'; store.set('rs-lang', l);
  }
  setLang(store.get('rs-lang') || 'en');
  var lb = document.getElementById('lang');
  if (lb) lb.addEventListener('click', function () { setLang(root.classList.contains('lang-zh') ? 'en' : 'zh'); fillAll(); });

  var page = document.body.dataset.page || 'v2';
  var q = new URLSearchParams(location.search), utm = {};
  q.forEach(function (v, k) { if (k.indexOf('utm_') === 0) utm[k] = v; });
  document.querySelectorAll('a[data-purchase]').forEach(function (a) {
    try {
      var u = new URL(a.href);
      var p = Object.keys(utm).length ? utm : { utm_source: 'ryans-studio-site', utm_medium: 'referral', utm_campaign: a.getAttribute('data-purchase'), utm_content: page };
      Object.keys(p).forEach(function (k) { u.searchParams.set(k, p[k]); });
      a.href = u.toString();
    } catch (e) {}
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = function () { return window.innerWidth <= 820; };

  /* split manifesto text into words (Latin) and single characters (CJK) */
  document.querySelectorAll('.manifesto').forEach(function (m) {
    var walker = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (t) {
      var parts = t.nodeValue.split(/(\s+|[　-〿一-鿿＀-￯])/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    m.querySelectorAll('.chip').forEach(function (c) { c.classList.add('w'); });
  });

  function fillAll() {
    document.querySelectorAll('.manifesto').forEach(function (m) {
      var words = Array.prototype.filter.call(m.querySelectorAll('.w'), function (w) { return w.offsetParent !== null; });
      if (reduce) { words.forEach(function (w) { w.classList.add('on'); }); return; }
      var r = m.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      p = Math.max(0, Math.min(1, p));
      var k = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < k); });
    });
  }

  var items = Array.prototype.slice.call(document.querySelectorAll('.ci[data-speed]'));
  function drift() {
    if (reduce || narrow()) { items.forEach(function (i) { i.style.transform = ''; }); return; }
    var y = window.scrollY;
    items.forEach(function (i) { i.style.transform = 'translate3d(0,' + (y * parseFloat(i.dataset.speed)).toFixed(1) + 'px,0)'; });
  }

  var tracks = Array.prototype.slice.call(document.querySelectorAll('.steps-track'));
  function steps() {
    tracks.forEach(function (t) {
      var list = t.querySelectorAll('.step'), figs = t.querySelectorAll('.steps-media figure');
      var n = list.length, r = t.getBoundingClientRect(), vh = window.innerHeight;
      var p = (-r.top) / Math.max(1, r.height - vh);
      var idx = Math.max(0, Math.min(n - 1, Math.floor(p * n)));
      list.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
      figs.forEach(function (f, i) { f.classList.toggle('on', i === idx); });
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { drift(); fillAll(); steps(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
