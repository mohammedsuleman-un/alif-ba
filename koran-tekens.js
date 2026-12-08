// Wereld 5 (proef): Koran-tekens uit het boek. Het kind luistert en kiest; daarna verschijnt het vakje uit het boek.
//   noen : noen sakina / tanwien: izhaar, idghaam, ikhfaa of iqlaab   (lessen 30, 31, 32)
//   haa  : haa van het voornaamwoord: kleine waaw of kleine yaa       (les 27)
//   lam  : maan-lam (je hoort de lam) of zon-lam (je hoort hem niet)  (lessen 36, 37)
// Route: #/gamestage/<soort>/1. LET OP: de indeling per vakje moet door een docent worden nagekeken.
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, lang, recordAttempt } = D;
  const shuffle = MG.shuffle;
  const pad = (n) => String(n).padStart(2, "0");

  // opname van vakje k op boekles n: audio/Page<n-4>-<k>
  const item = (lesson, k, answer) => ({ lesson, k, answer, audio: `audio/Page${lesson - 4}-${pad(k)}` });
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // les 31: alleen vakjes met precies één soort regel (gemengde vakjes zijn weggelaten; vakje 3 heeft geen opname)
  const IKHFA31 = [1, 2, 4, 5, 6, 7, 8, 10, 14, 17, 23, 24, 25, 28, 29, 31, 32, 35];
  const IDGHAM31 = [12, 18, 19, 22, 30];
  // les 32: vakjes 1-19 hebben het rode miem-teken (iqlaab). Vakjes 20-30 zijn herhalingsvakjes zonder dat teken en horen bij andere regels
  // (bijv. vakje 29 "متاعا لكم" = tanwien + lam = idghaam, niet iqlaab; vakje 20 "شيء قدير" = ikhfaa), dus doen die niet mee.
  const IQLAAB32 = range(1, 19);
  // les 27: kleine waaw of kleine yaa (vakje 14 is niet duidelijk leesbaar en doet niet mee)
  const WAAW27 = [1, 2, 3, 4, 5, 11, 12, 13, 17, 20, 22, 23, 24, 29];
  const YAA27 = [6, 7, 8, 9, 10, 15, 16, 18, 19, 21, 25, 26, 27, 28, 30];

  const POOLS = {
    noen: () => ({
      izhaar: range(1, 30).map((k) => item(30, k, "izhaar")),
      idghaam: IDGHAM31.map((k) => item(31, k, "idghaam")),
      ikhfaa: IKHFA31.map((k) => item(31, k, "ikhfaa")),
      iqlaab: IQLAAB32.map((k) => item(32, k, "iqlaab")),
    }),
    haa: () => ({ waaw: WAAW27.map((k) => item(27, k, "waaw")), yaa: YAA27.map((k) => item(27, k, "yaa")) }),
    lam: () => ({ maan: range(1, 30).map((k) => item(36, k, "maan")), zon: range(1, 30).map((k) => item(37, k, "zon")) }),
  };
  const CHOICES = {
    noen: [
      { id: "izhaar", ar: "إِظْهَار", sign: "نْ", nl: "Izhaar: soekoen, duidelijk" },
      { id: "idghaam", ar: "إِدْغَام", sign: "ـّ", nl: "Idghaam: sjadda op de volgende letter" },
      { id: "ikhfaa", ar: "إِخْفَاء", sign: "ن", nl: "Ikhfaa: er komt geen teken" },
      { id: "iqlaab", ar: "إِقْلَاب", sign: "ـۢ", nl: "Iqlaab: kleine miem" },
    ],
    haa: [{ id: "waaw", ar: "هُۥ", sign: "", nl: "Kleine waaw" }, { id: "yaa", ar: "هِۦ", sign: "", nl: "Kleine yaa" }],
    lam: [{ id: "maan", ar: "اَلْ", sign: "🌙", nl: "Maan-lam: je hoort de lam" }, { id: "zon", ar: "اَلـّ", sign: "☀️", nl: "Zon-lam: je hoort de lam niet" }],
  };
  const TXT = {
    noen: ["Welke regel hoor je?", "Luister goed naar de noen of de tanwien en kies de regel."],
    haa: ["Welk teken komt na de haa?", "Luister naar de haa en kies de kleine waaw of de kleine yaa."],
    lam: ["Maan-lam of zon-lam?", "Luister: hoor je de lam van ال, of niet?"],
  };
  // Wereld 5 (Lichtstad) en wereld 6 (Mistbos) hebben opdrachten met dit spel; "sub" = welke regels meedoen (bijv. izhaar_idghaam), "1" = alle.
  const HUBS = ["light_city", "forest_mist"];
  const levelFor = (k, sub) => { for (const id of HUBS) { const w = window.GAME.worlds.find((x) => x.id === id), lv = w && w.levels.find((l) => l.game === k && (l.rules || "1") === sub); if (lv) return { w, lv }; } return null; };
  const backHash = () => { const f = levelFor(kind, sub); return "#/spel/wereld/" + (f ? f.w.id : "light_city"); };
  const ROUTE = /^#\/gamestage\/(noen|haa|lam)(\/[\w-]+)?/;

  // het vakje uit het boek, uitgesneden uit de pagina-afbeelding
  function tileHtml(it) {
    const p = window.BOOK.pages.find((x) => x.n === it.lesson);
    const t = p && p.tiles.find((x) => x.id === `p${it.lesson}_${pad(it.k)}`);
    if (!t) return "";
    const ratio = (t.w * 874) / (t.h * 1241);
    const rule = (CHOICES[kind].find((c) => c.id === it.answer) || {}).nl || "";
    return `<span class="kt-verse"><span class="kt-tile" style="aspect-ratio:${ratio.toFixed(3)};width:${Math.min(84, ratio * 24).toFixed(0)}vw;background-image:url(${p.image});background-size:${(100 / t.w).toFixed(2)}% ${(100 / t.h).toFixed(2)}%;background-position:${((t.x / (1 - t.w)) * 100).toFixed(2)}% ${((t.y / (1 - t.h)) * 100).toFixed(2)}%"></span><span class="kt-verse-rule">✔ ${rule}</span></span>`;
  }
  function buildMissions(kind) {
    let pools = POOLS[kind](), keys = Object.keys(pools);
    const [, pi, pn] = sub.split("-"), only = rulesOf().filter((x) => pools[x]);
    if (only.length) { pools = Object.fromEntries(only.map((x) => [x, pools[x]])); keys = only; }
    // deel i van n: elke regel levert een eigen stuk van zijn vakjes, zodat elk niveau andere vakjes heeft
    if (pi && pn) pools = Object.fromEntries(keys.map((x) => [x, pools[x].slice(Math.floor((+pi - 1) * pools[x].length / +pn), Math.floor(+pi * pools[x].length / +pn))]));
    const total = kind === "noen" ? 8 : 8;
    return shuffle(keys.flatMap((k) => shuffle(pools[k]).slice(0, Math.ceil(total / keys.length)))).slice(0, total);
  }

  let sub = "1", kind = null, epoch = 0, profileId = null, missions = [], mi = 0, solved = [], helped = false, wrong = 0, started = 0, busy = false;
  function teardown() {
    kind = null; epoch++;
    document.documentElement.classList.remove("gamestage-active");
    const s = $("gamestage");
    if (s && s.dataset.owner === "tekens") { s.hidden = true; s.innerHTML = ""; delete s.dataset.owner; }
    window.AudioManager.stop();
  }
  const rulesOf = () => sub.split("-")[0].split("_");
  const choicesNow = () => { const only = rulesOf(), all = CHOICES[kind], f = all.filter((c) => only.includes(c.id)); return f.length ? f : all; };
  function setup(k, sb) {
    const pid = store.get("gp_active", null);
    if (!pid) { location.hash = "#/spel"; return; }
    profileId = pid; sub = sb || "1"; kind = k; ++epoch; MG.setWorld("echo");
    const section = $("gamestage"); section.hidden = false; section.dataset.owner = "tekens";
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    section.innerHTML = `
      <div class="chase-screen">
        <header class="chase-head">
          <button id="ktBack" class="g-icon-btn" aria-label="Terug"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button id="ktReplay" class="chase-replay" aria-label="Luister opnieuw">🔊</button>
          <div class="chase-instr"><span class="chase-instr-text">${TXT[k][0]}</span></div>
          <button id="ktHelp" class="chase-replay sling-help" aria-label="Help mij">💡</button>
          <div class="chase-dots" id="ktDots"></div>
        </header>
        <div class="chase-field kd-field of-field">
          <button id="ktPrompt" class="kd-word of-prompt is-ear" type="button"></button>
          <div class="kt-grid">${choicesNow().map((c) => `<button type="button" class="of-choice kt-choice" data-id="${c.id}"><span class="kt-ar" lang="ar" dir="rtl">${c.sign ? `<i>${c.sign}</i> ` : ""}${c.ar}</span><small>${c.nl}</small></button>`).join("")}</div>
        </div>
        <div class="sling-hint">${TXT[k][1]}</div>
        <div class="chase-overlay" id="ktOverlay" hidden></div>
      </div>`;
    $("ktBack").onclick = () => { location.hash = backHash(); };
    $("ktReplay").onclick = play; $("ktPrompt").onclick = play; $("ktHelp").onclick = () => help();
    section.querySelectorAll(".kt-choice").forEach((b) => (b.onclick = () => pick(b)));
    restart();
  }
  // Lichtstad (wereld 5): een uitgespeeld spel telt als gehaald niveau. Sterren: 3 = bijna foutloos, 2 = redelijk, 1 = gehaald.
  function markLevel(k, good) {
    const f = levelFor(k, sub); if (!f) return;
    const w = f.w, lv = f.lv;
    const key = `gp_state_${profileId}`, s = store.get(key, null) || { xp: 0, coins: 0, mastery: {}, levels: {}, badges: [], lastActivity: null };
    s.levels = s.levels || {};
    const id = `${w.id}_l${lv.n}`, old = s.levels[id] || {}, stars = good >= missions.length - 1 ? 3 : good >= missions.length / 2 ? 2 : 1;
    s.levels[id] = { ...old, stars: Math.max(old.stars || 0, stars), attempts: (old.attempts || 0) + 1 };
    if (lv.badge) { s.badges = s.badges || []; if (!s.badges.includes(lv.badge)) s.badges.push(lv.badge); }
    s.lastActivity = Date.now();
    store.set(key, s);
  }
  function restart() { missions = buildMissions(kind); mi = 0; solved = []; dots(); start(); }
  function dots() { const el = $("ktDots"); if (el) el.innerHTML = missions.map((_, i) => `<i class="${i < solved.length ? "done" : ""}"></i>`).join(""); }
  const play = () => (missions[mi] ? window.AudioManager.playLearningAudio(missions[mi].audio) : Promise.resolve());
  function start() {
    helped = false; wrong = 0; busy = false; started = performance.now();
    $("ktPrompt").innerHTML = "👂"; $("ktPrompt").classList.add("is-ear"); $("ktPrompt").classList.remove("is-verse");
    $("gamestage").querySelectorAll(".kt-choice").forEach((b) => b.classList.remove("is-right", "is-wrong", "is-help"));
    window.__testVraag = `${kind}: les ${missions[mi].lesson}, vakje ${missions[mi].k}`;
    play();
  }
  async function pick(b) {
    if (busy || !kind) return;
    busy = true; const my = epoch, m = missions[mi], ok = b.dataset.id === m.answer;
    recordAttempt(profileId, { game: kind, target: m.answer, selectedLetter: b.dataset.id, correct: ok, helped, mission: mi + 1, responseTimeMs: Math.round(performance.now() - started), timestamp: Date.now() });
    if (!ok) {
      wrong++; b.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no");
      await MG.wait(700); b.classList.remove("is-wrong");
      if (my !== epoch) return;
      if (wrong >= 2) help(true);
      busy = false; play(); return;
    }
    b.classList.remove("is-help"); b.classList.add("is-right"); MG.sfx("ok"); MG.fx.landOk();
    $("ktPrompt").classList.remove("is-ear"); $("ktPrompt").classList.add("is-verse"); $("ktPrompt").innerHTML = tileHtml(m);
    solved.push({ helped, wrong }); dots();
    await MG.wait(350); if (my !== epoch) return;
    await play(); await MG.wait(1600); if (my !== epoch) return;
    if (mi + 1 >= missions.length) { markLevel(kind, solved.filter((x) => !x.helped && !x.wrong).length); MG.finish($("ktOverlay"), { pid: profileId, level: 0, plain: true, stars: solved.filter((s) => !s.helped && !s.wrong).length, onAgain: () => { $("ktOverlay").hidden = true; restart(); }, onBack: () => { location.hash = backHash(); } }); }
    else { mi++; start(); }
  }
  function help(auto) {
    const m = missions[mi]; if (!m || !kind) return;
    if (!auto) { helped = true; play(); }
    $("gamestage").querySelectorAll(".kt-choice").forEach((b) => b.classList.toggle("is-help", b.dataset.id === m.answer));
  }
  function route() {
    const m = location.hash.match(ROUTE);
    if (!m) { if (kind) teardown(); return; }
    const sb = (m[2] || "/1").slice(1);
    if (kind === m[1] && sub === sb) return;
    if (kind) teardown();
    setup(m[1], sb);
  }
  window.addEventListener("hashchange", route);
  route();
})();
