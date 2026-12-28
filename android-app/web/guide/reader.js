// Shows one chapter of the website inside the app, offline.
(function () {
  var G = window.GG || { ch: 'hero', theme: 'light', q: '' };
  var body = document.body;
  body.classList.add('app-reader', 'no-webgl', 'theme-' + G.theme);
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  chapters.forEach(function (c) { c.classList.add('in'); c.classList.toggle('show', c.id === G.ch); });
  var loader = document.getElementById('loader'); if (loader) loader.classList.add('done');
  window.scrollTo(0, 0);

  function tell(msg) { try { window.parent.postMessage(msg, '*'); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    e.preventDefault();
    if (href.charAt(0) === '#') {
      var el = href.length > 1 && document.getElementById(href.slice(1)); if (!el) return;
      var ch = el.classList.contains('chapter') ? el : el.closest('.chapter');
      if (!ch) return;
      if (ch === el) tell({ type: 'gg-open', ch: ch.id });
      else if (ch.id === G.ch) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else tell({ type: 'gg-open', ch: ch.id, a: el.id });
      return;
    }
    if (/^https?:/i.test(href)) tell({ type: 'gg-url', url: href });
  });

  // Opened at a place inside the chapter (e.g. the design service box in the budget chapter).
  if (G.a) {
    var go = function (n) { var t = document.getElementById(G.a); if (t && t.offsetParent) t.scrollIntoView({ block: 'start' }); else if (n < 20) setTimeout(function () { go(n + 1); }, 120); };
    setTimeout(function () { go(0); }, 60);
  }

  // Opened from the app's "Get my plan" button: open the website's 3-step plan dialog.
  if (G.act === 'plan') {
    var tries = 0;
    (function openPlan() { var b = document.querySelector('[data-gp-open]'); if (b) b.click(); else if (tries++ < 25) setTimeout(openPlan, 120); })();
  }

  // Search hit: mark the first match and scroll to it.
  if (G.q) {
    var sec = document.getElementById(G.ch), q = G.q.toLowerCase();
    if (sec) {
      var w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var i = n.nodeValue.toLowerCase().indexOf(q);
        if (i < 0 || !n.parentElement || !n.parentElement.offsetParent) continue;
        var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length);
        var m = document.createElement('mark'); m.className = 'gg-hit';
        try { r.surroundContents(m); m.scrollIntoView({ block: 'center' }); } catch (e) {}
        break;
      }
    }
  }
})();

// The app works offline and does not fetch the live forecast, so the planner chapter opens on "This month".
(function () {
  function fix() {
    var tabs = document.querySelectorAll('#plTabs button');
    if (tabs.length < 2) return false;
    tabs[0].style.display = 'none';
    var w = document.getElementById('plWeather'); if (w) w.style.display = 'none';
    tabs[1].click();
    return true;
  }
  var n = 0;
  (function tryFix() { if (!fix() && n++ < 20) setTimeout(tryFix, 150); })();
})();
