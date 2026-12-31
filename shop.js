// Spaceverse services for the greenhouse guide, following the revised business policy (Dec 2026):
// independent quote checks and planning before people buy, paid workshops for groups, and labelled
// "where to buy" search links. The guide itself stays free. Static only: no accounts, no server.
// Paid booking runs only on spaceverseltd.com (GitHub Pages does not allow commercial transactions):
// on github.io the offer is shown and "Book" opens the same page on spaceverseltd.com.
(function () {
  'use strict';

  // ---------------------------------------------------------------- CONFIG
  var CONFIG = {
    // Orders go here (public Spaceverse contact details from spaceverseltd.com).
    whatsapp: '8801571712253',
    email: 'admin@spaceverseltd.com',
    formEndpoint: '',           // optional, e.g. 'https://formspree.io/f/xxxxxxx' (gets a copy of every request)
    // Bangladesh payment: bKash / Nagad merchant numbers (Payment, not Send Money). Empty = we send details on WhatsApp.
    bkash: '',
    nagad: '',
    // Germany payment: EUR bank transfer (SEPA) to the German business account. Empty = we send an invoice by email.
    iban: '',
    accountName: '',
    // Where paid booking is allowed. Other hosts show the offer and send "Book" to bookUrl.
    bookHosts: ['spaceverseltd.com', 'www.spaceverseltd.com', 'localhost', '127.0.0.1'],
    bookUrl: 'https://spaceverseltd.com/greenhouse-guide/#ghDesign',
    // Affiliate tags for the "where to buy" links (optional, test on accessories only)
    amazonTag: '',
    // Local suppliers by region. Each: { name, phone, url, code, items: 'what they sell' }
    suppliers: { rural: [], city: [], de: [] }
  };
  // Packages (launch prices to test). bdtFrom = price starts at this amount.
  var PACKS = [
    { id: 'check', bdt: 750, eur: 29, where: ['rural', 'city', 'de'] },
    { id: 'compare', bdt: 2500, eur: 79, where: ['rural', 'city', 'de'] },
    { id: 'plan', bdt: 5500, eur: 149, where: ['rural', 'city', 'de'] },
    { id: 'workshop', bdt: 12500, eur: 290, where: ['rural', 'city', 'de'] },
    { id: 'visit', bdt: 3500, eur: 0, from: true, where: ['rural', 'city'] }
  ];

  // ---------------------------------------------------------------- text
  var T = {
    en: {
      kicker: 'Spaceverse · independent greenhouse advice',
      title: 'Check the cost before you buy',
      lede: 'The guide stays free. Send us your plot or roof size and a shop’s quote. Spaceverse Ltd, a design studio in Dhaka, tells you what is missing, what it should really cost and what to ask, before you spend money. We sell no materials and take no commission on paid advice.',
      p_check: ['Quick check', 'One question or one quote, 15-minute call and a short written summary', 'within 3 days'],
      p_compare: ['Quote comparison', 'Two supplier offers side by side: missing items, fair prices, a marked-up sketch', 'within 5 days'],
      p_plan: ['Concept design', 'Dimensioned layout, material quantities, 2 options and 1 revision', '7–10 days'],
      p_workshop: ['Group workshop', 'For NGOs, nurseries, colleges and farmer groups: a session with a sample project and a buying exercise', 'by arrangement'],
      p_visit: ['Site visit', 'We check the site or roof in person; travel is charged extra', 'by arrangement'],
      from: 'from', book: 'Book', cta: 'Check my costs before I buy', cta_sub: 'Not sure the quote is fair? Send it with your planner and budget details.',
      calc_cta: 'Not sure about a quote? Send it with your size: for ৳ 750 we tell you what is missing.',
      calc_cta_de: 'Passt der Bausatz in Ihren Garten? Persönlicher Angebotscheck für 29 €.',
      f_title: 'Book Spaceverse advice', f_pack: 'Service', f_name: 'Your name', f_phone: 'Phone / WhatsApp', f_email: 'Email (optional)',
      f_place: 'District / city', f_size: 'Size', f_crops: 'What do you want to grow?', f_time: 'Best time to call (day and time)', f_time_ph: 'e.g. weekdays after 6 pm', f_note: 'Anything else (roof type, budget, the quote you got)',
      f_next: 'Next: payment', f_back: 'Back', f_close: 'Close', req: 'Please fill in your name and phone number.',
      pay_title: 'Pay and send', order: 'Order no.', amount: 'Amount',
      pay_bd: 'Pay with bKash or Nagad: open the app, choose <b>Payment</b>, enter the number below and use your order number as the reference.',
      pay_eu: 'Pay by bank transfer in euro. Use your order number as the payment reference.',
      trx: 'Transaction ID (TrxID)', paid_eu: 'I have paid',
      pay_later: 'Send the request first. We confirm the scope and send payment details on WhatsApp. Work starts after payment.',
      pay_later_de: 'Send the request first. We confirm the scope and email you an invoice in euro, payable by bank transfer. Work starts after payment.',
      send: 'Send request', send_wa: 'Send on WhatsApp', send_mail: 'Send by email',
      attach: '📎 After you press Send, attach photos of your roof or plot and of the shop’s quote in the same WhatsApp chat (or reply to our email with them). We check the quote from those photos.',
      done_title: 'Request ready', done: 'Now send it on WhatsApp or by email. We reply within 24 hours. Keep your order number.',
      sent_ok: 'Sent. We will contact you within 24 hours.', sent_err: 'Could not send online. Please use WhatsApp or email below.',
      offsite: 'Booking opens on spaceverseltd.com.',
      terms_t: 'How it works',
      terms: [
        'The Quick check fee counts toward a bigger service if you upgrade within 7 days.',
        'Full refund before work starts, or if we miss the agreed date. One free correction if our work is wrong or incomplete. Refunds are paid within 5 working days.',
        'Our advice is a planning check, not structural engineering. A roof must be checked by a structural engineer before you build on it, and we need the owner’s written permission for rooftop work.',
        'Paid reports never contain commission links, and no supplier can pay for a better recommendation.'
      ],
      shop_title: 'Where to buy', shop_lede: 'Search links for the main items in the budget list. Compare 2–3 sellers before you buy.',
      shop_local: 'Local suppliers', shop_soon: 'Recommended local suppliers will be listed here.',
      shop_ask: 'Ask Spaceverse for a supplier', disclose: 'Search links to shops. Some may earn this free guide a small commission; it does not change your price or our advice.',
      code: 'code', call: 'Call', visit_s: 'Open'
    },
    bn: {
      kicker: 'স্পেসভার্স · নিরপেক্ষ গ্রিনহাউস পরামর্শ',
      title: 'কেনার আগে খরচ মিলিয়ে নিন',
      lede: 'গাইডটি বিনামূল্যেই থাকবে। জায়গা বা ছাদের মাপ আর দোকানের কোটেশন পাঠান। ঢাকার ডিজাইন স্টুডিও Spaceverse Ltd জানাবে কোন খরচ বাদ পড়েছে, আসল খরচ কত হওয়া উচিত আর দোকানে কী জিজ্ঞেস করবেন। আমরা কোনো উপকরণ বিক্রি করি না এবং পরামর্শে কোনো কমিশন নিই না।',
      p_check: ['দ্রুত যাচাই', 'একটি প্রশ্ন বা একটি কোটেশন, ১৫ মিনিটের কল ও ছোট লিখিত সারাংশ', '৩ দিনের মধ্যে'],
      p_compare: ['কোটেশন তুলনা', 'দুটি দোকানের দাম পাশাপাশি: বাদ পড়া জিনিস, ন্যায্য দাম, চিহ্নিত স্কেচ', '৫ দিনের মধ্যে'],
      p_plan: ['নকশা (কনসেপ্ট ডিজাইন)', 'মাপসহ লেআউট, উপকরণের পরিমাণ, ২টি বিকল্প ও ১ বার সংশোধন', '৭–১০ দিন'],
      p_workshop: ['দলগত কর্মশালা', 'এনজিও, নার্সারি, কলেজ ও কৃষক দলের জন্য: নমুনা প্রকল্প ও কেনাকাটার অনুশীলনসহ সেশন', 'আলোচনা সাপেক্ষে'],
      p_visit: ['সরেজমিন পরিদর্শন', 'জায়গা বা ছাদ নিজে গিয়ে দেখা; যাতায়াত খরচ আলাদা', 'আলোচনা সাপেক্ষে'],
      from: 'থেকে শুরু', book: 'বুক করুন', cta: 'কেনার আগে খরচ যাচাই করান', cta_sub: 'কোটেশন ঠিক আছে কি না নিশ্চিত নন? প্ল্যানার ও বাজেটের তথ্যসহ পাঠান।',
      calc_cta: 'কেনার আগে খরচ মিলিয়ে নিন। জায়গার মাপ আর দোকানের কোটেশন পাঠান। ৭৫০ টাকায় আমরা জানাব কোন খরচ বাদ পড়েছে।',
      f_title: 'স্পেসভার্সের পরামর্শ বুক করুন', f_pack: 'সেবা', f_name: 'আপনার নাম', f_phone: 'ফোন / হোয়াটসঅ্যাপ', f_email: 'ইমেইল (ঐচ্ছিক)',
      f_place: 'জেলা / শহর', f_size: 'মাপ', f_crops: 'কী চাষ করতে চান?', f_time: 'কখন ফোন করলে সুবিধা (দিন ও সময়)', f_time_ph: 'যেমন: শুক্রবার বিকেলে', f_note: 'আর কিছু (ছাদের ধরন, বাজেট, পাওয়া কোটেশন)',
      f_next: 'পরের ধাপ: পেমেন্ট', f_back: 'পেছনে', f_close: 'বন্ধ', req: 'অনুগ্রহ করে নাম ও ফোন নম্বর লিখুন।',
      pay_title: 'পেমেন্ট করে পাঠান', order: 'অর্ডার নং', amount: 'পরিমাণ',
      pay_bd: 'বিকাশ বা নগদে পেমেন্ট: অ্যাপ খুলে <b>Payment</b> বেছে নিন, নিচের নম্বর দিন এবং রেফারেন্সে অর্ডার নম্বর লিখুন।',
      pay_eu: 'ইউরোতে ব্যাংক ট্রান্সফার করুন। রেফারেন্সে অর্ডার নম্বর লিখুন।',
      trx: 'ট্রানজ্যাকশন আইডি (TrxID)', paid_eu: 'আমি পেমেন্ট করেছি',
      pay_later: 'আগে অনুরোধ পাঠান। আমরা কাজের পরিধি নিশ্চিত করে হোয়াটসঅ্যাপে পেমেন্টের তথ্য পাঠাব। পেমেন্টের পর কাজ শুরু হবে।',
      send: 'অনুরোধ পাঠান', send_wa: 'হোয়াটসঅ্যাপে পাঠান', send_mail: 'ইমেইলে পাঠান',
      attach: '📎 পাঠানোর পর একই হোয়াটসঅ্যাপ চ্যাটে ছাদ বা জমির ছবি আর দোকানের কোটেশনের ছবি পাঠান (অথবা আমাদের ইমেইলের উত্তরে যুক্ত করুন)। এই ছবি দেখেই আমরা কোটেশন যাচাই করি।',
      done_title: 'অনুরোধ প্রস্তুত', done: 'এখন হোয়াটসঅ্যাপ বা ইমেইলে পাঠান। আমরা ২৪ ঘণ্টার মধ্যে উত্তর দেব। অর্ডার নম্বরটি রেখে দিন।',
      sent_ok: 'পাঠানো হয়েছে। ২৪ ঘণ্টার মধ্যে আমরা যোগাযোগ করব।', sent_err: 'অনলাইনে পাঠানো যায়নি। নিচে হোয়াটসঅ্যাপ বা ইমেইল ব্যবহার করুন।',
      offsite: 'বুকিং spaceverseltd.com-এ খুলবে।',
      terms_t: 'যেভাবে কাজ করে',
      terms: [
        '৭ দিনের মধ্যে বড় সেবা নিলে দ্রুত যাচাইয়ের টাকা সেখানে বাদ দেওয়া হবে।',
        'কাজ শুরুর আগে বাতিল করলে বা আমরা নির্ধারিত তারিখ মিস করলে পুরো টাকা ফেরত। আমাদের কাজে ভুল বা ঘাটতি থাকলে একবার বিনামূল্যে সংশোধন। ফেরতের টাকা ৫ কর্মদিবসের মধ্যে দেওয়া হয়।',
        'আমাদের পরামর্শ পরিকল্পনা যাচাই, স্ট্রাকচারাল ইঞ্জিনিয়ারিং নয়। ছাদে কিছু বানানোর আগে স্ট্রাকচারাল ইঞ্জিনিয়ার দিয়ে ছাদ পরীক্ষা করাতে হবে, আর ছাদের কাজে মালিকের লিখিত অনুমতি লাগবে।',
        'টাকা দিয়ে নেওয়া রিপোর্টে কোনো কমিশন লিংক থাকে না, আর কোনো বিক্রেতা টাকা দিয়ে ভালো সুপারিশ কিনতে পারে না।'
      ],
      shop_title: 'কোথায় কিনবেন', shop_lede: 'বাজেট তালিকার প্রধান উপকরণগুলোর খোঁজার লিংক। কেনার আগে ২–৩ জন বিক্রেতার দাম মিলিয়ে নিন।',
      shop_local: 'স্থানীয় বিক্রেতা', shop_soon: 'নির্ভরযোগ্য স্থানীয় বিক্রেতাদের তালিকা এখানে যোগ হবে।',
      shop_ask: 'বিক্রেতার খোঁজ চান? স্পেসভার্সকে জিজ্ঞেস করুন', disclose: 'দোকানের খোঁজার লিংক। কিছু লিংক থেকে এই বিনামূল্যের গাইড সামান্য কমিশন পেতে পারে; এতে আপনার দাম বা আমাদের পরামর্শ বদলায় না।',
      code: 'কোড', call: 'কল', visit_s: 'খুলুন'
    },
    de: {
      kicker: 'Spaceverse · unabhängige Gewächshaus-Beratung',
      title: 'Vor dem Kauf die Kosten prüfen',
      lede: 'Der Leitfaden bleibt kostenlos. Schicken Sie uns Gartenmaße und das Angebot des Händlers. Spaceverse Ltd, ein Designstudio aus Dhaka, zeigt Ihnen, was fehlt, was es realistisch kostet und was Sie fragen sollten. Wir verkaufen nichts und nehmen für bezahlte Beratung keine Provision.',
      p_check: ['Angebotscheck', 'Eine Frage oder ein Angebot, 15 Minuten Gespräch und eine kurze schriftliche Zusammenfassung', 'innerhalb von 3 Tagen'],
      p_compare: ['Angebotsvergleich', 'Zwei Angebote nebeneinander: fehlende Posten, faire Preise, eine kommentierte Skizze', 'innerhalb von 5 Tagen'],
      p_plan: ['Konzeptplan', 'Bemaßter Lageplan, Materialmengen, 2 Varianten und 1 Überarbeitung (ersetzt keine Statik)', '7–10 Tage'],
      p_workshop: ['Gruppen-Workshop', 'Für Vereine, Kleingartenanlagen und Schulen: Termin mit Beispielprojekt und Kaufübung', 'nach Absprache'],
      from: 'ab', book: 'Buchen', cta: 'Kosten vor dem Kauf prüfen lassen', cta_sub: 'Unsicher, ob das Angebot passt? Senden Sie es mit Ihren Angaben aus Planer und Kostenrechner.',
      calc_cta: 'Passt der Bausatz in Ihren Garten? Wir prüfen die Maße und zeigen, welche Kosten im Angebot fehlen könnten. Persönlicher Angebotscheck für 29 €.',
      f_title: 'Beratung bei Spaceverse buchen', f_pack: 'Leistung', f_name: 'Ihr Name', f_phone: 'Telefon / WhatsApp', f_email: 'E-Mail',
      f_place: 'Ort', f_size: 'Größe', f_crops: 'Was möchten Sie anbauen?', f_time: 'Wann dürfen wir anrufen? (Tag und Uhrzeit)', f_time_ph: 'z. B. werktags ab 18 Uhr', f_note: 'Sonstiges (Standort, Budget, vorhandenes Angebot)',
      f_next: 'Weiter: Bezahlung', f_back: 'Zurück', f_close: 'Schließen', req: 'Bitte Name und Telefon oder E-Mail angeben.',
      pay_title: 'Bezahlen und senden', order: 'Bestellnr.', amount: 'Betrag',
      pay_bd: 'Bezahlung mit bKash oder Nagad.',
      pay_eu: 'Bezahlung per Überweisung in Euro. Bitte die Bestellnummer als Verwendungszweck angeben.',
      trx: 'Transaktions-ID', paid_eu: 'Ich habe überwiesen',
      pay_later: 'Senden Sie zuerst die Anfrage. Wir bestätigen den Umfang und schicken Ihnen eine Rechnung in Euro per E-Mail, zahlbar per Überweisung. Die Arbeit beginnt nach Zahlungseingang.',
      send: 'Anfrage senden', send_wa: 'Per WhatsApp senden', send_mail: 'Per E-Mail senden',
      attach: '📎 Schicken Sie nach dem Absenden Fotos vom Standort und vom Angebot des Händlers im selben WhatsApp-Chat (oder als Antwort auf unsere E-Mail). Anhand dieser Fotos prüfen wir das Angebot.',
      done_title: 'Anfrage bereit', done: 'Senden Sie sie jetzt per E-Mail oder WhatsApp. Wir antworten innerhalb von 24 Stunden. Bitte notieren Sie Ihre Bestellnummer.',
      sent_ok: 'Gesendet. Wir melden uns innerhalb von 24 Stunden.', sent_err: 'Online-Versand fehlgeschlagen. Bitte unten per WhatsApp oder E-Mail senden.',
      offsite: 'Die Buchung öffnet sich auf spaceverseltd.com.',
      terms_t: 'So funktioniert es',
      terms: [
        'Der Angebotscheck wird angerechnet, wenn Sie innerhalb von 7 Tagen eine größere Leistung buchen.',
        'Volle Erstattung vor Arbeitsbeginn oder wenn wir den vereinbarten Termin nicht halten. Eine kostenlose Korrektur bei fehlerhafter oder unvollständiger Leistung. Erstattungen innerhalb von 5 Werktagen.',
        'Als Verbraucher haben Sie ein 14-tägiges Widerrufsrecht. Soll die Arbeit vorher beginnen, fragen wir Ihre ausdrückliche Zustimmung ab.',
        'Unsere Beratung ist eine Planungshilfe, keine Statik und keine Architektenleistung nach deutschem Recht. Bezahlte Berichte enthalten keine Partnerlinks; kein Händler kann eine bessere Empfehlung kaufen.'
      ],
      shop_title: 'Wo kaufen', shop_lede: 'Suchlinks für die wichtigsten Posten der Kostenliste. Vergleichen Sie vor dem Kauf 2–3 Anbieter.',
      shop_local: 'Empfohlene Händler', shop_soon: 'Empfohlene Händler werden hier ergänzt.',
      shop_ask: 'Händler-Empfehlung bei Spaceverse anfragen', disclose: 'Werbehinweis: Suchlinks zu Shops. Einige können Partnerlinks sein; bei einem Kauf erhält dieser kostenlose Leitfaden eine kleine Provision. Ihr Preis und unsere Empfehlung ändern sich dadurch nicht.',
      code: 'Code', call: 'Anrufen', visit_s: 'Öffnen'
    }
  };

  // Main budget items to search for, per region: [en, bn, de, search words]
  var ITEMS = {
    rural: [
      ['UV polythene film 150–200 micron', 'ইউভি পলিথিন ১৫০–২০০ মাইক্রন', 'UV-Folie 150–200 µ', 'uv poly film greenhouse'],
      ['Insect net 40–50 mesh', 'পোকা-রোধী নেট ৪০–৫০ মেশ', 'Insektenschutznetz', 'insect net 40 mesh'],
      ['Shade net 35–50%', 'শেড নেট ৩৫–৫০%', 'Schattiernetz', 'shade net agro'],
      ['Drip irrigation kit', 'ড্রিপ সেচ কিট', 'Tropfbewässerung', 'drip irrigation kit'],
      ['Cocopeat and compost', 'কোকোপিট ও কম্পোস্ট', 'Kokosfaser, Kompost', 'cocopeat'],
      ['Seeds and seedling trays', 'বীজ ও চারার ট্রে', 'Saatgut, Anzuchtschalen', 'vegetable seeds']
    ],
    city: [
      ['Shade net 35–50%', 'শেড নেট ৩৫–৫০%', 'Schattiernetz', 'shade net agro'],
      ['Insect net 40–50 mesh', 'পোকা-রোধী নেট ৪০–৫০ মেশ', 'Insektenschutznetz', 'insect net 40 mesh'],
      ['Grow bags', 'গ্রো ব্যাগ', 'Pflanzsäcke', 'grow bag'],
      ['Drip kit for roof tank', 'ছাদের ট্যাংকের ড্রিপ কিট', 'Tropfset', 'drip irrigation kit'],
      ['Cocopeat and compost', 'কোকোপিট ও কম্পোস্ট', 'Kokosfaser, Kompost', 'cocopeat'],
      ['Seeds and seedling trays', 'বীজ ও চারার ট্রে', 'Saatgut, Anzuchtschalen', 'vegetable seeds']
    ],
    de: [
      ['Greenhouse kit, aluminium + polycarbonate', '', 'Gewächshaus Bausatz Alu + Stegplatten', 'Gewächshaus Aluminium Polycarbonat'],
      ['Foil tunnel', '', 'Folientunnel', 'Folientunnel Gewächshaus'],
      ['Automatic vent opener', '', 'Automatischer Fensteröffner', 'Gewächshaus Fensteröffner automatisch'],
      ['Rain barrel + downpipe filter', '', 'Regentonne mit Fallrohrfilter', 'Regentonne Fallrohrfilter'],
      ['Drip irrigation set with timer', '', 'Tropfbewässerungs-Set mit Timer', 'Tropfbewässerung Set Timer'],
      ['Frost guard heater', '', 'Frostwächter', 'Frostwächter Gewächshaus']
    ]
  };

  // ---------------------------------------------------------------- helpers
  var body = document.body;
  function lang() { return body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en'; }
  function region() { return lang() === 'de' ? 'de' : body.classList.contains('track-city') ? 'city' : 'rural'; }
  function t(k) { var l = T[lang()]; return (l && l[k] != null) ? l[k] : T.en[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { return n.toLocaleString({ en: 'en-US', bn: 'bn-BD', de: 'de-DE' }[lang()]); }
  function price(p) {
    var v = region() === 'de' ? '€ ' + num(p.eur) : '৳ ' + num(p.bdt);
    return !p.from ? v : lang() === 'bn' ? v + ' ' + t('from') : t('from') + ' ' + v;
  }
  function packs() { var r = region(); return PACKS.filter(function (p) { return p.where.indexOf(r) >= 0 && (r === 'de' ? p.eur : p.bdt); }); }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function orderNo() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'GH-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function sizeGuess() {
    if (region() === 'de') { var l = val('lenDe'), w = val('widDe'); return l && w ? l + ' × ' + w + ' m' : ''; }
    var L = val('len'), W = val('wid'); return L && W ? L + ' × ' + W + ' ft' : '';
  }
  function costGuess() {
    var c = (window.__ghCost || {})[region() === 'de' ? 'de' : 'bd']; if (!c) return '';
    var r = function (n) { return Math.round(n / 500) * 500; };
    return (region() === 'de' ? '€ ' : '৳ ') + r(c[0]).toLocaleString('en-US') + '–' + r(c[1]).toLocaleString('en-US');
  }
  function configured() { return !!(CONFIG.whatsapp || CONFIG.email || CONFIG.formEndpoint); }
  function canBook() { return location.protocol !== 'file:' && CONFIG.bookHosts.indexOf(location.hostname) >= 0; }
  function bookLink(id) { return CONFIG.bookUrl.replace('#', (lang() === 'en' ? '' : lang() + '/') + '?gsbook=' + encodeURIComponent(id) + '&gslang=' + lang() + '&gsregion=' + region() + '#'); }
  function bookBtn(id, label, cls) {
    if (canBook()) return '<button type="button" class="gs-btn' + (cls ? ' ' + cls : '') + '" data-gs-book="' + id + '">' + esc(label) + '</button>';
    return '<a class="gs-btn' + (cls ? ' ' + cls : '') + '" href="' + esc(bookLink(id)) + '" target="_blank" rel="noopener">' + esc(label) + ' ↗</a>';
  }

  // ---------------------------------------------------------------- styles (kept here so this feature is one file)
  var css = document.createElement('style');
  css.textContent = [
    '.gs-box{margin-top:1.6rem;padding:1.1rem 1.1rem 1.2rem;border:1px solid var(--leaf-dim);border-radius:14px;background:rgba(var(--leaf-rgb),.07)}',
    '.gs-k{font-family:var(--mono);font-size:.66rem;letter-spacing:.12em;text-transform:uppercase;color:var(--leaf)}',
    '.gs-box h3{margin:.25rem 0 .35rem;font-family:var(--serif);font-weight:500;font-size:1.3rem;line-height:1.3}',
    '.gs-box>p{margin:.2rem 0 .8rem;color:#e3ded4;font-size:.93rem}',
    '.gs-packs{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.6rem}',
    '.gs-pack{display:flex;flex-direction:column;gap:.25rem;padding:.8rem;border:1px solid var(--glass-line);border-radius:12px;background:rgba(20,18,15,.55)}',
    '.gs-pack b{font-size:.98rem}.gs-pack small{color:var(--muted);font-size:.82rem;line-height:1.4;flex:1}',
    '.gs-pack .gs-pr{font-family:var(--serif);font-size:1.25rem;color:var(--amber)}.gs-pack .gs-d{font-family:var(--mono);font-size:.68rem;color:var(--muted)}',
    '.gs-btn{font:inherit;font-size:.92rem;font-weight:600;min-height:44px;padding:.55rem 1rem;border-radius:999px;border:0;background:var(--leaf);color:var(--on-leaf);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:.4rem}',
    '.gs-btn:hover{background:var(--leaf-hi)}.gs-btn.gs-ghost{background:none;color:var(--ink);border:1px solid var(--glass-line)}.gs-btn.gs-ghost:hover{border-color:var(--leaf)}',
    '.gs-btn:focus-visible,.gs-dlg input:focus,.gs-dlg select:focus,.gs-dlg textarea:focus{outline:2px solid var(--amber);outline-offset:2px}',
    '.gs-cta{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem;margin-top:1.4rem;padding:.9rem 1rem;border-radius:12px;background:rgba(var(--amber-rgb),.1);border-left:3px solid var(--amber)}',
    '.gs-cta span{flex:1 1 220px;font-size:.9rem;color:#e3ded4}',
    '.gs-shop{list-style:none;margin:.4rem 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.4rem}',
    '.gs-shop a{display:flex;justify-content:space-between;align-items:center;gap:.6rem;min-height:44px;padding:.5rem .75rem;border-radius:10px;border:1px solid var(--glass-line);color:var(--ink);text-decoration:none;font-size:.88rem}',
    '.gs-shop a:hover{border-color:var(--leaf);background:rgba(255,255,255,.04)}.gs-shop a i{font-style:normal;font-family:var(--mono);font-size:.68rem;color:var(--leaf);white-space:nowrap}',
    '.gs-sup{margin:.6rem 0 0;padding:0;list-style:none}.gs-sup li{padding:.45rem 0;border-top:1px solid var(--glass-line);font-size:.88rem}.gs-sup li:first-child{border-top:0}',
    '.gs-sup a{color:var(--leaf)}.gs-fine{font-size:.78rem;color:var(--muted);margin:.7rem 0 0}',
    '.gs-dlg{width:min(520px,calc(100vw - 1.5rem));max-height:calc(100vh - 2rem);overflow:auto;padding:1.1rem 1.1rem 1.2rem;border:1px solid var(--leaf-dim);border-radius:16px;background:rgba(20,18,15,.97);color:var(--ink);box-shadow:0 24px 70px rgba(0,0,0,.6)}',
    '.gs-dlg::backdrop{background:rgba(6,5,4,.62);backdrop-filter:blur(3px)}',
    '.gs-dlg h3{margin:0;font-family:var(--serif);font-weight:500;font-size:1.25rem}.gs-head{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.6rem}',
    '.gs-x{background:none;border:0;color:var(--muted);font-size:1.6rem;line-height:1;cursor:pointer;min-width:44px;min-height:44px;border-radius:8px}',
    '.gs-dlg label{display:block;margin:.55rem 0 0;font-size:.82rem;color:var(--muted)}',
    '.gs-dlg input,.gs-dlg select,.gs-dlg textarea{display:block;width:100%;margin-top:.2rem;font:inherit;font-size:1rem;color:#fff;background:rgba(255,255,255,.07);border:1px solid var(--glass-line);border-radius:10px;padding:.55rem .7rem;min-height:44px}',
    '.gs-dlg select option{color:#111}.gs-dlg textarea{min-height:4.2rem;resize:vertical}',
    '.gs-two{display:grid;grid-template-columns:1fr 1fr;gap:0 .6rem}@media(max-width:480px){.gs-two{grid-template-columns:1fr}}',
    '.gs-acts{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1rem}.gs-err{color:#f0b6a0;font-size:.85rem;margin:.6rem 0 0;min-height:1.2em}',
    '.gs-sum{display:grid;grid-template-columns:auto 1fr;gap:.2rem .8rem;padding:.7rem .8rem;border-radius:10px;background:rgba(255,255,255,.05);font-size:.9rem;margin:.2rem 0 .7rem}',
    '.gs-sum b{font-family:var(--mono);font-weight:500}.gs-num{font-family:var(--mono);font-size:1.15rem;color:var(--amber);letter-spacing:.04em}',
    '.gs-pv{font-size:.78rem;color:var(--amber);margin:.2rem 0 .4rem}',
    '.gx .panel ul.gs-shop>li,.gx .panel ul.gs-sup>li{padding-left:0!important;margin:0!important}.gx .panel ul.gs-shop>li::before,.gx .panel ul.gs-sup>li::before{content:none!important;display:none!important}',
    '.gs-terms{margin:.4rem 0 0;padding-left:1.1rem;font-size:.84rem;color:#d9d3c8}.gs-terms li{margin:.25rem 0}',
    '.gs-calc{margin-top:.9rem}',
    '@media print{.gs-box,.gs-cta,.gs-dlg{display:none!important}}'
  ].join('');
  document.head.appendChild(css);

  // ---------------------------------------------------------------- page blocks
  function renderServices() {
    var el = document.getElementById('ghServe'); if (!el) return;
    var r = region();
    el.innerHTML =
      '<div class="gs-cta gs-calc"><span>' + esc(t('calc_cta')) + '</span>' + bookBtn('check', t('book')) + '</div>' +
      '<div class="gs-box" id="ghDesign"><div class="gs-k">' + esc(t('kicker')) + '</div><h3>' + esc(t('title')) + '</h3><p>' + esc(t('lede')) + '</p>' +
      '<div class="gs-packs">' + packs().map(function (p) {
        var x = t('p_' + p.id);
        return '<div class="gs-pack"><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small><span class="gs-pr">' + price(p) + '</span><span class="gs-d">' + esc(x[2]) + '</span>' +
          bookBtn(p.id, t('book')) + '</div>';
      }).join('') + '</div>' +
      (canBook() ? '' : '<p class="gs-fine">' + esc(t('offsite')) + '</p>') +
      '<div class="gs-k" style="margin-top:1rem">' + esc(t('terms_t')) + '</div><ul class="gs-terms">' +
      t('terms').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="gs-box" id="ghShop"><h3>' + esc(t('shop_title')) + '</h3><p>' + esc(t('shop_lede')) + '</p>' +
      '<ul class="gs-shop">' + ITEMS[r].map(function (it) {
        var name = lang() === 'bn' && it[1] ? it[1] : lang() === 'de' ? it[2] : it[0];
        var u = r === 'de'
          ? 'https://www.amazon.de/s?k=' + encodeURIComponent(it[3]) + (CONFIG.amazonTag ? '&tag=' + encodeURIComponent(CONFIG.amazonTag) : '')
          : 'https://www.daraz.com.bd/catalog/?q=' + encodeURIComponent(it[3]);
        return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener sponsored">' + esc(name) + '<i>' + (r === 'de' ? 'Amazon.de' : 'Daraz') + ' ↗</i></a></li>';
      }).join('') + '</ul>' +
      '<div class="gs-k" style="margin-top:1rem">' + esc(t('shop_local')) + '</div>' + suppliersHtml(r) +
      '<p class="gs-fine">' + esc(t('disclose')) + '</p></div>';
  }
  function suppliersHtml(r) {
    var list = CONFIG.suppliers[r] || [];
    if (!list.length) {
      var ask = contactUrl(t('shop_ask') + ' (' + r + ')');
      return '<p class="gs-fine" style="margin-top:.3rem">' + esc(t('shop_soon')) + '</p>' +
        (ask ? '<p style="margin:.5rem 0 0"><a class="gs-btn gs-ghost" href="' + esc(ask) + '" target="_blank" rel="noopener">' + esc(t('shop_ask')) + '</a></p>' : '');
    }
    return '<ul class="gs-sup">' + list.map(function (s) {
      return '<li><b>' + esc(s.name) + '</b>' + (s.items ? ' · ' + esc(s.items) : '') +
        (s.code ? ' · ' + esc(t('code')) + ' <b>' + esc(s.code) + '</b>' : '') +
        (s.phone ? ' · <a href="tel:' + esc(s.phone) + '">' + esc(t('call')) + '</a>' : '') +
        (s.url ? ' · <a href="' + esc(s.url) + '" target="_blank" rel="noopener sponsored">' + esc(t('visit_s')) + ' ↗</a>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function renderCtas() {
    document.querySelectorAll('[data-gs-cta]').forEach(function (el) {
      el.innerHTML = '<div class="gs-cta"><span>' + esc(t('cta_sub')) + '</span>' + bookBtn('check', t('cta')) + '</div>';
    });
  }
  function contactUrl(text) {
    if (CONFIG.whatsapp) return 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
    if (CONFIG.email) return 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Greenhouse guide') + '&body=' + encodeURIComponent(text);
    return '';
  }

  // ---------------------------------------------------------------- booking dialog
  var dlg = null, state = null;
  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.className = 'gs-dlg'; dlg.id = 'gsDialog';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', onDialogClick);
    dlg.addEventListener('close', function () { body.classList.remove('sheet-open'); });
    return dlg;
  }
  function open(packId, pre) {
    pre = pre || {};
    ensureDialog();
    var saved = store('gh-order-draft') || {};
    state = {
      step: 1, pack: packs().some(function (p) { return p.id === packId; }) ? packId : packs()[0].id,
      name: saved.name || '', phone: saved.phone || '', email: saved.email || '', place: saved.place || '',
      size: pre.size || sizeGuess(), crops: saved.crops || '', time: saved.time || '', note: pre.note || '', order: orderNo(), trx: '', paid: false
    };
    draw();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    body.classList.add('sheet-open');
    var f = dlg.querySelector('input,select'); if (f && window.innerWidth > 860) f.focus();
  }
  function pack() { var id = state.pack; return PACKS.filter(function (p) { return p.id === id; })[0]; }
  function field(k, label, type) {
    var v = esc(state[k]);
    if (type === 'area') return '<label>' + esc(label) + '<textarea name="' + k + '">' + v + '</textarea></label>';
    return '<label>' + esc(label) + '<input name="' + k + '" type="' + (type || 'text') + '" value="' + v + '"' + (k === 'phone' ? ' inputmode="tel" autocomplete="tel"' : k === 'name' ? ' autocomplete="name"' : k === 'email' ? ' autocomplete="email"' : k === 'time' ? ' placeholder="' + esc(t('f_time_ph')) + '"' : '') + '/></label>';
  }
  function head(title) { return '<div class="gs-head"><h3>' + esc(title) + '</h3><button type="button" class="gs-x" data-gs="close" aria-label="' + esc(t('f_close')) + '">×</button></div>'; }
  function draw() {
    var h = '';
    dlg.setAttribute('aria-label', t('f_title'));
    if (state.step === 1) {
      h = head(t('f_title')) + (configured() ? '' : '<p class="gs-pv">' + esc(t('preview')) + '</p>') +
        '<label>' + esc(t('f_pack')) + '<select name="pack">' + packs().map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === state.pack ? ' selected' : '') + '>' + esc(t('p_' + p.id)[0]) + ' · ' + price(p) + '</option>';
        }).join('') + '</select></label>' +
        '<div class="gs-two">' + field('name', t('f_name')) + field('phone', t('f_phone'), 'tel') + '</div>' +
        '<div class="gs-two">' + field('email', t('f_email'), 'email') + field('place', t('f_place')) + '</div>' +
        '<div class="gs-two">' + field('size', t('f_size')) + field('crops', t('f_crops')) + '</div>' +
        field('time', t('f_time')) +
        field('note', t('f_note'), 'area') + '<p class="gs-pv">' + esc(t('attach')) + '</p>' +
        '<p class="gs-err" role="alert"></p><div class="gs-acts"><button type="button" class="gs-btn" data-gs="next">' + esc(t('f_next')) + ' →</button></div>';
    } else if (state.step === 2) {
      var p = pack(), de = region() === 'de', amt = price(p);
      h = head(t('pay_title')) +
        '<div class="gs-sum"><span>' + esc(t('order')) + '</span><span class="gs-num">' + esc(state.order) + '</span><span>' + esc(t('f_pack')) + '</span><span>' + esc(t('p_' + p.id)[0]) + '</span><span>' + esc(t('amount')) + '</span><b>' + amt + '</b></div>';
      if (!de && (CONFIG.bkash || CONFIG.nagad)) {
        h += '<p>' + t('pay_bd') + '</p><div class="gs-sum">' +
          (CONFIG.bkash ? '<span>bKash</span><b>' + esc(CONFIG.bkash) + '</b>' : '') +
          (CONFIG.nagad ? '<span>Nagad</span><b>' + esc(CONFIG.nagad) + '</b>' : '') + '</div>' + field('trx', t('trx'));
      } else if (de && CONFIG.iban) {
        h += '<p>' + esc(t('pay_eu')) + '</p><div class="gs-sum">' +
          (CONFIG.accountName ? '<span>' + (lang() === 'de' ? 'Empfänger' : 'Account') + '</span><b>' + esc(CONFIG.accountName) + '</b>' : '') +
          '<span>IBAN</span><b>' + esc(CONFIG.iban) + '</b></div>' +
          '<label style="display:flex;gap:.5rem;align-items:center;color:var(--ink)"><input type="checkbox" name="paid" style="width:auto;min-height:0"' + (state.paid ? ' checked' : '') + '/>' + esc(t('paid_eu')) + '</label>';
      } else {
        h += '<p class="gs-pv">' + esc(de && lang() !== 'de' && T[lang()].pay_later_de ? t('pay_later_de') : t('pay_later')) + '</p>';
      }
      h += '<p class="gs-err" role="alert"></p><div class="gs-acts"><button type="button" class="gs-btn gs-ghost" data-gs="back">← ' + esc(t('f_back')) + '</button>' +
        '<button type="button" class="gs-btn" data-gs="send">' + esc(t('send')) + '</button></div>';
    } else {
      var msg = summary(), wa = CONFIG.whatsapp ? contactUrl(msg) : '', mail = CONFIG.email ? 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(state.order + ' greenhouse advice') + '&body=' + encodeURIComponent(msg) : '';
      h = head(t('done_title')) + '<div class="gs-sum"><span>' + esc(t('order')) + '</span><span class="gs-num">' + esc(state.order) + '</span></div>' +
        '<p>' + esc(state.sentMsg || t('done')) + '</p><p class="gs-pv">' + esc(t('attach')) + '</p>' +
        (configured() ? '' : '<p class="gs-pv">' + esc(t('preview')) + '</p>') +
        '<div class="gs-acts">' + (wa ? '<a class="gs-btn" href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(t('send_wa')) + '</a>' : '') +
        (mail ? '<a class="gs-btn gs-ghost" href="' + esc(mail) + '">' + esc(t('send_mail')) + '</a>' : '') +
        '<button type="button" class="gs-btn gs-ghost" data-gs="close">' + esc(t('f_close')) + '</button></div>';
    }
    dlg.innerHTML = h;
  }
  function collect() {
    dlg.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (el.name === 'paid') state.paid = el.checked; else if (el.name) state[el.name] = el.value.trim();
    });
  }
  function summary() {
    var p = pack();
    return [
      'Greenhouse advice request ' + state.order,
      'Service: ' + T.en['p_' + p.id][0] + ' (' + (p.from ? 'from ' : '') + (region() === 'de' ? 'EUR ' + p.eur : 'BDT ' + p.bdt) + ')',
      'Region: ' + { rural: 'Rural Bangladesh', city: 'Dhaka rooftop', de: 'Germany' }[region()] + ' · language ' + lang(),
      'Name: ' + state.name, 'Phone: ' + state.phone, state.email ? 'Email: ' + state.email : '',
      state.place ? 'Place: ' + state.place : '', state.size ? 'Size: ' + state.size : '',
      costGuess() ? 'Budget estimate from guide: ' + costGuess() : '',
      state.crops ? 'Crops: ' + state.crops : '', state.time ? 'Best time to call: ' + state.time : '', state.note ? 'Notes: ' + state.note : '',
      state.trx ? 'Payment TrxID: ' + state.trx : (state.paid ? 'Paid by bank transfer (please confirm)' : 'Payment: not yet')
    ].filter(Boolean).join('\n');
  }
  function send() {
    var data = { order: state.order, package: state.pack, region: region(), lang: lang(), name: state.name, phone: state.phone, email: state.email,
      place: state.place, size: state.size, crops: state.crops, note: state.note, estimate: costGuess(), trx: state.trx, paid: state.paid, message: summary() };
    var orders = store('gh-orders') || []; orders.push({ order: state.order, pack: state.pack, at: new Date().toISOString() }); store('gh-orders', orders.slice(-10));
    store('gh-order-draft', { name: state.name, phone: state.phone, email: state.email, place: state.place, crops: state.crops, time: state.time });
    if (!CONFIG.formEndpoint) { state.step = 3; draw(); return; }
    var btn = dlg.querySelector('[data-gs="send"]'); if (btn) btn.disabled = true;
    fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { state.sentMsg = r.ok ? t('sent_ok') : t('sent_err'); })
      .catch(function () { state.sentMsg = t('sent_err'); })
      .then(function () { state.step = 3; draw(); });
  }
  function onDialogClick(e) {
    if (e.target === dlg) { dlg.close(); return; }          // click on the backdrop
    var b = e.target.closest('[data-gs]'); if (!b) return;
    var a = b.getAttribute('data-gs');
    if (a === 'close') { dlg.close(); return; }
    collect();
    if (a === 'next') {
      if (!state.name || !(state.phone || (region() === 'de' && state.email))) { dlg.querySelector('.gs-err').textContent = t('req'); return; }
      state.step = 2; draw();
    } else if (a === 'back') { state.step = 1; draw(); }
    else if (a === 'send') send();
  }
  document.addEventListener('change', function (e) { if (dlg && e.target.name === 'pack' && dlg.contains(e.target)) state.pack = e.target.value; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-gs-book]'); if (!b) return;
    e.preventDefault();
    if (canBook()) open(b.getAttribute('data-gs-book'));
    else window.open(bookLink(b.getAttribute('data-gs-book')), '_blank', 'noopener');
  });

  // ---------------------------------------------------------------- keep in step with language and region
  function renderAll() { renderServices(); renderCtas(); }
  renderAll();
  var last = lang() + region();
  new MutationObserver(function () {
    var now = lang() + region(); if (now === last) return; last = now; renderAll();
    if (dlg && dlg.open && state) { collect(); if (!packs().some(function (p) { return p.id === state.pack; })) state.pack = packs()[0].id; draw(); }
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  window.ghBook = open; window.ghCanBook = canBook; window.ghBookLink = bookLink;
  // Arrived from the github.io copy with ?gsbook=…: open the booking form for that service.
  (function () {
    var q = new URLSearchParams(location.search), id = q.get('gsbook'); if (!id || !canBook()) return;
    var l = q.get('gslang'), r = q.get('gsregion'), lb = l && document.querySelector('[data-lang="' + l + '"]'), tb = r && document.querySelector('[data-track="' + r + '"]');
    if (lb) lb.click(); if (tb && r !== 'de') tb.click();
    setTimeout(function () { var el = document.getElementById('ghDesign'); if (el) el.scrollIntoView(); open(id); }, 900);
  })();
})();
