// Wereldtoets: een kind dat de stof al kent, slaat een wereld over. 10 vragen (luister en kies), zonder hulp en
// zonder herkansing per vraag; bij 8 of meer goed tellen alle niveaus van die wereld als gehaald en gaat de volgende open.
// Route: #/gamestage/toets/<wereld-id>. Op de wereldkaart verschijnt de knop zolang er nog niveaus open staan.
(() => {
  "use strict";

  const ROUTE = /^#\/gamestage\/toets\/(\w+)/;
  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, lang } = D;
  const shuffle = MG.shuffle;
  // wereld 1 (de letters) heeft een langere toets met nadruk op de moeilijke letters en hun vormen in het woord
  const isOasis = (w) => !!w && w.id === "letter_oasis";
  const nQuestions = (w) => (isOasis(w) ? 14 : 10), passMark = (w) => (isOasis(w) ? 11 : 8);
  const FOCUS = [..."فثضصظطعهخحجذ"]; // letters die extra geoefend worden
  const NOJOIN = "ادذرزو"; // letters die niet aan de volgende vastzitten
  const ZWJ = "‍";
  const norm = (x) => x.replace(/ـ/g, "");
  const GROUPS = ["بتثني", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "كل", "هوم"];
  const POS = {
    nl: { begin: "aan het begin van een woord", mid: "in het midden van een woord", end: "aan het eind van een woord", hint: "Zoek de letter die je hoort" },
    en: { begin: "at the start of a word", mid: "in the middle of a word", end: "at the end of a word", hint: "Find the letter you hear" },
    ar: { begin: "في أول الكلمة", mid: "في وسط الكلمة", end: "في آخر الكلمة", hint: "ابحث عن الحرف الذي تسمعه" },
    tr: { begin: "kelimenin başında", mid: "kelimenin ortasında", end: "kelimenin sonunda", hint: "Duyduğun harfi bul" },
  };
  const formsOf = (l) => (NOJOIN.includes(l) ? { end: ZWJ + l } : { begin: l + ZWJ, mid: ZWJ + l + ZWJ, end: ZWJ + l });

  const TXT = {
    nl: { btn: "Toets: wereld overslaan", title: "Toets", intro: (n, p) => `Je krijgt ${n} vragen. Heb je er ${p} of meer goed, dan sla je deze wereld over. Er is geen hulp.`, start: "Start de toets", back: "Terug", listen: "Luister opnieuw", ask: "Wat hoor je?", pass: "Geslaagd!", passSub: (g, n) => `${g} van de ${n} goed. Deze wereld is klaar.`, fail: "Nog niet", failSub: (g, n, p) => `${g} van de ${n} goed. Je hebt er ${p} nodig. Oefen en probeer het later opnieuw.`, next: "Naar de volgende wereld", again: "Opnieuw proberen", map: "Terug naar de wereld" },
    en: { btn: "Test: skip this world", title: "Test", intro: (n, p) => `You get ${n} questions. With ${p} or more correct you skip this world. No help.`, start: "Start the test", back: "Back", listen: "Listen again", ask: "What do you hear?", pass: "Passed!", passSub: (g, n) => `${g} of ${n} correct. This world is done.`, fail: "Not yet", failSub: (g, n, p) => `${g} of ${n} correct. You need ${p}. Practise and try again later.`, next: "To the next world", again: "Try again", map: "Back to the world" },
    ar: { btn: "اختبار: تجاوز هذا العالم", title: "اختبار", intro: (n, p) => `ستجيب عن ${n} أسئلة. إذا أصبت في ${p} أو أكثر تتجاوز هذا العالم. بدون مساعدة.`, start: "ابدأ الاختبار", back: "رجوع", listen: "استمع مرة أخرى", ask: "ماذا تسمع؟", pass: "نجحت!", passSub: (g, n) => `${g} من ${n} صحيحة. أتممت هذا العالم.`, fail: "ليس بعد", failSub: (g, n, p) => `${g} من ${n} صحيحة. تحتاج ${p}. تدرّب ثم أعد المحاولة.`, next: "إلى العالم التالي", again: "أعد المحاولة", map: "العودة إلى العالم" },
    tr: { btn: "Sınav: bu dünyayı atla", title: "Sınav", intro: (n, p) => `${n} soru geliyor. ${p} veya daha fazlasını bilirsen bu dünyayı atlarsın. Yardım yok.`, start: "Sınava başla", back: "Geri", listen: "Tekrar dinle", ask: "Ne duyuyorsun?", pass: "Geçtin!", passSub: (g, n) => `${n} sorudan ${g} doğru. Bu dünya tamam.`, fail: "Henüz değil", failSub: (g, n, p) => `${n} sorudan ${g} doğru. ${p} gerekli. Çalış ve sonra tekrar dene.`, next: "Sonraki dünyaya", again: "Tekrar dene", map: "Dünyaya dön" },
  };
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t };
  const tx = () => AF.deep(TXT[lang()] || TXT.nl);

  const worldById = (id) => window.GAME.worlds.find((w) => w.id === id);
  const stateKey = () => `gp_state_${store.get("gp_active", null)}`;
  const loadState = () => store.get(stateKey(), null) || { xp: 0, coins: 0, mastery: {}, levels: {}, badges: [], lastActivity: null };
  const levelId = (w, l) => `${w.id}_l${l.n}`;
  const isDone = (w) => { const s = loadState(); return w.levels.every((l) => s.levels && s.levels[levelId(w, l)]); };
  function isOpen(w) {
    if (!w.requires || (window.Account && window.Account.isPreview && window.Account.isPreview())) return true;
    const req = worldById(w.requires), s = loadState();
    return !req || !!(s.levels && s.levels[levelId(req, req.levels[req.levels.length - 1])]);
  }
  // alles wat in deze wereld geoefend wordt en een opname heeft
  const pool = (w) => [...new Set(w.levels.flatMap((l) => [...(l.letters || []), ...(l.review || [])]))].filter((x) => window.GAME.letterAudio[x]);
  const bare = (x) => x.replace(/[ً-ٰٟ]/g, "");
  function buildOasis(w) {
    const all = pool(w), keyOf = new Map(all.map((x) => [norm(x), x]));
    const focus = shuffle(FOCUS.filter((f) => keyOf.has(f))), rest = shuffle([...keyOf.keys()].filter((x) => !FOCUS.includes(x)));
    const picks = [...focus.slice(0, 11), ...rest.slice(0, 3)];
    const nearOf = (l, joinOnly) => {
      const g = GROUPS.find((x) => x.includes(l)) || "";
      const pool2 = [...keyOf.keys()].filter((x) => x !== l && (!joinOnly || !NOJOIN.includes(x)));
      return shuffle(pool2).sort((a, b) => (g.includes(b) ? 1 : 0) - (g.includes(a) ? 1 : 0)).slice(0, 3);
    };
    // de eerste 5 letters van de focuslijst komen als "vorm in het woord" (de letter zoeken in begin/midden/eind-vorm)
    const formSet = new Set(picks.filter((l) => FOCUS.includes(l)).slice(0, 5));
    return shuffle(picks.map((l) => {
      const target = keyOf.get(l);
      if (formSet.has(l)) {
        const mine = formsOf(l), pos = shuffle(Object.keys(mine))[0];
        // alleen letters die in deze plek dezelfde vorm kunnen hebben (letters die niet vastzitten hebben geen begin/midden)
        const opts = shuffle([l, ...nearOf(l, pos !== "end")]);
        const html = (x) => (formsOf(x)[pos] || formsOf(x).end);
        return { target, mode: "form", pos, choices: opts.map((x) => ({ id: keyOf.get(x), html: html(x) })) };
      }
      const opts = shuffle([l, ...nearOf(l, false)]);
      return { target, mode: "plain", choices: opts.map((x) => ({ id: keyOf.get(x), html: norm(x), pics: formsOf(x) })) };
    }));
  }
  function buildQuestions(w) {
    if (isOasis(w)) return buildOasis(w);
    const all = pool(w);
    return shuffle(all).slice(0, nQuestions(w)).map((target) => {
      // afleiders die erop lijken: zelfde kale letters of zelfde beginletter eerst
      const near = shuffle(all.filter((x) => x !== target)).sort((a, b) => score(b, target) - score(a, target));
      return { target, choices: shuffle([target, ...near.slice(0, 3)]).map((c) => ({ id: c, html: c })) };
    });
  }
  const score = (x, t) => (bare(x) === bare(t) ? 4 : 0) + (bare(x)[0] === bare(t)[0] ? 2 : 0) + (Math.abs(x.length - t.length) <= 1 ? 1 : 0);

  let active = false, epoch = 0, world = null, qs = [], qi = 0, good = 0, busy = false;

  function teardown() {
    active = false; epoch++;
    document.documentElement.classList.remove("gamestage-active");
    const section = $("gamestage");
    if (section && section.dataset.owner === "toets") { section.hidden = true; section.innerHTML = ""; delete section.dataset.owner; }
    window.AudioManager.stop();
  }
  const back = () => { location.hash = `#/spel/wereld/${world.id}`; };
  function frame(inner) {
    const t = tx();
    $("gamestage").innerHTML = `
      <div class="chase-screen">
        <header class="chase-head">
          <button id="tsBack" class="g-icon-btn" aria-label="${t.back}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <div class="chase-instr"><span class="chase-instr-text">🎓 ${t.title} · ${world.title[lang()] || world.title.nl}</span></div>
          <div class="chase-dots" id="tsDots"></div>
        </header>
        <div class="chase-field kd-field ts-field">${inner}</div>
      </div>`;
    $("tsBack").onclick = back;
  }
  function setup(id) {
    const w = worldById(id);
    if (!w || !store.get("gp_active", null) || !isOpen(w)) { location.hash = "#/spel"; return; }
    world = w; ++epoch; active = true;
    const section = $("gamestage"); section.hidden = false; section.dataset.owner = "toets";
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    const t = tx();
    frame(`<div class="ts-card"><div class="ts-icon">🎓</div><p>${t.intro(nQuestions(world), passMark(world))}</p><button type="button" id="tsStart" class="g-cta">${t.start}</button></div>`);
    $("tsStart").onclick = () => { qs = buildQuestions(world); qi = 0; good = 0; ask(); };
  }
  const play = () => window.AudioManager.playLearningAudio(window.GAME.letterAudio[qs[qi].target]);
  function ask() {
    const t = tx(), q = qs[qi];
    frame(`<p class="ts-ask">${t.ask}</p><button type="button" id="tsPlay" class="chase-replay ts-play" aria-label="${t.listen}">🔊</button>
      ${q.mode === "form" ? `<p class="ts-ask-sub">${(POS[lang()] || POS.nl).hint}: ${(POS[lang()] || POS.nl)[q.pos]}</p>` : ""}
      <div class="ts-grid" dir="rtl">${q.choices.map((c, i) => `<button type="button" class="kd-choice ts-choice" data-i="${i}" lang="ar"><span>${c.html}</span>${c.pics ? `<span class="ts-forms" aria-hidden="true">${Object.values(c.pics).map((f) => `<span>${f}</span>`).join("")}</span>` : ""}</button>`).join("")}</div>`);
    $("tsDots").innerHTML = qs.map((_, i) => `<i class="${i < qi ? "done" : ""}"></i>`).join("");
    busy = false;
    $("tsPlay").onclick = play;
    $("gamestage").querySelectorAll(".ts-choice").forEach((b) => (b.onclick = () => pick(b)));
    play();
  }
  async function pick(b) {
    if (busy || !active) return;
    busy = true; const my = epoch, q = qs[qi], ok = q.choices[+b.dataset.i].id === q.target;
    if (ok) good++;
    b.classList.add(ok ? "is-right" : "is-wrong"); MG.sfx(ok ? "ok" : "no");
    window.AudioManager.stop();
    await MG.wait(800);
    if (!active || my !== epoch) return;
    qi++; if (qi < qs.length) ask(); else result();
  }
  function result() {
    const t = tx(), PASS = passMark(world), passed = good >= PASS, n = qs.length;
    if (passed) {
      const s = loadState(); s.levels = s.levels || {};
      world.levels.forEach((l) => { const id = levelId(world, l); if (!s.levels[id]) s.levels[id] = { stars: 1, attempts: 1, viaTest: true }; });
      s.lastActivity = Date.now();
      localStorage.setItem(stateKey(), JSON.stringify(s));
    }
    const next = window.GAME.worlds.find((w) => w.requires === world.id);
    frame(`<div class="ts-card"><div class="ts-icon">${passed ? "🏆" : "💪"}</div><h2>${passed ? t.pass : t.fail}</h2><p>${passed ? t.passSub(good, n) : t.failSub(good, n, PASS)}</p>
      ${passed && next ? `<button type="button" id="tsNext" class="g-cta">${t.next}</button>` : ""}${!passed ? `<button type="button" id="tsAgain" class="g-cta">${t.again}</button>` : ""}<button type="button" id="tsMap" class="g-add">${t.map}</button></div>`);
    if (passed && $("tsNext")) $("tsNext").onclick = () => { location.hash = `#/spel/wereld/${next.id}`; };
    if ($("tsAgain")) $("tsAgain").onclick = () => { qs = buildQuestions(world); qi = 0; good = 0; ask(); };
    $("tsMap").onclick = back;
  }

  // Knop op de wereldkaart
  function button() {
    let el = $("toetsBtn");
    const m = location.hash.match(/^#\/spel\/wereld\/(\w+)/), w = m && worldById(m[1]);
    const show = !!(w && store.get("gp_active", null) && isOpen(w) && !isDone(w) && pool(w).length >= 4);
    if (!show) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("a"); el.id = "toetsBtn"; el.className = "toets-btn"; document.body.appendChild(el); }
    el.href = `#/gamestage/toets/${w.id}`;
    el.textContent = "🎓 " + tx().btn;
  }
  function route() {
    button();
    const m = location.hash.match(ROUTE);
    if (!m) { if (active) teardown(); return; }
    if (active) teardown();
    setup(m[1]);
  }
  window.addEventListener("hashchange", route);
  route();
})();
