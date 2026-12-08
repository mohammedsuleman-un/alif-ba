// Spelletjes-keuze (#/gamestage/games): kiest tussen de letter-minigames.
// Geen Phaser nodig; de spelletjes zelf laden Phaser pas als ze openen.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const { lang, dir, store } = D;

  const AF = window.ArF || { fem: (s) => s, deep: (t) => t }; // Arabisch: vrouwelijke vorm voor meisjes (ar-gender.js)
  const GAMES = [
    { key: "slingshot", hash: "#/gamestage/slingshot/1", icon: "🎯",
      title: { nl: "Katapult", en: "Slingshot", ar: "المقلاع", tr: "Sapan" },
      sub: { nl: "Hoor de letter en schiet de goede lantaarn", en: "Hear the letter and hit the right lantern", ar: "اسمع الحرف وأصب الفانوس الصحيح", tr: "Harfi duy ve doğru fenere at" } },
    { key: "photographer", hash: "#/gamestage/photographer/1", icon: "📷",
      title: { nl: "Fotograaf", en: "Photographer", ar: "المصوّر", tr: "Fotoğrafçı" },
      sub: { nl: "Zoom in en fotografeer de goede letter", en: "Zoom in and photograph the right letter", ar: "قرّب وصوّر الحرف الصحيح", tr: "Yakınlaş ve doğru harfi fotoğrafla" } },
    { key: "diver", hash: "#/gamestage/diver/1", icon: "🤿",
      title: { nl: "Parelduiker", en: "Pearl Diver", ar: "غوّاص اللؤلؤ", tr: "İnci Dalgıcı" },
      sub: { nl: "Verzamel de parels met de goede letter", en: "Collect the pearls with the right letter", ar: "اجمع اللآلئ التي عليها الحرف الصحيح", tr: "Doğru harfli incileri topla" } },
    { key: "bridge", hash: "#/gamestage/bridge/1", icon: "🌉", world3: true, world4: true,
      title: { nl: "Letterbrug", en: "Letter Bridge", ar: "جسر الحروف", tr: "Harf Köprüsü" },
      sub: { nl: "Maak de alfabetrij af en steek over", en: "Complete the alphabet row and cross", ar: "أكمل صف الحروف واعبر", tr: "Alfabe sırasını tamamla ve geç" } },
    { key: "bubbles", hash: "#/gamestage/bubbles/1", icon: "🫧", world2: true, world3: true,
      title: { nl: "Feestbellen", en: "Festival Bubbles", ar: "فقاعات الاحتفال", tr: "Festival Balonları" },
      sub: { nl: "Hoor de klank en schiet de goede bel", en: "Hear the sound and pop the right bubble", ar: "اسمع الصوت وأصب الفقاعة الصحيحة", tr: "Sesi duy ve doğru balona at" } },
    { key: "harbor", hash: "#/gamestage/harbor/1", icon: "⛵", world2: true,
      title: { nl: "Havenloods", en: "Harbour Pilot", ar: "ربّان الميناء", tr: "Liman Kaptanı" },
      sub: { nl: "Vaar naar de steiger met de goede klank", en: "Sail to the pier with the right sound", ar: "أبحر إلى الرصيف الذي عليه الصوت الصحيح", tr: "Doğru sesli iskeleye yanaş" } },
    { key: "autos", hash: "#/gamestage/autos/1", icon: "🏎️",
      title: { nl: "Snelweg", en: "Highway Chase", ar: "طريق السرعة", tr: "Otoyol Avı" },
      sub: { nl: "Rijd langs de snelweg en jaag op de goede letter", en: "Race down the highway and chase the right letter", ar: "اسمع الصوت واضغط السيارة الصحيحة", tr: "Sesi duy ve doğru arabaya dokun" } },
    { key: "stones", hash: "#/gamestage/stones/1", icon: "🪷", world2: true, world3: true,
      title: { nl: "Stapstenen", en: "Stepping Stones", ar: "حجارة العبور", tr: "Basamak Taşları" },
      sub: { nl: "Hoor de klank en spring op de goede steen", en: "Hear the sound and jump on the right stone", ar: "اسمع الصوت واقفز على الحجر الصحيح", tr: "Sesi duy ve doğru taşa zıpla" } },
    { key: "vloot", hash: "#/gamestage/vloot/1", icon: "⛵", world3: true, world4: true, only3: true,
      title: { nl: "Woordenvloot", en: "Word Fleet", ar: "أسطول الكلمات", tr: "Kelime Filosu" },
      sub: { nl: "Hoor het woord en tik het goede bootje", en: "Hear the word and tap the right boat", ar: "اسمع الكلمة والمس القارب الصحيح", tr: "Kelimeyi duy ve doğru tekneye dokun" } },
    { key: "klank", hash: "#/gamestage/klank/1", icon: "🎵", world3: true, only3: true,
      title: { nl: "Klankdrie", en: "Sound Three", ar: "ثلاثية الصوت", tr: "Üçlü Ses" },
      sub: { nl: "Welke lange klinker hoor je in het woord?", en: "Which long vowel do you hear in the word?", ar: "أيّ مدٍّ تسمع في الكلمة؟", tr: "Kelimede hangi med harfini duyuyorsun?" } },
    { key: "kaarten", hash: "#/gamestage/kaarten/1", icon: "🃏", only1: true,
      title: {"nl":"Letterkaarten","en":"Letter cards","ar":"بطاقات الحروف","tr":"Harf Kartları"},
      sub: {"nl":"Waar is de letter: los, begin, midden, eind?","en":"Find the letter in all its forms","ar":"أين الحرف بجميع صوره؟","tr":"Harfi tüm şekilleriyle bul"} },
    { key: "woordmet", hash: "#/gamestage/woordmet/1", icon: "🔎", only1: true,
      title: {"nl":"Letterzoeker","en":"Letter finder","ar":"أين سمعت الحرف","tr":"Harf Avcısı"},
      sub: {"nl":"In welk woord zit de letter?","en":"Which word contains the letter?","ar":"في أي كلمة الحرف؟","tr":"Harf hangi kelimede?"} },
    { key: "mist", hash: "#/gamestage/mist/1", icon: "🧩", only1: true,
      title: {"nl":"Ontbrekende letter","en":"Missing letter","ar":"الحرف الناقص","tr":"Eksik Harf"},
      sub: {"nl":"Vul de letter in de goede vorm in","en":"Fill in the letter in the right form","ar":"ضع الحرف الناقص بصورته الصحيحة","tr":"Harfi doğru şekliyle yerleştir"} },
    { key: "bouw", hash: "#/gamestage/bouw/1", icon: "🧱", world2: true, only1: false, only2: true,
      title: {"nl":"Woordbouwer","en":"Word builder","ar":"ركّب الكلمة","tr":"Kelime Kur"},
      sub: {"nl":"Zet de letters op volgorde","en":"Put the letters in order","ar":"اجمع الحروف لتكوين الكلمة","tr":"Harfleri sırala"} },
    { key: "lang", hash: "#/gamestage/lang/1", icon: "📏", world3: true, only3: true,
      title: {"nl":"Kort of lang","en":"Short or long","ar":"قصير أم طويل","tr":"Kısa mı uzun mu"},
      sub: {"nl":"Hoor je قُ of قُو?","en":"Do you hear قُ or قُو?","ar":"ماذا تسمع: قُ أم قُو؟","tr":"قُ mu قُو mu?"} },
    { key: "lang2", hash: "#/gamestage/lang2/1", icon: "🔤", world3: true, only3: true,
      title: {"nl":"Kort of lang: woorden","en":"Short or long: words","ar":"قصير أم طويل: كلمات","tr":"Kısa mı uzun mu: kelimeler"},
      sub: {"nl":"Hoor het hele woord, kies عَ of عَا","en":"Hear the whole word, pick عَ or عَا","ar":"اسمع الكلمة كاملة واختر عَ أم عَا","tr":"Kelimenin tamamını duy, عَ mı عَا mı seç"} },
    { key: "tanwin", hash: "#/gamestage/tanwin/1", icon: "🔚", world4: true, only3: true,
      title: {"nl":"Woordeinde","en":"Word ending","ar":"آخر الكلمة","tr":"Kelime Sonu"},
      sub: {"nl":"Kies de laatste letter met tanwien","en":"Pick the last letter with tanween","ar":"اختر الحرف الأخير مع التنوين","tr":"Tenvinli son harfi seç"} },
    { key: "teken", hash: "#/gamestage/teken/1", icon: "ّ", world4: true, only3: true,
      title: { nl: "Zet de sjadda", en: "Place the shadda", ar: "ضع الشدة", tr: "Şeddeyi koy" },
      sub: { nl: "Op welke letter hoort de sjadda?", en: "On which letter does the shadda go?", ar: "على أيّ حرف توضع الشدة؟", tr: "Şedde hangi harfe konur?" } },
    { key: "echo", hash: "#/gamestage/echo/1", icon: "⛰️", world4: true, only3: true,
      title: { nl: "Tanwientrio", en: "Tanween Trio", ar: "ثلاثية التنوين", tr: "Üçlü Tenvin" },
      sub: { nl: "Welk tanwien hoor je aan het eind van het woord?", en: "Which tanween do you hear at the end of the word?", ar: "أيّ تنوين تسمع في آخر الكلمة؟", tr: "Kelimenin sonunda hangi tenvini duyuyorsun?" } },
    { key: "woord", hash: "#/gamestage/woord/1", icon: "👂", only3: true,
      at: { 5: "#/gamestage/woord/p26_p28_p29", 7: "#/gamestage/woord/p34", 8: "#/gamestage/woord/p36_p37", 9: "#/gamestage/woord/p40_p41" },
      title: { nl: "Welk woord hoor je?", en: "Which word do you hear?", ar: "أيّ كلمة تسمع؟", tr: "Hangi kelimeyi duyuyorsun?" },
      sub: { nl: "Luister en tik het woord uit het boek", en: "Listen and tap the word from the book", ar: "استمع والمس الكلمة من الكتاب", tr: "Dinle ve kitaptaki kelimeye dokun" } },
    { key: "haa", hash: "#/gamestage/haa/1", icon: "🕌", only3: true, at: { 5: "#/gamestage/haa/1" },
      title: { nl: "De haa", en: "The ha", ar: "هاء الضمير", tr: "Zamir ha" },
      sub: { nl: "Kleine waaw of kleine yaa na de haa?", en: "Small waw or small ya after the ha?", ar: "واو صغيرة أم ياء صغيرة بعد الهاء؟", tr: "Ha'dan sonra küçük vav mı küçük ye mi?" } },
    { key: "noen", hash: "#/gamestage/noen/1", icon: "🌫️", only3: true, at: { 6: "#/gamestage/noen/1" },
      title: { nl: "Noenregels", en: "Noon rules", ar: "أحكام النون الساكنة", tr: "Nun kuralları" },
      sub: { nl: "Izhaar, idghaam, ikhfaa of iqlaab?", en: "Izhar, idgham, ikhfa or iqlab?", ar: "إظهار أم إدغام أم إخفاء أم إقلاب؟", tr: "İzhar, idğam, ihfa veya iklab?" } },
    { key: "wasl", hash: "#/gamestage/wasl/1", icon: "⭐", only3: true, at: { 7: "#/gamestage/wasl/1" },
      title: { nl: "Hamzat al-wasl", en: "Hamzat al-wasl", ar: "همزة الوصل", tr: "Hemze-i vasl" },
      sub: { nl: "Hoor je de alif aan het begin?", en: "Do you hear the alif at the start?", ar: "هل تسمع الألف في أول الكلمة؟", tr: "Başta elif'i duyuyor musun?" } },
    { key: "losse", hash: "#/gamestage/losse/1", icon: "🔤", only3: true, at: { 7: "#/gamestage/losse/1" },
      title: { nl: "Losse letters", en: "Disconnected letters", ar: "الحروف المقطعة", tr: "Mukattaa harfleri" },
      sub: { nl: "Welke losse letters hoor je?", en: "Which disconnected letters do you hear?", ar: "أيّ حروف مقطعة تسمع؟", tr: "Hangi mukattaa harflerini duyuyorsun?" } },
    { key: "lam", hash: "#/gamestage/lam/1", icon: "🌙", only3: true, at: { 8: "#/gamestage/lam/1" },
      title: { nl: "Maan- of zon-lam", en: "Moon or sun lam", ar: "اللام القمرية والشمسية", tr: "Kameri mi şemsi mi" },
      sub: { nl: "Hoor je de lam van ال, of niet?", en: "Do you hear the lam of ال or not?", ar: "هل تسمع لام ال أم لا؟", tr: "ال'deki lam'ı duyuyor musun?" } },
    { key: "symbool", hash: "#/gamestage/symbool/1", icon: "📖", only3: true, at: { 9: "#/gamestage/symbool/1" },
      title: { nl: "Koransymbolen", en: "Qur'an symbols", ar: "رموز القرآن", tr: "Kur'an işaretleri" },
      sub: { nl: "Welk teken uit de Koran is dit?", en: "Which Qur'an sign is this?", ar: "أيّ رمز من القرآن هذا؟", tr: "Bu hangi Kur'an işareti?" } },
    { key: "memory", hash: "#/gamestage/memory/", icon: "🧠", only3: true, src: true,
      title: { nl: "Luister-memory", en: "Listen memory", ar: "ذاكرة الاستماع", tr: "Dinleme hafızası" },
      sub: { nl: "Zoek bij elk geluid het vakje uit het boek", en: "Match each sound to its card", ar: "اختر البطاقة المناسبة لكل صوت", tr: "Her sese kartını bul" } },
    { key: "zoek", hash: "#/gamestage/zoek/", icon: "🔍", only3: true, src: true, ruleOnly: true,
      title: { nl: "Zoek de regel", en: "Find the rule", ar: "ابحث عن القاعدة", tr: "Kuralı bul" },
      sub: { nl: "Tik alle vakjes met de regel", en: "Tap all cards with the rule", ar: "المس كل البطاقات التي فيها القاعدة", tr: "Kurala uyan tüm kartlara dokun" } },
    { key: "vloot5", hash: "#/gamestage/vloot/", icon: "⛵", only3: true, src: true,
      title: { nl: "Woordenvloot", en: "Word fleet", ar: "أسطول الكلمات", tr: "Kelime filosu" },
      sub: { nl: "Hoor het woord en tik het bootje", en: "Hear the word and tap the boat", ar: "اسمع الكلمة والمس القارب", tr: "Kelimeyi duy ve tekneye dokun" } },
    { key: "bubbles5", hash: "#/gamestage/bubbles/", icon: "🫧", only3: true, src: true,
      title: { nl: "Feestbellen", en: "Festival Bubbles", ar: "فقاعات الاحتفال", tr: "Festival Balonları" },
      sub: { nl: "Luister en schiet de goede bel", en: "Listen and shoot the right bubble", ar: "استمع وأصب الفقاعة", tr: "Dinle ve doğru balona at" } },
    { key: "harbor5", hash: "#/gamestage/harbor/", icon: "⚓", only3: true, src: true,
      title: { nl: "Havenloods", en: "Harbour Pilot", ar: "ربّان الميناء", tr: "Liman Kaptanı" },
      sub: { nl: "Vaar naar de goede steiger", en: "Sail to the right pier", ar: "أبحر إلى الرصيف الصحيح", tr: "Doğru iskeleye yüz" } },
    { key: "stones5", hash: "#/gamestage/stones/", icon: "🪷", only3: true, src: true,
      title: { nl: "Stapstenen", en: "Stepping Stones", ar: "حجارة العبور", tr: "Basamak Taşları" },
      sub: { nl: "Spring op de goede steen", en: "Hop on the right stone", ar: "اقفز على الحجر الصحيح", tr: "Doğru taşa zıpla" } },
    { key: "slingshot5", hash: "#/gamestage/slingshot/", icon: "🎯", only3: true, src: true,
      title: { nl: "Katapult", en: "Slingshot", ar: "المقلاع", tr: "Sapan" },
      sub: { nl: "Schiet op het goede vakje", en: "Shoot the right card", ar: "أصب البطاقة الصحيحة", tr: "Doğru karta at" } },
    { key: "photographer5", hash: "#/gamestage/photographer/", icon: "📷", only3: true, src: true,
      title: { nl: "Fotograaf", en: "Photographer", ar: "المصوّر", tr: "Fotoğrafçı" },
      sub: { nl: "Maak een foto van het goede vakje", en: "Photograph the right card", ar: "صوّر البطاقة الصحيحة", tr: "Doğru kartın fotoğrafını çek" } },
    { key: "diver5", hash: "#/gamestage/diver/", icon: "🤿", only3: true, src: true,
      title: { nl: "Parelduiker", en: "Pearl Diver", ar: "غوّاص اللؤلؤ", tr: "İnci Dalgıcı" },
      sub: { nl: "Duik naar het goede vakje", en: "Dive for the right card", ar: "اغطس نحو البطاقة الصحيحة", tr: "Doğru karta dal" } },
    { key: "bridge5", hash: "#/gamestage/bridge/", icon: "🌉", only3: true, src: true, runs: true,
      title: { nl: "Letterbrug", en: "Letter Bridge", ar: "جسر الحروف", tr: "Harf Köprüsü" },
      sub: { nl: "Zet de ontbrekende vakjes op de brug", en: "Put the missing cards on the bridge", ar: "ضع البطاقات الناقصة على الجسر", tr: "Eksik kartları köprüye koy" } },
  ];
  const HEAD = { nl: "Kies een spelletje", en: "Pick a game", ar: "اختر لعبة", tr: "Bir oyun seç" };
  const GROUP_LABEL = { nl: "Jouw route", en: "Your path", ar: "مسارك", tr: "Yolun" };
  const LOCK_TXT = {
    nl: (n) => `Speel Wereld 1 tot niveau ${n}`, en: (n) => `Reach level ${n} in World 1`,
    ar: (n) => `أكمل المستوى ${n} في العالم 1`, tr: (n) => `Dünya 1'de ${n}. seviyeye ulaş`,
  };
  const BACK = { nl: "Terug", en: "Back", ar: "رجوع", tr: "Geri" };

  let active = false, activeWorld = null;
  const worldNr = () => { const m = location.hash.match(/[?&]w=(\d)\b/); return m ? +m[1] : 1; };

  function teardown() {
    active = false;
    const section = $("gamestage");
    if (section && section.dataset.owner === "games") { section.hidden = true; section.innerHTML = ""; delete section.dataset.owner; }
  }

  function setup() {
    const section = $("gamestage"); if (!section) return;
    const MG0 = window.MiniGames, wn = worldNr();
    if (MG0) MG0.setWorld(wn >= 4 ? "echo" : wn === 3 ? "long" : wn === 2 ? "harakat" : "oasis"); // wereld 2/3 komen met ?w=2 / ?w=3, anders wereld 1
    activeWorld = wn;
    const harakat = !!(MG0 && MG0.isHarakat());
    const WSRC = { 5: "mix5.1", 6: "noen.1", 7: "mix7.1", 8: "mix8.1", 9: "mix9.1" }, KT = window.KoranTiles;
    const srcOk = (g) => { if (!g.src || !KT || !WSRC[wn]) return false; const p = KT.parse(WSRC[wn]); if (g.runs) return !!(window.KoranHook && window.KoranHook.runs(WSRC[wn]).length); return g.ruleOnly ? !!KT.classes(p.src, p.rules) : KT.items(p.src, p.rules).length >= 4; };
    const list = GAMES.filter((g) => wn >= 5 ? (g.src ? srcOk(g) : !!(g.at && g.at[wn])) : wn === 4 ? g.world4 : wn === 3 ? g.world3 : !g.only3 && (!g.world2 || harakat) && !(g.only1 && harakat));
    const back = wn === 9 ? "#/spel/wereld/quran_library" : wn === 8 ? "#/spel/wereld/sunmoon_isle" : wn === 7 ? "#/spel/wereld/star_sky" : wn === 6 ? "#/spel/wereld/forest_mist" : wn === 5 ? "#/spel/wereld/light_city" : wn === 4 ? "#/spel/wereld/echo_mountains" : wn === 3 ? "#/spel/wereld/river_long" : MG0 && MG0.isHarakat() ? "#/spel/wereld/flowers_valley" : D.RETURN_HASH;
    const l = GAMES[0].title[lang()] ? lang() : "nl";
    section.hidden = false; section.dataset.owner = "games";
    active = true;
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    section.innerHTML = `
      <div class="chase-screen games-screen">
        <header class="chase-head">
          <a href="${back}" class="g-icon-btn" aria-label="${AF.fem(BACK[l])}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></a>
          <div class="chase-instr"><span class="chase-instr-text">${AF.fem(HEAD[l])}</span></div>
          <div class="games-top"><span class="games-coins" id="gamesCoins">🪙 0</span><a href="#/spel/kledingkast" class="g-icon-btn" aria-label="Kledingkast">👕</a></div>
        </header>
        <div class="games-hub">
          <div class="games-levels-wrap"${wn >= 4 ? ' style="display:none"' : ""}>
            <p class="games-levels-title">${AF.fem(GROUP_LABEL[l])}</p>
            <div class="games-levels" id="gamesLevels"></div>
          </div>
          <div class="games-grid">
            ${list.map((g) => {
              const pid = store.get("gp_active", null), MG = window.MiniGames;
              const open = !MG || !pid || MG.gameOpen(pid, g.key), need = MG ? MG.UNLOCKS[g.key] : 0;
              return open ? `
              <a class="games-card" href="${g.src ? g.hash + WSRC[wn] : (g.at && g.at[wn]) || g.hash}">
                <span class="games-icon">${g.icon}</span>
                <span class="games-title">${g.title[l]}</span>
                <span class="games-sub">${AF.fem(g.sub[l])}</span>
              </a>` : `
              <div class="games-card is-locked" aria-disabled="true">
                <span class="games-icon">🔒</span>
                <span class="games-title">${g.title[l]}</span>
                <span class="games-sub">${AF.fem(LOCK_TXT[l](need))}</span>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>`;
    renderLevels();
    const pid = store.get("gp_active", null), coins = $("gamesCoins");
    if (coins && pid && window.Character) coins.textContent = "🪙 " + window.Character.coins(pid);
  }

  // Vaste route: niveaus komen na elkaar vrij; elk niveau voegt letters toe en herhaalt de eerdere.
  // Gedaan = vinkje (opnieuw te spelen), huidig = gemarkeerd, rest = op slot.
  const ROUTE_TXT = {
    nl: { title: "Jouw route", level: "Niveau", of: "van", fresh: "Nieuw", review: "+ herhaling", locked: "Nog op slot" },
    en: { title: "Your path", level: "Level", of: "of", fresh: "New", review: "+ review", locked: "Locked" },
    ar: { title: "مسارك", level: "المستوى", of: "من", fresh: "جديد", review: "+ مراجعة", locked: "مغلق" },
    tr: { title: "Yolun", level: "Seviye", of: "/", fresh: "Yeni", review: "+ tekrar", locked: "Kilitli" },
  };
  function renderLevels() {
    const MG = window.MiniGames, el = $("gamesLevels"), pid = store.get("gp_active", null);
    if (!MG || !el || !pid) return;
    const t = AF.deep(ROUTE_TXT[lang()] || ROUTE_TXT.nl);
    const cur = MG.currentLevel(pid), unlocked = MG.unlockedLevel(pid), done = MG.doneLevels(pid), total = MG.GROUPS.length;
    const nodes = MG.GROUPS.map((g, i) => {
      const state = i === cur ? "is-current" : done.includes(i) ? "is-done" : i <= unlocked ? "is-open" : "is-locked";
      const mark = state === "is-locked" ? "🔒" : done.includes(i) ? "✓" : "";
      return `<button class="route-node ${state}" data-i="${i}" ${i > unlocked ? "disabled" : ""} aria-label="${t.level} ${i + 1}">
        <span class="route-num">${i + 1}</span><span class="route-letters" lang="ar" dir="rtl">${MG.labelOf(g)}</span>${mark ? `<i>${mark}</i>` : ""}</button>`;
    }).join("");
    el.innerHTML = `<p class="route-now">${t.level} ${cur + 1} ${t.of} ${total} · ${t.fresh}: <b lang="ar" dir="rtl">${MG.labelOf(MG.GROUPS[cur])}</b>${cur > 0 ? " " + t.review : ""}</p><div class="route-path">${nodes}</div>`;
    el.querySelectorAll(".route-node:not([disabled])").forEach((b) => { b.onclick = () => { MG.setPlay(pid, +b.dataset.i); renderLevels(); }; });
  }

  function route() {
    const on = location.hash.startsWith("#/gamestage/games");
    const w2 = worldNr();
    if (on) { if (!active || activeWorld !== w2) setup(); } else if (active) teardown();
  }
  window.addEventListener("hashchange", route);
  route();
})();
