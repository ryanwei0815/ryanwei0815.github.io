/* Catalog home: the count strip filters the rows. One filter opens its row into a grid. No network calls. */
(function () {
  var rows = document.getElementById('rows');
  if (!rows) return;
  var btns = Array.prototype.slice.call(document.querySelectorAll('.fbtn'));
  var sections = Array.prototype.slice.call(rows.querySelectorAll('.row'));
  function show(f, scroll) {
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === f)); });
    sections.forEach(function (s) { s.hidden = !(f === 'all' || s.dataset.row === f); });
    rows.classList.toggle('focus', f !== 'all');
    if (scroll) {
      var top = document.getElementById('work').getBoundingClientRect().top + window.scrollY - 66;
      window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (history.replaceState) history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f);
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.f, true); }); });
  var h = location.hash.slice(1);
  if (sections.some(function (s) { return s.dataset.row === h; })) show(h, false);
})();
