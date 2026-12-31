(function () {
  var body = document.body, btns = document.querySelectorAll('#langSwitch [data-lang]');
  var LANGS = ['en', 'bn', 'de'];
  var OPTS = {
    en: ['Bamboo', 'Bamboo + GI pipe', 'Full GI pipe', 'Rooftop net house (GI)'],
    bn: ['বাঁশ', 'বাঁশ + জিআই পাইপ', 'পুরো জিআই পাইপ', 'ছাদের নেট হাউস (জিআই)'],
    de: ['Bambus', 'Bambus + verzinktes Rohr', 'Nur verzinktes Rohr', 'Dach-Netzhaus']
  };
  // Published pages hold one language each (/, /bn/, /de/; made by tools/build.py) and say so in <html data-page-lang>.
  // Choosing another language there opens that language's page. src/index.html has all three and switches in place.
  var PAGE = document.documentElement.getAttribute('data-page-lang'), ROOT = PAGE && PAGE !== 'en' ? '../' : './';
  function langUrl(l) {
    var q = new URLSearchParams(location.search); q.delete('lang'); q = q.toString();
    return ROOT + (l === 'en' ? '' : l + '/') + (q ? '?' + q : '') + location.hash;
  }
  function setLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    if (PAGE && l !== PAGE) { location.href = langUrl(l); return; }
    body.classList.remove('lang-en', 'lang-bn', 'lang-de');
    body.classList.add('lang-' + l);
    document.documentElement.lang = l;
    if (!PAGE) document.title = { en: 'Low-Budget Greenhouse Guide: plan, costs, build', bn: 'কম খরচে গ্রিনহাউস গাইড: পরিকল্পনা, খরচ, নির্মাণ', de: 'Low-Budget-Gewächshaus: planen, Kosten, bauen' }[l];
    btns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === l); });
    var opts = document.querySelectorAll('#type option');
    opts.forEach(function (o, i) { o.textContent = OPTS[l][i]; });
    try { localStorage.setItem('gh-lang', l); } catch (e) {}
    if (typeof updateCalc === 'function') updateCalc();
  }
  var saved = null;
  try { saved = localStorage.getItem('gh-lang'); } catch (e) {}
  var nav = (navigator.language || '').slice(0, 2);
  btns.forEach(function (b) { b.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // links on the published pages: let "open in new tab" work
    e.preventDefault();
    try { localStorage.setItem('gh-lang-pick', b.getAttribute('data-lang')); } catch (e) {}
    setLang(b.getAttribute('data-lang'));
  }); });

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

  // Cost estimator: BDT per ft2 ranges taken from the sample budget tables, so the calculator and the
  // tables give the same totals. Rural (bamboo) table: 500 ft2, materials 33,500-61,000, labour 3,000-6,000.
  // Rooftop table: 150 ft2, materials 24,500-48,000, labour 2,000-4,000. Prices last checked Dec 2026.
  var rates = { bamboo: [67, 122], mix: [85, 155], gi: [115, 215], roof: [24500 / 150, 48000 / 150] };
  var labourBy = { bamboo: [6, 12], mix: [6, 12], gi: [6, 12], roof: [2000 / 150, 4000 / 150] };
  function fmt(n) { return Math.round(n / 500) * 500; }
  function updateCalc() {
    var L = +document.getElementById('len').value || 0;
    var W = +document.getElementById('wid').value || 0;
    var t = document.getElementById('type').value;
    var lab = document.getElementById('labour').checked;
    var a = L * W, r = rates[t];
    var labour = labourBy[t];
    var lo = a * (r[0] + (lab ? labour[0] : 0)), hi = a * (r[1] + (lab ? labour[1] : 0));
    var l = body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en';
    var loc = { en: 'en-US', bn: 'bn-BD', de: 'de-DE' }[l];
    var loS = fmt(lo).toLocaleString(loc), hiS = fmt(hi).toLocaleString(loc), aS = a.toLocaleString(loc);
    (window.__ghCost = window.__ghCost || {}).bd = [lo, hi]; document.dispatchEvent(new Event('gh-cost'));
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
  // ?lang=bn|de|en in a shared link wins over the saved choice (search engines and Facebook groups get the right language)
  var urlLang = null; try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (LANGS.indexOf(urlLang) < 0) urlLang = null;
  if (PAGE) {
    // An old ?lang= link, or a direct visit (typed, bookmark, home-screen icon) to the main address, opens the reader's own
    // language. A visitor who comes from a search result or a link always stays on the page they chose.
    var pick = null; try { pick = localStorage.getItem('gh-lang-pick'); } catch (e) {}
    var own = pick || (nav === 'bn' || nav === 'de' ? nav : 'en');
    var want = urlLang || (PAGE === 'en' && !document.referrer && !location.hash && !/[?&]gsbook=/.test(location.search) ? own : PAGE);
    if (want !== PAGE) location.replace(langUrl(want));
    setLang(PAGE);
  } else setLang(urlLang || saved || (nav === 'bn' ? 'bn' : nav === 'de' ? 'de' : 'en'));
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
    (window.__ghCost = window.__ghCost || {}).de = [lo, hi]; document.dispatchEvent(new Event('gh-cost'));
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
  if (lsArea) { var Ls = DE_SIZE[lsArea]; if (Ls && document.getElementById('lenDe')) { document.getElementById('lenDe').value = Ls[0]; document.getElementById('widDe').value = Ls[1]; document.getElementById('typeDe').value = Ls[2]; updateCalcDe(); } }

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
  // The text never waits for the 3D: lift the loading screen early and let the scene appear behind the page.
  setTimeout(function () { document.getElementById('loader').classList.add('done'); }, 600);
})();

// ---------- graphic layout: icons, steppers, charts, cards (works on the existing text in every language) ----------
(function () {
  var body = document.body;
  function svg(p, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>'; }
  var ICON = {
    why: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    plan: '<path d="M12 21s-6-5.4-6-10.5a6 6 0 0 1 12 0C18 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    structure: '<path d="M3 20h18M5 20V10.5L12 4l7 6.5V20M9 20v-5.5h6V20"/>',
    details: '<path d="M3 17L17 3l4 4L7 21H3z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>',
    climate: '<path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
    soil: '<path d="M3 15h18M3 19h18M12 15V9"/><path d="M12 9c0-3 2-5 5-5 0 3-2 5-5 5zM12 11.5C12 9 10.3 7.5 8 7.5c0 2.3 1.6 4 4 4z"/>',
    crops: '<path d="M12 21V11"/><path d="M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14.5c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
    pests: '<path d="M8 10a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0z"/><path d="M12 10v8M8 12.5H4.5M19.5 12.5H16M8.4 16.5L5.5 18.5M15.6 16.5l2.9 2M9.5 6.6L8 4M14.5 6.6L16 4"/>',
    budget: '<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7"/><path d="M9 13.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/>',
    timeline: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.5h3"/>',
    checklist: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8 12.2l2.8 2.8L16.2 9"/>',
    faq: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 17v.2"/>',
    resources: '<path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5 2.5 2.5 0 0 0 6.5 23H20"/><path d="M8 7.5h8M8 11h5"/>',
    hot: '<path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
    wet: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
    cold: '<path d="M12 2v20M4 7l16 10M20 7L4 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    bug: '<path d="M8 10a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0z"/><path d="M12 10v8M8 12.5H4.5M19.5 12.5H16M9.5 6.6L8 4M14.5 6.6L16 4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  var chapters = document.querySelectorAll('section.chapter[id]');
  var total = 0; chapters.forEach(function (s) { if (s.id !== 'hero' && s.querySelector('.kicker')) total++; });

  function num(x) {
    var bn = String(x).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; });
    return '<span lang="en">' + x + '</span><span lang="de">' + x + '</span><span lang="bn">' + bn + '</span>';
  }
  // 1. Chapter badges in place of the plain "[01]" kicker
  chapters.forEach(function (sec) {
    var k = sec.querySelector('.panel > .kicker'); if (!k) return;
    var n = (k.textContent.match(/\d+/) || [''])[0];
    sec.classList.add('gx');
    k.classList.add('kbadge');
    k.innerHTML = '<span class="kico">' + svg(ICON[sec.id] || ICON.why) + '</span><span class="knum">' + num(n) + '</span><span class="kof">/ ' + num((total < 10 ? '0' : '') + total) + '</span><span class="kline"></span>';
  });

  // split "<b>Label:</b> text" into a title and a body
  function leadB(li) {
    var n = li.firstChild;
    while (n && n.nodeType === 3 && !n.textContent.trim()) n = n.nextSibling;
    if (!n || n.nodeType !== 1 || !/^(B|STRONG)$/.test(n.tagName)) return null;
    return n;
  }
  function split(li, hc, bc) {
    var b = leadB(li); if (!b) return false;
    if (!b.children.length) b.textContent = b.textContent.replace(/\s*[:：.]\s*$/, '');
    var h = document.createElement('span'); h.className = hc;
    var t = document.createElement('span'); t.className = bc;
    li.insertBefore(h, b); h.appendChild(b);
    while (h.nextSibling) t.appendChild(h.nextSibling);
    if (t.firstChild && t.firstChild.nodeType === 3) t.firstChild.textContent = t.firstChild.textContent.replace(/^\s+/, '');
    li.appendChild(t);
    return true;
  }

  // 2. Numbered steps become a stepper; the timeline gets a rail with time chips
  document.querySelectorAll('ol.steps').forEach(function (ol) {
    var lis = ol.querySelectorAll(':scope > li'), c = 0;
    lis.forEach(function (li) { if (split(li, 'st-h', 'st-b')) c++; });
    if (c) ol.classList.add('has-h');
    if (ol.closest('#timeline')) ol.classList.add('tl');
  });

  // 3. Lists that start each item with a bold label become key tiles
  document.querySelectorAll('.panel ul:not(.check):not(.callouts)').forEach(function (ul) {
    if (ul.closest('#resources')) return;
    var lis = ul.querySelectorAll(':scope > li'), c = 0;
    lis.forEach(function (li) { if (leadB(li)) c++; });
    if (lis.length < 1 || c < Math.max(1, lis.length * 0.5)) return;
    lis.forEach(function (li) { if (!split(li, 'kv-h', 'kv-b')) li.classList.add('kv-plain'); });
    ul.classList.add('kv');
    var len = 0; lis.forEach(function (li) { len += li.textContent.length; });
    if (len / lis.length > 120) ul.classList.add('kv-1');
    if (ul.closest('#pests')) {
      ul.classList.add('kv-cards');
      lis.forEach(function (li) { var h = li.querySelector('.kv-h'); if (h) h.insertAdjacentHTML('afterbegin', '<span class="kvi">' + svg(ICON.bug) + '</span>'); });
    }
  });

  // 4. Climate tables: problem -> fix cards with an icon for the kind of problem
  document.querySelectorAll('#climate table').forEach(function (t) {
    t.classList.add('pf');
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      var c = tr.cells; if (c.length < 2) return;
      var s = c[0].textContent.toLowerCase(), k = 'hot';
      if (/humid|fung|schimmel|pilz|আর্দ্র|ছত্রাক/.test(s)) k = 'wet';
      else if (/storm|wind|sturm|schnee|ঝড়|বাতাস/.test(s)) k = 'wind';
      else if (/cold|frost|kalt|ঠান্ডা|শীত/.test(s)) k = 'cold';
      tr.classList.add('pf-' + k);
      c[0].insertAdjacentHTML('afterbegin', '<span class="pfi">' + svg(ICON[k]) + '</span>');
      c[1].insertAdjacentHTML('afterbegin', '<span class="pfa">' + svg(ICON.arrow) + '</span>');
    });
  });

  // month parsing for season strips (English and German month names)
  var MON = [/^jan/, /^feb/, /^(mär|mar)/, /^apr/, /^(mai|may)/, /^jun/, /^jul/, /^aug/, /^sep/, /^(okt|oct)/, /^nov/, /^(dez|dec)/];
  function months(txt) {
    var s = txt.toLowerCase();
    if (/year-round|ganzjährig/.test(s)) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    var toks = s.match(/[a-zäöü]+|[–-]/g) || [], found = [];
    toks.forEach(function (w) {
      if (w === '–' || w === '-') { found.push('-'); return; }
      for (var i = 0; i < 12; i++) if (MON[i].test(w) && w.length >= 3) { found.push(i); return; }
    });
    var nums = found.filter(function (x) { return x !== '-'; });
    if (nums.length === 2 && found.indexOf('-') > 0) {
      var out = [], a = nums[0], b = nums[1];
      for (var j = a; ; j = (j + 1) % 12) { out.push(j); if (j === b || out.length > 12) break; }
      return out;
    }
    return null;
  }
  var INIT = {
    en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    bn: ['জা', 'ফে', 'মা', 'এ', 'মে', 'জু', 'জু', 'আ', 'সে', 'অ', 'ন', 'ডি']
  };
  function strip(on, multi) {
    var cells = '';
    for (var i = 0; i < 12; i++) cells += '<i' + (on.indexOf(i) >= 0 ? ' class="on"' : '') + '></i>';
    var lab = function (arr, lang) { return '<span class="ms-l"' + (lang ? ' lang="' + lang + '"' : '') + '>' + arr.map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</span>'; };
    return '<span class="mstrip" aria-hidden="true"><span class="ms-c">' + cells + '</span>' + (multi ? lab(INIT.en, 'en') + lab(INIT.bn, 'bn') : lab(INIT.en)) + '</span>';
  }
  function rangeOf(txt) {
    var m = txt.replace(/\s/g, '').match(/(\d[\d.,]*)(?:[–-](\d[\d.,]*))?/);
    if (!m) return null;
    var f = function (x) { return +x.replace(/[.,]/g, ''); };
    var a = f(m[1]), b = m[2] ? f(m[2]) : a;
    return isNaN(a) ? null : [a, b];
  }

  // 5. Crops: each row becomes a card with a season strip and a days-to-harvest bar
  document.querySelectorAll('#crops table').forEach(function (t) {
    var ths = t.querySelectorAll('thead th, tr:first-child th');
    if (!ths.length) return;
    var multi = !!t.querySelector('[lang="bn"]');
    var dayCol = -1, monCol = -1;
    ths.forEach(function (th, i) {
      var s = (th.getAttribute('data-en') || th.textContent).toLowerCase();
      if (/days|tage/.test(s)) dayCol = i;
      else if (/season|ernte/.test(s)) monCol = i;
    });
    var rows = Array.prototype.filter.call(t.querySelectorAll('tr'), function (tr) { return tr.cells.length && tr.cells[0].tagName === 'TD'; });
    var max = 0;
    if (dayCol >= 0) rows.forEach(function (tr) { var r = rangeOf(tr.cells[dayCol].getAttribute('data-en') || tr.cells[dayCol].textContent); if (r) max = Math.max(max, r[1]); });
    max = Math.ceil(max / 15) * 15;
    t.classList.add('tcards', 'crop-cards');
    rows.forEach(function (tr) {
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        if (i === 0) { td.classList.add('tc-title'); td.insertAdjacentHTML('afterbegin', '<span class="tci">' + svg(ICON.crops) + '</span>'); return; }
        if (i === tr.cells.length - 1 && i > 2) { td.classList.add('tc-note'); return; }
        td.classList.add('tc-field');
        var lab = '<span class="tc-l">' + ths[i].innerHTML + '</span>';
        if (i === monCol) {
          var src = td.querySelector('[lang="en"]') || td;
          var on = months(td.getAttribute('data-en') || src.textContent);
          td.insertAdjacentHTML('beforeend', on ? strip(on, multi) : '');
        }
        if (i === dayCol && max) {
          var r = rangeOf(td.getAttribute('data-en') || td.textContent);
          if (r) td.insertAdjacentHTML('beforeend', '<span class="rbar" title="' + r[0] + '–' + r[1] + '"><i style="left:' + (r[0] / max * 100).toFixed(1) + '%;width:' + Math.max(2, (r[1] - r[0]) / max * 100).toFixed(1) + '%"></i><em>0</em><em>' + max + '</em></span>');
        }
        td.insertAdjacentHTML('afterbegin', lab);
      });
    });
  });

  // 6. Budget: a range bar and a share of the total on every cost line, and a headline total
  document.querySelectorAll('#budget table').forEach(function (t) {
    var head = t.querySelector('tr'); if (!head) return;
    var col = -1; Array.prototype.forEach.call(head.cells, function (c, i) { if (c.classList.contains('num')) col = i; });
    if (col < 0) return;
    var rows = [], max = 0, sum = 0, totalRow = null;
    t.querySelectorAll('tr').forEach(function (tr) {
      if (tr === head || tr.cells.length <= col) return;
      var r = rangeOf(tr.cells[col].textContent); if (!r) return;
      if (tr.cells[0].tagName === 'TH') { totalRow = { tr: tr, r: r }; return; }
      rows.push({ tr: tr, r: r }); max = Math.max(max, r[1]); sum += (r[0] + r[1]) / 2;
    });
    if (!rows.length) return;
    t.classList.add('bud');
    rows.forEach(function (o) {
      var share = Math.round((o.r[0] + o.r[1]) / 2 / sum * 100);
      var td = o.tr.cells[col];
      td.insertAdjacentHTML('beforeend', '<span class="rbar cost" title="≈ ' + share + ' %"><i style="left:' + (o.r[0] / max * 100).toFixed(1) + '%;width:' + Math.max(2, (o.r[1] - o.r[0]) / max * 100).toFixed(1) + '%"></i></span><span class="share">≈ ' + share + ' %</span>');
    });
    if (totalRow) {
      var cur = /€/.test(head.textContent) ? '€' : '৳';
      var tile = document.createElement('div');
      tile.className = 'bud-total';
      tile.innerHTML = '<span class="bt-ico">' + svg(ICON.budget) + '</span><span class="bt-l">' + totalRow.tr.cells[0].innerHTML + '</span><b class="bt-v">' + cur + ' ' + totalRow.tr.cells[col].textContent.trim() + '</b>';
      var wrap = t.closest('.table-wrap') || t;
      wrap.parentNode.insertBefore(tile, wrap);
      // the tile follows the table's own visibility (language / track)
      if (wrap.classList.contains('not-de')) tile.classList.add('not-de');
    }
  });

  // 7. Checklists: a progress bar on every list
  function lang() { return body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en'; }
  var progs = [];
  document.querySelectorAll('ul.check').forEach(function (ul) {
    var li = document.createElement('li');
    li.className = 'cprog'; li.setAttribute('role', 'status');
    li.innerHTML = '<span class="cp-ico">' + svg(ICON.checklist) + '</span><span class="cp-bar"><i></i></span><span class="cp-n"></span>';
    ul.insertBefore(li, ul.firstChild);
    var boxes = ul.querySelectorAll('input[type=checkbox]');
    function upd() {
      var d = 0; boxes.forEach(function (b) { if (b.checked) d++; });
      var loc = { en: 'en-US', bn: 'bn-BD', de: 'de-DE' }[lang()];
      li.querySelector('i').style.width = (boxes.length ? d / boxes.length * 100 : 0) + '%';
      li.querySelector('.cp-n').textContent = d.toLocaleString(loc) + ' / ' + boxes.length.toLocaleString(loc);
      li.classList.toggle('done', d === boxes.length && d > 0);
    }
    ul.addEventListener('change', upd); progs.push(upd); upd();
  });
  document.querySelectorAll('#langSwitch [data-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { progs.forEach(function (f) { f(); }); }, 0); }); });

  // 8. Resources: link cards with the website name
  document.querySelectorAll('#resources ul').forEach(function (ul) {
    ul.classList.add('links');
    ul.querySelectorAll('a[href]').forEach(function (a) {
      var host = ''; try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) {}
      a.insertAdjacentHTML('beforeend', '<span class="lk-host">' + host + '</span><span class="lk-ext">' + svg(ICON.ext) + '</span>');
    });
  });
})();

// ---------- v26: search and tools, chapter navigation, read aloud, planner (weather, this month, 2027 to 2029), offline ----------
(function () {
  var body = document.body, root = document.documentElement;
  function lang() { return body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en'; }
  function ctx() { return lang() === 'de' ? 'de' : 'bd'; }
  function track() { return body.classList.contains('track-city') ? 'city' : 'rural'; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function loc() { return { en: 'en-GB', bn: 'bn-BD', de: 'de-DE' }[lang()]; }
  function nf(x, d) { return Number(x).toLocaleString(loc(), { maximumFractionDigits: d || 0 }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }

  var T = {
    search_ph: { en: 'Search the guide…', bn: 'গাইডে খুঁজুন…', de: 'Im Leitfaden suchen …' },
    no_hits: { en: 'Nothing found. Try another word.', bn: 'কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে দেখুন।', de: 'Nichts gefunden. Bitte ein anderes Wort versuchen.' },
    close: { en: 'Close', bn: 'বন্ধ করুন', de: 'Schließen' },
    text_size: { en: 'Text size', bn: 'লেখার আকার', de: 'Schriftgröße' },
    view: { en: '3D view', bn: '৩ডি দৃশ্য', de: '3D-Ansicht' },
    day: { en: 'Day', bn: 'দিন', de: 'Tag' }, night: { en: 'Night', bn: 'রাত', de: 'Nacht' },
    night_on: { en: 'Switch to night view', bn: 'রাতের দৃশ্য দেখুন', de: 'Nachtansicht einschalten' },
    night_off: { en: 'Switch to day view', bn: 'দিনের দৃশ্য দেখুন', de: 'Tagansicht einschalten' },
    quality: { en: '3D quality', bn: '৩ডি মান', de: '3D-Qualität' },
    page: { en: 'Page', bn: 'পেজ', de: 'Seite' },
    p_lite: { en: '⚡ Light', bn: '⚡ হালকা', de: '⚡ Leicht' }, p_3d: { en: '3D', bn: '৩ডি', de: '3D' },
    q_auto: { en: 'Auto', bn: 'অটো', de: 'Auto' }, q_low: { en: 'Light', bn: 'হালকা', de: 'Leicht' }, q_high: { en: 'High', bn: 'উচ্চ', de: 'Hoch' },
    read: { en: 'Read this chapter aloud', bn: 'এই অধ্যায় পড়ে শোনান', de: 'Kapitel vorlesen' },
    read_stop: { en: 'Stop reading', bn: 'পড়া থামান', de: 'Vorlesen stoppen' },
    no_voice: { en: 'This device has no voice for this language.', bn: 'এই ডিভাইসে এই ভাষার কণ্ঠ নেই।', de: 'Auf diesem Gerät gibt es keine Stimme für diese Sprache.' },
    share: { en: 'Share', bn: 'শেয়ার', de: 'Teilen' },
    print: { en: 'Print / save PDF', bn: 'প্রিন্ট / পিডিএফ', de: 'Drucken / PDF' },
    install: { en: 'Install as app', bn: 'অ্যাপ হিসেবে ইনস্টল', de: 'Als App installieren' },
    copied: { en: 'Link copied', bn: 'লিংক কপি হয়েছে', de: 'Link kopiert' },
    hint: { en: 'Keys: ← → change chapter, / opens search. The guide also works offline after the first visit.', bn: 'কি-বোর্ড: ← → দিয়ে অধ্যায় বদলান, / দিয়ে খুঁজুন। প্রথমবার খোলার পর গাইডটি ইন্টারনেট ছাড়াও চলে।', de: 'Tasten: ← → wechseln das Kapitel, / öffnet die Suche. Nach dem ersten Besuch funktioniert der Leitfaden auch offline.' },
    back: { en: 'Back', bn: 'আগের', de: 'Zurück' }, next: { en: 'Next', bn: 'পরের', de: 'Weiter' },
    tab_wx: { en: '7-day weather', bn: '৭ দিনের আবহাওয়া', de: '7-Tage-Wetter' },
    tab_month: { en: 'This month', bn: 'এই মাস', de: 'Dieser Monat' },
    tab_years: { en: '2027–2029', bn: '২০২৭–২০২৯', de: '2027–2029' },
    place: { en: 'Place', bn: 'জায়গা', de: 'Ort' },
    my_loc: { en: 'Use my location', bn: 'আমার অবস্থান ব্যবহার করুন', de: 'Meinen Standort verwenden' },
    mine: { en: 'My location', bn: 'আমার অবস্থান', de: 'Mein Standort' },
    loading: { en: 'Loading the forecast…', bn: 'পূর্বাভাস আনা হচ্ছে…', de: 'Vorhersage wird geladen …' },
    wx_fail: { en: 'The forecast could not be loaded. Check the internet connection and try again.', bn: 'পূর্বাভাস আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', de: 'Die Vorhersage konnte nicht geladen werden. Bitte die Internetverbindung prüfen und erneut versuchen.' },
    retry: { en: 'Try again', bn: 'আবার চেষ্টা করুন', de: 'Erneut versuchen' },
    loc_denied: { en: 'Your location was not shared. Pick a place from the list instead.', bn: 'অবস্থান পাওয়া যায়নি। তালিকা থেকে একটি জায়গা বেছে নিন।', de: 'Der Standort wurde nicht freigegeben. Bitte einen Ort aus der Liste wählen.' },
    todo: { en: 'What to do in the greenhouse', bn: 'গ্রিনহাউসে কী করবেন', de: 'Was im Gewächshaus zu tun ist' },
    saved_fc: { en: 'Saved forecast from {t}', bn: '{t}-এর সংরক্ষিত পূর্বাভাস', de: 'Gespeicherte Vorhersage vom {t}' },
    updated: { en: 'Updated {t}', bn: 'হালনাগাদ: {t}', de: 'Stand: {t}' },
    adv_frost: { en: '<b>Frost</b> on {d} (down to {v} °C). Close vents and door in the evening, cover young plants with fleece, and switch on a frost guard for tender plants.', bn: '<b>তীব্র ঠান্ডা</b> {d} ({v} °সে পর্যন্ত)। সন্ধ্যায় ভেন্ট ও দরজা বন্ধ করুন, চারা কাপড় বা পলিথিন দিয়ে ঢেকে দিন।', de: '<b>Frost</b> am {d} (bis {v} °C). Fenster und Tür abends schließen, Jungpflanzen mit Vlies abdecken, Frostwächter für empfindliche Pflanzen einschalten.' },
    adv_cold: { en: '<b>Cold nights</b> on {d} (about {v} °C). Lower the side curtains in the evening and open them by 10 am.', bn: '<b>ঠান্ডা রাত</b> {d} (প্রায় {v} °সে)। সন্ধ্যায় পাশের পর্দা নামিয়ে দিন, সকাল ১০টার মধ্যে খুলে দিন।', de: '<b>Kalte Nächte</b> am {d} (etwa {v} °C). Abends schließen und wärmeliebende Pflanzen mit Vlies schützen.' },
    adv_heat: { en: '<b>Heat</b> on {d} (up to {v} °C outside). It gets much hotter inside: open the ridge vent, door and side curtains, put up the shade net, and water early in the morning.', bn: '<b>খুব গরম</b> {d} (বাইরে {v} °সে পর্যন্ত)। ভেতরে আরও গরম হবে: চূড়ার ভেন্ট, দরজা ও পাশের পর্দা খুলে দিন, শেড নেট টানান, ভোরে পানি দিন।', de: '<b>Hitze</b> am {d} (außen bis {v} °C). Innen wird es deutlich heißer: Dachfenster und Tür öffnen, schattieren, früh morgens gießen.' },
    adv_wind: { en: '<b>Strong gusts</b> on {d} (up to {v} km/h). Check anchors and ties, close the door and vents, and tie down loose film.', bn: '<b>জোরে দমকা বাতাস</b> {d} ({v} কিমি/ঘণ্টা পর্যন্ত)। খুঁটি ও বাঁধন দেখে নিন, দরজা ও ভেন্ট বন্ধ রাখুন, ঢিলা পলিথিন বেঁধে দিন।', de: '<b>Starke Böen</b> am {d} (bis {v} km/h). Verankerung prüfen, Tür und Fenster schließen, lose Folie sichern.' },
    adv_rain: { en: '<b>Heavy rain</b> on {d} (up to {v} mm in a day). Clear gutters and drains, and keep pots and bags out of standing water.', bn: '<b>ভারী বৃষ্টি</b> {d} (দিনে {v} মিমি পর্যন্ত)। নালা ও ড্রেন পরিষ্কার রাখুন, টব ও ব্যাগ জমা পানি থেকে সরিয়ে রাখুন।', de: '<b>Starkregen</b> am {d} (bis {v} mm am Tag). Regenrinne und Abläufe frei machen, Töpfe nicht im Wasser stehen lassen.' },
    adv_snow: { en: '<b>Snow</b> on {d}. Brush wet snow off the roof so it does not press in the film or thin panels.', bn: '<b>তুষারপাত</b> {d}। ছাদ থেকে ভেজা তুষার ঝেড়ে ফেলুন, যাতে পলিথিন বা পাতলা শিট দেবে না যায়।', de: '<b>Schneefall</b> am {d}. Nassen Schnee vom Dach kehren, damit Folie und dünne Platten nicht eingedrückt werden.' },
    adv_ok: { en: 'No frost, heat, storm or heavy rain in the next 7 days. Normal care: air the greenhouse every day and check for pests once a week.', bn: 'আগামী ৭ দিনে তীব্র ঠান্ডা, গরম, ঝড় বা ভারী বৃষ্টি নেই। স্বাভাবিক যত্ন নিন: প্রতিদিন বাতাস চলাচল করান, সপ্তাহে একবার পোকা দেখুন।', de: 'In den nächsten 7 Tagen kein Frost, keine Hitze, kein Sturm und kein Starkregen. Normale Pflege: täglich lüften und einmal pro Woche auf Schädlinge prüfen.' },
    wx_note: { en: 'Forecast data: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0). The advice uses simple rules of thumb and is not an official warning. Official warnings: {w}.', bn: 'পূর্বাভাসের তথ্য: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)। পরামর্শগুলো সাধারণ নিয়ম অনুযায়ী, সরকারি সতর্কবার্তা নয়। সরকারি সতর্কবার্তা: {w}।', de: 'Vorhersagedaten: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0). Die Hinweise folgen einfachen Faustregeln und sind keine amtliche Warnung. Amtliche Warnungen: {w}.' },
    loc_note: { en: '“Use my location” sends your rough position to Open-Meteo to fetch the forecast. Your choice is saved only in this browser.', bn: '“আমার অবস্থান” দিলে পূর্বাভাস আনার জন্য আপনার মোটামুটি অবস্থান Open-Meteo-তে পাঠানো হয়। আপনার পছন্দ শুধু এই ব্রাউজারে থাকে।', de: '„Meinen Standort verwenden“ sendet Ihre ungefähre Position an Open-Meteo, um die Vorhersage abzurufen. Die Auswahl wird nur in diesem Browser gespeichert.' },
    m_in: { en: 'In season inside the greenhouse', bn: 'এই মাসে গ্রিনহাউসে লাগানোর উপযুক্ত', de: 'Jetzt säen oder pflanzen' },
    m_harv: { en: 'Harvest now', bn: 'এখন তোলার সময়', de: 'Jetzt ernten' },
    m_watch: { en: 'Watch out for', bn: 'খেয়াল রাখুন', de: 'Darauf achten' },
    m_days: { en: 'first harvest after about {v} days', bn: 'প্রায় {v} দিনে প্রথম ফসল', de: 'erste Ernte nach etwa {v} Tagen' },
    m_none: { en: 'Nothing new to sow or plant this month.', bn: 'এই মাসে নতুন কিছু লাগানোর নেই।', de: 'In diesem Monat nichts Neues zu säen oder zu pflanzen.' },
    m_hnone: { en: 'No harvest listed for this month.', bn: 'এই মাসে তোলার কিছু তালিকায় নেই।', de: 'Für diesen Monat steht keine Ernte im Kalender.' },
    m_note: { en: 'Taken from the crop table in this guide. Timing is a general guide; check local varieties with your Upazila Agriculture Officer.', bn: 'এই গাইডের ফসল তালিকা থেকে নেওয়া। সময় একটি সাধারণ ধারণা; স্থানীয় জাতের জন্য উপজেলা কৃষি কর্মকর্তার সঙ্গে কথা বলুন।', de: 'Aus dem Pflanzkalender dieses Leitfadens. Zeiten sind Richtwerte für mittlere Lagen: in kalten Lagen 1–2 Wochen später, im Rheintal früher.' },
    m_now: { en: 'Go to this month', bn: 'এই মাসে ফিরুন', de: 'Zum aktuellen Monat' },
    m_prev: { en: 'Previous month', bn: 'আগের মাস', de: 'Vorheriger Monat' }, m_next: { en: 'Next month', bn: 'পরের মাস', de: 'Nächster Monat' },
    y_intro: { en: 'A simple three-year plan if you build in 2027. Move each crop group to the next bed every year so the soil does not tire.', bn: '২০২৭ সালে বানালে তিন বছরের একটি সহজ পরিকল্পনা। প্রতি বছর ফসলের দল পরের বেডে সরান, তাতে মাটি ভালো থাকে।', de: 'Ein einfacher Drei-Jahres-Plan, wenn Sie 2027 bauen. Jede Kulturgruppe wandert jedes Jahr ein Beet weiter, damit der Boden nicht „müde“ wird.' },
    y_year: { en: 'Year', bn: 'বছর', de: 'Jahr' }, y_care: { en: 'Upkeep', bn: 'রক্ষণাবেক্ষণ', de: 'Pflege und Wartung' },
    bed: { en: 'Bed', bn: 'বেড', de: 'Beet' },
    y_bags: { en: 'On a rooftop with grow bags: instead of moving beds, give tomato, chilli and capsicum fresh or rested potting mix each year.', bn: 'ছাদে গ্রো ব্যাগ হলে: বেড বদলের বদলে প্রতি বছর টমেটো, মরিচ ও ক্যাপসিকামের জন্য নতুন বা বিশ্রাম দেওয়া মাটি নিন।', de: '' },
    p_title: { en: 'Budget in a later year', bn: 'পরের বছরের বাজেট', de: 'Budget in einem späteren Jahr' },
    p_text: { en: 'The costs in this guide are estimates from the end of 2026. Enter the yearly price rise you expect.', bn: 'এই গাইডের খরচ ২০২৬ সালের শেষের আনুমানিক হিসাব। বছরে দাম কত শতাংশ বাড়বে বলে মনে করেন, লিখুন।', de: 'Die Kosten in diesem Leitfaden sind Schätzungen von Ende 2026. Tragen Sie die jährliche Preissteigerung ein, mit der Sie rechnen.' },
    p_rate: { en: 'Yearly price rise (%)', bn: 'বছরে দাম বৃদ্ধি (%)', de: 'Preissteigerung pro Jahr (%)' },
    p_out: { en: 'Your calculator estimate for {y}: <b>{c} {lo} – {hi}</b>', bn: '{y} সালের আনুমানিক খরচ: <b>{c} {lo} – {hi}</b>', de: 'Ihre Rechner-Schätzung für {y}: <b>{c} {lo} – {hi}</b>' },
    p_hint: { en: 'Uses the size and type set in the Budget calculator.', bn: 'বাজেট ক্যালকুলেটরে দেওয়া আকার ও ধরন অনুযায়ী।', de: 'Nutzt Größe und Bauart aus dem Budget-Rechner.' }
  };
  function t(k, v) {
    var e = T[k], s = e ? (e[lang()] || e.en) : k;
    if (v) for (var n in v) s = s.split('{' + n + '}').join(v[n]);
    return s;
  }

  // ----- chapters, next/back links, arrow keys -----
  var chapters = Array.prototype.slice.call(document.querySelectorAll('section.chapter[id]'));
  function titleSpans(c) {
    var out = '';
    ['en', 'bn', 'de'].forEach(function (l) {
      var h = c.querySelector('h1[lang="' + l + '"], h2[lang="' + l + '"], [lang="' + l + '"] > h1, [lang="' + l + '"] > h2');
      out += '<span lang="' + l + '">' + esc(h ? h.textContent.replace(/^[^:：]{0,14}[:：]\s*/, '') : c.id) + '</span>';
    });
    return out;
  }
  function word(k) { return '<span lang="en">' + T[k].en + '</span><span lang="bn">' + T[k].bn + '</span><span lang="de">' + T[k].de + '</span>'; }
  chapters.forEach(function (c, i) {
    if (c.id === 'hero') return;
    var p = c.querySelector('.panel'), nav = document.createElement('nav');
    nav.className = 'pn'; nav.setAttribute('aria-label', 'Chapter');
    var prev = chapters[i - 1], next = chapters[i + 1];
    nav.innerHTML = (prev ? '<a class="pn-b" href="#' + (prev.id === 'hero' ? '' : prev.id) + '"><i>←</i><small>' + word('back') + '</small><b>' + titleSpans(prev) + '</b></a>' : '<span></span>') +
      (next ? '<a class="pn-n" href="#' + next.id + '"><small>' + word('next') + '</small><b>' + titleSpans(next) + '</b><i>→</i></a>' : '<span></span>');
    p.appendChild(nav);
  });
  function curIndex() {
    var mid = window.scrollY + window.innerHeight / 2, cur = 0;
    chapters.forEach(function (c, i) { if (c.offsetTop <= mid) cur = i; });
    return cur;
  }
  function go(i) { i = Math.max(0, Math.min(chapters.length - 1, i)); if (i === 0) window.scrollTo({ top: 0 }); else chapters[i].scrollIntoView(); }
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || body.classList.contains('exploring')) return;
    var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'select' || tag === 'textarea';
    if (e.key === 'Escape') { closeSheet(); return; }
    if (typing) return;
    if (e.key === 'ArrowRight') { go(curIndex() + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(curIndex() - 1); e.preventDefault(); }
    else if (e.key === '/') { openSheet(); e.preventDefault(); }
  });

  // ----- toast -----
  var toastEl = $('toast'), toastT = 0;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }

  // ----- text size, night view, 3D quality -----
  var FS = ['100%', '112.5%', '125%'];
  function setFs(i) { i = Math.max(0, Math.min(2, +i || 0)); root.style.fontSize = i ? FS[i] : ''; store('gh-fs', String(i)); return i; }
  var fs = setFs(store('gh-fs'));
  var nightBtn = document.createElement('button');
  nightBtn.id = 'nightBtn'; nightBtn.type = 'button';
  nightBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></g></svg>';
  $('exploreBtn').insertAdjacentElement('beforebegin', nightBtn);
  function setNight(on) {
    body.classList.toggle('night', !!on);
    nightBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    nightBtn.setAttribute('aria-label', t(on ? 'night_off' : 'night_on')); nightBtn.title = t(on ? 'night_off' : 'night_on');
    syncSheet();
  }
  nightBtn.addEventListener('click', function () { setNight(!body.classList.contains('night')); });

  // ----- read aloud -----
  var speaking = false, synth = window.speechSynthesis;
  function blocks(scope) {
    var els = scope.querySelectorAll('h1, h2, h3, h4, p, li, td, th, summary, .calc-out, .wx-adv li');
    return Array.prototype.filter.call(els, function (el) {
      return el.offsetParent !== null && !el.closest('.pn') && !el.closest('.pl-tabs') && !el.querySelector('p, li, td, h3, h4');
    });
  }
  function readAloud() {
    if (!synth) return;
    if (speaking) { synth.cancel(); speaking = false; syncSheet(); return; }
    var l = { en: 'en', bn: 'bn', de: 'de' }[lang()], voices = synth.getVoices();
    var v = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(l) === 0; })[0];
    if (voices.length && !v) { toast(t('no_voice')); return; }
    var parts = blocks(chapters[curIndex()].querySelector('.panel')).map(function (el) { return el.innerText.replace(/\s+/g, ' ').trim(); }).filter(function (s) { return s.length > 1; });
    if (!parts.length) return;
    synth.cancel(); speaking = true;
    parts.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p);
      u.lang = v ? v.lang : { en: 'en-GB', bn: 'bn-BD', de: 'de-DE' }[lang()]; if (v) u.voice = v; u.rate = .95;
      if (i === parts.length - 1) u.onend = u.onerror = function () { speaking = false; syncSheet(); };
      synth.speak(u);
    });
    syncSheet(); closeSheet();
  }
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });

  // ----- search and tools sheet -----
  var sheet = $('toolSheet'), toolsBtn = $('toolsBtn'), installEvt = null;
  function seg(k, opts, cur) {
    return '<div class="seg" data-k="' + k + '" role="group">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function renderSheet() {
    var q = sheet.querySelector('#tsQ'), keep = q ? q.value : '';
    sheet.setAttribute('aria-label', toolsBtn.textContent.trim());
    sheet.innerHTML =
      '<div class="ts-head"><input id="tsQ" type="search" autocomplete="off" placeholder="' + esc(t('search_ph')) + '" aria-label="' + esc(t('search_ph')) + '"/><button type="button" class="ts-x" aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<ul id="tsHits" hidden></ul>' +
      '<div class="ts-row"><span>' + t('text_size') + '</span>' + seg('fs', [[0, '<span style="font-size:.85em">A</span>'], [1, 'A'], [2, '<span style="font-size:1.2em">A</span>']], fs) + '</div>' +
      '<div class="ts-row"><span>' + t('page') + '</span>' + seg('lite', [['', t('q_auto')], ['1', t('p_lite')], ['0', t('p_3d')]], store('gh-lite') || '') + '</div>' +
      (body.classList.contains('lite') ? '' : '<div class="ts-row"><span>' + t('view') + '</span>' + seg('night', [[0, '☀ ' + t('day')], [1, '☾ ' + t('night')]], body.classList.contains('night') ? 1 : 0) + '</div>' +
      '<div class="ts-row"><span>' + t('quality') + '</span>' + seg('gfx', [['', t('q_auto')], ['low', t('q_low')], ['high', t('q_high')]], store('gh-gfx') || '') + '</div>') +
      '<div class="ts-acts">' +
      (synth ? '<button type="button" id="tsRead">' + (speaking ? '■ ' + t('read_stop') : '🔊 ' + t('read')) + '</button>' : '') +
      '<button type="button" id="tsShare">' + t('share') + '</button><button type="button" id="tsPrint">' + t('print') + '</button>' +
      '<button type="button" id="tsInstall"' + (installEvt ? '' : ' hidden') + '>' + t('install') + '</button></div>' +
      '<p class="ts-hint">' + t('hint') + '</p>';
    sheet.querySelector('#tsQ').value = keep;
    if (keep) search(keep);
  }
  function syncSheet() { if (!sheet.hidden) renderSheet(); }
  function openSheet() { renderSheet(); sheet.hidden = false; toolsBtn.setAttribute('aria-expanded', 'true'); body.classList.add('sheet-open'); var q = sheet.querySelector('#tsQ'); if (q && window.innerWidth > 860) q.focus(); }
  function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; toolsBtn.setAttribute('aria-expanded', 'false'); body.classList.remove('sheet-open'); }
  toolsBtn.addEventListener('click', function () { if (sheet.hidden) openSheet(); else closeSheet(); });
  document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !toolsBtn.contains(e.target)) closeSheet(); });
  function search(q) {
    var list = sheet.querySelector('#tsHits'); q = q.trim().toLowerCase();
    if (q.length < 2) { list.hidden = true; list.innerHTML = ''; return; }
    var hits = [];
    blocks(document.querySelector('main')).some(function (el) {
      var txt = el.innerText.replace(/\s+/g, ' ').trim(), at = txt.toLowerCase().indexOf(q);
      if (at < 0) return false;
      hits.push({ el: el, txt: txt, at: at });
      return hits.length >= 14;
    });
    list.hidden = false;
    if (!hits.length) { list.innerHTML = '<li class="none">' + t('no_hits') + '</li>'; return; }
    list.innerHTML = hits.map(function (h, i) {
      var sec = h.el.closest('section.chapter'), head = sec ? sec.querySelector('h1, h2') : null, title = '';
      if (sec) Array.prototype.some.call(sec.querySelectorAll('h1, h2'), function (x) { if (x.offsetParent !== null) { title = x.innerText; return true; } return false; });
      var a = Math.max(0, h.at - 34), b = Math.min(h.txt.length, h.at + q.length + 60);
      var snip = (a ? '…' : '') + esc(h.txt.slice(a, h.at)) + '<mark>' + esc(h.txt.slice(h.at, h.at + q.length)) + '</mark>' + esc(h.txt.slice(h.at + q.length, b)) + (b < h.txt.length ? '…' : '');
      return '<li><button type="button" data-i="' + i + '"><small>' + esc(title) + '</small><span>' + snip + '</span></button></li>';
    }).join('');
    list._hits = hits;
  }
  sheet.addEventListener('input', function (e) { if (e.target.id === 'tsQ') search(e.target.value); });
  sheet.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ts-x')) { closeSheet(); toolsBtn.focus(); return; }
    var hitList = b.closest('#tsHits');
    if (hitList) {
      var h = hitList._hits[+b.getAttribute('data-i')]; closeSheet();
      var d = h.el.closest('details'); if (d) d.open = true;
      h.el.scrollIntoView({ block: 'center' }); h.el.classList.add('hit'); setTimeout(function () { h.el.classList.remove('hit'); }, 2800);
      return;
    }
    var sg = b.closest('.seg');
    if (sg) {
      var k = sg.getAttribute('data-k'), v = b.getAttribute('data-v');
      if (k === 'fs') { fs = setFs(v); renderSheet(); }
      else if (k === 'night') setNight(v === '1');
      else if (k === 'gfx') { store('gh-gfx', v || null); location.reload(); }
      else if (k === 'lite') { store('gh-lite', v || null); location.reload(); }
      return;
    }
    if (b.id === 'tsRead') readAloud();
    else if (b.id === 'tsPrint') { closeSheet(); window.print(); }
    else if (b.id === 'tsShare') {
      var url = location.href.split('#')[0].split('?')[0] + (root.hasAttribute('data-page-lang') ? '' : '?lang=' + lang());   // shared link opens in the same language
      if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast(t('copied')); });
    }
    else if (b.id === 'tsInstall' && installEvt) { installEvt.prompt(); installEvt = null; b.hidden = true; }
  });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; syncSheet(); });

  // ----- planner: data -----
  var PLACES = {
    bd: [['Dhaka', 'ঢাকা', 23.81, 90.41], ['Chattogram', 'চট্টগ্রাম', 22.36, 91.78], ['Rajshahi', 'রাজশাহী', 24.37, 88.6], ['Khulna', 'খুলনা', 22.85, 89.54], ['Sylhet', 'সিলেট', 24.89, 91.87], ['Rangpur', 'রংপুর', 25.74, 89.25], ['Barishal', 'বরিশাল', 22.7, 90.35], ['Mymensingh', 'ময়মনসিংহ', 24.75, 90.41]],
    de: [['Berlin', '', 52.52, 13.41], ['Hamburg', '', 53.55, 9.99], ['München', '', 48.14, 11.58], ['Köln', '', 50.94, 6.96], ['Frankfurt am Main', '', 50.11, 8.68], ['Stuttgart', '', 48.78, 9.18], ['Leipzig', '', 51.34, 12.37], ['Nürnberg', '', 49.45, 11.08], ['Hannover', '', 52.37, 9.73], ['Freiburg', '', 47.99, 7.85]]
  };
  var ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  // from the crop tables of this guide (months are 0 = January)
  var CROPS = {
    bd: [
      { en: 'Seedlings (all vegetables)', bn: 'চারা (সব সবজি)', on: ALL, days: '20–35' },
      { en: 'Summer tomato', bn: 'গ্রীষ্মকালীন টমেটো', on: [3, 4, 5, 6], days: '60–75' },
      { en: 'Cucumber', bn: 'শসা', on: [1, 2, 3, 4, 5, 6, 7, 8, 9], days: '35–45' },
      { en: 'Capsicum (bell pepper)', bn: 'ক্যাপসিকাম', on: [9, 10, 11, 0, 1], days: '70–90' },
      { en: 'Leafy greens, lettuce, coriander', bn: 'শাক, লেটুস, ধনেপাতা', on: ALL, days: '25–45' },
      { en: 'Chilli', bn: 'মরিচ', on: ALL, days: '60–75' }
    ],
    de: [
      { de: 'Tomate, Paprika, Chili: Anzucht auf der Fensterbank', on: [1, 2], harv: [] },
      { de: 'Radieschen, Pflücksalat, Kohlrabi', on: [1, 2], harv: [3, 4, 5] },
      { de: 'Tomaten (ab Mitte April/Anfang Mai pflanzen)', on: [3, 4], harv: [6, 7, 8, 9] },
      { de: 'Gurken', on: [4, 5], harv: [5, 6, 7, 8] },
      { de: 'Paprika, Chili, Aubergine', on: [4, 5], harv: [7, 8, 9] },
      { de: 'Melone, Basilikum (ab Mitte Mai)', on: [4, 5], harv: [6, 7, 8] },
      { de: 'Feldsalat, Spinat, Winterportulak', on: [8, 9], harv: [10, 11, 0, 1, 2] },
      { de: 'Asia-Salate (Ernte 4–8 Wochen nach der Saat)', on: [8, 9, 1], harv: [] }
    ]
  };
  var WATCH = {
    bd: [
      { on: [2, 3, 4, 5], en: 'Hot months: put a 35–50% shade net over the roof, open the ridge vent and side curtains, mist the paths at midday.', bn: 'গরমের মাস: ছাদের ওপর ৩৫–৫০% শেড নেট দিন, চূড়ার ভেন্ট ও পাশের পর্দা খুলে রাখুন, দুপুরে হাঁটার পথে পানি ছিটান।' },
      { on: [2, 3, 4], en: 'Kalbaishakhi storms: tie criss-cross ropes over the plastic, roll down the sides and close up when BMD gives a warning.', bn: 'কালবৈশাখী: পলিথিনের ওপর আড়াআড়ি দড়ি বাঁধুন, পাশ নামিয়ে দিন এবং আবহাওয়া অধিদপ্তরের সতর্কবার্তা পেলে সব বন্ধ করুন।' },
      { on: [5, 6, 7, 8], en: 'Monsoon: water in the morning only, use drip instead of overhead watering, prune lower leaves and keep plants wide apart against fungus.', bn: 'বর্ষা: শুধু সকালে পানি দিন, ওপর থেকে না দিয়ে ড্রিপ ব্যবহার করুন, নিচের পাতা ছেঁটে দিন ও গাছ ফাঁকা রাখুন, তাতে ছত্রাক কম হয়।' },
      { on: [11, 0], en: 'Cold nights (mainly in the north): lower the plastic curtains in the evening and open them by 10 am.', bn: 'ঠান্ডা রাত (বিশেষ করে উত্তরে): সন্ধ্যায় পলিথিনের পর্দা নামিয়ে দিন, সকাল ১০টার মধ্যে খুলে দিন।' },
      { on: [9, 10, 1], en: 'Mild weather: air the greenhouse every day and check the yellow sticky traps once a week.', bn: 'আরামদায়ক আবহাওয়া: প্রতিদিন বাতাস চলাচল করান এবং সপ্তাহে একবার হলুদ আঠালো ফাঁদ দেখুন।' }
    ],
    de: [
      { on: [10, 11, 0, 1, 2], de: 'Frost und Schnee: Frostwächter für empfindliche Pflanzen, Vlies bereithalten, nassen Schnee vom Dach kehren.' },
      { on: [9, 10, 11, 0, 1, 2, 3], de: 'Kübelpflanzen (Zitrus, Oleander) überwintern im Gewächshaus: nur mit Frostwächter, trocken halten.' },
      { on: [3, 4], de: 'Spätfrost bis Mitte Mai („Eisheilige“): Vlies über die Pflanzen legen, bei Frostwarnung den Frostwächter einschalten.' },
      { on: [5, 6, 7], de: 'Überhitzung: an sonnigen Tagen schnell über 40 °C. Dachfenster und Tür öffnen, schattieren, morgens gießen.' },
      { on: [8, 9], de: 'Herbststürme: Verankerung prüfen. Jetzt Wintersalate säen.' }
    ]
  };
  var GROUPS = [
    { en: 'Tomato, chilli, capsicum', bn: 'টমেটো, মরিচ, ক্যাপসিকাম', de: 'Tomate, Paprika, Chili, Aubergine' },
    { en: 'Cucumber', bn: 'শসা', de: 'Gurke, Melone' },
    { en: 'Leafy greens, lettuce, coriander', bn: 'শাক, লেটুস, ধনেপাতা', de: 'Salate, Spinat, Radieschen, Kohlrabi' }
  ];
  var CARE = {
    rural: [
      { en: 'Build and first crops. Check the ties after every storm. Shade net up from March to June.', bn: 'তৈরি ও প্রথম ফসল। প্রতিটি ঝড়ের পর বাঁধন দেখুন। মার্চ থেকে জুন শেড নেট লাগান।' },
      { en: 'Check bamboo posts and ties. Check the UV film: good film usually lasts 2–3 years.', bn: 'বাঁশের খুঁটি ও বাঁধন দেখুন। ইউভি পলিথিন দেখুন: ভালো পলিথিন সাধারণত ২–৩ বছর টেকে।' },
      { en: 'Plan to replace bamboo (every 2–3 years) and worn UV film. Check your budget against current prices.', bn: 'বাঁশ (২–৩ বছর পরপর) ও নষ্ট ইউভি পলিথিন বদলানোর পরিকল্পনা করুন। এখনকার দামে বাজেট মিলিয়ে নিন।' }
    ],
    city: [
      { en: 'Build and first crops. Check fixings after every storm. Shade net up from March to June.', bn: 'তৈরি ও প্রথম ফসল। প্রতিটি ঝড়ের পর বাঁধন ও ফিটিং দেখুন। মার্চ থেকে জুন শেড নেট লাগান।' },
      { en: 'Check that roof drains are clear and the waterproofing under the pots is sound. Check the UV film: good film usually lasts 2–3 years.', bn: 'ছাদের ড্রেন পরিষ্কার আছে কি না এবং টবের নিচের ওয়াটারপ্রুফিং ঠিক আছে কি না দেখুন। ইউভি পলিথিন দেখুন: ভালো পলিথিন সাধারণত ২–৩ বছর টেকে।' },
      { en: 'Plan to replace worn UV film. Check your budget against current prices.', bn: 'নষ্ট ইউভি পলিথিন বদলানোর পরিকল্পনা করুন। এখনকার দামে বাজেট মিলিয়ে নিন।' }
    ],
    de: [
      { de: 'Aufbau und erste Saison. Tomaten nicht jedes Jahr am selben Platz anbauen.' },
      { de: 'Verankerung vor den Herbststürmen prüfen.' },
      { de: 'Folie prüfen: Gewächshausfolie hält etwa 3–5 Jahre. Ab 2030 einplanen: obere 20 cm Erde austauschen oder Gründüngung säen (alle 3–4 Jahre), Bodenprobe (alle 4–5 Jahre).' }
    ]
  };

  // ----- planner: tabs -----
  var tabsEl = $('plTabs'), panes = { wx: $('plWeather'), month: $('plMonth'), years: $('plYears') }, tab = 'wx';
  function renderTabs() {
    tabsEl.innerHTML = [['wx', 'tab_wx'], ['month', 'tab_month'], ['years', 'tab_years']].map(function (x) {
      return '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '"' + (tab === x[0] ? ' class="on"' : '') + '>' + t(x[1]) + '</button>';
    }).join('');
    for (var k in panes) panes[k].hidden = k !== tab;
  }
  tabsEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; tab = b.getAttribute('data-tab'); renderTabs(); });

  // ----- planner: 7-day weather advice (Open-Meteo, no key) -----
  var wx = { state: 'idle', data: null, time: 0, err: '' };
  function place() {
    var c = ctx(), saved = null;
    try { saved = JSON.parse(store('gh-place-' + c) || 'null'); } catch (e) {}
    if (saved && saved.mine) return { mine: true, lat: saved.lat, lon: saved.lon, key: 'mine' };
    var list = PLACES[c], i = saved && saved.i < list.length ? saved.i : 0;
    return { i: i, lat: list[i][2], lon: list[i][3], key: c + i };
  }
  function ICON(code) { return code === 0 ? '☀' : code <= 2 ? '⛅' : code === 3 ? '☁' : code <= 48 ? '🌫' : code <= 67 ? '🌧' : code <= 77 ? '❄' : code <= 82 ? '🌦' : code <= 86 ? '🌨' : '⛈'; }
  function loadWx(force) {
    var p = place(), cached = null;
    try { cached = JSON.parse(store('gh-wx') || 'null'); } catch (e) {}
    if (cached && cached.key === p.key) { wx.data = cached.data; wx.time = cached.time; wx.state = 'ok'; }
    else { wx.data = null; wx.state = 'loading'; }
    renderWx();
    if (!force && wx.data && Date.now() - wx.time < 3 * 3600e3) return;
    if (!window.fetch) { if (!wx.data) { wx.state = 'fail'; renderWx(); } return; }
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + p.lat + '&longitude=' + p.lon + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max&timezone=auto&forecast_days=7';
    fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      if (!j.daily || !j.daily.time) throw new Error('shape');
      if (place().key !== p.key) return;
      wx.data = j.daily; wx.time = Date.now(); wx.state = 'ok';
      store('gh-wx', JSON.stringify({ key: p.key, time: wx.time, data: wx.data }));
      renderWx();
    }).catch(function () { if (place().key !== p.key) return; wx.state = wx.data ? 'ok' : 'fail'; renderWx(); });
  }
  function dayName(s, long) { return new Date(s + 'T12:00:00').toLocaleDateString(loc(), { weekday: long ? 'short' : 'short', day: long ? 'numeric' : undefined }); }
  function advice(d) {
    var c = ctx(), out = [], n = d.time.length;
    function rule(key, test, val, pick) {
      var days = [], ext = null;
      for (var i = 0; i < n; i++) if (test(i)) { days.push(dayName(d.time[i])); var v = val ? val(i) : 0; ext = ext === null ? v : pick(ext, v); }
      if (days.length) out.push({ k: key, html: t('adv_' + key, { d: days.join(', '), v: nf(ext) }) });
    }
    var frost = function (i) { return d.temperature_2m_min[i] <= 2; };
    rule('frost', frost, function (i) { return d.temperature_2m_min[i]; }, Math.min);
    if (c === 'bd') rule('cold', function (i) { return !frost(i) && d.temperature_2m_min[i] <= 10; }, function (i) { return d.temperature_2m_min[i]; }, Math.min);
    rule('heat', function (i) { return d.temperature_2m_max[i] >= (c === 'bd' ? 34 : 26); }, function (i) { return d.temperature_2m_max[i]; }, Math.max);
    rule('wind', function (i) { return d.wind_gusts_10m_max[i] >= 55; }, function (i) { return d.wind_gusts_10m_max[i]; }, Math.max);
    rule('rain', function (i) { return d.precipitation_sum[i] >= (c === 'bd' ? 50 : 25); }, function (i) { return d.precipitation_sum[i]; }, Math.max);
    rule('snow', function (i) { var w = d.weather_code[i]; return (w >= 71 && w <= 77) || w === 85 || w === 86; });
    if (!out.length) out.push({ k: 'ok', html: t('adv_ok') });
    return out;
  }
  function renderWx() {
    var c = ctx(), p = place(), el = panes.wx, list = PLACES[c];
    var opts = list.map(function (x, i) { return '<option value="' + i + '"' + (!p.mine && p.i === i ? ' selected' : '') + '>' + esc(lang() === 'bn' && x[1] ? x[1] : x[0]) + '</option>'; }).join('') + (p.mine ? '<option value="mine" selected>' + t('mine') + '</option>' : '');
    var html = '<div class="wx-bar"><label><span>' + t('place') + '</span><select id="wxPlace">' + opts + '</select></label>' + (navigator.geolocation ? '<button type="button" id="wxMine">📍 ' + t('my_loc') + '</button>' : '') + '</div>';
    if (wx.err) html += '<p class="wx-msg">' + t(wx.err) + '</p>';
    if (wx.state === 'loading') html += '<p class="wx-msg" role="status">' + t('loading') + '</p>';
    else if (wx.state === 'fail') html += '<p class="wx-msg" role="alert">' + t('wx_fail') + ' <button type="button" id="wxRetry">' + t('retry') + '</button></p>';
    else if (wx.data) {
      var d = wx.data, unitT = '°', mm = lang() === 'bn' ? 'মিমি' : 'mm', kmh = lang() === 'bn' ? 'কিমি/ঘ' : 'km/h';
      html += '<div class="wx-days">' + d.time.map(function (s, i) {
        var hot = d.temperature_2m_max[i] >= (c === 'bd' ? 34 : 26), cold = d.temperature_2m_min[i] <= (c === 'bd' ? 10 : 2), wind = d.wind_gusts_10m_max[i] >= 55, wet = d.precipitation_sum[i] >= (c === 'bd' ? 50 : 25);
        return '<div class="wx-d' + (hot ? ' hot' : '') + (cold ? ' cold' : '') + (wind || wet ? ' warn' : '') + '"><b>' + dayName(s, true) + '</b><span class="wx-i" aria-hidden="true">' + ICON(d.weather_code[i]) + '</span>' +
          '<span class="wx-t"><b>' + nf(d.temperature_2m_max[i]) + unitT + '</b> ' + nf(d.temperature_2m_min[i]) + unitT + '</span>' +
          '<span class="wx-r">' + nf(d.precipitation_sum[i]) + ' ' + mm + '</span><span class="wx-g">' + nf(d.wind_gusts_10m_max[i]) + ' ' + kmh + '</span></div>';
      }).join('') + '</div>';
      html += '<h3>' + t('todo') + '</h3><ul class="wx-adv">' + advice(d).map(function (a) { return '<li class="a-' + a.k + '">' + a.html + '</li>'; }).join('') + '</ul>';
      var stale = Date.now() - wx.time > 6 * 3600e3, when = new Date(wx.time).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      html += '<p class="wx-when">' + t(stale ? 'saved_fc' : 'updated', { t: when }) + '</p>';
    }
    var warn = c === 'de' ? '<a href="https://www.dwd.de/DE/service/dwd-apps/dwdapps_node.html" target="_blank" rel="noopener">DWD WarnWetter</a>' : '<a href="http://www.bmd.gov.bd/" target="_blank" rel="noopener">BMD</a>, <a href="https://www.bamis.gov.bd/" target="_blank" rel="noopener">BAMIS</a>';
    html += '<p class="pl-note">' + t('wx_note', { w: warn }) + ' ' + t('loc_note') + '</p>';
    el.innerHTML = html;
  }
  panes.wx.addEventListener('change', function (e) {
    if (e.target.id !== 'wxPlace' || e.target.value === 'mine') return;
    wx.err = ''; store('gh-place-' + ctx(), JSON.stringify({ i: +e.target.value })); loadWx(true);
  });
  panes.wx.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'wxRetry') { loadWx(true); return; }
    if (b.id !== 'wxMine') return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      wx.err = ''; store('gh-place-' + ctx(), JSON.stringify({ mine: true, lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 })); loadWx(true);
    }, function () { wx.err = 'loc_denied'; renderWx(); }, { timeout: 12000, maximumAge: 3600e3 });
  });

  // ----- planner: this month -----
  var now = new Date(), view = { y: now.getFullYear(), m: now.getMonth() };
  function renderMonth() {
    var c = ctx(), l = lang(), m = view.m, title = new Date(view.y, m, 1).toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
    var isNow = view.y === now.getFullYear() && m === now.getMonth();
    var html = '<div class="mo-bar"><button type="button" data-step="-1" aria-label="' + esc(t('m_prev')) + '">‹</button><b aria-live="polite">' + title + '</b><button type="button" data-step="1" aria-label="' + esc(t('m_next')) + '">›</button>' + (isNow ? '' : '<button type="button" data-step="0" class="mo-now">' + t('m_now') + '</button>') + '</div>';
    var on = CROPS[c].filter(function (x) { return x.on.indexOf(m) >= 0; });
    html += '<div class="mo-grid"><div class="mo-card"><h3>🌱 ' + t('m_in') + '</h3>' + (on.length ? '<ul>' + on.map(function (x) { return '<li><b>' + (x[l] || x.en || x.de) + '</b>' + (x.days ? '<small>' + t('m_days', { v: l === 'bn' ? x.days.replace(/\d/g, function (dg) { return '০১২৩৪৫৬৭৮৯'[dg]; }) : x.days }) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : '<p>' + t('m_none') + '</p>') + '</div>';
    if (c === 'de') {
      var hv = CROPS.de.filter(function (x) { return x.harv.indexOf(m) >= 0; });
      html += '<div class="mo-card"><h3>🧺 ' + t('m_harv') + '</h3>' + (hv.length ? '<ul>' + hv.map(function (x) { return '<li><b>' + x.de.replace(/\s*\(.*\)$/, '') + '</b></li>'; }).join('') + '</ul>' : '<p>' + t('m_hnone') + '</p>') + '</div>';
    }
    var w = WATCH[c].filter(function (x) { return x.on.indexOf(m) >= 0; });
    html += '<div class="mo-card warn"><h3>⚠ ' + t('m_watch') + '</h3><ul>' + w.map(function (x) { return '<li>' + (x[l] || x.en || x.de) + '</li>'; }).join('') + '</ul></div></div>';
    html += '<p class="pl-note">' + t('m_note') + '</p>';
    panes.month.innerHTML = html;
  }
  panes.month.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-step]'); if (!b) return;
    var s = +b.getAttribute('data-step');
    if (!s) { view.y = now.getFullYear(); view.m = now.getMonth(); }
    else { var d = new Date(view.y, view.m + s, 1); view.y = d.getFullYear(); view.m = d.getMonth(); }
    renderMonth();
    var f = panes.month.querySelector('button[data-step="' + s + '"]') || panes.month.querySelector('button'); if (f) f.focus();
  });

  // ----- planner: 2027 to 2029 -----
  var rate = '';
  function yearNum(y) { return lang() === 'bn' ? String(y).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : y; }
  function renderYears() {
    var c = ctx(), l = lang(), care = c === 'de' ? CARE.de : CARE[track()], beds = l === 'bn' ? ['ক', 'খ', 'গ'] : ['A', 'B', 'C'];
    var html = '<p>' + t('y_intro') + '</p><div class="table-wrap"><table class="yr"><thead><tr><th>' + t('y_year') + '</th>' + beds.map(function (b) { return '<th>' + t('bed') + ' ' + b + '</th>'; }).join('') + '<th>' + t('y_care') + '</th></tr></thead><tbody>';
    [2027, 2028, 2029].forEach(function (y, i) {
      html += '<tr><th scope="row">' + yearNum(y) + '</th>' + [0, 1, 2].map(function (b) { var g = GROUPS[(b + i) % 3]; return '<td class="g' + ((b + i) % 3) + '" data-l="' + t('bed') + ' ' + beds[b] + '">' + g[l] + '</td>'; }).join('') + '<td class="care" data-l="' + esc(t('y_care')) + '">' + (care[i][l] || care[i].en || care[i].de) + '</td></tr>';
    });
    html += '</tbody></table></div>';
    if (c === 'bd' && track() === 'city') html += '<p class="tip">' + t('y_bags') + '</p>';
    html += '<div class="yr-price"><h3>' + t('p_title') + '</h3><p>' + t('p_text') + '</p><label><span>' + t('p_rate') + '</span><input id="plRate" type="number" inputmode="decimal" min="0" max="50" step="0.5" value="' + esc(rate) + '" placeholder="0"/></label><div id="plPrice" aria-live="polite"></div><p class="pl-note">' + t('p_hint') + '</p></div>';
    panes.years.innerHTML = html;
    renderPrice();
  }
  function renderPrice() {
    var out = $('plPrice'); if (!out) return;
    var c = ctx(), cost = (window.__ghCost || {})[c]; if (!cost) { out.innerHTML = ''; return; }
    var r = Math.max(0, Math.min(50, parseFloat(rate) || 0)) / 100, step = c === 'de' ? 10 : 500, cur = c === 'de' ? '€' : '৳';
    out.innerHTML = [2027, 2028, 2029].map(function (y) {
      var k = Math.pow(1 + r, y - 2026), f = function (v) { return nf(Math.round(v * k / step) * step); };
      return '<p>' + t('p_out', { y: yearNum(y), c: cur, lo: f(cost[0]), hi: f(cost[1]) }) + '</p>';
    }).join('');
  }
  panes.years.addEventListener('input', function (e) { if (e.target.id === 'plRate') { rate = e.target.value; renderPrice(); } });
  document.addEventListener('gh-cost', renderPrice);

  // ----- re-render when language, country or track changes -----
  var key = '';
  function renderAll() {
    var k = lang() + '|' + track();
    if (k === key) return;
    var newCtx = key.split('|')[0] === '' || (key.indexOf('de') === 0) !== (k.indexOf('de') === 0);
    key = k;
    renderTabs(); renderMonth(); renderYears();
    if (newCtx) loadWx(false); else renderWx();
    setNight(body.classList.contains('night'));
  }
  renderAll();
  new MutationObserver(renderAll).observe(body, { attributes: true, attributeFilter: ['class'] });

  // ----- offline: keep a copy of the guide after the first visit -----
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register(/^(bn|de)$/.test(root.getAttribute('data-page-lang')) ? '../sw.js' : 'sw.js').catch(function () {}); });
  }
})();

// ===== v27: smooth, slow scrolling =====
// Mouse wheel and keys glide with soft inertia; menu links, dots, back/next and search
// travel with a long ease-in-out instead of the browser's quick jump. Touch scrolling on
// phones stays native (its own momentum feels right), but taps on links glide too.
(function () {
  var body = document.body, root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || body.classList.contains('lite')) return;   // light page: plain native scrolling
  root.style.scrollBehavior = 'auto';           // CSS smooth stays only as a fallback if this script fails
  var WHEEL = 0.62, FOLLOW = 0.055;             // wheel distance factor and per-frame follow (60 fps)
  var cur = window.scrollY, target = cur, raf = 0, last = 0, anim = null, gliding = false;
  function maxY() { return root.scrollHeight - window.innerHeight; }
  function clamp(y) { return Math.max(0, Math.min(maxY(), y)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function loop() { if (!raf) raf = requestAnimationFrame(tick); }
  function stop() { anim = null; gliding = false; cur = target = window.scrollY; }
  function tick(now) {
    raf = 0;
    var dt = last ? Math.min(64, now - last) : 16.7; last = now;
    if (anim) {
      var k = Math.min(1, (now - anim.t0) / anim.d), y = anim.from + (clamp(anim.to) - anim.from) * ease(k);
      window.scrollTo(0, y); cur = target = y;
      if (k < 1) loop(); else { anim = null; last = 0; if (anim0cb) { var cb = anim0cb; anim0cb = null; cb(); } }
      return;
    }
    if (!gliding) { last = 0; return; }
    var f = 1 - Math.pow(1 - FOLLOW, dt / 16.7);
    cur += (target - cur) * f;
    if (Math.abs(target - cur) < .4) { cur = target; gliding = false; }
    window.scrollTo(0, cur);
    if (gliding) loop(); else last = 0;
  }
  var anim0cb = null;
  // long, gentle travel to y: about 1.6 s for one chapter, up to 3.4 s across the whole guide
  function glideTo(y, done) {
    var from = window.scrollY, to = clamp(y), dist = Math.abs(to - from);
    gliding = false; cur = target = from;
    if (dist < 2) { if (done) done(); return; }
    anim = { from: from, to: to, t0: performance.now(), d: Math.min(3400, 1100 + Math.sqrt(dist) * 16) };
    anim0cb = done || null; last = 0; loop();
  }
  window.ghScrollTo = glideTo;
  // stagger order for the reveal of each panel's parts (style.css v27)
  [].forEach.call(document.querySelectorAll('.chapter .panel'), function (p) { var n = -1, prevLang = null; [].forEach.call(p.children, function (c) { var l = c.getAttribute('lang'); if (!(l && prevLang && l !== prevLang)) n++; prevLang = l; c.style.setProperty('--i', Math.min(n, 8)); }); });
  function nudge(d) {
    if (anim) stop();
    if (!gliding) cur = target = window.scrollY;
    target = clamp(target + d); gliding = true; loop();
  }
  // an element under the pointer that can scroll by itself keeps the wheel (tool sheet list, wide tables)
  function ownScroller(el, dy, dx) {
    for (; el && el !== body && el !== root; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
      if (dx && /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) return true;
      if (el.tagName === 'SELECT' || el.id === 'toolSheet') return true;
    }
    return false;
  }
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.defaultPrevented || body.classList.contains('exploring')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (ownScroller(e.target, e.deltaY, e.deltaX)) return;
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1);
    nudge(d * WHEEL);
  }, { passive: false });
  // the reader takes over: touch, scrollbar drag or a click stops any glide
  ['touchstart', 'pointerdown'].forEach(function (ev) {
    window.addEventListener(ev, function (e) { if (anim || gliding) { if (e.type === 'pointerdown' && e.target.closest && e.target.closest('a[href^="#"]')) return; stop(); } }, { passive: true });
  });
  window.addEventListener('resize', function () { if (!anim && !gliding) cur = target = window.scrollY; });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || body.classList.contains('exploring')) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'button' || e.target.isContentEditable) return;
    if (e.target.closest && e.target.closest('#toolSheet, details')) return;
    var H = window.innerHeight;
    switch (e.key) {
      case 'ArrowDown': nudge(140); break;
      case 'ArrowUp': nudge(-140); break;
      case 'PageDown': glideTo(window.scrollY + H * .85); break;
      case 'PageUp': glideTo(window.scrollY - H * .85); break;
      case ' ': glideTo(window.scrollY + (e.shiftKey ? -1 : 1) * H * .85); break;
      case 'Home': glideTo(0); break;
      case 'End': glideTo(maxY()); break;
      default: return;
    }
    e.preventDefault();
  });
  function yOf(el, center) {
    var r = el.getBoundingClientRect();
    return window.scrollY + r.top - (center ? (window.innerHeight - r.height) / 2 : 0);
  }
  // every in-page link: menu, brand, chapter dots, back / next, resource jumps
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1)), el = id ? document.getElementById(id) : null;
    if (id && !el) return;
    e.preventDefault();
    try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (err) {}
    glideTo(el ? yOf(el) : 0, function () { if (el && el.focus && el.tabIndex >= 0) el.focus({ preventScroll: true }); });
  });
  // the earlier helpers (arrow-key chapter change, search hits) call scrollIntoView / scrollTo: route them here
  var nativeSIV = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (opt) {
    if (this.closest && this.closest('#toolSheet, .panel table, .wx-days')) return nativeSIV.apply(this, arguments);
    var center = opt && typeof opt === 'object' && opt.block === 'center';
    glideTo(yOf(this, center));
  };
  var nativeST = window.scrollTo;
  window.scrollTo = function (a, b) {
    if (typeof a === 'object' && a) { glideTo(a.top != null ? a.top : window.scrollY); return; }
    return nativeST.apply(window, arguments);
  };
})();
