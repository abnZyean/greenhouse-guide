// Runs before the website's own script: pass the app's language and theme to the page.
(function () {
  var q = new URLSearchParams(location.search);
  window.GG = { ch: q.get('ch') || 'hero', theme: q.get('theme') || 'light', q: q.get('q') || '', lang: q.get('lang'), a: q.get('a') || '' };
  try { if (GG.lang) localStorage.setItem('gh-lang', GG.lang); } catch (e) {}
  document.documentElement.className = 'theme-' + GG.theme;
})();
