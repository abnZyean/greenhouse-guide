(function () {
  var body = document.body, btn = document.getElementById('langBtn');
  function setLang(l) {
    body.className = 'lang-' + l;
    document.documentElement.lang = l;
    btn.textContent = l === 'en' ? 'বাংলা' : 'English';
    try { localStorage.setItem('gh-lang', l); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('gh-lang'); } catch (e) {}
  setLang(saved || ((navigator.language || '').indexOf('bn') === 0 ? 'bn' : 'en'));
  btn.addEventListener('click', function () { setLang(body.classList.contains('lang-en') ? 'bn' : 'en'); updateCalc(); });

  // Cost estimator: rough BDT per ft2 ranges (materials), from the sample budget table.
  var rates = { bamboo: [62, 117], mix: [80, 150], gi: [110, 210] };
  var labour = [6, 12];
  function fmt(n) { return Math.round(n / 500) * 500; }
  function updateCalc() {
    var L = +document.getElementById('len').value || 0;
    var W = +document.getElementById('wid').value || 0;
    var t = document.getElementById('type').value;
    var lab = document.getElementById('labour').checked;
    var a = L * W, r = rates[t];
    var lo = a * (r[0] + (lab ? labour[0] : 0)), hi = a * (r[1] + (lab ? labour[1] : 0));
    var bn = body.classList.contains('lang-bn');
    var loS = fmt(lo).toLocaleString(bn ? 'bn-BD' : 'en-US'), hiS = fmt(hi).toLocaleString(bn ? 'bn-BD' : 'en-US');
    var aS = a.toLocaleString(bn ? 'bn-BD' : 'en-US');
    document.getElementById('calcOut').innerHTML = bn
      ? 'আয়তন ' + aS + ' বর্গফুট → আনুমানিক খরচ <b>৳ ' + loS + ' – ' + hiS + '</b> (মোটামুটি হিসাব, স্থানীয় দাম যাচাই করুন)'
      : 'Area ' + aS + ' ft² → estimated cost <b>৳ ' + loS + ' – ' + hiS + '</b> (rough estimate; check local prices)';
  }
  ['len', 'wid', 'type', 'labour'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', updateCalc); el.addEventListener('change', updateCalc);
  });
  updateCalc();

  // Checklist persistence
  var boxes = document.querySelectorAll('#checkList input');
  var state = [];
  try { state = JSON.parse(localStorage.getItem('gh-check') || '[]'); } catch (e) {}
  boxes.forEach(function (b, i) {
    b.checked = !!state[i];
    b.addEventListener('change', function () {
      var s = []; boxes.forEach(function (x) { s.push(x.checked); });
      try { localStorage.setItem('gh-check', JSON.stringify(s)); } catch (e) {}
    });
  });
})();

// ---------- scroll UI: chapter reveal, dots, progress, active menu ----------
(function () {
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  var dots = document.getElementById('dots');
  chapters.forEach(function (c, i) {
    var a = document.createElement('a');
    a.href = '#' + c.id;
    var h = c.querySelector('h1[lang="en"], h2[lang="en"]');
    var hb = c.querySelector('h1[lang="bn"], h2[lang="bn"]');
    a.innerHTML = '<span><span lang="en">' + (h ? h.textContent : c.id) + '</span><span lang="bn">' + (hb ? hb.textContent : c.id) + '</span></span>';
    dots.appendChild(a);
  });
  var dotLinks = dots.querySelectorAll('a');
  var menuLinks = document.querySelectorAll('nav.menu a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold: 0.18 });
    chapters.forEach(function (c) { io.observe(c); });
  } else { chapters.forEach(function (c) { c.classList.add('in'); }); }

  var bar = document.querySelector('#progress span');
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    var mid = window.scrollY + window.innerHeight / 2, cur = 0;
    chapters.forEach(function (c, i) { if (c.offsetTop <= mid) cur = i; });
    dotLinks.forEach(function (d, i) { d.classList.toggle('active', i === cur); });
    var id = chapters[cur].id;
    menuLinks.forEach(function (m) { m.classList.toggle('active', m.getAttribute('href') === '#' + id); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // If the 3D scene cannot load (old browser, blocked CDN), fall back to a flat background.
  setTimeout(function () {
    if (!window.__sceneReady) {
      document.body.classList.add('no-webgl');
      document.getElementById('loader').classList.add('done');
    }
  }, 7000);
})();
