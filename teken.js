// Zet de sjadda (wereld 4) — het kind hoort een woord uit het boek en tikt de letter waarop de sjadda hoort.
// Het woord staat er zonder sjadda; na het goede antwoord komt hij op zijn plek. Route: #/gamestage/teken/1
(() => {
  "use strict";

  const ROUTE = /^#\/gamestage\/teken(\/(\w+))?/;
  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, lang, recordAttempt } = D;
  const shuffle = MG.shuffle;

  const TXT = {
    nl: { instr: "Waar hoort de sjadda?", back: "Terug", listen: "Luister opnieuw", help: "Help mij", hint: "Luister naar het woord en tik de letter die je dubbel hoort." },
    en: { instr: "Where does the shadda go?", back: "Back", listen: "Listen again", help: "Help me", hint: "Listen to the word and tap the letter you hear doubled." },
    ar: { instr: "أين توضع الشدة؟", back: "رجوع", listen: "استمع مرة أخرى", help: "ساعدني", hint: "اسمع الكلمة والمس الحرف المشدد." },
    tr: { instr: "Şedde nereye konur?", back: "Geri", listen: "Tekrar dinle", help: "Yardım et", hint: "Kelimeyi dinle ve şeddeli harfe dokun." },
  };
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t };
  const tx = () => AF.deep(TXT[lang()] || TXT.nl);

  const SHADDA = "ّ", ZWJ = "‍", MISSIONS = 8;
  const NO_JOIN_NEXT = "اأإآٱدذرزوؤةىء"; // deze letters verbinden niet met de volgende
  const clusters = (w) => w.match(/[^ً-ٰٟ][ً-ٰٟ]*/g) || [];
  // een letter los op een knop, in de vorm die hij in dit woord heeft
  function shaped(cl, i) {
    const joinsPrev = i > 0 && !NO_JOIN_NEXT.includes(cl[i - 1][0]) && cl[i][0] !== "ء";
    const joinsNext = i < cl.length - 1 && !NO_JOIN_NEXT.includes(cl[i][0]) && cl[i + 1][0] !== "ء";
    return (joinsPrev ? ZWJ : "") + cl[i].replace(SHADDA, "") + (joinsNext ? ZWJ : "");
  }

  // Woorden uit het boek (les met sjadda) met precies één sjadda en een opname
  function words() {
    const G = window.GAME;
    return G.echoWords.filter((w) => G.letterAudio[w] && w.split(SHADDA).length === 2);
  }
  function buildMissions() {
    return shuffle(words()).slice(0, MISSIONS).map((word) => {
      const cl = clusters(word);
      return { word, cl, target: cl.findIndex((c) => c.includes(SHADDA)), bare: word.replace(SHADDA, "") };
    });
  }

  let active = false, epoch = 0, profileId = null;
  let missions = [], missionIdx = 0, solved = [], helped = false, wrongThisMission = 0, missionStart = 0, busy = false;

  function activeProfile() {
    const pid = store.get("gp_active", null);
    return store.get("gp_profiles", []).find((p) => p.id === pid) || null;
  }
  function teardown() {
    active = false; epoch++;
    window.removeEventListener("keydown", onKey);
    document.documentElement.classList.remove("gamestage-active");
    const section = $("gamestage");
    if (section && section.dataset.owner === "teken") { section.hidden = true; section.innerHTML = ""; delete section.dataset.owner; }
  }
  function setup() {
    const prof = activeProfile();
    if (!prof) { location.hash = "#/spel"; return; }
    profileId = prof.id; ++epoch;
    MG.setWorld("echo");
    const section = $("gamestage"); if (!section) return;
    section.hidden = false; section.dataset.owner = "teken"; active = true;
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    missions = buildMissions(); missionIdx = 0; solved = [];
    renderChrome();
    window.addEventListener("keydown", onKey);
    startMission();
  }

  function renderChrome() {
    const tt = tx();
    $("gamestage").innerHTML = `
      <div class="chase-screen">
        <header class="chase-head">
          <button id="tkBack" class="g-icon-btn" aria-label="${tt.back}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button id="tkReplay" class="chase-replay" aria-label="${tt.listen}">🔊</button>
          <div class="chase-instr"><span class="chase-instr-text">${tt.instr}</span></div>
          <button id="tkHelp" class="chase-replay sling-help" aria-label="${tt.help}">💡</button>
          <div class="chase-dots" id="tkDots"></div>
        </header>
        <div class="chase-field kd-field" id="tkField">
          <button id="tkWord" class="kd-word" type="button" lang="ar" dir="rtl"></button>
          <div class="tk-mark" aria-hidden="true"><span lang="ar">ـّ</span></div>
          <div class="tk-letters" id="tkLetters" dir="rtl"></div>
        </div>
        <div class="sling-hint">${tt.hint}</div>
        <div class="chase-overlay" id="tkOverlay" hidden></div>
      </div>`;
    $("tkBack").onclick = () => { location.hash = MG.returnHash(); };
    $("tkReplay").onclick = () => playMissionAudio();
    $("tkWord").onclick = () => playMissionAudio();
    $("tkHelp").onclick = () => onHelp();
    updateDots();
  }
  function updateDots() {
    const el = $("tkDots"); if (!el) return;
    el.innerHTML = missions.map((_, i) => `<i class="${i < solved.length ? "done" : ""}"></i>`).join("");
  }
  function playMissionAudio() {
    const m = missions[missionIdx], btn = $("tkReplay");
    if (!m) return Promise.resolve();
    if (btn) { btn.disabled = true; btn.classList.add("is-playing"); }
    const done = () => { if (btn) { btn.disabled = false; btn.classList.remove("is-playing"); } };
    return window.AudioManager.playLearningAudio(window.GAME.letterAudio[m.word]).then(done, done);
  }
  function startMission() {
    const m = missions[missionIdx];
    helped = false; wrongThisMission = 0; busy = false; missionStart = performance.now();
    $("tkWord").textContent = m.bare;
    $("tkHelp").classList.remove("is-used");
    $("tkLetters").innerHTML = m.cl.map((_, i) => `<button class="tk-letter" type="button" data-i="${i}" lang="ar">${shaped(m.cl, i)}</button>`).join("");
    $("tkLetters").querySelectorAll(".tk-letter").forEach((b) => { b.onclick = () => pick(b); });
    playMissionAudio();
  }

  async function pick(btn) {
    if (busy || !active) return;
    busy = true; const my = epoch;
    const field = $("tkField"), m = missions[missionIdx], i = +btn.dataset.i, ok = i === m.target;
    recordAttempt(profileId, {
      game: "teken", target: m.word, selectedLetter: m.cl[i], correct: ok, helped,
      mission: missionIdx + 1, responseTimeMs: Math.round(performance.now() - missionStart), timestamp: Date.now(),
    });
    if (ok) {
      btn.classList.add("is-right"); btn.textContent = btn.textContent.replace(/^(‍?.)/, "$1" + SHADDA);
      $("tkWord").textContent = m.word; MG.fx.landOk();
      solved.push({ helped, wrong: wrongThisMission }); updateDots();
      MG.sfx("ok"); MG.banner(field, { ok: true, letter: m.word });
      const finished = missionIdx + 1 >= missions.length;
      await MG.wait(450); await playMissionAudio(); await MG.wait(500);
      MG.hideBanner(field);
      if (!active || my !== epoch) return;
      if (finished) complete(); else { missionIdx++; startMission(); }
    } else {
      wrongThisMission++; btn.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no");
      await MG.wait(700); btn.classList.remove("is-wrong");
      if (!active || my !== epoch) return;
      if (wrongThisMission >= 2) onHelp(true);
      busy = false; await window.AudioManager.playRandomRetryFeedback(); playMissionAudio();
    }
  }
  function onHelp(auto) {
    if (!active) return;
    if (!auto) helped = true;
    $("tkHelp").classList.add("is-used");
    const m = missions[missionIdx];
    $("tkLetters").querySelectorAll(".tk-letter").forEach((b) => b.classList.toggle("is-help", +b.dataset.i === m.target));
    if (!auto) playMissionAudio();
  }
  function complete() {
    MG.finish($("tkOverlay"), {
      pid: profileId, level: 0, plain: true, stars: solved.filter((s) => !s.helped && !s.wrong).length,
      onAgain: () => { missions = buildMissions(); missionIdx = 0; solved = []; updateDots(); startMission(); },
      onBack: () => { location.hash = MG.returnHash(); },
    });
  }
  function onKey(e) { if (active && e.key === "Escape") location.hash = MG.returnHash(); }

  function route() {
    const h = location.hash;
    if (!ROUTE.test(h)) { if (active) teardown(); return; }
    if (active) return;
    setup();
  }
  window.addEventListener("hashchange", route);
  route();
})();
