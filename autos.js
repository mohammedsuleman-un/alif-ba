// Snelweg (wereld 1) — een doorlopende race: de weg raast onder je door en de letterkaarten komen op je af.
// Het kind hoort een letter (die wordt eerst helemaal afgespeeld) en stuurt de auto naar de baan met die letter.
// Goede letter = munten, sterren, combo en een korte snelheidsboost; foute letter = een vriendelijk geluidje en opnieuw proberen.
// Bediening: tik op een baan (touch/muis), ← → of A D, 1-3 = baan, L = nog eens luisteren, H = hulp, P/spatie = pauze.
// Route: #/gamestage/autos/1. Het spel verschijnt ook als verrassing na een voltooid niveau (zie game.js).
(() => {
  "use strict";

  const ROUTE = /^#\/gamestage\/autos(\/(\w+))?/;
  const $ = (id) => document.getElementById(id);
  const D = window.MiniCore;
  const MG = window.MiniGames;
  const { store, dir, lang, recordAttempt } = D;
  const shuffle = MG.shuffle;

  const TXT = {
    nl: { back: "Terug", listen: "Luister opnieuw", help: "Help mij", pause: "Pauze", resume: "Verder", hint: "Luister naar de letter en stuur je auto naar de goede baan. Tik op een baan, of gebruik ← →. Houd ↑ ingedrukt om sneller te rijden.", combo: "Combo!", paused: "Pauze" },
    en: { back: "Back", listen: "Listen again", help: "Help me", pause: "Pause", resume: "Resume", hint: "Listen to the letter and steer your car to the right lane. Tap a lane, or use ← →.", combo: "Combo!", paused: "Paused" },
    ar: { back: "رجوع", listen: "استمع مرة أخرى", help: "ساعدني", pause: "إيقاف مؤقت", resume: "متابعة", hint: "استمع إلى الحرف ووجّه سيارتك إلى الحارة الصحيحة. المس حارة أو استخدم ← →.", combo: "كومبو!", paused: "إيقاف مؤقت" },
    tr: { back: "Geri", listen: "Tekrar dinle", help: "Yardım et", pause: "Duraklat", resume: "Devam", hint: "Harfi dinle ve arabanı doğru şeride yönlendir. Bir şeride dokun veya ← → kullan.", combo: "Kombo!", paused: "Duraklatıldı" },
  };
  const AF = window.ArF || { fem: (s) => s, deep: (t) => t };
  const tx = () => AF.deep(TXT[lang()] || TXT.nl);

  // Achtergrond: rechte racebaan (foto in assets/autos). Maten van de baan in de foto (px van 1820x864): verdwijnpunt van de banen, baanbreedte en rand.
  const THEMES = [{ img: "assets/autos/road.png", props: [], sky: "#3f93e3" }];
  const IMG_W = 1820, IMG_H = 864, VX_IMG = 908, VY_IMG = 138, VYE_IMG = 200;
  const K_LANE = 0.3227, K_EDGE = 1.302;   // halve baanafstand (tussen de strepen) en halve wegbreedte per px afstand tot het verdwijnpunt
  const APPROACH_S = 9;   // zoveel seconden doen de kaarten erover om bij de auto te komen (rustig: het kind moet kunnen luisteren en sturen)
  const BOOST_S = 2.2;
  const REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildMissions() {
    const lvl = MG.currentLevel(profileId);
    return MG.missionTargets(lvl).map((target) => {
      const d = MG.distractors(lvl, target, 2);
      return { target, cards: shuffle([target, d[0], d[1]]) };
    });
  }

  // ---------- toestand ----------
  let active = false, epoch = 0, profileId = null, theme = THEMES[0];
  let missions = [], mi = 0, solved = [], helped = false, wrongs = 0, missionStart = 0;
  let phase = "idle";           // idle (kaarten wachten tot de uitspraak klaar is) | approach | resolved
  let paused = false, raf = 0, last = 0, tApp = 0;
  let coins = 0, combo = 0, bestCombo = 0, boost = 0;
  let geo = null, carLane = 1, carX = 0, carTilt = 0, scroll = 0, ctx = null, dpr = 1;
  let carP = 0, carYc = 0, carS = 1, wasBoost = false, crashT = 0, gas = false, cards = [], props = [], keyHandler = null, ro = null, noisePat = null, speaking = false, finT = 0;

  const activeProfile = () => { const pid = store.get("gp_active", null); return store.get("gp_profiles", []).find((p) => p.id === pid) || null; };

  function teardown() {
    active = false; epoch++;
    cancelAnimationFrame(raf); raf = 0;
    if (keyHandler) window.removeEventListener("keydown", keyHandler); keyHandler = null;
    document.removeEventListener("visibilitychange", onVis); window.removeEventListener("keyup", onKeyUp); gas = false;
    if (ro) { ro.disconnect(); ro = null; }
    window.removeEventListener("resize", layout);
    document.documentElement.classList.remove("gamestage-active", "au-active");
    const section = $("gamestage");
    if (section && section.dataset.owner === "autos") { section.hidden = true; section.innerHTML = ""; delete section.dataset.owner; }
    cards = []; props = [];
    window.AudioManager.stop(); sndStop();
  }
  window.addEventListener("pagehide", () => { if (active) teardown(); });

  function setup() {
    const prof = activeProfile();
    if (!prof) { location.hash = "#/spel"; return; }
    profileId = prof.id; ++epoch;
    const section = $("gamestage"); if (!section) return;
    section.hidden = false; section.dataset.owner = "autos"; active = true;
    document.documentElement.classList.add("gamestage-active", "au-active");
    document.documentElement.dir = dir();
    theme = THEMES[(MG.currentLevel(profileId) || 0) % THEMES.length];
    missions = buildMissions(); mi = 0; solved = []; coins = 0; combo = 0; bestCombo = 0; boost = 0; paused = false; scroll = 0; instrDone = false;
    render(); new Image().src = "assets/autos/car-boost.webp"; crashT = 0; wasBoost = false;
    keyHandler = onKey; window.addEventListener("keydown", keyHandler); window.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", layout);
    layout();
    spawnProps();
    last = performance.now(); raf = requestAnimationFrame(frame);
    sndInit(); startWave();
    setTimeout(() => { const h = $("auHint"); if (h) h.classList.add("gone"); }, 9000);
  }


  // ---------- rijgeluiden (WebAudio, geen bestanden): motorbrom, zoef bij een baanwissel, boost-sweep ----------
  let ac = null, eng = null, noiseBuf = null;
  const sfxOn = () => !(window.AudioManager && window.AudioManager.settings && !window.AudioManager.settings.sfxOn);
  function sndInit() {
    if (!active || !sfxOn()) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    if (!eng && ac) {
      // zacht, rustig gezoem (geen nagebootste motor): laag driehoeksgolfje + een beetje wind
      const o1 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
      o1.type = "triangle"; o1.frequency.value = 70; lp.type = "lowpass"; lp.frequency.value = 260; g.gain.value = 0;
      o1.connect(lp); lp.connect(g); g.connect(ac.destination); o1.start();
      if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true; const flt = ac.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 800; const ng = ac.createGain(); ng.gain.value = 0;
      src.connect(flt); flt.connect(ng); ng.connect(ac.destination); src.start();
      eng = { o1, g, lp, wind: { src, flt, ng } };
    }
    return ac;
  }
  function sndEngine(speedK) {
    if (!eng || !ac) return;
    const on = sfxOn() && !paused && active, t = ac.currentTime, v = on ? (speaking ? 0.15 : 1) : 0;
    eng.o1.frequency.setTargetAtTime(62 + speedK * 40, t, 0.2);
    eng.lp.frequency.setTargetAtTime(240 + speedK * 160, t, 0.2);
    eng.g.gain.setTargetAtTime(0.03 * v, t, 0.15);
    eng.wind.flt.frequency.setTargetAtTime(700 + speedK * 1000, t, 0.25);
    eng.wind.ng.gain.setTargetAtTime((0.008 + speedK * 0.03) * v, t, 0.25);
  }
  function sndNoise(freqFrom, freqTo, dur, vol) {
    if (!sndInit() || !ac) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = noiseBuf; bp.type = "bandpass"; bp.Q.value = 1.4; bp.frequency.setValueAtTime(freqFrom, t); bp.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t); src.stop(t + dur + 0.05);
  }
  const sndWhoosh = () => sndNoise(700, 2200, 0.28, 0.07);
  function sndBoost() {
    if (!sndInit() || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = "sawtooth"; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.04, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.85);
    sndNoise(500, 3000, 0.7, 0.06);
  }
  function sndCrash() {
    if (!sndInit() || !ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.35);
    g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.5);
    sndNoise(1800, 300, 0.4, 0.1);
  }
  function sndStop() {
    if (eng) { try { eng.g.gain.value = 0; eng.o1.stop(); eng.wind.src.stop(); } catch { /* */ } eng = null; }
    if (ac) { try { ac.close(); } catch { /* */ } ac = null; noiseBuf = null; }
  }

  // ---------- opbouw van het scherm ----------
  function render() {
    const tt = tx();
    $("gamestage").innerHTML = `
      <div class="chase-screen au-screen">
        <div class="au-scene" id="auScene" style="background:linear-gradient(#3f93e3,#8fd0f2)">
          <img class="au-bg" id="auBg" src="${theme.img}" alt="" draggable="false">
          <canvas class="au-road" id="auRoad"></canvas>
                    <div class="au-cards" id="auCards"></div>
          <img class="au-car" id="auCar" src="assets/autos/car.webp" alt="" draggable="false">
          <div class="au-speed" id="auSpeed" aria-hidden="true"></div>
          <div class="au-fx" id="auFx" aria-hidden="true"></div>
        </div>
        <div class="au-hud">
          <div class="au-hud-top">
            <button id="auBack" class="au-btn" aria-label="${tt.back}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
            <button id="auPause" class="au-btn" aria-label="${tt.pause}">⏸</button>
            <div class="au-track" id="auTrack" aria-hidden="true"></div>
            <div class="au-pill" id="auStars" aria-live="polite">⭐ <b>0</b></div>
            <div class="au-pill au-coinpill" id="auCoins">🪙 <b>0</b></div>
          </div>
          <div class="au-hud-mid">
            <button id="auReplay" class="au-replay" aria-label="${tt.listen}"><span class="au-ico">🔊</span></button>
            <button id="auHelp" class="au-btn au-help" aria-label="${tt.help}">💡</button>
          </div>
          <div class="au-combo" id="auCombo" aria-hidden="true"><span class="au-fire">🔥</span><span class="au-segs">${"<i></i>".repeat(5)}</span><b id="auComboN"></b></div>
        </div>
        <div class="au-hint" id="auHint">${tt.hint}</div>
        <button id="auGas" class="au-gas" aria-label="Gas">▲</button>
        <div class="au-lanehits" id="auHits"></div>
        <div class="au-pause" id="auPauseOv" hidden><div><h2>${tt.paused}</h2><button id="auResume" class="chase-cta chase-cta-primary">▶ ${tt.resume}</button></div></div>
        <div class="chase-overlay" id="auOverlay" hidden></div>
      </div>`;
    $("auBack").onclick = () => { location.hash = MG.returnHash(); };
    $("auPause").onclick = () => setPause(!paused);
    $("auResume").onclick = () => setPause(false);
    const gb = $("auGas"), gset = (v) => (e) => { e.preventDefault(); gas = v; gb.classList.toggle("on", v); if (v) sndInit(); };
    gb.addEventListener("pointerdown", gset(true)); ["pointerup", "pointerleave", "pointercancel"].forEach((n) => gb.addEventListener(n, gset(false)));
    $("auReplay").onclick = () => playMissionAudio();
    $("auHelp").onclick = () => onHelp();
    
    // tikken/klikken op de scène: stuur naar de dichtstbijzijnde baan
    const pick = (e) => {
      if (!active || paused || !geo) return;
      const r = $("auScene").getBoundingClientRect(), x = e.clientX - r.left;
      let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const d = Math.abs(laneX(i, geo.yCar) - x); if (d < bd) { bd = d; best = i; } }
      steer(best, true);
    };
    let dragging = false;
    $("auScene").addEventListener("pointerdown", (e) => { dragging = true; sndInit(); pick(e); });
    $("auScene").addEventListener("pointermove", (e) => { if (dragging) pick(e); });
    window.addEventListener("pointerup", () => { dragging = false; });
    ctx = $("auRoad").getContext("2d");
    ro = ("ResizeObserver" in window) ? new ResizeObserver(() => layout()) : null; if (ro) ro.observe($("auScene"));
    $("auTrack").innerHTML = missions.map((_, i) => `<i class="au-node" data-i="${i}"></i>`).join("") + '<span class="au-flag">🏁</span>';
    updateHud();
  }

  // ---------- geometrie: foto 'cover', baan- en kaartposities ----------
  function layout() {
    const sc = $("auScene"); if (!sc) return;
    const W = sc.clientWidth, H = sc.clientHeight; if (!W || !H) return;
    const yRef = H * 0.9;
    const sCover = Math.max(W / IMG_W, H / IMG_H);
    const sFit = (0.97 * W / (6 * K_LANE) + 0.1 * H) / (IMG_H - VY_IMG);   // zorg dat de drie banen altijd in beeld passen
    const s = Math.max(W / IMG_W, Math.min(sCover, sFit));
    const ox = (W - IMG_W * s) / 2, oy = H - IMG_H * s;
    const Vx = ox + VX_IMG * s, Vy = oy + VY_IMG * s, Vye = oy + VYE_IMG * s;
    geo = { W, H, s, ox, oy, Vx, Vy, Vye, yRef };
    const laneW = (2 / 3) * hwL(yRef);
    geo.carW = Math.min(laneW * 0.86, H * 0.36); geo.carH = geo.carW * 0.818;
    geo.yCar = H - geo.carH * 0.58 - Math.max(8, H * 0.025);
    geo.yHit = geo.yCar - geo.carH * 0.55;
    geo.cardW = Math.min(laneW * 0.9, H * 0.32); geo.cardH = geo.cardW * 0.88;
    geo.yCardC = geo.Vy + (geo.yHit - geo.Vy) * 0.36;   // kaarten staan vast, op deze hoogte en in deze grootte
    geo.cardU = Math.min(0.85, 0.74 * (2 / 3) * hwL(geo.yCardC) / geo.cardW);
    geo.yEnd = geo.yCardC + geo.cardH * geo.cardU * 0.5 + geo.carH * ((geo.yCardC - geo.Vy) / (geo.yCar - geo.Vy)) * 0.12;
    const bg = $("auBg"); bg.style.width = (IMG_W * s) + "px"; bg.style.height = (IMG_H * s) + "px"; bg.style.left = ox + "px"; bg.style.top = oy + "px";
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const car = $("auCar"); geo.imgW = geo.carW * 1536 / 923; geo.imgH = geo.imgW * 1024 / 1536; car.style.width = geo.imgW + "px"; car.style.height = geo.imgH + "px";
    const hits = $("auHits"); hits.style.setProperty("--y", geo.yCar + "px");
    cards.forEach((c) => { c.el.style.width = geo.cardW + "px"; c.el.style.height = geo.cardH + "px"; c.el.style.fontSize = Math.round(geo.cardH * 0.7) + "px"; });
    const cv = $("auRoad"); dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    carYc = geo.yCar; carX = laneX(carLane, geo.yCar);
    setCards(geo.cardU);
    drawRoad();
  }
  const hwL = (y) => 3 * K_LANE * (y - geo.Vy);      // halve breedte van het wegdek (de drie banen) op hoogte y
  const hwE = (y) => K_EDGE * (y - geo.Vye);      // halve breedte van de weg in de foto
  const laneX = (i, y) => geo.Vx + (i - 1) * (2 / 3) * hwL(y);

  // ---------- de weg: wegdek, rijbaanstrepen en kantstenen, perspectiefecht en doorlopend ----------
  const ZN = 1;         // 'afstand' van de onderrand van het beeld
  const PERIOD = 0.95;  // afstand tussen strepen (in ZN)
  function yAt(z) { return geo.Vy + (geo.H - geo.Vy) * (ZN / z); }
  // De foto blijft onaangetast; erbovenop schuiven alleen doorzichtige lichte/donkere banen over het wegdek naar je toe (bewegingsgevoel).
  function drawRoad() {
    if (!ctx || !geo) return;
    const { W, H, Vx, Vy } = geo;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const yTop = geo.oy + 330 * geo.s, ex = (y) => hwE(y) * 0.94;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(Vx - ex(yTop), yTop); ctx.lineTo(Vx + ex(yTop), yTop); ctx.lineTo(Vx + ex(H + 6), H + 6); ctx.lineTo(Vx - ex(H + 6), H + 6); ctx.closePath(); ctx.clip();
    const P = 0.34;
    for (let k = 0; k < 60; k++) {
      const za = k * P - (scroll % (2 * P)), zb = za + P * 0.5;
      if (zb <= ZN * 0.5) continue;
      const yn = Math.min(yAt(Math.max(za, ZN * 0.5)), H + 6), yf = Math.max(yAt(zb), yTop);
      if (yn - yf < 0.5 || yn < yTop) continue;
      const a = Math.min(1, (yf - yTop) / ((H - yTop) * 0.25));
      ctx.fillStyle = (k % 2 ? "rgba(255,255,255," : "rgba(0,0,0,") + ((k % 2 ? 0.09 : 0.1) * a).toFixed(3) + ")";
      ctx.fillRect(0, yf, W, yn - yf);
    }
    ctx.restore();
  }

  // ---------- randversiering die langs de weg voorbijkomt (parallax) ----------
  function spawnProps() {
    props = []; return; // geen zwevende planten: de achtergrond blijft ongewijzigd
    // eslint-disable-next-line no-unreachable
    const host = $("auProps");
    for (let i = 0; i < 10; i++) {
      const el = document.createElement("span"); el.className = "au-prop"; el.textContent = theme.props[i % theme.props.length]; host.appendChild(el);
      props.push({ el, z: 1 + i * 1.7 + Math.random(), side: i % 2 ? 1 : -1, off: 1.16 + Math.random() * 0.9 });
    }
  }
  function updateProps(dz) {
    if (!geo) return;
    for (const p of props) {
      p.z -= dz;
      if (p.z < 0.62) { p.z += 17; p.side = Math.random() < 0.5 ? -1 : 1; p.off = 1.16 + Math.random() * 0.9; p.el.textContent = theme.props[(Math.random() * theme.props.length) | 0]; }
      const y = yAt(p.z), u = ZN / p.z, x = geo.Vx + p.side * hwE(y) * p.off;
      const size = geo.H * 0.17 * u; // verder weg = kleiner
      p.el.style.fontSize = Math.max(4, size) + "px";
      p.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -88%)`;
      p.el.style.opacity = String(Math.min(1, u * 14));
    }
  }

  // ---------- hoofdlus ----------
  function frame(now) {
    if (!active) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (paused || !geo) return;
    if (boost > 0) boost = Math.max(0, boost - dt);
    const gm = gas ? 5 : 1, sp = (REDUCED ? 1.2 : 2.6) * (boost > 0 ? 1.9 : 1) * gm;
    scroll += sp * dt; updateProps(sp * dt); drawRoad(); sndEngine(gas || boost > 0 ? 1 : 0.3);
    // auto: soepel naar de gekozen baan, met een lichte kanteling
    carYc = geo.yCar + (geo.yEnd - geo.yCar) * carP; carS = Math.max(0.2, (carYc - geo.Vy) / (geo.yCar - geo.Vy));
    const tx = laneX(carLane, carYc), prev = carX;
    carX += (tx - carX) * Math.min(1, dt * 24);
    const vx = (carX - prev) / Math.max(dt, 0.001), tilt = Math.max(-9, Math.min(9, vx * 0.006));
    carTilt += (tilt - carTilt) * Math.min(1, dt * 16);
    if (finT > 0) finT += dt;
    if (crashT > 0) { crashT += dt; if (crashT > 1.1) crashT = 0; }
    const ce = crashT > 0 ? crashT / 1.1 : 0, spin = ce ? 720 * (1 - Math.pow(1 - ce, 2)) : 0, shk = ce ? Math.sin(ce * 45) * 12 * (1 - ce) : 0, hop = ce ? -Math.abs(Math.sin(ce * Math.PI * 2)) * 24 * (1 - ce) : 0;
    const lunge = boost > 0 && boost < 50 && !crashT ? Math.min(1, (BOOST_S - boost) / 0.25, boost / 0.5) : 0;
    const carBoost = boost > 0;
    if (carBoost !== wasBoost) { wasBoost = carBoost; $("auCar").src = carBoost ? "assets/autos/car-boost.webp" : "assets/autos/car.webp"; }
    const fe = 0, fin = finT > 0 ? finT : 0, finHop = fin ? -Math.abs(Math.sin(fin * 7)) * geo.H * 0.04 : 0, bob = Math.sin(now / 130) * (boost > 0 ? 2.4 : 1.2) + finHop + hop - lunge * geo.H * 0.035;
    const car = $("auCar");
    car.style.transform = `translate3d(${carX - geo.imgW / 2 + shk}px, ${carYc - geo.imgH / 2 + bob}px, 0) rotate(${carTilt + spin + (fin ? Math.sin(fin * 9) * 7 : 0)}deg) scale(${carS * (1 - fe * 0.55) * (1 + lunge * 0.07)})`;
    $("auSpeed").classList.toggle("on", boost > 0);
    // kaarten
    if (phase === "approach") {
      tApp += dt * (gas ? 5 : 1);
      carP = Math.min(1, tApp / APPROACH_S);
      if (carP >= 1) resolve(carLane);
    } else if (phase === "idle" && carP > 0) carP = Math.max(0, carP - dt * 1.6);   // terug naar de startpositie
  }
  function setCards(u) {
    for (const c of cards) {
      const y = geo.Vy + (geo.yHit - geo.Vy) * u, x = laneX(c.lane, y);
      c.el.style.transform = `translate3d(${x - geo.cardW / 2}px, ${y - geo.cardH / 2}px, 0) scale(${u})`;
      c.el.style.opacity = "1"; c.el.style.zIndex = "5";
    }
  }

  // ---------- een 'golf': luister, kaarten komen aan, kies ----------
  function letterAudio(letter) {
    const base = window.GAME && window.GAME.letterAudio ? window.GAME.letterAudio[letter] : null;
    return base ? window.AudioManager.playLearningAudio(base) : Promise.resolve(true);
  }
  let instrDone = false;
  function playMissionAudio(withInstr) {
    const m = missions[mi], btn = $("auReplay");
    if (!m) return Promise.resolve();
    if (btn) btn.classList.add("is-playing");
    speaking = true; sndEngine(0.35);
    const done = () => { speaking = false; if (btn) btn.classList.remove("is-playing"); };
    const intro = withInstr ? window.AudioManager.playInstruction("find-letter") : Promise.resolve(true);
    return intro.then((ok) => (ok === false ? false : letterAudio(m.target))).then(done, done);
  }
  function buildCards() {
    const m = missions[mi], host = $("auCards"); host.innerHTML = ""; cards = [];
    m.cards.forEach((l, i) => {
      const el = document.createElement("div"); el.className = "au-card"; el.lang = "ar"; el.dir = "rtl";
      el.innerHTML = `<span class="au-card-l">${l}</span><i class="au-gloss"></i>`;
      el.style.width = geo.cardW + "px"; el.style.height = geo.cardH + "px"; el.style.fontSize = Math.round(geo.cardH * 0.7) + "px";
      host.appendChild(el); cards.push({ el, lane: i, letter: l });
    });
    setCards(geo.cardU);
  }
  async function startWave() {
    const my = epoch; phase = "idle"; helped = false; missionStart = performance.now(); tApp = 0;
    $("auHelp").classList.remove("is-used");
    buildCards(); updateHud();
    await MG.wait(450); if (!active || my !== epoch) return;
    const first = !instrDone; instrDone = true;
    await playMissionAudio(first);                 // de uitspraak wordt helemaal afgespeeld vóór de kaarten gaan rijden
    if (!active || my !== epoch) return;
    while (paused && active && my === epoch) await MG.wait(150);
    if (!active || my !== epoch) return;
    phase = "approach";
  }
  function steer(i, fromTap) {
    if (!active || paused || !geo) return;
    const n = Math.max(0, Math.min(2, i)); if (n === carLane) return;
    carLane = n; sndInit(); sndWhoosh();
  }

  async function resolve(lane) {
    if (phase !== "approach") return;
    phase = "resolved";
    const my = epoch, m = missions[mi], card = cards.find((c) => c.lane === lane), letter = card.letter, ok = letter === m.target;
    recordAttempt(profileId, { game: "autos", target: m.target, selectedLetter: letter, correct: ok, helped, mission: mi + 1, responseTimeMs: Math.round(performance.now() - missionStart), timestamp: Date.now() });
    if (ok) {
      card.el.classList.add("is-caught"); MG.sfx("ok"); MG.fx.cha && MG.fx.cha();
      combo++; bestCombo = Math.max(bestCombo, combo);
      let gain = 1; if (combo === 3 || combo === 5 || combo === 8) { gain += 2; toast(tx().combo + " ×" + combo); }
      coins += gain; try { if (window.Character && Character.addCoins) Character.addCoins(profileId, gain); } catch { /* */ }
      boost = BOOST_S; sndBoost(); burst(card, gain);
      solved.push({ helped, wrong: wrongs });
      wrongs = 0; updateHud(); bumpCoins();
      const finished = mi + 1 >= missions.length;
      await MG.wait(700); if (!active || my !== epoch) return;
      await window.AudioManager.playRandomCorrectFeedback(); if (!active || my !== epoch) return;
      if (finished) { await MG.wait(500); complete(); } else { mi++; startWave(); }
    } else {
      wrongs++; combo = 0; card.el.classList.add("is-wrong"); MG.sfx("no"); MG.fx.boing && MG.fx.boing();
      crashT = 0.001; sndCrash(); crashFx();
      updateHud();
      await MG.wait(900); if (!active || my !== epoch) return;
      await window.AudioManager.playRandomRetryFeedback(); if (!active || my !== epoch) return;
      // opnieuw proberen: zelfde letter, de kaarten komen weer aanrijden
      m.cards = shuffle(m.cards);
      startWave();                       // bouwt de kaarten meteen opnieuw op
      if (wrongs >= 2) onHelp(true);     // na twee fouten licht de goede kaart vanzelf op
    }
  }

  // ---------- feedback: munten, sterren, deeltjes ----------
  function burst(card, gain) {
    const fx = $("auFx"), r = card.el.getBoundingClientRect(), sr = $("auScene").getBoundingClientRect();
    const cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span"); p.className = "au-spark"; p.textContent = i % 3 === 0 ? "⭐" : "🪙";
      const a = (i / 14) * Math.PI * 2, d = 70 + Math.random() * 90;
      p.style.left = cx + "px"; p.style.top = cy + "px"; p.style.setProperty("--dx", Math.cos(a) * d + "px"); p.style.setProperty("--dy", Math.sin(a) * d - 40 + "px");
      fx.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
    confetti(cx, cy, 26);
    const t = document.createElement("span"); t.className = "au-plus"; t.textContent = "+" + gain + " 🪙"; t.style.left = cx + "px"; t.style.top = cy + "px"; fx.appendChild(t); setTimeout(() => t.remove(), 1200);
  }
  const CONF = ["#ffd54a", "#ff5d73", "#4cc7ff", "#7be36b", "#ff9a3c", "#c47dff"];
  function confetti(cx, cy, n, rain) {
    const fx = $("auFx"); if (!fx || REDUCED) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i"); p.className = "au-conf";
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150;
      p.style.background = CONF[i % CONF.length];
      p.style.left = (rain ? Math.random() * geo.W : cx) + "px"; p.style.top = (rain ? -20 : cy) + "px";
      p.style.setProperty("--dx", (rain ? (Math.random() - 0.5) * 120 : Math.cos(a) * d) + "px"); p.style.setProperty("--dy", (rain ? geo.H * (0.6 + Math.random() * 0.5) : Math.sin(a) * d + 60) + "px"); p.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      p.style.animationDuration = (rain ? 1.6 + Math.random() : 0.9 + Math.random() * 0.5) + "s";
      fx.appendChild(p); setTimeout(() => p.remove(), 2800);
    }
  }
  function crashFx() {
    const fx = $("auFx"); if (!fx || !geo) return;
    for (const [e, dx, dy, sz] of [["💥", 0, -30, 90], ["💨", -70, -10, 50], ["💨", 70, -10, 50], ["⭐", -40, -70, 30], ["⭐", 45, -60, 30]]) {
      const p = document.createElement("span"); p.className = "au-spark"; p.textContent = e; p.style.fontSize = sz + "px";
      p.style.left = carX + "px"; p.style.top = carYc + "px"; p.style.setProperty("--dx", dx + "px"); p.style.setProperty("--dy", dy + "px");
      fx.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
  }
  function toast(msg) {
    const fx = $("auFx"), t = document.createElement("div"); t.className = "au-toast"; t.textContent = msg; fx.appendChild(t); setTimeout(() => t.remove(), 1500);
  }
  function bumpCoins() { const el = $("auCoins"); if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  function updateHud() {
    if (!$("auTrack")) return;
    $("auTrack").querySelectorAll(".au-node").forEach((n, i) => { n.className = "au-node" + (i < solved.length ? " done" : i === mi ? " cur" : ""); });
    $("auStars").querySelector("b").textContent = String(solved.filter((s) => !s.helped && !s.wrong).length);
    $("auCoins").querySelector("b").textContent = String(coins);
    const segs = $("auCombo").querySelectorAll(".au-segs i"); segs.forEach((s, i) => s.classList.toggle("on", i < Math.min(5, combo)));
    $("auCombo").classList.toggle("hot", combo >= 3); $("auComboN").textContent = combo >= 2 ? "×" + combo : "";
  }
  function onHelp(auto) {
    if (!active) return;
    if (!auto) helped = true;
    $("auHelp").classList.add("is-used");
    const m = missions[mi];
    cards.forEach((c) => c.el.classList.toggle("is-help", c.letter === m.target));
    if (!auto) playMissionAudio();
  }

  function setPause(on) {
    if (!active) return;
    paused = !!on; $("auPauseOv").hidden = !paused; $("auPause").textContent = paused ? "▶" : "⏸";
    if (paused) { window.AudioManager.stop(); sndEngine(0); } else { last = performance.now(); sndInit(); }
  }
  function onVis() { if (document.hidden && active) setPause(true); }

  async function complete() {
    phase = "resolved"; finT = 0.001; boost = 99;
    const fx = $("auFx"), ban = document.createElement("div"); ban.className = "au-finish"; ban.innerHTML = "🏁"; fx.appendChild(ban);
    sndBoost(); confetti(0, 0, 70, true);
    const my = epoch; await MG.wait(1500); if (!active || my !== epoch) return; confetti(0, 0, 50, true); await MG.wait(1300); if (!active || my !== epoch) return;
    ban.remove(); finT = 0; boost = 0;
    MG.finish($("auOverlay"), {
      pid: profileId, level: MG.currentLevel(profileId), plain: true, stars: Math.max(1, solved.filter((s) => !s.helped && !s.wrong).length),
      onAgain: () => { missions = buildMissions(); mi = 0; solved = []; coins = 0; combo = 0; instrDone = false; finT = 0; $("auOverlay").hidden = true; startWave(); },
      onBack: () => { location.hash = MG.returnHash(); },
    });
  }

  function onKeyUp(e) { if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") gas = false; }
  function onKey(e) {
    if (!active) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key; sndInit();
    if (k === "Escape") { location.hash = MG.returnHash(); return; }
    if (k === "ArrowLeft" || k === "a" || k === "A") { e.preventDefault(); steer(carLane - 1); }
    else if (k === "ArrowRight" || k === "d" || k === "D") { e.preventDefault(); steer(carLane + 1); }
    else if (k === "1" || k === "2" || k === "3") steer(+k - 1);
    else if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); gas = true; }
    else if (k === "l" || k === "L") playMissionAudio();
    else if (k === "h" || k === "H") onHelp();
    else if (k === "p" || k === "P" || k === " ") { e.preventDefault(); setPause(!paused); }
  }

  function route() {
    if (!ROUTE.test(location.hash)) { if (active) teardown(); return; }
    if (active) return;
    setup();
  }
  window.addEventListener("hashchange", route);
  route();
})();
