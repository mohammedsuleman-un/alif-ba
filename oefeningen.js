// Oefeningen uit de feedback van de docenten. Eén speelscherm, zes soorten vragen:
//   kaarten  (wereld 1): waar is de letter? los, begin, midden, eind; steeds meer andere letters erbij
//   woordmet (wereld 1): in welk woord zit de letter die je hoort?
//   mist     (wereld 1): welke letter ontbreekt in het woord, in de goede vorm?
//   bouw     (wereld 2): zet de letters op volgorde tot het gehoorde woord
//   lang     (wereld 3): kort of lang (قُ of قُو)?
//   tanwin   (wereld 4): hoe eindigt het woord (laatste letter met tanwien)?
// Route: #/gamestage/<soort>/1
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, lang, recordAttempt } = D;
  const shuffle = MG.shuffle;
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t };
  const G = () => window.GAME;

  const TXT = {
    nl: { back: "Terug", listen: "Luister opnieuw", help: "Help mij", kaarten: ["Waar is deze letter?", "Tik alle kaarten met de letter. Hij kan los, aan het begin, in het midden of aan het eind staan."], woordmet: ["In welk woord zit de letter?", "Luister naar de letter en tik het woord waar hij in zit."], mist: ["Welke letter ontbreekt?", "Luister naar het woord en kies de letter die op de lege plek hoort."], bouw: ["Maak het woord", "Luister en tik de letters in de goede volgorde."], lang: ["Kort of lang?", "Luister en kies wat je hoort."], tanwin: ["Hoe eindigt het woord?", "Luister en kies de laatste letter met de goede tanwien."] },
    en: { back: "Back", listen: "Listen again", help: "Help me", kaarten: ["Where is this letter?", "Tap all cards with the letter: alone, at the start, in the middle or at the end."], woordmet: ["Which word has the letter?", "Listen to the letter and tap the word that contains it."], mist: ["Which letter is missing?", "Listen to the word and pick the missing letter."], bouw: ["Build the word", "Listen and tap the letters in order."], lang: ["Short or long?", "Listen and pick what you hear."], tanwin: ["How does the word end?", "Listen and pick the last letter with the right tanween."] },
    ar: { back: "رجوع", listen: "استمع مرة أخرى", help: "ساعدني", kaarten: ["أين الحرف؟", "المس كل البطاقات التي فيها الحرف: منفردًا أو في أول الكلمة أو وسطها أو آخرها."], woordmet: ["في أي كلمة الحرف؟", "استمع إلى الحرف والمس الكلمة التي فيها."], mist: ["ما الحرف الناقص؟", "استمع إلى الكلمة واختر الحرف الناقص بصورته الصحيحة."], bouw: ["ركّب الكلمة", "استمع واجمع الحروف بالترتيب."], lang: ["قصير أم طويل؟", "استمع واختر ما تسمع."], tanwin: ["كيف تنتهي الكلمة؟", "استمع واختر الحرف الأخير مع التنوين الصحيح."] },
    tr: { back: "Geri", listen: "Tekrar dinle", help: "Yardım et", kaarten: ["Bu harf nerede?", "Harfin olduğu tüm kartlara dokun: yalnız, başta, ortada veya sonda."], woordmet: ["Harf hangi kelimede?", "Harfi dinle ve içinde olduğu kelimeye dokun."], mist: ["Hangi harf eksik?", "Kelimeyi dinle ve eksik harfi seç."], bouw: ["Kelimeyi kur", "Dinle ve harflere sırayla dokun."], lang: ["Kısa mı uzun mu?", "Dinle ve duyduğunu seç."], tanwin: ["Kelime nasıl bitiyor?", "Dinle ve doğru tenvinli son harfi seç."] },
  };
  const EXTRA = {
    nl: { lang2: ["Kort of lang in een woord", "Luister naar het hele woord en kies het stukje dat je hoorde: kort of lang."], formQ: "Welke vorm heeft de letter hier?", forms: { loose: "los", begin: "begin", mid: "midden", end: "eind" }, sec: "sec" },
    en: { lang2: ["Short or long in a word", "Listen to the whole word and pick the part you heard: short or long."], formQ: "Which form does the letter take here?", forms: { loose: "alone", begin: "start", mid: "middle", end: "end" }, sec: "s" },
    ar: { lang2: ["قصير أم طويل في كلمة", "استمع إلى الكلمة كاملة واختر الجزء الذي سمعته: قصير أم طويل."], formQ: "ما صورة الحرف هنا؟", forms: { loose: "منفرد", begin: "أول", mid: "وسط", end: "آخر" }, sec: "ث" },
    tr: { lang2: ["Kelimede kısa mı uzun mu", "Kelimenin tamamını dinle ve duyduğun parçayı seç: kısa mı uzun mu."], formQ: "Harf burada hangi şekilde?", forms: { loose: "tek", begin: "baş", mid: "orta", end: "son" }, sec: "sn" },
  };
  const tx = () => AF.deep({ ...(TXT[lang()] || TXT.nl), ...(EXTRA[lang()] || EXTRA.nl) });

  // ---------- Arabische hulpjes ----------
  const ZWJ = "‍";
  const MARKS = /[ً-ٰٟ]/g;
  const NO_JOIN_NEXT = "اأإآٱدذرزوؤةىء";
  const clusters = (w) => w.match(/[^ً-ٰٟ\s][ً-ٰٟ]*/g) || [];
  const base = (cl) => cl[0].replace(/[أإآٱ]/, "ا");
  const joinsAt = (cl, i) => ({ prev: i > 0 && !NO_JOIN_NEXT.includes(cl[i - 1][0]) && cl[i][0] !== "ء", next: i < cl.length - 1 && !NO_JOIN_NEXT.includes(cl[i][0]) && cl[i + 1][0] !== "ء" });
  const form = (text, j) => (j.prev ? ZWJ : "") + text + (j.next ? ZWJ : "");
  const GROUPS = ["بتثني", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "كل", "هوم", "ا"];
  const similar = (letter, n) => {
    const grp = GROUPS.find((g) => g.includes(letter)) || "";
    const first = shuffle([...grp].filter((x) => x !== letter));
    const rest = shuffle([..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"].filter((x) => x !== letter && !grp.includes(x)));
    return [...first, ...rest].slice(0, n);
  };
  const LETTERS = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];
  const letterAudio = (l) => G().letterAudio[l === "ه" ? "هـ" : l] || G().letterAudio[l];
  const withAudio = (list) => list.filter((w) => G().letterAudio[w]);
  // woorden met tekst en opname: les 11 (kasra) en de woorden van de latere werelden
  const bookWords = () => [...new Set([...window.OEFEN.kasra, ...withAudio(G().echoWords || [])])].filter((w) => G().letterAudio[w] && !/\s/.test(w));

  // ---------- Vragen per soort ----------
  // opdracht: { audio, say (tekst onder de knop), promptHtml, choices: [{html, ok}], multi, ordered, full }
  const BUILD = {
    kaarten() {
      const pool = shuffle(LETTERS.filter((l) => letterAudio(l))).slice(0, 6);
      const others = [1, 1, 2, 2, 3, 3];
      return pool.map((target, m) => {
        const forms = (l) => (NO_JOIN_NEXT.includes(l) ? [l, ZWJ + l] : [l, l + ZWJ, ZWJ + l + ZWJ, ZWJ + l]);
        const mine = shuffle(forms(target)).slice(0, Math.min(3, forms(target).length));
        const noise = similar(target, others[m]).flatMap((l) => shuffle(forms(l)).slice(0, 2));
        return { target, audio: letterAudio(target), promptHtml: target, multi: true, cols: 3, choices: shuffle([...mine.map((h) => ({ html: h, ok: true })), ...noise.map((h) => ({ html: h, ok: false }))]) };
      });
    },
    woordmet() {
      // ى (alif maqsoera) klinkt als de dolkalif ـٰ: woorden met één van beide tellen mee
      const words = bookWords(), has = (w, l) => (l === "ى" ? /[ىٰ]/.test(w) : clusters(w).some((c) => base(c) === l));
      let letters = shuffle([...LETTERS, "ى"].filter((l) => l !== "ا" && letterAudio(l) && words.filter((w) => has(w, l)).length >= 1)).slice(0, 8);
      if (words.some((w) => has(w, "ى")) && !letters.includes("ى")) letters = [...letters.slice(0, 7), "ى"];
      return letters.map((target) => {
        const yes = shuffle(words.filter((w) => has(w, target)))[0];
        const near = similar(target, 3);
        // woorden zonder de letter, liefst met een letter die erop lijkt
        const no = shuffle(words.filter((w) => !has(w, target))).sort((a, b) => near.some((l) => has(b, l)) - near.some((l) => has(a, l))).slice(0, 2);
        return { target, audio: letterAudio(target), promptHtml: "👂", note: target === "ى" ? "ى = ـٰ" : "", full: yes, playAfter: G().letterAudio[yes], cols: 1, choices: shuffle([{ html: yes, ok: true }, ...no.map((h) => ({ html: h, ok: false }))]) };
      });
    },
    mist() {
      const words = shuffle(bookWords().filter((w) => { const n = clusters(w).length; return n >= 3 && n <= 5; })).slice(0, 8);
      return words.map((word) => {
        const cl = clusters(word), i = (Math.random() * cl.length) | 0, j = joinsAt(cl, i);
        const marks = cl[i].slice(1), letter = base(cl[i]);
        const gap = cl.slice(0, i).join("") + (j.prev ? ZWJ : "") + "</span><span class=\"of-gap\">؟</span><span>" + (j.next ? ZWJ : "") + cl.slice(i + 1).join("");
        const options = [{ html: form(cl[i], j), ok: true }, ...similar(letter, 3).map((l) => ({ html: form(l + marks, j), ok: false }))];
        return { target: word, audio: G().letterAudio[word], promptHtml: `<span>${gap}</span>`, full: word, cols: 4, choices: shuffle(options) };
      });
    },
    bouw() {
      const words = shuffle(window.OEFEN.kasra.filter((w) => G().letterAudio[w])).slice(0, 8);
      return words.map((word) => {
        const cl = clusters(word);
        let order = shuffle(cl.map((c, i) => i));
        if (order.every((v, k) => v === k)) order = order.reverse();
        return { target: word, audio: G().letterAudio[word], promptHtml: "", full: word, ordered: cl, cols: cl.length, choices: order.map((i) => ({ html: cl[i], text: cl[i] })) };
      });
    },
    lang() {
      const pairs = [];
      LETTERS.forEach((l) => [["َ", "ا"], ["ُ", "و"], ["ِ", "ي"]].forEach(([h, v]) => {
        const short = l + h, long = l + h + v;
        if (G().letterAudio[short] && G().letterAudio[long]) pairs.push([short, long]);
      }));
      return shuffle(pairs).slice(0, 10).map(([short, long], k) => {
        const target = Math.random() < 0.5 ? short : long;
        return { target, audio: G().letterAudio[target], promptHtml: "👂", full: target, cols: 2, choices: [{ html: short, ok: target === short }, { html: long, ok: target === long }] };
      });
    },
    tanwin() {
      const T = G().echoTanween.filter((x) => G().letterAudio[x.word] && !/\s/.test(x.word));
      const END = { damma: "ٌ", fatha: "ً", kasra: "ٍ" };
      return shuffle(T).slice(0, 8).map((x) => {
        const cl = clusters(x.word);
        // bij fatha-tanwien hoort vaak een alif achter de laatste letter
        const alif = x.kind === "fatha" && /^[اى]$/.test(cl[cl.length - 1][0]) && cl.length > 1;
        const li = cl.length - (alif ? 2 : 1), letter = cl[li][0], shadda = cl[li].includes("ّ") ? "ّ" : "";
        const prefix = cl.slice(0, li).join("");
        const j = { prev: li > 0 && !NO_JOIN_NEXT.includes(cl[li - 1][0]), next: false };
        const end = (l, kind) => form(l + shadda + END[kind] + (kind === "fatha" && l !== "ة" ? "ا" : ""), j);
        const right = end(letter, x.kind);
        const wrongKinds = Object.keys(END).filter((k) => k !== x.kind);
        const options = [{ html: right, ok: true }, ...wrongKinds.map((k) => ({ html: end(letter, k), ok: false })), { html: end(similar(letter === "ة" ? "ه" : base(letter), 1)[0], x.kind), ok: false }];
        return { target: x.word, audio: G().letterAudio[x.word], promptHtml: `<span>${prefix}${j.prev ? ZWJ : ""}</span><span class="of-gap">؟</span>`, full: x.word, cols: 4, choices: shuffle(options) };
      });
    },
  };
  // kort of lang met een heel woord: je hoort het woord en kiest het stukje (قَ of قَا) dat erin zit
  BUILD.lang2 = function () {
    const lv = (G().longVowels && G().longVowels.words) || [];
    const VOW = { alif: ["َ", "ا"], waw: ["ُ", "و"], yaa: ["ِ", "ي"] };
    const mk = (word, longPart) => {
      const cl = clusters(word), ok = [];
      cl.forEach((c, i) => {
        const m = c.slice(1);
        if (m.length !== 1 || !"َُِ".includes(m) || /[اوي]/.test(c[0]) && i === 0) return;
        const v = [["َ", "ا"], ["ُ", "و"], ["ِ", "ي"]].find((x) => x[0] === m)[1];
        const nextIsLong = cl[i + 1] && cl[i + 1][0] === v && cl[i + 1].length === 1;
        if (longPart ? nextIsLong : !nextIsLong && i < cl.length - 1) ok.push({ short: c, long: c + v });
      });
      return ok.length ? shuffle(ok)[0] : null;
    };
    const longs = shuffle(lv.filter((x) => G().letterAudio[x.word] && !/\s/.test(x.word))).map((x) => ({ w: x.word, p: mk(x.word, true) })).filter((x) => x.p);
    const shorts = shuffle(window.OEFEN.kasra.filter((w) => G().letterAudio[w])).map((w) => ({ w, p: mk(w, false) })).filter((x) => x.p);
    const pick5 = (a) => a.slice(0, 5);
    return shuffle([...pick5(longs).map((x) => ({ ...x, isLong: true })), ...pick5(shorts).map((x) => ({ ...x, isLong: false }))]).map(({ w, p, isLong }) => ({
      target: isLong ? p.long : p.short, audio: G().letterAudio[w], promptHtml: "👂", full: w, cols: 2,
      choices: shuffle([{ html: p.short, ok: !isLong }, { html: p.long, ok: isLong }]),
    }));
  };
  const WORLD = { kaarten: "oasis", woordmet: "oasis", mist: "oasis", bouw: "harakat", lang: "long", tanwin: "echo", lang2: "long" };
  const HERO = { mist: true }; // dit spel toont het personage dat juicht bij een goed antwoord
  const TIMED = { kaarten: 20 }; // seconden om te kiezen (zichtbare tijdbalk; bij 0 verschijnt de hulp, geen straf)
  const ROUTE = new RegExp(`^#/gamestage/(${Object.keys(BUILD).sort((a, b) => b.length - a.length).join("|")})(/\\w+)?`);

  // ---------- Speelscherm ----------
  let kind = null, epoch = 0, profileId = null;
  let missions = [], mi = 0, solved = [], helped = false, wrong = 0, started = 0, busy = false, step = 0;

  const activeProfile = () => { const pid = store.get("gp_active", null); return store.get("gp_profiles", []).find((p) => p.id === pid) || null; };
  function teardown() {
    kind = null; epoch++;
    window.removeEventListener("keydown", onKey); stopTimer();
    document.documentElement.classList.remove("gamestage-active");
    const section = $("gamestage");
    if (section && section.dataset.owner === "oefen") { section.hidden = true; section.innerHTML = ""; delete section.dataset.owner; }
    window.AudioManager.stop();
  }
  function setup(k) {
    const prof = activeProfile();
    if (!prof) { location.hash = "#/spel"; return; }
    profileId = prof.id; kind = k; ++epoch;
    MG.setWorld(WORLD[k]);
    const section = $("gamestage"); section.hidden = false; section.dataset.owner = "oefen";
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    const tt = tx();
    section.innerHTML = `
      <div class="chase-screen">
        <header class="chase-head">
          <button id="ofBack" class="g-icon-btn" aria-label="${tt.back}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button id="ofReplay" class="chase-replay" aria-label="${tt.listen}">🔊</button>
          <div class="chase-instr"><span class="chase-instr-text">${tt[k][0]}</span></div>
          <button id="ofHelp" class="chase-replay sling-help" aria-label="${tt.help}">💡</button>
          <div class="chase-dots" id="ofDots"></div>
        </header>
        <div class="chase-field kd-field of-field" id="ofField">
          ${HERO[k] ? '<div class="mg-hero" id="ofHero"></div>' : ""}
          ${TIMED[k] ? '<div class="of-timer" id="ofTimer"><i id="ofTimerBar"></i></div><div class="of-timer-n" id="ofTimerN"></div>' : ""}
          <button id="ofPrompt" class="kd-word of-prompt" type="button" lang="ar" dir="rtl"></button>
          <div class="of-note" id="ofNote" lang="ar" dir="rtl" hidden></div>
          <div class="of-forms-title" id="ofFormsTitle" hidden></div>
          <div class="of-forms" id="ofForms" dir="rtl" hidden></div>
          <div class="of-grid" id="ofGrid" dir="rtl"></div>
        </div>
        <div class="sling-hint">${tt[k][1]}</div>
        <div class="chase-overlay" id="ofOverlay" hidden></div>
      </div>`;
    $("ofBack").onclick = () => { location.hash = MG.returnHash(); };
    $("ofReplay").onclick = play;
    $("ofPrompt").onclick = play;
    $("ofHelp").onclick = () => help();
    window.addEventListener("keydown", onKey);
    if (HERO[k]) D.heroMount($("ofField"), profileId, "ofHero");
    restart();
  }
  // ---------- tijdbalk (alleen waar TIMED aanstaat) ----------
  let timerH = null;
  function stopTimer() { if (timerH) { clearInterval(timerH); timerH = null; } }
  function startTimer() {
    stopTimer();
    const secs = TIMED[kind]; if (!secs) return;
    const my = epoch, t0 = performance.now(), bar = $("ofTimerBar"), n = $("ofTimerN"), box = $("ofTimer");
    const tick = () => {
      if (my !== epoch || !kind) return stopTimer();
      const left = Math.max(0, secs - (performance.now() - t0) / 1000);
      if (bar) bar.style.width = (left / secs * 100) + "%";
      if (n) n.textContent = "⏱ " + Math.ceil(left) + " " + tx().sec;
      if (box) box.classList.toggle("warn", left <= 5);
      if (left <= 0) { stopTimer(); if (!busy) { help(true); startTimer(); } }
    };
    tick(); timerH = setInterval(tick, 250);
  }
  function restart() { missions = BUILD[kind](); mi = 0; solved = []; dots(); start(); }
  function dots() { const el = $("ofDots"); if (el) el.innerHTML = missions.map((_, i) => `<i class="${i < solved.length ? "done" : ""}"></i>`).join(""); }
  function play() {
    const m = missions[mi], btn = $("ofReplay");
    if (!m || !m.audio) return Promise.resolve();
    if (btn) btn.classList.add("is-playing");
    const done = () => { if (btn) btn.classList.remove("is-playing"); };
    return window.AudioManager.playLearningAudio(m.audio).then(done, done);
  }
  function start() {
    const m = missions[mi];
    helped = false; wrong = 0; busy = false; step = 0; started = performance.now();
    const prompt = $("ofPrompt");
    prompt.innerHTML = m.ordered ? `<span class="of-slots">${m.ordered.map(() => '<i class="of-gap">·</i>').join("")}</span>` : m.promptHtml;
    prompt.classList.toggle("is-ear", m.promptHtml === "👂");
    const note = $("ofNote"); if (note) { note.hidden = !m.note; note.textContent = m.note || ""; }
    resetForms();
    if (HERO[kind]) D.heroSet($("ofHero"), profileId, "idle");
    startTimer();
    $("ofHelp").classList.remove("is-used");
    const grid = $("ofGrid");
    grid.dataset.cols = Math.min(m.cols || 3, 5);
    grid.innerHTML = m.choices.map((c, i) => `<button type="button" class="of-choice" data-i="${i}" lang="ar">${c.html}</button>`).join("");
    grid.querySelectorAll(".of-choice").forEach((b) => (b.onclick = () => pick(b)));
    play();
  }
  function record(ok, chosen) {
    const m = missions[mi];
    recordAttempt(profileId, { game: kind, target: m.target, selectedLetter: chosen, correct: ok, helped, mission: mi + 1, responseTimeMs: Math.round(performance.now() - started), timestamp: Date.now() });
  }
  async function pick(btn) {
    if (busy || !kind || btn.classList.contains("is-right")) return;
    const m = missions[mi], c = m.choices[+btn.dataset.i];
    const ok = m.ordered ? c.text === m.ordered[step] : c.ok;
    record(ok, c.text || c.html.replace(/‍/g, ""));
    if (!ok) {
      busy = true; const my = epoch;
      wrong++; btn.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no");
      if (HERO[kind]) D.heroSet($("ofHero"), profileId, "sad");
      await MG.wait(700); btn.classList.remove("is-wrong");
      if (my !== epoch) return;
      if (wrong >= 2) help(true);
      busy = false; play();
      return;
    }
    btn.classList.add("is-right"); btn.classList.remove("is-help"); MG.sfx("ok");
    if (m.ordered) {
      // letter in het eerstvolgende vakje; het woord groeit mee
      // eerst de goede VORM van deze letter kiezen (los, begin, midden of eind), dan pas het vakje vullen
      busy = true;
      const placed = await askForm(m, step);
      if (placed === null) return; // spel gesloten of opnieuw begonnen
      (m.placed = m.placed || []).push(placed);
      step++;
      $("ofPrompt").innerHTML = step < m.ordered.length ? `<span>${m.placed.join("")}</span><span class="of-slots">${m.ordered.slice(step).map(() => '<i class="of-gap">·</i>').join("")}</span>` : m.full;
      if (step < m.ordered.length) { busy = false; $("ofGrid").querySelectorAll(".is-help").forEach((b) => b.classList.remove("is-help")); return; }
    }
    if (m.multi && m.choices.some((x, i) => x.ok && !$("ofGrid").querySelector(`[data-i="${i}"]`).classList.contains("is-right"))) return; // nog niet alle kaarten gevonden
    busy = true; const my = epoch;
    if (m.full && !m.ordered) $("ofPrompt").textContent = m.full;
    $("ofPrompt").classList.remove("is-ear");
    stopTimer();
    if (HERO[kind]) D.heroSet($("ofHero"), profileId, "celebrate", "hero-cheer");
    MG.fx.landOk(); solved.push({ helped, wrong }); dots();
    await MG.wait(350);
    if (my !== epoch) return;
    if (m.playAfter) await window.AudioManager.playLearningAudio(m.playAfter); else await play();
    await MG.wait(700);
    if (my !== epoch) return;
    if (mi + 1 >= missions.length) finish(); else { mi++; start(); }
  }
  function resetForms() {
    ["ofForms", "ofFormsTitle"].forEach((id) => { const e = $(id); if (e) { e.hidden = true; e.innerHTML = ""; } });
    const g = $("ofGrid"); if (g) g.hidden = false;
  }
  // Woordbouwer: laat alle vormen van de letter zien; het kind kiest de vorm die op deze plek in het woord past.
  function askForm(m, i) {
    return new Promise((resolve) => {
      const my = epoch, cl = m.ordered, j = joinsAt(cl, i), L = cl[i], t = tx();
      const right = j.prev && j.next ? "mid" : j.prev ? "end" : j.next ? "begin" : "loose";
      const text = { loose: L, begin: L + ZWJ, mid: ZWJ + L + ZWJ, end: ZWJ + L };
      const keys = shuffle(NO_JOIN_NEXT.includes(L[0]) ? ["loose", "end"] : ["loose", "begin", "mid", "end"]);
      $("ofGrid").hidden = true;
      const title = $("ofFormsTitle"), box = $("ofForms");
      title.textContent = t.formQ; title.hidden = false; box.hidden = false;
      box.style.gridTemplateColumns = `repeat(${keys.length}, 1fr)`;
      box.innerHTML = keys.map((k) => `<button type="button" class="of-choice" data-k="${k}" lang="ar"><span>${text[k]}</span><small>${t.forms[k]}</small></button>`).join("");
      let bad = 0, lock = false;
      box.querySelectorAll(".of-choice").forEach((b) => (b.onclick = async () => {
        if (lock || my !== epoch) return;
        const ok = b.dataset.k === right;
        record(ok, "vorm:" + b.dataset.k);
        if (!ok) {
          lock = true; bad++; wrong++; b.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no");
          await MG.wait(700); if (my !== epoch) return resolve(null);
          b.classList.remove("is-wrong"); lock = false;
          if (bad >= 2) box.querySelectorAll(".of-choice").forEach((x) => x.classList.toggle("is-help", x.dataset.k === right));
          return;
        }
        lock = true; b.classList.add("is-right"); MG.sfx("ok");
        await MG.wait(450); if (my !== epoch) return resolve(null);
        resetForms(); resolve(text[right]);
      }));
    });
  }
  function help(auto) {
    const m = missions[mi];
    if (!m || !kind) return;
    if (!auto) helped = true;
    $("ofHelp").classList.add("is-used");
    $("ofGrid").querySelectorAll(".of-choice").forEach((b) => {
      const c = m.choices[+b.dataset.i], good = m.ordered ? c.text === m.ordered[step] : c.ok;
      b.classList.toggle("is-help", !!good && !b.classList.contains("is-right"));
    });
    if (!auto) play();
  }
  function finish() {
    MG.finish($("ofOverlay"), {
      pid: profileId, level: 0, plain: true, stars: solved.filter((s) => !s.helped && !s.wrong).length,
      onAgain: restart, onBack: () => { location.hash = MG.returnHash(); },
    });
  }
  function onKey(e) { if (kind && e.key === "Escape") location.hash = MG.returnHash(); }

  function route() {
    const m = location.hash.match(ROUTE);
    if (!m) { if (kind) teardown(); return; }
    if (kind === m[1]) return;
    if (kind) teardown();
    setup(m[1]);
  }
  window.addEventListener("hashchange", route);
  route();
})();
