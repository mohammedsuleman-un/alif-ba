// Twee extra spellen voor wereld 5 t/m 9, met dezelfde vakjes uit het boek als de vragen van het niveau (zie KoranTiles in koran-tekens.js):
//   memory : "Luister-memory": aan elk geluid hoort één vakje; tik een geluid en dan het vakje dat erbij hoort
//   zoek   : "Zoek de regel": tik alle vakjes die bij de genoemde regel horen
// Route: #/gamestage/memory/<soort>.<regels> en #/gamestage/zoek/<soort>.<regels>, bijv. memory/woord.p26-1-2 of zoek/mix5.1
(() => {
  "use strict";

  const ROUTE = /^#\/gamestage\/(memory|zoek)\/([\w.-]+)/;
  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, recordAttempt } = D;
  const shuffle = MG.shuffle;
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t };

  const TXT = {
    memory: ["Welk vakje hoort bij het geluid?", "Tik een geluid, luister, en tik dan het vakje dat erbij hoort."],
    zoek: ["Tik alle vakjes met deze regel", "Zoek de vakjes die bij de regel horen."],
  };
  const MARKS = ["🔔", "⭐", "🌙", "☀️"];

  let kind = null, src = null, rules = null, epoch = 0, profileId = null, busy = false;
  let rounds = [], ri = 0, wrong = 0, started = 0, solved = [], selected = -1, found = 0, matched = 0, helped = false;

  function teardown() {
    kind = null; epoch++;
    document.documentElement.classList.remove("gamestage-active");
    const s = $("gamestage");
    if (s && s.dataset.owner === "spel2") { s.hidden = true; s.innerHTML = ""; delete s.dataset.owner; }
    window.AudioManager.stop();
  }
  const backHash = () => window.KoranTiles.back(src, rules);

  // ---------- Rondes ----------
  function buildMemory() {
    const items = shuffle(window.KoranTiles.items(src, rules));
    const per = Math.min(4, Math.max(2, Math.floor(items.length / 2)));
    const out = [];
    for (let i = 0; i + per <= items.length && out.length < 2; i += per) out.push({ pairs: items.slice(i, i + per) });
    return out;
  }
  function buildZoek() {
    const c = window.KoranTiles.classes(src, rules); if (!c) return [];
    const keys = Object.keys(c.classes), out = [];
    for (let i = 0; i < 5; i++) {
      const target = keys[i % keys.length];
      const good = shuffle(c.classes[target]).slice(0, 3);
      const others = shuffle(keys.filter((k) => k !== target).flatMap((k) => c.classes[k])).slice(0, 3);
      out.push({ kind: c.kind, target, tiles: shuffle([...good.map((x) => ({ ...x, good: true })), ...others.map((x) => ({ ...x, good: false }))]), need: good.length });
    }
    return shuffle(out);
  }

  // ---------- Scherm ----------
  function setup(k, sb) {
    const pid = store.get("gp_active", null);
    if (!pid) { location.hash = "#/spel"; return; }
    const p = window.KoranTiles.parse(sb);
    if (!p.src) { location.hash = "#/spel/kaart"; return; }
    profileId = pid; kind = k; src = p.src; rules = p.rules; ++epoch; busy = false;
    const section = $("gamestage"); section.hidden = false; section.dataset.owner = "spel2";
    document.documentElement.classList.add("gamestage-active");
    document.documentElement.dir = dir();
    section.innerHTML = `
      <div class="chase-screen">
        <header class="chase-head">
          <button id="ksBack" class="g-icon-btn" aria-label="Terug"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <div class="chase-instr"><span class="chase-instr-text" id="ksInstr" lang="nl" dir="ltr">${TXT[k][0]}</span></div>
          <button id="ksHelp" class="chase-replay sling-help" aria-label="Help mij">💡</button>
          <div class="chase-dots" id="ksDots"></div>
        </header>
        <div class="chase-field kd-field of-field ks-field" id="ksField"></div>
        <div class="sling-hint" lang="nl" dir="ltr">${TXT[k][1]}</div>
        <div class="chase-overlay" id="ksOverlay" hidden></div>
      </div>`;
    $("ksBack").onclick = () => { location.hash = backHash(); };
    $("ksHelp").onclick = () => help();
    restart();
    window.AudioManager.playOnce(k + "-how");
  }
  function restart() {
    rounds = kind === "memory" ? buildMemory() : buildZoek();
    ri = 0; solved = []; helped = false;
    if (!rounds.length) { $("ksField").innerHTML = `<p class="ks-empty" lang="nl">Dit spel past niet bij dit niveau.</p>`; return; }
    dots(); startRound();
  }
  function dots() { const el = $("ksDots"); if (el) el.innerHTML = rounds.map((_, i) => `<i class="${i < solved.length ? "done" : ""}"></i>`).join(""); }

  function startRound() {
    wrong = 0; found = 0; matched = 0; selected = -1; busy = false; started = performance.now();
    const r = rounds[ri], f = $("ksField"), K = window.KoranTiles;
    if (kind === "memory") {
      const tiles = shuffle(r.pairs.map((it, i) => ({ it, i })));
      const wide = r.pairs.some((it) => { const c = K.crop(it, 40, true); return /aspect-ratio:([\d.]+)/.test(c) && +RegExp.$1 > 3; });
      f.innerHTML = `
        <div class="ks-sounds">${r.pairs.map((it, i) => `<button type="button" class="of-choice ks-sound" data-i="${i}" aria-label="Geluid ${i + 1}">${MARKS[i]}<small>🔊</small></button>`).join("")}</div>
        <div class="ks-tiles ${wide ? "is-wide" : ""}">${tiles.map(({ it, i }) => `<button type="button" class="of-choice ks-tile" data-i="${i}">${K.crop(it, 40, true)}</button>`).join("")}</div>`;
      f.querySelectorAll(".ks-sound").forEach((b) => (b.onclick = () => pickSound(+b.dataset.i)));
      f.querySelectorAll(".ks-tile").forEach((b) => (b.onclick = () => pickTile(b)));
    } else {
      const ch = K.choice(r.kind, r.target) || {};
      const wide = r.tiles.some((it) => { const c = K.crop(it, 40, true); return /aspect-ratio:([\d.]+)/.test(c) && +RegExp.$1 > 3; });
      f.innerHTML = `
        <div class="ks-rule"><span class="kt-ar" lang="ar" dir="rtl">${ch.sign ? `<i>${ch.sign}</i> ` : ""}${ch.ar || ""}</span><small lang="nl" dir="ltr">${ch.nl || ""}</small></div>
        <div class="ks-tiles ${wide ? "is-wide" : ""}">${r.tiles.map((it, i) => `<button type="button" class="of-choice ks-tile" data-i="${i}">${K.crop(it, 40, true)}</button>`).join("")}</div>`;
      f.querySelectorAll(".ks-tile").forEach((b) => (b.onclick = () => pickZoek(b)));
    }
    $("ksInstr").textContent = TXT[kind][0];
  }

  const play = (it) => (it && it.audio ? window.AudioManager.playLearningAudio(it.audio) : Promise.resolve());

  // memory
  function pickSound(i) {
    if (busy || kind !== "memory") return;
    const f = $("ksField"), b = f.querySelector(`.ks-sound[data-i="${i}"]`);
    if (!b || b.classList.contains("is-right")) return;
    f.querySelectorAll(".ks-sound").forEach((x) => x.classList.remove("is-help", "is-pick"));
    selected = i; b.classList.add("is-pick"); play(rounds[ri].pairs[i]);
  }
  async function pickTile(b) {
    if (busy || kind !== "memory" || b.classList.contains("is-right")) return;
    const f = $("ksField"), my = epoch;
    if (selected < 0) { MG.sfx("no"); f.querySelectorAll(".ks-sound").forEach((x) => { if (!x.classList.contains("is-right")) x.classList.add("is-help"); }); return; }
    const ok = +b.dataset.i === selected, it = rounds[ri].pairs[selected];
    recordAttempt(profileId, { game: "memory", target: src, selectedLetter: ok ? "ok" : "fout", correct: ok, helped, mission: ri + 1, responseTimeMs: Math.round(performance.now() - started), timestamp: Date.now() });
    if (!ok) { wrong++; b.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no"); await MG.wait(650); b.classList.remove("is-wrong"); return; }
    busy = true; b.classList.add("is-right"); f.querySelector(`.ks-sound[data-i="${selected}"]`).classList.remove("is-pick"); f.querySelector(`.ks-sound[data-i="${selected}"]`).classList.add("is-right");
    MG.sfx("ok"); MG.fx.landOk(); matched++; selected = -1;
    await play(it); await MG.wait(300); if (my !== epoch) return;
    busy = false;
    if (matched >= rounds[ri].pairs.length) await endRound();
  }

  // zoek
  async function pickZoek(b) {
    if (busy || kind !== "zoek" || b.classList.contains("is-right")) return;
    const r = rounds[ri], it = r.tiles[+b.dataset.i], my = epoch;
    recordAttempt(profileId, { game: "zoek", target: r.target, selectedLetter: it.answer, correct: it.good, helped, mission: ri + 1, responseTimeMs: Math.round(performance.now() - started), timestamp: Date.now() });
    if (!it.good) { wrong++; busy = true; b.classList.add("is-wrong"); MG.fx.boing(); MG.sfx("no"); await MG.wait(650); b.classList.remove("is-wrong"); busy = false; return; }
    b.classList.remove("is-help"); b.classList.add("is-right"); MG.sfx("ok"); MG.fx.landOk(); found++;
    if (found >= r.need) { busy = true; await MG.wait(700); if (my !== epoch) return; await endRound(); }
  }

  async function endRound() {
    const my = epoch;
    solved.push({ helped, wrong }); dots(); helped = false;
    await MG.wait(500); if (my !== epoch) return;
    if (ri + 1 >= rounds.length) {
      MG.finish($("ksOverlay"), { pid: profileId, level: 0, plain: true, stars: Math.max(1, solved.filter((s) => !s.helped && s.wrong < 2).length),
        onAgain: () => { $("ksOverlay").hidden = true; restart(); }, onBack: () => { location.hash = backHash(); } });
    } else { ri++; startRound(); }
  }
  function help() {
    const f = $("ksField"); if (!f || !rounds[ri]) return;
    helped = true;
    if (kind === "memory") {
      if (selected >= 0) f.querySelectorAll(".ks-tile").forEach((b) => b.classList.toggle("is-help", +b.dataset.i === selected && !b.classList.contains("is-right")));
      else f.querySelectorAll(".ks-sound").forEach((b) => { if (!b.classList.contains("is-right")) b.classList.add("is-help"); });
    } else {
      const r = rounds[ri];
      f.querySelectorAll(".ks-tile").forEach((b) => b.classList.toggle("is-help", !!r.tiles[+b.dataset.i].good && !b.classList.contains("is-right")));
    }
  }

  function route() {
    const m = location.hash.match(ROUTE);
    if (!m) { if (kind) teardown(); return; }
    if (kind === m[1] && `${src}.${rules}` === m[2]) return;
    if (kind) teardown();
    setup(m[1], m[2]);
  }
  window.addEventListener("hashchange", route);
  route();
})();
