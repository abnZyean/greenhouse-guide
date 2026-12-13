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
      var s = th.textContent.toLowerCase();
      if (/days|tage/.test(s)) dayCol = i;
      else if (/season|ernte/.test(s)) monCol = i;
    });
    var rows = Array.prototype.filter.call(t.querySelectorAll('tr'), function (tr) { return tr.cells.length && tr.cells[0].tagName === 'TD'; });
    var max = 0;
    if (dayCol >= 0) rows.forEach(function (tr) { var r = rangeOf(tr.cells[dayCol].textContent); if (r) max = Math.max(max, r[1]); });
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
          var on = months(src.textContent);
          td.insertAdjacentHTML('beforeend', on ? strip(on, multi) : '');
        }
        if (i === dayCol && max) {
          var r = rangeOf(td.textContent);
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
  document.querySelectorAll('#langSwitch button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { progs.forEach(function (f) { f(); }); }, 0); }); });

  // 8. Resources: link cards with the website name
  document.querySelectorAll('#resources ul').forEach(function (ul) {
    ul.classList.add('links');
    ul.querySelectorAll('a[href]').forEach(function (a) {
      var host = ''; try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) {}
      a.insertAdjacentHTML('beforeend', '<span class="lk-host">' + host + '</span><span class="lk-ext">' + svg(ICON.ext) + '</span>');
    });
  });
})();
