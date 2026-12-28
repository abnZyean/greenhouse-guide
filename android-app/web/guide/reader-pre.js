// Runs before the website's own script: pass the app's language and theme to the page.
(function () {
  var q = new URLSearchParams(location.search);
  window.GG = { ch: q.get('ch') || 'hero', theme: q.get('theme') || 'light', q: q.get('q') || '', lang: q.get('lang'), a: q.get('a') || '' };
  try { if (GG.lang) localStorage.setItem('gh-lang', GG.lang); } catch (e) {}
  document.documentElement.className = 'theme-' + GG.theme;
  GG.act = q.get('do') || '';
  // Printing inside the app goes through the phone's print / save-as-PDF screen.
  var Native = null; try { Native = window.Android || (window.parent && window.parent.Android) || null; } catch (e) {}
  if (Native && Native.printHtml) {
    window.print = function () {
      try { window.dispatchEvent(new Event('beforeprint')); } catch (e) {}
      var doc = document.documentElement.cloneNode(true);
      Array.prototype.forEach.call(doc.querySelectorAll('script'), function (s) { s.remove(); });
      doc.className = 'theme-print';
      Native.printHtml(('<!DOCTYPE html>' + doc.outerHTML).split(location.href.split('#')[0].split('?')[0]).join('abnzyean.github.io/greenhouse-guide/'), document.title || 'Greenhouse plan');
      setTimeout(function () { try { window.dispatchEvent(new Event('afterprint')); } catch (e) {} }, 400);
    };
  }
})();
