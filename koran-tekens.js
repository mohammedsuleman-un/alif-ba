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

  // les 33 (hamzat al-wasl): vakjes met een letter vóór de alif (وَ / فَ): de alif wordt niet gezegd. Vakjes zonder letter ervoor: de alif wordt wel gezegd.
  const WASL_SPOKEN = [1, 3, 5, 7, 9, 11, 13, 15];
  // les 35 (losse letters): de veertien vakjes in boekvolgorde
  const LOSSE = ["الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "ق", "ن", "حم", "حم عسق"];
  // woordvakjes zonder opname (bladzijde: vakjes); die doen niet mee als vraag
  const NOAUDIO = { 28: [11], 40: [4], 41: [7, 16] };
  const WOORD_PAGES = [26, 28, 29, 34, 36, 37, 40, 41];
  // bladzijde 38 en 39 (Koransymbolen): uitsneden per teken (fracties van de pagina)
  const SYMRAW = [
    { lesson: 38, x: .50, y: .246, w: .48, h: .053, answer: "sw" }, { lesson: 38, x: .50, y: .363, w: .48, h: .053, answer: "sy" },
    { lesson: 38, x: .13, y: .533, w: .75, h: .073, answer: "ss" }, { lesson: 38, x: .13, y: .645, w: .75, h: .071, answer: "ss" },
    { lesson: 38, x: .38, y: .91, w: .30, h: .047, answer: "sn" },
    ...[.2297, .3159, .4053, .4955, .5842, .6736, .7695].map((y) => ({ lesson: 39, x: .585, y, w: .29, h: .0765, answer: "sa" })),
  ];
  const POOLS = {
    noen: () => ({
      izhaar: range(1, 30).map((k) => item(30, k, "izhaar")),
      idghaam: IDGHAM31.map((k) => item(31, k, "idghaam")),
      ikhfaa: IKHFA31.map((k) => item(31, k, "ikhfaa")),
      iqlaab: IQLAAB32.map((k) => item(32, k, "iqlaab")),
    }),
    haa: () => ({ waaw: WAAW27.map((k) => item(27, k, "waaw")), yaa: YAA27.map((k) => item(27, k, "yaa")) }),
    lam: () => ({ maan: range(1, 30).map((k) => item(36, k, "maan")), zon: range(1, 30).map((k) => item(37, k, "zon")) }),
    wasl: () => ({ spoken: WASL_SPOKEN.map((k) => item(33, k, "spoken")), silent: range(1, 30).filter((k) => !WASL_SPOKEN.includes(k)).map((k) => item(33, k, "silent")) }),
    losse: () => ({ losse: LOSSE.map((t, i) => item(35, i + 1, "l" + (i + 1))) }),
    woord: () => Object.fromEntries(WOORD_PAGES.map((n) => ["p" + n, range(1, n === 41 ? 21 : 30).filter((k) => !(NOAUDIO[n] || []).includes(k)).map((k) => item(n, k, "t" + k))])),
    symbool: () => { const o = {}; SYMRAW.forEach((c) => { (o[c.answer] = o[c.answer] || []).push({ lesson: c.lesson, answer: c.answer, crop: { x: c.x, y: c.y, w: c.w, h: c.h } }); }); return o; },
  };
  // een spel met verschillende soorten vragen door elkaar (herhaling per wereld)
  const MIX = { mix5: [["haa"], ["woord", "p26_p28_p29"]], mix7: [["wasl"], ["woord", "p34"], ["losse"]], mix8: [["lam"], ["woord", "p36_p37"]], mix9: [["symbool"], ["woord", "p40_p41"]] };
  const CHOICES = {
    noen: [
      { id: "izhaar", ar: "إِظْهَار", sign: "نْ", nl: "Izhaar: soekoen, duidelijk" },
      { id: "idghaam", ar: "إِدْغَام", sign: "ـّ", nl: "Idghaam: sjadda op de volgende letter" },
      { id: "ikhfaa", ar: "إِخْفَاء", sign: "ن", nl: "Ikhfaa: er komt geen teken" },
      { id: "iqlaab", ar: "إِقْلَاب", sign: "ـۢ", nl: "Iqlaab: kleine miem" },
    ],
    haa: [{ id: "waaw", ar: "هُۥ", sign: "", nl: "Kleine waaw" }, { id: "yaa", ar: "هِۦ", sign: "", nl: "Kleine yaa" }],
    lam: [{ id: "maan", ar: "اَلْ", sign: "🌙", nl: "Maan-lam: je hoort de lam" }, { id: "zon", ar: "اَلـّ", sign: "☀️", nl: "Zon-lam: je hoort de lam niet" }],
    wasl: [{ id: "spoken", ar: "اُذْكُرْ", sign: "", nl: "Je zegt de alif: er staat geen letter voor" }, { id: "silent", ar: "وَاذْكُرْ", sign: "", nl: "Je zegt de alif niet: er staat een letter voor" }],
    losse: LOSSE.map((t, i) => ({ id: "l" + (i + 1), ar: t, sign: "", nl: "" })),
    woord: [],
    symbool: [
      { id: "sw", ar: "ۥ", sign: "", nl: "Kleine waaw" }, { id: "sy", ar: "ۦ", sign: "", nl: "Omgekeerde yaa" },
      { id: "ss", ar: "س", sign: "", nl: "Kleine seen" }, { id: "sn", ar: "ن", sign: "", nl: "Kleine noen" },
      { id: "sa", ar: "ا ۠", sign: "", nl: "Ronde soekoen op de alif" },
    ],
  };
  const TXT = {
    noen: ["Welke regel hoor je?", "Luister goed naar de noen of de tanwien en kies de regel."],
    haa: ["Welk teken komt na de haa?", "Luister naar de haa en kies de kleine waaw of de kleine yaa."],
    lam: ["Maan-lam of zon-lam?", "Luister: hoor je de lam van ال, of niet?"],
    wasl: ["Hoor je de alif?", "Luister naar het begin van het woord: zeg je de alif, of staat er een letter voor?"],
    losse: ["Welke losse letters?", "Luister en kies de losse letters die je hoort."],
    woord: ["Welk woord hoor je?", "Luister en tik het vakje met het woord dat je hoort."],
    symbool: ["Welk teken is dit?", "Kijk naar het plaatje en kies het teken uit de Koran."],
  };
  const KINDS = ["noen", "haa", "lam", "wasl", "losse", "woord", "symbool", "mix5", "mix7", "mix8", "mix9"];
  // Opdrachten in de werelden 5 t/m 9 met dit spel; "sub" = welke regels meedoen (bijv. izhaar_idghaam), "1" = alle.
  const HUBS = ["light_city", "forest_mist", "star_sky", "sunmoon_isle", "quran_library"];
  const tileOf = (lesson, k) => { const p = window.BOOK.pages.find((x) => x.n === lesson); return { p, t: p && p.tiles.find((x) => x.id === `p${lesson}_${pad(k)}`) }; };
  // het vakje als plaatje (uitgesneden uit de pagina); maxvw = maximale breedte
  function cropEl(p, t, maxvw, full) {
    const ratio = (t.w * 874) / (t.h * 1241), fx = t.w >= 1 ? 0 : (t.x / (1 - t.w)) * 100, fy = t.h >= 1 ? 0 : (t.y / (1 - t.h)) * 100;
    return `<span class="kt-tile" style="aspect-ratio:${ratio.toFixed(3)};${full ? "width:100%;min-width:0;max-height:none" : `width:${Math.min(maxvw, ratio * 24).toFixed(0)}vw`};background-image:url(${p.image});background-size:${(100 / t.w).toFixed(2)}% ${(100 / t.h).toFixed(2)}%;background-position:${fx.toFixed(2)}% ${fy.toFixed(2)}%"></span>`;
  }
  const levelFor = (k, sub) => { for (const id of HUBS) { const w = window.GAME.worlds.find((x) => x.id === id), lv = w && w.levels.find((l) => l.game === k && (l.rules || "1") === sub); if (lv) return { w, lv }; } return null; };
  const backHash = () => { const f = levelFor(kind, sub); return "#/spel/wereld/" + (f ? f.w.id : "light_city"); };
  const ROUTE = new RegExp(`^#/gamestage/(${KINDS.join("|")})(/[\\w-]+)?`);

  // het vakje uit het boek (of de uitsnede van de pagina), uitgesneden uit de pagina-afbeelding
  function tileHtml(it) {
    if (it.show) return `<span class="kt-verse"><span class="kt-ar" lang="ar" dir="rtl" style="font-size:64px">${it.show}</span></span>`;
    const p = window.BOOK.pages.find((x) => x.n === it.lesson);
    const t = it.crop ? it.crop : tileOf(it.lesson, it.k).t;
    if (!t || !p) return "";
    const rule = ((CHOICES[it.kind] || []).find((c) => c.id === it.answer) || {}).nl || "";
    return `<span class="kt-verse">${cropEl(p, t, 84)}${rule ? `<span class="kt-verse-rule">✔ ${rule}</span>` : ""}</span>`;
  }
  const rulesOf = () => sub.split("-")[0].split("_");
  // n opdrachten voor één soort; per opdracht de antwoordkeuzes
  // de vakjes per regel voor één soort, met de filter op regels en het deel i van n (zie de uitleg bij game-data.js)
  function poolsOf(k, rules, pi, pn) {
    let pools = POOLS[k](), keys = Object.keys(pools);
    const full = pools, only = (rules || []).filter((x) => pools[x]);
    if (only.length) { pools = Object.fromEntries(only.map((x) => [x, pools[x]])); keys = only; }
    // deel i van n: elke regel levert een eigen stuk van zijn vakjes, zodat elk niveau andere vakjes heeft
    if (pi && pn) pools = Object.fromEntries(keys.map((x) => [x, pools[x].slice(Math.floor((+pi - 1) * pools[x].length / +pn), Math.floor(+pi * pools[x].length / +pn))]));
    return { pools, keys, full, only };
  }
  const parseRules = (str) => { const [r, pi, pn] = String(str || "1").split("-"); return { ids: r.split("_"), pi, pn }; };
  function missionsOf(k, n, rules, pi, pn) {
    const { pools, keys, full, only } = poolsOf(k, rules, pi, pn);
    const picked = shuffle(keys.flatMap((x) => shuffle(pools[x]).slice(0, Math.ceil(n / keys.length)))).slice(0, n);
    const all = CHOICES[k], base = only.length ? all.filter((c) => only.includes(c.id)) : all;
    return picked.filter((m) => m.audio !== undefined || m.show || m.crop || m.lesson).map((m) => {
      let choices = base.length ? base : all;
      if (k === "woord") { const page = full["p" + m.lesson]; choices = shuffle([m, ...shuffle(page.filter((x) => x.k !== m.k)).slice(0, 3)]).map((x) => ({ id: "t" + x.k, tile: { lesson: x.lesson, k: x.k } })); }
      if (k === "losse") choices = shuffle(all.filter((c) => c.id !== m.answer)).slice(0, 3).concat(all.find((c) => c.id === m.answer));
      if (k === "losse") choices = shuffle(choices);
      return { ...m, kind: k, choices };
    });
  }
  function buildMissions(k) {
    const [, pi, pn] = sub.split("-");
    if (MIX[k]) {
      const per = Math.ceil(8 / MIX[k].length);
      return shuffle(MIX[k].flatMap(([x, r]) => missionsOf(x, per, r ? r.split("_") : []))).slice(0, 8);
    }
    return missionsOf(k, 8, rulesOf(), pi, pn);
  }

  let sub = "1", kind = null, epoch = 0, profileId = null, missions = [], mi = 0, solved = [], helped = false, wrong = 0, started = 0, busy = false;
  function teardown() {
    kind = null; epoch++;
    document.documentElement.classList.remove("gamestage-active");
    const s = $("gamestage");
    if (s && s.dataset.owner === "tekens") { s.hidden = true; s.innerHTML = ""; delete s.dataset.owner; }
    window.AudioManager.stop();
  }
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
          <div class="chase-instr"><span class="chase-instr-text" id="ktInstr" lang="nl" dir="ltr"></span></div>
          <button id="ktHelp" class="chase-replay sling-help" aria-label="Help mij">💡</button>
          <div class="chase-dots" id="ktDots"></div>
        </header>
        <div class="chase-field kd-field of-field">
          <button id="ktPrompt" class="kd-word of-prompt is-ear" type="button"></button>
          <div class="kt-grid" id="ktGrid"></div>
        </div>
        <div class="sling-hint" id="ktHint" lang="nl" dir="ltr"></div>
        <div class="chase-overlay" id="ktOverlay" hidden></div>
      </div>`;
    $("ktBack").onclick = () => { location.hash = backHash(); };
    $("ktReplay").onclick = play; $("ktPrompt").onclick = play; $("ktHelp").onclick = () => help();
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
  const play = () => (missions[mi] && missions[mi].audio ? window.AudioManager.playLearningAudio(missions[mi].audio) : Promise.resolve());
  function start() {
    helped = false; wrong = 0; busy = false; started = performance.now();
    const m = missions[mi];
    $("ktInstr").textContent = TXT[m.kind][0]; $("ktHint").textContent = TXT[m.kind][1];
    $("ktPrompt").innerHTML = m.show ? `<span lang="ar" dir="rtl" style="font-size:72px">${m.show}</span>` : "👂"; $("ktPrompt").classList.toggle("is-ear", !m.show); $("ktPrompt").classList.remove("is-verse");
    const wide = m.choices.some((c) => c.tile && (() => { const x = tileOf(c.tile.lesson, c.tile.k).t; return x && (x.w * 874) / (x.h * 1241) > 3; })());
    $("ktGrid").style.gridTemplateColumns = wide ? "1fr" : "";
    $("ktGrid").innerHTML = m.choices.map((c) => {
      if (c.tile) { const { p, t } = tileOf(c.tile.lesson, c.tile.k); return `<button type="button" class="of-choice kt-choice" data-id="${c.id}">${p && t ? cropEl(p, t, 40, true) : c.id}</button>`; }
      return `<button type="button" class="of-choice kt-choice" data-id="${c.id}"><span class="kt-ar" lang="ar" dir="rtl">${c.sign ? `<i>${c.sign}</i> ` : ""}${c.ar}</span>${c.nl ? `<small lang="nl" dir="ltr">${c.nl}</small>` : ""}</button>`;
    }).join("");
    $("ktGrid").querySelectorAll(".kt-choice").forEach((b) => (b.onclick = () => pick(b)));
    window.__testVraag = `${m.kind}: les ${m.lesson || "-"}, vakje ${m.k || "-"}`;
    if (mi === 0) { const my = epoch; window.AudioManager.playOnce("quiz-how").then((ok) => { if (ok !== false && my === epoch && kind && mi === 0) play(); }); } else play();
  }
  async function pick(b) {
    if (busy || !kind) return;
    busy = true; const my = epoch, m = missions[mi], ok = b.dataset.id === m.answer;
    recordAttempt(profileId, { game: m.kind, target: m.answer, selectedLetter: b.dataset.id, correct: ok, helped, mission: mi + 1, responseTimeMs: Math.round(performance.now() - started), timestamp: Date.now() });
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
  // Voor de extra spellen (koran-spellen.js en vloot.js): dezelfde vakjes en regels als de vragen van een niveau.
  // sub = "<soort>.<regels>", bijv. "woord.p26-1-2" of "mix5.1"; de soort is dan de bron van het niveau.
  const RULEKINDS = ["noen", "haa", "lam", "wasl", "symbool"];
  window.KoranTiles = {
    // pagina-afbeelding + uitsnede (breuken) van een vakje, voor spellen die op een canvas tekenen
    rect(it) { if (!it || it.show) return null; const p = window.BOOK.pages.find((x) => x.n === it.lesson), t = it.crop ? it.crop : (tileOf(it.lesson, it.k) || {}).t; return p && t ? { image: p.image, t } : null; },
    parse(sub) { const i = String(sub).indexOf("."); return i < 0 ? { src: null, rules: sub } : { src: sub.slice(0, i), rules: sub.slice(i + 1) }; },
    // [soort, regels]-paren van de bron (een mix bestaat uit meer soorten)
    parts(src, rules) { return MIX[src] ? MIX[src].map(([x, r]) => [x, r || "1"]) : [[src, rules]]; },
    // alle vakjes met opname (plat), of per regel (alleen soorten met regels)
    items(src, rules) {
      const out = [];
      this.parts(src, rules).forEach(([k, r]) => { if (!POOLS[k]) return; const q = parseRules(r), { pools } = poolsOf(k, q.ids, q.pi, q.pn); Object.values(pools).forEach((arr) => arr.forEach((it) => { if (it.audio && it.lesson) out.push({ ...it, kind: k }); })); });
      return out;
    },
    classes(src, rules) {
      const part = this.parts(src, rules).find(([k]) => RULEKINDS.includes(k)); if (!part) return null;
      const [k, r] = part, q = parseRules(r), { pools } = poolsOf(k, q.ids, q.pi, q.pn), out = {};
      Object.entries(pools).forEach(([c, arr]) => { if (arr.length) out[c] = arr.map((it) => ({ ...it, kind: k })); });
      return Object.keys(out).length >= 2 ? { kind: k, classes: out } : null;
    },
    choice(kind, id) { return (CHOICES[kind] || []).find((c) => c.id === id) || null; },
    crop(it, maxvw, full) {
      const p = window.BOOK.pages.find((x) => x.n === it.lesson), t = it.crop || (p && p.tiles.find((x) => x.id === `p${it.lesson}_${pad(it.k)}`));
      return p && t ? cropEl(p, t, maxvw, full) : "";
    },
    back(src, rules) { const f = levelFor(src, rules); if (!f) return "#/spel/kaart"; return `#/spel/niveau/${f.w.id}/${f.lv.n}`; },
  };
  window.addEventListener("hashchange", route);
  route();
})();
