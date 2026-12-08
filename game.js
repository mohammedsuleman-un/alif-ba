// Spelmodus: kinderprofielen, werelden/levelkaart, oefen-engine, XP/sterren/coins.
// Alles lokaal op het toestel (geen account, geen server) — later eenvoudig te vervangen
// door een echte backend zonder dat de rest van de engine hoeft te veranderen.
(() => {
  "use strict";

  const G = window.GAME;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (arr, n) => shuffle(arr).slice(0, n);

  // ---------- Taal (deelt de taalkeuze met de boekmodus) ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const AVATARS = ["🦁", "🐪", "🦋", "🐢", "🦅", "🐬", "🐿️", "🦜"];
  const GI18N = {
    ar: { dir: "rtl", who: "من يلعب اليوم؟", newProfile: "ملف جديد", namePlaceholder: "اسمك",
      create: "ابدأ", world: (n) => `دروس ${n}`, level: "المستوى", locked: "مقفل", start: "ابدأ",
      play: "العب", back: "رجوع", listen: "استمع", chooseSound: "اضغط على الحرف الذي سمعته",
      chooseMatch: "اضغط على نفس الحرف", pairs: "اضغط على الزوج المتطابق",
      correct: ["أحسنت!", "ما شاء الله!", "ممتاز!", "رائع!"], tryAgain: "بالقرب! حاول مرة أخرى", timeUp: "الوقت انتهى! هذه هي الإجابة الصحيحة",
      levelDone: "أتممت المستوى!", newLetter: "حرف جديد", next: "المستوى التالي", toMap: "الخريطة",
      xp: "نقطة خبرة", coins: "قطع", badgeEarned: "وسام جديد!", switchProfile: "تبديل الملف",
      bookMode: "الكتاب", gameMode: "اللعبة", challenge: "تحدٍّ",
      levelsProgress: (d, n) => `${d} من ${n} مستوى`, discover: (l) => `اكتشف ${l}`,
      checkpointTitle: "محطة استراحة", checkpointReward: (n) => `+${n} 🪙`, claim: "افتح",
      worldDone: "أتممت الواحة!", nextWorldSoon: "عالم جديد قريبًا…",
      voiceOn: "إيقاف الإرشاد الصوتي", voiceOff: "تشغيل الإرشاد الصوتي",
      sfxOn: "إيقاف المؤثرات الصوتية", sfxOff: "تشغيل المؤثرات الصوتية",
      newOutfitEarned: "لباس جديد!", openWardrobe: "خزانة الملابس", makeCharacter: "اصنع رفيقك",
      chooseGender: "هل هو ولد أم بنت؟", boy: "ولد", girl: "بنت", chooseSkin: "اختر لون البشرة",
      chooseOutfit: "اختر ملابسك", chooseHijab: "اختر لون الحجاب", meetCharacter: "هذا رفيقك!",
      charContinue: "التالي", charStart: "بسم الله! هيا بنا",
      wardrobeTitle: "خزانتي", categoryOutfit: "الملابس", categoryHijab: "الحجاب",
      categoryShoes: "الحذاء", categoryAccessory: "الإكسسوارات",
      unlockAtLevel: (n) => `عند إتمام ${n} مستوى`, unlockAtStars: (n) => `عند ${n} نجمة`,
      unlockAtWorld: "عند إتمام هذا العالم",
    },
    nl: { dir: "ltr", who: "Wie speelt er?", newProfile: "Nieuw profiel", namePlaceholder: "Jouw naam",
      create: "Beginnen", world: (n) => `Wereld ${n}`, level: "Level", locked: "Op slot", start: "Start",
      play: "Spelen", back: "Terug", listen: "Luister", chooseSound: "Tik op de letter die je hoorde",
      chooseMatch: "Tik op dezelfde letter", pairs: "Tik op het bijpassende paar",
      correct: ["Goed zo!", "MashaAllah!", "Uitstekend!", "Knap gedaan!"], tryAgain: "Bijna! Probeer nog eens", timeUp: "Tijd op! Dit is het juiste antwoord",
      levelDone: "Level voltooid!", newLetter: "Nieuwe letter", next: "Volgend level", toMap: "Kaart",
      xp: "XP", coins: "munten", badgeEarned: "Nieuwe badge!", switchProfile: "Profiel wisselen",
      bookMode: "Boek", gameMode: "Spel", challenge: "Uitdaging",
      levelsProgress: (d, n) => `${d} van ${n} levels`, discover: (l) => `Ontdek de ${l}`,
      checkpointTitle: "Rustplek", checkpointReward: (n) => `+${n} 🪙`, claim: "Open",
      worldDone: "Wereld voltooid!", nextWorldSoon: "Volgende wereld komt eraan…",
      voiceOn: "Gesproken instructies uitzetten", voiceOff: "Gesproken instructies aanzetten",
      sfxOn: "Geluidseffecten uitzetten", sfxOff: "Geluidseffecten aanzetten",
      newOutfitEarned: "Nieuwe kleding!", openWardrobe: "Kledingkast", makeCharacter: "Maak jouw leermaatje",
      chooseGender: "Is het een jongen of een meisje?", boy: "Jongen", girl: "Meisje", chooseSkin: "Kies een huidskleur",
      chooseOutfit: "Kies je outfit", chooseHijab: "Kies een hijabkleur", meetCharacter: "Dit is jouw leermaatje!",
      charContinue: "Verder", charStart: "Bismillah, beginnen!",
      wardrobeTitle: "Mijn kledingkast", categoryOutfit: "Kleding", categoryHijab: "Hoofddoek",
      categoryShoes: "Schoenen", categoryAccessory: "Accessoires", locked: "Op slot",
      unlockAtLevel: (n) => `Bij ${n} levels voltooid`, unlockAtStars: (n) => `Bij ${n} sterren`,
      unlockAtWorld: "Bij het voltooien van deze wereld",
    },
    en: { dir: "ltr", who: "Who's playing?", newProfile: "New profile", namePlaceholder: "Your name",
      create: "Start", world: (n) => `World ${n}`, level: "Level", locked: "Locked", start: "Start",
      play: "Play", back: "Back", listen: "Listen", chooseSound: "Tap the letter you heard",
      chooseMatch: "Tap the matching letter", pairs: "Tap the matching pair",
      correct: ["Well done!", "MashaAllah!", "Excellent!", "Great job!"], tryAgain: "Almost! Try again", timeUp: "Time's up! Here's the right answer",
      levelDone: "Level complete!", newLetter: "New letter", next: "Next level", toMap: "Map",
      xp: "XP", coins: "coins", badgeEarned: "New badge!", switchProfile: "Switch profile",
      bookMode: "Book", gameMode: "Game", challenge: "Challenge",
      levelsProgress: (d, n) => `${d} of ${n} levels`, discover: (l) => `Discover ${l}`,
      checkpointTitle: "Rest stop", checkpointReward: (n) => `+${n} 🪙`, claim: "Open",
      worldDone: "World complete!", nextWorldSoon: "Next world coming soon…",
      voiceOn: "Turn off spoken instructions", voiceOff: "Turn on spoken instructions",
      sfxOn: "Turn off sound effects", sfxOff: "Turn on sound effects",
      newOutfitEarned: "New outfit!", openWardrobe: "Wardrobe", makeCharacter: "Make your learning buddy",
      chooseGender: "Is it a boy or a girl?", boy: "Boy", girl: "Girl", chooseSkin: "Choose a skin tone",
      chooseOutfit: "Choose your outfit", chooseHijab: "Choose a hijab colour", meetCharacter: "This is your learning buddy!",
      charContinue: "Next", charStart: "Bismillah, let's begin!",
      wardrobeTitle: "My wardrobe", categoryOutfit: "Outfit", categoryHijab: "Hijab",
      categoryShoes: "Shoes", categoryAccessory: "Accessories", locked: "Locked",
      unlockAtLevel: (n) => `At ${n} levels completed`, unlockAtStars: (n) => `At ${n} stars`,
      unlockAtWorld: "When you complete this world",
    },
    tr: { dir: "ltr", who: "Bugün kim oynuyor?", newProfile: "Yeni profil", namePlaceholder: "Adın",
      create: "Başla", world: (n) => `Dünya ${n}`, level: "Seviye", locked: "Kilitli", start: "Başla",
      play: "Oyna", back: "Geri", listen: "Dinle", chooseSound: "Duyduğun harfe dokun",
      chooseMatch: "Aynı harfe dokun", pairs: "Eşleşen çifte dokun",
      correct: ["Aferin!", "MaşaAllah!", "Mükemmel!", "Harika!"], tryAgain: "Neredeyse! Tekrar dene", timeUp: "Süre bitti! Doğru cevap bu",
      levelDone: "Seviye tamamlandı!", newLetter: "Yeni harf", next: "Sonraki seviye", toMap: "Harita",
      xp: "XP", coins: "jeton", badgeEarned: "Yeni rozet!", switchProfile: "Profil değiştir",
      bookMode: "Kitap", gameMode: "Oyun", challenge: "Meydan okuma",
      levelsProgress: (d, n) => `${n} seviyeden ${d} tamamlandı`, discover: (l) => `${l} harfini keşfet`,
      checkpointTitle: "Dinlenme durağı", checkpointReward: (n) => `+${n} 🪙`, claim: "Aç",
      worldDone: "Dünya tamamlandı!", nextWorldSoon: "Yeni dünya yakında…",
      voiceOn: "Sesli talimatları kapat", voiceOff: "Sesli talimatları aç",
      sfxOn: "Ses efektlerini kapat", sfxOff: "Ses efektlerini aç",
      newOutfitEarned: "Yeni kıyafet!", openWardrobe: "Gardırop", makeCharacter: "Öğrenme arkadaşını oluştur",
      chooseGender: "Erkek mi kız mı?", boy: "Erkek", girl: "Kız", chooseSkin: "Bir ten rengi seç",
      chooseOutfit: "Kıyafetini seç", chooseHijab: "Bir başörtüsü rengi seç", meetCharacter: "İşte öğrenme arkadaşın!",
      charContinue: "İleri", charStart: "Bismillah, hadi başlayalım!",
      wardrobeTitle: "Gardırobum", categoryOutfit: "Kıyafet", categoryHijab: "Başörtüsü",
      categoryShoes: "Ayakkabı", categoryAccessory: "Aksesuarlar",
      unlockAtLevel: (n) => `${n} seviye tamamlanınca`, unlockAtStars: (n) => `${n} yıldızda`,
      unlockAtWorld: "Bu dünya tamamlanınca",
    },
  };
  const glang = () => (I18N_LANG_OK() ? store.get("lang", "nl") : "nl");
  // De boekmodus (app.js) beheert `lang` al; we lezen 'm alleen uit.
  function I18N_LANG_OK() { return !!GI18N[store.get("lang", "nl")]; }
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t }; // Arabisch: vrouwelijke vorm voor meisjes (ar-gender.js)
  const GT = () => AF.deep(GI18N[glang()] || GI18N.nl);
  const gsub = (obj) => (glang() === "ar" ? obj.ar : obj[glang()] || obj.ar);

  // ---------- Profielen ----------
  const profiles = {
    all() { return store.get("gp_profiles", []); },
    save(list) { store.set("gp_profiles", list); },
    active() { return store.get("gp_active", null); },
    setActive(id) { store.set("gp_active", id); },
    create(name, avatar) {
      const list = profiles.all();
      const p = { id: "p" + Date.now().toString(36), name, avatar, createdAt: Date.now() };
      list.push(p);
      profiles.save(list);
      profiles.setActive(p.id);
      return p;
    },
    get(id) { return profiles.all().find((p) => p.id === id) || null; },
  };

  const defaultState = () => ({ xp: 0, coins: 0, mastery: {}, levels: {}, badges: [], lastActivity: null });
  const gstate = {
    key(pid) { return `gp_state_${pid}`; },
    load(pid) { return store.get(gstate.key(pid), defaultState()); },
    save(pid, s) { store.set(gstate.key(pid), s); },
  };

  let activeProfile = null;
  let state = null;

  function loadActive() {
    const id = profiles.active();
    const p = id ? profiles.get(id) : null;
    activeProfile = p && p.account ? p : null; // alleen schoolaccounts: zelf profielen aanmaken staat uit
    state = activeProfile ? gstate.load(activeProfile.id) : null;
  }

  const PV = () => !!(window.Account && window.Account.isPreview && window.Account.isPreview()); // docent-voorbeeld: alles open
  function isLevelUnlocked(world, idx) {
    if (PV() || idx === 0) return true;
    const prev = world.levels[idx - 1];
    return !!(state.levels[levelId(world, prev)]);
  }
  const levelId = (world, level) => `${world.id}_l${level.n}`;
  const levelStars = (world, level) => (state.levels[levelId(world, level)] || {}).stars || 0;

  function updateMastery(letter, correct) {
    const cur = state.mastery[letter] ?? 50;
    state.mastery[letter] = Math.max(0, Math.min(100, cur + (correct ? 6 : -10)));
  }
  function weakLetters(pool, n) {
    return [...pool].sort((a, b) => (state.mastery[a] ?? 50) - (state.mastery[b] ?? 50)).slice(0, n);
  }

  // ---------- Audio ----------
  // Leeraudio (Arabische letteruitspraak) en gesproken instructies lopen allebei
  // via de gedeelde AudioManager (audio-manager.js), zodat ze nooit tegelijk
  // spelen. `playLetter` blijft bestaan als klein gemaksfunctie voor de rest
  // van dit bestand.
  // Wacht tot er niets meer klinkt (max ~4 s) en speelt dan pas een eenmalige uitleg, zodat die geen vorige zin afkapt.
  function sayOnceWhenFree(id) {
    let tries = 0;
    const go = () => { if (AudioManager.isBusy() && tries++ < 20) return setTimeout(go, 200); AudioManager.playOnce(id); };
    setTimeout(go, 400);
  }

  function playLetter(letter, onEnd) {
    AudioManager.playLearningAudio(G.letterAudio[letter]).then((ok) => onEnd && onEnd(ok));
  }

  // ---------- Geluidseffecten (zelf gegenereerd, geen gedownloade bestanden) ----------
  // Kleine natuurlijk klinkende toontjes via de Web Audio API: vogelachtig getjilp
  // bij een goed antwoord, een zachte "oeps" bij fout, en een klein vreugdedeuntje
  // bij het voltooien van een level. Nooit hard/schrikkerig.
  let actx = null;
  function audioCtx() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (actx.state === "suspended") actx.resume().catch(() => {});
    return actx;
  }
  function tone(ctx, t0, freq, dur, { type = "sine", gain = 0.18, glideTo = null } = {}) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // Witte ruis (eenmalig gemaakt, hergebruikt) — bouwsteen voor het vuurwerkgeluid.
  let noiseBuffer = null;
  function getNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
    return buf;
  }
  // Een korte "knal" — gefilterde ruis met een scherpe aanzet en snelle uitklank.
  function burst(ctx, t0, { freq = 1200, gain = 0.2, dur = 0.4 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }
  // Een oplopend "fluitje" — het omhoogschieten vóór de knal.
  function whistleUp(ctx, t0, dur) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(500, t0);
    osc.frequency.exponentialRampToValueAtTime(1900, t0 + dur);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.08, t0 + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  const sfx = {
    correct() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      const t0 = ctx.currentTime;
      // Twee korte, oplopende "vogel-tjilpjes".
      tone(ctx, t0, 1500, 0.09, { type: "sine", glideTo: 2100, gain: 0.15 });
      tone(ctx, t0 + 0.1, 1800, 0.11, { type: "sine", glideTo: 2500, gain: 0.15 });
    },
    wrong() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      const t0 = ctx.currentTime;
      // Zachte, dalende "boe" — geen hard/eng geluid.
      tone(ctx, t0, 330, 0.24, { type: "sine", glideTo: 220, gain: 0.12 });
    },
    levelComplete() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      const t0 = ctx.currentTime;
      [660, 880, 1100, 1320].forEach((f, i) => tone(ctx, t0 + i * 0.11, f, 0.22, { type: "triangle", gain: 0.14 }));
    },
    tap() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      tone(ctx, ctx.currentTime, 700, 0.05, { type: "sine", gain: 0.08 });
    },
    // Zachte waarschuwing dat de vraag-tijd bijna om is — geen hard/eng geluid.
    timeWarning() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      tone(ctx, ctx.currentTime, 900, 0.09, { type: "sine", gain: 0.09 });
    },
    // Vuurwerk bij het voltooien van een level: 3 keer omhoogschieten + knallen.
    fireworks() {
      if (!AudioManager.settings.sfxOn) return;
      const ctx = audioCtx(); if (!ctx) return;
      const t0 = ctx.currentTime;
      [0, 0.38, 0.74].forEach((offset, i) => {
        const lt = t0 + offset;
        whistleUp(ctx, lt, 0.22);
        burst(ctx, lt + 0.2, { freq: 900 + i * 500, gain: 0.22, dur: 0.4 });
      });
    },
  };

  // ---------- Persoonlijk leermaatje ----------
  // Het personage dat het kind zelf heeft samengesteld (character.js/character-data.js).
  // Reageert mee met wat er gebeurt. Bij fouten NOOIT verdrietig/teleurgesteld —
  // alleen "thinking" (nadenkend) → "encouraging" (bemoedigend), zoals gevraagd.
  const charCfg = () => activeProfile && Character.getConfig(activeProfile.id);
  let companionTimer;
  function companionMood(mood, holdMs) {
    const elc = document.getElementById("gCompanion");
    if (!elc) return;
    elc.innerHTML = Character.svg(charCfg(), mood);
    elc.className = "g-companion mood-" + mood;
    clearTimeout(companionTimer);
    if (holdMs) companionTimer = setTimeout(() => companionMood("idle"), holdMs);
  }
  function companionHtml(extraClass) {
    return `<div id="gCompanion" class="g-companion ${extraClass || ""}">${Character.svg(charCfg(), "idle")}</div>`;
  }

  // ---------- Scherm-elementen ----------
  const scr = {
    root: $("game"), profile: $("gProfile"), charCreate: $("gCharCreate"), map: $("gMap"),
    level: $("gLevel"), wardrobe: $("gWardrobe"), overview: $("gOverview"), complete: $("gComplete"),
  };

  function showScreen(name) {
    ["profile", "charCreate", "map", "level", "wardrobe", "overview"].forEach((k) => { scr[k].hidden = k !== name; });
  }

  // ---------- Profielscherm ----------
  let welcomedThisSession = false;
  function renderProfile() {
    const t = GT();
    document.documentElement.dir = t.dir;
    if (!welcomedThisSession) { welcomedThisSession = true; AudioManager.playInstruction("welcome"); }
    const list = profiles.all().filter((p) => p.account);
    scr.profile.innerHTML = `
      <div class="g-profile-head">
        <span></span>
        <div class="g-lang-pick" role="group" aria-label="Taal · Language · اللغة">
          <button type="button" data-l="ar" class="${glang() === "ar" ? "sel" : ""}">ع</button>
          <button type="button" data-l="nl" class="${glang() === "nl" ? "sel" : ""}">NL</button>
          <button type="button" data-l="en" class="${glang() === "en" ? "sel" : ""}">EN</button>
          <button type="button" data-l="tr" class="${glang() === "tr" ? "sel" : ""}">TR</button>
        </div>
      </div>
      <img class="g-logo" src="icons/icon-192.png" alt="Alif Ba">
      <h2 class="g-who">${t.who}</h2>
      <div class="g-profiles" id="gProfileList"></div>
      ${window.Account ? `<form id="gLoginForm" class="g-new-form g-login-form" autocomplete="on">
        <div class="g-login-head"><span class="g-login-ico" aria-hidden="true">🔑</span><div><b>${window.Account.t().login}</b><small>${window.Account.t().hint}</small></div></div>
        <input id="gLoginUser" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${window.Account.t().user}">
        <input id="gLoginPass" type="password" autocomplete="current-password" placeholder="${window.Account.t().pass}">
        <div id="gLoginMsg" class="g-login-msg" role="alert"></div>
        <button type="submit" class="g-cta">${window.Account.t().go}</button>
      </form>
      ${window.Account.isLoggedIn() ? "" : `<button type="button" id="gRegOpen" class="g-add g-reg-open">✨ ${window.Account.t().regOpen}</button>
      <form id="gRegForm" class="g-new-form g-login-form g-reg-form" autocomplete="off" hidden>
        <div class="g-login-head"><span class="g-login-ico" aria-hidden="true">🌟</span><div><b>${window.Account.t().regTitle}</b><small>${window.Account.t().regSub}</small></div></div>
        <input id="gRegName" maxlength="30" autocomplete="off" placeholder="${window.Account.t().regName}">
        <input id="gRegPass" type="password" autocomplete="new-password" placeholder="${window.Account.t().regPass}">
        <input id="gRegWebsite" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <label class="g-consent"><input id="gRegConsent" type="checkbox"> <span>${window.Account.t().regConsent}</span></label>
        <div id="gRegMsg" class="g-login-msg" role="alert"></div>
        <button type="submit" class="g-cta">${window.Account.t().regGo}</button>
        <button type="button" id="gRegCancel" class="g-add">${window.Account.t().regBack}</button>
      </form>`}
      ${window.Account.isLoggedIn() ? `<button id="gLogout" class="g-add">⎋ ${window.Account.t().logout} (${String(window.Account.current().name).replace(/[<>&"]/g, "")})</button>${window.Account.current().expired ? `<p class="g-login-msg">${window.Account.t().expired}</p>` : ""}` : ""}` : ""}
      <p class="g-admin-link"><a href="/beheer/">${window.Account.t().admin}</a></p>`;
    const listEl = $("gProfileList");
    list.forEach((p) => {
      const b = el("button", "g-profile-card", `<span class="g-avatar">${p.avatar}</span><span class="g-pname">${p.name}</span>`);
      b.onclick = () => { profiles.setActive(p.id); loadActive(); gohash("#/spel/kaart?intro"); };
      listEl.appendChild(b);
    });
    scr.profile.querySelectorAll(".g-lang-pick button").forEach((b) => (b.onclick = () => {
      store.set("lang", b.dataset.l);
      renderProfile();
    }));
    if (window.Account && /voorbeeld/.test(location.hash) && !window.Account.isLoggedIn()) {
      window.Account.previewFromSession().then((me) => { if (me) { loadActive(); gohash("#/"); } }).catch(() => {});
    }
    if (window.Account) {
      const lf = $("gLoginForm");
      lf.onsubmit = async (e) => {
        e.preventDefault();
        const msg = $("gLoginMsg"), btn = lf.querySelector("button[type=submit]");
        msg.textContent = window.Account.t().wait; btn.disabled = true;
        try {
          await window.Account.login($("gLoginUser").value, $("gLoginPass").value);
          loadActive();
          gohash("#/"); // na het inloggen eerst het welkomstscherm
        } catch (err) { msg.textContent = err.message; btn.disabled = false; }
      };
      // Zelf een account maken
      const ro = $("gRegOpen"), rf = $("gRegForm");
      if (ro && rf) {
        ro.onclick = () => { rf.hidden = false; ro.hidden = true; lf.hidden = true; $("gRegName").focus(); };
        $("gRegCancel").onclick = () => { rf.hidden = true; ro.hidden = false; lf.hidden = false; };
        rf.onsubmit = async (e) => {
          e.preventDefault();
          const A = window.Account, msg = $("gRegMsg"), btn = rf.querySelector("button[type=submit]");
          if ($("gRegName").value.trim().length < 2) { msg.textContent = A.t().regShort; return; }
          if (!$("gRegConsent").checked) { msg.textContent = A.t().regNeed; return; }
          msg.textContent = A.t().wait; btn.disabled = true;
          try {
            const r = await A.register($("gRegName").value, $("gRegPass").value, true, $("gRegWebsite").value);
            const esc = (x) => String(x).replace(/[<>&"]/g, "");
            rf.innerHTML = `<div class="g-login-head"><span class="g-login-ico" aria-hidden="true">🎉</span><div><b>${A.t().regDoneTitle}</b><small>${A.t().regDoneSub}</small></div></div>
              <div class="g-reg-card"><span>${A.t().regUser}</span><strong dir="ltr">${esc(r.username)}</strong><span>${A.t().regPassword}</span><strong dir="ltr">${r.password ? esc(r.password) : A.t().regOwn}</strong></div>
              <button type="button" id="gRegPlay" class="g-cta">${A.t().regPlay}</button>`;
            $("gRegPlay").onclick = () => { loadActive(); gohash("#/"); };
          } catch (err) { msg.textContent = err.message; btn.disabled = false; }
        };
      }
      const lo = $("gLogout");
      if (lo) lo.onclick = async () => {
        if (!confirm(window.Account.t().confirm)) return;
        await window.Account.logout(); loadActive(); renderProfile();
      };
    }
  }

  // ---------- Personage maken (onboarding-wizard) ----------
  // Een klein stappenplan met live preview: jongen/meisje → huidskleur (3) → kleur van je kleding →
  // (meisje) hijabkleur. Alles verder (accessoires, meer kleuren) koop je later in de kledingkast.
  const WT = {
    nl: { coins: "munten", buy: "Koop", none: "Geen", soon: (n) => `Over ${n} ${n === 1 ? "niveau" : "niveaus"}`, poor: (n) => `Nog ${n} munten nodig`, bought: "Gekocht!", tryHint: "Je past dit nu. Koop het om het te houden.", free: "Gratis" },
    en: { coins: "coins", buy: "Buy", none: "None", soon: (n) => `In ${n} ${n === 1 ? "level" : "levels"}`, poor: (n) => `${n} more coins needed`, bought: "Bought!", tryHint: "You're trying this on. Buy it to keep it.", free: "Free" },
    ar: { coins: "قطع", buy: "اشترِ", none: "بدون", soon: (n) => `بعد ${n} ${n === 1 ? "مستوى" : "مستويات"}`, poor: (n) => `تحتاج ${n} قطعة أخرى`, bought: "تم الشراء!", tryHint: "تجرّب هذا الآن. اشتره لتحتفظ به.", free: "مجاني" },
    tr: { coins: "jeton", buy: "Al", none: "Yok", soon: (n) => `${n} seviye sonra`, poor: (n) => `${n} jeton daha gerek`, bought: "Alındı!", tryHint: "Şimdi deniyorsun. Sahip olmak için satın al.", free: "Ücretsiz" },
  };
  const WTx = () => AF.deep(WT[glang()] || WT.nl);
  const swatchOf = (id) => (Character.itemById(id) || {}).swatch || "#ddd";

  function renderCharacterCreator() {
    let t = GT();
    document.documentElement.dir = t.dir;
    let step = 0;
    const tones = window.CHARACTER.skinTones;
    const choice = { type: null, skin: "medium", outfit: null, hijab: null };
    const confirmStep = () => (choice.type === "girl" ? 4 : 3);
    const isLastStep = () => step === confirmStep();
    const starterOf = (type, cat) => Character.itemsByCategory(type, cat).filter((i) => i.price === 0);

    const previewCfg = () => {
      const type = choice.type || "boy";
      return { type, skin: choice.skin, outfit: choice.outfit || (type === "girl" ? "dress_cream" : "thobe_cream"), hijab: choice.hijab || "hijab_pink" };
    };

    function renderStep() {
      t = GT(); document.documentElement.dir = t.dir; // taal kan hier gewijzigd worden
      const langPick = `<div class="g-profile-head cc-lang"><span></span><div class="g-lang-pick" role="group" aria-label="Taal · Language · اللغة">
          ${[["ar", "ع"], ["nl", "NL"], ["en", "EN"], ["tr", "TR"]].map(([l, lab]) => `<button type="button" data-l="${l}" class="${glang() === l ? "sel" : ""}">${lab}</button>`).join("")}</div></div>`;
      const preview = `<div class="cc-preview cc-preview-big">${Character.svg(previewCfg(), step === 0 ? "wave" : "happy")}</div>`;
      let body = "";
      if (step === 0) {
        body = `
          <h2>${t.chooseGender}</h2>
          <div class="cc-choices cc-choices-2">
            <button type="button" class="cc-pick ${choice.type === "boy" ? "sel" : ""}" data-v="boy">🧑</button>
            <button type="button" class="cc-pick ${choice.type === "girl" ? "sel" : ""}" data-v="girl">👧</button>
          </div>
          <div class="cc-labels"><span>${t.boy}</span><span>${t.girl}</span></div>`;
      } else if (step === 1) {
        body = `
          <h2>${t.chooseSkin}</h2>
          <div class="cc-choices cc-swatches">
            ${tones.map((s) => `<button type="button" class="cc-swatch ${s.id === choice.skin ? "sel" : ""}" data-v="${s.id}" style="background:${s.swatch}"></button>`).join("")}
          </div>`;
      } else if (step === 2) {
        body = `
          <h2>${t.chooseOutfit}</h2>
          <div class="cc-choices cc-outfits">
            ${starterOf(choice.type, "outfit").map((i) => `<button type="button" class="cc-swatch ${i.id === choice.outfit ? "sel" : ""}" data-v="${i.id}" style="background:${i.swatch}"></button>`).join("")}
          </div>`;
      } else if (step === 3 && choice.type === "girl") {
        body = `
          <h2>${t.chooseHijab}</h2>
          <div class="cc-choices cc-outfits">
            ${starterOf("girl", "hijab").map((i) => `<button type="button" class="cc-swatch ${i.id === choice.hijab ? "sel" : ""}" data-v="${i.id}" style="background:${i.swatch}"></button>`).join("")}
          </div>`;
      } else {
        body = `<h2>${t.meetCharacter}</h2>`;
      }
      scr.charCreate.innerHTML = `
        ${langPick}
        <div class="cc-wrap">
          ${preview}
          ${body}
          <button type="button" id="ccNext" class="g-cta" ${canAdvance() ? "" : "disabled"}>${isLastStep() ? t.charStart : t.charContinue} →</button>
        </div>`;
      scr.charCreate.querySelectorAll(".g-lang-pick button").forEach((b) => (b.onclick = () => { store.set("lang", b.dataset.l); renderStep(); }));
      scr.charCreate.querySelectorAll(".cc-pick, .cc-swatch").forEach((b) => (b.onclick = () => {
        const v = b.dataset.v;
        if (step === 0) { choice.type = v; choice.outfit = null; choice.hijab = null; }
        else if (step === 1) choice.skin = v;
        else if (step === 2) choice.outfit = v;
        else if (step === 3) choice.hijab = v;
        renderStep();
      }));
      $("ccNext").onclick = () => {
        if (!canAdvance()) return;
        sfx.tap();
        if (isLastStep()) return finish();
        step++;
        if (step === 2 && !choice.outfit) choice.outfit = starterOf(choice.type, "outfit")[0].id;
        if (step === 3 && choice.type === "girl" && !choice.hijab) choice.hijab = starterOf("girl", "hijab")[0].id;
        renderStep();
      };
    }
    function canAdvance() {
      if (step === 0) return !!choice.type;
      return true;
    }
    function finish() {
      Character.createConfig(activeProfile.id, choice.type, choice);
      gohash("#/spel/kaart?intro");
    }
    renderStep();
  }

  // ---------- Kledingkast + winkel ----------
  // Items gratis aan (startkleuren) of gekocht met munten. Nieuwe voorraad komt elke ~3 voltooide niveaus
  // in de winkel (item.shelf). Een item dat nog niet van jou is kun je eerst "passen" (preview) en daarna kopen.
  function renderWardrobe() {
    const t = GT(), w = WTx(), pid = activeProfile.id;
    document.documentElement.dir = t.dir;
    let cfg = Character.getConfig(pid);
    let cats = Character.categoriesFor(cfg.type);
    let activeCat = "outfit";
    let tryItem = null;           // item dat je past maar nog niet bezit
    let mood = "wave", moodTimer = null;
    const REMOVABLE = ["head", "face", "neck", "necklace", "bracelet", "hand", "back", "pet"];

    function setMood(m, ms) {
      mood = m; clearTimeout(moodTimer);
      if (ms) moodTimer = setTimeout(() => { mood = "wave"; if (active()) render(); }, ms);
    }
    const active = () => !scr.wardrobe.hidden;

    function cardFor(i, owned, equipped) {
      const onShelf = Character.onShelf(pid, i);
      const state = owned ? "owned" : onShelf ? "shop" : "later";
      const coins = Character.coins(pid);
      const visual = i.icon ? `<span class="wd-icon">${i.icon}</span>` : `<span class="wd-dot" style="background:${i.swatch}"></span>`;
      const foot = owned ? (equipped ? `<span class="wd-tag on">✓</span>` : "")
        : onShelf ? `<span class="wd-price ${coins >= i.price ? "" : "poor"}">🪙 ${i.price}</span>`
        : `<span class="wd-later">🔒 ${w.soon(Character.levelsUntil(pid, i))}</span>`;
      return `<button type="button" class="wd-item ${state} ${equipped ? "equipped" : ""} ${tryItem && tryItem.id === i.id ? "trying" : ""}" data-id="${i.id}" data-s="${state}">
        ${visual}<span class="wd-label">${gsub(i.label)}</span>${foot}</button>`;
    }

    function render() {
      const owned = Character.getUnlocked(pid), coins = Character.coins(pid);
      const prevCfg = tryItem ? { ...cfg, [tryItem.category]: tryItem.id } : cfg;
      const tabs = cats.map((c) => `<button type="button" class="wardrobe-tab ${c.id === activeCat ? "sel" : ""}" data-c="${c.id}"><span>${(c.icons && c.icons[cfg.type]) || c.icon}</span> ${gsub(c.label)}</button>`).join("");
      let grid = "";
      if (activeCat === "skin") {
        grid = window.CHARACTER.skinTones.map((s) => `<button type="button" class="wd-item owned ${cfg.skin === s.id ? "equipped" : ""}" data-skin="${s.id}"><span class="wd-dot" style="background:${s.swatch}"></span>${cfg.skin === s.id ? `<span class="wd-tag on">✓</span>` : ""}</button>`).join("");
      } else {
        const items = Character.shopItems(pid, activeCat).slice().sort((a, b) => (owned.includes(a.id) || a.price === 0 ? 0 : 1) - (owned.includes(b.id) || b.price === 0 ? 0 : 1) || a.shelf - b.shelf);
        const none = REMOVABLE.includes(activeCat) ? `<button type="button" class="wd-item owned ${cfg[activeCat] ? "" : "equipped"}" data-none="1"><span class="wd-icon">✕</span><span class="wd-label">${w.none}</span>${cfg[activeCat] ? "" : `<span class="wd-tag on">✓</span>`}</button>` : "";
        grid = none + items.map((i) => cardFor(i, owned.includes(i.id) || i.price === 0, cfg[activeCat] === i.id)).join("");
      }
      const bar = tryItem ? `<div class="wd-bar"><span class="wd-bar-txt">${gsub(tryItem.label)} · ${w.tryHint}</span>
        <button type="button" id="wdBuy" class="g-cta wd-buy" ${coins >= tryItem.price ? "" : "disabled"}>${w.buy} · 🪙 ${tryItem.price}</button>
        ${coins >= tryItem.price ? "" : `<span class="wd-poor">${w.poor(tryItem.price - coins)}</span>`}</div>` : "";
      scr.wardrobe.innerHTML = `
        <div class="g-profile-head">
          <a href="#/spel/wereld/letter_oasis" class="g-back-book">←</a>
          <h2 class="g-who" style="margin:0;font-size:18px;">${t.wardrobeTitle}</h2>
          ${PV() ? `<button type="button" id="wdGender" class="wd-gender" aria-label="${cfg.type === "girl" ? "👦" : "👧"}">${cfg.type === "girl" ? "👧 → 👦" : "👦 → 👧"}</button>` : ""}
          <span class="wd-coins">🪙 ${coins}</span>
        </div>
        <div class="cc-preview cc-preview-wardrobe wd-preview">${Character.svg(prevCfg, mood)}</div>
        ${bar}
        <div class="wardrobe-tabs">${tabs}</div>
        <div class="wd-grid">${grid}</div>`;
      scr.wardrobe.querySelectorAll(".wardrobe-tab").forEach((b) => (b.onclick = () => { activeCat = b.dataset.c; tryItem = null; render(); }));
      scr.wardrobe.querySelectorAll("[data-skin]").forEach((b) => (b.onclick = () => { cfg = Character.saveConfig(pid, { skin: b.dataset.skin }); tryItem = null; sfx.tap(); setMood("happy", 1600); render(); }));
      scr.wardrobe.querySelectorAll("[data-none]").forEach((b) => (b.onclick = () => { cfg = Character.saveConfig(pid, { [activeCat]: null }); tryItem = null; sfx.tap(); render(); }));
      scr.wardrobe.querySelectorAll(".wd-item[data-id]").forEach((b) => (b.onclick = () => {
        const it = Character.itemById(b.dataset.id), st = b.dataset.s;
        if (st === "owned") { cfg = Character.saveConfig(pid, { [it.category]: it.id }); tryItem = null; sfx.tap(); setMood("happy", 1600); render(); }
        else if (st === "shop") { tryItem = it; sfx.tap(); setMood("happy", 1600); render(); }
        else { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); }
      }));
      // Docent-voorbeeld: wissel tussen jongen en meisje om beide kledingkasten te kunnen bekijken.
      const gb = $("wdGender");
      if (gb) gb.onclick = () => {
        cfg = Character.saveConfig(pid, { type: cfg.type === "girl" ? "boy" : "girl" });
        cats = Character.categoriesFor(cfg.type); if (!cats.some((x) => x.id === activeCat)) activeCat = "outfit";
        tryItem = null; sfx.tap(); render();
      };
      const buy = $("wdBuy");
      if (buy) buy.onclick = () => {
        const r = Character.buy(pid, tryItem.id);
        if (!r.ok) return;
        cfg = Character.saveConfig(pid, { [tryItem.category]: tryItem.id });
        tryItem = null; sfx.fireworks(); setMood("celebrate", 2200); render();
      };
    }
    render();
  }

  // ---------- Werelkaart ----------
  // ---------- Werelkaart: geïllustreerd, kronkelend avonturenpad ----------
  // Layout-geometrie (in dezelfde eenheden als de SVG-viewBox, dus 0-100 breed).
  const MAP_ROWH = 236, MAP_TOP = 140, MAP_BOT = 190, MAP_AMP = 27;
  const nodeX = (i) => 50 + Math.sin(i * 1.05 + 0.4) * MAP_AMP;
  const nodeY = (i) => MAP_TOP + i * MAP_ROWH;

  // ---------- Letter Oase: knopen volgen het echte pad uit de illustratie ----------
  // Handmatig opgemeten in assets/worlds/oasis/background.jpg (1024×1536,
  // dezelfde afbeelding als de "zonder letters"-bronillustratie): voor elk
  // van de 10 levels de positie van het bijbehorende rondje in die
  // afbeelding, van start (onder) naar boven. x = pixels vanaf links,
  // yFromBottom = pixels vanaf de ONDERKANT van de afbeelding — die twee
  // laatste (8/9) vielen buiten de aangeleverde knoppen en zijn een
  // voorzichtige verlenging van het pad richting de moskee-ingang.
  const OASIS_IMG_W = 1024, OASIS_IMG_H = 1536;
  const OASIS_PATH = [
    { x: 410, yFromBottom: 286 },
    { x: 695, yFromBottom: 516 },
    { x: 630, yFromBottom: 646 },
    { x: 690, yFromBottom: 791 },
    { x: 760, yFromBottom: 926 },
    { x: 720, yFromBottom: 1036 },
    { x: 785, yFromBottom: 1146 },
    { x: 825, yFromBottom: 1246 },
    { x: 700, yFromBottom: 1336 },
    { x: 600, yFromBottom: 1406 },
  ];
  // sceneWpx = de daadwerkelijk gerenderde breedte van .g-scene (zelfde
  // breedte waarop de achtergrondillustratie met width:100% wordt getoond),
  // zodat de knoop-coördinaten exact meeschalen met de afbeelding eronder.
  // ---------- Brede wereldkaarten (camera/viewport-aanpak) ----------
  // Aangeleverde landschap-illustraties (1672x941) voor Letter Oase en
  // Lettertuin — vervangen de staande achtergrond met een "WorldMapStage":
  // de wereld leeft in zijn EIGEN pixelruimte (WIDE_MAP_W x WIDE_MAP_H),
  // en een viewport toont daar een uitsnede van, gecentreerd op het
  // huidige level. Zo ontstaat nooit lege ruimte (de wereld wordt altijd
  // minstens zo groot als de viewport geschaald) en blijven achtergrond,
  // pad, knopen en personage in exact dezelfde coördinaten (fracties 0-1
  // van de wereldafbeelding) — geen aparte %-gebaseerde knop-plaatsing
  // die los van de achtergrond kan raken.
  // De knoop-posities volgen het geschilderde pad in elke illustratie
  // (opgemeten); de eventuele ingebakken letters/sloten in de illustraties
  // zelf zijn alleen sfeerbeeld, nooit de echte interactieve elementen.
  const WIDE_MAP_W = 1672, WIDE_MAP_H = 941; // standaard; per kaart te overschrijven met w/h
  const WIDE_MAPS = {
    letter_oasis: {
      bg: "assets/worlds/oasis/map-wide.jpg",
      w: 1619, h: 971,
      path: [
        { x: 0.0927, y: 0.7137 }, { x: 0.1606, y: 0.5952 }, { x: 0.2421, y: 0.4923 },
        { x: 0.3243, y: 0.4243 }, { x: 0.5961, y: 0.5170 }, { x: 0.7214, y: 0.4490 },
        { x: 0.8141, y: 0.3913 }, { x: 0.8876, y: 0.3470 }, { x: 0.9302, y: 0.2472 },
      ],
    },
    // Wereld 2 (Bloemenvallei): de negen ronde stenen op het geschilderde pad, van onder-links naar de poort rechtsboven.
    flowers_valley: {
      bg: "assets/worlds/flowers/map-wide.jpg",
      w: 1619, h: 971,
      path: [
        { x: 0.1464, y: 0.8424 }, { x: 0.1921, y: 0.4840 }, { x: 0.3873, y: 0.5561 },
        { x: 0.6776, y: 0.6560 }, { x: 0.7572, y: 0.5458 }, { x: 0.8153, y: 0.4449 },
        { x: 0.8289, y: 0.3059 }, { x: 0.8314, y: 0.2286 }, { x: 0.8968, y: 0.1885 },
      ],
    },
    // Wereld 3 (de lange rivier): de veertien gouden sokkels langs het pad, over de brug naar de berg rechtsboven.
    river_long: {
      bg: "assets/worlds/river/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.3822, y: 0.6670 }, { x: 0.3223, y: 0.6172 }, { x: 0.2747, y: 0.5762 },
        { x: 0.2096, y: 0.5615 }, { x: 0.3125, y: 0.5273 }, { x: 0.3997, y: 0.4834 },
        { x: 0.4444, y: 0.4550 }, { x: 0.4878, y: 0.4209 }, { x: 0.5921, y: 0.5367 }, { x: 0.6348, y: 0.5400 },
        { x: 0.7012, y: 0.4932 }, { x: 0.7270, y: 0.4370 }, { x: 0.7677, y: 0.3967 },
        { x: 0.7832, y: 0.3613 },
      ],
    },
    // Wereld 4 (Echo-bergen): de twaalf gouden sokkels, van de poort linksboven naar beneden, over de brug en omhoog naar het kasteel rechts.
    echo_mountains: {
      bg: "assets/worlds/mountains/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.4089, y: 0.3389 }, { x: 0.3802, y: 0.3662 }, { x: 0.3880, y: 0.4053 },
        { x: 0.3978, y: 0.4473 }, { x: 0.2376, y: 0.5146 }, { x: 0.2324, y: 0.5713 },
        { x: 0.6185, y: 0.6885 }, { x: 0.7174, y: 0.6152 }, { x: 0.7513, y: 0.5518 },
        { x: 0.7891, y: 0.5127 }, { x: 0.8242, y: 0.4736 }, { x: 0.7826, y: 0.3984 },
      ],
    },
    // Wereld 5 (Lichtstad): de tien gouden sokkels, van linksonder omhoog langs de waterval en de fontein naar het paleis.
    light_city: {
      bg: "assets/worlds/light/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.5100, y: 0.7666 }, { x: 0.2813, y: 0.6563 }, { x: 0.1992, y: 0.5986 }, { x: 0.3779, y: 0.4053 },
        { x: 0.4310, y: 0.4785 }, { x: 0.4876, y: 0.5107 }, { x: 0.4922, y: 0.5566 }, { x: 0.7155, y: 0.4570 },
        { x: 0.6803, y: 0.3828 }, { x: 0.6061, y: 0.3223 },
      ],
    },
    // Wereld 6 (Mistbos): de zeven gouden sokkels, van de molen onderaan naar rechts, via de bruggen naar de boomhut.
    forest_mist: {
      bg: "assets/worlds/forest/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.3958, y: 0.6836 }, { x: 0.6940, y: 0.5498 }, { x: 0.8620, y: 0.5146 }, { x: 0.7982, y: 0.3516 },
        { x: 0.4153, y: 0.4434 }, { x: 0.3288, y: 0.3535 }, { x: 0.4336, y: 0.2305 },
      ],
    },
    // Wereld 7 (Sterrenhemel): de zeven gouden sokkels, van het kasteel bovenaan naar de kamelen links, via de bruggen naar de poort rechts.
    star_sky: {
      bg: "assets/worlds/stars/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.5566, y: 0.3887 }, { x: 0.3581, y: 0.4590 }, { x: 0.3275, y: 0.5176 }, { x: 0.3932, y: 0.5693 },
        { x: 0.6471, y: 0.6738 }, { x: 0.7767, y: 0.6563 }, { x: 0.8529, y: 0.5840 },
      ],
    },
    // Wereld 8 (Zon- en maaneiland): de negen gouden sokkels, van links naar beneden, rechts omhoog en naar het paleis.
    sunmoon_isle: {
      bg: "assets/worlds/sunmoon/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.2031, y: 0.5518 }, { x: 0.2799, y: 0.6299 }, { x: 0.6152, y: 0.7471 }, { x: 0.6999, y: 0.6953 },
        { x: 0.8314, y: 0.5547 }, { x: 0.6641, y: 0.4688 }, { x: 0.5729, y: 0.3809 }, { x: 0.5391, y: 0.3369 }, { x: 0.5078, y: 0.3174 },
      ],
    },
    // Wereld 9 (Koranbibliotheek): de zes gouden sokkels, van de trap onderaan via de zijpaviljoens naar het lichtpaleis.
    quran_library: {
      bg: "assets/worlds/library/map-wide.jpg",
      w: 1536, h: 1024,
      path: [
        { x: 0.4915, y: 0.6719 }, { x: 0.5013, y: 0.5352 }, { x: 0.1953, y: 0.4473 }, { x: 0.8060, y: 0.4473 },
        { x: 0.5000, y: 0.4375 }, { x: 0.5013, y: 0.3662 },
      ],
    },
  };

  const oasisScale = (sceneWpx) => sceneWpx / OASIS_IMG_W;
  const oasisNodeX = (i) => (OASIS_PATH[i].x / OASIS_IMG_W) * 100;
  const oasisNodeY = (i, sceneH, sceneWpx) => sceneH - OASIS_PATH[i].yFromBottom * oasisScale(sceneWpx);
  // Kleine marge boven de afbeelding (lucht boven level 10) — bewust veel
  // kleiner dan de generieke MAP_TOP, anders ontstaat er een kaal
  // verlopen-kleur vlak boven de illustratie voordat die begint.
  const OASIS_TOP_PAD = 36;
  const oasisSceneH = (sceneWpx) => OASIS_IMG_H * oasisScale(sceneWpx) + OASIS_TOP_PAD;

  function smoothPath(pts) {
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      d += ` Q ${p0.x} ${p0.y} ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    d += ` T ${last.x} ${last.y}`;
    return d;
  }

  // Kleine, herbruikbare SVG-decoraties (geen foto's, geen emoji als hoofdstijl).
  const ICON = {
    palm: `<svg viewBox="0 0 60 80"><path d="M30 80V40" stroke="#6b4a26" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g fill="#3f6b3a"><path d="M30 40C18 30 6 32 2 24 14 20 24 26 30 40Z"/><path d="M30 40C42 30 54 32 58 24 46 20 36 26 30 40Z"/>
      <path d="M30 40C22 26 22 14 14 8 24 6 32 18 30 40Z"/><path d="M30 40C38 26 38 14 46 8 36 6 28 18 30 40Z"/>
      <path d="M30 40C30 24 30 12 30 4 22 10 24 26 30 40Z"/></g></svg>`,
    dune: `<svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 60V30C40 5 80 45 130 22 160 10 180 25 200 18V60Z" fill="currentColor"/></svg>`,
    cloud: `<svg viewBox="0 0 80 40"><path d="M14 32C4 32 0 25 6 19 4 10 16 4 24 10 30 2 46 4 48 14 58 12 64 22 56 29 58 34 52 38 46 36H14Z" fill="#fff" opacity=".8"/></svg>`,
    star: `<svg viewBox="0 0 20 20"><path d="M10 0l2.4 7.2H20l-6 4.4 2.3 7.4L10 14.6 3.7 19l2.3-7.4-6-4.4h7.6z" fill="#ffe08a"/></svg>`,
    lantern: `<svg viewBox="0 0 30 46"><path d="M9 6h12l-3-6H12z" fill="#8a6218"/><rect x="6" y="6" width="18" height="26" rx="6" fill="#f2b23c"/>
      <rect x="10" y="12" width="10" height="14" rx="3" fill="#fff4d6" opacity=".85"/><path d="M12 32h6v4h-6z" fill="#8a6218"/>
      <path d="M9 40h12" stroke="#8a6218" stroke-width="3" stroke-linecap="round"/></svg>`,
    arch: `<svg viewBox="0 0 60 70"><path d="M4 70V34C4 14 14 4 30 4S56 14 56 34V70" fill="none" stroke="#c99a3c" stroke-width="4"/>
      <path d="M4 70V34C4 14 14 4 30 4S56 14 56 34V70" fill="#fff8e3" opacity=".18"/></svg>`,
    water: `<svg viewBox="0 0 160 50"><ellipse cx="80" cy="25" rx="78" ry="22" fill="#3f8f8a"/><ellipse cx="80" cy="20" rx="60" ry="14" fill="#5bb9b3" opacity=".7"/></svg>`,
    bush: `<svg viewBox="0 0 40 26"><g fill="#4c7a3f"><circle cx="10" cy="16" r="10"/><circle cx="24" cy="12" r="12"/><circle cx="34" cy="18" r="8"/></g></svg>`,
    rock: `<svg viewBox="0 0 50 26"><path d="M2 26 8 10 20 4 34 8 48 26Z" fill="#a89380"/></svg>`,
    chest: `<svg viewBox="0 0 48 40"><rect x="4" y="16" width="40" height="22" rx="4" fill="#c99a3c"/><rect x="4" y="16" width="40" height="8" fill="#8a6218"/>
      <path d="M4 18C4 8 44 8 44 18" fill="none" stroke="#8a6218" stroke-width="4"/><circle cx="24" cy="27" r="3" fill="#5c3c17"/></svg>`,
    gate: `<svg viewBox="0 0 160 140"><path d="M10 140V60C10 20 40 4 80 4S150 20 150 60V140" fill="#fff8e3" stroke="#c99a3c" stroke-width="5"/>
      <path d="M35 140V70C35 40 55 26 80 26S125 40 125 70V140" fill="none" stroke="#c99a3c" stroke-width="4"/>
      <circle cx="80" cy="20" r="7" fill="#ffe08a"/></svg>`,
    flower: `<svg viewBox="0 0 40 60"><path d="M20 60V30" stroke="#4c7a3f" stroke-width="4" stroke-linecap="round" fill="none"/>
      <g fill="#e98fb0"><circle cx="20" cy="12" r="7"/><circle cx="10" cy="18" r="7"/><circle cx="30" cy="18" r="7"/>
      <circle cx="13" cy="27" r="7"/><circle cx="27" cy="27" r="7"/></g><circle cx="20" cy="20" r="6" fill="#f2c94c"/></svg>`,
  };
  const deco = (icon, cls, style) => `<div class="g-deco ${cls || ""}" style="${style}">${ICON[icon]}</div>`;

  // Decoratie per 'zone': begin van de woestijn → oase → verte → finale.
  function zoneDecorations(i, x, y, theme) {
    const items = [];
    const far = x < 50 ? "right" : "left"; // decoratie aan de andere kant van het pad
    const near = x < 50 ? "left" : "right";
    const garden = theme === "garden";
    const duneColor = garden ? "#c9d98a" : "#e7c98a";
    const duneColor2 = garden ? "#b9cf78" : "#d9c48f";
    const waterColor = garden ? "#5bb9b3" : "#3f8f8a";
    const filler = () => (garden ? deco("flower", "g-deco-sm", `top:${y - 45}px;${near}:20%`) : "");
    // Scène A (1-3): begin van de reis — duinen, enkele planten, eerste palmboom.
    if (i === 0) items.push(deco("dune", "g-deco-dune", `top:${y - 60}px;left:0;width:100%;color:${duneColor}`));
    if (i === 1) items.push(deco("bush", "g-deco-sm", `top:${y - 60}px;${far}:8%`), deco("rock", "g-deco-sm", `top:${y + 70}px;${near}:4%`), filler());
    if (i === 2) items.push(deco("palm", "g-deco-lg", `top:${y - 150}px;${far}:6%`), deco("bush", "g-deco-xs", `top:${y + 40}px;${far}:22%`));
    // Scène B (4-7): de oase/vijver — groter water, meerdere planten, rustpaviljoen bij het checkpoint.
    if (i === 3) items.push(deco("rock", "g-deco-md", `top:${y - 50}px;${far}:10%`), deco("lantern", "g-deco-md sway", `top:${y - 110}px;${near}:16%`), filler());
    if (i === 4) items.push(
      deco("water", "g-deco-oasis", `top:${y + 60}px;left:50%;transform:translateX(-50%);color:${waterColor}`),
      deco(garden ? "flower" : "palm", "g-deco-xl", `top:${y - 30}px;left:2%`),
      deco(garden ? "flower" : "palm", "g-deco-lg", `top:${y + 10}px;right:4%`)
    );
    if (i === 5) items.push(deco("dune", "g-deco-dune", `top:${y - 40}px;left:0;width:100%;color:${duneColor2}`), deco("arch", "g-deco-lg", `top:${y - 190}px;${far}:4%`));
    if (i === 6) items.push(deco("lantern", "g-deco-md sway", `top:${y - 120}px;${far}:14%`), deco("star", "g-deco-sm twinkle", `top:${y - 190}px;${near}:22%`), deco("bush", "g-deco-sm", `top:${y + 60}px;${near}:8%`));
    // Scène C (8-10): de bestemming — rijker groen, sterren, de poort komt in zicht.
    if (i === 7) items.push(deco("palm", "g-deco-lg", `top:${y - 150}px;${near}:14%`), deco("lantern", "g-deco-sm sway", `top:${y - 60}px;${far}:10%`), filler());
    if (i === 8) items.push(
      deco("star", "g-deco-sm twinkle", `top:${y - 160}px;left:16%`),
      deco("star", "g-deco-xs twinkle", `top:${y - 210}px;right:20%`),
      deco("lantern", "g-deco-md sway", `top:${y - 90}px;${far}:8%`),
      deco("palm", "g-deco-md", `top:${y - 40}px;${near}:10%`)
    );
    return items.join("");
  }

  function nodeInner(t, lv, unlocked, current, stars) {
    const bigLetter = lv.letters.length === 1 ? lv.letters[0] : null;
    const content = bigLetter
      ? `<span class="g-node-letter" lang="ar">${bigLetter}</span>`
      : `<span class="g-node-n-big">${lv.n}</span>`;
    if (!unlocked) return `${content}<span class="g-node-lock">🔒</span>`;
    return `
      ${content}
      ${lv.challenge ? `<span class="g-node-trophy">🏆</span>` : ""}
      ${current ? `<span class="g-node-pulse" aria-hidden="true"></span><span class="g-node-sparkle">✨</span>` : ""}`;
  }

  // Wereld 1 heeft per level een keuzescherm met spelletjes; wereld 2 en verder gaat direct naar de vragen.
  const levelHref = (world, n) => `#/spel/niveau/${world.id}/${n}`; // keuzescherm: de vragen of een van de spelletjes

  function renderMap(worldId) {
    const t = GT();
    document.documentElement.dir = t.dir;
    const world = G.worlds.find((w) => w.id === worldId) || G.worlds[0];
    const levels = world.levels;
    const doneCount = levels.filter((lv) => state.levels[levelId(world, lv)]).length;
    const currentIdx = Math.min(doneCount, levels.length - 1);
    const totalStars = Object.values(state.levels).reduce((s, l) => s + (l.stars || 0), 0);
    const cpId = `${world.id}_cp5`;
    const cpClaimed = (state.checkpoints || []).includes(cpId);
    const cpUnlocked = !!levels[4] && !!state.levels[levelId(world, levels[4])];

    if (WIDE_MAPS[world.id] && WIDE_MAPS[world.id].path.length === levels.length) {
      return renderWideMap(world, levels, doneCount, currentIdx, totalStars, cpId, cpClaimed, cpUnlocked, t);
    }

    // Coördinaten van elk level + eventueel het checkpoint (tussen level 5 en 6).
    // Wereld 1 (Letter Oase) heeft een echte illustratie met een getekend
    // pad (assets/worlds/oasis/background.jpg) — daar volgen de knopen de
    // exacte, opgemeten pixelposities uit die afbeelding i.p.v. het
    // generieke golf-patroon, en wordt de scène-hoogte afgeleid van de
    // afbeelding zelf (op volle breedte getoond) in plaats van een vast
    // aantal pixels per level.
    const isOasisPath = world.id === "letter_oasis" && levels.length === OASIS_PATH.length;
    // scr.map is de al-bestaande, correct gepositioneerde containerdiv —
    // document.documentElement.clientWidth gaf hier soms de volledige
    // vensterbreedte i.p.v. de werkelijke (max-width: 980px) scènebreedte.
    const sceneWpx = Math.min(scr.map.clientWidth || 390, 980);
    const sceneH = isOasisPath ? oasisSceneH(sceneWpx) : MAP_TOP + (levels.length - 1) * MAP_ROWH + MAP_BOT;
    const getX = isOasisPath ? oasisNodeX : nodeX;
    const getY = isOasisPath ? (i) => oasisNodeY(i, sceneH, sceneWpx) : nodeY;
    const pts = levels.map((lv, i) => ({ x: getX(i), y: getY(i), lv, i }));
    const cpPoint = isOasisPath
      ? { x: (getX(4) + getX(5)) / 2, y: (getY(4) + getY(5)) / 2 }
      : { x: nodeX(4.5), y: (nodeY(4) + nodeY(5)) / 2 };
    const pathPts = [...pts.slice(0, 5).map((p) => ({ x: p.x, y: p.y })), cpPoint, ...pts.slice(5).map((p) => ({ x: p.x, y: p.y }))];
    // Kleine "stapstenen" tussen de knopen, verdeeld over elk padsegment (rechte interpolatie volstaat visueel).
    const stones = [];
    for (let i = 0; i < pathPts.length - 1; i++) {
      const a = pathPts[i], b = pathPts[i + 1];
      for (let s = 1; s <= 3; s++) {
        const f = s / 4;
        stones.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
      }
    }

    scr.map.innerHTML = `
      <div class="g-map-head g-theme-${world.theme}">
        <button id="gSwitchProfile" class="g-icon-btn" aria-label="${t.switchProfile}">${activeProfile.avatar}</button>
        <div class="g-map-title">
          <span class="g-map-ar" lang="ar" dir="rtl">${world.title.ar}</span>
          <span class="g-map-sub">${gsub(world.subtitle)}</span>
        </div>
        <div class="g-stats">
          <span>${t.levelsProgress(doneCount, levels.length)}</span>
          <span>⭐ ${totalStars} · 🪙 ${state.coins}</span>
        </div>
        ${world.id === "letter_oasis" ? `<a href="#/gamestage/games" class="g-icon-btn" aria-label="Minigames">🎯</a>` : ""}
        <a href="#/spel/kaart" class="g-icon-btn" aria-label="Kaart">🗺️</a>
        <a href="#/spel/kledingkast" class="g-icon-btn" aria-label="${t.openWardrobe}">👕</a>
      </div>
      <div class="g-scene-wrap" data-theme="${world.theme}">
        ${!isOasisPath ? `<img class="g-scene-bg" src="assets/worlds/${world.theme}/background.webp" alt="" aria-hidden="true"
          data-fallbacks="assets/worlds/${world.theme}/background.png|assets/worlds/${world.theme}/background.jpg" data-idx="0"
          onerror="const l=(this.dataset.fallbacks||'').split('|').filter(Boolean);const i=+this.dataset.idx;if(i&lt;l.length){this.dataset.idx=i+1;this.src=l[i];}else{this.remove();}"
          onload="this.classList.add('loaded')" />` : ""}
        <div class="g-scene" id="gScene" style="height:${sceneH}px">
          ${isOasisPath ? `<img class="g-scene-bg g-scene-bg--aligned" src="assets/worlds/${world.theme}/background.webp" alt="" aria-hidden="true"
            data-fallbacks="assets/worlds/${world.theme}/background.png|assets/worlds/${world.theme}/background.jpg" data-idx="0"
            onerror="const l=(this.dataset.fallbacks||'').split('|').filter(Boolean);const i=+this.dataset.idx;if(i&lt;l.length){this.dataset.idx=i+1;this.src=l[i];}else{this.remove();}"
            onload="this.classList.add('loaded')" />` : ""}
          ${!isOasisPath ? `<svg class="g-route" viewBox="0 0 100 ${sceneH}" preserveAspectRatio="none" aria-hidden="true">
            <path d="${smoothPath(pathPts)}" class="g-route-line" />
            <path d="${smoothPath(pathPts)}" class="g-route-line-inner" />
          </svg>
          ${stones.map((s) => `<div class="g-stone" style="left:${s.x}%; top:${s.y}px"></div>`).join("")}
          <div class="g-cloud g-cloud-a">${ICON.cloud}</div>
          <div class="g-cloud g-cloud-b">${ICON.cloud}</div>
          ${pts.map((p) => zoneDecorations(p.i, p.x, p.y, world.theme)).join("")}
          <div class="g-gate" style="top:${sceneH - 40}px">${ICON.gate}</div>` : ""}

          <div class="g-map-character" style="left:${pts[currentIdx].x}%; top:${pts[currentIdx].y - 6}px">
            ${Character.svg(Character.getConfig(activeProfile.id), "wave")}
          </div>

          <button class="g-cp ${cpUnlocked ? "" : "locked"} ${cpClaimed ? "done" : ""}" id="gCheckpoint"
            style="left:${cpPoint.x}%; top:${cpPoint.y}px" ${cpUnlocked && !cpClaimed ? "" : "disabled"}
            aria-label="${t.checkpointTitle}">
            ${cpClaimed ? "✅" : cpUnlocked ? ICON.chest : "🔒"}
          </button>

          ${pts.map((p) => {
            const unlocked = isLevelUnlocked(world, p.i);
            const stars = levelStars(world, p.lv);
            const isCurrent = unlocked && p.i === currentIdx && stars === 0;
            const label = gsub(p.lv.title);
            return `
            <div class="g-node2 ${p.i % 2 ? "side-r" : "side-l"} ${p.lv.challenge ? "is-challenge" : ""} ${isOasisPath ? "g-node2--aligned" : ""}" style="left:${p.x}%; top:${p.y}px">
              <button class="g-node-btn2 ${unlocked ? "on" : "locked"} ${isCurrent ? "current" : ""} ${stars ? "completed" : ""}"
                data-n="${p.lv.n}" aria-label="${t.level} ${p.lv.n}${unlocked ? ": " + label : ": " + t.locked}">
                ${nodeInner(t, p.lv, unlocked, isCurrent, stars)}
              </button>
              <span class="g-node-num">${p.lv.n}</span>
              ${unlocked ? `<div class="g-node-stars2">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>` : ""}
              ${isCurrent ? `<div class="g-node-flag">${t.play} →</div>` : ""}
            </div>`;
          }).join("")}
        </div>
      </div>`;

    $("gSwitchProfile").onclick = () => gohash("#/spel");
    scr.map.querySelectorAll(".g-node-btn2.on").forEach((b) => {
      b.onclick = () => gohash(levelHref(world, b.dataset.n));
    });
    const cpBtn = $("gCheckpoint");
    if (cpBtn) cpBtn.onclick = () => {
      if (!cpUnlocked || cpClaimed) return;
      state.checkpoints = [...(state.checkpoints || []), cpId];
      state.coins += 20;
      gstate.save(activeProfile.id, state);
      toast(t.checkpointReward(20));
      renderMap(worldId);
    };

    // Scroll naar het huidige level — direct bij een schermlezer/reduced-motion, anders zacht.
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      const target = scr.map.querySelector(`.g-node-btn2[data-n="${levels[currentIdx].n}"]`);
      target?.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  // ---------- WorldMapStage: camera/viewport-weergave voor de brede kaarten ----------
  function renderWideMap(world, levels, doneCount, currentIdx, totalStars, cpId, cpClaimed, cpUnlocked, t) {
    const map = WIDE_MAPS[world.id];
    const pts = levels.map((lv, i) => ({ ...map.path[i], lv, i }));
    const cur = pts[currentIdx];

    scr.map.innerHTML = `
      <div class="g-map-head g-theme-${world.theme}">
        <button id="gSwitchProfile" class="g-icon-btn" aria-label="${t.switchProfile}">${activeProfile.avatar}</button>
        <div class="g-map-title">
          <span class="g-map-ar" lang="ar" dir="rtl">${world.title.ar}</span>
          <span class="g-map-sub">${gsub(world.subtitle)}</span>
        </div>
        <div class="g-stats">
          <span>${t.levelsProgress(doneCount, levels.length)}</span>
          <span>⭐ ${totalStars} · 🪙 ${state.coins}</span>
        </div>
        ${world.id === "flowers_valley" ? `<a href="#/gamestage/games?w=2" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "river_long" ? `<a href="#/gamestage/games?w=3" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "echo_mountains" ? `<a href="#/gamestage/games?w=4" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "light_city" ? `<a href="#/gamestage/games?w=5" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "forest_mist" ? `<a href="#/gamestage/games?w=6" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "star_sky" ? `<a href="#/gamestage/games?w=7" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "sunmoon_isle" ? `<a href="#/gamestage/games?w=8" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : world.id === "quran_library" ? `<a href="#/gamestage/games?w=9" class="g-icon-btn" aria-label="Spelletjes">🎮</a>` : ""}
        <a href="#/spel/kaart" class="g-icon-btn" aria-label="Kaart">🗺️</a>
        <a href="#/spel/kledingkast" class="g-icon-btn" aria-label="${t.openWardrobe}">👕</a>
      </div>
      <div class="g-world-viewport" id="gWorldViewport">
        <div class="g-world-stage" id="gWorldStage">
          <img class="g-world-bg" src="${map.bg}" alt="" aria-hidden="true" />
          ${pts.map((p) => {
            const unlocked = isLevelUnlocked(world, p.i);
            const stars = levelStars(world, p.lv);
            const isCurrent = unlocked && p.i === currentIdx && stars === 0;
            const label = gsub(p.lv.title);
            return `
            <div class="g-wnode ${p.lv.challenge ? "is-challenge" : ""}" style="left:${p.x * 100}%; top:${p.y * 100}%">
              <button class="g-node-btn2 ${unlocked ? "on" : "locked"} ${isCurrent ? "current" : ""} ${stars ? "completed" : ""}"
                data-n="${p.lv.n}" aria-label="${t.level} ${p.lv.n}${unlocked ? ": " + label : ": " + t.locked}">
                ${nodeInner(t, p.lv, unlocked, isCurrent, stars)}
              </button>
              ${unlocked ? `<div class="g-node-stars2">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>` : ""}
              ${isCurrent ? `<div class="g-node-flag">${t.play} →</div>` : ""}
            </div>`;
          }).join("")}
          <div class="g-wchar" id="gWorldChar" style="left:${cur.x * 100}%; top:${cur.y * 100}%">
            ${Character.svg(Character.getConfig(activeProfile.id), "wave")}
          </div>
        </div>
      </div>`;

    $("gSwitchProfile").onclick = () => gohash("#/spel");
    scr.map.querySelectorAll(".g-node-btn2.on").forEach((b) => {
      b.onclick = () => gohash(levelHref(world, b.dataset.n));
    });

    // Camera: de "wereld" (stage) wordt geschaald zodat ze de viewport in
    // beide richtingen minstens vult (cover-gedrag, nooit lege randen), plus
    // een extra zoom-factor op kleine schermen zodat er daar maar een paar
    // knopen tegelijk zichtbaar zijn — op desktop is de extra zoom minimaal
    // zodat juist meer van de wereld te zien is. Daarna wordt de stage
    // verschoven zodat het huidige level gecentreerd in beeld staat, geklemd
    // aan de wereldranden zodat er nooit voorbij de illustratie zichtbaar is.
    // Kaart verschuiven: slepen (vinger of muis) om de rest van de wereld te zien.
    let camX = 0, camY = 0, camMinX = 0, camMinY = 0;
    const setCam = (x, y) => {
      camX = Math.min(0, Math.max(camMinX, x)); camY = Math.min(0, Math.max(camMinY, y));
      const stage = $("gWorldStage"); if (stage) stage.style.transform = `translate(${camX}px, ${camY}px)`;
    };
    (() => {
      const vp = $("gWorldViewport"); if (!vp) return;
      let sx = 0, sy = 0, bx = 0, by = 0, down = false, moved = false, pid = null;
      vp.addEventListener("pointerdown", (e) => { if (e.button > 0) return; down = true; moved = false; sx = e.clientX; sy = e.clientY; bx = camX; by = camY; pid = e.pointerId; });
      vp.addEventListener("pointermove", (e) => {
        if (!down || e.pointerId !== pid) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 8) return;
        if (!moved) { moved = true; try { vp.setPointerCapture(pid); } catch (_) {} vp.classList.add("is-panning"); }
        setCam(bx + dx, by + dy);
      });
      const end = (e) => { if (e.pointerId !== pid) return; down = false; vp.classList.remove("is-panning"); try { vp.releasePointerCapture(pid); } catch (_) {} };
      vp.addEventListener("pointerup", end); vp.addEventListener("pointercancel", end);
      // na een sleepbeweging mag er geen knop (level) per ongeluk worden aangetikt
      vp.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    })();
    const applyCamera = () => {
      const vp = $("gWorldViewport");
      const stage = $("gWorldStage");
      if (!vp || !stage) return;
      const vw = vp.clientWidth, vh = vp.clientHeight;
      if (!vw || !vh) return;
      const zoomBoost = vw < 600 ? 2.1 : vw < 1024 ? 1.5 : 1.08;
      const mw = map.w || WIDE_MAP_W, mh = map.h || WIDE_MAP_H;
      const coverZoom = Math.max(vw / mw, vh / mh);
      const zoom = coverZoom * zoomBoost;
      const stageW = mw * zoom, stageH = mh * zoom;
      stage.style.width = stageW + "px";
      stage.style.height = stageH + "px";
      let tx = vw / 2 - cur.x * stageW;
      let ty = vh / 2 - cur.y * stageH;
      camMinX = Math.min(0, vw - stageW); camMinY = Math.min(0, vh - stageH);
      setCam(tx, ty);
    };
    const WELCOME = { light_city: "welcome-5", forest_mist: "welcome-6", star_sky: "welcome-7", sunmoon_isle: "welcome-8", quran_library: "welcome-9" };
    if (WELCOME[world.id]) {
      // eerst de welkomstzin (eenmalig), daarna "tik op jouw niveau"
      let tries = 0;
      const go = () => { if (AudioManager.isBusy() && tries++ < 20) return setTimeout(go, 200); AudioManager.playOnce(WELCOME[world.id]).then((ok) => { if (ok !== false) AudioManager.playOnce("world-map-start"); }); };
      setTimeout(go, 400);
    } else sayOnceWhenFree("world-map-start");
    requestAnimationFrame(applyCamera);
    window.addEventListener("resize", applyCamera);
  }

  // ---------- Level: vraag-generators ----------
  function buildQuestions(world, level) {
    const pool = world.letters;
    // Bij een nieuwe letter: die komt het vaakst terug (zo blijft hij hangen), plus alle herhalingsletters van het vorige level.
    // Bij een puur herhalingslevel (de uitdaging): alle letters, zwakste eerst, zodat er niets wordt overgeslagen.
    const weak = level.letters.length ? level.review : weakLetters(level.review, level.review.length);
    const count = level.count;
    const targets = [];
    if (level.letters.length) {
      // ongeveer 60% van de vragen over de nieuwe letters, gelijk verdeeld; de rest over de herhalingsletters (zwakste eerst)
      const share = Math.max(1, Math.round((count * 0.6) / level.letters.length));
      level.letters.forEach((l) => { for (let k = 0; k < share && targets.length < count; k++) targets.push(l); });
      const review = weakLetters(level.review, level.review.length);
      for (let k = 0; targets.length < count; k++) targets.push(review.length ? review[k % review.length] : level.letters[k % level.letters.length]);
    } else {
      for (let k = 0; targets.length < count; k++) targets.push(weak[k % weak.length] || pool[(Math.random() * pool.length) | 0]);
    }
    // dooreenhusselen, maar nooit twee keer dezelfde letter achter elkaar:
    // kies steeds (met wat toeval) de letter die nog het vaakst moet komen, behalve de vorige.
    const left = new Map();
    targets.forEach((l) => left.set(l, (left.get(l) || 0) + 1));
    const order = [];
    while (order.length < targets.length) {
      const prev = order[order.length - 1];
      let cands = [...left.entries()].filter(([l, n]) => n > 0 && l !== prev);
      if (!cands.length) cands = [...left.entries()].filter(([, n]) => n > 0);
      const top = Math.max(...cands.map(([, n]) => n));
      const best = shuffle(cands.filter(([, n]) => n === top));
      const [letter] = best[0];
      left.set(letter, left.get(letter) - 1);
      order.push(letter);
    }
    // vraagsoorten: afwisselend; de (langere) paren-opdracht hoogstens een paar keer en nooit als eerste vraag
    const plain = level.types.filter((ty) => ty !== "LETTER_MATCH");
    const withPairs = level.types.includes("LETTER_MATCH");
    const pairCount = withPairs ? Math.min(3, Math.max(1, Math.round(count / 6))) : 0;
    const pairAt = new Set();
    for (let j = 0; j < pairCount; j++) pairAt.add(Math.max(1, Math.floor((count * (j + 1)) / (pairCount + 1))));
    let p = 0;
    return order.map((letter, i) => ({
      type: pairAt.has(i) ? "LETTER_MATCH" : plain[p++ % plain.length],
      letter,
      options: shuffle([letter, ...(world.distract ? world.distract(letter, pool, new Set([...level.letters, ...level.review])) : pick(pool.filter((l) => l !== letter), 3))]),
    }));
  }

  let runState = null; // { world, level, questions, i, correctFirstTry, newLetterShown }
  // Zolang er een level loopt. Wie het level verlaat (terug naar de kaart, ander tabblad), stopt het: geen stem, geen timers, geen volgende vraag meer op de achtergrond.
  let runActive = false;
  function abortRun() { if (!runActive) return; runActive = false; AudioManager.stop(); }

  function renderLevel(worldId, levelN) {
    const t = GT();
    document.documentElement.dir = t.dir;
    const world = G.worlds.find((w) => w.id === worldId) || G.worlds[0];
    const level = world.levels.find((lv) => lv.n === Number(levelN));
    if (!level) return gohash(`#/spel/wereld/${world.id}`);
    runActive = true;
    runState = { world, level, questions: buildQuestions(world, level), i: 0, correctFirstTry: 0, attemptedFirst: true };
    // Alleen preloaden wat dit level ook echt gebruikt — niet de hele bibliotheek.
    const typeInstr = { AUDIO_TO_LETTER: "which-letter", VISUAL_MATCH: "find-letter", LETTER_MATCH: "match" };
    AudioManager.preload([...new Set(["level-start", "listen", "correct-01", "retry-01", ...level.types.map((ty) => typeInstr[ty])])].filter(Boolean));
    AudioManager.playInstruction("level-start");
    if (level.letters.length) renderIntro(); else renderQuestion();
  }

  // TOP BAR van de oefening: [terug] [voortgang] [sterren]. Voortgang wordt
  // als losse stippen getoond (zoals de referentie) zolang het level een
  // overzichtelijk aantal vragen heeft; bij ongebruikelijk veel vragen valt
  // dit terug op een doorlopende balk (stippen zouden dan te klein/druk worden).
  function levelHeader() {
    const t = GT();
    const { level, questions, i } = runState;
    const totalStars = Object.values(state.levels || {}).reduce((s, l) => s + (l.stars || 0), 0);
    const progress = questions.length <= 12
      ? `<div class="g-lvl-dots">${questions.map((_, idx) =>
          `<i class="${idx < i ? "done" : idx === i ? "cur" : ""}"></i>`).join("")}</div>`
      : `<div class="g-lvl-progress"><i style="width:${(i / questions.length) * 100}%"></i></div>`;
    return `
      <div class="g-lvl-head">
        <button id="gLvlBack" class="g-icon-btn" aria-label="${t.back}">
          <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
        </button>
        ${progress}
        <span class="g-lvl-stars">⭐ ${totalStars}</span>
      </div>`;
  }

  function renderIntro() {
    const t = GT();
    const { level } = runState;
    const letter = level.letters[0];
    scr.level.innerHTML = `
      ${levelHeader()}
      <div class="g-intro">
        <span class="g-intro-kicker">${t.newLetter}</span>
        <button id="gIntroLetter" class="g-big-letter${/[ً-ْ]/.test(letter) ? " has-mark" : ""}" lang="ar">${letter}</button>
        <p class="g-intro-hint">👆 ${t.listen}</p>
        <button id="gIntroGo" class="g-cta">${t.play} →</button>
      </div>
      ${companionHtml("enter")}`;
    $("gLvlBack").onclick = () => gohash(`#/spel/wereld/${runState.world.id}`);
    const replayIt = () => playLetter(letter, () => $("gIntroLetter").classList.remove("playing"));
    $("gIntroLetter").onclick = () => { $("gIntroLetter").classList.add("playing"); replayIt(); };
    $("gIntroGo").onclick = renderQuestion;
    // Bij binnenkomst: eerst de instructie ("Luister goed"), dan pas de letter — nooit tegelijk.
    $("gIntroLetter").classList.add("playing");
    AudioManager.playInstruction("listen").then((ok) => { if (ok) playLetter(letter, () => $("gIntroLetter").classList.remove("playing")); });
  }

  function renderQuestion() {
    if (!runActive) return;
    const { questions, i } = runState;
    if (i >= questions.length) return renderComplete();
    if (questions.length >= 4) {
      if (i === Math.floor(questions.length / 2)) AudioManager.playInstruction("halfway");
      else if (i === questions.length - 1) AudioManager.playInstruction("last-question");
    }
    const q = questions[i];
    if (q.type === "LETTER_MATCH") return renderPairsQuestion(q);
    renderChoiceQuestion(q);
  }

  const WORD_SOUND = { nl: "Tik op het woord dat je hoorde", en: "Tap the word you heard", ar: "اضغط على الكلمة التي سمعتها", tr: "Duyduğun kelimeye dokun" };
  const QUESTION_TIME_MS = 10000;
  const QUESTION_WARN_MS = 3000; // laatste 3 seconden: waarschuwing (kleur + zacht geluid)

  function renderChoiceQuestion(q) {
    const t = GT();
    const isAudio = q.type === "AUDIO_TO_LETTER";
    const isWord = q.letter.replace(/[ً-ْ]/g, "").length > 2 || /^audio\/Page\d/.test((G.letterAudio || {})[q.letter] || ""); // wereld 3 en 4: een heel woord i.p.v. een letter
    scr.level.innerHTML = `
      ${levelHeader()}
      <div class="g-timer" id="gTimer"><i id="gTimerBar"></i></div>
      <div class="g-q">
        <div class="g-instr-card">
          <span class="g-instr-icon">${isAudio ? "🔊" : "👆"}</span>
          <div class="g-instr-text">
            ${isAudio ? `<span class="g-instr-kicker">${t.listen}</span>` : ""}
            <span class="g-instr-main">${isAudio ? (isWord ? WORD_SOUND[glang()] || WORD_SOUND.nl : t.chooseSound) : t.chooseMatch}</span>
          </div>
        </div>
        ${isAudio
          ? `<button id="gQPlay" class="g-play-big" aria-label="${t.listen}">🔊</button>`
          : `<div class="g-q-ref${/[ً-ْ]/.test(q.letter) ? " has-mark" : ""}" lang="ar">${q.letter}</div>`}
        <div class="g-q-options">
          ${q.options.map((o, idx) => `<button class="g-opt" data-i="${idx}" lang="ar">${o}</button>`).join("")}
        </div>
      </div>
      ${companionHtml()}`;
    $("gLvlBack").onclick = () => { clearTimer(); gohash(`#/spel/wereld/${runState.world.id}`); };
    let first = true, locked = false, timeoutStrikes = 0, timerHandle = null, warnHandle = null;

    function clearTimer() {
      if (timerHandle) { clearTimeout(timerHandle); timerHandle = null; }
      if (warnHandle) { clearTimeout(warnHandle); warnHandle = null; }
      const timerEl = document.getElementById("gTimer");
      if (timerEl) timerEl.classList.remove("warn");
    }
    function startTimer() {
      if (locked) return;
      clearTimer();
      const bar = $("gTimerBar");
      if (bar) {
        bar.style.transition = "none";
        bar.style.width = "100%";
        // Dubbele rAF: forceert de browser om de 100%-status echt te schilderen
        // vóórdat de transition naar 0% begint (anders wordt hij overgeslagen).
        requestAnimationFrame(() => requestAnimationFrame(() => {
          bar.style.transition = `width ${QUESTION_TIME_MS}ms linear`;
          bar.style.width = "0%";
        }));
      }
      timerHandle = setTimeout(onTimeout, QUESTION_TIME_MS);
      // Waarschuwing dat de tijd bijna om is: kleur verspringt naar oranje/rood
      // en pulseert, plus één zacht tikje — geen fel/eng alarm.
      warnHandle = setTimeout(() => {
        if (!runActive) return;
        const timerEl = document.getElementById("gTimer");
        if (timerEl) timerEl.classList.add("warn");
        sfx.timeWarning();
      }, Math.max(0, QUESTION_TIME_MS - QUESTION_WARN_MS));
    }
    function onTimeout() {
      if (locked || !runActive) return;
      timeoutStrikes++;
      sfx.wrong(); companionMood("encouraging", 1100);
      if (first) { updateMastery(q.letter, false); first = false; }
      if (timeoutStrikes >= 2) {
        // Tweede keer geen antwoord: laat het juiste antwoord zien en ga door.
        locked = true;
        const correctBtn = [...scr.level.querySelectorAll(".g-opt")].find((b) => q.options[Number(b.dataset.i)] === q.letter);
        if (correctBtn) correctBtn.classList.add("correct");
        toast(t.timeUp);
        setTimeout(() => { runState.i++; renderQuestion(); }, 1100);
      } else {
        toast(t.tryAgain);
        AudioManager.playRandomRetryFeedback();
        startTimer();
      }
    }

    if (isAudio) {
      const replay = () => playLetter(q.letter);
      $("gQPlay").onclick = replay;
      (runState.i === 0 ? AudioManager.playInstruction("which-letter") : Promise.resolve(true)).then((ok) => { if (ok) playLetter(q.letter, startTimer); }); // onderbroken (al geantwoord)? dan geen restje letter meer
    } else {
      if (runState.i === 0) AudioManager.playInstruction("find-letter");
      startTimer();
    }
    scr.level.querySelectorAll(".g-opt").forEach((btn) => {
      btn.onclick = () => {
        if (locked) return;
        clearTimer();
        const ok = q.options[Number(btn.dataset.i)] === q.letter;
        if (ok) locked = true;
        answerFeedback(btn, ok, first, () => { runState.i++; renderQuestion(); }, q.letter);
        if (ok && first) { runState.correctFirstTry++; updateMastery(q.letter, true); }
        else if (!ok) { if (first) updateMastery(q.letter, false); first = false; startTimer(); }
      };
    });
  }

  function renderPairsQuestion(q) {
    const t = GT();
    // Twee vindbare paren: de doelletter tweemaal + één afleider tweemaal.
    const distractor = pick(q.options.filter((o) => o !== q.letter), 1)[0] || q.letter;
    const deck = shuffle([
      { l: q.letter }, { l: q.letter }, { l: distractor }, { l: distractor },
    ]);
    scr.level.innerHTML = `
      ${levelHeader()}
      <div class="g-q">
        <div class="g-instr-card">
          <span class="g-instr-icon">👆</span>
          <div class="g-instr-text"><span class="g-instr-main">${t.pairs}</span></div>
        </div>
        <div class="g-pairs">${deck.map((c, idx) => `<button class="g-pair-card" data-idx="${idx}" data-l="${c.l}"><span lang="ar">?</span></button>`).join("")}</div>
      </div>
      ${companionHtml()}`;
    $("gLvlBack").onclick = () => gohash(`#/spel/wereld/${runState.world.id}`);
    AudioManager.playInstruction("match");
    let open = [], lock = false, first = true, solvedPairs = 0, needed = 2;
    scr.level.querySelectorAll(".g-pair-card").forEach((card) => {
      card.onclick = () => {
        if (lock || card.classList.contains("matched") || open.includes(card)) return;
        card.classList.add("flipped");
        card.querySelector("span").textContent = card.dataset.l;
        open.push(card);
        if (open.length === 2) {
          lock = true;
          const match = open[0].dataset.l === open[1].dataset.l;
          setTimeout(() => {
            if (!runActive) return;
            if (match) {
              open.forEach((c) => c.classList.add("matched"));
              solvedPairs++;
              sfx.correct(); companionMood("happy", 1200);
              if (solvedPairs >= needed) {
                if (first) { runState.correctFirstTry++; updateMastery(q.letter, true); }
                toast(pickCorrectMsg());
                // Zie answerFeedback() hierboven: wachten op de audio zelf
                // i.p.v. een vaste timer, anders knipt de volgende vraag het
                // (vooral Arabische) complimentfragment af.
                AudioManager.playRandomCorrectFeedback().then(() => { runState.i++; renderQuestion(); });
              }
            } else {
              sfx.wrong(); companionMood("encouraging", 1100);
              if (first) { updateMastery(q.letter, false); AudioManager.playRandomRetryFeedback(); first = false; }
              open.forEach((c) => { c.classList.remove("flipped"); c.querySelector("span").textContent = "?"; });
            }
            open = []; lock = false;
          }, 550);
        }
      };
    });
  }

  // XP en munten tellen op het levelscherm op (met tikjes), net als na een spelletje.
  function animateRewards() {
    const M = window.MiniGames; if (!M || !M.countUp) return;
    [...scr.complete.querySelectorAll(".g-rewards span")].forEach((sp, k) => {
      const m = sp.textContent.match(/\d+/); if (!m) return;
      const pre = sp.textContent.slice(0, m.index), post = sp.textContent.slice(m.index + m[0].length);
      sp.textContent = pre + "0" + post;
      M.countUp(+m[0], { delay: 600 + k * 900, sound: k === 1, onStep: (v) => { sp.textContent = pre + v + post; } });
    });
  }
  function pickCorrectMsg() { const m = GT().correct; return m[(Math.random() * m.length) | 0]; }
  let toastTimer;
  function toast(msg) {
    let tEl = document.getElementById("gToast");
    if (!tEl) { tEl = el("div", "g-toast"); tEl.id = "gToast"; document.body.appendChild(tEl); }
    tEl.textContent = msg; tEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => tEl.classList.remove("show"), 1400);
  }

  function answerFeedback(btn, ok, first, next, letter) {
    if (ok) {
      btn.classList.add("correct");
      toast(pickCorrectMsg());
      sfx.correct(); companionMood("happy", 1200);
      // Wacht tot het complimentfragment is uitgesproken (of meteen door bij
      // uitgeschakelde spraak) — een vaste timer knipte langere zinnen
      // (vooral Arabisch) af zodra de volgende vraag alvast begon te praten.
      AudioManager.playRandomCorrectFeedback().then(() => next());
    } else {
      btn.classList.add("wrong");
      setTimeout(() => btn.classList.remove("wrong"), 420);
      sfx.wrong(); companionMood("encouraging", 1100);
      if (first) {
        toast(GT().tryAgain);
        // Vriendelijke retry-feedback, daarna de Arabische leeruitspraak nog eens.
        const base = letter && G.letterAudio[letter];
        AudioManager.playRandomRetryFeedback().then((ok) => { if (ok && base) AudioManager.playLearningAudio(base); });
      }
    }
  }

  function renderComplete() {
    const t = GT();
    const { world, level, questions, correctFirstTry } = runState;
    const ratio = correctFirstTry / questions.length;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
    const id = levelId(world, level);
    const prevStars = levelStars(world, level);
    const MGd = window.MiniGames, oasisBefore = MGd ? MGd.oasisDone(activeProfile.id) : 0;
    state.levels[id] = { stars: Math.max(stars, prevStars), attempts: ((state.levels[id] || {}).attempts || 0) + 1 };
    const xp = level.challenge ? 200 : 80 + level.n;
    const coins = level.challenge ? 30 : 10;
    state.xp += xp; state.coins += coins;
    state.lastActivity = Date.now();
    let newBadge = null;
    if (level.badge && !state.badges.includes(level.badge)) { state.badges.push(level.badge); newBadge = G.badges[level.badge]; }
    gstate.save(activeProfile.id, state);
    const newItems = Character.checkNewUnlocks(activeProfile.id, state, G.worlds);
    const GN = { autos: ["🏎️", { nl: "Snelweg", en: "Highway Chase", ar: "طريق السرعة", tr: "Otoyol Avı" }], slingshot: ["🎯", { nl: "Katapult", en: "Slingshot", ar: "المقلاع", tr: "Sapan" }], photographer: ["📷", { nl: "Fotograaf", en: "Photographer", ar: "المصوّر", tr: "Fotoğrafçı" }], diver: ["🤿", { nl: "Parelduiker", en: "Pearl Diver", ar: "غوّاص اللؤلؤ", tr: "İnci Dalgıcı" }], bridge: ["🌉", { nl: "Letterbrug", en: "Letter Bridge", ar: "جسر الحروف", tr: "Harf Köprüsü" }] };
    const oasisNow = MGd ? MGd.oasisDone(activeProfile.id) : 0;
    const newGames = MGd ? Object.keys(MGd.UNLOCKS).filter((k) => MGd.UNLOCKS[k] > oasisBefore && MGd.UNLOCKS[k] <= oasisNow) : [];
    sfx.fireworks();
    const worldIdx0 = G.worlds.findIndex((w) => w.id === world.id);
    const isLastLevelOfWorld = world.levels[world.levels.length - 1].n === level.n;
    const worldNowComplete = isLastLevelOfWorld && !G.worlds[worldIdx0 + 1];
    const worldUnlocksNext = isLastLevelOfWorld && !!G.worlds[worldIdx0 + 1];
    (async () => {
      if (!(await AudioManager.playInstruction("level-complete"))) return;
      if (stars === 3 && !(await AudioManager.playInstruction("three-stars"))) return;
      if (newBadge && !(await AudioManager.playInstruction("new-badge"))) return;
      if (worldNowComplete || worldUnlocksNext) { if (!(await AudioManager.playInstruction("world-complete"))) return; }
      if (newGames.length) await AudioManager.playInstruction("game-unlocked");
    })();

    // Volgorde volgt de referentie: titel → sterren → hype-regel → gevierd
    // character → beloningen → (optioneel) vrijgespeelde items → grote
    // primaire CTA ("volgende") bovenaan, kleinere secundaire CTA (kaart)
    // eronder — in plaats van twee gelijke knoppen naast elkaar.
    scr.complete.hidden = false;
    scr.complete.innerHTML = `
      <div class="g-complete-card">
        <h2 class="g-complete-title">${t.levelDone}</h2>
        <div class="g-stars-big">${[1, 2, 3].map((n) => `<span class="${n <= stars ? "on" : ""}">★</span>`).join("")}</div>
        <p class="g-complete-hype">${pickCorrectMsg()}</p>
        <div class="g-companion-celebrate">${Character.svg(charCfg(), "celebrate")}</div>
        <div class="g-rewards"><span>+${xp} ${t.xp}</span><span>+${coins} 🪙</span></div>
        ${newBadge ? `<div class="g-badge-earned"><span class="g-badge-icon">${newBadge.icon}</span><span>${t.badgeEarned}<br>${gsub(newBadge)}</span></div>` : ""}
        ${newGames.length ? `<a href="#/gamestage/games" class="g-badge-earned g-wardrobe-earned"><span class="g-badge-icon">${GN[newGames[0]][0]}</span><span>${{ nl: "Nieuw spel!", en: "New game!", ar: "لعبة جديدة!", tr: "Yeni oyun!" }[glang()] || "Nieuw spel!"}<br>${newGames.map((k) => GN[k][1][glang()] || GN[k][1].nl).join(", ")}</span></a>` : ""}
        ${newItems.length ? `<a href="#/spel/kledingkast" class="g-badge-earned g-wardrobe-earned"><span class="g-badge-icon">👕</span><span>${t.newOutfitEarned}<br>${newItems.map((it) => gsub(it.label)).join(", ")}</span></a>` : ""}
        <div class="g-complete-actions">
          <button id="gNextLevel" class="g-cta g-cta-primary"><span>${t.next}</span> →</button>
          <button id="gToMap" class="g-cta ghost">${t.toMap}</button>
        </div>
      </div>`;
    animateRewards();
    $("gToMap").onclick = () => gohash(`#/spel/wereld/${world.id}`);
    const idx = world.levels.findIndex((lv) => lv.n === level.n);
    const nextLevel = world.levels[idx + 1];
    const worldIdx = G.worlds.findIndex((w) => w.id === world.id);
    const nextWorld = !nextLevel ? G.worlds[worldIdx + 1] : null;
    // Verrassing: na een voltooid niveau in wereld 1 verschijnt de bonusrace (Snelweg) plotseling, zodra er genoeg geleerd is.
    if (world.id === "letter_oasis" && MGd && oasisNow >= 2 && (newGames.includes("autos") || oasisNow % 3 === 0)) showRaceSurprise();
    const nextBtn = $("gNextLevel");
    if (nextLevel) {
      nextBtn.hidden = false;
      nextBtn.querySelector("span").textContent = t.next;
      nextBtn.onclick = () => gohash(levelHref(world, nextLevel.n));
    } else if (nextWorld) {
      nextBtn.hidden = false;
      nextBtn.querySelector("span").textContent = gsub(nextWorld.title);
      nextBtn.onclick = () => gohash(`#/spel/wereld/${nextWorld.id}`);
    } else {
      nextBtn.hidden = true;
    }
  }

  // Plotselinge bonusrace: een kaart die er ineens is; het kind kan direct starten, wachten (telt af) of "later" kiezen.
  const SURP = {
    nl: { t: "Verrassing! Bonusrace!", s: "Rijd langs de snelweg en vang de letters. Munten te verdienen!", go: "Start", later: "Later", in: (n) => `Start over ${n}…` },
    en: { t: "Surprise! Bonus race!", s: "Race down the highway and catch the letters. Earn coins!", go: "Start", later: "Later", in: (n) => `Starting in ${n}…` },
    ar: { t: "مفاجأة! سباق إضافي!", s: "انطلق على الطريق السريع والتقط الحروف. اكسب عملات!", go: "ابدأ", later: "لاحقًا", in: (n) => `يبدأ بعد ${n}…` },
    tr: { t: "Sürpriz! Bonus yarış!", s: "Otoyolda yarış ve harfleri yakala. Madeni para kazan!", go: "Başla", later: "Sonra", in: (n) => `${n} saniye sonra başlıyor…` },
  };
  function showRaceSurprise() {
    const my = ++surpriseId;
    setTimeout(() => {
      if (my !== surpriseId || scr.complete.hidden || document.getElementById("gSurprise")) return;
      const T = SURP[glang()] || SURP.nl;
      const box = document.createElement("div"); box.id = "gSurprise"; box.className = "g-surprise";
      box.innerHTML = `<div class="g-surprise-card"><div class="g-surprise-car">🏎️</div><h2>${T.t}</h2><p>${T.s}</p><button type="button" class="g-cta g-cta-primary" id="gSurGo">${T.go} →</button><small id="gSurIn"></small><button type="button" class="g-cta ghost" id="gSurLater">${T.later}</button></div>`;
      scr.complete.appendChild(box); sfx.fireworks();
      let n = 8, timer = null;
      const stop = () => { clearInterval(timer); box.remove(); surpriseId++; };
      const go = () => { stop(); gohash("#/gamestage/autos/1"); };
      $("gSurGo").onclick = go; $("gSurLater").onclick = stop;
      const tick = () => { const el = $("gSurIn"); if (el) el.textContent = T.in(n); if (n-- <= 0) go(); };
      tick(); timer = setInterval(() => { if (scr.complete.hidden) { stop(); return; } tick(); }, 1000);
    }, 1600);
  }
  let surpriseId = 0;

  // ---------- Totale kaart: alle hoofdstukken (werelden) op één kaart ----------
  // Hoofdstuk 1 onderaan, 9 bovenaan. Per hoofdstuk: gedaan / huidig / open / op slot / binnenkort.
  // Met een aangeleverde tekening (assets/worlds/overview/map-v2.jpg) komt die achter de knopen; zonder tekening
  // staat er een thema-gekleurd landschap (zie worlds.css), zodat de kaart altijd werkt.
  const OVT = {
    nl: { title: "Wereldkaart", soon: "Binnenkort", locked: "Eerst de vorige wereld afronden", level: "levels", stage: "Jij" },
    en: { title: "World map", soon: "Coming soon", locked: "Finish the previous world first", level: "levels", stage: "You" },
    ar: { title: "خريطة العالم", soon: "قريبًا", locked: "أكمل العالم السابق أولًا", level: "مستويات", stage: "أنت" },
    tr: { title: "Dünya haritası", soon: "Çok yakında", locked: "Önce önceki dünyayı bitir", level: "seviye", stage: "Sen" },
  };
  const OVx = () => AF.deep(OVT[glang()] || OVT.nl);

  function chapterInfo() {
    const out = [];
    G.chapters.forEach((ch, idx) => {
      const areas = ch.areas.map((id) => G.worlds.find((w) => w.id === id)).filter(Boolean);
      const total = areas.reduce((s, w) => s + w.levels.length, 0);
      const done = areas.reduce((s, w) => s + w.levels.filter((lv) => state.levels[levelId(w, lv)]).length, 0);
      let status;
      if (!areas.length) status = "soon";
      else if (done >= total) status = "done";
      else { const prev = out[idx - 1]; status = PV() || !prev || prev.status === "done" ? "open" : "locked"; }
      out.push({ ch, areas, total, done, status });
    });
    return out;
  }
  // Leeftijdsfase van het personage = hoogste fase van een hoofdstuk dat open of klaar is.
  function currentStage() {
    return chapterInfo().filter((c) => c.status === "open" || c.status === "done").reduce((m, c) => Math.max(m, c.ch.stage), 1);
  }
  function chapterTarget(info) {
    const open = info.areas.find((w) => worldUnlocked(w) && w.levels.some((lv) => !state.levels[levelId(w, lv)]));
    return (open || info.areas[0]).id;
  }

  function renderOverview() {
    const t = GT(), o = OVx();
    document.documentElement.dir = t.dir;
    const infos = chapterInfo();
    const cur = infos.findIndex((c) => c.status === "open");
    const here = cur >= 0 ? cur : Math.max(0, infos.map((c) => c.status).lastIndexOf("done"));
    const nodes = infos.map((c, i) => {
      const mark = c.status === "done" ? "<i class=\"ov-badge ok\">✓</i>" : c.status === "locked" ? "<i class=\"ov-badge\">🔒</i>" : c.status === "soon" ? `<i class="ov-badge soon">🚧<span class="ov-soon-t"> ${o.soon}</span></i>` : `<i class="ov-badge prog">${c.done}/${c.total}</i>`;
      return `<button type="button" class="ov-node st-${c.status} ${i === here ? "is-here" : ""}" data-i="${i}" style="left:${c.ch.pos.x * 100}%;top:${c.ch.pos.y * 100}%" aria-label="${c.ch.n}. ${gsub(c.ch.title)}">${mark}</button>`;
    }).join("");
    const target = infos.find((c) => c.status === "open") || infos[0];
    scr.overview.innerHTML = `
      <div class="ov-wrap">
        <div class="g-profile-head">
          <a href="#/spel/wereld/${chapterTarget(target)}" class="g-back-book">←</a>
          <h2 class="g-who" style="margin:0;font-size:18px;">${o.title}</h2>
          <a href="#/spel/kledingkast" class="g-icon-btn" aria-label="${t.openWardrobe}">👕</a>
        </div>
        <div class="ov-scroll" id="ovScroll"><div class="ov-scene">
          <img class="ov-bg" src="assets/worlds/overview/map-v2.jpg" alt="" onerror="this.remove()">
          ${nodes}
          <div class="ov-toast" id="ovToast" hidden></div>
        </div></div>
      </div>`;
    let toastT;
    const toast = (msg) => { const el = $("ovToast"); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 1800); };
    scr.overview.querySelectorAll(".ov-node").forEach((b) => (b.onclick = () => {
      const info = infos[+b.dataset.i];
      sfx.tap();
      if (info.status === "soon") return toast(`🚧 ${gsub(info.ch.land)} · ${o.soon}`);
      if (info.status === "locked") return toast(`🔒 ${o.locked}`);
      const wid = "world-" + info.ch.n; if (window.VOICE && VOICE.instructions[wid]) AudioManager.playInstruction(wid);
      zoomInto(info);
    }));
    const hereEl = scr.overview.querySelector(".ov-node.is-here");
    // De kaart vult het scherm (cover); wat buiten beeld valt kan het kind verschuiven.
    const sc = $("ovScroll"), scene = scr.overview.querySelector(".ov-scene");
    const MW = 1672, MH = 940;
    // de eilanden staan in het midden van de tekening; de rand eromheen (lucht, rotsen) mag wegvallen
    const CL = { w: 0.68, h: 0.74 };
    const layout = () => {
      const nav = document.querySelector(".bottom-nav"), navH = nav && getComputedStyle(nav).display !== "none" ? nav.offsetHeight : 0;
      sc.style.height = Math.max(200, window.innerHeight - sc.getBoundingClientRect().top - navH) + "px";
      const cw = sc.clientWidth, ch = sc.clientHeight; if (!cw || !ch) return;
      // vullend scherm (cover); liggend zijn alle eilanden tegelijk te zien
      const cover = Math.max(cw / MW, ch / MH);
      const z = cover; // vult het scherm; de eilanden staan in het midden van de tekening, dus liggend zijn ze allemaal te zien
      scene.style.width = MW * z + "px"; scene.style.height = MH * z + "px";
    };
    const centerOn = (info) => {
      const px = scene.offsetLeft + info.ch.pos.x * scene.offsetWidth, py = scene.offsetTop + info.ch.pos.y * scene.offsetHeight;
      sc.scrollLeft = Math.max(0, px - sc.clientWidth / 2); sc.scrollTop = Math.max(0, py - sc.clientHeight / 2);
    };
    // liggend: het hele eilandenveld gecentreerd; staand: begin bij het eiland van het kind
    const home = () => centerOn(sc.clientWidth >= sc.clientHeight ? { ch: { pos: { x: 0.51, y: 0.49 } } } : infos[here]);
    layout(); home();
    // andere schermen worden net na dit moment verborgen: daarna opnieuw uitmeten en centreren
    setTimeout(() => { if (!zooming) { layout(); home(); } }, 150);
    window.addEventListener("resize", layout);
    // Pas als het kind op een wereld tikt: rustig inzoomen op precies die wereld, dan openen.
    setTimeout(() => { if (!zooming && location.hash.indexOf("kaart") > -1) AudioManager.playInstruction("map-choose"); }, 600);
    let zooming = false;
    function zoomInto(info) {
      if (zooming) return; zooming = true;
      const dest = `#/spel/wereld/${chapterTarget(info)}`;
      const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return location.replace(dest);
      const cw = sc.clientWidth, ch = sc.clientHeight;
      const S = Math.max(2, Math.min(5, (ch * 0.7) / (scene.offsetHeight * 0.26))); // het eiland vult straks ruim het scherm
      const ix = info.ch.pos.x * scene.offsetWidth, iy = info.ch.pos.y * scene.offsetHeight; // binnen de kaart
      // het eiland komt in het midden van het scherm terecht, ook als het niet te centreren was met scrollen
      const tx = cw / 2 + sc.scrollLeft - scene.offsetLeft - S * ix, ty = ch / 2 + sc.scrollTop - scene.offsetTop - S * iy;
      sc.style.overflow = "hidden";
      scene.style.transformOrigin = "0 0";
      scene.style.transition = "transform 1.8s cubic-bezier(.45,0,.25,1), opacity .4s ease 1.4s";
      scene.style.transform = `translate(${tx}px, ${ty}px) scale(${S})`;
      scene.style.opacity = "0.1";
      setTimeout(() => location.replace(dest), 1900);
      setTimeout(() => { if (location.hash.indexOf("kaart") > -1) { zooming = false; location.href = dest; } }, 3500); // vangnet: nooit blijven hangen
    }
  }

  // ---------- Niveau-keuze: per wereld-niveau het leerquizje + de spellen met precies deze letters ----------
  const LHT = {
    nl: { inLevel: "In dit niveau:", quiz: "Leer de letters", quizSub: "Luister en kies de goede letter", games: "Spelletjes met deze letters", lock: (n) => `Na niveau ${n}`, done: "Klaar", lvl: "Niveau" },
    en: { inLevel: "In this level:", quiz: "Learn the letters", quizSub: "Listen and pick the right letter", games: "Games with these letters", lock: (n) => `After level ${n}`, done: "Done", lvl: "Level" },
    ar: { inLevel: "في هذا المستوى:", quiz: "تعلّم الحروف", quizSub: "استمع واختر الحرف الصحيح", games: "ألعاب بهذه الحروف", lock: (n) => `بعد المستوى ${n}`, done: "تم", lvl: "المستوى" },
    tr: { inLevel: "Bu seviyede:", quiz: "Harfleri öğren", quizSub: "Dinle ve doğru harfi seç", games: "Bu harflerle oyunlar", lock: (n) => `${n}. seviyeden sonra`, done: "Bitti", lvl: "Seviye" },
  };
  const LH_GAMES = [
    ["slingshot", "🎯", { nl: "Katapult", en: "Slingshot", ar: "المقلاع", tr: "Sapan" }],
    ["photographer", "📷", { nl: "Fotograaf", en: "Photographer", ar: "المصوّر", tr: "Fotoğrafçı" }],
    ["diver", "🤿", { nl: "Parelduiker", en: "Pearl Diver", ar: "غوّاص اللؤلؤ", tr: "İnci Dalgıcı" }],
    ["bridge", "🌉", { nl: "Letterbrug", en: "Letter Bridge", ar: "جسر الحروف", tr: "Harf Köprüsü" }, false, true, false, true],
    ["bubbles", "🫧", { nl: "Feestbellen", en: "Festival Bubbles", ar: "فقاعات الاحتفال", tr: "Festival Balonları" }, true, true],
    ["harbor", "⛵", { nl: "Havenloods", en: "Harbour Pilot", ar: "ربّان الميناء", tr: "Liman Kaptanı" }, true],
    ["autos", "🏎️", { nl: "Snelweg", en: "Highway Chase", ar: "طريق السرعة", tr: "Otoyol Avı" }],
    ["stones", "🪷", { nl: "Stapstenen", en: "Stepping Stones", ar: "حجارة العبور", tr: "Basamak Taşları" }, true, true],
    ["vloot", "⛵", { nl: "Woordenvloot", en: "Word Fleet", ar: "أسطول الكلمات", tr: "Kelime Filosu" }, true, true, true, true],
    ["klank", "🎵", { nl: "Klankdrie", en: "Sound Three", ar: "ثلاثية الصوت", tr: "Üçlü Ses" }, true, true, true],
    ["echo", "⛰️", { nl: "Tanwientrio", en: "Tanween Trio", ar: "ثلاثية التنوين", tr: "Üçlü Tenvin" }, true, true, true, true],
  ];
  // Niveau van wereld 5 t/m 9: de vragen uit het boek, of een van de extra spellen met dezelfde vakjes.
  const KH = {
    nl: { quiz: "Vragen uit het boek", quizSub: "Luister en kies", games: "Spelletjes met deze vakjes", lvl: "Niveau", memory: "Luister-memory", memorySub: "Zoek bij elk geluid het vakje", zoek: "Zoek de regel", zoekSub: "Tik alle vakjes met de regel", vloot: "Woordenvloot", vlootSub: "Hoor het woord en tik het bootje" },
    en: { quiz: "Questions from the book", quizSub: "Listen and choose", games: "Games with these cards", lvl: "Level", memory: "Listen memory", memorySub: "Match each sound to its card", zoek: "Find the rule", zoekSub: "Tap all cards with the rule", vloot: "Word fleet", vlootSub: "Hear the word and tap the boat" },
    ar: { quiz: "أسئلة من الكتاب", quizSub: "استمع واختر", games: "ألعاب بهذه البطاقات", lvl: "المستوى", memory: "ذاكرة الاستماع", memorySub: "اختر البطاقة المناسبة لكل صوت", zoek: "ابحث عن القاعدة", zoekSub: "المس كل البطاقات التي فيها القاعدة", vloot: "أسطول الكلمات", vlootSub: "اسمع الكلمة والمس القارب" },
    tr: { quiz: "Kitaptan sorular", quizSub: "Dinle ve seç", games: "Bu kartlarla oyunlar", lvl: "Seviye", memory: "Dinleme hafızası", memorySub: "Her sese kartını bul", zoek: "Kuralı bul", zoekSub: "Kurala uyan tüm kartlara dokun", vloot: "Kelime filosu", vlootSub: "Kelimeyi duy ve tekneye dokun" },
  };
  function renderKoranHub(world, level) {
    const t = GT(), l = KH[glang()] ? glang() : "nl", L = AF.deep(KH[l]), K = window.KoranTiles;
    document.documentElement.dir = t.dir;
    const stars = levelStars(world, level), sub = `${level.game}.${level.rules || 1}`, p = { src: level.game, rules: level.rules || "1" };
    const items = K ? K.items(p.src, p.rules) : [], cls = K ? K.classes(p.src, p.rules) : null;
    const games = [["memory", "🧠", items.length >= 4], ["zoek", "🔍", !!cls], ["vloot", "⛵", items.length >= 4]].filter((g) => g[2]).map(([key, icon]) =>
      `<button type="button" class="lh-card" data-sub="#/gamestage/${key}/${sub}"><span class="lh-icon">${icon}</span><b>${L[key]}</b><small>${L[key + "Sub"]}</small></button>`).join("")
      + (items.length >= 4 ? LH_GAMES.filter((g) => ["slingshot", "photographer", "diver", "bubbles", "harbor", "stones", "bridge"].includes(g[0]) && (g[0] !== "bridge" || (window.KoranHook && window.KoranHook.runs(sub).length))).map(([key, icon, nm]) =>
        `<button type="button" class="lh-card" data-sub="#/gamestage/${key}/${sub}"><span class="lh-icon">${icon}</span><b>${nm[l] || nm.nl}</b></button>`).join("") : "");
    scr.overview.innerHTML = `
      <div class="lh-wrap">
        <div class="g-profile-head">
          <a href="#/spel/wereld/${world.id}" class="g-back-book">←</a>
          <h2 class="g-who" style="margin:0;font-size:18px;">${L.lvl} ${level.n}: ${gsub(level.title)}</h2>
          <a href="#/spel/kledingkast" class="g-icon-btn" aria-label="${t.openWardrobe}">👕</a>
        </div>
        <button type="button" class="lh-quiz" id="lhQuiz"><span class="lh-icon">🌟</span><span><b>${L.quiz}</b><small>${L.quizSub}</small></span><span class="lh-stars">${stars ? "★".repeat(stars) + "☆".repeat(3 - stars) : ""}</span></button>
        ${games ? `<p class="lh-title">${L.games}</p><div class="lh-grid">${games}</div>` : ""}
      </div>`;
    $("lhQuiz").onclick = () => gohash(`#/gamestage/${level.game}/${level.rules || 1}`);
    scr.overview.querySelectorAll(".lh-card[data-sub]").forEach((b) => (b.onclick = () => gohash(b.dataset.sub)));
  }
  function renderLevelHub(worldId, n) {
    const t = GT(), L = AF.deep(LHT[glang()] || LHT.nl), l = LHT[glang()] ? glang() : "nl";
    document.documentElement.dir = t.dir;
    const world = G.worlds.find((w) => w.id === worldId), level = world && world.levels.find((lv) => lv.n === +n);
    if (!level) return gohash(`#/spel/wereld/${worldId}`);
    if (level.game) return renderKoranHub(world, level);
    const MG = window.MiniGames, pid = activeProfile.id, w2 = world.id === "flowers_valley", w3 = world.id === "river_long", w4 = world.id === "echo_mountains";
    const mgWorld = w4 ? "echo" : w3 ? "long" : w2 ? "harakat" : "oasis";
    if (MG) MG.setWorld(mgWorld); // de spelletjes volgen de wereld van dit level
    const stars = levelStars(world, level), letters = level.letters.length ? level.letters : world.letters;
    const games = LH_GAMES.filter((g) => (w4 ? g[6] : w3 ? g[4] : !g[5] && (!g[3] || w2))).map(([key, icon, name]) => {
      const open = !MG || MG.gameOpen(pid, key);
      return open ? `<button type="button" class="lh-card" data-game="${key}"><span class="lh-icon">${icon}</span><b>${name[l]}</b></button>`
        : `<div class="lh-card is-locked"><span class="lh-icon">🔒</span><b>${name[l]}</b><small>${L.lock(MG.UNLOCKS[key])}</small></div>`;
    }).join("");
    scr.overview.innerHTML = `
      <div class="lh-wrap">
        <div class="g-profile-head">
          <a href="#/spel/wereld/${worldId}" class="g-back-book">←</a>
          <h2 class="g-who" style="margin:0;font-size:18px;">${L.lvl} ${level.n}</h2>
          <a href="#/spel/kledingkast" class="g-icon-btn" aria-label="${t.openWardrobe}">👕</a>
        </div>
        <button type="button" class="lh-quiz" id="lhQuiz"><span class="lh-icon">🌟</span><span><b>${L.quiz}</b><small>${L.quizSub}</small></span><span class="lh-stars">${stars ? "★".repeat(stars) + "☆".repeat(3 - stars) : ""}</span></button>
        <p class="lh-title">${L.games}</p>
        <div class="lh-grid">${games}</div>
        <p class="lh-content"${!level.letters.length && (w3 || w4) ? ' hidden' : ""}>${L.inLevel} <span class="lh-ar" lang="ar" dir="rtl">${!level.letters.length && (w3 || w4) ? "" : (w2 || w3) && MG && level.letters.length ? MG.labelOf(letters) : letters.join(" ")}</span></p>
      </div>`;
    sayOnceWhenFree("level-choose");
    $("lhQuiz").onclick = () => gohash(`#/spel/level/${worldId}/${level.n}`);
    scr.overview.querySelectorAll(".lh-card[data-game]").forEach((b) => (b.onclick = () => {
      if (MG) { MG.setWorld(mgWorld); MG.focusLevel(pid, level.n - 1); }
      gohash(`#/gamestage/${b.dataset.game}/1`);
    }));
  }

  // ---------- Routing ----------
  function gohash(h) { location.hash = h; }

  // Een wereld is ontgrendeld als hij geen vereiste heeft, of als de laatste (uitdagings)level
  // van de vereiste wereld al minstens 1 ster heeft voor dit profiel.
  function worldUnlocked(world) {
    if (PV() || !world.requires) return true;
    const req = G.worlds.find((w) => w.id === world.requires);
    if (!req) return true;
    const last = req.levels[req.levels.length - 1];
    return !!(state.levels && state.levels[levelId(req, last)]);
  }

  function gameRoute() {
    const h = location.hash;
    if (!h.startsWith("#/spel")) { abortRun(); scr.root.hidden = true; return; }
    scr.root.hidden = false;
    scr.complete.hidden = true;
    loadActive();
    const mWorld = h.match(/^#\/spel\/wereld\/([\w-]+)/);
    const mLevel = h.match(/^#\/spel\/level\/([\w-]+)\/(\d+)/);
    const mPersonage = h.startsWith("#/spel/personage");
    if (!mLevel) abortRun();
    const mWardrobe = h.startsWith("#/spel/kledingkast");
    const mOverview = h.startsWith("#/spel/kaart");
    const mHub = h.match(/^#\/spel\/niveau\/([\w-]+)\/(\d+)/);
    if (!activeProfile && (mWorld || mLevel || mHub || mWardrobe || mOverview)) return gohash("#/spel");
    // Elk kindprofiel heeft een eigen leermaatje nodig vóórdat het verder mag —
    // ook bestaande profielen van vóór dit systeem (zie spec §27).
    if (activeProfile && !Character.isConfigured(activeProfile.id) && !mPersonage) return gohash("#/spel/personage");
    if (mPersonage) { showScreen("charCreate"); renderCharacterCreator(); return; }
    if (activeProfile && Character.isConfigured(activeProfile.id)) Character.setStage(activeProfile.id, currentStage()); // het personage groeit mee
    if (mWardrobe) { showScreen("wardrobe"); renderWardrobe(); return; }
    if (mOverview) { showScreen("overview"); renderOverview(); return; }
    if (mHub) { showScreen("overview"); renderLevelHub(mHub[1], mHub[2]); return; }
    if (mLevel) {
      const w = G.worlds.find((x) => x.id === mLevel[1]);
      if (w && !worldUnlocked(w)) return gohash("#/spel");
      showScreen("level"); renderLevel(mLevel[1], mLevel[2]);
    } else if (mWorld) {
      const w = G.worlds.find((x) => x.id === mWorld[1]) || G.worlds[0];
      if (!worldUnlocked(w)) return gohash(`#/spel/wereld/${w.requires}`);
      showScreen("map"); renderMap(w.id);
    } else { showScreen("profile"); renderProfile(); }
  }

  window.addEventListener("hashchange", gameRoute);
  document.addEventListener("DOMContentLoaded", gameRoute);
  if (document.readyState !== "loading") gameRoute();
})();
