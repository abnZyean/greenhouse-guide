// "Get my plan": a 3-step path from place, size and budget to one recommended greenhouse, its cost,
// a material list, a printable one-page plan and the quote-check offer. Also: a WhatsApp button on every
// page, example quote-check reports, the light-page switch in the hero and a warning when prices get old.
// Static only. Costs use the same per-ft² / per-m² rates as the calculators in script.js and the budget
// tables in index.html, so every number on the page agrees. Prices last checked December 2026.
(function () {
  'use strict';
  var body = document.body;
  var WHATSAPP = '8801571712253';
  var PRICES_CHECKED = new Date('2026-12-15T00:00:00Z');   // change when the budget tables are re-checked
  var STALE_DAYS = 60;

  // ------------------------------------------------------------ cost data (same as script.js + tables)
  // Bangladesh, materials per ft². Rural table = 500 ft² bamboo house; rooftop table = 150 ft² net house.
  var BD_RATES = { bamboo: [67, 122], mix: [85, 155], gi: [115, 215], roof: [24500 / 150, 48000 / 150] };
  var BD_LABOUR = { bamboo: [6, 12], mix: [6, 12], gi: [6, 12], roof: [2000 / 150, 4000 / 150] };
  // Rural rows (500 ft² sample). The frame row is what is left after the other rows, so mixed and GI frames add up too.
  var RURAL_ROWS = [
    ['frame', 0, 0],
    ['film', 5000, 9000], ['insect', 4000, 7000], ['shade', 4500, 6500], ['ropes', 2000, 3500],
    ['drip', 5000, 10000], ['compost', 3000, 6000], ['seeds', 2000, 5000]
  ];
  var CITY_ROWS = [
    ['giframe', 9000, 16000], ['nets', 3000, 6000], ['filmstrip', 1500, 3000], ['bags', 3500, 7000],
    ['soil', 3000, 6000], ['dripcity', 2000, 4000], ['clamps', 1000, 2500], ['seeds', 1500, 3500]
  ];
  // Germany, € per m² for the kit; extras = the other rows of the 6 m² table (foundation, openers, barrel…)
  var DE_RATES = { foil: [20, 45], alu: [75, 150], glass: [130, 260] };
  var DE_EXTRA_ROWS = [
    ['d_found', 80, 200], ['d_open', 50, 100], ['d_barrel', 40, 100], ['d_drip', 30, 80], ['d_soil', 40, 100],
    ['d_bench', 40, 150], ['d_shade', 30, 70], ['d_therm', 50, 220], ['d_seeds', 30, 80]
  ];
  var DE_FOIL_EXTRA = [80, 250];
  var SIZES = {
    city: [[10, 10], [10, 15], [15, 20]],
    rural: [[10, 15], [20, 25], [20, 40]],
    de: [[2, 1.3], [3, 2], [6, 3]]
  };

  // ------------------------------------------------------------ text
  var T = {
    en: {
      cta: 'Get my plan in 3 steps', cta_sub: 'Place, size, budget: we show one greenhouse that fits, its cost and a material list you can print.',
      title: 'Get my plan', step: 'Step', of: 'of',
      q1: 'Where will you build?', p_city: '🏙 City rooftop', p_city_s: 'Bangladesh, flat roof', p_rural: '🌾 Village or farm', p_rural_s: 'Bangladesh, ground plot', p_de: '🇩🇪 Garden in Germany', p_de_s: 'opens the German guide',
      q2: 'How big?', small: 'Small', medium: 'Medium', large: 'Large', len: 'Length', wid: 'Width', ft: 'ft', m: 'm', labour: 'I will hire workers',
      q3: 'What is your budget?', q3_s: 'Leave it empty if you are not sure.', budget: 'Budget',
      next: 'Next', back: 'Back', show: 'Show my plan', again: 'Start again', close: 'Close',
      your_plan: 'Your plan', area: 'Area', cost: 'Estimated cost', with_lab: 'including hired labour', no_lab: 'materials only, you build it yourself',
      fits: 'Fits your budget.', tight: 'Possible, but only with careful buying: your budget is inside the price range.',
      over: 'Over your budget. A size that fits: about', or_size: 'for example',
      options: 'Frame options for this size', opt_fit: 'fits', opt_tight: 'tight', opt_over: 'over budget', rec: 'recommended',
      list: 'Material list', item: 'Item', amount: 'Cost',
      notes: 'Before you buy',
      n_city: ['Ask a structural engineer to check that the roof can take the weight and the wind, and get the building owner’s written permission.', 'Keep the frame light: GI pipe on base plates or sand-filled drums, no holes in the roof waterproofing.', 'Get 2–3 quotes and compare them item by item with this list.'],
      n_rural: ['Choose a high, sunny spot where rain water does not stand.', 'Treat the bamboo against borers before building, and keep it off the soil.', 'Get 2–3 quotes and compare them item by item with this list.'],
      n_de: ['Check the building rules of your state: small greenhouses are often permit-free, but the limits differ.', 'A frost-proof foundation and automatic vent openers are the items kits most often leave out.', 'Get 2–3 offers and compare them item by item with this list.'],
      quote: 'Check my quote', quote_s: 'Send us this plan and the shop’s quote: we tell you what is missing and what it should cost.',
      print: '🖨 Print / save PDF', wa: 'Send to WhatsApp', full: 'See the full budget', checked: 'Prices checked December 2026. Rough estimates: prices change by place and season.',
      t_city: 'Rooftop net house', t_bamboo: 'Bamboo greenhouse', t_mix: 'Bamboo + GI pipe greenhouse', t_gi: 'GI pipe greenhouse',
      t_foil: 'Foil tunnel', t_alu: 'Aluminium + twin-wall greenhouse', t_glass: 'Aluminium + glass greenhouse',
      r_frame: 'Frame (posts, rafters, purlins)', r_film: 'UV polythene film 150–200 µ (roof)', r_insect: 'Insect net 40–50 mesh (sides)', r_shade: 'Shade net 35–50%',
      r_ropes: 'Ropes, wire, nails, clips', r_drip: 'Drip kit + water tank + stand', r_compost: 'Compost, cocopeat, mulch', r_seeds: 'Seeds or seedlings, traps, neem oil, thermometer',
      r_giframe: 'Light GI pipe frame, base plates or sand drums', r_nets: 'Shade net roof + insect net sides', r_filmstrip: 'UV film strip for rain cover', r_bags: 'Grow bags or half drums + stands',
      r_soil: 'Soil, cocopeat, compost', r_dripcity: 'Drip line from roof tank, filter, trays', r_clamps: 'Ropes, clamps, jute sacks', r_labour: 'Labour (hired)',
      r_kit: 'Greenhouse kit', r_foilx: 'Ground anchors, spare film, accessories',
      r_d_found: 'Foundation (steel frame or stones, gravel, concrete)', r_d_open: 'Automatic vent openers', r_d_barrel: 'Rain barrel with diverter', r_d_drip: 'Drip set with timer',
      r_d_soil: 'Compost, soil, mulch', r_d_bench: 'Bench or shelf, tomato strings', r_d_shade: 'Shade net, fleece, bubble wrap', r_d_therm: 'Min/max thermometer, frost guard', r_d_seeds: 'Seeds, young plants, sticky traps',
      total: 'Total (estimate)', plan_for: 'Greenhouse plan', made: 'Made with the free Low-Budget Greenhouse guide',
      wa_fab: 'Ask on WhatsApp', wa_hello: 'Hello Spaceverse, I have a question about my greenhouse (from the Low-Budget Greenhouse guide).',
      wa_plan: 'Hello Spaceverse, this is my greenhouse plan from the guide. Can you check it?',
      lite_on: '⚡ Slow phone or internet? Open the light page', lite_off: 'Show the 3D view',
      stale: 'These prices were checked more than 2 months ago. Ask 2–3 shops for today’s prices before you buy.',
      ex_title: 'What a quote check looks like', ex_sub: 'Example reports. The customers and shops are made up for illustration; the checks are the ones we really do.',
      ex_label: 'Example',
      oc_cta: 'Check a shop’s offer yourself (free)', oc_cta_sub: 'Tick what the offer includes and type its price: we show what is missing and whether the price looks fair.',
      oc_title: 'Check an offer', oc_size: 'Size in the offer', oc_frame: 'Type', oc_inc: 'What does the offer include?', oc_price: 'Price of the offer',
      oc_none: 'Tick at least one item the offer includes.', oc_should: 'The ticked items usually cost', oc_fair: 'Looks fair for what it includes.',
      oc_high: 'Looks high. Ask for an item-by-item price and compare 2–3 shops.', oc_low: 'Looks low. Ask what is left out and check the quality (film thickness, pipe wall, UV rating).',
      oc_missing: 'Missing from this offer', oc_real: 'Realistic total with the missing items', oc_allin: 'Nothing important is missing.',
      oc_paid: 'Want us to check it properly?', oc_note: 'Rough estimates from the budget tables, checked December 2026.', oc_open: 'Check an offer',
      r_delivery: 'Delivery', r_assembly: 'Assembly by the shop (kits up to about 10 m²)',
      about_t: 'About this guide', about: [
        'Made by Spaceverse Ltd, an architecture and design studio in Dhaka, Bangladesh. The guide is free and stays free.',
        'Independent: we sell no greenhouses or materials, no supplier can pay for a better place, and paid reports never contain commission links.',
        'Prices: rough estimates from shops, online sellers and maker price lists, last checked December 2026. The site warns when they are more than 2 months old.',
        'Sources: Department of Agricultural Extension (DAE), BARI, Bangladesh Meteorological Department, Bayerische Gartenakademie, Deutscher Wetterdienst and state building rules. See the links above.',
        'Not a replacement for a structural engineer, your local agriculture office or the building authority.'
      ],
      report: 'Found a wrong or old price? Tell us on WhatsApp', report_msg: 'Hello Spaceverse, a price in the greenhouse guide looks wrong or old: (item, the price you saw, the shop or website, your area)'
    },
    bn: {
      cta: '৩ ধাপে আমার পরিকল্পনা', cta_sub: 'জায়গা, মাপ, বাজেট দিন: আমরা মানানসই একটি গ্রিনহাউস, তার খরচ আর প্রিন্ট করার মতো উপকরণের তালিকা দেখাব।',
      title: 'আমার পরিকল্পনা', step: 'ধাপ', of: '/',
      q1: 'কোথায় বানাবেন?', p_city: '🏙 শহরের ছাদে', p_city_s: 'বাংলাদেশ, সমতল ছাদ', p_rural: '🌾 গ্রাম বা খামারে', p_rural_s: 'বাংলাদেশ, মাটিতে', p_de: '🇩🇪 জার্মানির বাগানে', p_de_s: 'জার্মান গাইড খুলবে',
      q2: 'কত বড়?', small: 'ছোট', medium: 'মাঝারি', large: 'বড়', len: 'দৈর্ঘ্য', wid: 'প্রস্থ', ft: 'ফুট', m: 'মি', labour: 'শ্রমিক ভাড়া করব',
      q3: 'আপনার বাজেট কত?', q3_s: 'নিশ্চিত না হলে খালি রাখুন।', budget: 'বাজেট',
      next: 'পরের ধাপ', back: 'পেছনে', show: 'পরিকল্পনা দেখুন', again: 'আবার শুরু', close: 'বন্ধ',
      your_plan: 'আপনার পরিকল্পনা', area: 'আয়তন', cost: 'আনুমানিক খরচ', with_lab: 'শ্রমিক খরচসহ', no_lab: 'শুধু উপকরণ, নিজে বানালে',
      fits: 'আপনার বাজেটে হয়ে যাবে।', tight: 'সম্ভব, তবে হিসাব করে কিনতে হবে: আপনার বাজেট দামের সীমার ভেতরে।',
      over: 'বাজেটের বেশি। বাজেটে হবে মোটামুটি', or_size: 'যেমন',
      options: 'এই মাপে কাঠামোর বিকল্প', opt_fit: 'বাজেটে হবে', opt_tight: 'টানাটানি', opt_over: 'বাজেটের বেশি', rec: 'সুপারিশ',
      list: 'উপকরণের তালিকা', item: 'উপকরণ', amount: 'খরচ',
      notes: 'কেনার আগে',
      n_city: ['ছাদ ভার আর বাতাস সইতে পারবে কি না, একজন স্ট্রাকচারাল ইঞ্জিনিয়ারকে দিয়ে যাচাই করুন, আর বাড়ির মালিকের লিখিত অনুমতি নিন।', 'কাঠামো হালকা রাখুন: বেস প্লেট বা বালু ভরা ড্রামের উপর জিআই পাইপ; ছাদের ওয়াটারপ্রুফিংয়ে ছিদ্র করবেন না।', '২–৩টি কোটেশন নিন এবং এই তালিকার সাথে প্রতিটি উপকরণ মিলিয়ে দেখুন।'],
      n_rural: ['উঁচু, রোদেলা জায়গা বেছে নিন, যেখানে বৃষ্টির পানি জমে না।', 'বানানোর আগে বাঁশে ঘুণপোকার প্রতিরোধ দিন, আর বাঁশ মাটি থেকে উপরে রাখুন।', '২–৩টি কোটেশন নিন এবং এই তালিকার সাথে প্রতিটি উপকরণ মিলিয়ে দেখুন।'],
      n_de: ['আপনার রাজ্যের নির্মাণ নিয়ম দেখুন: ছোট গ্রিনহাউসে প্রায়ই অনুমতি লাগে না, তবে সীমা আলাদা।', 'বরফ-নিরাপদ ভিত আর স্বয়ংক্রিয় জানালা খোলার যন্ত্র কিটে সবচেয়ে বেশি বাদ পড়ে।', '২–৩টি অফার নিন এবং এই তালিকার সাথে মিলিয়ে দেখুন।'],
      quote: 'আমার কোটেশন যাচাই করুন', quote_s: 'এই পরিকল্পনা আর দোকানের কোটেশন পাঠান: কী বাদ পড়েছে আর আসল খরচ কত হওয়া উচিত, আমরা জানাব।',
      print: '🖨 প্রিন্ট / পিডিএফ', wa: 'হোয়াটসঅ্যাপে পাঠান', full: 'পুরো বাজেট দেখুন', checked: 'দাম যাচাই: ডিসেম্বর ২০২৬। আনুমানিক হিসাব: জায়গা ও মৌসুমভেদে দাম বদলায়।',
      t_city: 'ছাদের নেট হাউস', t_bamboo: 'বাঁশের গ্রিনহাউস', t_mix: 'বাঁশ + জিআই পাইপের গ্রিনহাউস', t_gi: 'জিআই পাইপের গ্রিনহাউস',
      t_foil: 'ফয়েল টানেল', t_alu: 'অ্যালুমিনিয়াম + টুইন-ওয়াল গ্রিনহাউস', t_glass: 'অ্যালুমিনিয়াম + কাচের গ্রিনহাউস',
      r_frame: 'কাঠামো (খুঁটি, ছাউনি, আড়া)', r_film: 'ইউভি পলিথিন ১৫০–২০০ মাইক্রন (ছাদ)', r_insect: 'পোকা-রোধী নেট ৪০–৫০ মেশ (পাশ)', r_shade: 'শেড নেট ৩৫–৫০%',
      r_ropes: 'দড়ি, তার, পেরেক, ক্লিপ', r_drip: 'ড্রিপ কিট + পানির ট্যাংক + মাচা', r_compost: 'কম্পোস্ট, কোকোপিট, মালচ', r_seeds: 'বীজ বা চারা, ফাঁদ, নিম তেল, থার্মোমিটার',
      r_giframe: 'হালকা জিআই পাইপের কাঠামো, বেস প্লেট বা বালুর ড্রাম', r_nets: 'শেড নেটের ছাদ + পোকা-রোধী নেটের পাশ', r_filmstrip: 'বৃষ্টি ঢাকার জন্য ইউভি পলিথিনের ফালি', r_bags: 'গ্রো ব্যাগ বা হাফ ড্রাম + স্ট্যান্ড',
      r_soil: 'মাটি, কোকোপিট, কম্পোস্ট', r_dripcity: 'ট্যাংক থেকে ড্রিপ লাইন, ছাঁকনি, ট্রে', r_clamps: 'দড়ি, ক্ল্যাম্প, চটের বস্তা', r_labour: 'শ্রমিক (ভাড়া)',
      r_kit: 'গ্রিনহাউস কিট', r_foilx: 'মাটির নোঙর, বাড়তি ফয়েল, সরঞ্জাম',
      r_d_found: 'ভিত (স্টিল ফ্রেম বা পাথর, নুড়ি, কংক্রিট)', r_d_open: 'স্বয়ংক্রিয় জানালা খোলার যন্ত্র', r_d_barrel: 'বৃষ্টির পানির ড্রাম', r_d_drip: 'টাইমারসহ ড্রিপ সেট',
      r_d_soil: 'কম্পোস্ট, মাটি, মালচ', r_d_bench: 'টেবিল বা তাক, টমেটোর সুতা', r_d_shade: 'শেড নেট, ফ্লিস, বাবল র‍্যাপ', r_d_therm: 'থার্মোমিটার, ফ্রস্ট হিটার', r_d_seeds: 'বীজ, চারা, আঠালো ফাঁদ',
      total: 'মোট (আনুমানিক)', plan_for: 'গ্রিনহাউস পরিকল্পনা', made: 'বিনামূল্যের "কম খরচে গ্রিনহাউস" গাইড থেকে তৈরি',
      wa_fab: 'হোয়াটসঅ্যাপে জিজ্ঞেস করুন', wa_hello: 'আসসালামু আলাইকুম স্পেসভার্স, আমার গ্রিনহাউস নিয়ে একটি প্রশ্ন আছে ("কম খরচে গ্রিনহাউস" গাইড থেকে)।',
      wa_plan: 'আসসালামু আলাইকুম স্পেসভার্স, গাইড থেকে আমার গ্রিনহাউস পরিকল্পনা পাঠালাম। একটু যাচাই করে দেবেন?',
      lite_on: '⚡ ফোন বা ইন্টারনেট ধীর? হালকা পেজ খুলুন', lite_off: '৩ডি দৃশ্য দেখুন',
      stale: 'এই দামগুলো ২ মাসের বেশি আগে যাচাই করা। কেনার আগে ২–৩টি দোকানে আজকের দাম জেনে নিন।',
      ex_title: 'কোটেশন যাচাই দেখতে কেমন', ex_sub: 'নমুনা রিপোর্ট। গ্রাহক আর দোকান বোঝানোর জন্য বানানো; যাচাইয়ের ধাপগুলো আমরা সত্যিই এভাবে করি।',
      ex_label: 'নমুনা',
      oc_cta: 'দোকানের কোটেশন নিজেই যাচাই করুন (বিনামূল্যে)', oc_cta_sub: 'কোটেশনে কী কী আছে টিক দিন আর দাম লিখুন: কী বাদ পড়েছে আর দাম ন্যায্য কি না, আমরা দেখাব।',
      oc_title: 'কোটেশন যাচাই', oc_size: 'কোটেশনের মাপ', oc_frame: 'ধরন', oc_inc: 'কোটেশনে কী কী আছে?', oc_price: 'কোটেশনের দাম',
      oc_none: 'কোটেশনে আছে এমন অন্তত একটি উপকরণে টিক দিন।', oc_should: 'টিক দেওয়া উপকরণের সাধারণ দাম', oc_fair: 'যা আছে তার তুলনায় দাম ন্যায্য মনে হচ্ছে।',
      oc_high: 'দাম বেশি মনে হচ্ছে। প্রতিটি উপকরণের আলাদা দাম চান আর ২–৩টি দোকানে মিলিয়ে দেখুন।', oc_low: 'দাম কম মনে হচ্ছে। কী বাদ পড়েছে জিজ্ঞেস করুন আর মান যাচাই করুন (পলিথিনের পুরুত্ব, পাইপের দেয়াল, ইউভি)।',
      oc_missing: 'কোটেশনে যা নেই', oc_real: 'বাদ পড়া উপকরণসহ আসল মোট খরচ', oc_allin: 'জরুরি কিছু বাদ পড়েনি।',
      oc_paid: 'আমরা ভালো করে যাচাই করে দেব?', oc_note: 'বাজেট টেবিল থেকে আনুমানিক হিসাব, দাম যাচাই ডিসেম্বর ২০২৬।', oc_open: 'কোটেশন যাচাই',
      r_delivery: 'ডেলিভারি', r_assembly: 'দোকানের লোক দিয়ে বসানো (প্রায় ১০ বর্গমিটার পর্যন্ত)',
      about_t: 'এই গাইড সম্পর্কে', about: [
        'তৈরি করেছে স্পেসভার্স লিমিটেড, ঢাকার একটি স্থাপত্য ও ডিজাইন স্টুডিও। গাইডটি বিনামূল্যে, বিনামূল্যেই থাকবে।',
        'নিরপেক্ষ: আমরা গ্রিনহাউস বা উপকরণ বিক্রি করি না, কোনো সরবরাহকারী টাকা দিয়ে ভালো জায়গা নিতে পারে না, আর পেইড রিপোর্টে কমিশন লিংক থাকে না।',
        'দাম: দোকান, অনলাইন বিক্রেতা আর প্রস্তুতকারকের তালিকা থেকে আনুমানিক, সর্বশেষ যাচাই ডিসেম্বর ২০২৬। দাম ২ মাসের বেশি পুরনো হলে সাইট সতর্ক করে।',
        'সূত্র: কৃষি সম্প্রসারণ অধিদপ্তর (DAE), বারি, আবহাওয়া অধিদপ্তর, বাভারিয়ান গার্ডেন একাডেমি, জার্মান আবহাওয়া সংস্থা ও নির্মাণ বিধি। লিংকগুলো উপরে।',
        'স্ট্রাকচারাল ইঞ্জিনিয়ার, স্থানীয় কৃষি অফিস বা নির্মাণ কর্তৃপক্ষের বিকল্প নয়।'
      ],
      report: 'কোনো দাম ভুল বা পুরনো? হোয়াটসঅ্যাপে জানান', report_msg: 'আসসালামু আলাইকুম স্পেসভার্স, গ্রিনহাউস গাইডের একটি দাম ভুল বা পুরনো মনে হচ্ছে: (উপকরণ, যে দাম দেখেছেন, দোকান বা ওয়েবসাইট, আপনার এলাকা)'
    },
    de: {
      cta: 'Mein Plan in 3 Schritten', cta_sub: 'Standort, Größe, Budget: Wir zeigen ein passendes Gewächshaus, die Kosten und eine Materialliste zum Ausdrucken.',
      title: 'Mein Plan', step: 'Schritt', of: 'von',
      q1: 'Wo bauen Sie?', p_city: '🏙 Dach in der Stadt', p_city_s: 'Bangladesch, Flachdach', p_rural: '🌾 Dorf oder Hof', p_rural_s: 'Bangladesch, auf dem Boden', p_de: '🇩🇪 Garten in Deutschland', p_de_s: 'Haus- oder Kleingarten',
      q2: 'Wie groß?', small: 'Klein', medium: 'Mittel', large: 'Groß', len: 'Länge', wid: 'Breite', ft: 'ft', m: 'm', labour: 'Arbeitskraft bezahlen',
      q3: 'Wie hoch ist Ihr Budget?', q3_s: 'Leer lassen, wenn Sie es nicht wissen.', budget: 'Budget',
      next: 'Weiter', back: 'Zurück', show: 'Plan anzeigen', again: 'Neu starten', close: 'Schließen',
      your_plan: 'Ihr Plan', area: 'Fläche', cost: 'Geschätzte Kosten', with_lab: 'mit bezahlter Arbeitskraft', no_lab: 'nur Material, Eigenbau',
      fits: 'Passt in Ihr Budget.', tight: 'Möglich, aber nur mit genauem Einkauf: Ihr Budget liegt innerhalb der Preisspanne.',
      over: 'Über Ihrem Budget. Passende Größe: etwa', or_size: 'zum Beispiel',
      options: 'Bauarten für diese Größe', opt_fit: 'passt', opt_tight: 'knapp', opt_over: 'zu teuer', rec: 'empfohlen',
      list: 'Materialliste', item: 'Posten', amount: 'Kosten',
      notes: 'Vor dem Kauf',
      n_city: ['Lassen Sie von einem Statiker prüfen, ob das Dach Gewicht und Wind trägt, und holen Sie die schriftliche Erlaubnis des Eigentümers ein.', 'Leichte Konstruktion: verzinktes Rohr auf Fußplatten oder Sandfässern, keine Löcher in der Dachabdichtung.', 'Holen Sie 2–3 Angebote ein und vergleichen Sie sie Posten für Posten mit dieser Liste.'],
      n_rural: ['Wählen Sie eine hohe, sonnige Stelle, an der kein Regenwasser steht.', 'Bambus vor dem Bau gegen Bohrkäfer behandeln und vom Boden fernhalten.', 'Holen Sie 2–3 Angebote ein und vergleichen Sie sie Posten für Posten mit dieser Liste.'],
      n_de: ['Prüfen Sie die Bauordnung Ihres Bundeslandes: kleine Gewächshäuser sind oft genehmigungsfrei, die Grenzen sind aber verschieden.', 'Ein frostfreies Fundament und automatische Fensteröffner fehlen in Bausätzen am häufigsten.', 'Holen Sie 2–3 Angebote ein und vergleichen Sie sie Posten für Posten mit dieser Liste.'],
      quote: 'Mein Angebot prüfen lassen', quote_s: 'Schicken Sie uns diesen Plan und das Angebot des Händlers: Wir sagen Ihnen, was fehlt und was es kosten sollte.',
      print: '🖨 Drucken / PDF', wa: 'Per WhatsApp senden', full: 'Ganzes Budget ansehen', checked: 'Preise geprüft im Dezember 2026. Grobe Schätzung: Preise schwanken nach Händler und Saison.',
      t_city: 'Dach-Netzhaus', t_bamboo: 'Bambus-Gewächshaus', t_mix: 'Bambus + verzinktes Rohr', t_gi: 'Gewächshaus aus verzinktem Rohr',
      t_foil: 'Folientunnel', t_alu: 'Alu-Gewächshaus mit Stegplatten', t_glass: 'Alu-Gewächshaus mit Glas (ESG)',
      r_frame: 'Gerüst (Pfosten, Sparren, Pfetten)', r_film: 'UV-Folie 150–200 µ (Dach)', r_insect: 'Insektenschutznetz 40–50 Mesh (Seiten)', r_shade: 'Schattiernetz 35–50 %',
      r_ropes: 'Seile, Draht, Nägel, Klemmen', r_drip: 'Tropfset + Wassertank + Gestell', r_compost: 'Kompost, Kokosfaser, Mulch', r_seeds: 'Saatgut oder Setzlinge, Fallen, Neemöl, Thermometer',
      r_giframe: 'Leichtes Rohrgestell, Fußplatten oder Sandfässer', r_nets: 'Schattiernetz-Dach + Insektennetz-Seiten', r_filmstrip: 'UV-Folienstreifen als Regenschutz', r_bags: 'Pflanzsäcke oder halbe Fässer + Gestelle',
      r_soil: 'Erde, Kokosfaser, Kompost', r_dripcity: 'Tropfleitung vom Dachtank, Filter, Schalen', r_clamps: 'Seile, Klemmen, Jutesäcke', r_labour: 'Arbeitskraft (bezahlt)',
      r_kit: 'Gewächshaus-Bausatz', r_foilx: 'Bodenanker, Ersatzfolie, Zubehör',
      r_d_found: 'Fundament (Stahlrahmen oder Steine, Kies, Beton)', r_d_open: 'Automatische Fensteröffner', r_d_barrel: 'Regentonne mit Fallrohrfilter', r_d_drip: 'Tropfbewässerungs-Set mit Timer',
      r_d_soil: 'Kompost, Erde, Mulch', r_d_bench: 'Pflanztisch / Regal, Tomatenschnüre', r_d_shade: 'Schattiernetz, Vlies, Luftpolsterfolie', r_d_therm: 'Min/Max-Thermometer, Frostwächter', r_d_seeds: 'Saatgut, Jungpflanzen, Gelbtafeln',
      total: 'Summe (Schätzung)', plan_for: 'Gewächshaus-Plan', made: 'Erstellt mit dem kostenlosen Low-Budget-Gewächshaus-Leitfaden',
      wa_fab: 'Per WhatsApp fragen', wa_hello: 'Hallo Spaceverse, ich habe eine Frage zu meinem Gewächshaus (aus dem Low-Budget-Gewächshaus-Leitfaden).',
      wa_plan: 'Hallo Spaceverse, hier ist mein Gewächshaus-Plan aus dem Leitfaden. Können Sie ihn prüfen?',
      lite_on: '⚡ Langsames Handy oder Internet? Leichte Seite öffnen', lite_off: '3D-Ansicht zeigen',
      stale: 'Diese Preise wurden vor mehr als 2 Monaten geprüft. Fragen Sie vor dem Kauf 2–3 Händler nach aktuellen Preisen.',
      ex_title: 'So sieht ein Angebotscheck aus', ex_sub: 'Beispielberichte. Kunden und Händler sind zur Veranschaulichung erfunden; die Prüfschritte machen wir wirklich so.',
      ex_label: 'Beispiel',
      oc_cta: 'Angebot selbst prüfen (kostenlos)', oc_cta_sub: 'Haken Sie an, was das Angebot enthält, und geben Sie den Preis ein: Wir zeigen, was fehlt und ob der Preis passt.',
      oc_title: 'Angebot prüfen', oc_size: 'Größe laut Angebot', oc_frame: 'Bauart', oc_inc: 'Was ist im Angebot enthalten?', oc_price: 'Preis des Angebots',
      oc_none: 'Haken Sie mindestens einen Posten an, der im Angebot enthalten ist.', oc_should: 'Die angehakten Posten kosten üblicherweise', oc_fair: 'Wirkt fair für den Umfang.',
      oc_high: 'Wirkt hoch. Fragen Sie nach Einzelpreisen und vergleichen Sie 2–3 Händler.', oc_low: 'Wirkt niedrig. Fragen Sie, was fehlt, und prüfen Sie die Qualität (Plattenstärke, Profile, Schneelast).',
      oc_missing: 'Fehlt im Angebot', oc_real: 'Realistische Gesamtkosten mit den fehlenden Posten', oc_allin: 'Es fehlt nichts Wichtiges.',
      oc_paid: 'Sollen wir es genau prüfen?', oc_note: 'Grobe Schätzung aus den Budget-Tabellen, Preise geprüft im Dezember 2026.', oc_open: 'Angebot prüfen',
      r_delivery: 'Lieferung', r_assembly: 'Montage durch den Händler (Bausätze bis ca. 10 m²)',
      about_t: 'Über diesen Leitfaden', about: [
        'Erstellt von Spaceverse Ltd, einem Planungs- und Designbüro in Dhaka (Bangladesch). Der Leitfaden ist kostenlos und bleibt es.',
        'Unabhängig: Wir verkaufen keine Gewächshäuser und kein Material, kein Händler kann sich eine bessere Platzierung kaufen, und bezahlte Berichte enthalten keine Provisionslinks.',
        'Preise: grobe Schätzungen aus Baumärkten, Online-Handel und Herstellerlisten, zuletzt geprüft im Dezember 2026. Die Seite warnt, wenn sie älter als 2 Monate sind.',
        'Quellen: Bayerische Gartenakademie, Deutscher Wetterdienst, Landesbauordnungen, NABU sowie für Bangladesch DAE, BARI und der Wetterdienst BMD. Siehe Links oben.',
        'Ersetzt keine Statik, keine Beratung durch das Bauamt und keine Fachberatung vor Ort.'
      ],
      report: 'Preis falsch oder veraltet? Schreiben Sie uns per WhatsApp', report_msg: 'Hallo Spaceverse, ein Preis im Gewächshaus-Leitfaden scheint falsch oder veraltet: (Posten, gesehener Preis, Händler oder Website, Ihre Region)'
    }
  };
  function lang() { return body.classList.contains('lang-bn') ? 'bn' : body.classList.contains('lang-de') ? 'de' : 'en'; }
  function t(k) { var l = T[lang()]; return l[k] !== undefined ? l[k] : T.en[k]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function loc() { return { en: 'en-US', bn: 'bn-BD', de: 'de-DE' }[lang()]; }
  function num(n, d) { return Number(n).toLocaleString(loc(), { maximumFractionDigits: d || 0 }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }

  // ------------------------------------------------------------ the plan itself
  function round(n, step) { return Math.round(n / step) * step; }
  function money(place, n) { return place === 'de' ? '€ ' + num(n) : '৳ ' + num(n); }
  function range(place, r) { return money(place, r[0]) + ' – ' + num(r[1]); }

  function compute(s) {
    var place = s.place, a = s.len * s.wid, out = { place: place, a: a, opts: [] };
    if (place === 'de') {
      ['glass', 'alu', 'foil'].forEach(function (k) {
        var r = DE_RATES[k], x = k === 'foil' ? DE_FOIL_EXTRA : [390, 1100];
        // same rounding as the calculator in script.js
        out.opts.push({ k: k, lo: round(a * r[0] + x[0], 10), hi: round(a * r[1] + x[1], 10) });
      });
    } else {
      var kinds = place === 'city' ? ['roof'] : ['gi', 'mix', 'bamboo'];
      kinds.forEach(function (k) {
        var r = BD_RATES[k], lb = BD_LABOUR[k], lab = s.labour ? 1 : 0;
        out.opts.push({ k: k, lo: round(a * (r[0] + lab * lb[0]), 500), hi: round(a * (r[1] + lab * lb[1]), 500) });
      });
    }
    var b = +s.budget || 0;
    out.opts.forEach(function (o) { o.fit = !b ? 'none' : o.hi <= b ? 'fit' : o.lo <= b ? 'tight' : 'over'; });
    // Recommend: without a budget the usual choice; with one, the sturdiest frame that fits, else the cheapest.
    var usual = { de: 'alu', city: 'roof', rural: 'bamboo' }[place];
    if (place === 'de' && a > 10) usual = 'foil';
    var pick = null;
    if (!b) pick = usual;
    else {
      ['fit', 'tight'].some(function (f) {
        var hit = out.opts.filter(function (o) { return o.fit === f && !(place === 'de' && o.k === 'glass' && f !== 'fit'); })[0];
        if (hit) { pick = hit.k; return true; } return false;
      });
      if (!pick) pick = out.opts[out.opts.length - 1].k;
    }
    out.pick = pick;
    out.rec = out.opts.filter(function (o) { return o.k === pick; })[0];
    if (b && out.rec.fit === 'over') {
      // a size that fits the budget with the cheapest frame, using the middle of the price range
      var o = out.rec, perArea = (o.lo + o.hi) / 2 / a, fixed = 0;
      if (place === 'de') { fixed = pick === 'foil' ? (DE_FOIL_EXTRA[0] + DE_FOIL_EXTRA[1]) / 2 : 745; perArea = (DE_RATES[pick][0] + DE_RATES[pick][1]) / 2; }
      var fitA = Math.max(0, (b - fixed) / perArea);
      if (place === 'de') fitA = Math.floor(fitA * 2) / 2; else fitA = Math.floor(fitA / 10) * 10;
      out.fitA = fitA;
      if (fitA > 0) {
        var ratio = s.len / s.wid, w = Math.sqrt(fitA / ratio), l = fitA / w;
        out.fitDims = place === 'de' ? [Math.max(1, Math.round(l * 2) / 2), Math.max(1, Math.round(w * 2) / 2)] : [Math.max(5, Math.round(l)), Math.max(5, Math.round(w))];
      }
    }
    out.rows = rows(s, pick, a);
    return out;
  }
  function rows(s, k, a) {
    var r = [], place = s.place;
    if (place === 'de') {
      r.push(['kit', a * DE_RATES[k][0], a * DE_RATES[k][1]]);
      if (k === 'foil') r.push(['foilx', DE_FOIL_EXTRA[0], DE_FOIL_EXTRA[1]]);
      else DE_EXTRA_ROWS.forEach(function (x) { r.push(x); });
      return r.map(function (x) { return [x[0], round(x[1], 10), round(x[2], 10)]; });
    }
    if (place === 'city') {
      var f = a / 150;
      CITY_ROWS.forEach(function (x) { r.push([x[0], x[1] * f, x[2] * f]); });
    } else {
      var g = a / 500, otherLo = 0, otherHi = 0;
      RURAL_ROWS.forEach(function (x) { if (x[0] !== 'frame') { otherLo += x[1]; otherHi += x[2]; } });
      RURAL_ROWS.forEach(function (x) {
        if (x[0] === 'frame') r.push(['frame', a * BD_RATES[k][0] - otherLo * g, a * BD_RATES[k][1] - otherHi * g]);
        else r.push([x[0], x[1] * g, x[2] * g]);
      });
    }
    if (s.labour) r.push(['labour', a * BD_LABOUR[k][0], a * BD_LABOUR[k][1]]);
    return r.map(function (x) { return [x[0], round(x[1], 100), round(x[2], 100)]; });
  }
  function typeName(k) { return t({ roof: 't_city', bamboo: 't_bamboo', mix: 't_mix', gi: 't_gi', foil: 't_foil', alu: 't_alu', glass: 't_glass' }[k]); }
  function unit(place) { return place === 'de' ? t('m') : t('ft'); }
  function dims(place, l, w) { return num(l, 1) + ' × ' + num(w, 1) + ' ' + unit(place); }
  function areaTxt(place, a) { return num(a, 1) + (place === 'de' ? ' m²' : (lang() === 'bn' ? ' বর্গফুট' : ' ft²')); }

  // ------------------------------------------------------------ make the page agree with the plan
  function applyToPage(s, res) {
    function click(sel) { var b = document.querySelector(sel); if (b) b.click(); }
    function setVal(id, v) { var el = document.getElementById(id); if (el) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }
    if (s.place === 'de') {
      setVal('lenDe', s.len); setVal('widDe', s.wid); setVal('typeDe', res.pick);
    } else {
      click('#trackSwitch [data-track="' + s.place + '"]');
      setVal('len', s.len); setVal('wid', s.wid); setVal('type', res.pick);
      var lab = document.getElementById('labour'); if (lab && lab.checked !== !!s.labour) { lab.checked = !!s.labour; lab.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  }
  // On a one-language page the click opens another page: remember what was open and carry on there.
  function setLangFor(place, kind) {
    var l = lang();
    if (document.documentElement.hasAttribute('data-page-lang') && (place === 'de') !== (l === 'de')) {
      try { sessionStorage.setItem('gp-resume', JSON.stringify([kind, place])); } catch (e) {}
    }
    if (place === 'de' && l !== 'de') { var b = document.querySelector('#langSwitch [data-lang="de"]'); if (b) b.click(); }
    if (place !== 'de' && l === 'de') { var e = document.querySelector('#langSwitch [data-lang="en"]'); if (e) e.click(); }
  }

  // ------------------------------------------------------------ dialog
  var dlg = null, st = null;
  function fresh() {
    var saved = null; try { saved = JSON.parse(store('gh-plan') || 'null'); } catch (e) {}
    var place = lang() === 'de' ? 'de' : body.classList.contains('track-city') ? 'city' : 'rural';
    var s = { step: 1, place: place, len: SIZES[place][1][0], wid: SIZES[place][1][1], labour: true, budget: '' };
    if (saved && saved.place && SIZES[saved.place]) { s.place = saved.place; s.len = saved.len; s.wid = saved.wid; s.labour = saved.labour !== false; s.budget = saved.budget || ''; }
    return s;
  }
  function ensureDlg() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'gs-dlg gp-dlg'; dlg.id = 'gpDialog';
      body.appendChild(dlg);
      dlg.addEventListener('click', onClick);
      dlg.addEventListener('input', onInput); dlg.addEventListener('change', onInput);
      dlg.addEventListener('close', function () { body.classList.remove('sheet-open'); });
    }
  }
  function show() {
    draw();
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    body.classList.add('sheet-open'); dlg.scrollTop = 0;
  }
  function openPlan(startAt) {
    ensureDlg();
    st = fresh(); if (startAt) st.step = startAt;
    show();
  }

  // ------------------------------------------------------------ free offer checker
  var DE_OFFER_EXTRA = [['delivery', 0, 100], ['assembly', 400, 900]];
  function pageVal(id) { var el = document.getElementById(id); return el ? el.value : null; }
  function freshOffer(from) {
    var place = from ? from.place : lang() === 'de' ? 'de' : body.classList.contains('track-city') ? 'city' : 'rural';
    var o = { mode: 'offer', place: place, inc: {}, price: '' };
    if (from) { o.len = from.len; o.wid = from.wid; o.k = from.k; }
    else if (place === 'de') { o.len = +pageVal('lenDe') || 3; o.wid = +pageVal('widDe') || 2; o.k = pageVal('typeDe') || 'alu'; }
    else { o.len = +pageVal('len') || SIZES[place][1][0]; o.wid = +pageVal('wid') || SIZES[place][1][1]; o.k = place === 'city' ? 'roof' : (pageVal('type') || 'bamboo'); }
    if (place !== 'city' && o.k === 'roof') o.k = 'bamboo';
    if (place === 'city') o.k = 'roof';
    o.inc[place === 'de' ? 'kit' : place === 'city' ? 'giframe' : 'frame'] = true;
    return o;
  }
  function offerRows(o) {
    var r = rows({ place: o.place, labour: o.place !== 'de' }, o.k, o.len * o.wid);
    if (o.place === 'de') DE_OFFER_EXTRA.forEach(function (x) { r.push(x); });
    return r;
  }
  function openOffer(from) { ensureDlg(); st = freshOffer(from); show(); }
  function offerKinds(place) { return place === 'de' ? ['foil', 'alu', 'glass'] : place === 'city' ? ['roof'] : ['bamboo', 'mix', 'gi']; }
  function drawOffer() {
    var o = st, cur = o.place === 'de' ? '€' : '৳', step = o.place === 'de' ? '0.5' : '1';
    var h = '<div class="gs-head"><h3>' + esc(t('oc_title')) + '</h3><button type="button" class="gs-x" data-gp="close" aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<div class="gp-seg">' + ['city', 'rural', 'de'].map(function (p) { return '<button type="button" data-gp="oc-place" data-v="' + p + '" class="' + (o.place === p ? 'on' : '') + '">' + esc(t('p_' + p)) + '</button>'; }).join('') + '</div>' +
      '<div class="gs-two"><label>' + esc(t('len')) + ' (' + esc(unit(o.place)) + ')<input name="oc_len" type="number" inputmode="decimal" min="1" step="' + step + '" value="' + esc(o.len) + '"/></label>' +
      '<label>' + esc(t('wid')) + ' (' + esc(unit(o.place)) + ')<input name="oc_wid" type="number" inputmode="decimal" min="1" step="' + step + '" value="' + esc(o.wid) + '"/></label></div>' +
      (offerKinds(o.place).length > 1 ? '<label>' + esc(t('oc_frame')) + '<select name="oc_k">' + offerKinds(o.place).map(function (k) { return '<option value="' + k + '"' + (k === o.k ? ' selected' : '') + '>' + esc(typeName(k)) + '</option>'; }).join('') + '</select></label>' : '') +
      '<p class="gp-q">' + esc(t('oc_inc')) + '</p><div class="gp-inc" id="ocInc"></div>' +
      '<label>' + esc(t('oc_price')) + ' (' + cur + ')<input name="oc_price" type="number" inputmode="numeric" min="0" value="' + esc(o.price) + '"/></label>' +
      '<div id="ocOut" aria-live="polite"></div>';
    dlg.innerHTML = h; offerItems(); offerOut();
  }
  // Only the item list and the result are re-drawn while typing, so the field in use keeps focus
  // and a tap on a button is never lost to a re-render.
  function offerItems() {
    var box = dlg.querySelector('#ocInc'); if (!box) return;
    box.innerHTML = offerRows(st).map(function (r) {
      return '<label class="gp-check"><input type="checkbox" name="oc_inc" value="' + r[0] + '"' + (st.inc[r[0]] ? ' checked' : '') + '/> <span>' + esc(t('r_' + r[0])) + '</span><small>' + esc(num(r[1]) + ' – ' + num(r[2])) + '</small></label>';
    }).join('');
  }
  function offerCalc() {
    var o = st, all = offerRows(o), inc = [0, 0], mis = [0, 0], missing = [];
    all.forEach(function (r) { if (o.inc[r[0]]) { inc[0] += r[1]; inc[1] += r[2]; } else { mis[0] += r[1]; mis[1] += r[2]; missing.push(r); } });
    var p = +o.price || 0, verdict = '';
    if (p && inc[1]) verdict = p > inc[1] * 1.1 ? 'high' : p < inc[0] * 0.85 ? 'low' : 'fair';
    return { inc: inc, mis: mis, missing: missing, p: p, verdict: verdict, any: inc[1] > 0 };
  }
  function offerOut() {
    var out = dlg.querySelector('#ocOut'); if (!out) return;
    var o = st, c = offerCalc(), h = '';
    if (!c.any) { out.innerHTML = '<p class="gp-s">' + esc(t('oc_none')) + '</p>'; return; }
    h += '<div class="gp-res"><p class="gp-cost"><span>' + esc(t('oc_should')) + '</span><b>' + esc(range(o.place, c.inc)) + '</b></p>';
    if (c.verdict) h += '<p class="gp-verdict ' + { fair: 'ok', high: 'bad', low: 'mid' }[c.verdict] + '">' + esc(t('oc_price')) + ' ' + esc(money(o.place, c.p)) + ': ' + esc(t('oc_' + c.verdict)) + '</p>';
    h += '</div>';
    if (c.missing.length) {
      h += '<h4>' + esc(t('oc_missing')) + '</h4><table class="gp-tbl"><tbody>' + c.missing.map(function (r) { return '<tr><td>' + esc(t('r_' + r[0])) + '</td><td class="num">' + esc(num(r[1]) + ' – ' + num(r[2])) + '</td></tr>'; }).join('') + '</tbody></table>';
      if (c.p) h += '<p class="gp-cost" style="margin-top:.6rem"><span>' + esc(t('oc_real')) + '</span><b>' + esc(range(o.place, [c.p + c.mis[0], c.p + c.mis[1]])) + '</b></p>';
    } else h += '<p class="gp-verdict ok">' + esc(t('oc_allin')) + '</p>';
    h += '<p class="gp-s">' + esc(t('oc_note')) + '</p>' +
      '<div class="gp-offer"><p>' + esc(t('oc_paid')) + ' ' + esc(t('quote_s')) + '</p><button type="button" class="gs-btn" data-gp="oc-quote">' + esc(t('quote')) + ' · ' + (o.place === 'de' ? '29 €' : '৳ ' + num(750)) + '</button></div>' +
      '<div class="gs-acts gp-acts"><a class="gs-btn gs-ghost" href="' + esc(waUrl(offerText())) + '" target="_blank" rel="noopener">' + esc(t('wa')) + '</a></div>';
    out.innerHTML = h;
  }
  function offerText() {
    var o = st, c = offerCalc(), all = offerRows(o);
    var lines = [t('wa_plan'), '', t('oc_title') + ': ' + typeName(o.k) + ', ' + dims(o.place, o.len, o.wid) + ' (' + areaTxt(o.place, o.len * o.wid) + ')'];
    if (c.p) lines.push(t('oc_price') + ': ' + money(o.place, c.p));
    lines.push(t('oc_inc') + ' ' + all.filter(function (r) { return o.inc[r[0]]; }).map(function (r) { return t('r_' + r[0]); }).join(', '));
    if (c.missing.length) lines.push(t('oc_missing') + ': ' + c.missing.map(function (r) { return t('r_' + r[0]); }).join(', '));
    return lines.join('\n');
  }
  function head(title) {
    var n = st.step <= 3 ? '<span class="gp-n">' + esc(t('step')) + ' ' + num(st.step) + ' ' + esc(t('of')) + ' ' + num(3) + '</span>' : '';
    return '<div class="gs-head"><h3>' + esc(title) + '</h3><button type="button" class="gs-x" data-gp="close" aria-label="' + esc(t('close')) + '">×</button></div>' + n +
      (st.step <= 3 ? '<div class="gp-bar"><i style="width:' + (st.step * 33.4) + '%"></i></div>' : '');
  }
  function draw() {
    if (st.mode === 'offer') { drawOffer(); return; }
    var h = '', s = st, cur = s.place === 'de' ? '€' : '৳';
    if (s.step === 1) {
      h = head(t('title')) + '<p class="gp-q">' + esc(t('q1')) + '</p><div class="gp-places">' +
        ['city', 'rural', 'de'].map(function (p) {
          return '<button type="button" class="gp-place' + (s.place === p ? ' on' : '') + '" data-gp="place" data-v="' + p + '"><b>' + esc(t('p_' + p)) + '</b><small>' + esc(t('p_' + p + '_s')) + '</small></button>';
        }).join('') + '</div>';
    } else if (s.step === 2) {
      h = head(t('title')) + '<p class="gp-q">' + esc(t('q2')) + '</p><div class="gp-sizes">' +
        SIZES[s.place].map(function (z, i) {
          var on = +s.len === z[0] && +s.wid === z[1];
          return '<button type="button" class="gp-size' + (on ? ' on' : '') + '" data-gp="size" data-i="' + i + '"><b>' + esc(t(['small', 'medium', 'large'][i])) + '</b><small>' + esc(dims(s.place, z[0], z[1])) + '<br>' + esc(areaTxt(s.place, z[0] * z[1])) + '</small></button>';
        }).join('') + '</div>' +
        '<div class="gs-two"><label>' + esc(t('len')) + ' (' + esc(unit(s.place)) + ')<input name="len" type="number" inputmode="decimal" min="1" step="' + (s.place === 'de' ? '0.5' : '1') + '" value="' + esc(s.len) + '"/></label>' +
        '<label>' + esc(t('wid')) + ' (' + esc(unit(s.place)) + ')<input name="wid" type="number" inputmode="decimal" min="1" step="' + (s.place === 'de' ? '0.5' : '1') + '" value="' + esc(s.wid) + '"/></label></div>' +
        (s.place === 'de' ? '' : '<label class="gp-check"><input name="labour" type="checkbox"' + (s.labour ? ' checked' : '') + '/> ' + esc(t('labour')) + '</label>') +
        '<div class="gs-acts"><button type="button" class="gs-btn gs-ghost" data-gp="back">← ' + esc(t('back')) + '</button><button type="button" class="gs-btn" data-gp="next">' + esc(t('next')) + ' →</button></div>';
    } else if (s.step === 3) {
      h = head(t('title')) + '<p class="gp-q">' + esc(t('q3')) + '</p><p class="gp-s">' + esc(t('q3_s')) + '</p>' +
        '<label>' + esc(t('budget')) + ' (' + cur + ')<input name="budget" type="number" inputmode="numeric" min="0" step="' + (s.place === 'de' ? '50' : '1000') + '" value="' + esc(s.budget) + '" placeholder="' + (s.place === 'de' ? '1000' : '40000') + '"/></label>' +
        '<div class="gs-acts"><button type="button" class="gs-btn gs-ghost" data-gp="back">← ' + esc(t('back')) + '</button><button type="button" class="gs-btn" data-gp="show">' + esc(t('show')) + ' →</button></div>';
    } else {
      h = head(t('your_plan')) + result(compute(s), false);
    }
    dlg.innerHTML = h;
    var first = dlg.querySelector('input'); if (first && s.step > 1 && window.innerWidth > 860) first.focus();
  }
  function result(res, forPrint) {
    var s = st, place = s.place, tot = [0, 0], h = '';
    res.rows.forEach(function (r) { tot[0] += r[1]; tot[1] += r[2]; });
    h += '<div class="gp-res"><p class="gp-type">' + esc(typeName(res.pick)) + '</p>' +
      '<p class="gp-dim">' + esc(dims(place, s.len, s.wid)) + ' · ' + esc(areaTxt(place, res.a)) + '</p>' +
      '<p class="gp-cost"><span>' + esc(t('cost')) + '</span><b>' + esc(range(place, [res.rec.lo, res.rec.hi])) + '</b><small>' + esc(place === 'de' ? '' : (s.labour ? t('with_lab') : t('no_lab'))) + '</small></p>';
    if (+s.budget) {
      var f = res.rec.fit, cls = f === 'fit' ? 'ok' : f === 'tight' ? 'mid' : 'bad';
      var msg = f === 'fit' ? t('fits') : f === 'tight' ? t('tight') : t('over') + ' ' + areaTxt(place, res.fitA || 0) + (res.fitDims ? ' (' + t('or_size') + ' ' + dims(place, res.fitDims[0], res.fitDims[1]) + ')' : '') + (lang() === 'bn' ? '।' : '.');
      h += '<p class="gp-verdict ' + cls + '">' + esc(t('budget')) + ' ' + esc(money(place, +s.budget)) + ': ' + esc(msg) + '</p>';
    }
    h += '</div>';
    if (res.opts.length > 1) {
      h += '<h4>' + esc(t('options')) + '</h4><table class="gp-tbl"><tbody>' + res.opts.map(function (o) {
        var tag = o.k === res.pick ? ' <em>' + esc(t('rec')) + '</em>' : '';
        var fit = o.fit === 'none' ? '' : '<span class="gp-f ' + o.fit + '">' + esc(t('opt_' + o.fit)) + '</span>';
        return '<tr' + (o.k === res.pick ? ' class="on"' : '') + '><td>' + esc(typeName(o.k)) + tag + '</td><td class="num">' + esc(range(place, [o.lo, o.hi])) + '</td><td>' + fit + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    h += '<h4>' + esc(t('list')) + '</h4><table class="gp-tbl"><thead><tr><th>' + esc(t('item')) + '</th><th class="num">' + esc(t('amount')) + ' (' + (place === 'de' ? '€' : '৳') + ')</th></tr></thead><tbody>' +
      res.rows.map(function (r) { return '<tr><td>' + esc(t('r_' + r[0])) + '</td><td class="num">' + esc(num(r[1]) + ' – ' + num(r[2])) + '</td></tr>'; }).join('') +
      '<tr class="tot"><th>' + esc(t('total')) + '</th><th class="num">' + esc(num(res.rec.lo) + ' – ' + num(res.rec.hi)) + '</th></tr></tbody></table>' +
      '<p class="gp-s">' + esc(t('checked')) + '</p>';
    h += '<h4>' + esc(t('notes')) + '</h4><ul class="gp-notes">' + t('n_' + place).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    if (forPrint) return h;
    h += '<div class="gp-offer"><p>' + esc(t('quote_s')) + '</p><button type="button" class="gs-btn" data-gp="quote">' + esc(t('quote')) + ' · ' + (place === 'de' ? '29 €' : '৳ ' + num(750)) + '</button></div>' +
      '<div class="gs-acts gp-acts"><button type="button" class="gs-btn gs-ghost" data-gp="print">' + esc(t('print')) + '</button>' +
      '<a class="gs-btn gs-ghost" href="' + esc(waUrl(planText(res))) + '" target="_blank" rel="noopener">' + esc(t('wa')) + '</a>' +
      '<button type="button" class="gs-btn gs-ghost" data-gp="oc-open">' + esc(t('oc_open')) + '</button>' +
      '<button type="button" class="gs-btn gs-ghost" data-gp="full">' + esc(t('full')) + '</button>' +
      '<button type="button" class="gs-btn gs-ghost" data-gp="again">' + esc(t('again')) + '</button></div>';
    return h;
  }
  function planText(res) {
    var s = st, place = s.place;
    var lines = [t('wa_plan'), '', t('plan_for') + ': ' + typeName(res.pick), dims(place, s.len, s.wid) + ' (' + areaTxt(place, res.a) + ')',
      t('cost') + ': ' + range(place, [res.rec.lo, res.rec.hi]) + (place === 'de' ? '' : ' (' + (s.labour ? t('with_lab') : t('no_lab')) + ')')];
    if (+s.budget) lines.push(t('budget') + ': ' + money(place, +s.budget));
    return lines.join('\n');
  }
  function waUrl(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }
  function onInput(e) {
    var el = e.target; if (!el.name) return;
    if (st.mode === 'offer') {
      if (e.type === 'change' && el.name !== 'oc_k') return;   // 'input' already handled it
      if (el.name === 'oc_inc') { st.inc[el.value] = el.checked; offerOut(); }
      else if (el.name === 'oc_price') { st.price = el.value; offerOut(); }
      else if (el.name === 'oc_k') { if (st.k !== el.value) { st.k = el.value; offerItems(); offerOut(); } }
      else if (el.name === 'oc_len' || el.name === 'oc_wid') {
        st[el.name.slice(3)] = el.value;
        if (+st.len > 0 && +st.wid > 0 && +st.len * +st.wid <= (st.place === 'de' ? 200 : 20000)) { offerItems(); offerOut(); }
      }
      return;
    }
    if (el.name === 'labour') st.labour = el.checked;
    else if (el.name === 'len' || el.name === 'wid') { st[el.name] = el.value; dlg.querySelectorAll('.gp-size').forEach(function (b) { b.classList.remove('on'); }); }
    else st[el.name] = el.value;
  }
  function valid() { return +st.len > 0 && +st.wid > 0 && +st.len * +st.wid <= (st.place === 'de' ? 200 : 20000); }
  function onClick(e) {
    if (e.target === dlg) { dlg.close(); return; }
    var b = e.target.closest('[data-gp]'); if (!b) return;
    var a = b.getAttribute('data-gp');
    if (a === 'close') { dlg.close(); return; }
    if (a === 'oc-place') { var np = b.getAttribute('data-v'); setLangFor(np, 'offer'); st = freshOffer({ place: np, len: SIZES[np][1][0], wid: SIZES[np][1][1], k: offerKinds(np)[0] }); drawOffer(); return; }
    if (a === 'oc-open') { var rr = compute(st); openOffer({ place: st.place, len: +st.len, wid: +st.wid, k: rr.pick }); return; }
    if (a === 'oc-quote') {
      var o = st, pre = { size: dims(o.place, o.len, o.wid) + ' (' + areaTxt(o.place, o.len * o.wid) + ')', note: offerText().split('\n').slice(2).join('; ') };
      dlg.close();
      if (window.ghCanBook && window.ghCanBook() && window.ghBook) window.ghBook('check', pre);
      else if (window.ghBookLink) window.open(window.ghBookLink('check'), '_blank', 'noopener');
      return;
    }
    if (a === 'place') {
      var p = b.getAttribute('data-v');
      if (p !== st.place) { st.place = p; st.len = SIZES[p][1][0]; st.wid = SIZES[p][1][1]; st.budget = ''; }
      setLangFor(p, 'plan'); st.step = 2; draw(); return;
    }
    if (a === 'size') { var z = SIZES[st.place][+b.getAttribute('data-i')]; st.len = z[0]; st.wid = z[1]; draw(); return; }
    if (a === 'back') { st.step = Math.max(1, st.step - 1); draw(); return; }
    if (a === 'next') { if (!valid()) { var i = dlg.querySelector('input[name="len"]'); if (i) i.focus(); return; } st.step = 3; draw(); return; }
    if (a === 'show') {
      st.len = +st.len; st.wid = +st.wid; st.step = 4;
      store('gh-plan', JSON.stringify({ place: st.place, len: st.len, wid: st.wid, labour: st.labour, budget: st.budget }));
      var res = compute(st); applyToPage(st, res); draw(); dlg.scrollTop = 0; return;
    }
    if (a === 'again') { st.step = 1; draw(); return; }
    if (a === 'print') { printPlan(); return; }
    if (a === 'full') { dlg.close(); var bud = document.getElementById('budget'); if (bud) bud.scrollIntoView({ behavior: 'smooth' }); return; }
    if (a === 'quote') {
      var r2 = compute(st), pre = { size: dims(st.place, st.len, st.wid) + ' (' + areaTxt(st.place, r2.a) + ')', note: planText(r2).split('\n').slice(2).join('; ') };
      dlg.close();
      if (window.ghCanBook && window.ghCanBook() && window.ghBook) window.ghBook('check', pre);
      else if (window.ghBookLink) window.open(window.ghBookLink('check'), '_blank', 'noopener');
      return;
    }
  }

  // ------------------------------------------------------------ printable one-page plan
  function printPlan() {
    var res = compute(st), el = document.getElementById('gpPrint');
    if (!el) { el = document.createElement('div'); el.id = 'gpPrint'; body.appendChild(el); }
    var d = new Date().toLocaleDateString(loc(), { year: 'numeric', month: 'long', day: 'numeric' });
    el.setAttribute('lang', lang());
    el.innerHTML = '<header><b>🌱 ' + esc(t('plan_for')) + '</b><span>' + esc(d) + '</span></header>' + result(res, true) +
      '<footer>' + esc(t('made')) + ' · ' + esc(location.href.split('#')[0].split('?')[0]) + ' · WhatsApp +' + WHATSAPP + '</footer>';
    body.classList.add('gp-printing');
    var done = function () { body.classList.remove('gp-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(done, 1500); }, 60);
  }

  // ------------------------------------------------------------ page additions
  function ctaHtml(where) {
    return '<div class="gp-cta gp-cta-' + where + '"><button type="button" class="gp-go" data-gp-open="1">' + esc(t('cta')) + ' →</button><p>' + esc(t('cta_sub')) + '</p>' +
      (where === 'hero' ? '<button type="button" class="gp-lite" data-gp-lite="1">' + esc(body.classList.contains('lite') ? t('lite_off') : t('lite_on')) + '</button>' : '') + '</div>';
  }
  var EX = {
    city: {
      en: { h: '150 ft² rooftop net house, Mirpur, Dhaka', q: 'Shop quote: ৳ 68,000', pts: ['Missing: drip line and filter, base plates or sand drums. Add about ৳ 6,000–8,000.', 'GI frame priced at ৳ 28,000: about ৳ 10,000 above two other Dhaka shops for the same pipe size.', 'Ask the shop: pipe wall thickness, galvanising, who fixes the frame to the roof without drilling.', 'Before building: structural engineer’s roof check and the owner’s written permission.'], v: 'Fair price for this scope: ৳ 45,000–52,000.' },
      bn: { h: '১৫০ বর্গফুট ছাদের নেট হাউস, মিরপুর, ঢাকা', q: 'দোকানের কোটেশন: ৳ ৬৮,০০০', pts: ['বাদ পড়েছে: ড্রিপ লাইন ও ছাঁকনি, বেস প্লেট বা বালুর ড্রাম। আরও প্রায় ৳ ৬,০০০–৮,০০০ লাগবে।', 'জিআই কাঠামোর দাম ৳ ২৮,০০০: একই মাপের পাইপে ঢাকার আরও দুই দোকানের চেয়ে প্রায় ৳ ১০,০০০ বেশি।', 'দোকানকে জিজ্ঞেস করুন: পাইপের পুরুত্ব, গ্যালভানাইজিং, ছাদে ছিদ্র না করে কে কাঠামো আটকাবে।', 'বানানোর আগে: স্ট্রাকচারাল ইঞ্জিনিয়ারের ছাদ যাচাই আর মালিকের লিখিত অনুমতি।'], v: 'এই কাজের ন্যায্য দাম: ৳ ৪৫,০০০–৫২,০০০।' }
    },
    rural: {
      en: { h: '500 ft² bamboo house, Mymensingh', q: 'Contractor quote: ৳ 41,000', pts: ['Missing: insect net for the sides and the drip kit. Add about ৳ 9,000–17,000.', 'Film is 100 micron, not UV-stabilised: it lasts one season. Ask for 150–200 micron UV film.', 'No bamboo treatment and posts set straight in the soil: ask for borax treatment and concrete footings.', 'Labour for 6 person-days is fair.'], v: 'Real cost with the missing items: ৳ 50,000–58,000.' },
      bn: { h: '৫০০ বর্গফুট বাঁশের ঘর, ময়মনসিংহ', q: 'ঠিকাদারের কোটেশন: ৳ ৪১,০০০', pts: ['বাদ পড়েছে: পাশের পোকা-রোধী নেট আর ড্রিপ কিট। আরও প্রায় ৳ ৯,০০০–১৭,০০০ লাগবে।', 'পলিথিন ১০০ মাইক্রন, ইউভি-স্ট্যাবিলাইজড নয়: এক মৌসুম টেকে। ১৫০–২০০ মাইক্রন ইউভি পলিথিন চান।', 'বাঁশে কোনো প্রতিরোধ নেই, খুঁটি সরাসরি মাটিতে: বোরাক্স দিয়ে প্রক্রিয়া আর কংক্রিটের গোড়া চান।', '৬ শ্রমদিবসের মজুরি ন্যায্য।'], v: 'বাদ পড়া উপকরণসহ আসল খরচ: ৳ ৫০,০০০–৫৮,০০০।' }
    },
    de: {
      de: { h: 'Alu-Gewächshaus 3 × 2 m, Vorort bei Leipzig', q: 'Angebot Baumarkt: € 899 Bausatz + € 629 Montage', pts: ['Fehlt: Fundament (Montage nur auf fertigem Untergrund). Mit Stahlrahmen und Kies ca. € 150–250 dazurechnen.', 'Fehlt: automatische Fensteröffner. Bei 6 m² sind 2 nötig, ca. € 50–100.', 'Montagepreis gilt nur bis 5 m² Grundfläche: Aufpreis für 6 m² vorher schriftlich bestätigen lassen.', 'Schneelast des Bausatzes prüfen; in schneereichen Lagen eine Firststütze einplanen.'], v: 'Realistische Gesamtkosten: € 1.750–2.000. Eigenmontage zu zweit spart ca. € 600.' }
    }
  };
  function examplesHtml() {
    var l = lang(), cards = [];
    if (l === 'de') cards.push(EX.de.de);
    else { var x = l === 'bn' ? 'bn' : 'en'; cards.push(EX.city[x], EX.rural[x]); }
    return '<div class="gp-ex"><h3>' + esc(t('ex_title')) + '</h3><p class="gp-s">' + esc(t('ex_sub')) + '</p>' + cards.map(function (c) {
      return '<details class="gp-card"><summary><span class="gp-tag">' + esc(t('ex_label')) + '</span> ' + esc(c.h) + '<small>' + esc(c.q) + '</small></summary><ul>' +
        c.pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><p class="gp-v">' + esc(c.v) + '</p></details>';
    }).join('') + '</div>';
  }
  function slot(id, parent, before) {
    var el = document.getElementById(id);
    if (!el && parent) { el = document.createElement('div'); el.id = id; if (before) before.parentNode.insertBefore(el, before); else parent.appendChild(el); }
    return el;
  }
  function renderPage() {
    var heroPanel = document.querySelector('#hero .panel'), budPanel = document.querySelector('#budget .panel');
    var h = slot('gpHero', heroPanel); if (h) h.innerHTML = ctaHtml('hero');
    var serve = document.getElementById('ghServe');
    var b = slot('gpBudget', budPanel, serve);
    if (b) b.innerHTML = ctaHtml('budget');
    var oc = slot('gpOffer', budPanel); if (oc) oc.innerHTML = '<div class="gp-cta"><button type="button" class="gp-go gp-go2" data-gp-offer="1">' + esc(t('oc_cta')) + ' →</button><p>' + esc(t('oc_cta_sub')) + '</p></div>';
    var ex = slot('gpExamples', budPanel); if (ex) ex.innerHTML = examplesHtml();
    var resPanel = document.querySelector('#resources .panel'), ab = slot('gpAbout', resPanel);
    if (ab) ab.innerHTML = '<div class="gp-about"><h3>' + esc(t('about_t')) + '</h3><ul>' + t('about').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p><a href="' + esc(waUrl(t('report_msg'))) + '" target="_blank" rel="noopener">' + esc(t('report')) + ' →</a></p></div>';
    var rp = slot('gpReport', budPanel, document.getElementById('gpOffer'));
    if (rp) rp.innerHTML = '<p class="gp-s gp-report"><a href="' + esc(waUrl(t('report_msg'))) + '" target="_blank" rel="noopener">' + esc(t('report')) + ' →</a></p>';
    var stale = (Date.now() - PRICES_CHECKED.getTime()) / 864e5 > STALE_DAYS;
    var sw = slot('gpStale', budPanel, budPanel && budPanel.children[1]);
    if (sw) sw.innerHTML = stale ? '<p class="gp-stale" role="note">⚠ ' + esc(t('stale')) + '</p>' : '';
    if (fab) { fab.href = waUrl(t('wa_hello')); fab.setAttribute('aria-label', t('wa_fab')); fab.querySelector('span').textContent = t('wa_fab'); }
  }
  // WhatsApp button on every page
  var fab = document.createElement('a');
  fab.id = 'gpWa'; fab.target = '_blank'; fab.rel = 'noopener';
  fab.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.4 3.4 14.8 14.8 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.3z"/></svg><span></span>';
  body.appendChild(fab);

  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-gp-open]'); if (o) { e.preventDefault(); openPlan(); return; }
    var oc = e.target.closest('[data-gp-offer]'); if (oc) { e.preventDefault(); openOffer(); return; }
    var l = e.target.closest('[data-gp-lite]');
    if (l) { store('gh-lite', body.classList.contains('lite') ? '0' : '1'); location.reload(); }
  });
  renderPage();
  var last = lang();
  new MutationObserver(function () {
    var now = lang(); if (now === last) return; last = now; renderPage();
    if (dlg && dlg.open && st) draw();
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  window.ghPlan = openPlan; window.ghOffer = openOffer;
  (function () {
    var v = null; try { v = JSON.parse(sessionStorage.getItem('gp-resume')); sessionStorage.removeItem('gp-resume'); } catch (e) {}
    if (!v || !SIZES[v[1]] || (v[1] === 'de') !== (lang() === 'de')) return;
    var b = document.querySelector('#trackSwitch [data-track="' + v[1] + '"]'); if (b) b.click();
    if (v[0] === 'offer') openOffer(); else { openPlan(2); st.place = v[1]; st.len = SIZES[v[1]][1][0]; st.wid = SIZES[v[1]][1][1]; st.budget = ''; draw(); }
  })();

  // ------------------------------------------------------------ styles (self-contained, reuses shop.js dialog look)
  var css = [
    '.gp-cta{margin:1.2rem 0 .4rem;padding:1rem 1.1rem;border:1px solid var(--leaf-dim);border-radius:14px;background:rgba(var(--leaf-rgb),.08)}',
    '.gp-cta p{margin:.5rem 0 0;font-size:.88rem;color:var(--muted)}',
    '.gp-go{font:inherit;font-weight:600;font-size:1rem;padding:.7rem 1.2rem;min-height:44px;border-radius:999px;border:0;background:var(--leaf);color:var(--on-leaf);cursor:pointer}',
    '.gp-go:hover{background:var(--leaf-hi)}.gp-go:focus-visible,.gp-lite:focus-visible,.gp-place:focus-visible,.gp-size:focus-visible{outline:2px solid var(--amber);outline-offset:2px}',
    '.gp-lite{display:inline-block;margin-top:.7rem;padding:.35rem 0;min-height:32px;border:0;background:none;color:var(--amber);font:inherit;font-size:.85rem;text-decoration:underline;cursor:pointer}',
    '.gp-dlg .gp-n{display:block;font-family:var(--mono);font-size:.7rem;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}',
    '.gp-bar{height:4px;border-radius:4px;background:rgba(255,255,255,.08);margin:.4rem 0 .8rem}.gp-bar i{display:block;height:100%;border-radius:4px;background:var(--leaf)}',
    '.gp-q{margin:.3rem 0 .6rem;font-size:1.05rem;color:var(--ink)}.gp-s{margin:.2rem 0 .6rem;font-size:.8rem;color:var(--muted)}',
    '.gp-places,.gp-sizes{display:grid;gap:.55rem}.gp-sizes{grid-template-columns:repeat(3,1fr)}',
    '.gp-place,.gp-size{display:flex;flex-direction:column;align-items:flex-start;gap:.15rem;text-align:left;padding:.8rem .9rem;min-height:56px;border-radius:12px;border:1px solid var(--glass-line);background:rgba(255,255,255,.04);color:var(--ink);font:inherit;cursor:pointer}',
    '.gp-place b,.gp-size b{font-size:1rem}.gp-place small,.gp-size small{font-size:.78rem;color:var(--muted);line-height:1.35}',
    '.gp-place:hover,.gp-size:hover{border-color:var(--leaf-dim)}.gp-place.on,.gp-size.on{border-color:var(--leaf);background:rgba(var(--leaf-rgb),.14)}',
    '.gp-check{display:flex!important;gap:.5rem;align-items:center;color:var(--ink)!important}.gp-check input{width:auto!important;min-height:0!important}',
    '.gp-res{padding:.8rem .9rem;border-radius:12px;background:rgba(var(--leaf-rgb),.1);border:1px solid var(--leaf-dim)}',
    '.gp-type{margin:0;font-family:var(--serif);font-size:1.2rem}.gp-dim{margin:.1rem 0 .5rem;color:var(--muted);font-size:.85rem}',
    '.gp-cost{margin:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .6rem}.gp-cost span{font-size:.8rem;color:var(--muted)}.gp-cost b{font-size:1.35rem;color:var(--leaf-hi)}.gp-cost small{width:100%;font-size:.75rem;color:var(--muted)}',
    '.gp-verdict{margin:.6rem 0 0;padding:.45rem .6rem;border-radius:8px;font-size:.86rem}.gp-verdict.ok{background:rgba(120,180,110,.18)}.gp-verdict.mid{background:rgba(var(--amber-rgb),.18)}.gp-verdict.bad{background:rgba(220,110,90,.2)}',
    '.gp-dlg h4{margin:1rem 0 .4rem;font-size:.78rem;font-family:var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}',
    '.gp-tbl{width:100%;border-collapse:collapse;font-size:.84rem}.gp-tbl td,.gp-tbl th{padding:.35rem .3rem;border-bottom:1px solid var(--glass-line);text-align:left;vertical-align:top}.gp-tbl .num{text-align:right;white-space:nowrap}',
    '.gp-tbl tr.on td{color:var(--leaf-hi)}.gp-tbl em{font-style:normal;font-size:.7rem;padding:.05rem .4rem;border-radius:6px;background:var(--leaf);color:var(--on-leaf)}.gp-tbl .tot th{border-bottom:0;padding-top:.5rem}',
    '.gp-f{font-size:.72rem;padding:.05rem .4rem;border-radius:6px;white-space:nowrap}.gp-f.fit{background:rgba(120,180,110,.25)}.gp-f.tight{background:rgba(var(--amber-rgb),.25)}.gp-f.over{background:rgba(220,110,90,.25)}',
    '.gp-notes{margin:0;padding-left:1.1rem;font-size:.84rem}.gp-notes li{margin:.25rem 0}',
    '.gp-offer{margin:1rem 0 .2rem;padding:.8rem .9rem;border-radius:12px;border:1px dashed var(--amber)}.gp-offer p{margin:0 0 .6rem;font-size:.86rem}',
    '.gp-acts{flex-wrap:wrap}',
    '.gp-go2{background:transparent;color:var(--leaf-hi);border:1px solid var(--leaf)}.gp-go2:hover{background:rgba(var(--leaf-rgb),.15)}',
    '.gp-seg{display:flex;flex-wrap:wrap;gap:.35rem;margin:.2rem 0 .4rem}.gp-seg button{font:inherit;font-size:.8rem;padding:.4rem .7rem;min-height:36px;border-radius:999px;border:1px solid var(--glass-line);background:none;color:var(--ink);cursor:pointer}.gp-seg button.on{border-color:var(--leaf);background:rgba(var(--leaf-rgb),.15)}',
    '.gp-inc{display:grid;gap:.15rem}.gp-inc .gp-check{display:grid!important;grid-template-columns:auto 1fr auto;gap:.5rem;align-items:center;padding:.35rem 0;border-bottom:1px solid var(--glass-line);margin:0!important;font-size:.86rem}.gp-inc small{color:var(--muted);white-space:nowrap;font-size:.78rem}',
    '.gp-about{margin-top:1.6rem;padding:1rem 1.1rem;border:1px solid var(--glass-line);border-radius:14px;background:rgba(255,255,255,.03)}.gp-about h3{margin:0 0 .4rem}.gp-about ul{margin:0;padding-left:1.1rem;font-size:.9rem}.gp-about li{margin:.3rem 0}.gp-about p{margin:.7rem 0 0}',
    '.gp-report{margin:.2rem 0 0}',
    '.gp-ex{margin-top:1.6rem}.gp-ex h3{margin:0 0 .2rem}.gp-card{margin:.6rem 0;border:1px solid var(--glass-line);border-radius:12px;background:rgba(255,255,255,.03);padding:.2rem .9rem}',
    '.gp-card summary{cursor:pointer;display:block!important;position:relative;padding:.7rem 2.2rem .7rem 0!important;font-weight:600}.gp-card summary::before{display:none!important}.gp-card summary::-webkit-details-marker{display:none}.gp-card summary small{display:block;font-weight:400;color:var(--muted);font-size:.82rem}',
    '.gp-tag{font-family:var(--mono);font-size:.65rem;letter-spacing:.08em;text-transform:uppercase;padding:.08rem .45rem;border-radius:6px;background:rgba(var(--amber-rgb),.25);color:var(--amber)}',
    '.gp-card ul{margin:.2rem 0 .4rem;padding-left:1.1rem;font-size:.88rem}.gp-v{margin:.2rem 0 .8rem;font-weight:600;color:var(--leaf-hi)}',
    '.gp-stale{margin:0 0 .8rem;padding:.55rem .7rem;border-radius:10px;background:rgba(var(--amber-rgb),.18);border:1px solid var(--amber);font-size:.86rem}',
    '#gpWa{position:fixed;left:1rem;bottom:1rem;z-index:21;display:flex;align-items:center;gap:.45rem;padding:.55rem .9rem .55rem .65rem;min-height:44px;border-radius:999px;background:#25d366;color:#0b2a17;font-weight:600;font-size:.85rem;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.35)}',
    '#gpWa svg{width:24px;height:24px;fill:currentColor;flex:none}#gpWa:hover{background:#3ee07a}#gpWa:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    'body.sheet-open #gpWa,body.exploring #gpWa{display:none}',
    '@media (max-width:860px){#gpWa span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#gpWa{padding:.6rem;left:.8rem;bottom:.8rem}.gp-sizes{grid-template-columns:1fr 1fr 1fr}.gp-size{padding:.6rem}}',
    // light page: text first, no 3D
    'body.lite #scene,body.lite #veil,body.lite #hotspots,body.lite #exploreBtn{display:none!important}',
    'body.lite{background:#16140f}body.lite .chapter{min-height:0;padding:4.8rem 5vw 1.2rem;justify-content:center}',
    'body.lite .chapter .panel{opacity:1!important;transform:none!important;width:min(860px,100%)!important;margin:0 auto}',
    'body.lite .chapter .panel > *{animation:none!important;opacity:1!important;transform:none!important;translate:none!important}',
    'body.lite .hero{padding-top:5.5rem}',
    // print only the plan
    '#gpPrint{display:none}',
    '@media print{body.gp-printing > *:not(#gpPrint){display:none!important}body.gp-printing{background:#fff!important;color:#111!important}',
    'body.gp-printing #gpPrint{display:block!important;color:#111;font:11pt/1.45 system-ui,"Hind Siliguri","Noto Sans Bengali",sans-serif;padding:0}',
    '#gpPrint header{display:flex;justify-content:space-between;border-bottom:2px solid #333;padding-bottom:6pt;margin-bottom:10pt;font-size:14pt}',
    '#gpPrint .gp-res{border:1px solid #999;border-radius:6pt;padding:8pt;background:none}#gpPrint .gp-type{font-size:15pt;margin:0}#gpPrint .gp-cost b{font-size:14pt;color:#111}#gpPrint .gp-cost span,#gpPrint .gp-cost small,#gpPrint .gp-dim,#gpPrint .gp-s{color:#444}',
    '#gpPrint h4{font-size:9pt;letter-spacing:.06em;text-transform:uppercase;margin:12pt 0 4pt;color:#333}#gpPrint table{width:100%;border-collapse:collapse}#gpPrint td,#gpPrint th{border-bottom:1px solid #bbb;padding:3pt;text-align:left}#gpPrint .num{text-align:right}',
    '#gpPrint em{font-style:normal;font-weight:600}#gpPrint .gp-verdict{border:1px solid #999;padding:4pt 6pt}#gpPrint .gp-f{border:1px solid #999}#gpPrint tr.on td{color:#111;font-weight:600}',
    '#gpPrint footer{margin-top:14pt;padding-top:6pt;border-top:1px solid #999;font-size:8.5pt;color:#444}}'
  ].join('\n');
  var styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);
})();
