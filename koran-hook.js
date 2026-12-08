// Koppeling voor wereld 5 t/m 9: de oude spellen (bubbles, harbor, stones, slingshot, photographer, diver) spelen dan met
// vakjes uit het boek in plaats van letters. Route: #/gamestage/<spel>/<soort>.<regels>, bijv. #/gamestage/bubbles/woord.p26-1-2
// Dit bestand moet NA minigames-data.js en VOOR de spellen laden; KoranTiles (koran-tekens.js) wordt pas bij gebruik gelezen.
(() => {
  "use strict";
  const MG = window.MiniGames;
  const RE = /^#\/gamestage\/(bubbles|harbor|stones|slingshot|photographer|diver|bridge)\/([\w]+\.[\w.-]+)/;
  const KT = () => window.KoranTiles;
  const sub = () => { const m = location.hash.match(RE); return m ? m[2] : null; };
  const tiles = new Map(); // sleutel "t:<les>:<k>" -> vakje
  let loadedFor = null;

  function load() {
    const s = sub(); if (!s || !KT()) return [];
    if (loadedFor !== s) {
      tiles.clear();
      const p = KT().parse(s);
      KT().items(p.src, p.rules).forEach((it) => { const k = `t:${it.lesson}:${it.k}`; tiles.set(k, it); if (window.GAME && window.GAME.letterAudio) window.GAME.letterAudio[k] = it.audio; });
      loadedFor = s;
    }
    return [...tiles.keys()];
  }
  const isTile = (k) => typeof k === "string" && k.startsWith("t:");
  // HTML voor een vakje (plaatje) of de gewone letter
  const html = (k, vw) => { if (isTile(k)) { load(); const it = tiles.get(k); if (it) return KT().crop(it, vw || 14, true); } return k; };
  const item = (k) => { load(); return tiles.get(k) || null; };

  const mt = MG.missionTargets, ds = MG.distractors, rh = MG.returnHash, bn = MG.banner;
  MG.missionTargets = (level) => { const s = sub(); if (!s) return mt(level); const keys = load(); return MG.shuffle(keys).slice(0, 5); };
  MG.distractors = (level, target, n) => { const s = sub(); if (!s) return ds(level, target, n); const keys = load().filter((k) => k !== target); const o = MG.shuffle(keys); return Array.from({ length: n }, (_, i) => o[i % o.length]); };
  MG.returnHash = () => { const s = sub(); if (!s || !KT()) return rh(); const p = KT().parse(s); return KT().back(p.src, p.rules); };
  MG.banner = (field, o) => bn(field, isTile(o.letter) ? { ...o, letter: html(o.letter, 24) } : o);
  MG.currentLevel = ((cl) => (pid) => (sub() ? 0 : cl(pid)))(MG.currentLevel);

  // De gesproken opdracht ("Kun jij de juiste letter/het juiste woord vinden?") klinkt alleen aan het begin van het spel,
  // niet bij elke ronde of elke keer luisteren. Vakjes uit het boek: "find-word" (opname volgt via ElevenLabs; ontbreekt het bestand, dan gewoon verder).
  let introHash = null;
  window.addEventListener("hashchange", () => { if (location.hash !== introHash) introHash = null; });
  MG.intro = () => {
    const h = location.hash; if (introHash === h) return Promise.resolve(true);
    introHash = h;
    const word = !!sub(), AM = window.AudioManager;
    return AM.playInstruction(word ? "find-word" : "find-letter").then((ok) => (ok === false && word && AM.lastError === "not-found" ? true : ok));
  };

  // Eenmalige uitleg per spel. Bij vakjes uit het boek een eigen zin ("...-tiles"); anders de oude.
  const TILEHOW = { "slingshot-how": "slingshot-how-tiles", "photo-how": "photo-how-tiles", "diver-intro": "diver-intro-tiles", "bridge-how": "bridge-tiles-how" };
  MG.how = (id) => (sub() && TILEHOW[id] ? TILEHOW[id] : id);
  // alleen bij vakjes uit het boek (spellen die in wereld 1 t/m 4 geen uitleg hebben)
  MG.howTiles = (id) => (sub() ? window.AudioManager.playOnce(id) : Promise.resolve(true));

  // Phaser-spellen: een vakje als afbeelding (uitsnede van de bladzijde) in plaats van tekst
  const imgs = new Map();
  const pageImg = (src) => { let i = imgs.get(src); if (!i) { i = new Image(); i.src = src; imgs.set(src, i); } return i; };
  const lt = MG.letterText;
  MG.letterText = (scene, x, y, letter, px, color) => {
    if (!isTile(letter)) return lt(scene, x, y, letter, px, color);
    const r = KT().rect(item(letter));
    if (!r) return lt(scene, x, y, "؟", px, color);
    const cont = scene.add.container(x, y), img = pageImg(r.image), box = px * 1.75;
    const build = () => {
      if (!cont.scene) return;
      const key = "ktp:" + r.image;
      if (!scene.textures.exists(key)) scene.textures.addImage(key, img);
      const W = img.naturalWidth, H = img.naturalHeight, cx = r.t.x * W, cy = r.t.y * H, cw = r.t.w * W, ch = r.t.h * H;
      const im = scene.add.image(W / 2 - (cx + cw / 2), H / 2 - (cy + ch / 2), key).setCrop(cx, cy, cw, ch);
      const sc = Math.min(box / cw, box / ch);
      const holder = scene.add.container(0, 0, [im]).setScale(sc);
      cont.add(holder);
    };
    if (img.complete && img.naturalWidth) build(); else img.addEventListener("load", build, { once: true });
    return cont;
  };

  // Letterbrug: rijen vakjes in de volgorde van de bladzijde (rechts naar links); per rij minstens 4 vakjes
  function runs(s) {
    if (!KT()) return [];
    const p = KT().parse(s), by = new Map();
    KT().items(p.src, p.rules).forEach((it) => { const g = `${it.kind}:${it.lesson}`; if (!by.has(g)) by.set(g, []); by.get(g).push(it); });
    return [...by.values()].map((a) => a.sort((x, y) => x.k - y.k).map((it) => `t:${it.lesson}:${it.k}`)).filter((a) => a.length >= 4);
  }

  window.KoranHook = { runs, sub, html, isTile, item, load };
})();
