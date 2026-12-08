// Spel-content: werelden en levels. Puur data — de spel-engine (game.js) leest dit uit.
// Nieuwe werelden/levels toevoegen = hier data toevoegen, geen nieuwe code.
//
// Letter-audio: hergebruikt de bestaande opnames van les 1 (het alfabet, boekpagina 5).
// Zodra er meer opnames van losse letters bijkomen, hier het pad toevoegen — de app
// laat vanzelf "opname volgt nog" zien voor letters zonder audio (zoals in het boek).
window.GAME = {
  // Volgorde/bestand van elke letter-opname (van de alfabetpagina, les 1 in het boek).
  // Dekt het hele alfabet — nieuwe werelden kunnen deze meteen hergebruiken.
  letterAudio: {
    "ا": "audio/Page1-01", "ب": "audio/Page1-02", "ت": "audio/Page1-03", "ث": "audio/Page1-04",
    "ج": "audio/Page1-05", "ح": "audio/Page1-06", "خ": "audio/Page1-07", "د": "audio/Page1-08",
    "ذ": "audio/Page1-09", "ر": "audio/Page1-10", "ز": "audio/Page1-11", "س": "audio/Page1-12",
    "ش": "audio/Page1-13", "ص": "audio/Page1-14", "ض": "audio/Page1-15", "ط": "audio/Page1-16",
    "ظ": "audio/Page1-17", "ع": "audio/Page1-18", "غ": "audio/Page1-19", "ف": "audio/Page1-20",
    "ق": "audio/Page1-21", "ك": "audio/Page1-22", "ل": "audio/Page1-23", "م": "audio/Page1-24",
    "ن": "audio/Page1-25", "و": "audio/Page1-26", "هـ": "audio/Page1-27", "لا": "audio/Page1-28",
    "ي": "audio/Page1-29", "ة": "audio/Page1-30", "ى": "audio/Page1-31", "ء": "audio/Page1-32",
  },

  badges: {
    first_letters: { icon: "🌴", ar: "حروفي الأولى", nl: "Mijn eerste letters", en: "My first letters", tr: "İlk harflerim" },
    garden_explorer: { icon: "🌷", ar: "مستكشف الحديقة", nl: "Lettertuin ontdekker", en: "Letter garden explorer", tr: "Bahçe kâşifi" },
  },

  worlds: [
    {
      id: "letter_oasis",
      theme: "oasis",
      title: { ar: "الحروف الهجائية", nl: "De Arabische letters", en: "The Arabic letters", tr: "Arap harfleri" },
      subtitle: { ar: "تعرّف على كل الحروف", nl: "Maak kennis met alle letters", en: "Meet all the letters", tr: "Tüm harflerle tanış" },
      letters: ["ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "ا", "م", "ن", "هـ", "و", "ي"],
      badge: "first_letters",
      levels: [
        { n: 1, letters: ["ب", "ت", "ث"], review: [], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH"], count: 12,
          title: { ar: "اكتشف ب ت ث", nl: "Ontdek ب ت ث", en: "Discover ب ت ث", tr: "ب ت ث harflerini keşfet" } },
        { n: 2, letters: ["ج", "ح", "خ"], review: ["ب", "ت", "ث"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH"], count: 14,
          title: { ar: "اكتشف ج ح خ", nl: "Ontdek ج ح خ", en: "Discover ج ح خ", tr: "ج ح خ harflerini keşfet" } },
        { n: 3, letters: ["د", "ذ", "ر", "ز"], review: ["ج", "ح", "خ"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH"], count: 16,
          title: { ar: "اكتشف د ذ ر ز", nl: "Ontdek د ذ ر ز", en: "Discover د ذ ر ز", tr: "د ذ ر ز harflerini keşfet" } },
        { n: 4, letters: ["س", "ش", "ص", "ض"], review: ["د", "ذ", "ر", "ز"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 16,
          title: { ar: "اكتشف س ش ص ض", nl: "Ontdek س ش ص ض", en: "Discover س ش ص ض", tr: "س ش ص ض harflerini keşfet" } },
        { n: 5, letters: ["ط", "ظ", "ع", "غ"], review: ["س", "ش", "ص", "ض"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 16,
          title: { ar: "اكتشف ط ظ ع غ", nl: "Ontdek ط ظ ع غ", en: "Discover ط ظ ع غ", tr: "ط ظ ع غ harflerini keşfet" } },
        { n: 6, letters: ["ف", "ق", "ك", "ل"], review: ["ط", "ظ", "ع", "غ"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 16,
          title: { ar: "اكتشف ف ق ك ل", nl: "Ontdek ف ق ك ل", en: "Discover ف ق ك ل", tr: "ف ق ك ل harflerini keşfet" } },
        { n: 7, letters: ["ا", "م", "ن"], review: ["ف", "ق", "ك", "ل"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 14,
          title: { ar: "اكتشف ا م ن", nl: "Ontdek ا م ن", en: "Discover ا م ن", tr: "ا م ن harflerini keşfet" } },
        { n: 8, letters: ["هـ", "و", "ي"], review: ["ا", "م", "ن"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 14,
          title: { ar: "اكتشف هـ و ي", nl: "Ontdek هـ و ي", en: "Discover هـ و ي", tr: "هـ و ي harflerini keşfet" } },
        { n: 9, letters: [], review: ["ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "ا", "م", "ن", "هـ", "و", "ي"], types: ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"], count: 28,
          challenge: true, badge: "first_letters",
          title: { ar: "تحدي الحروف", nl: "Letter-uitdaging", en: "Letter challenge", tr: "Harf meydan okuması" } },
      ],
    },
  ],
};

// ---------- Hoofdstukken = werelden van de totale kaart ----------
// Elk hoofdstuk uit het boek is één wereld met een eigen thema en eigen kaart. `areas` = de speelbare
// kaarten (G.worlds) binnen dat hoofdstuk; leeg = nog in voorbereiding ("binnenkort").
// `stage` = leeftijdsfase van het personage (1 klein, 2 middel, 3 groot): het personage groeit mee.
// `pos` = plek op de totale kaart (fracties 0-1 van de staande kaartafbeelding, hoofdstuk 1 onderaan).
// Tekeningen (optioneel, zie ART_BRIEF_WORLDS.md): assets/worlds/overview/map.jpg en per gebied map-wide.jpg.
window.GAME.chapters = [
  { n: 1, id: "ch1", theme: "oasis", icon: "🌴", stage: 1, areas: ["letter_oasis"], pos: { x: .341, y: .303 }, c: ["#f2c14e", "#e08a2a"],
    title: { ar: "الحروف الهجائية", nl: "Letters", en: "Letters", tr: "Harfler" },
    land: { ar: "واحة الحروف", nl: "Oase", en: "Oasis", tr: "Vaha" } },
  { n: 2, id: "ch2", theme: "flowers", icon: "🌻", stage: 1, areas: ["flowers_valley"], pos: { x: .504, y: .309 }, c: ["#8fd36a", "#3fa14a"],
    title: { ar: "الحركات", nl: "Klinkertekens", en: "Vowel marks", tr: "Harekeler" },
    land: { ar: "وادي الزهور", nl: "Bloemenvallei", en: "Flower valley", tr: "Çiçek vadisi" } },
  { n: 3, id: "ch3", theme: "river", icon: "🌊", stage: 1, areas: ["river_long"], pos: { x: .661, y: .309 }, c: ["#5fc8e8", "#2a8ac0"],
    title: { ar: "المدود", nl: "Lange klinkers", en: "Long vowels", tr: "Med harfleri" },
    land: { ar: "النهر الطويل", nl: "De lange rivier", en: "The long river", tr: "Uzun nehir" } },
  { n: 4, id: "ch4", theme: "mountains", icon: "⛰️", stage: 2, areas: [], pos: { x: .337, y: .50 }, c: ["#b9a6e8", "#7a5fc0"],
    title: { ar: "الشدة والتنوين", nl: "Shadda en tanwien", en: "Shadda & tanween", tr: "Şedde ve tenvin" },
    land: { ar: "جبال الصدى", nl: "Echo-bergen", en: "Echo mountains", tr: "Yankı dağları" } },
  { n: 5, id: "ch5", theme: "light", icon: "🕌", stage: 2, areas: ["light_city"], pos: { x: .508, y: .50 }, c: ["#ffe08a", "#e0a02a"],
    title: { ar: "أحكام القراءة", nl: "Regels van het lezen", en: "Rules of reading", tr: "Okuma kuralları" },
    land: { ar: "مدينة النور", nl: "Lichtstad", en: "City of light", tr: "Nur şehri" } },
  { n: 6, id: "ch6", theme: "forest", icon: "🌲", stage: 2, areas: [], pos: { x: .684, y: .50 }, c: ["#6fb99a", "#2f7a62"],
    title: { ar: "أحكام النون الساكنة والتنوين", nl: "Regels van noen sakin en tanwien", en: "Noon sakin & tanween rules", tr: "Nun sakin ve tenvin hükümleri" },
    land: { ar: "غابة الضباب", nl: "Mistbos", en: "Misty forest", tr: "Sisli orman" } },
  { n: 7, id: "ch7", theme: "stars", icon: "⭐", stage: 3, areas: [], pos: { x: .341, y: .681 }, c: ["#7a8be8", "#3b46a8"],
    title: { ar: "همزة الوصل والحروف المقطعة", nl: "Hamzat al-wasl en losse letters", en: "Hamzat al-wasl & disconnected letters", tr: "Hemze-i vasl ve mukattaa harfleri" },
    land: { ar: "سماء النجوم", nl: "Sterrenhemel", en: "Starry sky", tr: "Yıldızlı gökyüzü" } },
  { n: 8, id: "ch8", theme: "sunmoon", icon: "🌙", stage: 3, areas: [], pos: { x: .510, y: .681 }, c: ["#ffb38a", "#c46a3a"],
    title: { ar: "اللام القمرية والشمسية", nl: "Zon- en maanletters", en: "Sun and moon letters", tr: "Şemsi ve kameri lam" },
    land: { ar: "جزيرة الشمس والقمر", nl: "Zon- en maaneiland", en: "Sun and moon island", tr: "Güneş ve ay adası" } },
  { n: 9, id: "ch9", theme: "library", icon: "📖", stage: 3, areas: [], pos: { x: .684, y: .681 }, c: ["#58c490", "#1f8a60"],
    title: { ar: "رموز القرآن", nl: "Koransymbolen", en: "Qur'an symbols", tr: "Kur'an işaretleri" },
    land: { ar: "مكتبة القرآن", nl: "Koranbibliotheek", en: "Qur'an library", tr: "Kur'an kütüphanesi" } },
];

// ---------- Wereld 2: de klinkertekens (فتحة، ضمة، كسرة) ----------
// Elke opname is een letter met een klinkerteken (bijv. بَ = "ba"), 28 letters x 3 tekens, in alfabetvolgorde
// (audio/H2-fatha-01 t/m 28, H2-damma-.., H2-kasra-..). De vraagteksten krijgen het teken erbij; de opname is de uitspraak.
(() => {
  const G = window.GAME;
  const FATHA = "\u064E", DAMMA = "\u064F", KASRA = "\u0650";
  const BASES = ["ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"];
  const MARKS = { fatha: FATHA, damma: DAMMA, kasra: KASRA };
  // alif krijgt de hamza: أَ أُ إِ (zoals in de opnames)
  const item = (i, kind) => (i === 0 ? (kind === "kasra" ? "إ" : "أ") : BASES[i]) + MARKS[kind];
  const range = (a, b) => Array.from({ length: b - a }, (_, k) => a + k);
  const forms = (kind, idx) => idx.map((i) => item(i, kind));
  G.harakat = { item, BASES, MARKS }; // voor de spelletjes van wereld 2
  ["fatha", "damma", "kasra"].forEach((kind) => BASES.forEach((_, i) => { G.letterAudio[item(i, kind)] = `audio/H2-${kind}-${String(i + 1).padStart(2, "0")}`; }));
  const baseKey = (s) => s.replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا");
  const markOf = (s) => (s.match(/[\u064E\u064F\u0650]/) || [""])[0];
  const rnd = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // Letters die op elkaar lijken (zelfde vorm, andere puntjes of net een ander lijfje)
  const SIMILAR = {
    "ب": ["ت", "ث", "ن", "ي"], "ت": ["ب", "ث", "ن", "ي"], "ث": ["ب", "ت", "ن", "ي"], "ن": ["ب", "ت", "ث", "ي"], "ي": ["ب", "ت", "ث", "ن"],
    "ج": ["ح", "خ"], "ح": ["ج", "خ"], "خ": ["ج", "ح"], "د": ["ذ", "ر"], "ذ": ["د", "ز"], "ر": ["ز", "د"], "ز": ["ر", "ذ"],
    "س": ["ش", "ص"], "ش": ["س", "ص"], "ص": ["ض", "س"], "ض": ["ص", "ش"], "ط": ["ظ"], "ظ": ["ط"], "ع": ["غ"], "غ": ["ع"],
    "ف": ["ق", "م"], "ق": ["ف", "ن"], "ك": ["ل"], "ل": ["ك", "ا"], "ا": ["ل"], "م": ["و", "ف"], "و": ["م", "ر"], "ه": ["و", "ح"],
  };
  G.harakat.SIMILAR = SIMILAR; // ook voor wereld 3
  // Afleiders die het kind echt moeten laten luisteren: dezelfde letter met de twee andere tekens, en één letter die erop lijkt (met hetzelfde teken).
  const distract = (letter, pool, avail) => {
    const src = avail.size >= 6 ? [...avail] : pool;
    const base = baseKey(letter), mk = markOf(letter), looks = SIMILAR[base] || [];
    const isLook = (x) => looks.includes(baseKey(x));
    const cands = rnd(src.filter((x) => x !== letter));
    const sameLetter = cands.filter((x) => baseKey(x) === base);
    const everyone = rnd(pool.filter((x) => x !== letter));
    const look = cands.find((x) => isLook(x) && markOf(x) === mk) || everyone.find((x) => isLook(x) && markOf(x) === mk) || cands.find(isLook);
    const sameMark = cands.filter((x) => baseKey(x) !== base && markOf(x) === mk);
    const out = [];
    const add = (arr, n) => { for (const x of arr) { if (out.length >= 3 || n <= 0) break; if (x && !out.includes(x)) { out.push(x); n--; } } };
    add(sameLetter, 2); add([look], 1); add(sameMark, 3); add(cands, 3); add(everyone, 3);
    return out.slice(0, 3);
  };
  const ALL = range(0, 28), MARKS3 = ["fatha", "damma", "kasra"];
  const group = (idx) => idx.flatMap((i) => MARKS3.map((k) => item(i, k)));
  const GROUPS = [range(0, 4), range(4, 8), range(8, 12), range(12, 16), range(16, 20), range(20, 24), range(24, 28)];
  const all = group(ALL);
  const T = (ar, nl, en, tr) => ({ ar, nl, en, tr });
  const ty = ["AUDIO_TO_LETTER", "VISUAL_MATCH"], tyP = ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"];
  const levels = GROUPS.map((idx, k) => {
    const bases = idx.map((i) => BASES[i]).join(" ");
    return {
      n: k + 1, letters: group(idx), review: k ? group(GROUPS.slice(0, k).flat()) : [], types: k < 2 ? ty : tyP, count: k ? 30 : 24,
      title: T("اكتشف " + bases, "Ontdek " + bases, "Discover " + bases, bases + " harflerini keşfet"),
    };
  });
  levels.push({ n: 8, letters: [], review: group(range(0, 16)), types: tyP, count: 24, title: T("الحركات الثلاث ١", "Alle klinkertekens 1", "All vowel marks 1", "Tüm harekeler 1") });
  levels.push({ n: 9, letters: [], review: all, types: tyP, count: 30, challenge: true, badge: "harakat_master", title: T("تحدي الحركات", "Klinkerteken-uitdaging", "Vowel marks challenge", "Hareke meydan okuması") });
  G.worlds.push({
    id: "flowers_valley", theme: "flowers", requires: "letter_oasis", distract,
    title: T("الحركات", "Klinkertekens", "Vowel marks", "Harekeler"),
    subtitle: T("الفتحة والضمة والكسرة", "Fatha, damma en kasra", "Fatha, damma and kasra", "Fetha, damme ve kesre"),
    letters: all, badge: "harakat_master", levels,
  });
  G.badges.harakat_master = { icon: "🌻", ar: "بطل الحركات", nl: "Klinkertekenmeester", en: "Vowel marks master", tr: "Hareke ustası" };
})();

// ---------- Wereld 3: de lange klinkers (مدّ: ـَا، ـُو، ـِي) ----------
// Deel 1: elke opname is een letter met een lange klinker (bijv. بَا = "baa"), 28 letters x 3 (alif, waw, yaa), in alfabetvolgorde
// (audio/H3-alif-01 t/m 28, H3-waw-.., H3-yaa-..). Deel 2: woorden uit hoofdstuk 3 van het boek (pagina 14, 16 en 17);
// het kind hoort het woord (de bestaande boekopname Page<volgnr>-<tegel>) en kiest het juiste woord uit vier.
(() => {
  const G = window.GAME, H = G.harakat;
  const T = (ar, nl, en, tr) => ({ ar, nl, en, tr });
  const KINDS = { alif: [H.MARKS.fatha, "ا"], waw: [H.MARKS.damma, "و"], yaa: [H.MARKS.kasra, "ي"] };
  const KIND_KEYS = Object.keys(KINDS);
  const range = (a, b) => Array.from({ length: b - a }, (_, k) => a + k);
  const rnd = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // alif krijgt de hamza: أَا أُو إِي
  const form = (i, kind) => (i === 0 ? (kind === "yaa" ? "إ" : "أ") : H.BASES[i]) + KINDS[kind][0] + KINDS[kind][1];
  const info = new Map(); // vorm -> { i, kind }
  KIND_KEYS.forEach((kind) => H.BASES.forEach((_, i) => {
    const f = form(i, kind);
    info.set(f, { i, kind });
    G.letterAudio[f] = `audio/H3-${kind}-${String(i + 1).padStart(2, "0")}`;
  }));
  const group = (idx) => idx.flatMap((i) => KIND_KEYS.map((k) => form(i, k)));
  // Dezelfde letter met een korte haraka (بَ) hoort bij het lange broertje (بَا): het kind hoort dat de haraka korter is.
  // De korte opnames zijn die van wereld 2 (letterAudio staat er al voor).
  const SHORT_KIND = { alif: "fatha", waw: "damma", yaa: "kasra" };
  const shortOf = (i, kind) => H.item(i, SHORT_KIND[kind]);
  const shortInfo = new Map(); // korte vorm -> { i, kind }
  KIND_KEYS.forEach((kind) => H.BASES.forEach((_, i) => shortInfo.set(shortOf(i, kind), { i, kind })));
  const shortGroup = (idx) => idx.flatMap((i) => KIND_KEYS.map((k) => shortOf(i, k)));
  // zowel de lange (بَا) als de korte (بَ) vorm van deze letters, om het verschil te oefenen
  const bothGroup = (idx) => idx.flatMap((i) => KIND_KEYS.flatMap((k) => [form(i, k), shortOf(i, k)]));

  // Woorden uit de boekpagina's: [pagina n, tegelnummer, woord]. Geluid = audio/Page<volgnr van de pagina>-<tegel>.
  const BOOK_PAGE = { 14: 10, 16: 12, 17: 13 }; // n -> volgnummer van de pagina in het boek (1-based)
  const WORDS = [
    [14, 1, "قَالَ"], [14, 2, "زَاغَ"], [14, 3, "ضَاقَ"], [14, 4, "تَابَ"], [14, 5, "كَانَ"],
    [14, 6, "حَاقَ"], [14, 7, "خَابَ"], [14, 8, "ذَاتِ"], [14, 9, "عَاصِمَ"], [14, 10, "يَكَادُ"],
    [14, 11, "جَاهَدَ"], [14, 12, "عَالِمُ"], [14, 13, "غَالِبَ"], [14, 14, "فَاطِرِ"], [14, 15, "مَالِكِ"],
    [16, 1, "قِيلَ"], [16, 4, "نُرِيدُ"], [16, 9, "يُرِيدُ"], [16, 10, "دِينُكُمْ"], [16, 11, "عِبَادِي"],
    [16, 12, "أَخِيهِ"], [16, 14, "أَبَابِيلَ"], [16, 16, "يُصِيبُ"], [16, 17, "مِيعَادُ"], [16, 18, "يَضِيقُ"],
    [16, 19, "لِسَانِي"], [16, 21, "كِتَابِي"], [16, 26, "أَمْرِي"], [16, 29, "تَجْرِي"], [16, 30, "خَالِدِينَ"],
    [17, 1, "وَيَقُولُ"], [17, 2, "تَعْلَمُونَ"], [17, 4, "تَعْبُدُونَ"], [17, 6, "يَقُومُ"], [17, 9, "سَيَقُولُ"],
    [17, 12, "فَيَكُونُ"], [17, 13, "يَتْلُو"], [17, 14, "يَشْهَدُونَ"], [17, 16, "مُسْرِفُونَ"], [17, 20, "بِذُنُوبِ"],
    [17, 22, "وَيَعْقُوبَ"], [17, 23, "يَنْطِقُونَ"], [17, 29, "فَرِحُونَ"],
  ];
  const wordInfo = new Map(); // woord -> pagina (n)
  WORDS.forEach(([n, tile, w]) => {
    wordInfo.set(w, n);
    G.letterAudio[w] = `audio/Page${BOOK_PAGE[n]}-${String(tile).padStart(2, "0")}`;
  });
  const wordsOf = (...pages) => WORDS.filter((x) => pages.includes(x[0])).map((x) => x[2]);
  const bare = (w) => w.replace(/[ً-ْ]/g, "");

  // Afleiders bij een vorm: dezelfde letter met de twee andere klinkers, plus één letter die erop lijkt met dezelfde klinker.
  // Afleiders bij een woord: woorden die er qua lengte en beginletter op lijken, liefst van dezelfde pagina.
  const distract = (item, pool) => {
    const out = [];
    const add = (arr, n) => { for (const x of arr) { if (out.length >= 3 || n <= 0) break; if (x && x !== item && !out.includes(x)) { out.push(x); n--; } } };
    if (info.has(item)) {
      const { i, kind } = info.get(item);
      const looks = H.SIMILAR[i === 0 ? "ا" : H.BASES[i]] || [];
      const src = rnd(pool.filter((x) => info.has(x) && x !== item));
      const sameBase = rnd(KIND_KEYS.filter((k) => k !== kind).map((k) => form(i, k)));
      const isLook = (x) => looks.includes(H.BASES[info.get(x).i]);
      // eerst het korte broertje (بَ naast بَا), dan dezelfde letter met een andere lange klinker, dan een letter die erop lijkt
      add([shortOf(i, kind)], 1); add(sameBase, 1); add([src.find((x) => isLook(x) && info.get(x).kind === kind) || src.find(isLook)], 1);
      add(sameBase, 2); add(src.filter((x) => info.get(x).kind === kind), 3); add(src, 3);
    } else if (shortInfo.has(item)) {
      const { i, kind } = shortInfo.get(item);
      const looks = (H.SIMILAR[i === 0 ? "ا" : H.BASES[i]] || []).map((b) => H.BASES.indexOf(b)).filter((k) => k >= 0);
      const otherShort = rnd(KIND_KEYS.filter((k) => k !== kind).map((k) => shortOf(i, k)));
      const lookShort = rnd(looks).map((k) => shortOf(k, kind));
      add([form(i, kind)], 1); add(otherShort, 1); add(lookShort, 1);
      add(otherShort, 2); add(rnd([...shortInfo.keys()].filter((x) => shortInfo.get(x).kind === kind)), 3);
    } else {
      const src = rnd(pool.filter((x) => wordInfo.has(x) && x !== item));
      const len = bare(item).length, first = bare(item)[0], page = wordInfo.get(item);
      const score = (x) => (bare(x)[0] === first ? 2 : 0) + (Math.abs(bare(x).length - len) <= 1 ? 2 : 0) + (wordInfo.get(x) === page ? 1 : 0);
      add(src.sort((a, b) => score(b) - score(a)), 3);
    }
    return out.slice(0, 3);
  };

  const GROUPS = [range(0, 4), range(4, 8), range(8, 12), range(12, 16), range(16, 20), range(20, 24), range(24, 28)];
  const forms = group(range(0, 28));
  const ty = ["AUDIO_TO_LETTER", "VISUAL_MATCH"], tyP = ["AUDIO_TO_LETTER", "VISUAL_MATCH", "LETTER_MATCH"];
  const levels = GROUPS.map((idx, k) => {
    const bases = idx.map((i) => H.BASES[i]).join(" ");
    return {
      n: k + 1, letters: group(idx), review: k ? group(GROUPS.slice(0, k).flat()) : [], types: k < 2 ? ty : tyP, count: k ? 30 : 24,
      title: T("اكتشف " + bases, "Ontdek " + bases, "Discover " + bases, bases + " harflerini keşfet"),
    };
  });
  const wA = wordsOf(14), wY = wordsOf(16), wW = wordsOf(17), wAll = wordsOf(14, 16, 17), wOnly = ["AUDIO_TO_LETTER"];
  levels.push({ n: 8, letters: [], review: bothGroup(range(0, 16)), types: tyP, count: 24, title: T("الحركة والمدّ ١", "Kort en lang", "Short and long", "Kısa ve uzun") });
  levels.push({ n: 9, letters: [], review: wA, types: wOnly, count: 16, title: T("كلمات بالألف المدية", "Woorden met lange alif", "Words with long alif", "Uzun elifli kelimeler") });
  levels.push({ n: 10, letters: [], review: wY, types: wOnly, count: 16, title: T("كلمات بالياء المدية", "Woorden met lange yaa", "Words with long yaa", "Uzun yeli kelimeler") });
  levels.push({ n: 11, letters: [], review: wW, types: wOnly, count: 14, title: T("كلمات بالواو المدية", "Woorden met lange waw", "Words with long waw", "Uzun vavlı kelimeler") });
  levels.push({ n: 12, letters: [], review: wAll, types: wOnly, count: 24, title: T("كلمات المدّ", "Alle woorden", "All the words", "Tüm kelimeler") });
  levels.push({ n: 13, letters: [], review: bothGroup(range(0, 28)), types: tyP, count: 30, title: T("الحركة والمدّ ٢", "Kort en lang: alle letters", "Short and long: all letters", "Kısa ve uzun: tüm harfler") });
  levels.push({ n: 14, letters: [], review: [...forms, ...wAll], types: wOnly, count: 30, challenge: true, badge: "long_vowel_master", title: T("تحدي المدود", "Lange-klinkers-uitdaging", "Long vowels challenge", "Med meydan okuması") });
  // voor de spelletjes van wereld 3 (minigames-data.js, bridge.js, vloot.js, klank.js)
  G.longVowels = { form, kinds: KIND_KEYS, words: WORDS.map(([n, , w]) => ({ word: w, kind: n === 14 ? "alif" : n === 16 ? "yaa" : "waw" })) };
  G.worlds.push({
    id: "river_long", theme: "river", requires: "flowers_valley", distract,
    title: T("المدود", "Lange klinkers", "Long vowels", "Med harfleri"),
    subtitle: T("الألف والواو والياء المدية", "Alif, waw en yaa als lange klinker", "Alif, waw and yaa as long vowels", "Med olan elif, vav ve ye"),
    letters: [...forms, ...wAll], badge: "long_vowel_master", levels,
  });
  G.badges.long_vowel_master = { icon: "🌊", ar: "بطل المدود", nl: "Meester van de lange klinkers", en: "Long vowels master", tr: "Med ustası" };
})();

// ---------- Wereld 4: shadda en tanwien (hoofdstuk 4 van het boek, pagina 19 t/m 24) ----------
// Alleen woorden: het kind hoort een woord (de bestaande boekopname Page<volgnr>-<tegel>) en kiest het juiste woord uit vier.
// Afleiders zijn waar mogelijk hetzelfde woord met een ander einde (ـٌ ـً ـٍ) of zonder shadda, zodat het verschil hoorbaar wordt.
// Woorden staan per pagina in tegelvolgorde (tegel 1 = rechtsboven, dan naar links, rij voor rij); null = overgeslagen.
(() => {
  const G = window.GAME;
  const T = (ar, nl, en, tr) => ({ ar, nl, en, tr });
  const rnd = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const PAGES = {
    19: { book: 15, words: [
      "إِنَّ", "أَنَّ", "ضَلَّ", "قَلَّ", "مَسَّ", "رَبَّ", "مِنَّ", "عَمَّ", "ثُمَّ", "تَبَّ",
      "عَلَّمَ", "إِلَّا", "تَبَّتْ", "بِرَبِّ", "تُؤَخِّرُ", "دُكَّتَا", "يُعَمَّرُ", "سَبَّحَ", "يُسَبِّحُ", "يَدُعُّ",
      "مِمَّا", "إِنَّا", "تَنَزَّلُ", "عُطِّلَتْ", "فَذَكِّرْ", "وَأَمَّا", "رَبُّكَ", "فَصَبَّ", "كَذَّبَ", "إِيَّاكَ"] },
    20: { book: 16, words: [
      "عَزِيزٌ", "غَفُورٌ", "سَمِيعٌ", "قَرِيبٌ", "أَجْرٌ", "عَظِيمٌ", "خَبِيرٌ", "بَصِيرٌ", "قَوْلٌ", "مَعْرُوفٌ",
      "مَغْفِرَةٌ", "خَيْرٌ", "لَقَوْلٌ", "فَصْلٌ", "رَسُولٌ", "أَمِينٌ", "كُلٌّ", "غَنِيٌّ", "حَلِيمٌ", "تُرَابٌ",
      "صَفْوَانٌ", "طَعَامٌ", "رَجُلٌ", "رِجَالٌ", "قَلِيلٌ", "شَدِيدٌ", "رَحْمَةٌ", "عَذَابٌ", "وَاصِبٌ", "شِهَابٌ"] },
    21: { book: 17, words: [
      "حَكِيمًا", "عَلِيمًا", "سَمِيعًا", "بَصِيرًا", "وَاسِعًا", "يَتِيمًا", "طَيْرًا", "مَاءً", "حَفَظَةً", "صَفًّا",
      "حِسَابًا", "يَسِيرًا", "غَرْقًا", "سَبْقًا", "أَمْرًا", "أَوْتَادًا", "أَزْوَاجًا", "سُبَاتًا", "سِرَاجًا", "وَهَّاجًا",
      "أَفْوَاجًا", "كِذَّابًا", "عَمَلًا", "مُكِبًّا", "حَقًّا", "خَيْرًا", "حَاصِبًا", "غَوْرًا", "شَطَطًا", "وَلَدًا"] },
    22: { book: 18, words: [
      "حَكِيمٍ", "عَلِيمٍ", "حَمِيدٍ", "خَبِيرٍ", "مَلِيكٍ", "مُقْتَدِرٍ", "قُرَيْشٍ", "حَاسِدٍ", "فِي عَمَدٍ", "مِنْ جُوعٍ",
      "مِنْ خَوْفٍ", "فِي عَيْنٍ", "بَشَرٍ", "وَنَفْسٍ", "فِي يَوْمٍ", "كَبَدٍ", "كِرَامٍ", "فِي كِتَابٍ", "ظُلُمَاتٍ", "دَافِقٍ",
      "بِثَمَنٍ", "بَخْسٍ", "مِنْ وَلِيٍّ", "عَسَلٍ", "ضَرِيعٍ", "لَهَبٍ", "لَفِي خُسْرٍ", "لَفِي نَعِيمٍ", "لَفِي سِجِّينٍ", "مِنْ مَسَدٍ"] },
    23: { book: 19, words: [
      "عِيشَةٍ", "مَوْضُوعَةٍ", "نُطْفَةٍ", "زَجْرَةٌ", "عِبْرَةٌ", "مُسْفِرَةٌ", "مَسْغَبَةٍ", "تَذْكِرَةٌ", "مُؤْصَدَةٌ", "مَقْرَبَةٍ",
      "مَتْرَبَةٍ", "لَيْلَةُ", "مَرْفُوعَةٍ", "مُطَهَّرَةٍ", "مُمَدَّدَةٍ", "حَامِيَةً", "نَاصِيَةٍ", "كَاذِبَةٍ", "خَاطِئَةٍ", "رِحْلَةَ",
      "هُمَزَةٍ", "لُمَزَةٍ", "نَاقَةَ", "عَامِلَةٌ", "نَاصِبَةٌ", "جَنَّةٍ", "عَالِيَةٍ", "مَصْفُوفَةٌ", "مَبْثُوثَةٌ", "غَبَرَةٌ"] },
    24: { book: 20, words: [
      "سَجَى", "قَلَى", "فَتَرْضَى", "فَأَغْنَى", "يَرْضَى", "أَبْقَى", "وَتَوَلَّى", "تَنْسَى", "يَخْفَى", "يَحْيَى",
      "لِلْهُدَى", "أَحْوَى", "تُسْقَى", "تُتْلَى", "مُوسَى", "تَرَدَّى", "تَلَظَّى", "يَتَزَكَّى", "تَصَدَّى", "فَهَدَى",
      "تَجَلَّى", "يَرَى", "يَنْهَى", "سَعَى", "طَغَى", "ذِكْرَى", "فَعَصَى", "مَرْضَى", "أَدْنَى", "تَرَى"] },
  };
  // Tegels waarvan de opname niet bij het woord op het plaatje past (of die de spraakherkenning niet kon bevestigen): niet gebruiken.
  [[19, 30], [21, 8], [21, 9], [24, 2], [24, 10], [24, 21]].forEach(([n, tile]) => { PAGES[n].words[tile - 1] = null; });
  const pageOf = new Map(); // woord -> pagina (n)
  Object.entries(PAGES).forEach(([n, { book, words }]) => words.forEach((w, k) => {
    if (!w) return;
    pageOf.set(w, +n);
    G.letterAudio[w] = `audio/Page${book}-${String(k + 1).padStart(2, "0")}`;
  }));
  const wordsOf = (n, from = 1, to = 30) => PAGES[n].words.slice(from - 1, to).filter(Boolean);
  const pagesOf = (...ns) => ns.flatMap((n) => wordsOf(n));
  const ALL = [...pageOf.keys()];
  const bare = (w) => w.replace(/[ً-ْٰ]/g, "").replace(/\s+/g, "");
  const root = (w) => bare(w).replace(/ا$/, "");

  // Hetzelfde woord met een ander einde (ـٌ ـً ـٍ), of zonder shadda: zo klinkt/ziet het verschil.
  function variants(w) {
    const out = [];
    const m = w.match(/^(.*?)(ٌ|ٍ|ًا|ً)$/);
    if (m) {
      const core = m[1], noAlif = /[ةء]$/.test(core);
      [core + "ٌ", core + "ٍ", core + (noAlif ? "ً" : "ًا")].forEach((v) => { if (v !== w) out.push(v); });
    }
    if ((w.match(/ّ/g) || []).length === 1) out.push(w.replace("ّ", ""));
    return rnd(out);
  }

  const distract = (item, pool) => {
    const out = [];
    const add = (arr, n) => { for (const x of arr) { if (out.length >= 3 || n <= 0) break; if (x && x !== item && !out.includes(x)) { out.push(x); n--; } } };
    const len = bare(item).length, first = bare(item)[0], page = pageOf.get(item), r = root(item);
    const score = (x) => (root(x) === r ? 6 : 0) + (bare(x)[0] === first ? 2 : 0) + (Math.abs(bare(x).length - len) <= 1 ? 2 : 0) + (pageOf.get(x) === page ? 1 : 0);
    const byScore = (arr) => rnd(arr.filter((x) => pageOf.has(x) && x !== item)).sort((a, b) => score(b) - score(a));
    add(variants(item), 2);
    add(byScore(pool), 3);
    add(byScore(ALL), 3);
    return out.slice(0, 3);
  };

  const wOnly = ["AUDIO_TO_LETTER"];
  const mix = (...sets) => sets.flat();
  const tw = pagesOf(20, 21, 22), sh = wordsOf(19);
  const lv = (n, review, count, title, extra) => ({ n, letters: [], review, types: wOnly, count, title, ...extra });
  const levels = [
    lv(1, wordsOf(19, 1, 15), 14, T("الشدة ١", "Shadda 1", "Shadda 1", "Şedde 1")),
    lv(2, mix(wordsOf(19, 16, 30), wordsOf(19, 1, 15)), 16, T("الشدة ٢", "Shadda 2", "Shadda 2", "Şedde 2")),
    lv(3, wordsOf(20), 16, T("تنوين الضم", "Tanwien damma", "Tanween damma", "Damme tenvin")),
    lv(4, wordsOf(21), 16, T("تنوين الفتح", "Tanwien fatha", "Tanween fatha", "Fetha tenvin")),
    lv(5, wordsOf(22), 16, T("تنوين الكسر", "Tanwien kasra", "Tanween kasra", "Kesre tenvin")),
    lv(6, tw, 24, T("التنوين الثلاثة", "Alle drie de tanwiens", "All three tanweens", "Üç tenvin birlikte")),
    lv(7, wordsOf(23), 16, T("التاء المربوطة", "Taa marboeta", "Taa marbuta", "Tâ-i merbuta")),
    lv(8, wordsOf(24, 1, 15), 14, T("الألف المقصورة ١", "Alif maqsoera 1", "Alif maqsura 1", "Elif-i maksure 1")),
    lv(9, mix(wordsOf(24), wordsOf(23)), 24, T("التاء المربوطة والألف المقصورة", "Taa marboeta en alif maqsoera", "Taa marbuta and alif maqsura", "Tâ-i merbuta ve elif-i maksure")),
    lv(10, mix(sh, tw), 24, T("الشدة والتنوين", "Shadda en tanwien", "Shadda and tanween", "Şedde ve tenvin")),
    lv(11, ALL, 30, T("كل الكلمات", "Alle woorden", "All the words", "Tüm kelimeler")),
    lv(12, ALL, 30, T("تحدي الجبال", "Echo-bergen-uitdaging", "Echo mountains challenge", "Yankı dağları meydan okuması"), { challenge: true, badge: "echo_master" }),
  ];
  // voor de spelletjes van wereld 4 (minigames-data.js, bridge.js, vloot.js, echo.js)
  const tanweenKind = (w) => (/ٌ$/.test(w) ? "damma" : /ٍ$/.test(w) ? "kasra" : /ًا?$/.test(w) ? "fatha" : null);
  G.echoWords = ALL;
  G.echoTanween = ALL.map((w) => ({ word: w, kind: tanweenKind(w), core: w.replace(/(ٌ|ٍ|ًا|ً)$/, "") })).filter((x) => x.kind);
  G.worlds.push({
    id: "echo_mountains", theme: "mountains", requires: "river_long", distract,
    title: T("جبال الصدى", "Echo-bergen", "Echo mountains", "Yankı dağları"),
    subtitle: T("الشدة والتنوين", "Shadda en tanwien", "Shadda and tanween", "Şedde ve tenvin"),
    letters: ALL, badge: "echo_master", levels,
  });
  G.badges.echo_master = { icon: "⛰️", ar: "بطل الصدى", nl: "Meester van de echo-bergen", en: "Echo mountains master", tr: "Yankı dağları ustası" };
  const ch4 = G.chapters.find((c) => c.id === "ch4");
  if (ch4) ch4.areas = ["echo_mountains"];
})();

// ---------- Wereld 5 en 6: Lichtstad en Mistbos (regels van het lezen) ----------
// De niveaus zijn geen letterlijsten maar opdrachten met een spel uit koran-tekens.js (game + rules). `rules` = welke regels meedoen
// (bijv. "izhaar_idghaam"); met "-i-n" erachter komt het deel i van n van de vakjes uit het boek aan bod. "1" = alle regels, alle vakjes.
// Een niveau telt als gehaald als het spel is uitgespeeld. LET OP: de indeling per vakje moet door een docent worden nagekeken.
(() => {
  const G = window.GAME;
  const T = (ar, nl, en, tr) => ({ ar, nl, en, tr });
  const lv = (n, game, rules, title, extra) => ({ n, letters: [], review: [], types: [], count: 8, game, rules, title, ...extra });
  const HAA = T("هاء الضمير", "De haa", "The pronoun ha", "Zamir ha"), LAM = T("اللام القمرية والشمسية", "Maan- en zon-lam", "Moon and sun lam", "Kameri ve şemsi lam");
  const part2 = (game, rules, title, i, n) => lv(0, game, `${rules}-${i}-${n}`, title);
  const part = (base, i, n, extra) => lv(0, base[0], `${base[1]}-${i}-${n}`, T(base[2].ar + " " + i, base[2].nl + " " + i, base[2].en + " " + i, base[2].tr + " " + i), extra);
  const number = (arr) => arr.map((l, i) => ({ ...l, n: i + 1 }));
  G.worlds.push({
    id: "light_city", theme: "light", requires: "echo_mountains",
    title: T("مدينة النور", "Lichtstad", "City of light", "Nur şehri"),
    subtitle: T("أحكام القراءة", "Regels van het lezen", "Rules of reading", "Okuma kuralları"),
    letters: [], badge: "light_master",
    levels: number([
      part2("woord", "p26", T("هاء الضمير", "De haa 1", "The ha 1", "Zamir ha 1"), 1, 2), part2("woord", "p26", T("هاء الضمير", "De haa 2", "The ha 2", "Zamir ha 2"), 2, 2),
      part2("haa", "waaw_yaa", T("الصلة الصغرى", "Kleine verlenging 1", "Short extension 1", "Kısa uzatma 1"), 1, 2), part2("haa", "waaw_yaa", T("الصلة الصغرى", "Kleine verlenging 2", "Short extension 2", "Kısa uzatma 2"), 2, 2),
      part2("woord", "p28", T("لفظ الجلالة", "De naam Allah 1", "The name Allah 1", "Allah lafzı 1"), 1, 2), part2("woord", "p28", T("لفظ الجلالة", "De naam Allah 2", "The name Allah 2", "Allah lafzı 2"), 2, 2),
      part2("woord", "p29", T("علامة المد", "Het verlengingsteken 1", "The extension sign 1", "Med işareti 1"), 1, 2), part2("woord", "p29", T("علامة المد", "Het verlengingsteken 2", "The extension sign 2", "Med işareti 2"), 2, 2),
      lv(0, "woord", "p26_p28_p29", T("كل الكلمات", "Alle woorden", "All the words", "Tüm kelimeler")),
      lv(0, "mix5", "1", T("تحدي المدينة", "Lichtstad-uitdaging", "City of light challenge", "Nur şehri meydan okuması"), { challenge: true, badge: "light_master" }),
    ]),
  });
  G.badges.light_master = { icon: "🕌", ar: "بطل مدينة النور", nl: "Meester van de Lichtstad", en: "City of light master", tr: "Nur şehri ustası" };
  const ch5 = G.chapters.find((c) => c.id === "ch5"); if (ch5) ch5.areas = ["light_city"];

  const NOEN = (r, title) => lv(0, "noen", r, title);
  G.worlds.push({
    id: "forest_mist", theme: "forest", requires: "light_city",
    title: T("غابة الضباب", "Mistbos", "Misty forest", "Sisli orman"),
    subtitle: T("أحكام النون الساكنة والتنوين", "Regels van noen sakin en tanwien", "Noon sakin & tanween rules", "Nun sakin ve tenvin hükümleri"),
    letters: [], badge: "mist_master",
    levels: number([
      NOEN("izhaar_idghaam", T("إظهار وإدغام", "Izhaar of idghaam", "Izhar or idgham", "İzhar mı idğam mı")),
      NOEN("idghaam_ikhfaa", T("إدغام وإخفاء", "Idghaam of ikhfaa", "Idgham or ikhfa", "İdğam mı ihfa mı")),
      NOEN("ikhfaa_iqlaab", T("إخفاء وإقلاب", "Ikhfaa of iqlaab", "Ikhfa or iqlab", "İhfa mı iklab mı")),
      NOEN("izhaar_ikhfaa", T("إظهار وإخفاء", "Izhaar of ikhfaa", "Izhar or ikhfa", "İzhar mı ihfa mı")),
      NOEN("idghaam_iqlaab", T("إدغام وإقلاب", "Idghaam of iqlaab", "Idgham or iqlab", "İdğam mı iklab mı")),
      NOEN("izhaar_idghaam_ikhfaa", T("ثلاثة أحكام", "Drie regels", "Three rules", "Üç hüküm")),
      lv(0, "noen", "1", T("تحدي الغابة", "Mistbos-uitdaging", "Misty forest challenge", "Sisli orman meydan okuması"), { challenge: true, badge: "mist_master" }),
    ]),
  });
  G.badges.mist_master = { icon: "🌲", ar: "بطل غابة الضباب", nl: "Meester van het Mistbos", en: "Misty forest master", tr: "Sisli orman ustası" };
  const ch6 = G.chapters.find((c) => c.id === "ch6"); if (ch6) ch6.areas = ["forest_mist"];
})();

// ---------- Wereld 7, 8 en 9: Sterrenhemel, Zon- en maaneiland, Koranbibliotheek ----------
// Zelfde opzet als wereld 5 en 6 (opdrachten met een spel uit koran-tekens.js). Wereld 7: hamzat al-wasl (les 33) en de losse letters (les 35).
// Wereld 8: zon- en maanletters (letters met opname) en de lam-vakjes (les 36 en 37). Wereld 9: de tekens uit de Koran (les 38 en 39) en herhaling van alles.
// LET OP: de indeling per vakje en de uitsneden van de tekens moeten door een docent worden nagekeken.
(() => {
  const G = window.GAME;
  const T = (ar, nl, en, tr) => ({ ar, nl, en, tr });
  const lv = (game, rules, title, extra) => ({ n: 0, letters: [], review: [], types: [], count: 8, game, rules, title, ...extra });
  const number = (arr) => arr.map((l, i) => ({ ...l, n: i + 1 }));
  const part2 = (game, rules, title, i, n) => lv(game, `${rules}-${i}-${n}`, title);
  const withNr = (t, i) => T(t.ar + " " + i, t.nl + " " + i, t.en + " " + i, t.tr + " " + i);
  const part = (game, rules, base, i, n) => lv(game, `${rules}-${i}-${n}`, withNr(base, i));

  // wereld 7
  const WASL = T("همزة الوصل", "Hamzat al-wasl", "Hamzat al-wasl", "Hemze-i vasl"), LOS = T("الحروف المقطعة", "Losse letters", "Disconnected letters", "Mukattaa harfleri");
  G.worlds.push({
    id: "star_sky", theme: "stars", requires: "forest_mist",
    title: T("سماء النجوم", "Sterrenhemel", "Starry sky", "Yıldızlı gökyüzü"),
    subtitle: T("همزة الوصل والحروف المقطعة", "Hamzat al-wasl en losse letters", "Hamzat al-wasl & disconnected letters", "Hemze-i vasl ve mukattaa harfleri"),
    letters: [], badge: "star_master",
    levels: number([
      part("wasl", "spoken_silent", WASL, 1, 2), part("wasl", "spoken_silent", WASL, 2, 2),
      part2("woord", "p34", T("السكون المدور", "Ronde soekoen 1", "Round sukun 1", "Yuvarlak sükun 1"), 1, 2), part2("woord", "p34", T("السكون المدور", "Ronde soekoen 2", "Round sukun 2", "Yuvarlak sükun 2"), 2, 2),
      part("losse", "losse", LOS, 1, 2), part("losse", "losse", LOS, 2, 2),
      lv("mix7", "1", T("تحدي السماء", "Sterrenhemel-uitdaging", "Starry sky challenge", "Yıldızlı gökyüzü meydan okuması"), { challenge: true, badge: "star_master" }),
    ]),
  });
  G.badges.star_master = { icon: "⭐", ar: "بطل سماء النجوم", nl: "Meester van de Sterrenhemel", en: "Starry sky master", tr: "Yıldızlı gökyüzü ustası" };

  // wereld 8
  const ZON = T("حروف شمسية وقمرية", "Zon- en maanletters", "Sun and moon letters", "Şemsi ve kameri harfler"), LAM = T("اللام القمرية والشمسية", "Maan- en zon-lam", "Moon and sun lam", "Kameri ve şemsi lam");
  G.worlds.push({
    id: "sunmoon_isle", theme: "sunmoon", requires: "star_sky",
    title: T("جزيرة الشمس والقمر", "Zon- en maaneiland", "Sun and moon island", "Güneş ve ay adası"),
    subtitle: T("اللام القمرية والشمسية", "Zon- en maanletters", "Sun and moon letters", "Şemsi ve kameri lam"),
    letters: [], badge: "sunmoon_master",
    levels: number([
      part2("woord", "p36", T("اللام القمرية", "Maan-lam: woorden 1", "Moon lam: words 1", "Kameri lam: kelimeler 1"), 1, 2), part2("woord", "p36", T("اللام القمرية", "Maan-lam: woorden 2", "Moon lam: words 2", "Kameri lam: kelimeler 2"), 2, 2),
      part2("woord", "p37", T("اللام الشمسية", "Zon-lam: woorden 1", "Sun lam: words 1", "Şemsi lam: kelimeler 1"), 1, 2), part2("woord", "p37", T("اللام الشمسية", "Zon-lam: woorden 2", "Sun lam: words 2", "Şemsi lam: kelimeler 2"), 2, 2),
      ...[1, 2, 3, 4].map((i) => part("lam", "maan_zon", LAM, i, 4)),
      lv("mix8", "1", T("تحدي الجزيرة", "Eiland-uitdaging", "Island challenge", "Ada meydan okuması"), { challenge: true, badge: "sunmoon_master" }),
    ]),
  });
  G.badges.sunmoon_master = { icon: "🌙", ar: "بطل الشمس والقمر", nl: "Meester van zon en maan", en: "Sun and moon master", tr: "Güneş ve ay ustası" };

  // wereld 9
  G.worlds.push({
    id: "quran_library", theme: "library", requires: "sunmoon_isle",
    title: T("مكتبة القرآن", "Koranbibliotheek", "Qur'an library", "Kur'an kütüphanesi"),
    subtitle: T("رموز القرآن", "Koransymbolen", "Qur'an symbols", "Kur'an işaretleri"),
    letters: [], badge: "library_master",
    levels: number([
      lv("symbool", "sw_sy_sn_ss", T("رموز القرآن ١", "Koransymbolen 1", "Qur'an symbols 1", "Kur'an işaretleri 1")),
      lv("symbool", "1", T("كل الرموز", "Alle symbolen", "All the symbols", "Tüm işaretler")),
      lv("woord", "p40", T("شدّتان في كلمة", "Twee keer shadda", "Two shaddas in a word", "Bir kelimede iki şedde")),
      lv("woord", "p41", T("لام قبل ال", "Lam vóór al", "Lam before al", "Al'den önce lam")),
      lv("mix9", "1", T("مراجعة", "Herhaling", "Review", "Tekrar")),
      lv("mix9", "2", T("تحدي المكتبة", "Bibliotheek-uitdaging", "Library challenge", "Kütüphane meydan okuması"), { challenge: true, badge: "library_master" }),
    ]),
  });
  G.badges.library_master = { icon: "📖", ar: "بطل مكتبة القرآن", nl: "Meester van de Koranbibliotheek", en: "Qur'an library master", tr: "Kur'an kütüphanesi ustası" };
  [["ch7", "star_sky"], ["ch8", "sunmoon_isle"], ["ch9", "quran_library"]].forEach(([c, id]) => { const ch = G.chapters.find((x) => x.id === c); if (ch) ch.areas = [id]; });
})();
