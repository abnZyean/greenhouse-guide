/* Greenhouse Guide app: Today, Guide, Calendar, Budget, Planner.
   Works fully offline. The guide chapters are the website's own content (see tools/build-web.mjs). */
(function () {
  'use strict';
  var Native = window.Android || null;
  var LANGS = ['en', 'bn', 'de'];
  var LOCALE = { en: 'en-GB', bn: 'bn-BD', de: 'de-DE' };

  // ------------------------------------------------------------------ strings
  var T = {
    appName: { en: 'Greenhouse Guide', bn: 'গ্রিনহাউস গাইড', de: 'Gewächshaus-Ratgeber' },
    tagline: { en: 'Low-budget greenhouse farming, step by step', bn: 'কম খরচে গ্রিনহাউস চাষ, ধাপে ধাপে', de: 'Ein kleines Gewächshaus, Schritt für Schritt' },
    tabToday: { en: 'Today', bn: 'আজ', de: 'Heute' },
    tabGuide: { en: 'Guide', bn: 'গাইড', de: 'Ratgeber' },
    tabCal: { en: 'Calendar', bn: 'ক্যালেন্ডার', de: 'Kalender' },
    tabBudget: { en: 'Budget', bn: 'বাজেট', de: 'Budget' },
    tabPlan: { en: 'Planner', bn: 'পরিকল্পনা', de: 'Planer' },
    morning: { en: 'Good morning', bn: 'শুভ সকাল', de: 'Guten Morgen' },
    afternoon: { en: 'Good afternoon', bn: 'শুভ দুপুর', de: 'Guten Tag' },
    evening: { en: 'Good evening', bn: 'শুভ সন্ধ্যা', de: 'Guten Abend' },
    regionRural: { en: 'Rural Bangladesh', bn: 'গ্রাম, বাংলাদেশ', de: 'Ländliches Bangladesch' },
    regionCity: { en: 'Dhaka rooftop', bn: 'ঢাকার ছাদ', de: 'Dach in Dhaka' },
    regionDe: { en: 'Germany', bn: 'জার্মানি', de: 'Deutschland' },
    regionRuralSub: { en: 'Polyhouse on farmland, bamboo or GI frame', bn: 'জমিতে পলিহাউস, বাঁশ বা জিআই কাঠামো', de: 'Folienhaus auf dem Feld, Bambus oder Stahlrohr' },
    regionCitySub: { en: 'Net house on a flat roof, crops in bags', bn: 'সমতল ছাদে নেট হাউস, ব্যাগে চাষ', de: 'Netzhaus auf dem Flachdach, Kultur im Sack' },
    regionDeSub: { en: 'Garden greenhouse for winter and summer', bn: 'শীত ও গ্রীষ্মের জন্য বাগানের গ্রিনহাউস', de: 'Gartengewächshaus für Winter und Sommer' },
    deCity: { en: 'City', bn: 'শহর', de: 'Stadt' }, deSub: { en: 'Suburb', bn: 'উপশহর', de: 'Vorort' }, deVil: { en: 'Village', bn: 'গ্রাম', de: 'Dorf' },
    thisMonth: { en: 'This month', bn: 'এই মাসে', de: 'Diesen Monat' },
    sowNow: { en: 'Sow', bn: 'বীজ বুনুন', de: 'Säen' },
    plantNow: { en: 'Plant seedlings', bn: 'চারা লাগান', de: 'Pflanzen' },
    harvestNow: { en: 'Can be picked', bn: 'তোলা যায়', de: 'Ernten' },
    nothing: { en: 'Nothing this month', bn: 'এ মাসে নেই', de: 'Diesen Monat nichts' },
    comingUp: { en: 'Coming up', bn: 'সামনের কাজ', de: 'Als Nächstes' },
    seeAll: { en: 'See all', bn: 'সব দেখুন', de: 'Alle' },
    noTasks: { en: 'No tasks yet. Plan a crop and the app will remind you when to transplant, feed and harvest.', bn: 'এখনো কোনো কাজ নেই। একটি ফসল পরিকল্পনা করুন, অ্যাপ রোপণ, সার ও ফসল তোলার সময় মনে করিয়ে দেবে।', de: 'Noch keine Aufgaben. Planen Sie eine Kultur, und die App erinnert Sie an Pflanzen, Düngen und Ernten.' },
    planCrop: { en: 'Plan a crop', bn: 'ফসল পরিকল্পনা', de: 'Kultur planen' },
    climateCheck: { en: 'Climate check', bn: 'আবহাওয়া যাচাই', de: 'Klima-Check' },
    climateSub: { en: 'What does your thermometer say inside?', bn: 'ভেতরের থার্মোমিটারে কত দেখাচ্ছে?', de: 'Was zeigt Ihr Thermometer innen?' },
    temp: { en: 'Temperature', bn: 'তাপমাত্রা', de: 'Temperatur' },
    humidity: { en: 'Humidity', bn: 'আর্দ্রতা', de: 'Luftfeuchte' },
    quickGuide: { en: 'Start here', bn: 'এখান থেকে শুরু', de: 'Hier anfangen' },
    setup: { en: 'Your setup checklist', bn: 'আপনার প্রস্তুতির চেকলিস্ট', de: 'Ihre Checkliste' },
    setupSub: { en: 'items done', bn: 'টি কাজ শেষ', de: 'Punkte erledigt' },
    guideTitle: { en: 'The guide', bn: 'গাইড', de: 'Der Ratgeber' },
    guideSub: { en: 'How to build and grow, step by step', bn: 'কীভাবে বানাবেন ও চাষ করবেন, ধাপে ধাপে', de: 'Bauen und anbauen, Schritt für Schritt' },
    search: { en: 'Search the guide', bn: 'গাইডে খুঁজুন', de: 'Im Ratgeber suchen' },
    noResults: { en: 'No matches', bn: 'কিছু পাওয়া যায়নি', de: 'Keine Treffer' },
    read: { en: 'Read', bn: 'পড়া হয়েছে', de: 'Gelesen' },
    deGuideNote: { en: 'The Germany guide is written in German.', bn: 'জার্মানির গাইডটি জার্মান ভাষায় লেখা।', de: '' },
    calTitle: { en: 'Crop calendar', bn: 'ফসলের ক্যালেন্ডার', de: 'Pflanzkalender' },
    calSub: { en: 'When to sow, plant out and harvest', bn: 'কখন বুনবেন, রোপণ করবেন ও তুলবেন', de: 'Wann säen, pflanzen und ernten' },
    legendSow: { en: 'Sow seeds', bn: 'বীজ বোনা', de: 'Säen' },
    legendPlant: { en: 'Plant seedlings', bn: 'চারা লাগানো', de: 'Pflanzen' },
    legendHarvest: { en: 'Pick', bn: 'তোলা', de: 'Ernte' },
    daysToHarvest: { en: 'days to first harvest', bn: 'দিনে প্রথম ফসল', de: 'Tage bis zur ersten Ernte' },
    fromPlanting: { en: 'after planting seedlings', bn: 'চারা লাগানোর পর', de: 'nach dem Pflanzen' },
    fromSowing: { en: 'after sowing', bn: 'বপনের পর', de: 'nach der Aussaat' },
    seedlingAge: { en: 'until seedlings can be planted', bn: 'পর চারা লাগানো যায়', de: 'bis zum Auspflanzen' },
    readyIn: { en: 'until seedlings are ready to sell', bn: 'পর চারা বিক্রি করা যায়', de: 'bis die Setzlinge fertig sind' },
    days: { en: 'days', bn: 'দিন', de: 'Tage' },
    addToPlanner: { en: 'Add to my planner', bn: 'আমার পরিকল্পনায় যোগ করুন', de: 'Zum Planer hinzufügen' },
    calNote: { en: 'Timings are general guides. Check local varieties with your Upazila Agriculture Officer or BARI.', bn: 'সময়গুলো সাধারণ নির্দেশিকা। স্থানীয় জাতের জন্য উপজেলা কৃষি কর্মকর্তা বা বারি-র পরামর্শ নিন।', de: 'Zeiten sind Richtwerte für mittlere Lagen. In kalten Lagen 1–2 Wochen später, im Rheintal früher.' },
    budgetTitle: { en: 'Cost estimator', bn: 'খরচের হিসাব', de: 'Kostenrechner' },
    budgetSub: { en: 'A rough range for your size and frame', bn: 'আপনার মাপ ও কাঠামো অনুযায়ী আনুমানিক খরচ', de: 'Eine grobe Spanne für Größe und Bauart' },
    length: { en: 'Length', bn: 'দৈর্ঘ্য', de: 'Länge' },
    width: { en: 'Width', bn: 'প্রস্থ', de: 'Breite' },
    frame: { en: 'Frame', bn: 'কাঠামো', de: 'Bauart' },
    fBamboo: { en: 'Bamboo', bn: 'বাঁশ', de: 'Bambus' },
    fMix: { en: 'Bamboo + GI', bn: 'বাঁশ + জিআই', de: 'Bambus + Stahl' },
    fGi: { en: 'Full GI pipe', bn: 'পুরো জিআই পাইপ', de: 'Verzinktes Rohr' },
    fRoof: { en: 'Rooftop net house', bn: 'ছাদের নেট হাউস', de: 'Dach-Netzhaus' },
    fFoil: { en: 'Foil tunnel', bn: 'পলি টানেল', de: 'Folie / Folientunnel' },
    fAlu: { en: 'Aluminium + twin-wall', bn: 'অ্যালুমিনিয়াম + টুইন-ওয়াল', de: 'Alu + Stegplatten' },
    fGlass: { en: 'Aluminium + glass', bn: 'অ্যালুমিনিয়াম + কাচ', de: 'Alu + Glas (ESG)' },
    labour: { en: 'Add workers’ wages', bn: 'শ্রমিকের মজুরি যোগ করুন', de: 'Angestellte Arbeitskraft einrechnen' },
    listen: { en: 'Listen', bn: 'শুনুন', de: 'Anhören' },
    stopListen: { en: 'Stop', bn: 'থামুন', de: 'Stopp' },
    noVoice: { en: 'This phone has no reading voice.', bn: 'এই ফোনে পড়ে শোনানোর কণ্ঠ নেই।', de: 'Dieses Telefon hat keine Vorlesestimme.' },
    voiceTitle: { en: 'Install a reading voice', bn: 'পড়ে শোনানোর কণ্ঠ চালু করুন', de: 'Vorlesestimme installieren' },
    voiceText: { en: 'To read aloud in {l}, the phone needs its {l} voice once. Open the voice settings, choose the speech engine (often Google), then "Install voice data" and pick {l}. After that it works without internet.', bn: '{l} ভাষায় পড়ে শোনাতে ফোনে একবার {l} কণ্ঠ নামাতে হবে। কণ্ঠের সেটিং খুলুন, স্পিচ ইঞ্জিন (সাধারণত Google) বেছে নিন, তারপর "ভয়েস ডেটা ইনস্টল করুন" থেকে {l} বেছে নিন। এরপর ইন্টারনেট ছাড়াই চলবে।', de: 'Zum Vorlesen auf {l} braucht das Telefon einmal die {l} Stimme. Öffnen Sie die Spracheinstellungen, wählen Sie die Sprachausgabe (meist Google), dann „Sprachdaten installieren“ und {l}. Danach geht es ohne Internet.' },
    openVoice: { en: 'Open voice settings', bn: 'কণ্ঠের সেটিং খুলুন', de: 'Spracheinstellungen öffnen' },
    langName: { en: 'English', bn: 'বাংলা', de: 'Deutsch' },
    readChapter: { en: 'Read this chapter aloud', bn: 'এই অধ্যায় পড়ে শোনান', de: 'Kapitel vorlesen' },
    helpTitle: { en: 'Ask an expert by phone', bn: 'ফোনে কৃষি পরামর্শ নিন', de: 'Telefonische Beratung' },
    helpSub: { en: 'Krishi Call Centre 16123: government farm advice from agriculture officers. Small call charge.', bn: 'কৃষি কল সেন্টার ১৬১২৩: কৃষি কর্মকর্তাদের সরকারি পরামর্শ। সামান্য কল চার্জ।', de: 'Krishi Call Centre 16123 (Bangladesch): staatliche Agrarberatung am Telefon.' },
    call: { en: 'Call 16123', bn: '১৬১২৩-এ কল করুন', de: '16123 anrufen' },
    saveReading: { en: 'Save this reading', bn: 'এই মাপ রাখুন', de: 'Messwert speichern' },
    readingSaved: { en: 'Reading saved', bn: 'মাপ রাখা হয়েছে', de: 'Messwert gespeichert' },
    lowHigh: { en: 'Lowest {a} · highest {b}', bn: 'সর্বনিম্ন {a} · সর্বোচ্চ {b}', de: 'Tiefstwert {a} · Höchstwert {b}' },
    last7: { en: 'Last 7 days', bn: 'গত ৭ দিন', de: 'Letzte 7 Tage' },
    readings: { en: 'Your readings', bn: 'আপনার মাপ', de: 'Ihre Messwerte' },
    tMoney: { en: 'Harvest & money', bn: 'ফসল ও আয়-ব্যয়', de: 'Ernte & Kosten' },
    logHarvest: { en: 'Log a harvest', bn: 'ফসল তোলা লিখুন', de: 'Ernte eintragen' },
    logCost: { en: 'Log a cost', bn: 'খরচ লিখুন', de: 'Ausgabe eintragen' },
    kgU: { en: 'kg', bn: 'কেজি', de: 'kg' },
    kg: { en: 'Amount (kg)', bn: 'পরিমাণ (কেজি)', de: 'Menge (kg)' },
    soldFor: { en: 'Sold for (optional)', bn: 'বিক্রি করে পেলেন (ঐচ্ছিক)', de: 'Verkauft für (optional)' },
    costWhat: { en: 'What did you buy or pay for?', bn: 'কী কিনলেন বা কিসের খরচ?', de: 'Wofür war die Ausgabe?' },
    amount: { en: 'Amount', bn: 'টাকার পরিমাণ', de: 'Betrag' },
    crop: { en: 'Crop', bn: 'ফসল', de: 'Kultur' },
    earned: { en: 'Earned', bn: 'আয়', de: 'Einnahmen' },
    spent: { en: 'Spent', bn: 'খরচ', de: 'Ausgaben' },
    profit: { en: 'Profit', bn: 'লাভ', de: 'Gewinn' },
    loss: { en: 'Loss', bn: 'লোকসান', de: 'Verlust' },
    harvested: { en: 'Harvested', bn: 'তোলা হয়েছে', de: 'Geerntet' },
    perCrop: { en: 'By crop', bn: 'ফসল অনুযায়ী', de: 'Nach Kultur' },
    recent: { en: 'Recent entries', bn: 'সাম্প্রতিক হিসাব', de: 'Letzte Einträge' },
    noMoney: { en: 'Write down each harvest and each cost. The app adds them up and shows your profit per crop.', bn: 'প্রতিবার ফসল তোলা ও প্রতিটি খরচ লিখে রাখুন। অ্যাপ যোগ করে প্রতিটি ফসলের লাভ দেখাবে।', de: 'Tragen Sie jede Ernte und jede Ausgabe ein. Die App rechnet zusammen und zeigt, was jede Kultur bringt.' },
    otherCost: { en: 'Other', bn: 'অন্যান্য', de: 'Sonstiges' },
    getPlan: { en: 'Get my plan in 3 steps', bn: '৩ ধাপে আমার পরিকল্পনা', de: 'Mein Plan in 3 Schritten' },
    getPlanSub: { en: 'Place, size and budget: one recommended greenhouse, its cost, a material list and a printable plan.', bn: 'জায়গা, মাপ ও বাজেট দিন: একটি উপযুক্ত গ্রিনহাউস, খরচ, মালামালের তালিকা ও প্রিন্ট করার মতো পরিকল্পনা।', de: 'Ort, Größe und Budget: ein passendes Gewächshaus, Kosten, Materialliste und ein Plan zum Ausdrucken.' },
    designTitle: { en: 'Get your quote checked or your greenhouse designed', bn: 'খরচ যাচাই বা গ্রিনহাউস ডিজাইন করিয়ে নিন', de: 'Angebot prüfen oder Gewächshaus planen lassen' },
    designSub: { en: 'Paid service by Spaceverse Ltd. Booking opens on spaceverseltd.com.', bn: 'স্পেসভার্স লিমিটেডের পেইড সেবা। বুকিং spaceverseltd.com-এ খুলবে।', de: 'Kostenpflichtiger Service von Spaceverse Ltd. Die Buchung öffnet sich auf spaceverseltd.com.' },
    labourOut: { en: 'Workers’ wages not included', bn: 'শ্রমিকের মজুরি ধরা হয়নি', de: 'Ohne Arbeitskraft' },
    labourIn: { en: 'Includes workers’ wages', bn: 'শ্রমিকের মজুরি সহ', de: 'Mit Arbeitskraft' },
    extrasOut: { en: 'Kit only, without foundation and accessories', bn: 'শুধু কিট, ভিত ও সরঞ্জাম ছাড়া', de: 'Nur Bausatz, ohne Fundament und Zubehör' },
    extrasIn: { en: 'Includes foundation and accessories', bn: 'ভিত ও সরঞ্জাম সহ', de: 'Mit Fundament und Zubehör' },
    sizeHint: { en: 'Enter a length and width above.', bn: 'উপরে দৈর্ঘ্য ও প্রস্থ লিখুন।', de: 'Oben Länge und Breite eingeben.' },
    extras: { en: 'Include foundation and accessories', bn: 'ভিত ও সরঞ্জাম সহ', de: 'Zubehör & Fundament einrechnen' },
    area: { en: 'Area', bn: 'আয়তন', de: 'Fläche' },
    estimate: { en: 'Estimated cost', bn: 'আনুমানিক খরচ', de: 'Geschätzte Kosten' },
    perUnit: { en: 'per', bn: 'প্রতি', de: 'pro' },
    split: { en: 'Where the money goes', bn: 'টাকা কোথায় যায়', de: 'Wohin das Geld geht' },
    splitNote: { en: 'Example split of the middle of the range, from the guide’s sample budget.', bn: 'গাইডের নমুনা বাজেট থেকে আনুমানিক ভাগ।', de: 'Ungefähre Aufteilung nach dem Beispielbudget im Ratgeber.' },
    saveEstimate: { en: 'Save estimate', bn: 'হিসাব সংরক্ষণ', de: 'Schätzung speichern' },
    shareEstimate: { en: 'Share', bn: 'শেয়ার', de: 'Teilen' },
    saved: { en: 'Saved estimates', bn: 'সংরক্ষিত হিসাব', de: 'Gespeicherte Schätzungen' },
    roughNote: { en: 'All prices are rough estimates. Get 2–3 local quotes before buying.', bn: 'সব দাম আনুমানিক। কেনার আগে ২–৩টি দোকানে দাম যাচাই করুন।', de: 'Alle Preise sind grobe Schätzungen (Ende 2026). Angebote vergleichen.' },
    sFrame: { en: 'Frame', bn: 'কাঠামো', de: 'Bausatz / Gerüst' },
    sCover: { en: 'UV film cover', bn: 'ইউভি পলিথিন', de: 'Folie / Abdeckung' },
    sNets: { en: 'Insect and shade nets', bn: 'পোকা-রোধী ও শেড নেট', de: 'Schattiernetz, Vlies' },
    sFix: { en: 'Ropes, wire, clips', bn: 'দড়ি, তার, ক্লিপ', de: 'Tisch, Regal, Schnüre' },
    sWater: { en: 'Drip and water tank', bn: 'ড্রিপ ও পানির ট্যাংক', de: 'Regentonne, Tropfbewässerung' },
    sSoil: { en: 'Compost, cocopeat, mulch', bn: 'কম্পোস্ট, কোকোপিট, মালচ', de: 'Kompost, Erde, Mulch' },
    sSeed: { en: 'Seeds, traps, neem oil', bn: 'বীজ, ফাঁদ, নিম তেল', de: 'Saatgut, Gelbtafeln, Nützlinge' },
    sLabour: { en: 'Labour', bn: 'শ্রমিক', de: 'Arbeitskraft' },
    sPots: { en: 'Grow bags and stands', bn: 'গ্রো ব্যাগ ও স্ট্যান্ড', de: 'Pflanzsäcke und Gestelle' },
    sFound: { en: 'Foundation', bn: 'ভিত', de: 'Fundament' },
    sVent: { en: 'Automatic vent openers', bn: 'স্বয়ংক্রিয় জানালা', de: 'Automatische Fensteröffner' },
    sHeat: { en: 'Thermometer, frost guard', bn: 'থার্মোমিটার, ফ্রস্ট গার্ড', de: 'Thermometer, Frostwächter' },
    planTitle: { en: 'My greenhouse', bn: 'আমার গ্রিনহাউস', de: 'Mein Gewächshaus' },
    planSub: { en: 'Crops, tasks and reminders', bn: 'ফসল, কাজ ও রিমাইন্ডার', de: 'Kulturen, Aufgaben, Erinnerungen' },
    tasks: { en: 'Tasks', bn: 'কাজ', de: 'Aufgaben' },
    myCrops: { en: 'My crops', bn: 'আমার ফসল', de: 'Meine Kulturen' },
    overdue: { en: 'Overdue', bn: 'সময় পেরিয়েছে', de: 'Überfällig' },
    today: { en: 'Today', bn: 'আজ', de: 'Heute' },
    thisWeek: { en: 'Next 7 days', bn: 'আগামী ৭ দিন', de: 'Nächste 7 Tage' },
    later: { en: 'Later', bn: 'পরে', de: 'Später' },
    done: { en: 'Done', bn: 'সম্পন্ন', de: 'Erledigt' },
    addCrop: { en: 'Add a crop', bn: 'ফসল যোগ করুন', de: 'Kultur hinzufügen' },
    addTask: { en: 'Add a task', bn: 'কাজ যোগ করুন', de: 'Aufgabe hinzufügen' },
    addBuild: { en: 'Plan the build', bn: 'নির্মাণ পরিকল্পনা', de: 'Aufbau planen' },
    buildSub: { en: 'Turns the guide’s week-by-week setup into tasks', bn: 'গাইডের সপ্তাহভিত্তিক প্রস্তুতিকে কাজে পরিণত করে', de: 'Macht aus dem Zeitplan des Ratgebers Aufgaben' },
    crop: { en: 'Crop', bn: 'ফসল', de: 'Kultur' },
    sowDate: { en: 'Sowing date', bn: 'বপনের তারিখ', de: 'Aussaattermin' },
    plantDate: { en: 'Planting date', bn: 'রোপণের তারিখ', de: 'Pflanztermin' },
    startDate: { en: 'Start date', bn: 'শুরুর তারিখ', de: 'Startdatum' },
    bedLabel: { en: 'Bed or label (optional)', bn: 'বেড বা নাম (ঐচ্ছিক)', de: 'Beet oder Name (optional)' },
    taskText: { en: 'What needs doing?', bn: 'কী করতে হবে?', de: 'Was ist zu tun?' },
    date: { en: 'Date', bn: 'তারিখ', de: 'Datum' },
    add: { en: 'Add', bn: 'যোগ করুন', de: 'Hinzufügen' },
    cancel: { en: 'Cancel', bn: 'বাতিল', de: 'Abbrechen' },
    remove: { en: 'Remove', bn: 'মুছুন', de: 'Entfernen' },
    removeCrop: { en: 'Remove this crop and its tasks?', bn: 'এই ফসল ও এর কাজগুলো মুছবেন?', de: 'Diese Kultur und ihre Aufgaben entfernen?' },
    noCrops: { en: 'Nothing planted yet.', bn: 'এখনো কিছু লাগানো হয়নি।', de: 'Noch nichts gepflanzt.' },
    added: { en: 'Added to your planner', bn: 'পরিকল্পনায় যোগ হয়েছে', de: 'Zum Planer hinzugefügt' },
    sown: { en: 'Sown', bn: 'বোনা হয়েছে', de: 'Gesät' },
    expected: { en: 'First harvest', bn: 'প্রথম ফসল', de: 'Erste Ernte' },
    progress: { en: 'Progress', bn: 'অগ্রগতি', de: 'Fortschritt' },
    tSow: { en: 'Sow {c}', bn: '{c}: বীজ বুনুন', de: '{c} säen' },
    tSowTray: { en: 'Sow seed trays for seedlings{l}', bn: 'চারার জন্য ট্রেতে বীজ বুনুন{l}', de: 'Anzuchtschalen säen{l}' },
    tCheck: { en: '{c}: check the seeds have sprouted; keep the soil moist', bn: '{c}: বীজ থেকে চারা উঠেছে কি না দেখুন; মাটি ভেজা রাখুন', de: '{c}: Keimung prüfen, Erde feucht halten' },
    tPlant: { en: 'Plant {c} seedlings in the beds (put them in the sun 3 days before)', bn: '{c}: চারা বেডে লাগান (৩ দিন আগে থেকে রোদে রাখুন)', de: '{c} auspflanzen (3 Tage vorher abhärten)' },
    tPlantOnly: { en: 'Plant {c}', bn: '{c} লাগান', de: '{c} pflanzen' },
    tFeed: { en: 'Feed {c}: compost tea or diluted vermicompost', bn: '{c}: কম্পোস্ট চা বা পাতলা ভার্মিকম্পোস্ট দিন', de: '{c} düngen: Komposttee oder verdünnter Wurmhumus' },
    tScout: { en: 'Check {c} for pests (leaf undersides, yellow traps)', bn: '{c}: পোকা দেখুন (পাতার নিচে, হলুদ ফাঁদ)', de: '{c}: auf Schädlinge prüfen (Blattunterseiten, Gelbtafeln)' },
    tHarvest: { en: 'First harvest of {c} expected', bn: '{c}: প্রথম ফসল তোলার সময়', de: 'Erste Ernte {c} erwartet' },
    tSell: { en: 'Seedlings ready to plant or sell{l}', bn: 'চারা লাগানো বা বিক্রির জন্য তৈরি{l}', de: 'Setzlinge fertig zum Pflanzen oder Verkaufen{l}' },
    tBuild: { en: 'Build week {w}: {s}', bn: 'নির্মাণ সপ্তাহ {w}: {s}', de: 'Aufbau Woche {w}: {s}' },
    settings: { en: 'Settings', bn: 'সেটিংস', de: 'Einstellungen' },
    language: { en: 'Language', bn: 'ভাষা', de: 'Sprache' },
    region: { en: 'Where do you grow?', bn: 'কোথায় চাষ করবেন?', de: 'Wo bauen Sie?' },
    deArea: { en: 'Area in Germany', bn: 'জার্মানিতে এলাকা', de: 'Gebiet' },
    theme: { en: 'Colours', bn: 'রং', de: 'Darstellung' },
    light: { en: 'Light', bn: 'হালকা', de: 'Hell' },
    dark: { en: 'Dark', bn: 'গাঢ়', de: 'Dunkel' },
    auto: { en: 'Phone setting', bn: 'ফোনের সেটিং', de: 'Wie das Telefon' },
    reminders: { en: 'Reminders', bn: 'রিমাইন্ডার', de: 'Erinnerungen' },
    remindersSub: { en: 'Remind me on the morning of each task', bn: 'প্রতিটি কাজের দিন সকালে মনে করিয়ে দিন', de: 'Am Morgen jeder Aufgabe erinnern' },
    blocked: { en: 'Reminders are blocked by the phone. Tap to allow them.', bn: 'ফোন রিমাইন্ডার বন্ধ রেখেছে। চালু করতে চাপুন।', de: 'Das Telefon blockiert Erinnerungen. Zum Erlauben tippen.' },
    nextReminder: { en: 'Next reminder: {d}', bn: 'পরের রিমাইন্ডার: {d}', de: 'Nächste Erinnerung: {d}' },
    noReminder: { en: 'No reminders planned yet.', bn: 'এখনো কোনো রিমাইন্ডার নেই।', de: 'Noch keine Erinnerungen geplant.' },
    remindAt: { en: 'Remind me at', bn: 'রিমাইন্ড করার সময়', de: 'Erinnern um' },
    on: { en: 'On', bn: 'চালু', de: 'An' }, off: { en: 'Off', bn: 'বন্ধ', de: 'Aus' },
    backup: { en: 'Back up my data', bn: 'ডেটা ব্যাকআপ', de: 'Daten sichern' },
    backupSub: { en: 'Save a copy of your crops and tasks', bn: 'আপনার ফসল ও কাজের একটি কপি রাখুন', de: 'Eine Kopie Ihrer Kulturen und Aufgaben speichern' },
    restore: { en: 'Bring back a saved copy', bn: 'আগের কপি ফিরিয়ে আনুন', de: 'Gespeicherte Kopie zurückholen' },
    restoreAsk: { en: 'This replaces all crops, tasks and estimates on this phone with the copy. Continue?', bn: 'এতে এই ফোনের সব ফসল, কাজ ও হিসাব কপির তথ্য দিয়ে বদলে যাবে। চালিয়ে যাবেন?', de: 'Damit werden alle Kulturen, Aufgaben und Schätzungen auf diesem Telefon ersetzt. Fortfahren?' },
    yesReplace: { en: 'Yes, replace', bn: 'হ্যাঁ, বদলান', de: 'Ja, ersetzen' },
    yesRemove: { en: 'Yes, remove', bn: 'হ্যাঁ, মুছুন', de: 'Ja, entfernen' },
    undo: { en: 'Undo', bn: 'ফিরিয়ে আনুন', de: 'Rückgängig' },
    removed: { en: 'Removed', bn: 'মুছে ফেলা হয়েছে', de: 'Entfernt' },
    back: { en: 'Back', bn: 'পেছনে', de: 'Zurück' },
    editTask: { en: 'Change task', bn: 'কাজ বদলান', de: 'Aufgabe ändern' },
    markDone: { en: 'Mark as done', bn: 'শেষ হয়েছে', de: 'Als erledigt markieren' },
    markNotDone: { en: 'Mark as not done', bn: 'এখনো বাকি', de: 'Als offen markieren' },
    saveChanges: { en: 'Save', bn: 'সংরক্ষণ', de: 'Speichern' },
    goodNow: { en: 'Good now', bn: 'এখন উপযুক্ত', de: 'Passt jetzt' },
    offSeason: { en: 'Not the usual season', bn: 'স্বাভাবিক মৌসুম নয়', de: 'Nicht die übliche Zeit' },
    seasonWarn: { en: 'This date is outside the usual season. Best months: {m}. You can still add it.', bn: 'এই তারিখ স্বাভাবিক মৌসুমের বাইরে। সেরা মাস: {m}। তবুও যোগ করতে পারেন।', de: 'Dieses Datum liegt außerhalb der üblichen Zeit. Beste Monate: {m}. Sie können es trotzdem hinzufügen.' },
    dateWarn: { en: 'Please choose a date between {a} and {b}.', bn: '{a} থেকে {b}-এর মধ্যে একটি তারিখ বেছে নিন।', de: 'Bitte ein Datum zwischen {a} und {b} wählen.' },
    addAnyway: { en: 'Add anyway', bn: 'তবুও যোগ করুন', de: 'Trotzdem hinzufügen' },
    ready: { en: 'Ready', bn: 'তৈরি', de: 'Fertig' },
    planted: { en: 'Planted', bn: 'লাগানো হয়েছে', de: 'Gepflanzt' },
    starts: { en: 'Starts', bn: 'শুরু', de: 'Beginn' },
    todaysWork: { en: 'Your tasks', bn: 'আপনার কাজ', de: 'Ihre Aufgaben' },
    allDone: { en: 'Nothing due today. Next: {t} on {d}.', bn: 'আজ কোনো কাজ নেই। পরের কাজ: {t}, {d}।', de: 'Heute nichts fällig. Als Nächstes: {t} am {d}.' },
    newHere: { en: 'Where would you like to start?', bn: 'কোথা থেকে শুরু করবেন?', de: 'Womit möchten Sie anfangen?' },
    wantBuild: { en: 'I want to build a greenhouse', bn: 'গ্রিনহাউস বানাতে চাই', de: 'Ich möchte ein Gewächshaus bauen' },
    wantGrow: { en: 'I want to grow vegetables', bn: 'সবজি চাষ করতে চাই', de: 'Ich möchte Gemüse anbauen' },
    enterReading: { en: 'Enter your thermometer reading', bn: 'থার্মোমিটারে যা দেখাচ্ছে তা দিন', de: 'Geben Sie den Wert Ihres Thermometers ein' },
    noMeter: { en: 'No thermometer? A cheap digital one (about ৳300–600) shows both values.', bn: 'থার্মোমিটার নেই? একটি সস্তা ডিজিটাল থার্মোমিটার (প্রায় ৳৩০০–৬০০) দুটোই দেখায়।', de: 'Kein Thermometer? Ein einfaches Min/Max-Thermometer mit Hygrometer zeigt beides.' },
    restored: { en: 'Data restored', bn: 'ডেটা ফেরত এসেছে', de: 'Daten wiederhergestellt' },
    badFile: { en: 'That file is not a Greenhouse Guide backup', bn: 'এটি গ্রিনহাউস গাইডের ব্যাকআপ ফাইল নয়', de: 'Diese Datei ist keine Sicherung des Ratgebers' },
    website: { en: 'Open the website', bn: 'ওয়েবসাইট খুলুন', de: 'Website öffnen' },
    about: { en: 'About', bn: 'সম্পর্কে', de: 'Über' },
    aboutText: { en: 'A free guide to preparing a small, low-budget greenhouse in rural Bangladesh, on Dhaka rooftops and in German gardens. Prices and figures are estimates; confirm locally before investing.', bn: 'গ্রামীণ বাংলাদেশ, ঢাকার ছাদ ও জার্মানির বাগানে ছোট, কম খরচের গ্রিনহাউস তৈরির বিনামূল্যের গাইড। দাম ও সংখ্যাগুলো আনুমানিক; বিনিয়োগের আগে স্থানীয়ভাবে যাচাই করুন।', de: 'Ein kostenloser Leitfaden für ein kleines, günstiges Gewächshaus in Bangladesch und im deutschen Garten. Preise und Regeln sind Schätzungen ohne Gewähr; vor Kauf und Bau vor Ort prüfen.' },
    welcome: { en: 'Welcome', bn: 'স্বাগতম', de: 'Willkommen' },
    welcomeText: { en: 'Plan, build and grow in a small greenhouse, even without internet.', bn: 'ইন্টারনেট ছাড়াও ছোট গ্রিনহাউস পরিকল্পনা, তৈরি ও চাষ করুন।', de: 'Planen, bauen und anbauen im kleinen Gewächshaus, auch ohne Internet.' },
    next: { en: 'Continue', bn: 'এগিয়ে যান', de: 'Weiter' },
    start: { en: 'Start growing', bn: 'চাষ শুরু করুন', de: 'Los geht’s' },
    pickLang: { en: 'Choose your language', bn: 'ভাষা বেছে নিন', de: 'Sprache wählen' },
    notifyAsk: { en: 'Allow reminders so the app can tell you when to transplant, feed and harvest.', bn: 'রিমাইন্ডার চালু করুন, যাতে অ্যাপ রোপণ, সার ও ফসল তোলার সময় জানাতে পারে।', de: 'Erlauben Sie Erinnerungen, damit die App Sie an Pflanzen, Düngen und Ernten erinnert.' },
    allow: { en: 'Allow reminders', bn: 'রিমাইন্ডার চালু করুন', de: 'Erinnerungen erlauben' },
    langNoteEn: { en: '', bn: '', de: 'Der Ratgeber für Bangladesch ist auf Englisch und Bangla geschrieben, daher wird er auf Englisch angezeigt.' },
    notNow: { en: 'Not now', bn: 'এখন না', de: 'Später' },
    shared: { en: 'Copied to share', bn: 'শেয়ারের জন্য কপি হয়েছে', de: 'Zum Teilen kopiert' },
    cHot: { en: 'Too hot. Open every side and the ridge vent, pull the shade net (35–50 %) and water early in the morning.', bn: 'অতিরিক্ত গরম। সব পাশ ও চূড়ার ভেন্ট খুলুন, শেড নেট (৩৫–৫০%) টানুন, ভোরে সেচ দিন।', de: 'Zu heiß. Alle Fenster und Türen öffnen, Schattiernetz schließen, morgens gießen.' },
    cWarm: { en: 'Warm. Keep the sides open and shade at midday; tomatoes stop setting fruit above about 32 °C.', bn: 'উষ্ণ। পাশ খোলা রাখুন, দুপুরে ছায়া দিন; প্রায় ৩২ °সে-এর ওপরে টমেটোর ফল ধরা কমে।', de: 'Warm. Lüften und mittags beschatten; über etwa 32 °C setzen Tomaten kaum Früchte an.' },
    cGood: { en: 'Good growing range for most vegetables.', bn: 'বেশিরভাগ সবজির জন্য ভালো তাপমাত্রা।', de: 'Guter Bereich für die meisten Gemüse.' },
    cCool: { en: 'Cool. Close the sides in the late afternoon to keep the day’s warmth; leafy greens are happy.', bn: 'ঠান্ডা। দিনের উষ্ণতা ধরে রাখতে বিকেলে পাশ বন্ধ করুন; শাকের জন্য ভালো।', de: 'Kühl. Am Nachmittag schließen, um die Tageswärme zu halten; Blattgemüse fühlt sich wohl.' },
    cCold: { en: 'Cold. Close everything, cover plants with fleece; below 3 °C use a frost guard.', bn: 'খুব ঠান্ডা। সব বন্ধ করুন, গাছ পাতলা কাপড়ে ঢাকুন; ৩ °সে-এর নিচে ছোট হিটার চালু করুন।', de: 'Kalt. Alles schließen, Pflanzen mit Vlies abdecken; unter 3 °C Frostwächter einschalten.' },
    cColdBD: { en: 'Cold night. Close the sides before sunset and open them by mid-morning; cover seedlings with a thin cloth or straw.', bn: 'ঠান্ডা রাত। সূর্য ডোবার আগে পাশ বন্ধ করুন, সকাল ১০টার মধ্যে খুলুন; চারা পাতলা কাপড় বা খড়ে ঢাকুন।', de: 'Kalte Nacht. Seiten vor Sonnenuntergang schließen und vormittags öffnen; Jungpflanzen mit Tuch oder Stroh abdecken.' },
    cWet: { en: 'Very humid: high risk of blight and mildew. Ventilate in the morning, water the soil not the leaves, give plants space.', bn: 'খুব আর্দ্র: ব্লাইট ও মিলডিউর ঝুঁকি বেশি। সকালে বাতাস চলাচল করান, পাতায় নয় মাটিতে পানি দিন, গাছ ফাঁকা রাখুন।', de: 'Sehr feucht: hohes Risiko für Braunfäule und Mehltau. Morgens lüften, den Boden gießen, nicht die Blätter.' },
    cDry: { en: 'Dry air: spider mites like this. Damp the paths and mulch the beds.', bn: 'শুষ্ক বাতাস: মাকড়ের ঝুঁকি। পথ ভিজিয়ে দিন, বেডে মালচ দিন।', de: 'Trockene Luft: Spinnmilben mögen das. Wege befeuchten, Beete mulchen.' },
    cHumOk: { en: 'Humidity is fine.', bn: 'আর্দ্রতা ঠিক আছে।', de: 'Luftfeuchte ist in Ordnung.' },
    offline: { en: 'Works offline', bn: 'ইন্টারনেট ছাড়াই চলে', de: 'Funktioniert offline' },
    chapter: { en: 'Chapter', bn: 'অধ্যায়', de: 'Kapitel' },
    estimateFor: { en: 'Greenhouse estimate', bn: 'গ্রিনহাউসের হিসাব', de: 'Gewächshaus-Schätzung' }
  };
  function t(k, vars) {
    var e = T[k]; if (!e) return k;
    var s = e[S.lang] != null && e[S.lang] !== '' ? e[S.lang] : e.en;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function L(o) { return o ? (o[S.lang] || o.en) : ''; }

  // ------------------------------------------------------------------ icons
  var IC = {
    today: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
    guide: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8.5 7.5h7M8.5 11h5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M12 13.5v4.5M12 15.5c0-1.6 1.2-2.6 2.8-2.6 0 1.6-1.2 2.6-2.8 2.6zM12 16.2c0-1.4-1-2.3-2.5-2.3 0 1.4 1 2.3 2.5 2.3z"/>',
    budget: '<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7"/><path d="M9 13.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/>',
    planner: '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 3v3M16 3v3M8 11.5l2.3 2.3L16 9"/><path d="M8 17h5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-5 6-7.5 10-9.5"/>',
    hot: '<path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
    wet: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>',
    cold: '<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 15.5c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
    hammer: '<path d="M14 6l4 4M3 21l9-9M12.5 4.5l7 7-2 2-7-7z"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
    phone: '<path d="M6.6 3.5h3l1.5 4.2-2 1.4a11 11 0 0 0 5.8 5.8l1.4-2 4.2 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7"/><path d="M9 16.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/>',
    basket: '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6M9 14v3M15 14v3"/>'
  };
  function ic(name, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[name] || CH_ICON[name] || '') + '</svg>'; }
  var CH_ICON = {
    hero: IC.sprout,
    why: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    plan: IC.pin,
    structure: '<path d="M3 20h18M5 20V10.5L12 4l7 6.5V20M9 20v-5.5h6V20"/>',
    details: '<path d="M3 17L17 3l4 4L7 21H3z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>',
    climate: IC.hot,
    soil: '<path d="M3 15h18M3 19h18M12 15V9"/><path d="M12 9c0-3 2-5 5-5 0 3-2 5-5 5zM12 11.5C12 9 10.3 7.5 8 7.5c0 2.3 1.6 4 4 4z"/>',
    crops: IC.sprout,
    pests: '<path d="M8 10a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0z"/><path d="M12 10v8M8 12.5H4.5M19.5 12.5H16M8.4 16.5L5.5 18.5M15.6 16.5l2.9 2M9.5 6.6L8 4M14.5 6.6L16 4"/>',
    budget: IC.budget,
    timeline: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.5h3"/>',
    checklist: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8 12.2l2.8 2.8L16.2 9"/>',
    faq: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 17v.2"/>',
    resources: IC.guide
  };

  // ------------------------------------------------------------------ state
  var KEY = 'gg-state';
  var S = {
    lang: null, region: 'rural', deArea: 'sub', theme: 'auto', onboarded: false,
    remind: { on: true, hour: 7 }, plantings: [], tasks: [], estimates: [], read: {}, harvests: [], costs: [], climateLog: [],
    budget: null, tab: 'today', planTab: 'tasks', calMonth: null
  };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) Object.keys(saved).forEach(function (k) { S[k] = saved[k]; }); } catch (e) {}
  if (!S.lang) {
    var nl = (navigator.language || 'en').slice(0, 2);
    S.lang = LANGS.indexOf(nl) >= 0 ? nl : 'en';
    if (nl === 'de') S.region = 'de';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // ------------------------------------------------------------------ dates
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function todayIso() { return iso(new Date()); }
  function diffDays(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
  function fmtDate(s, opts) { return parse(s).toLocaleDateString(LOCALE[S.lang], opts || { day: 'numeric', month: 'short' }); }
  function fmtFull(s) {
    var o = { day: 'numeric', month: 'short' };
    if (parse(s).getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return fmtDate(s, o);
  }
  function monthName(m, style) { return new Date(2026, m - 1, 1).toLocaleDateString(LOCALE[S.lang], { month: style || 'long' }); }
  function num(n, d) { return Number(n).toLocaleString(LOCALE[S.lang], { maximumFractionDigits: d || 0 }); }

  // ------------------------------------------------------------------ helpers
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function regionCrops() { return window.CROPS.filter(function (c) { return c.region === S.region; }); }
  function cropById(id) { return window.CROPS.filter(function (c) { return c.id === id; })[0]; }
  function isBD() { return S.region !== 'de'; }
  function regionName(r) { return t({ rural: 'regionRural', city: 'regionCity', de: 'regionDe' }[r || S.region]); }
  // The website's German version is the Germany guide; English and Bangla are the Bangladesh guide.
  function guideLang() { return S.region === 'de' ? 'de' : (S.lang === 'de' ? 'en' : S.lang); }
  function toast(msg, actLabel, act) {
    var el = $('#toast'); el.textContent = msg;
    el.classList.toggle('has-act', !!act);
    if (act) {
      var b = document.createElement('button'); b.textContent = actLabel;
      b.onclick = function () { el.classList.remove('on'); clearTimeout(toast._t); act(); };
      el.appendChild(b);
    }
    el.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, act ? 6000 : 2600);
  }
  // Remove something and offer Undo in the toast.
  function removeWithUndo(apply) {
    var snap = JSON.stringify({ p: S.plantings, t: S.tasks, e: S.estimates, h: S.harvests, c: S.costs });
    apply(); save(); syncReminders(); render();
    toast(t('removed'), t('undo'), function () {
      var o = JSON.parse(snap); S.plantings = o.p; S.tasks = o.t; S.estimates = o.e; S.harvests = o.h; S.costs = o.c; save(); syncReminders(); render();
    });
  }
  function confirmSheet(msg, yesLabel, onYes) {
    openSheet('<div class="confirm"><p>' + esc(msg) + '</p><div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn danger" id="cYes">' + esc(yesLabel) + '</button></div></div>',
      function (root) { $('#cYes', root).onclick = function () { closeSheet(); onYes(); }; });
  }
  function openUrl(u) { if (Native && Native.openUrl) Native.openUrl(u); else window.open(u, '_blank', 'noopener'); }
  function shareText(title, text) {
    if (Native && Native.share) { Native.share(title, text); return; }
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text); toast(t('shared')); } catch (e) {}
  }

  // ------------------------------------------------------------------ theme & language
  function isDark() { return S.theme === 'dark' || (S.theme === 'auto' && !!window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function applyTheme() {
    var dark = isDark();
    document.body.classList.toggle('theme-dark', dark);
    document.body.classList.toggle('theme-light', !dark);
    var col = dark ? '#151412' : '#f3eee5';
    $('meta[name=theme-color]').setAttribute('content', col);
    if (Native && Native.setTheme) Native.setTheme(dark ? 'dark' : 'light');
  }
  function applyLang() {
    LANGS.forEach(function (l) { document.body.classList.remove('lang-' + l); });
    document.body.classList.add('lang-' + S.lang);
    document.documentElement.lang = S.lang;
    document.title = t('appName');
  }
  // Settings the website's own scripts read inside the guide reader.
  function syncGuidePrefs() {
    try {
      localStorage.setItem('gh-lang', guideLang());
      localStorage.setItem('gh-track', S.region === 'city' ? 'city' : 'rural');
      localStorage.setItem('gh-de-area', S.deArea || 'sub');
      var m = new Date().getMonth();
      localStorage.setItem('gh-de-season', (m >= 9 || m <= 2) ? 'winter' : 'summer');
    } catch (e) {}
  }

  // ------------------------------------------------------------------ reminders (native)
  function syncReminders() {
    if (!Native || !Native.setReminders) return;
    var list = [];
    if (S.remind.on) {
      var now = Date.now();
      S.tasks.forEach(function (tk) {
        if (tk.done) return;
        var d = parse(tk.date); d.setHours(S.remind.hour, 0, 0, 0);
        if (d.getTime() < now - 6e4) return;
        list.push({ at: d.getTime(), title: taskTitle(tk), body: tk.date === todayIso() ? t('today') : fmtDate(tk.date, { weekday: 'long', day: 'numeric', month: 'long' }) });
      });
      list.sort(function (a, b) { return a.at - b.at; });
      list = list.slice(0, 60);
    }
    try { Native.setReminders(JSON.stringify(list), t('appName')); } catch (e) {}
  }

  // ------------------------------------------------------------------ tasks
  function taskTitle(tk) {
    if (tk.type === 'custom') return tk.text;
    var c = tk.crop ? cropById(tk.crop) : null;
    var cn = c ? L(c.name) : '';
    if (tk.label) cn += ' (' + tk.label + ')';
    if (tk.type === 'build') {
      var plan = window.BUILD_PLANS[tk.plan] || window.BUILD_PLANS.rural;
      var st = L(plan.steps)[tk.step] || '';
      return t('tBuild', { w: num(tk.step + 1), s: st });
    }
    var lbl = tk.label ? ' (' + tk.label + ')' : '';
    if (tk.crop === 'seedlings' && tk.type === 'sow') return t('tSowTray', { l: lbl });
    if (tk.type === 'sell') return t('tSell', { l: lbl });
    var k = { sow: 'tSow', check: 'tCheck', transplant: 'tPlant', plant: 'tPlantOnly', feed: 'tFeed', scout: 'tScout', harvest: 'tHarvest', sell: 'tSell' }[tk.type];
    return t(k, { c: cn });
  }
  function taskIcon(tk) { return { sow: 'sprout', check: 'sprout', transplant: 'leaf', plant: 'leaf', feed: 'wet', scout: 'pests', harvest: 'crops', sell: 'crops', build: 'hammer', custom: 'planner' }[tk.type] || 'planner'; }
  function addPlanting(cropId, date, label) {
    var c = cropById(cropId); if (!c) return;
    var p = { id: uid(), crop: cropId, date: date, label: label || '' };
    var tasks = [];
    function T_(type, d) { tasks.push({ id: uid(), pid: p.id, crop: cropId, label: p.label, type: type, date: d, done: false }); }
    var start = date, plantDay;
    if (c.id === 'seedlings') {
      T_('sow', date); T_('check', addDays(date, 6)); T_('sell', addDays(date, c.days[0]));
      p.harvest = addDays(date, c.days[0]); p.end = addDays(date, c.days[1]);
    } else {
      if (c.sow.length && c.seedling > 0) {
        T_('sow', date); T_('check', addDays(date, 7));
        plantDay = addDays(date, c.seedling); T_('transplant', plantDay);
      } else if (c.sow.length) {
        T_('sow', date); T_('check', addDays(date, 7)); plantDay = date;
      } else { T_('plant', date); plantDay = date; }
      var first = addDays(plantDay, c.days[0]);
      for (var d = 14, n = 0; d < diffDays(plantDay, first) + 28 && n < 6; d += 14, n++) T_('feed', addDays(plantDay, d));
      for (var s = 10, k = 0; s < diffDays(plantDay, first) && k < 4; s += 21, k++) T_('scout', addDays(plantDay, s));
      T_('harvest', first);
      p.plant = plantDay; p.harvest = first; p.end = addDays(plantDay, c.days[1]);
    }
    S.plantings.push(p);
    S.tasks = S.tasks.concat(tasks);
    save(); syncReminders();
    return p;
  }
  function addBuildPlan(date) {
    var key = S.region;
    var plan = window.BUILD_PLANS[key];
    for (var i = 0; i < plan.weeks; i++) S.tasks.push({ id: uid(), type: 'build', plan: key, step: i, date: addDays(date, i * 7), done: false });
    save(); syncReminders();
  }

  // ------------------------------------------------------------------ calendar helpers
  function inMonth(arr, m) { return arr.indexOf(m) >= 0; }
  function seasonNow() {
    var m = new Date().getMonth() + 1, list = window.SEASONS[isBD() ? 'bd' : 'de'];
    return list.filter(function (s) { return s.months.indexOf(m) >= 0; })[0] || list[0];
  }

  // ------------------------------------------------------------------ rendering: shell
  var TABS = [['today', 'tabToday', 'today'], ['guide', 'tabGuide', 'guide'], ['calendar', 'tabCal', 'calendar'], ['budget', 'tabBudget', 'budget'], ['planner', 'tabPlan', 'planner']];
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map(function (tb) {
      return '<button data-tab="' + tb[0] + '" class="' + (S.tab === tb[0] ? 'on' : '') + '" aria-current="' + (S.tab === tb[0] ? 'page' : 'false') + '"><span class="pill">' + ic(tb[2]) + '</span><span class="lbl">' + t(tb[1]) + '</span></button>';
    }).join('');
  }
  function go(tab) {
    S.tab = tab; save(); renderTabs(); render();
    $('#view').scrollTop = 0; window.scrollTo(0, 0);
  }
  function render() {
    var v = $('#view');
    var fn = { today: renderToday, guide: renderGuide, calendar: renderCalendar, budget: renderBudget, planner: renderPlanner }[S.tab] || renderToday;
    v.innerHTML = fn();
    v.setAttribute('data-tab', S.tab);
    pressed(v);
    bind[S.tab] && bind[S.tab](v);
  }
  // Segmented buttons tell screen readers which one is chosen.
  function pressed(root) {
    $$('.seg button, .lang-pick button, .region-pick button, .mchip', root).forEach(function (b) { b.setAttribute('aria-pressed', b.classList.contains('on')); });
  }
  function header(title, sub, extra) {
    return '<header class="top"><div class="top-txt"><small class="eyebrow">' + sub + '</small><h1>' + title + '</h1></div>' + (extra || '') + '</header>';
  }
  function regionChip() {
    var sub = S.region === 'de' ? ' · ' + t({ city: 'deCity', sub: 'deSub', vil: 'deVil' }[S.deArea]) : '';
    return '<button class="chip region-chip" data-act="region">' + ic('pin') + '<span>' + regionName() + sub + '</span></button>';
  }

  // ------------------------------------------------------------------ Today
  function greenhouseArt() {
    var h = new Date().getHours(), night = h < 6 || h >= 19;
    return '<svg class="gh-art" viewBox="0 0 320 150" aria-hidden="true">' +
      '<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--art-sky1)"/><stop offset="1" stop-color="var(--art-sky2)"/></linearGradient></defs>' +
      '<rect width="320" height="150" fill="url(#gSky)"/>' +
      (night ? '<circle cx="262" cy="34" r="11" fill="var(--art-sun)"/><circle cx="268" cy="30" r="10" fill="url(#gSky)"/>' : '<circle cx="262" cy="36" r="13" fill="var(--art-sun)" opacity=".9"/>') +
      '<path d="M0 118 C60 104 110 112 160 108 S260 100 320 110 V150 H0z" fill="var(--art-hill)"/>' +
      '<path d="M0 128 H320 V150 H0z" fill="var(--art-ground)"/>' +
      '<g fill="none" stroke="var(--art-line)" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M86 128 V92 Q86 60 160 52 Q234 60 234 92 V128" fill="var(--art-glass)"/>' +
      '<path d="M110 128 V90 Q112 66 160 59 Q208 66 210 90 V128M135 128V62M160 128V52M185 128V62"/>' +
      '<path d="M86 100 H234M86 116 H234" opacity=".55"/>' +
      '<path d="M150 128 V104 H170 V128"/>' +
      '<path d="M150 50 L160 44 L170 50" />' +
      '</g>' +
      '<g fill="var(--art-leaf)">' +
      '<ellipse cx="98" cy="124" rx="7" ry="4"/><ellipse cx="122" cy="122" rx="8" ry="5"/><ellipse cx="198" cy="122" rx="8" ry="5"/><ellipse cx="222" cy="124" rx="7" ry="4"/>' +
      '<path d="M124 121c0-8 3-13 9-15-1 7-4 11-9 15zM198 121c0-8-3-13-9-15 1 7 4 11 9 15z"/></g>' +
      '<g fill="var(--art-fruit)"><circle cx="119" cy="118" r="2.2"/><circle cx="127" cy="116" r="2"/><circle cx="201" cy="117" r="2.2"/></g>' +
      '</svg>';
  }
  function renderToday() {
    var h = new Date().getHours();
    var greet = t(h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening');
    var m = new Date().getMonth() + 1, crops = regionCrops();
    var sow = crops.filter(function (c) { return inMonth(c.sow, m); }),
      plant = crops.filter(function (c) { return inMonth(c.plant, m); }),
      harv = crops.filter(function (c) { return inMonth(c.harvest, m); });
    var season = seasonNow();
    function chips(list) {
      if (!list.length) return '<span class="muted small">' + t('nothing') + '</span>';
      return list.map(function (c) { return '<button class="crop-chip" data-crop="' + c.id + '"><span class="emo">' + c.emoji + '</span>' + esc(L(c.name)) + '</button>'; }).join('');
    }
    var td = todayIso();
    var open = S.tasks.filter(function (x) { return !x.done; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var due = open.filter(function (x) { return x.date <= td; });
    var tasksHtml;
    if (due.length) tasksHtml = '<ul class="tasks">' + due.slice(0, 5).map(taskRow).join('') + '</ul>' + (due.length > 5 ? '<button class="link" data-tab-go="planner">' + t('seeAll') + ' (' + num(due.length) + ')' + ic('next', 'ic sm') + '</button>' : '');
    else if (open.length) tasksHtml = '<div class="empty slim"><p>' + esc(t('allDone', { t: taskTitle(open[0]), d: fmtDate(open[0].date, { weekday: 'long', day: 'numeric', month: 'long' }) })) + '</p></div>';
    else tasksHtml = '';
    var isNew = !S.tasks.length && !S.plantings.length;
    var startHtml = isNew ? '<section class="block start"><h3 class="start-h">' + t('newHere') + '</h3><div class="start-grid">' +
      '<button class="start-btn" data-act="startBuild">' + ic('structure', 'ic big') + '<span>' + t('wantBuild') + '</span></button>' +
      '<button class="start-btn" data-act="addCrop">' + ic('sprout', 'ic big') + '<span>' + t('wantGrow') + '</span></button></div></section>' : '';
    var ckKey = { rural: 'gh-check', city: 'gh-check-checkListCity', de: 'gh-check-checkListDe' }[S.region];
    var checkState = []; try { checkState = JSON.parse(localStorage.getItem(ckKey) || '[]'); } catch (e) {}
    var ckTotal = (window.GUIDE_META && window.GUIDE_META.checklist && window.GUIDE_META.checklist[S.region]) || checkState.length;
    var ckDone = checkState.filter(Boolean).length;
    var pct = ckTotal ? Math.round(ckDone / ckTotal * 100) : 0;
    var quick = ['plan', 'structure', 'pests', 'faq'].map(function (id) {
      var ch = chapterById(id); if (!ch) return '';
      return '<button class="quick" data-ch="' + id + '">' + ic(id, 'ic big') + '<span>' + esc(chTitle(ch)) + '</span></button>';
    }).join('');
    var cl = S.climate || {};
    return header(greet, fmtDate(todayIso(), { weekday: 'long', day: 'numeric', month: 'long' }), '<button class="icon-btn" data-act="settings" aria-label="' + t('settings') + '">' + ic('gear') + '</button>') +
      '<div class="pad">' + regionChip() + '</div>' +
      startHtml +
      (tasksHtml ? '<section class="block" id="sayTasks"><div class="block-h"><h3>' + t('todaysWork') + (due.length ? ' <span class="count">' + num(due.length) + '</span>' : '') + '</h3><span class="h-acts">' + sayBtn('tasks', 'icon-btn ghost') + '<button class="link" data-tab-go="planner">' + t('tabPlan') + ic('next', 'ic sm') + '</button></span></div>' + tasksHtml + '</section>' : '') +
      (isNew && planAvailable() ? planCard() : '') +
      '<section class="card hero-card"><div class="hero-row">' + greenhouseArt() +
      '<div class="season"><span class="season-ic">' + ic(season.icon) + '</span><div><small class="eyebrow">' + monthName(m) + '</small><h2>' + esc(L(season.name)) + '</h2></div></div></div>' +
      '<div class="say-row">' + sayBtn('season') + '</div>' +
      '<ul class="tips" id="sayTips">' + L(season.tips).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="block"><div class="block-h"><h3>' + t('thisMonth') + '</h3><button class="link" data-tab-go="calendar">' + t('tabCal') + ic('next', 'ic sm') + '</button></div>' +
      '<div class="month-grid">' +
      '<div class="mg sow"><span class="dot"></span><b>' + t('sowNow') + '</b><div class="chips">' + chips(sow) + '</div></div>' +
      '<div class="mg plant"><span class="dot"></span><b>' + t('plantNow') + '</b><div class="chips">' + chips(plant) + '</div></div>' +
      '<div class="mg harvest"><span class="dot"></span><b>' + t('harvestNow') + '</b><div class="chips">' + chips(harv) + '</div></div>' +
      '</div></section>' +
      '<section class="block card climate"><div class="block-h"><h3>' + ic('hot') + t('climateCheck') + '</h3></div><p class="muted">' + t('enterReading') + '</p>' +
      '<div class="dims climate-dims">' + stepper('cT', t('temp'), cl.t != null ? cl.t : '', '°C', 1, 'placeholder="–"') + stepper('cH', t('humidity'), cl.h != null ? cl.h : '', '%', 5, 'placeholder="–"') + '</div>' +
      '<div id="cAdvice" class="advice"></div>' +
      '<div class="row-btns climate-btns"><button class="btn" data-act="saveReading">' + ic('check') + t('saveReading') + '</button>' + sayBtn('climate', 'btn') + '</div>' +
      '<div id="cLog">' + climateLogHtml() + '</div><p class="muted small meter-note">' + t('noMeter') + '</p></section>' +
      (isBD() ? helpCard() : '') +
      (isNew ? '' : '<section class="block"><div class="block-h"><h3>' + t('quickGuide') + '</h3><button class="link" data-tab-go="guide">' + t('tabGuide') + ic('next', 'ic sm') + '</button></div><div class="quick-grid">' + quick + '</div></section>') +
      '<section class="block card setup" data-ch="checklist"><div class="ring" style="--p:' + pct + '"><span>' + num(pct) + '%</span></div><div><h3>' + t('setup') + '</h3><p class="muted small">' + num(ckDone) + ' / ' + num(ckTotal) + ' ' + t('setupSub') + '</p></div>' + ic('next') + '</section>' +
      (isNew ? '<section class="block"><div class="block-h"><h3>' + t('quickGuide') + '</h3><button class="link" data-tab-go="guide">' + t('tabGuide') + ic('next', 'ic sm') + '</button></div><div class="quick-grid">' + quick + '</div></section>' : '') +
      '<p class="foot muted small">' + ic('leaf', 'ic sm') + t('offline') + ' · ' + t('appName') + '</p>';
  }
  // ---- thermometer log: lowest and highest of the last 7 days, last readings
  function climateLogHtml() {
    var log = (S.climateLog || []).filter(function (r) { return Date.now() - r.at < 7 * 864e5; });
    if (!log.length) return '';
    var ts = log.filter(function (r) { return r.t != null; }).map(function (r) { return r.t; }),
      hs = log.filter(function (r) { return r.h != null; }).map(function (r) { return r.h; });
    var lines = [];
    if (ts.length) lines.push(ic('hot', 'ic xs') + t('lowHigh', { a: num(Math.min.apply(0, ts)) + ' °C', b: num(Math.max.apply(0, ts)) + ' °C' }));
    if (hs.length) lines.push(ic('wet', 'ic xs') + t('lowHigh', { a: num(Math.min.apply(0, hs)) + ' %', b: num(Math.max.apply(0, hs)) + ' %' }));
    var last = log.slice(-4).reverse().map(function (r) {
      var d = new Date(r.at);
      return '<li><span>' + d.toLocaleDateString(LOCALE[S.lang], { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString(LOCALE[S.lang], { hour: 'numeric', minute: '2-digit' }) + '</span><b>' + (r.t != null ? num(r.t) + ' °C' : '') + (r.t != null && r.h != null ? ' · ' : '') + (r.h != null ? num(r.h) + ' %' : '') + '</b></li>';
    }).join('');
    return '<div class="clog"><p class="lbl-sm">' + t('readings') + ' · ' + t('last7') + '</p>' + lines.map(function (l) { return '<p class="clog-l">' + l + '</p>'; }).join('') + '<ul class="clog-list">' + last + '</ul></div>';
  }
  function helpCard() {
    return '<section class="block card help-card"><span class="help-ic">' + ic('phone', 'ic big') + '</span><div><h3>' + t('helpTitle') + '</h3><p class="muted small">' + t('helpSub') + '</p>' +
      '<button class="btn primary" data-act="call">' + ic('phone') + t('call') + '</button></div></section>';
  }
  function planAvailable() { return !!(window.GUIDE_META && window.GUIDE_META.plan && chapterById('budget')); }
  function planCard() {
    return '<button class="block card plan-card" data-act="getPlan">' + ic('structure', 'ic big') + '<span><b>' + t('getPlan') + '</b><small>' + t('getPlanSub') + '</small></span>' + ic('next', 'ic sm') + '</button>';
  }

  // ---- read aloud (the phone's own voice; works offline once the voice is installed)
  var saying = null, sayTimer = null;
  function sayBtn(key, cls) {
    return '<button class="' + (cls || 'chip') + ' say" data-say="' + key + '" aria-label="' + t('listen') + '">' + ic('sound', 'ic sm') + (cls === 'icon-btn ghost' ? '' : '<span>' + t('listen') + '</span>') + '</button>';
  }
  function speechStatus(lang) {
    if (Native && Native.speechStatus) return Native.speechStatus(lang);
    return window.speechSynthesis ? 2 : 0;
  }
  function stopSay() {
    if (Native && Native.stopSpeaking) Native.stopSpeaking(); else if (window.speechSynthesis) speechSynthesis.cancel();
    clearInterval(sayTimer);
    $$('.say.on').forEach(function (b) { b.classList.remove('on'); var s = $('span', b); if (s) s.textContent = t('listen'); var i = $('svg', b); if (i) i.outerHTML = ic('sound', 'ic sm'); });
    saying = null;
  }
  function say(text, lang, btn) {
    lang = lang || S.lang;
    if (btn && saying === btn) { stopSay(); return; }
    stopSay();
    text = (text || '').replace(/\s+/g, ' ').trim(); if (!text) return;
    var st = speechStatus(lang);
    if (st === 0) { toast(t('noVoice')); return; }
    if (st === 1) { voiceSheet(lang); return; }
    if (Native && Native.speak) Native.speak(text, lang);
    else { var u = new SpeechSynthesisUtterance(text); u.lang = { bn: 'bn-BD', de: 'de-DE', en: 'en-GB' }[lang]; u.rate = 0.9; speechSynthesis.speak(u); }
    saying = btn || true;
    if (btn) { btn.classList.add('on'); var s = $('span', btn); if (s) s.textContent = t('stopListen'); var i = $('svg', btn); if (i) i.outerHTML = ic('stop', 'ic sm'); }
    var started = Date.now();
    sayTimer = setInterval(function () {
      var busy = Native && Native.isSpeaking ? Native.isSpeaking() : (window.speechSynthesis && speechSynthesis.speaking);
      if (!busy && Date.now() - started > 1500) stopSay();
    }, 700);
  }
  function voiceSheet(lang) {
    var ln = T.langName[lang] || lang;
    openSheet('<h2>' + t('voiceTitle') + '</h2><p class="sheet-p">' + esc(t('voiceText', { l: ln }).split('{l}').join(ln)) + '</p>' +
      '<button class="btn primary wide" data-act="voiceSettings">' + ic('gear') + t('openVoice') + '</button>');
  }
  function sayText(key) {
    if (key === 'season') { var se = seasonNow(); return L(se.name) + '. ' + L(se.tips).join('. '); }
    if (key === 'tasks') return t('todaysWork') + '. ' + $$('#sayTasks .tk-t, #sayTasks .empty p').map(function (e) { var sm = e.parentNode.querySelector('small'); return e.textContent + (sm ? ', ' + sm.textContent : ''); }).join('. ');
    if (key === 'climate') return $$('#cAdvice .adv').map(function (e) { return e.textContent; }).join(' ') || t('enterReading');
    if (key.indexOf('crop:') === 0) { var c = cropById(key.slice(5)); if (!c) return ''; return L(c.name) + '. ' + $$('.crop-sheet .cs-row').map(function (r) { return r.textContent.replace(/(\D)([A-Z])/g, '$1. $2'); }).join('. ') + '. ' + L(c.note); }
    if (key === 'money') return $$('.money-sum .ms').map(function (e) { return e.textContent; }).join('. ');
    return '';
  }

  function climateAdvice() {
    var cl = S.climate || {}, out = [];
    if (cl.t != null && cl.t !== '') {
      var tv = +cl.t;
      var k = tv >= 36 ? 'cHot' : tv >= 31 ? 'cWarm' : tv >= 18 ? 'cGood' : tv >= 8 ? 'cCool' : (isBD() ? 'cColdBD' : 'cCold');
      var lvl = { cHot: 'bad', cWarm: 'warn', cGood: 'ok', cCool: 'warn', cCold: 'bad', cColdBD: 'warn' }[k];
      out.push('<p class="adv ' + lvl + '">' + ic('hot', 'ic sm') + t(k) + '</p>');
    }
    if (cl.h != null && cl.h !== '') {
      var hv = +cl.h, hk = hv >= 85 ? 'cWet' : hv <= 40 ? 'cDry' : 'cHumOk';
      out.push('<p class="adv ' + { cWet: 'bad', cDry: 'warn', cHumOk: 'ok' }[hk] + '">' + ic('wet', 'ic sm') + t(hk) + '</p>');
    }
    var el = $('#cAdvice'); if (el) el.innerHTML = out.join('');
  }

  // ------------------------------------------------------------------ Guide
  function chapters() { return window.CHAPTERS || []; }
  function chapterById(id) { return chapters().filter(function (c) { return c.id === id; })[0]; }
  function chTitle(c) { var g = guideLang(); return (c.title && (c.title[g] || c.title.en)) || c.id; }
  function renderGuide() {
    var g = guideLang();
    var nk = (S.region === 'de' && S.lang !== 'de') ? 'deGuideNote' : (S.region !== 'de' && S.lang === 'de') ? 'langNoteEn' : '';
    var note = nk ? '<p class="note-line">' + ic('globe', 'ic sm') + t(nk) + '</p>' : '';
    return header(t('guideTitle'), t('guideSub')) +
      '<div class="pad">' + regionChip() + '</div>' + note +
      '<div class="search">' + ic('search') + '<input id="q" type="search" placeholder="' + t('search') + '" autocomplete="off"></div>' +
      '<div id="results"></div>' +
      '<ol class="chapters" id="chList">' + chapters().map(function (c, i) {
        var sum = (c.sum && (c.sum[g] || c.sum.en)) || '';
        return '<li><button data-ch="' + c.id + '" class="ch-row' + (S.read[c.id] ? ' read' : '') + '"><span class="ch-ic">' + ic(c.id, 'ic') + '</span><span class="ch-txt"><small>' + (i === 0 ? '' : t('chapter') + ' ' + num(i)) + '</small><b>' + esc(chTitle(c)) + '</b><span class="sum">' + esc(sum) + '</span></span>' + (S.read[c.id] ? '<span class="read-mark" title="' + t('read') + '">' + ic('check', 'ic sm') + '</span>' : ic('next', 'ic sm chev')) + '</button></li>';
      }).join('') + '</ol>';
  }
  function searchGuide(q) {
    var g = guideLang(), out = $('#results'), list = $('#chList');
    q = q.trim().toLowerCase();
    if (q.length < 2) { out.innerHTML = ''; list.hidden = false; return; }
    var hits = [];
    chapters().forEach(function (c) {
      var txt = (c.text && (c.text[g] || c.text.en)) || '', low = txt.toLowerCase(), at = low.indexOf(q);
      if (at < 0) return;
      var a = Math.max(0, at - 50), b = Math.min(txt.length, at + q.length + 70);
      var snip = (a > 0 ? '…' : '') + esc(txt.slice(a, at)) + '<mark>' + esc(txt.slice(at, at + q.length)) + '</mark>' + esc(txt.slice(at + q.length, b)) + (b < txt.length ? '…' : '');
      hits.push('<li><button data-ch="' + c.id + '" data-q="' + esc(q) + '" class="hit"><b>' + esc(chTitle(c)) + '</b><span>' + snip + '</span></button></li>');
    });
    list.hidden = true;
    out.innerHTML = hits.length ? '<ul class="hits">' + hits.join('') + '</ul>' : '<p class="muted pad">' + t('noResults') + '</p>';
  }

  // Reader: the website's chapter, offline, in an iframe.
  var readerOpen = null;
  function openChapter(id, q, anchor, act) {
    var ch = chapterById(id); if (!ch) return;
    syncGuidePrefs();
    readerOpen = id;
    S.read[id] = true; save();
    var idx = chapters().indexOf(ch);
    var r = $('#reader');
    $('.reader-title small', r).textContent = idx > 0 ? t('chapter') + ' ' + num(idx) : t('appName');
    $('.reader-title b', r).textContent = chTitle(ch);
    var nx = chapters()[idx + 1];
    $('#readerNext').hidden = !nx;
    $('#readerFrame').src = 'guide/reader.html?ch=' + encodeURIComponent(id) + '&theme=' + (isDark() ? 'dark' : 'light') + (q ? '&q=' + encodeURIComponent(q) : '') + (anchor ? '&a=' + encodeURIComponent(anchor) : '') + (act ? '&do=' + encodeURIComponent(act) : '') + '&lang=' + guideLang();
    r.hidden = false;
    requestAnimationFrame(function () { r.classList.add('on'); });
  }
  function closeReader() {
    var r = $('#reader'); r.classList.remove('on'); readerOpen = null; applyTheme(); stopSay();
    setTimeout(function () { r.hidden = true; $('#readerFrame').src = 'about:blank'; }, 260);
    if (S.tab === 'guide') markRead(); else if (S.tab === 'today') render();
  }
  // Update read marks without redrawing, so the search text and scroll position stay.
  function markRead() {
    $$('#chList .ch-row').forEach(function (b) {
      var id = b.getAttribute('data-ch');
      if (!S.read[id] || b.classList.contains('read')) return;
      b.classList.add('read');
      var chev = $('.chev', b); if (chev) chev.outerHTML = '<span class="read-mark" title="' + t('read') + '">' + ic('check', 'ic sm') + '</span>';
    });
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'gg-open' && d.ch) openChapter(d.ch, null, d.a);
    if (d.type === 'gg-url' && d.url) openUrl(d.url);
  });

  // ------------------------------------------------------------------ Calendar
  function renderCalendar() {
    var cur = new Date().getMonth() + 1, sel = S.calMonth || cur;
    var months = [];
    for (var m = 1; m <= 12; m++) months.push('<button class="mchip' + (m === sel ? ' on' : '') + (m === cur ? ' now' : '') + '" data-month="' + m + '">' + monthName(m, 'short') + '</button>');
    var rows = regionCrops().map(function (c) {
      var cells = '';
      for (var m2 = 1; m2 <= 12; m2++) {
        var cl = [];
        if (inMonth(c.sow, m2)) cl.push('s'); if (inMonth(c.plant, m2)) cl.push('p'); if (inMonth(c.harvest, m2)) cl.push('h');
        cells += '<span class="cell' + (m2 === sel ? ' sel' : '') + '">' + cl.map(function (k) { return '<i class="' + k + '"></i>'; }).join('') + '</span>';
      }
      var state = [inMonth(c.sow, sel) && t('legendSow'), inMonth(c.plant, sel) && t('legendPlant'), inMonth(c.harvest, sel) && t('legendHarvest')].filter(Boolean).join(' · ');
      return '<li><button class="cal-row' + (state ? ' active' : '') + '" data-crop="' + c.id + '"><span class="cal-name"><span class="emo">' + c.emoji + '</span><span><b>' + esc(L(c.name)) + '</b><small>' + (state || '&nbsp;') + '</small></span></span><span class="bars">' + cells + '</span></button></li>';
    }).join('');
    var initials = '';
    for (var m3 = 1; m3 <= 12; m3++) initials += '<span class="' + (m3 === sel ? 'sel' : '') + '">' + monthName(m3, 'narrow') + '</span>';
    return header(t('calTitle'), t('calSub')) +
      '<div class="pad">' + regionChip() + '</div>' +
      '<div class="months" id="months">' + months.join('') + '</div>' +
      '<div class="legend"><span><i class="s"></i>' + t('legendSow') + '</span><span><i class="p"></i>' + t('legendPlant') + '</span><span><i class="h"></i>' + t('legendHarvest') + '</span></div>' +
      '<div class="card cal"><div class="cal-head"><span></span><span class="bars initials">' + initials + '</span></div><ul class="cal-list">' + rows + '</ul></div>' +
      '<p class="muted small pad">' + t('calNote') + '</p>';
  }
  function cropSheet(id) {
    var c = cropById(id); if (!c) return;
    var bar = function (arr, cls, label) {
      if (!arr.length) return '';
      return '<div class="cs-row"><span class="lg"><i class="' + cls + '"></i>' + label + '</span><span>' + monthsText(arr) + '</span></div>';
    };
    var from = c.seedling > 0 || !c.sow.length ? t('fromPlanting') : t('fromSowing');
    openSheet('<div class="crop-sheet"><div class="cs-top"><span class="emo xl">' + c.emoji + '</span><div><small class="eyebrow">' + regionName(c.region) + '</small><h2>' + esc(L(c.name)) + '</h2></div></div>' +
      '<div class="stat-row">' + (c.id === 'seedlings' ? '<div class="stat"><b>' + num(c.days[0]) + '–' + num(c.days[1]) + '</b><span>' + t('days') + ' ' + t('readyIn') + '</span></div>' : '<div class="stat"><b>' + num(c.days[0]) + '–' + num(c.days[1]) + '</b><span>' + t('daysToHarvest') + ' ' + from + '</span></div>') +
      (c.seedling && c.id !== 'seedlings' ? '<div class="stat"><b>' + num(c.seedling) + '</b><span>' + t('seedlingAge') + ' ' + t('days') + '</span></div>' : '') + '</div>' +
      bar(c.sow, 's', t('legendSow')) + bar(c.plant, 'p', t('legendPlant')) + bar(c.harvest, 'h', t('legendHarvest')) +
      '<p class="cs-note">' + esc(L(c.note)) + '</p>' + '<div class="say-row">' + sayBtn('crop:' + c.id) + '</div>' +
      '<button class="btn primary wide" data-act="planThis" data-crop="' + c.id + '">' + ic('plus') + t('addToPlanner') + '</button></div>');
  }
  function monthsText(arr) {
    if (arr.length === 12) return { en: 'Year-round', bn: 'সারা বছর', de: 'Ganzjährig' }[S.lang];
    // group consecutive months (wrapping around the year)
    var set = arr.slice(), groups = [], seen = {};
    set.forEach(function (m) { seen[m] = true; });
    set.forEach(function (m) {
      var prev = m === 1 ? 12 : m - 1;
      if (seen[prev]) return;
      var end = m, n = 0;
      while (seen[end === 12 ? 1 : end + 1] && n < 12) { end = end === 12 ? 1 : end + 1; n++; }
      groups.push(m === end ? monthName(m, 'short') : monthName(m, 'short') + '–' + monthName(end, 'short'));
    });
    return groups.join(', ');
  }

  // ------------------------------------------------------------------ Budget
  function budgetState() {
    if (!S.budget || S.budget.region !== S.region) {
      if (S.region === 'de') {
        var sz = { city: [2, 1.3, 'alu'], sub: [3, 2, 'alu'], vil: [6, 3, 'foil'] }[S.deArea] || [3, 2, 'alu'];
        S.budget = { region: 'de', len: sz[0], wid: sz[1], type: sz[2], extra: true };
      } else if (S.region === 'city') S.budget = { region: 'city', len: 15, wid: 10, type: 'roof', extra: false };
      else S.budget = { region: 'rural', len: 25, wid: 20, type: 'bamboo', extra: false };
    }
    return S.budget;
  }
  function calc(b) {
    var a = b.len * b.wid, lo, hi, cur, unit, R;
    if (b.region === 'de') {
      R = window.RATES.de; var r = R.frames[b.type] || R.frames.alu;
      var ex = b.extra ? (b.type === 'foil' ? R.extrasFoil : R.extras) : [0, 0];
      lo = Math.round((a * r[0] + ex[0]) / 10) * 10; hi = Math.round((a * r[1] + ex[1]) / 10) * 10; cur = '€'; unit = 'm²';
    } else {
      R = window.RATES.bd; var rr = R.frames[b.type] || R.frames.bamboo, lab = b.extra ? (R.labour[b.type] || R.labour.bamboo) : [0, 0];
      lo = Math.round(a * (rr[0] + lab[0]) / 500) * 500; hi = Math.round(a * (rr[1] + lab[1]) / 500) * 500; cur = '৳'; unit = 'ft²';
    }
    return { area: a, lo: lo, hi: hi, cur: cur, unit: unit };
  }
  function frameOpts() {
    return S.region === 'de' ? [['foil', 'fFoil'], ['alu', 'fAlu'], ['glass', 'fGlass']] : [['bamboo', 'fBamboo'], ['mix', 'fMix'], ['gi', 'fGi'], ['roof', 'fRoof']];
  }
  function renderBudget() {
    var b = budgetState(), de = S.region === 'de', u = de ? 'm' : { en: 'ft', bn: 'ফুট', de: 'ft' }[S.lang];
    var saved = S.estimates.filter(function (e) { return (e.region === 'de') === de; });
    return header(t('budgetTitle'), t('budgetSub')) +
      '<div class="pad">' + regionChip() + '</div>' +
      '<section class="card calc">' +
      '<div class="dims">' + stepper('len', t('length'), b.len, u, de ? 0.5 : 1) + '<span class="times">×</span>' + stepper('wid', t('width'), b.wid, u, de ? 0.5 : 1) + '</div>' +
      '<p class="lbl-sm">' + t('frame') + '</p><div class="seg wrap" id="frameSeg">' + frameOpts().map(function (o) { return '<button data-type="' + o[0] + '" class="' + (b.type === o[0] ? 'on' : '') + '">' + t(o[1]) + '</button>'; }).join('') + '</div>' +
      '<label class="switch-row"><span>' + t(de ? 'extras' : 'labour') + '</span><input type="checkbox" id="bExtra"' + (b.extra ? ' checked' : '') + '><i class="sw"></i></label>' +
      '<div class="result" id="bResult"></div>' +
      '<div class="row-btns"><button class="btn" data-act="saveEst">' + ic('check') + t('saveEstimate') + '</button><button class="btn" data-act="shareEst">' + ic('share') + t('shareEstimate') + '</button></div>' +
      '</section>' +
      '<section class="block card"><div class="block-h"><h3>' + t('split') + '</h3></div><div id="bSplit"></div><p class="muted small">' + t('splitNote') + '</p></section>' +
      (saved.length ? '<section class="block"><div class="block-h"><h3>' + t('saved') + '</h3></div><ul class="est-list">' + saved.map(function (e) {
        var c = calc(e);
        return '<li><div><b>' + c.cur + ' ' + num(c.lo) + '–' + num(c.hi) + '</b><small>' + num(e.len, 1) + ' × ' + num(e.wid, 1) + ' ' + (de ? 'm' : 'ft') + ' · ' + t((frameOpts().filter(function (o) { return o[0] === e.type; })[0] || ['', 'frame'])[1]) + ' · ' + fmtDate(e.date) + '</small></div><button class="icon-btn" data-del-est="' + e.id + '" aria-label="' + t('remove') + '">' + ic('trash') + '</button></li>';
      }).join('') + '</ul></section>' : '') +
      (planAvailable() ? planCard() : '') +
      (chapterById('budget') && window.GUIDE_META && window.GUIDE_META.shop ? '<button class="block card design-card" data-act="design">' + ic('structure', 'ic big') + '<span><b>' + t('designTitle') + '</b><small>' + t('designSub') + '</small></span>' + ic('next', 'ic sm') + '</button>' : '') +
      '<p class="muted small pad">' + t('roughNote') + '</p>';
  }
  function stepper(id, label, val, unit, step, extra) {
    var lim = STEP_LIM[id] || [0, sizeMax()];
    return '<div class="stepper"><span class="lbl-sm" id="l_' + id + '">' + label + ' (' + unit + ')</span><div class="st"><button data-step="' + id + '" data-d="-' + step + '" aria-label="' + esc(label) + ' −">−</button><input id="b_' + id + '" aria-labelledby="l_' + id + '" type="number" inputmode="decimal" min="' + lim[0] + '" max="' + lim[1] + '" step="' + step + '" value="' + val + '"' + (extra ? ' ' + extra : '') + '><button data-step="' + id + '" data-d="' + step + '" aria-label="' + esc(label) + ' +">+</button></div></div>';
  }
  var STEP_LIM = { cT: [-20, 60], cH: [0, 100] };
  function sizeMax() { return S.region === 'de' ? 100 : 500; }
  function clampSize(v) { v = +v; if (!isFinite(v) || v < 0) v = 0; return Math.min(sizeMax(), Math.round(v * 10) / 10); }
  function setClimate(k, v) {
    S.climate = S.climate || {};
    var key = k === 'cT' ? 't' : 'h', lim = STEP_LIM[k];
    if (v === '' || v == null || !isFinite(+v)) delete S.climate[key];
    else S.climate[key] = Math.max(lim[0], Math.min(lim[1], +v));
    save(); climateAdvice();
  }
  function updateBudget() {
    var b = budgetState(), c = calc(b);
    var per = c.area ? [c.lo / c.area, c.hi / c.area] : [0, 0];
    var m2 = S.region === 'de' ? '' : ' · ≈ ' + num(c.area * 0.0929) + ' m²';
    var inc = S.region === 'de' ? (b.extra ? 'extrasIn' : 'extrasOut') : (b.extra ? 'labourIn' : 'labourOut');
    if (!c.area) { $('#bResult').innerHTML = '<small class="eyebrow">' + t('estimate') + '</small><p class="size-hint">' + t('sizeHint') + '</p>'; $('#bSplit').innerHTML = ''; return; }
    $('#bResult').innerHTML = '<small class="eyebrow">' + t('estimate') + '</small><div class="big">' + c.cur + ' ' + num(c.lo) + '<span> – </span>' + num(c.hi) + '</div>' +
      '<p class="inc">' + ic(b.extra ? 'check' : 'x', 'ic xs') + t(inc) + '</p>' +
      '<p class="muted small">' + t('area') + ' ' + num(c.area, 1) + ' ' + c.unit + m2 + ' · ' + c.cur + ' ' + num(per[0]) + '–' + num(per[1]) + ' ' + t('perUnit') + ' ' + c.unit + '</p>';
    var R = S.region === 'de' ? window.RATES.de.split.de : (b.type === 'roof' ? window.RATES.bd.split.roof : window.RATES.bd.split.rural);
    if (S.region !== 'de' && !b.extra) R = R.filter(function (x) { return x[0] !== 'labour'; });
    var total = R.reduce(function (s, x) { return s + x[1]; }, 0), mid = (c.lo + c.hi) / 2;
    var keyMap = { frame: 'sFrame', cover: 'sCover', nets: 'sNets', fix: 'sFix', water: 'sWater', soil: 'sSoil', seed: 'sSeed', labour: 'sLabour', pots: 'sPots', found: 'sFound', vent: 'sVent', heat: 'sHeat' };
    $('#bSplit').innerHTML = '<ul class="split">' + R.slice().sort(function (a, b2) { return b2[1] - a[1]; }).map(function (x) {
      var share = x[1] / total;
      return '<li><span class="sl">' + t(keyMap[x[0]]) + '</span><span class="sb"><i style="width:' + Math.max(3, share * 100).toFixed(1) + '%"></i></span><span class="sv">' + c.cur + ' ' + num(Math.round(mid * share / 10) * 10) + '</span></li>';
    }).join('') + '</ul>';
  }

  // ------------------------------------------------------------------ Planner
  function taskRow(tk) {
    var td = todayIso(), dd = diffDays(td, tk.date);
    var when = dd === 0 ? t('today') : fmtDate(tk.date, { weekday: 'short', day: 'numeric', month: 'short' });
    var title = taskTitle(tk);
    if (Math.abs(dd) > 300) when = fmtDate(tk.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    return '<li class="task' + (tk.done ? ' done' : '') + (dd < 0 && !tk.done ? ' late' : '') + '"><button class="tick" data-tick="' + tk.id + '" aria-pressed="' + (tk.done ? 'true' : 'false') + '" aria-label="' + esc(t(tk.done ? 'markNotDone' : 'markDone') + ': ' + title) + '">' + ic('check', 'ic sm') + '</button>' +
      '<button class="tk" data-edit="' + tk.id + '" aria-label="' + esc(t('editTask') + ': ' + title) + '"><span class="tk-t">' + esc(title) + '</span><small>' + ic(taskIcon(tk), 'ic xs') + when + '</small></button>' +
      ic('next', 'ic sm chev') + '</li>';
  }
  function renderPlanner() {
    var tabs = '<div class="seg big" id="planSeg"><button data-pt="tasks" class="' + (S.planTab === 'tasks' ? 'on' : '') + '">' + t('tasks') + '</button><button data-pt="crops" class="' + (S.planTab === 'crops' ? 'on' : '') + '">' + t('myCrops') + '</button><button data-pt="money" class="' + (S.planTab === 'money' ? 'on' : '') + '">' + t('tMoney') + '</button></div>';
    var body = '';
    if (S.planTab === 'tasks') {
      var td = todayIso(), groups = { overdue: [], today: [], week: [], later: [], done: [] };
      S.tasks.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (tk) {
        if (tk.done) { groups.done.push(tk); return; }
        var dd = diffDays(td, tk.date);
        (dd < 0 ? groups.overdue : dd === 0 ? groups.today : dd <= 7 ? groups.week : groups.later).push(tk);
      });
      groups.done = groups.done.slice(-8).reverse();
      var any = S.tasks.length;
      body = any ? [['overdue', 'overdue'], ['today', 'today'], ['week', 'thisWeek'], ['later', 'later'], ['done', 'done']].map(function (g) {
        var list = groups[g[0]]; if (!list.length) return '';
        return '<section class="block"><div class="block-h"><h3 class="' + g[0] + '">' + t(g[1]) + ' <span class="count">' + num(list.length) + '</span></h3></div><ul class="tasks">' + list.map(taskRow).join('') + '</ul></section>';
      }).join('') : '<div class="empty big-empty">' + ic('planner', 'ic huge') + '<p>' + t('noTasks') + '</p></div>';
    } else if (S.planTab === 'money') {
      body = moneyHtml();
    } else {
      body = S.plantings.length ? '<ul class="plantings">' + S.plantings.slice().reverse().map(function (p) {
        var c = cropById(p.crop); if (!c) return '';
        var start = p.date, end = p.end || p.harvest || p.date, total = Math.max(1, diffDays(start, end)), gone = Math.min(total, Math.max(0, diffDays(start, todayIso())));
        return '<li class="card planting"><div class="pl-top"><span class="emo">' + c.emoji + '</span><div><b>' + esc(L(c.name)) + (p.label ? ' · ' + esc(p.label) : '') + '</b><small>' + t(c.sow.length ? 'sown' : 'planted') + ' ' + fmtFull(p.date) + ' · ' + t(c.id === 'seedlings' ? 'ready' : 'expected') + ' ' + fmtFull(p.harvest) + '</small></div><button class="icon-btn ghost" data-del-pl="' + p.id + '" aria-label="' + t('remove') + '">' + ic('trash', 'ic sm') + '</button></div>' +
          '<div class="pl-bar"><i style="width:' + (gone / total * 100).toFixed(1) + '%"></i>' + (p.plant && p.plant !== p.date ? '<b style="left:' + (diffDays(start, p.plant) / total * 100).toFixed(1) + '%"></b>' : '') + '<b class="hv" style="left:' + (Math.min(total, diffDays(start, p.harvest)) / total * 100).toFixed(1) + '%"></b></div>' + plantingHarvest(p) + '</li>';
      }).join('') + '</ul>' : '<div class="empty big-empty">' + ic('sprout', 'ic huge') + '<p>' + t('noCrops') + '</p></div>';
    }
    return header(t('planTitle'), t('planSub')) +
      '<div class="fab-row"><button class="btn primary" data-act="addCrop">' + ic('sprout') + t('addCrop') + '</button><button class="btn" data-act="addTask">' + ic('plus') + t('addTask') + '</button><button class="btn" data-act="addBuild">' + ic('hammer') + t('addBuild') + '</button></div>' +
      '<div class="pad">' + tabs + '</div>' + body;
  }

  // ---- harvest and money log
  function cur() { return S.region === 'de' ? '€' : '৳'; }
  function regionLog(list) { return (list || []).filter(function (x) { return (x.region === 'de') === (S.region === 'de'); }); }
  function plantingHarvest(p) {
    var hs = (S.harvests || []).filter(function (h) { return h.pid === p.id; });
    var kg = hs.reduce(function (s, h) { return s + (+h.kg || 0); }, 0), mo = hs.reduce(function (s, h) { return s + (+h.money || 0); }, 0);
    return '<div class="pl-log">' + (hs.length ? '<span>' + ic('basket', 'ic xs') + num(kg, 1) + ' ' + t('kgU') + (mo ? ' · ' + cur() + ' ' + num(mo) : '') + '</span>' : '<span></span>') +
      '<button class="link" data-act="logHarvest" data-pid="' + p.id + '">' + ic('plus', 'ic sm') + t('logHarvest') + '</button></div>';
  }
  function moneyHtml() {
    var hs = regionLog(S.harvests), cs = regionLog(S.costs);
    var earned = hs.reduce(function (s, h) { return s + (+h.money || 0); }, 0), spent = cs.reduce(function (s, c) { return s + (+c.amount || 0); }, 0);
    var kg = hs.reduce(function (s, h) { return s + (+h.kg || 0); }, 0), pr = earned - spent;
    var btns = '<div class="row-btns"><button class="btn primary" data-act="logHarvest">' + ic('basket') + t('logHarvest') + '</button><button class="btn" data-act="logCost">' + ic('coins') + t('logCost') + '</button></div>';
    if (!hs.length && !cs.length) return '<div class="block">' + btns + '</div><div class="empty big-empty">' + ic('coins', 'ic huge') + '<p>' + t('noMoney') + '</p></div>';
    var by = {};
    hs.forEach(function (h) { var k = h.crop || 'other'; by[k] = by[k] || { kg: 0, mo: 0 }; by[k].kg += +h.kg || 0; by[k].mo += +h.money || 0; });
    var rows = Object.keys(by).map(function (k) { var c = cropById(k); return '<li><span>' + (c ? c.emoji + ' ' + esc(L(c.name)) : t('otherCost')) + '</span><b>' + num(by[k].kg, 1) + ' ' + t('kgU') + (by[k].mo ? ' · ' + cur() + ' ' + num(by[k].mo) : '') + '</b></li>'; }).join('');
    var recent = hs.map(function (h) { return { id: h.id, d: h.d, k: 'h', txt: (cropById(h.crop) ? L(cropById(h.crop).name) : t('harvested')) + ' · ' + num(h.kg, 1) + ' ' + t('kgU'), v: h.money ? '+' + cur() + ' ' + num(h.money) : '' }; })
      .concat(cs.map(function (c) { return { id: c.id, d: c.d, k: 'c', txt: c.text || t('otherCost'), v: '−' + cur() + ' ' + num(c.amount) }; }))
      .sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 12)
      .map(function (e) { return '<li><div><b>' + esc(e.txt) + '</b><small>' + fmtFull(e.d) + '</small></div><span class="mv ' + e.k + '">' + e.v + '</span><button class="icon-btn ghost" data-del-log="' + e.k + ':' + e.id + '" aria-label="' + t('remove') + '">' + ic('trash', 'ic sm') + '</button></li>'; }).join('');
    return '<section class="block card money-sum"><div class="ms-grid">' +
      '<div class="ms"><small>' + t('earned') + '</small><b>' + cur() + ' ' + num(earned) + '</b></div>' +
      '<div class="ms"><small>' + t('spent') + '</small><b>' + cur() + ' ' + num(spent) + '</b></div>' +
      '<div class="ms big ' + (pr < 0 ? 'neg' : 'pos') + '"><small>' + t(pr < 0 ? 'loss' : 'profit') + '</small><b>' + cur() + ' ' + num(Math.abs(pr)) + '</b></div>' +
      '<div class="ms"><small>' + t('harvested') + '</small><b>' + num(kg, 1) + ' kg</b></div></div>' +
      '<div class="say-row">' + sayBtn('money') + '</div></section>' +
      '<div class="block">' + btns + '</div>' +
      (rows ? '<section class="block"><div class="block-h"><h3>' + t('perCrop') + '</h3></div><ul class="by-crop card">' + rows + '</ul></section>' : '') +
      '<section class="block"><div class="block-h"><h3>' + t('recent') + '</h3></div><ul class="est-list log-list">' + recent + '</ul></section>';
  }
  function harvestSheet(pid) {
    var mine = S.plantings.filter(function (p) { return cropById(p.crop) && cropById(p.crop).region === S.region; });
    var opts = mine.slice().reverse().map(function (p) { var c = cropById(p.crop); return '<option value="p:' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + c.emoji + ' ' + esc(L(c.name)) + (p.label ? ' · ' + esc(p.label) : '') + '</option>'; })
      .concat(regionCrops().map(function (c) { return '<option value="c:' + c.id + '">' + c.emoji + ' ' + esc(L(c.name)) + '</option>'; })).join('');
    openSheet('<h2>' + t('logHarvest') + '</h2>' +
      '<label class="field"><span>' + t('crop') + '</span><select id="hCrop">' + opts + '</select></label>' +
      '<div class="two"><label class="field"><span>' + t('kg') + '</span><input type="number" inputmode="decimal" min="0" max="100000" step="0.1" id="hKg"></label>' +
      '<label class="field"><span>' + t('soldFor') + ' (' + cur() + ')</span><input type="number" inputmode="decimal" min="0" max="100000000" step="1" id="hMo"></label></div>' +
      '<label class="field"><span>' + t('date') + '</span><input type="date" id="hDate" value="' + todayIso() + '" max="' + todayIso() + '" min="' + addDays(todayIso(), -730) + '"></label>' +
      '<div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn primary" id="hAdd">' + t('add') + '</button></div>',
      function (root) {
        setTimeout(function () { $('#hKg', root).focus(); }, 300);
        $('#hAdd', root).onclick = function () {
          var kg = +$('#hKg', root).value, mo = +$('#hMo', root).value || 0, v = $('#hCrop', root).value, d = $('#hDate', root).value || todayIso();
          if (!(kg > 0) && !(mo > 0)) { $('#hKg', root).focus(); return; }
          var p = v.indexOf('p:') === 0 ? S.plantings.filter(function (x) { return x.id === v.slice(2); })[0] : null;
          S.harvests.push({ id: uid(), d: d, region: S.region, pid: p ? p.id : null, crop: p ? p.crop : v.slice(2), kg: Math.min(100000, Math.max(0, kg || 0)), money: Math.max(0, mo) });
          save(); closeSheet(); toast(t('added')); render();
        };
      });
  }
  function costSheet() {
    openSheet('<h2>' + t('logCost') + '</h2>' +
      '<label class="field"><span>' + t('costWhat') + '</span><input type="text" id="cText" maxlength="80"></label>' +
      '<div class="two"><label class="field"><span>' + t('amount') + ' (' + cur() + ')</span><input type="number" inputmode="decimal" min="0" step="1" id="cAmt"></label>' +
      '<label class="field"><span>' + t('date') + '</span><input type="date" id="cDate" value="' + todayIso() + '" max="' + todayIso() + '"></label></div>' +
      '<div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn primary" id="cAdd">' + t('add') + '</button></div>',
      function (root) {
        setTimeout(function () { $('#cText', root).focus(); }, 300);
        $('#cAdd', root).onclick = function () {
          var a = +$('#cAmt', root).value; if (!(a > 0)) { $('#cAmt', root).focus(); return; }
          S.costs.push({ id: uid(), d: $('#cDate', root).value || todayIso(), region: S.region, text: $('#cText', root).value.trim(), amount: Math.min(1e8, a) });
          save(); closeSheet(); toast(t('added')); render();
        };
      });
  }

  // ------------------------------------------------------------------ sheets
  var sheetOpen = false;
  function openSheet(html, onBind) {
    var sh = $('#sheet'); sh.classList.remove('onboarding');
    $('.sheet-body', sh).innerHTML = '<button class="icon-btn sheet-x" data-act="close" aria-label="' + t('cancel') + '">' + ic('x', 'ic sm') + '</button>' + html; sh.hidden = false; sheetOpen = true;
    requestAnimationFrame(function () { sh.classList.add('on'); });
    if (onBind) onBind($('.sheet-body', sh));
    pressed($('.sheet-body', sh));
    if (!pressed._obs) { pressed._obs = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.target.matches && m.target.matches('.seg button, .lang-pick button, .region-pick button')) m.target.setAttribute('aria-pressed', m.target.classList.contains('on')); }); }); pressed._obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
  }
  function closeSheet() {
    var sh = $('#sheet'); sh.classList.remove('on'); sheetOpen = false;
    setTimeout(function () { if (!sheetOpen) sh.hidden = true; }, 250);
  }
  // The months in which the first task of a crop is normally done.
  function startMonths(c) { return c.sow.length ? c.sow : c.plant; }
  function inSeason(c, iso_) { return inMonth(startMonths(c), parse(iso_).getMonth() + 1); }
  function addCropSheet(preset) {
    var td = todayIso(), minD = addDays(td, -120), maxD = addDays(td, 365);
    var crops = regionCrops().slice().sort(function (a, b) { return (inSeason(b, td) ? 1 : 0) - (inSeason(a, td) ? 1 : 0); });
    var first = preset || crops[0].id;
    openSheet('<h2>' + t('addCrop') + '</h2><p class="muted small">' + regionName() + '</p>' +
      '<div class="crop-pick" id="cpick">' + crops.map(function (c) {
        var good = inSeason(c, td);
        return '<button data-c="' + c.id + '" class="' + (c.id === first ? 'on' : '') + '" aria-pressed="' + (c.id === first) + '"><span class="emo">' + c.emoji + '</span><span>' + esc(L(c.name)) + '</span><small class="badge' + (good ? ' good' : '') + '">' + t(good ? 'goodNow' : 'offSeason') + '</small></button>';
      }).join('') + '</div>' +
      '<label class="field"><span id="dLbl">' + t('sowDate') + '</span><input type="date" id="pDate" value="' + td + '" min="' + minD + '" max="' + maxD + '"></label>' +
      '<p class="warn-line" id="pWarn" hidden></p>' +
      '<label class="field"><span>' + t('bedLabel') + '</span><input type="text" id="pLabel" maxlength="40"></label>' +
      '<div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn primary" id="pAdd">' + t('add') + '</button></div>',
      function (root) {
        var sel = first;
        function check() {
          var c = cropById(sel), dv = $('#pDate', root).value, w = $('#pWarn', root), btn = $('#pAdd', root);
          $('#dLbl', root).textContent = t(c.sow.length ? 'sowDate' : 'plantDate');
          w.hidden = true; w.classList.remove('bad'); btn.disabled = false; btn.textContent = t('add');
          if (!dv || dv < minD || dv > maxD) {
            w.textContent = t('dateWarn', { a: fmtFull(minD), b: fmtFull(maxD) }); w.classList.add('bad'); w.hidden = false; btn.disabled = true; return;
          }
          if (!inSeason(c, dv)) { w.textContent = t('seasonWarn', { m: monthsText(startMonths(c)) }); w.hidden = false; btn.textContent = t('addAnyway'); }
        }
        check();
        $('#pDate', root).addEventListener('input', check); $('#pDate', root).addEventListener('change', check);
        $$('#cpick button', root).forEach(function (b) { b.onclick = function () { sel = b.getAttribute('data-c'); $$('#cpick button', root).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); check(); }; });
        $('#pAdd', root).onclick = function () {
          var d = $('#pDate', root).value || td;
          if (d < minD || d > maxD) return;
          addPlanting(sel, d, $('#pLabel', root).value.trim());
          closeSheet(); askNotify();
          var nx = nextReminderTask();
          toast(t('added') + (nx && S.remind.on ? ' · ' + t('nextReminder', { d: fmtFull(nx.date) }) : ''));
          if (S.tab === 'planner' || S.tab === 'today') render();
        };
      });
  }
  function editTaskSheet(id) {
    var tk = S.tasks.filter(function (x) { return x.id === id; })[0]; if (!tk) return;
    var custom = tk.type === 'custom';
    openSheet('<h2>' + t('editTask') + '</h2><p class="muted">' + esc(taskTitle(tk)) + '</p>' +
      (custom ? '<label class="field"><span>' + t('taskText') + '</span><input type="text" id="eText" maxlength="120" value="' + esc(tk.text || '') + '"></label>' : '') +
      '<label class="field"><span>' + t('date') + '</span><input type="date" id="eDate" value="' + tk.date + '" min="' + addDays(todayIso(), -365) + '" max="' + addDays(todayIso(), 730) + '"></label>' +
      '<button class="btn wide" id="eDone">' + ic('check') + t(tk.done ? 'markNotDone' : 'markDone') + '</button>' +
      '<div class="row-btns"><button class="btn" id="eDel">' + ic('trash') + t('remove') + '</button><button class="btn primary" id="eSave">' + t('saveChanges') + '</button></div>',
      function (root) {
        $('#eDone', root).onclick = function () { tk.done = !tk.done; save(); syncReminders(); closeSheet(); render(); };
        $('#eDel', root).onclick = function () { closeSheet(); removeWithUndo(function () { S.tasks = S.tasks.filter(function (x) { return x.id !== id; }); }); };
        $('#eSave', root).onclick = function () {
          var dv = $('#eDate', root).value;
          if (dv && diffDays(todayIso(), dv) >= -365 && diffDays(todayIso(), dv) <= 730) tk.date = dv;
          if (custom) { var tx = $('#eText', root).value.trim(); if (tx) tk.text = tx; }
          save(); syncReminders(); closeSheet(); render();
        };
      });
  }
  function addTaskSheet() {
    openSheet('<h2>' + t('addTask') + '</h2>' +
      '<label class="field"><span>' + t('taskText') + '</span><input type="text" id="tText" maxlength="120"></label>' +
      '<label class="field"><span>' + t('date') + '</span><input type="date" id="tDate" value="' + todayIso() + '"></label>' +
      '<div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn primary" id="tAdd">' + t('add') + '</button></div>',
      function (root) {
        setTimeout(function () { $('#tText', root).focus(); }, 300);
        $('#tAdd', root).onclick = function () {
          var txt = $('#tText', root).value.trim(); if (!txt) { $('#tText', root).focus(); return; }
          S.tasks.push({ id: uid(), type: 'custom', text: txt, date: $('#tDate', root).value || todayIso(), done: false });
          save(); syncReminders(); closeSheet(); toast(t('added')); askNotify(); render();
        };
      });
  }
  function addBuildSheet() {
    var plan = window.BUILD_PLANS[S.region];
    openSheet('<h2>' + t('addBuild') + '</h2><p class="muted small">' + t('buildSub') + '</p>' +
      '<ol class="build-steps">' + L(plan.steps).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<label class="field"><span>' + t('startDate') + '</span><input type="date" id="bDate" value="' + todayIso() + '"></label>' +
      '<div class="row-btns"><button class="btn" data-act="close">' + t('cancel') + '</button><button class="btn primary" id="bAdd">' + t('add') + '</button></div>',
      function (root) {
        $('#bAdd', root).onclick = function () { addBuildPlan($('#bDate', root).value || todayIso()); closeSheet(); toast(t('added')); askNotify(); S.planTab = 'tasks'; render(); };
      });
  }
  function regionSheet(onDone) {
    var opts = [['rural', 'regionRural', 'regionRuralSub', '🌾'], ['city', 'regionCity', 'regionCitySub', '🏙'], ['de', 'regionDe', 'regionDeSub', '🏡']];
    openSheet('<h2>' + t('region') + '</h2><div class="region-pick">' + opts.map(function (o) {
      return '<button data-r="' + o[0] + '" class="' + (S.region === o[0] ? 'on' : '') + '"><span class="emo xl">' + o[3] + '</span><span><b>' + t(o[1]) + '</b><small>' + t(o[2]) + '</small></span></button>';
    }).join('') + '</div><div id="deAreaBox"' + (S.region === 'de' ? '' : ' hidden') + '><p class="lbl-sm">' + t('deArea') + '</p><div class="seg" id="deSeg">' +
      [['city', 'deCity'], ['sub', 'deSub'], ['vil', 'deVil']].map(function (o) { return '<button data-a="' + o[0] + '" class="' + (S.deArea === o[0] ? 'on' : '') + '">' + t(o[1]) + '</button>'; }).join('') + '</div></div>' +
      '<button class="btn primary wide" data-act="close">' + t('done') + '</button>',
      function (root) {
        $$('.region-pick button', root).forEach(function (b) {
          b.onclick = function () {
            S.region = b.getAttribute('data-r'); S.calMonth = null; save(); syncGuidePrefs();
            $$('.region-pick button', root).forEach(function (x) { x.classList.toggle('on', x === b); });
            $('#deAreaBox', root).hidden = S.region !== 'de';
            render(); onDone && onDone();
          };
        });
        $$('#deSeg button', root).forEach(function (b) {
          b.onclick = function () { S.deArea = b.getAttribute('data-a'); S.budget = null; save(); syncGuidePrefs(); $$('#deSeg button', root).forEach(function (x) { x.classList.toggle('on', x === b); }); render(); };
        });
      });
  }
  function settingsSheet() {
    var hours = []; for (var h = 5; h <= 21; h++) hours.push('<option value="' + h + '"' + (S.remind.hour === h ? ' selected' : '') + '>' + new Date(2026, 0, 1, h).toLocaleTimeString(LOCALE[S.lang], { hour: 'numeric', minute: '2-digit' }) + '</option>');
    openSheet('<h2>' + t('settings') + '</h2>' +
      '<p class="lbl-sm">' + t('language') + '</p><div class="seg" id="langSeg">' + [['en', 'English'], ['bn', 'বাংলা'], ['de', 'Deutsch']].map(function (o) { return '<button data-l="' + o[0] + '" class="' + (S.lang === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<p class="lbl-sm">' + t('region') + '</p><button class="row-link" data-act="region">' + ic('pin') + '<span>' + regionName() + '</span>' + ic('next', 'ic sm') + '</button>' +
      '<p class="lbl-sm">' + t('theme') + '</p><div class="seg" id="themeSeg">' + [['light', 'light'], ['dark', 'dark'], ['auto', 'auto']].map(function (o) { return '<button data-th="' + o[0] + '" class="' + (S.theme === o[0] ? 'on' : '') + '">' + t(o[1]) + '</button>'; }).join('') + '</div>' +
      '<p class="lbl-sm">' + t('reminders') + '</p><label class="switch-row"><span>' + t('remindersSub') + '</span><input type="checkbox" id="remOn"' + (S.remind.on ? ' checked' : '') + '><i class="sw"></i></label>' +
      '<label class="field inline"><span>' + t('remindAt') + '</span><select id="remHour">' + hours.join('') + '</select></label>' + remStatus() +
      '<p class="lbl-sm">' + t('backup') + '</p><button class="row-link" data-act="backup">' + ic('share') + '<span>' + t('backupSub') + '</span>' + ic('next', 'ic sm') + '</button>' +
      '<label class="row-link file">' + ic('planner') + '<span>' + t('restore') + '</span><input type="file" id="restoreFile" accept="application/json,.json,text/plain"></label>' +
      '<button class="row-link" data-act="web">' + ic('globe') + '<span>' + t('website') + '</span>' + ic('ext', 'ic sm') + '</button>' +
      '<div class="about"><p class="lbl-sm">' + t('about') + '</p><p class="muted small">' + t('aboutText') + '</p><p class="muted small">v' + ((Native && Native.version && Native.version()) || '1.0') + '</p></div>',
      function (root) {
        $$('#langSeg button', root).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); applyLang(); syncGuidePrefs(); syncReminders(); renderTabs(); render(); settingsSheet(); }; });
        $$('#themeSeg button', root).forEach(function (b) { b.onclick = function () { S.theme = b.getAttribute('data-th'); save(); applyTheme(); $$('#themeSeg button', root).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
        $('#remOn', root).onchange = function () { S.remind.on = this.checked; save(); if (this.checked) askNotify(true); syncReminders(); settingsSheet(); };
        $('#remHour', root).onchange = function () { S.remind.hour = +this.value; save(); syncReminders(); settingsSheet(); };
        $('#restoreFile', root).onchange = function () {
          var f = this.files && this.files[0]; if (!f) return;
          var rd = new FileReader();
          rd.onload = function () {
            try {
              var d = JSON.parse(rd.result);
              if (!d || d.app !== 'greenhouse-guide') throw 0;
              confirmSheet(t('restoreAsk'), t('yesReplace'), function () {
                ['plantings', 'tasks', 'estimates', 'harvests', 'costs', 'climateLog'].forEach(function (k) { if (Array.isArray(d[k])) S[k] = d[k]; });
                save(); syncReminders(); toast(t('restored')); render();
              });
            } catch (e) { toast(t('badFile')); }
          };
          rd.readAsText(f);
        };
      });
  }
  function remStatus() {
    if (!S.remind.on) return '';
    if (Native && Native.notificationsAllowed && !Native.notificationsAllowed()) return '<button class="rem-status blocked" data-act="allowNotify">' + ic('bell', 'ic sm') + '<span>' + t('blocked') + '</span></button>';
    var nx = nextReminderTask();
    return '<p class="rem-status">' + ic('bell', 'ic sm') + '<span>' + (nx ? esc(t('nextReminder', { d: fmtFull(nx.date) + ', ' + new Date(2026, 0, 1, S.remind.hour).toLocaleTimeString(LOCALE[S.lang], { hour: 'numeric', minute: '2-digit' }) })) + ' · ' + esc(taskTitle(nx)) : t('noReminder')) + '</span></p>';
  }
  // The first open task whose reminder time has not passed yet.
  function nextReminderTask() {
    var td = todayIso(), late = new Date().getHours() >= S.remind.hour;
    return S.tasks.filter(function (x) { return !x.done && (x.date > td || (x.date === td && !late)); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  }
  var asked = false;
  function askNotify(force) {
    if (!Native || !Native.notificationsAllowed) return;
    if (Native.notificationsAllowed()) return;
    if (asked && !force) return; asked = true;
    Native.requestNotifications();
  }
  var onbStep = null;
  function onboarding() {
    var step = 0;
    function draw() {
      onbStep = { step: step, back: function () { step = 0; draw(); } };
      var html = '';
      if (step === 0) {
        html = '<div class="onb"><div class="onb-art">' + greenhouseArt() + '</div><h2>' + t('welcome') + '</h2><p class="muted">' + t('welcomeText') + '</p>' +
          '<p class="lbl-sm">' + t('pickLang') + '</p><div class="lang-pick">' + [['en', 'English'], ['bn', 'বাংলা'], ['de', 'Deutsch']].map(function (o) { return '<button data-l="' + o[0] + '" class="' + (S.lang === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          '<button class="btn primary wide" id="onNext">' + t('next') + ic('next', 'ic sm') + '</button></div>';
      } else {
        var opts = [['rural', 'regionRural', 'regionRuralSub', '🌾'], ['city', 'regionCity', 'regionCitySub', '🏙'], ['de', 'regionDe', 'regionDeSub', '🏡']];
        html = '<div class="onb"><button class="onb-back" id="onBack">' + ic('back', 'ic sm') + t('back') + '</button><h2>' + t('region') + '</h2><div class="region-pick">' + opts.map(function (o) {
          return '<button data-r="' + o[0] + '" class="' + (S.region === o[0] ? 'on' : '') + '"><span class="emo xl">' + o[3] + '</span><span><b>' + t(o[1]) + '</b><small>' + t(o[2]) + '</small></span></button>';
        }).join('') + '</div>' + (Native && Native.notificationsAllowed && !Native.notificationsAllowed() ? '<p class="muted small">' + ic('bell', 'ic sm') + t('notifyAsk') + '</p>' : '') +
          '<button class="btn primary wide" id="onNext">' + t('start') + '</button></div>';
      }
      openSheet(html, function (root) {
        $$('.lang-pick button', root).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); if (S.lang === 'de' && !S._regionTouched) S.region = 'de'; if (S.lang !== 'de' && S.region === 'de' && !S._regionTouched) S.region = 'rural'; save(); applyLang(); syncGuidePrefs(); renderTabs(); render(); draw(); }; });
        $$('.region-pick button', root).forEach(function (b) { b.onclick = function () { S.region = b.getAttribute('data-r'); S._regionTouched = true; save(); $$('.region-pick button', root).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); render(); }; });
        var bk = $('#onBack', root); if (bk) bk.onclick = function () { step = 0; draw(); };
        $('#onNext', root).onclick = function () {
          if (step === 0) { step = 1; draw(); return; }
          S.onboarded = true; onbStep = null; delete S._regionTouched; save(); syncGuidePrefs(); closeSheet(); render(); askNotify(true);
        };
      });
      $('#sheet').classList.add('onboarding');
    }
    draw();
  }

  // ------------------------------------------------------------------ events
  var bind = {
    today: function (v) {
      ['cT', 'cH'].forEach(function (id) { $('#b_' + id, v).addEventListener('input', function () { setClimate(id, this.value); }); });
      climateAdvice();
    },
    guide: function (v) {
      var q = $('#q', v);
      q.addEventListener('input', function () { searchGuide(q.value); });
    },
    budget: function (v) {
      var b = budgetState();
      ['len', 'wid'].forEach(function (k) {
        var inp = $('#b_' + k, v);
        inp.addEventListener('input', function () { b[k] = clampSize(this.value); save(); updateBudget(); });
        inp.addEventListener('change', function () { this.value = b[k]; });
      });
      $('#bExtra', v).onchange = function () { b.extra = this.checked; save(); updateBudget(); };
      updateBudget();
    },
    calendar: function (v) {
      var on = $('.mchip.on', v); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    },
    planner: function () {}
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('button, [data-ch], .sheet-scrim');
    if (!el) return;
    if (el.classList.contains('sheet-scrim')) { if (!$('#sheet').classList.contains('onboarding')) closeSheet(); return; }
    var d = el.dataset;
    if (d.tab) { go(d.tab); return; }
    if (d.tabGo) { go(d.tabGo); return; }
    if (d.ch) { closeSheet(); openChapter(d.ch, d.q); return; }
    if (d.crop && !d.act) { cropSheet(d.crop); return; }
    if (d.month) { S.calMonth = +d.month; save(); render(); return; }
    if (d.type && el.closest('#frameSeg')) { budgetState().type = d.type; save(); $$('#frameSeg button').forEach(function (x) { x.classList.toggle('on', x === el); }); updateBudget(); return; }
    if (d.step) {
      var k = d.step;
      if (k === 'cT' || k === 'cH') {
        var cur = (S.climate || {})[k === 'cT' ? 't' : 'h'];
        setClimate(k, (cur == null ? (k === 'cT' ? 28 : 70) : +cur + (+d.d)));
        $('#b_' + k).value = S.climate[k === 'cT' ? 't' : 'h']; return;
      }
      var b = budgetState(); b[k] = clampSize((+b[k] || 0) + (+d.d)); $('#b_' + k).value = b[k]; save(); updateBudget(); return;
    }
    if (d.pt) { S.planTab = d.pt; save(); render(); return; }
    if (d.tick) { var tk = S.tasks.filter(function (x) { return x.id === d.tick; })[0]; if (tk) { tk.done = !tk.done; save(); syncReminders(); var li = el.closest('li'); li && li.classList.toggle('done', tk.done); setTimeout(render, 380); } return; }
    if (d.delTask) { removeWithUndo(function () { S.tasks = S.tasks.filter(function (x) { return x.id !== d.delTask; }); }); return; }
    if (d.delPl) {
      confirmSheet(t('removeCrop'), t('yesRemove'), function () {
        removeWithUndo(function () { S.plantings = S.plantings.filter(function (x) { return x.id !== d.delPl; }); S.tasks = S.tasks.filter(function (x) { return x.pid !== d.delPl; }); });
      });
      return;
    }
    if (d.delEst) { removeWithUndo(function () { S.estimates = S.estimates.filter(function (x) { return x.id !== d.delEst; }); }); return; }
    if (d.edit) { editTaskSheet(d.edit); return; }
    if (d.delLog) { var kk = d.delLog.split(':'); removeWithUndo(function () { if (kk[0] === 'h') S.harvests = S.harvests.filter(function (x) { return x.id !== kk[1]; }); else S.costs = S.costs.filter(function (x) { return x.id !== kk[1]; }); }); return; }
    if (d.say) { say(sayText(d.say), S.lang, el); return; }
    switch (d.act) {
      case 'settings': settingsSheet(); break;
      case 'region': regionSheet(); break;
      case 'close': closeSheet(); break;
      case 'addCrop': addCropSheet(); break;
      case 'addTask': addTaskSheet(); break;
      case 'addBuild': addBuildSheet(); break;
      case 'startBuild': addBuildSheet(); break;
      case 'allowNotify': if (Native && Native.openNotificationSettings) Native.openNotificationSettings(); else if (Native && Native.requestNotifications) Native.requestNotifications(); closeSheet(); break;
      case 'planThis': closeSheet(); setTimeout(function () { addCropSheet(d.crop); }, 260); break;
      case 'saveEst': var bb = budgetState(); S.estimates.push({ id: uid(), region: bb.region, len: bb.len, wid: bb.wid, type: bb.type, extra: bb.extra, date: todayIso() }); save(); render(); toast(t('saveEstimate') + ' ✓'); break;
      case 'shareEst':
        var b2 = budgetState(), c2 = calc(b2), u = b2.region === 'de' ? 'm' : 'ft';
        shareText(t('estimateFor'), t('estimateFor') + ' (' + regionName() + '): ' + num(b2.len, 1) + ' × ' + num(b2.wid, 1) + ' ' + u + ', ' + t((frameOpts().filter(function (o) { return o[0] === b2.type; })[0] || ['', 'frame'])[1]) + ' → ' + c2.cur + ' ' + num(c2.lo) + '–' + num(c2.hi) + '. ' + t('roughNote'));
        break;
      case 'backup':
        var data = JSON.stringify({ app: 'greenhouse-guide', v: 1, date: todayIso(), plantings: S.plantings, tasks: S.tasks, estimates: S.estimates, harvests: S.harvests, costs: S.costs, climateLog: S.climateLog });
        if (Native && Native.saveBackup) Native.saveBackup('greenhouse-guide-backup-' + todayIso() + '.json', data);
        else { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'greenhouse-guide-backup-' + todayIso() + '.json'; a.click(); }
        break;
      case 'web': openUrl('https://abnzyean.github.io/greenhouse-guide/'); break;
      case 'design': openChapter('budget', null, 'ghDesign'); break;
      case 'getPlan': openChapter('budget', null, 'gpBudget', 'plan'); break;
      case 'call': if (Native && Native.dial) Native.dial('16123'); else location.href = 'tel:16123'; break;
      case 'voiceSettings': closeSheet(); if (Native && Native.openVoiceSettings) Native.openVoiceSettings(); break;
      case 'logHarvest': harvestSheet(d.pid); break;
      case 'logCost': costSheet(); break;
      case 'saveReading':
        var cl = S.climate || {};
        if (cl.t == null && cl.h == null) { toast(t('enterReading')); break; }
        S.climateLog = (S.climateLog || []).concat([{ at: Date.now(), t: cl.t != null ? cl.t : null, h: cl.h != null ? cl.h : null }]).slice(-60);
        save(); $('#cLog').innerHTML = climateLogHtml(); toast(t('readingSaved')); break;
    }
  });
  $('#readerBack').innerHTML = ic('back'); $('#readerNext').innerHTML = ic('next');
  (function () {
    var b = document.createElement('button'); b.className = 'icon-btn say'; b.id = 'readerSay'; b.innerHTML = ic('sound');
    b.setAttribute('aria-label', t('readChapter'));
    $('#readerNext').parentNode.insertBefore(b, $('#readerNext'));
    b.onclick = function () {
      var txt = '';
      try { var doc = $('#readerFrame').contentDocument, sec = doc && doc.querySelector('.chapter.show'); txt = sec ? sec.innerText : ''; } catch (e) {}
      say(txt, guideLang(), b);
    };
  })();
  $('#readerBack').onclick = closeReader;
  $('#readerNext').onclick = function () { var list = chapters(), i = list.indexOf(chapterById(readerOpen)); if (list[i + 1]) openChapter(list[i + 1].id); };

  // Android back button: close the top layer first. Returns true when handled.
  window.appBack = function () {
    if (sheetOpen) {
      if ($('#sheet').classList.contains('onboarding')) { if (onbStep && onbStep.step > 0) { onbStep.back(); return true; } return false; }
      closeSheet(); return true;
    }
    if (readerOpen) { closeReader(); return true; }
    if (S.tab !== 'today') { go('today'); return true; }
    return false;
  };
  // Called by the app when it returns to the foreground (dates may have changed).
  window.appResume = function () { if (!sheetOpen && !readerOpen) render(); };
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  // ------------------------------------------------------------------ start
  applyLang(); applyTheme(); syncGuidePrefs();
  renderTabs(); render();
  syncReminders();
  if (!S.onboarded) setTimeout(onboarding, 250);
  var hash = location.hash.slice(1);
  if (hash && chapterById(hash)) openChapter(hash);
})();
