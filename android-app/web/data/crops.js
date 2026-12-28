/* Crop calendar data for the three regions of the guide.
   Months are 1–12. sow = sow (tray / bed), plant = transplant / plant out, harvest = harvest window.
   seedling = days from sowing to transplanting (0 = sown direct).
   days = [first, last] days to harvest, counted from transplanting (or from sowing when sown direct).
   All timings are general guides, as on the website; local varieties and weather change them. */
window.CROPS = [
  // ---------------- Rural Bangladesh (polyhouse) ----------------
  { id: 'seedlings', region: 'rural', emoji: '🌱', seedling: 0, days: [20, 35], value: 3,
    name: { en: 'Raise seedlings to sell', bn: 'বিক্রির জন্য চারা তৈরি', de: 'Jungpflanzen zum Verkauf ziehen' },
    sow: [1,2,3,4,5,6,7,8,9,10,11,12], plant: [1,2,3,4,5,6,7,8,9,10,11,12], harvest: [],
    note: { en: 'Fastest return: sow any vegetable in trays and sell healthy, pest-free seedlings to neighbours after 3–5 weeks.', bn: 'সবচেয়ে দ্রুত আয়: ট্রেতে যেকোনো সবজির বীজ বুনুন, ৩–৫ সপ্তাহ পর রোগমুক্ত চারা প্রতিবেশীদের কাছে বিক্রি করুন।', de: 'Schnellster Ertrag: Gemüse in Schalen säen und nach 3–5 Wochen gesunde Setzlinge an Nachbarn verkaufen.' } },
  { id: 'tomato-summer', region: 'rural', emoji: '🍅', seedling: 25, days: [60, 75], value: 3,
    name: { en: 'Summer tomato', bn: 'গ্রীষ্মকালীন টমেটো', de: 'Sommertomate' },
    sow: [3,4,5,6], plant: [4,5,6,7], harvest: [6,7,8,9,10],
    note: { en: 'Use heat-tolerant varieties (e.g. BARI hybrid summer tomato types). The off-season price premium is the main reason to grow under a roof.', bn: 'তাপসহিষ্ণু জাত (যেমন বারি হাইব্রিড গ্রীষ্মকালীন টমেটো) ব্যবহার করুন। অমৌসুমে বেশি দামই ছাউনির নিচে চাষের মূল কারণ।', de: 'Hitzetolerante Sorten nutzen (z. B. BARI-Hybrid-Sommertomaten). Der höhere Preis außerhalb der Saison ist der Hauptgrund für den Anbau unter Dach.' } },
  { id: 'tomato-winter', region: 'rural', emoji: '🍅', seedling: 25, days: [60, 75], value: 2,
    name: { en: 'Winter tomato', bn: 'শীতকালীন টমেটো', de: 'Wintertomate' },
    sow: [9,10], plant: [10,11], harvest: [12,1,2,3],
    note: { en: 'The normal season: prices are lower, so grow it for the family or for early sale in December.', bn: 'স্বাভাবিক মৌসুম: দাম কম, তাই পরিবারের জন্য বা ডিসেম্বরে আগাম বিক্রির জন্য চাষ করুন।', de: 'Die normale Saison: niedrigere Preise, daher für die Familie oder den frühen Verkauf im Dezember.' } },
  { id: 'cucumber', region: 'rural', emoji: '🥒', seedling: 0, days: [35, 45], value: 2,
    name: { en: 'Cucumber', bn: 'শসা', de: 'Gurke' },
    sow: [2,3,4,5,6,7,8,9,10], plant: [], harvest: [3,4,5,6,7,8,9,10,11,12],
    note: { en: 'Quick crop; trellis upward to save floor space.', bn: 'দ্রুত ফসল; জায়গা বাঁচাতে মাচায় উপরে তুলুন।', de: 'Schnelle Kultur; nach oben leiten, um Platz zu sparen.' } },
  { id: 'capsicum', region: 'rural', emoji: '🫑', seedling: 30, days: [70, 90], value: 3,
    name: { en: 'Capsicum (bell pepper)', bn: 'ক্যাপসিকাম', de: 'Paprika' },
    sow: [9,10,11], plant: [10,11,12], harvest: [12,1,2,3],
    note: { en: 'High value; needs shade in heat.', bn: 'উচ্চমূল্য; গরমে ছায়া দরকার।', de: 'Hoher Wert; braucht bei Hitze Schatten.' } },
  { id: 'greens', region: 'rural', emoji: '🥬', seedling: 0, days: [25, 45], value: 1,
    name: { en: 'Leafy greens, lettuce, coriander', bn: 'শাক, লেটুস, ধনেপাতা', de: 'Blattgemüse, Salat, Koriander' },
    sow: [1,2,3,4,5,6,7,8,9,10,11,12], plant: [], harvest: [1,2,3,4,5,6,7,8,9,10,11,12],
    note: { en: 'Low risk and good for beginners. Use shade net in summer.', bn: 'ঝুঁকি কম, নতুনদের জন্য ভালো। গরমে শেড নেট দিন।', de: 'Geringes Risiko, gut für Anfänger. Im Sommer Schattiernetz nutzen.' } },
  { id: 'chilli', region: 'rural', emoji: '🌶️', seedling: 30, days: [60, 75], value: 2,
    name: { en: 'Chilli', bn: 'মরিচ', de: 'Chili' },
    sow: [1,2,3,4,5,6,7,8,9,10,11,12], plant: [1,2,3,4,5,6,7,8,9,10,11,12], harvest: [1,2,3,4,5,6,7,8,9,10,11,12],
    note: { en: 'Grows year-round; monsoon chilli fetches good prices.', bn: 'সারা বছর হয়; বর্ষাকালীন মরিচের দাম ভালো।', de: 'Wächst ganzjährig; Chili im Monsun erzielt gute Preise.' } },

  // ---------------- Dhaka rooftop ----------------
  { id: 'r-amaranth', region: 'city', emoji: '🥬', seedling: 0, days: [25, 35], value: 1,
    name: { en: 'Red amaranth (lal shak)', bn: 'লালশাক', de: 'Roter Amarant' },
    sow: [2,3,4,5,6,7,8,9,10], plant: [], harvest: [3,4,5,6,7,8,9,10,11],
    note: { en: 'Easiest rooftop crop; sow a small row every 2 weeks for a steady supply.', bn: 'ছাদের সবচেয়ে সহজ ফসল; নিয়মিত পেতে প্রতি ২ সপ্তাহে একটু করে বুনুন।', de: 'Die einfachste Dachkultur; alle 2 Wochen eine kleine Reihe säen.' } },
  { id: 'r-lettuce', region: 'city', emoji: '🥗', seedling: 20, days: [30, 45], value: 2,
    name: { en: 'Lettuce and spinach', bn: 'লেটুস ও পালংশাক', de: 'Salat und Spinat' },
    sow: [10,11,12,1], plant: [11,12,1,2], harvest: [12,1,2,3],
    note: { en: 'Cool-season greens; in Dhaka they do best from November to February.', bn: 'শীতের শাক; ঢাকায় নভেম্বর থেকে ফেব্রুয়ারি সবচেয়ে ভালো হয়।', de: 'Kühle-Saison-Gemüse; in Dhaka am besten von November bis Februar.' } },
  { id: 'r-herbs', region: 'city', emoji: '🌿', seedling: 0, days: [30, 50], value: 2,
    name: { en: 'Herbs: coriander, mint, basil', bn: 'ভেষজ: ধনেপাতা, পুদিনা, তুলসী', de: 'Kräuter: Koriander, Minze, Basilikum' },
    sow: [1,2,3,4,5,6,7,8,9,10,11,12], plant: [], harvest: [1,2,3,4,5,6,7,8,9,10,11,12],
    note: { en: 'Coriander in winter, basil in summer, mint all year from cuttings.', bn: 'শীতে ধনেপাতা, গরমে তুলসী, পুদিনা সারা বছর কাটিং থেকে।', de: 'Koriander im Winter, Basilikum im Sommer, Minze ganzjährig aus Stecklingen.' } },
  { id: 'r-chilli', region: 'city', emoji: '🌶️', seedling: 30, days: [60, 75], value: 2,
    name: { en: 'Chilli in bags', bn: 'ব্যাগে মরিচ', de: 'Chili im Pflanzsack' },
    sow: [1,2,3,4,5,6,7,8,9,10,11,12], plant: [1,2,3,4,5,6,7,8,9,10,11,12], harvest: [1,2,3,4,5,6,7,8,9,10,11,12],
    note: { en: 'One plant per 10–12 inch bag; keep the mix moist but never waterlogged.', bn: '১০–১২ ইঞ্চি ব্যাগে একটি করে গাছ; মিশ্রণ ভেজা রাখুন, পানি জমতে দেবেন না।', de: 'Eine Pflanze pro Sack (25–30 cm); feucht, aber nie nass halten.' } },
  { id: 'r-tomato', region: 'city', emoji: '🍅', seedling: 25, days: [60, 75], value: 2,
    name: { en: 'Tomato in bags', bn: 'ব্যাগে টমেটো', de: 'Tomate im Pflanzsack' },
    sow: [9,10], plant: [10,11], harvest: [12,1,2,3],
    note: { en: 'Stake or string each plant; remove side shoots for bigger fruit.', bn: 'প্রতিটি গাছে খুঁটি বা সুতা দিন; বড় ফলের জন্য পাশের ডাল ছাঁটুন।', de: 'Jede Pflanze stützen; Seitentriebe ausgeizen für größere Früchte.' } },
  { id: 'r-capsicum', region: 'city', emoji: '🫑', seedling: 30, days: [70, 90], value: 3,
    name: { en: 'Capsicum in bags', bn: 'ব্যাগে ক্যাপসিকাম', de: 'Paprika im Pflanzsack' },
    sow: [9,10,11], plant: [10,11,12], harvest: [12,1,2,3],
    note: { en: 'High value on rooftops; give afternoon shade.', bn: 'ছাদে উচ্চমূল্য; বিকেলে ছায়া দিন।', de: 'Auf dem Dach wertvoll; nachmittags beschatten.' } },
  { id: 'r-strawberry', region: 'city', emoji: '🍓', seedling: 0, days: [60, 120], value: 3,
    name: { en: 'Strawberry', bn: 'স্ট্রবেরি', de: 'Erdbeere' },
    sow: [], plant: [10,11], harvest: [12,1,2,3],
    note: { en: 'Plant runners in October–November; berries come through the cool months.', bn: 'অক্টোবর–নভেম্বরে চারা (রানার) লাগান; শীতের মাসগুলোতে ফল আসে।', de: 'Ausläufer im Oktober–November pflanzen; Früchte in den kühlen Monaten.' } },
  { id: 'r-cucumber', region: 'city', emoji: '🥒', seedling: 0, days: [35, 45], value: 2,
    name: { en: 'Cucumber on a trellis', bn: 'মাচায় শসা', de: 'Gurke am Rankgitter' },
    sow: [2,3,4,5,6,7,8,9], plant: [], harvest: [3,4,5,6,7,8,9,10],
    note: { en: 'Use a half drum or a large bag and train it up the net.', bn: 'হাফ ড্রাম বা বড় ব্যাগে লাগিয়ে নেটে বেয়ে তুলুন।', de: 'Im halben Fass oder großen Sack ziehen und am Netz hochleiten.' } },

  // ---------------- Germany (unheated garden greenhouse) ----------------
  { id: 'de-radish', region: 'de', emoji: '🥗', seedling: 0, days: [30, 60], value: 1,
    name: { en: 'Radish, lettuce, kohlrabi', bn: 'মুলা, লেটুস, ওলকপি', de: 'Radieschen, Pflücksalat, Kohlrabi' },
    sow: [2,3,4], plant: [], harvest: [4,5,6],
    note: { en: 'Ideal for the early start, before tomatoes need the space.', bn: 'আগাম শুরুর জন্য আদর্শ, টমেটোর জায়গা লাগার আগেই।', de: 'Ideal für den Frühstart, bevor Tomaten Platz brauchen.' } },
  { id: 'de-tomato', region: 'de', emoji: '🍅', seedling: 50, days: [60, 150], value: 3,
    name: { en: 'Tomatoes', bn: 'টমেটো', de: 'Tomaten' },
    sow: [2,3], plant: [4,5], harvest: [7,8,9,10],
    note: { en: 'The main crop. Sow on the windowsill in February–March, plant out from mid-April/May; choose blight-resistant varieties.', bn: 'প্রধান ফসল। ফেব্রুয়ারি–মার্চে জানালার ধারে বীজ বুনুন, এপ্রিলের মাঝামাঝি/মে থেকে রোপণ করুন; ব্লাইট-প্রতিরোধী জাত বাছুন।', de: 'Wichtigste Kultur. Anzucht Feb–März auf der Fensterbank, Pflanzung ab Mitte April/Anfang Mai; resistente Sorten gegen Braunfäule wählen.' } },
  { id: 'de-cucumber', region: 'de', emoji: '🥒', seedling: 25, days: [40, 110], value: 2,
    name: { en: 'Cucumbers', bn: 'শসা', de: 'Gurken (Schlangengurken)' },
    sow: [4], plant: [5], harvest: [6,7,8,9],
    note: { en: 'Like warmth and high humidity; keep apart from tomatoes if there is room.', bn: 'উষ্ণতা ও আর্দ্রতা পছন্দ করে; জায়গা থাকলে টমেটো থেকে আলাদা রাখুন।', de: 'Mögen Wärme und hohe Luftfeuchte; getrennt von Tomaten, wenn Platz ist.' } },
  { id: 'de-pepper', region: 'de', emoji: '🫑', seedling: 70, days: [80, 150], value: 3,
    name: { en: 'Pepper, chilli, aubergine', bn: 'ক্যাপসিকাম, মরিচ, বেগুন', de: 'Paprika, Chili, Aubergine' },
    sow: [2,3], plant: [5], harvest: [8,9,10],
    note: { en: 'Benefit most from the greenhouse; sow early because they are slow.', bn: 'গ্রিনহাউসে সবচেয়ে বেশি লাভবান হয়; ধীরে বাড়ে, তাই আগে বুনুন।', de: 'Profitieren am meisten vom Gewächshaus; früh säen, sie brauchen am längsten.' } },
  { id: 'de-melon', region: 'de', emoji: '🍈', seedling: 25, days: [60, 120], value: 2,
    name: { en: 'Melon and basil', bn: 'মেলন ও তুলসী', de: 'Melone, Basilikum' },
    sow: [4], plant: [5], harvest: [7,8,9],
    note: { en: 'Need the warmth under glass; train melons up nets.', bn: 'কাচের নিচের উষ্ণতা দরকার; মেলন নেটে বেয়ে তুলুন।', de: 'Brauchen die Wärme unter Glas; Melonen an Netzen hochleiten.' } },
  { id: 'de-winter', region: 'de', emoji: '🥬', seedling: 0, days: [50, 180], value: 1,
    name: { en: "Lamb's lettuce, spinach, winter purslane", bn: 'ফেল্ডসালাট, পালংশাক, শীতের শাক', de: 'Feldsalat, Spinat, Winterportulak' },
    sow: [9,10], plant: [], harvest: [11,12,1,2,3],
    note: { en: 'Unheated winter growing is possible; ventilate on sunny days.', bn: 'গরম না করেও শীতে চাষ সম্ভব; রোদের দিনে বাতাস চলাচল করান।', de: 'Unbeheizter Winteranbau ist möglich; an sonnigen Tagen lüften.' } },
  { id: 'de-asia', region: 'de', emoji: '🌿', seedling: 0, days: [28, 56], value: 1,
    name: { en: 'Asian greens (mizuna, mustard)', bn: 'এশীয় শাক (মিজুনা, সরিষা শাক)', de: 'Asia-Salate (Mizuna, Senfkohl)' },
    sow: [2,9,10], plant: [], harvest: [3,4,10,11,12],
    note: { en: 'Grow fast and tolerate light frost.', bn: 'দ্রুত বাড়ে, হালকা তুষারপাত সহ্য করে।', de: 'Wachsen schnell, vertragen leichten Frost.' } }
];

/* Season notes shown on the Today screen. */
window.SEASONS = {
  bd: [
    { months: [12,1,2], icon: 'cold', name: { en: 'Winter (Rabi)', bn: 'শীত (রবি মৌসুম)', de: 'Winter (Rabi)' },
      tips: {
        en: ['Close the sides in the late afternoon and open them by mid-morning.', 'Foggy nights bring late blight: water the soil, not the leaves.', 'Best months for capsicum, lettuce, strawberry and winter tomato.'],
        bn: ['বিকেলে পাশ বন্ধ করুন, সকাল ১০টার মধ্যে খুলে দিন।', 'কুয়াশার রাতে লেট ব্লাইট হয়: পাতায় নয়, মাটিতে পানি দিন।', 'ক্যাপসিকাম, লেটুস, স্ট্রবেরি ও শীতের টমেটোর সেরা সময়।'],
        de: ['Seiten am späten Nachmittag schließen, vormittags öffnen.', 'Nebelnächte bringen Krautfäule: den Boden gießen, nicht die Blätter.', 'Beste Monate für Paprika, Salat, Erdbeeren und Wintertomaten.'] } },
    { months: [3,4,5], icon: 'hot', name: { en: 'Hot season (Kharif-1)', bn: 'গ্রীষ্ম (খরিপ-১)', de: 'Heiße Zeit (Kharif-1)' },
      tips: {
        en: ['Pull the shade net from 11 am to 3 pm; keep every side open.', "Nor'westers (kalbaishakhi): check storm ropes and roof film every week.", 'Sow summer tomato and chilli seedlings for the monsoon premium.'],
        bn: ['সকাল ১১টা থেকে বিকেল ৩টা শেড নেট টানুন; সব পাশ খোলা রাখুন।', 'কালবৈশাখী: প্রতি সপ্তাহে ঝড়ের দড়ি ও ছাদের পলিথিন দেখুন।', 'বর্ষার ভালো দামের জন্য গ্রীষ্মকালীন টমেটো ও মরিচের চারা করুন।'],
        de: ['Schattiernetz von 11 bis 15 Uhr schließen; alle Seiten offen lassen.', 'Gewitterstürme (Kalbaishakhi): Sturmseile und Dachfolie jede Woche prüfen.', 'Sommertomaten und Chili für die Monsunpreise aussäen.'] } },
    { months: [6,7,8,9], icon: 'wet', name: { en: 'Monsoon (Kharif-2)', bn: 'বর্ষা (খরিপ-২)', de: 'Monsun (Kharif-2)' },
      tips: {
        en: ['Keep drains clear and beds raised; water must never stand inside.', 'Humidity is high: ventilate every morning and space the plants.', 'Harvest summer tomato and chilli: this is when prices peak.'],
        bn: ['নালা পরিষ্কার ও বেড উঁচু রাখুন; ভেতরে যেন পানি না জমে।', 'আর্দ্রতা বেশি: প্রতিদিন সকালে বাতাস চলাচল করান, গাছ ফাঁকা করে লাগান।', 'গ্রীষ্মকালীন টমেটো ও মরিচ তুলুন: এ সময়ই দাম সবচেয়ে বেশি।'],
        de: ['Gräben frei und Beete erhöht halten; im Haus darf kein Wasser stehen.', 'Hohe Luftfeuchte: jeden Morgen lüften und weiter pflanzen.', 'Sommertomaten und Chili ernten: jetzt sind die Preise am höchsten.'] } },
    { months: [10,11], icon: 'wind', name: { en: 'Late autumn', bn: 'হেমন্ত', de: 'Spätherbst' },
      tips: {
        en: ['Main sowing time: capsicum, winter tomato, lettuce and herbs.', 'Solarise empty beds for 3–4 weeks before planting.', 'Cyclone season: re-tie the frame and keep spare ropes ready.'],
        bn: ['প্রধান বোনার সময়: ক্যাপসিকাম, শীতের টমেটো, লেটুস ও ভেষজ।', 'রোপণের আগে খালি বেড ৩–৪ সপ্তাহ সোলারাইজ করুন।', 'ঘূর্ণিঝড়ের মৌসুম: কাঠামো আবার বাঁধুন, বাড়তি দড়ি তৈরি রাখুন।'],
        de: ['Hauptaussaat: Paprika, Wintertomaten, Salat und Kräuter.', 'Leere Beete vor dem Pflanzen 3–4 Wochen solarisieren.', 'Zyklonzeit: Gerüst nachbinden, Ersatzseile bereithalten.'] } }
  ],
  de: [
    { months: [12,1,2], icon: 'cold', name: { en: 'Winter', bn: 'শীত', de: 'Winter' },
      tips: {
        en: ['Plan and order: kit, seeds and accessories are cheapest now.', 'Ventilate on sunny days; condensation brings mould.', 'Clear snow from the roof so the frame is not overloaded.'],
        bn: ['পরিকল্পনা ও অর্ডার: এখন কিট, বীজ ও সরঞ্জাম সবচেয়ে সস্তা।', 'রোদের দিনে বাতাস চলাচল করান; ঘাম জমলে ছত্রাক হয়।', 'ছাদ থেকে বরফ সরান, যাতে কাঠামোতে বেশি ভার না পড়ে।'],
        de: ['Planen und bestellen: Bausätze, Saatgut und Zubehör sind jetzt am günstigsten.', 'An sonnigen Tagen lüften; Kondenswasser bringt Schimmel.', 'Schnee vom Dach räumen, damit das Gerüst nicht überlastet wird.'] } },
    { months: [3,4,5], icon: 'wind', name: { en: 'Spring', bn: 'বসন্ত', de: 'Frühjahr' },
      tips: {
        en: ['Late frosts until mid-May (the "Ice Saints"): keep fleece ready.', 'Sunny April days overheat fast: fit automatic vent openers.', 'Sow radish and lettuce early; plant tomatoes from mid-April/May.'],
        bn: ['মে মাসের মাঝামাঝি পর্যন্ত দেরিতে তুষারপাত: ফ্লিস তৈরি রাখুন।', 'এপ্রিলের রোদে দ্রুত গরম হয়: স্বয়ংক্রিয় জানালা-খোলার যন্ত্র লাগান।', 'আগে মুলা ও লেটুস বুনুন; এপ্রিলের মাঝামাঝি/মে থেকে টমেটো রোপণ করুন।'],
        de: ['Spätfröste bis Mitte Mai (Eisheilige): Vlies bereithalten.', 'Sonnige Apriltage heizen schnell auf: automatische Fensteröffner einbauen.', 'Radieschen und Salat früh säen; Tomaten ab Mitte April/Mai pflanzen.'] } },
    { months: [6,7,8], icon: 'hot', name: { en: 'Summer', bn: 'গ্রীষ্ম', de: 'Sommer' },
      tips: {
        en: ['Open doors and vents fully; above 30 °C tomatoes stop setting fruit.', 'Water in the morning from the rain barrel; mulch the beds.', 'Hang yellow sticky cards; check leaf undersides for whitefly.'],
        bn: ['দরজা ও জানালা পুরো খুলুন; ৩০ °সে-এর ওপরে টমেটোর ফল ধরা থামে।', 'সকালে বৃষ্টির পানির ব্যারেল থেকে সেচ দিন; বেডে মালচ দিন।', 'হলুদ আঠালো ফাঁদ ঝুলান; পাতার নিচে সাদা মাছি দেখুন।'],
        de: ['Türen und Fenster ganz öffnen; über 30 °C setzen Tomaten keine Früchte an.', 'Morgens aus der Regentonne gießen; Beete mulchen.', 'Gelbtafeln aufhängen; Blattunterseiten auf Weiße Fliege prüfen.'] } },
    { months: [9,10,11], icon: 'wet', name: { en: 'Autumn', bn: 'শরৎ', de: 'Herbst' },
      tips: {
        en: ["Sow lamb's lettuce, spinach and Asian greens for winter.", 'Clean the panels before winter for maximum light.', 'Move potted citrus in from October; frost guard below 3 °C.'],
        bn: ['শীতের জন্য ফেল্ডসালাট, পালং ও এশীয় শাক বুনুন।', 'শীতের আগে প্যানেল পরিষ্কার করুন, যাতে আলো বেশি ঢোকে।', 'অক্টোবর থেকে টবের লেবুগাছ ভেতরে আনুন; ৩ °সে-এর নিচে ফ্রস্ট গার্ড চালু করুন।'],
        de: ['Feldsalat, Spinat und Asia-Salate für den Winter säen.', 'Scheiben vor dem Winter reinigen, für maximales Licht.', 'Kübelpflanzen ab Oktober einräumen; Frostwächter unter 3 °C.'] } }
  ]
};

/* Build plans (from the guide's timeline chapter) that can be added to the planner. */
window.BUILD_PLANS = {
  rural: { weeks: 4, steps: {
    en: ['Choose the site, level and raise the ground, test the soil, buy materials, treat the bamboo.', 'Dig post holes 2–3 ft deep, set the posts, fix rafters and the ridge vent.', 'Stretch the plastic on a calm, warm afternoon; fix nets, doors and storm ropes. Make beds and start solarising.', 'Install drip, mulch and traps; raise seedlings in trays; transplant.'],
    bn: ['জায়গা বাছাই, মাটি সমান ও উঁচু করা, মাটি পরীক্ষা, উপকরণ কেনা, বাঁশ প্রক্রিয়াজাত করা।', '২–৩ ফুট গভীর গর্ত করে খুঁটি বসানো, ছাউনি ও চূড়ার ভেন্ট লাগানো।', 'শান্ত, উষ্ণ বিকেলে পলিথিন টানানো; নেট, দরজা ও ঝড়ের দড়ি লাগানো। বেড তৈরি ও সোলারাইজেশন শুরু।', 'ড্রিপ, মালচ ও ফাঁদ বসানো; ট্রেতে চারা তৈরি; রোপণ।'],
    de: ['Standort wählen, Boden ebnen und erhöhen, Bodenprobe, Material kaufen, Bambus behandeln.', 'Pfostenlöcher 60–90 cm tief graben, Pfosten setzen, Sparren und Firstlüftung montieren.', 'Folie an einem windstillen, warmen Nachmittag spannen; Netze, Türen und Sturmseile anbringen. Beete anlegen und solarisieren.', 'Tropfbewässerung, Mulch und Fallen einbauen; Setzlinge in Schalen ziehen; auspflanzen.'] } },
  city: { weeks: 3, steps: {
    en: ['Owner permission, check roof load and drains, measure sun and shade, buy frame, nets and containers.', 'Set base plates or sand drums, assemble the frame, tie it to columns, fit shade and insect nets, then the UV strip.', 'Stands and trays, fill bags with the light mix, fit the drip line from the tank, sow seedlings, transplant.'],
    bn: ['মালিকের অনুমতি, ছাদের ভার ও পানি নামার পথ দেখা, রোদ-ছায়া মাপা, কাঠামো, নেট ও পাত্র কেনা।', 'বেস প্লেট বা বালুর ড্রাম বসানো, কাঠামো জোড়া, কলামে বাঁধা, শেড নেট ও পোকা-রোধী নেট, তারপর ইউভি ফালি।', 'স্ট্যান্ড ও ট্রে, ব্যাগে হালকা মিশ্রণ ভরা, ট্যাংক থেকে ড্রিপ লাইন, চারা তৈরি, রোপণ।'],
    de: ['Erlaubnis des Eigentümers, Dachlast und Abflüsse prüfen, Sonne und Schatten messen, Gerüst, Netze und Gefäße kaufen.', 'Fußplatten oder Sandfässer setzen, Gerüst montieren, an Stützen binden, Schatten- und Insektennetz, dann den UV-Streifen.', 'Gestelle und Schalen, Säcke mit leichter Mischung füllen, Tropfleitung vom Tank, Setzlinge ziehen, auspflanzen.'] } },
  de: { weeks: 4, steps: {
    en: ['Choose the site, ask the building office, order the kit and accessories, buy seed.', 'Set the foundation once the ground is frost-free; start seedlings on the windowsill.', 'Assemble the greenhouse on a calm day, fit vent openers and the rain barrel, prepare beds with compost.', 'Harvest salad and radish, plant tomatoes and cucumbers, test the drip line, hang yellow cards.'],
    bn: ['জায়গা বাছাই, বিল্ডিং অফিসে জিজ্ঞেস করা, কিট ও সরঞ্জাম অর্ডার, বীজ কেনা।', 'মাটি বরফমুক্ত হলে ভিত বসানো; জানালার ধারে চারা শুরু।', 'শান্ত দিনে গ্রিনহাউস জোড়া, জানালা-খোলার যন্ত্র ও বৃষ্টির ব্যারেল লাগানো, কম্পোস্ট দিয়ে বেড তৈরি।', 'সালাদ ও মুলা তোলা, টমেটো ও শসা রোপণ, ড্রিপ পরীক্ষা, হলুদ ফাঁদ ঝোলানো।'],
    de: ['Standort wählen, beim Bauamt nachfragen, Bausatz und Zubehör bestellen, Saatgut kaufen.', 'Fundament setzen, wenn der Boden frostfrei ist; Anzucht auf der Fensterbank beginnen.', 'Gewächshaus an einem windstillen Tag aufbauen, Fensteröffner und Regentonne montieren, Beete mit Kompost vorbereiten.', 'Salat und Radieschen ernten, Tomaten und Gurken pflanzen, Tropfbewässerung testen, Gelbtafeln aufhängen.'] } }
};

/* Cost estimator rates, the same as on the website (rough estimates; confirm locally). */
window.RATES = {
  bd: { unit: 'ft', cur: '৳', frames: { bamboo: [67, 122], mix: [85, 155], gi: [115, 215], roof: [24500 / 150, 48000 / 150] },
    // hired labour per ft², same as the website's plan.js (v29)
    labour: { bamboo: [6, 12], mix: [6, 12], gi: [6, 12], roof: [2000 / 150, 4000 / 150] },
    // approximate split of the sample budgets (mid-points of each line)
    split: {
      rural: [['frame', 11000], ['cover', 7000], ['nets', 8500], ['fix', 2750], ['water', 7500], ['soil', 4500], ['seed', 3500], ['labour', 4500]],
      roof: [['frame', 12500], ['nets', 4500], ['cover', 2250], ['pots', 5250], ['soil', 4500], ['water', 3000], ['fix', 1750], ['seed', 2500], ['labour', 3000]]
    } },
  de: { unit: 'm', cur: '€', frames: { foil: [20, 45], alu: [75, 150], glass: [130, 260] }, extras: [390, 1100], extrasFoil: [80, 250],
    split: { de: [['frame', 675], ['found', 140], ['vent', 75], ['water', 125], ['soil', 70], ['fix', 95], ['nets', 50], ['heat', 135], ['seed', 55]] } }
};
