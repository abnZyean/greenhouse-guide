(function () {
  var body = document.body, btns = document.querySelectorAll('#langSwitch button');
  var LANGS = ['en', 'bn', 'de'];
  var OPTS = {
    en: ['Bamboo', 'Bamboo + GI pipe', 'Full GI pipe', 'Rooftop net house (GI)'],
    bn: ['বাঁশ', 'বাঁশ + জিআই পাইপ', 'পুরো জিআই পাইপ', 'ছাদের নেট হাউস (জিআই)'],
    de: ['Bambus', 'Bambus + verzinktes Rohr', 'Nur verzinktes Rohr', 'Dach-Netzhaus']
  };
  function setLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    body.classList.remove('lang-en', 'lang-bn', 'lang-de');
    body.classList.add('lang-' + l);
    document.documentElement.lang = l;
    btns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === l); });
    var opts = document.querySelectorAll('#type option');
    opts.forEach(function (o, i) { o.textContent = OPTS[l][i]; });
    try { localStorage.setItem('gh-lang', l); } catch (e) {}
    if (typeof updateCalc === 'function') updateCalc();
  }
  var saved = null;
  try { saved = localStorage.getItem('gh-lang'); } catch (e) {}
  var nav = (navigator.language || '').slice(0, 2);
  btns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });

  // City rooftop / Rural track (English and Bangla)
  function setTrack(t) {
    if (t !== 'city' && t !== 'rural') t = 'rural';
    body.classList.remove('track-city', 'track-rural');
    body.classList.add('track-' + t);
    document.querySelectorAll('[data-track]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-track') === t); });
    var sel = document.getElementById('type');
    if (sel) { sel.value = t === 'city' ? 'roof' : (sel.value === 'roof' ? 'bamboo' : sel.value); }
    var L = document.getElementById('len'), W = document.getElementById('wid');
    if (L && W && t === 'city' && L.value === '25' && W.value === '20') { L.value = 15; W.value = 10; }
    if (L && W && t === 'rural' && L.value === '15' && W.value === '10') { L.value = 25; W.value = 20; }
    try { localStorage.setItem('gh-track', t); } catch (e) {}
    if (typeof updateCalc === 'function') updateCalc();
  }
  document.querySelectorAll('[data-track]').forEach(function (b) { b.addEventListener('click', function () { setTrack(b.getAttribute('data-track')); }); });
  var savedTrack = null;
  try { savedTrack = localStorage.getItem('gh-track'); } catch (e) {}

  // Cost estimator: rough BDT per ft2 ranges (materials), from the sample budget table.
  var rates = { bamboo: [62, 117], mix: [80, 150], gi: [110, 210], roof: [163, 320] };
  var labour = [6, 12];
  function fmt(n) { return Math.round(n / 500) * 500; }
  function updateCalc() {
    var L = +document.getElementById('len').value || 0;
    var W = +document.getElementById('wid').value || 0;
    var t = document.getElementById('type').value;
    var lab = document.getElementById('labour').checked;
    var a = L * W, r = rates[t];
    var lo = a * (r[0] + (lab ? labour[0] : 0)), hi = a * (r[1] + (lab ? labour[1] : 0));
    var l = body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en';
    var loc = { en: 'en-US', bn: 'bn-BD', de: 'de-DE' }[l];
    var loS = fmt(lo).toLocaleString(loc), hiS = fmt(hi).toLocaleString(loc), aS = a.toLocaleString(loc);
    var m2 = (a * 0.0929).toLocaleString(loc, { maximumFractionDigits: 0 });
    document.getElementById('calcOut').innerHTML = {
      bn: 'আয়তন ' + aS + ' বর্গফুট → আনুমানিক খরচ <b>৳ ' + loS + ' – ' + hiS + '</b> (মোটামুটি হিসাব, স্থানীয় দাম যাচাই করুন)',
      de: 'Fläche ' + aS + ' ft² (≈ ' + m2 + ' m²) → geschätzte Kosten <b>৳ ' + loS + ' – ' + hiS + '</b> (grobe Schätzung; lokale Preise prüfen)',
      en: 'Area ' + aS + ' ft² → estimated cost <b>৳ ' + loS + ' – ' + hiS + '</b> (rough estimate; check local prices)'
    }[l];
  }
  ['len', 'wid', 'type', 'labour'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', updateCalc); el.addEventListener('change', updateCalc);
  });
  setLang(saved || (nav === 'bn' ? 'bn' : nav === 'de' ? 'de' : 'en'));
  setTrack(savedTrack || 'rural');

  // Germany calculator (m², €). Rough € per m² ranges incl. kit; extras = foundation, openers, barrel, drip, soil etc.
  var deRates = { foil: [20, 45], alu: [75, 150], glass: [130, 260] };
  var deExtras = [390, 1100];
  function updateCalcDe() {
    var out = document.getElementById('calcOutDe'); if (!out) return;
    var L = +document.getElementById('lenDe').value || 0, W = +document.getElementById('widDe').value || 0;
    var t = document.getElementById('typeDe').value, ex = document.getElementById('extrasDe').checked;
    var a = L * W, r = deRates[t];
    var exLo = ex ? (t === 'foil' ? 80 : deExtras[0]) : 0, exHi = ex ? (t === 'foil' ? 250 : deExtras[1]) : 0;
    var lo = Math.round((a * r[0] + exLo) / 10) * 10, hi = Math.round((a * r[1] + exHi) / 10) * 10;
    var f = function (n) { return n.toLocaleString('de-DE'); };
    out.innerHTML = 'Fläche ' + a.toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' m² → geschätzte Kosten <b>€ ' + f(lo) + ' – ' + f(hi) + '</b> (grobe Schätzung; Angebote vergleichen)';
  }
  ['lenDe', 'widDe', 'typeDe', 'extrasDe'].forEach(function (id) {
    var el = document.getElementById(id); if (!el) return;
    el.addEventListener('input', updateCalcDe); el.addEventListener('change', updateCalcDe);
  });
  updateCalcDe();

  // Germany: area (Stadt / Vorort / Dorf), yard (hinter dem Haus / Vorgarten), season (Winter / Sommer)
  var DE_SIZE = { city: [2, 1.3, 'alu'], sub: [3, 2, 'alu'], vil: [6, 3, 'foil'] };
  function setDe(kind, v, init) {
    var opts = { area: ['city', 'sub', 'vil'], yard: ['back', 'front'], season: ['winter', 'summer'] }[kind];
    var pre = { area: 'de-', yard: 'yard-', season: 'season-' }[kind];
    if (opts.indexOf(v) < 0) v = { area: 'sub', yard: 'back', season: (new Date().getMonth() >= 9 || new Date().getMonth() <= 2) ? 'winter' : 'summer' }[kind];
    opts.forEach(function (o) { body.classList.remove(pre + o); });
    body.classList.add(pre + v);
    document.querySelectorAll('[data-de' + kind + ']').forEach(function (b) {
      var on = b.getAttribute('data-de' + kind) === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
    if (kind === 'area' && !init) {
      var L = document.getElementById('lenDe'), W = document.getElementById('widDe'), T = document.getElementById('typeDe');
      if (L && W && T) { L.value = DE_SIZE[v][0]; W.value = DE_SIZE[v][1]; T.value = DE_SIZE[v][2]; updateCalcDe(); }
    }
    try { localStorage.setItem('gh-de-' + kind, v); } catch (e) {}
  }
  ['area', 'yard', 'season'].forEach(function (k) {
    document.querySelectorAll('[data-de' + k + ']').forEach(function (b) { b.addEventListener('click', function () { setDe(k, b.getAttribute('data-de' + k)); }); });
    var sv = null; try { sv = localStorage.getItem('gh-de-' + k); } catch (e) {}
    setDe(k, sv, true);
  });
  var lsArea = null; try { lsArea = localStorage.getItem('gh-de-area'); } catch (e) {}
  if (lsArea) { var Ls = DE_SIZE[lsArea]; if (Ls) { document.getElementById('lenDe').value = Ls[0]; document.getElementById('widDe').value = Ls[1]; document.getElementById('typeDe').value = Ls[2]; updateCalcDe(); } }

  // Checklist persistence (one saved list per checklist)
  document.querySelectorAll('ul.check').forEach(function (list) {
    var key = list.id === 'checkList' ? 'gh-check' : 'gh-check-' + list.id;
    var boxes = list.querySelectorAll('input');
    var state = [];
    try { state = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    boxes.forEach(function (b, i) {
      b.checked = !!state[i];
      b.addEventListener('change', function () {
        var s = []; boxes.forEach(function (x) { s.push(x.checked); });
        try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) {}
      });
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
    var hd = c.querySelector('h1[lang="de"], h2[lang="de"], [lang="de"] h1, [lang="de"] h2');
    a.innerHTML = '<span><span lang="en">' + (h ? h.textContent : c.id) + '</span><span lang="bn">' + (hb ? hb.textContent : c.id) + '</span><span lang="de">' + (hd ? hd.textContent : c.id) + '</span></span>';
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
