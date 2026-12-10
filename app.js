(() => {
  "use strict";

  const BOOK = window.BOOK;
  const AUDIO_DIR = "audio/";
  const EDIT = new URLSearchParams(location.search).has("bewerk");

  const $ = (id) => document.getElementById(id);
  const els = {
    home: $("home"), lesson: $("lesson"), toc: $("toc"),
    continueBtn: $("btnContinue"), continueText: $("continueText"),
    num: $("lessonNum"), title: $("lessonTitle"), img: $("pageImg"),
    stage: $("stage"), hotspots: $("hotspots"), stageWrap: $("stageWrap"),
    prev: $("btnPrev"), next: $("btnNext"), dots: $("pageDots"),
    playAll: $("btnPlayAll"), videoBtn: $("btnVideo"), videoModal: $("videoModal"), videoEl: $("lessonVideo"), videoClose: $("btnVideoClose"), home_btn: $("btnHome"), toast: $("toast"),
    editBar: $("editBar"), exportBtn: $("btnExport"),
    chapterLine: $("chapterLine"), chapterDots: $("chapterDots"),
    splash: $("splash"), splashKicker: $("splashKicker"), splashNum: $("splashNum"),
    splashAr: $("splashAr"), splashSub: $("splashSub"), splashCount: $("splashCount"),
    splashGo: $("splashGo"), splashGoText: $("splashGoText"),
    progressText: $("progressText"), opRingFg: $("opRingFg"),
    searchInput: $("searchInput"), searchClear: $("searchClear"),
  };

  // ---------- Voortgang (per apparaat) ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const heard = new Set(store.get("heard", []));
  const markHeard = (id) => { heard.add(id); store.set("heard", [...heard]); };
  const lessonDone = (p) => p.tiles.length > 0 && p.tiles.every((t) => heard.has(t.id));

  // ---------- Talen voor de bediening (het boek zelf blijft Arabisch) ----------
  const arLessons = (n) => (n === 1 ? "درس واحد" : n === 2 ? "درسان" : n <= 10 ? `${n} دروس` : `${n} درسًا`);
  const I18N = {
    ar: {
      dir: "rtl",
      subtitle: "الفهرس · اضغط على درس",
      continue: (n) => `تابع الدرس ${n}`,
      lessons: arLessons,
      missing: "التسجيل قريبًا 🎙️",
      missingAll: "التسجيلات قريبًا 🎙️",
      missingSome: (n) => `بعض التسجيلات قريبًا (${n}) 🎙️`,
      noTiles: "لا توجد مربعات في هذه الصفحة بعد",
      home: "العودة إلى الفهرس", playAll: "تشغيل الكل", next: "الصفحة التالية", prev: "الصفحة السابقة", video: "فيديو الشرح", close: "إغلاق",
      tile: (n) => `مربع ${n}`,
      chapter: (n) => `الفصل ${n}`, lessonOf: (i, n) => `الدرس ${i} من ${n}`, start: "ابدأ",
      search: "ابحث عن درس…", noResults: "لا توجد نتائج",
      progress: (done, total) => `${done} من ${total} درسًا`,
      playGame: "العب اللعبة",
    },
    nl: {
      dir: "ltr",
      subtitle: "Inhoudsopgave · tik op een les",
      continue: (n) => `Verder met les ${n}`,
      lessons: (n) => `${n} ${n === 1 ? "les" : "lessen"}`,
      missing: "Opname volgt nog 🎙️",
      missingAll: "Opnames volgen nog 🎙️",
      missingSome: (n) => `${n} opname(s) volgen nog 🎙️`,
      noTiles: "Deze pagina heeft nog geen vierkanten",
      home: "Terug naar inhoudsopgave", playAll: "Alles afspelen", next: "Volgende pagina", prev: "Vorige pagina", video: "Bekijk de uitlegvideo", close: "Sluiten",
      tile: (n) => `Vierkant ${n}`,
      chapter: (n) => `Hoofdstuk ${n}`, lessonOf: (i, n) => `Les ${i} van ${n}`, start: "Beginnen",
      search: "Zoek een les…", noResults: "Geen lessen gevonden",
      progress: (done, total) => `${done} van ${total} lessen`,
      playGame: "Speel het spel",
    },
    en: {
      dir: "ltr",
      subtitle: "Contents · tap a lesson",
      continue: (n) => `Continue lesson ${n}`,
      lessons: (n) => `${n} ${n === 1 ? "lesson" : "lessons"}`,
      missing: "Recording coming soon 🎙️",
      missingAll: "Recordings coming soon 🎙️",
      missingSome: (n) => `${n} recording(s) coming soon 🎙️`,
      noTiles: "This page has no squares yet",
      home: "Back to contents", playAll: "Play all", next: "Next page", prev: "Previous page", video: "Watch the video lesson", close: "Close",
      tile: (n) => `Square ${n}`,
      chapter: (n) => `Chapter ${n}`, lessonOf: (i, n) => `Lesson ${i} of ${n}`, start: "Start",
      search: "Search a lesson…", noResults: "No lessons found",
      progress: (done, total) => `${done} of ${total} lessons`,
      playGame: "Play the game",
    },
    tr: {
      dir: "ltr",
      subtitle: "İçindekiler · bir derse dokun",
      continue: (n) => `${n}. derse devam et`,
      lessons: (n) => `${n} ders`,
      missing: "Kayıt yakında 🎙️",
      missingAll: "Kayıtlar yakında 🎙️",
      missingSome: (n) => `${n} kayıt yakında 🎙️`,
      noTiles: "Bu sayfada henüz kare yok",
      home: "İçindekilere dön", playAll: "Hepsini oynat", next: "Sonraki sayfa", prev: "Önceki sayfa", video: "Ders videosunu izle", close: "Kapat",
      tile: (n) => `Kare ${n}`,
      chapter: (n) => `Bölüm ${n}`, lessonOf: (i, n) => `Ders ${i} / ${n}`, start: "Başla",
      search: "Bir ders ara…", noResults: "Ders bulunamadı",
      progress: (done, total) => `${total} dersten ${done} tamamlandı`,
      playGame: "Oyunu oyna",
    },
  };
  const guessLang = () => {
    const l = (navigator.language || "nl").slice(0, 2);
    return I18N[l] ? l : "nl";
  };
  let lang = I18N[store.get("lang", null)] ? store.get("lang") : guessLang();
  const T = () => I18N[lang];
  // Ondertitel van les/hoofdstuk in de gekozen taal (in het Arabisch alleen de Arabische titel)
  const sub = (o) => (lang === "ar" ? "" : o[lang] || "");

  function applyLang() {
    const t = T();
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t[el.dataset.i18n]));
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t[el.dataset.i18nAria]));
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t[el.dataset.i18nPlaceholder]));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  // ---------- Audio ----------
  const player = new Audio();
  player.preload = "auto";
  let playToken = 0;

  // Bestandsnaam: Page<les>-<vierkant>.m4a (of .mp3), bijv. les 1 vierkant 3 = Page1-03.m4a.
  // Een tegel kan ook een eigen bestand hebben via het veld "audio".
  function audioSources(tile) {
    if (tile.audio) return [AUDIO_DIR + tile.audio];
    const lesson = BOOK.pages.findIndex((p) => p.tiles.includes(tile)) + 1;
    const nr = tile.id.split("_")[1];
    const base = `${AUDIO_DIR}Page${lesson}-${nr}`;
    return [base + ".m4a", base + ".mp3"];
  }

  // Speelt één vierkant af. Resolvet true als het geluid helemaal is afgespeeld.
  function playTile(tile, el, quiet = false) {
    const token = ++playToken;
    document.querySelectorAll(".tile.active").forEach((t) => t.classList.remove("active"));
    el.classList.add("active");
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return new Promise((resolve) => {
      const done = (ok) => {
        player.onended = player.onerror = null;
        if (token === playToken) el.classList.remove("active");
        resolve(ok);
      };
      player.onended = () => { markHeard(tile.id); el.classList.add("heard"); done(true); };
      const sources = audioSources(tile);
      const tryNext = () => {
        if (token !== playToken) return done(false);
        const src = sources.shift();
        if (!src) {
          el.classList.remove("missing"); void el.offsetWidth; el.classList.add("missing");
          if (!quiet) toast(T().missing);
          return done(false);
        }
        player.src = src;
        player.play().catch(() => { /* onerror probeert het volgende formaat */ });
      };
      player.onerror = tryNext;
      tryNext();
    });
  }

  function closeVideo() {
    if (els.videoModal.hidden) return;
    els.videoEl.pause();
    els.videoEl.removeAttribute("src");
    els.videoEl.load();
    els.videoModal.hidden = true;
  }
  function openVideo() {
    const p = BOOK.pages[current];
    if (!p || !p.video) return;
    stopAll();
    els.videoEl.src = p.video;
    els.videoModal.hidden = false;
    els.videoEl.play().catch(() => {});
  }
  els.videoBtn.onclick = openVideo;
  els.videoClose.onclick = closeVideo;
  els.videoModal.addEventListener("click", (e) => { if (e.target === els.videoModal) closeVideo(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeVideo(); });

  function stopAll() {
    playToken++;
    playingAll = false;
    player.pause();
    els.playAll.classList.remove("playing");
    document.querySelectorAll(".tile.active").forEach((t) => t.classList.remove("active"));
  }

  let playingAll = false;
  async function playAll() {
    if (playingAll) return stopAll();
    const page = BOOK.pages[current];
    if (!page.tiles.length) return toast(T().noTiles);
    playingAll = true;
    els.playAll.classList.add("playing");
    const buttons = [...els.hotspots.querySelectorAll(".tile")];
    let missing = 0, none = false;
    for (let i = 0; i < page.tiles.length && playingAll; i++) {
      const ok = await playTile(page.tiles[i], buttons[i], true);
      if (!ok && ++missing === 3 && i === 2) { none = true; break; } // nog geen opnames voor deze pagina
      if (playingAll) await wait(ok ? 450 : 150);
    }
    if (missing) toast(none ? T().missingAll : T().missingSome(missing));
    stopAll();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1800);
  }

  // ---------- Startscherm ----------
  // Inhoudsopgave: lessen gegroepeerd per hoofdstuk, met voortgang.
  const CHEV = `<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>`;
  const heardCount = (p) => p.tiles.filter((t) => heard.has(t.id)).length;

  // Voortgang over alle lessen samen, voor de ring in de kop.
  const OP_CIRC = 106.8;
  function overallProgress() {
    let lessonsDone = 0;
    BOOK.pages.forEach((p) => { if (lessonDone(p)) lessonsDone++; });
    return { done: lessonsDone, total: BOOK.pages.length };
  }

  const normalize = (s) => (s || "").toLowerCase();
  const lessonMatches = (p, q) => normalize(p.title).includes(q) || normalize(p.nl).includes(q) || normalize(p.en).includes(q);
  const chapterMatches = (ch, q) => normalize(ch.ar).includes(q) || normalize(ch.nl).includes(q) || normalize(ch.en).includes(q);

  let searchQuery = "";

  function renderHome() {
    const last = store.get("last", null);
    els.continueBtn.hidden = last == null;
    if (last != null) els.continueText.textContent = T().continue(last + 1);

    const prog = overallProgress();
    els.opRingFg.style.strokeDashoffset = String(OP_CIRC * (1 - (prog.total ? prog.done / prog.total : 0)));
    els.progressText.textContent = T().progress(prog.done, prog.total);

    const q = normalize(searchQuery.trim());
    els.searchClear.hidden = !searchQuery;

    const chapters = BOOK.chapters || [{ ar: BOOK.title, nl: "", from: -Infinity, to: Infinity }];
    els.toc.innerHTML = "";
    let shown = 0;
    chapters.forEach((ch, ci) => {
      let lessons = BOOK.pages.map((p, i) => ({ p, i })).filter(({ p }) => p.n >= ch.from && p.n <= ch.to);
      if (!lessons.length) return;
      if (q) {
        if (!chapterMatches(ch, q)) lessons = lessons.filter(({ p }) => lessonMatches(p, q));
        if (!lessons.length) return;
      }
      shown++;
      const total = lessons.reduce((s, { p }) => s + p.tiles.length, 0);
      const done = lessons.reduce((s, { p }) => s + heardCount(p), 0);
      const pct = total ? Math.round((done / total) * 100) : 0;

      const det = document.createElement("details");
      det.className = "chapter";
      det.open = q ? true : (last != null ? lessons.some(({ i }) => i === last) : ci === 0);
      det.innerHTML = `
        <summary>
          <span class="ch-num">${ci + 1}</span>
          <span class="ch-text"><span class="ch-ar" lang="ar">${ch.ar}</span><span class="ch-nl">${sub(ch)}</span></span>
          <span class="ch-meta">${T().lessons(lessons.length)}<span class="bar-mini"><i style="width:${pct}%"></i></span></span>
          ${CHEV}
        </summary>
        <ol class="toc-list"></ol>`;
      const ol = det.querySelector("ol");
      lessons.forEach(({ p, i }) => {
        const n = heardCount(p);
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.className = "toc-item" + (lessonDone(p) ? " done" : "") + (i === last ? " last" : "");
        b.innerHTML = `
          <span class="n">${i + 1}</span>
          <img loading="lazy" src="${p.image}" alt="">
          <span class="t"><span class="t-ar" lang="ar">${p.title}</span><span class="t-nl">${sub(p)}</span></span>
          <span class="st">${lessonDone(p) ? "★" : n ? `${n}/${p.tiles.length}` : ""}</span>`;
        b.onclick = () => go(i);
        li.appendChild(b);
        ol.appendChild(li);
      });
      els.toc.appendChild(det);
    });
    if (!shown) {
      const p = document.createElement("p");
      p.className = "no-results";
      p.textContent = T().noResults;
      els.toc.appendChild(p);
    }
  }

  // ---------- Lesscherm ----------
  let current = 0;

  // Hoofdstuk van een les (index in BOOK.pages): nummer, gegevens en de lessen erin.
  function chapterOf(i) {
    const n = BOOK.pages[i].n;
    const ci = (BOOK.chapters || []).findIndex((c) => n >= c.from && n <= c.to);
    if (ci < 0) return null;
    const ch = BOOK.chapters[ci];
    const list = BOOK.pages.map((p, j) => j).filter((j) => BOOK.pages[j].n >= ch.from && BOOK.pages[j].n <= ch.to);
    return { ci, ch, list };
  }
  const chapterName = (ch) => (lang === "ar" ? ch.ar : ch[lang] || ch.ar);

  function renderChapter() {
    const c = chapterOf(current);
    els.chapterLine.textContent = c ? `${T().chapter(c.ci + 1)} · ${chapterName(c.ch)}` : "";
    els.chapterDots.innerHTML = "";
    if (!c) return;
    c.list.forEach((j, k) => {
      const d = document.createElement("i");
      if (j === current) d.className = "here";
      else if (lessonDone(BOOK.pages[j])) d.className = "done";
      d.title = T().lessonOf(k + 1, c.list.length);
      els.chapterDots.appendChild(d);
    });
  }

  // Kaart die verschijnt als je naar een ander hoofdstuk bladert.
  function showSplash(c) {
    els.splashKicker.textContent = T().chapter(c.ci + 1);
    els.splashNum.textContent = c.ci + 1;
    els.splashAr.textContent = c.ch.ar;
    els.splashSub.textContent = sub(c.ch);
    els.splashSub.hidden = !els.splashSub.textContent;
    els.splashCount.textContent = T().lessons(c.list.length);
    els.splashGoText.textContent = T().start;
    els.splash.hidden = false;
    els.splashGo.focus();
  }
  const hideSplash = () => { els.splash.hidden = true; };
  els.splash.onclick = hideSplash;

  function renderPage() {
    stopAll();
    const p = BOOK.pages[current];
    els.num.textContent = current + 1;
    els.title.textContent = p.title;
    store.set("last", current);
    els.img.src = p.image;
    closeVideo();
    els.videoBtn.hidden = !p.video;
    els.dots.textContent = `${current + 1} / ${BOOK.pages.length}`;
    renderChapter();
    els.prev.disabled = current === 0;
    els.next.disabled = current === BOOK.pages.length - 1;
    renderTiles();
    setZoom(1);
    els.stageWrap.scrollTop = 0;
    // Volgende pagina alvast laden
    const nx = BOOK.pages[current + 1];
    if (nx) new Image().src = nx.image;
  }

  function renderTiles() {
    const p = BOOK.pages[current];
    els.hotspots.innerHTML = "";
    p.tiles.forEach((t, i) => {
      const b = document.createElement("button");
      b.className = "tile" + (heard.has(t.id) ? " heard" : "");
      b.dataset.n = i + 1;
      b.setAttribute("aria-label", T().tile(i + 1));
      place(b, t);
      if (!EDIT) b.onclick = () => { stopAll(); playTile(t, b); };
      els.hotspots.appendChild(b);
    });
  }

  function place(el, t) {
    Object.assign(el.style, {
      left: t.x * 100 + "%", top: t.y * 100 + "%",
      width: t.w * 100 + "%", height: t.h * 100 + "%",
    });
  }

  // ---------- Navigatie (hash: #/les/3, inhoudsopgave: #/boek) ----------
  function go(i) { location.hash = i == null ? "#/boek" : `#/les/${i + 1}`; }

  // Onthoudt of we via bladeren (knoppen, vegen, pijltjes) binnenkomen, niet via de inhoudsopgave.
  let paged = false;
  const page = (i) => { paged = true; go(i); };

  function route() {
    if (location.hash.startsWith("#/spel")) {
      // Spelmodus (game.js) heeft het overgenomen — boekschermen aan de kant.
      hideSplash();
      stopAll();
      els.home.hidden = true;
      els.lesson.hidden = true;
      return;
    }
    const m = location.hash.match(/^#\/les\/(\d+)/);
    if (m) {
      const prev = els.lesson.hidden ? null : current;
      current = Math.min(Math.max(parseInt(m[1], 10) - 1, 0), BOOK.pages.length - 1);
      els.home.hidden = true;
      els.lesson.hidden = false;
      renderPage();
      const was = prev == null ? null : chapterOf(prev), now = chapterOf(current);
      if (paged && was && now && was.ci !== now.ci && !EDIT) showSplash(now);
      paged = false;
    } else if (location.hash.startsWith("#/boek")) {
      hideSplash();
      stopAll();
      els.lesson.hidden = true;
      els.home.hidden = false;
      renderHome();
    } else {
      // App-home, beloningen, profiel, ...: dit is geen boekscherm — aan de kant.
      hideSplash();
      stopAll();
      els.home.hidden = true;
      els.lesson.hidden = true;
    }
  }

  els.home_btn.onclick = () => go(null);
  els.continueBtn.onclick = () => go(store.get("last", 0));
  els.prev.onclick = () => current > 0 && page(current - 1);
  els.next.onclick = () => current < BOOK.pages.length - 1 && page(current + 1);
  els.playAll.onclick = playAll;
  document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => {
    lang = b.dataset.lang;
    store.set("lang", lang);
    applyLang();
    route();
  }));
  els.searchInput.oninput = () => {
    searchQuery = els.searchInput.value;
    renderHome();
  };
  els.searchClear.onclick = () => {
    searchQuery = "";
    els.searchInput.value = "";
    els.searchInput.focus();
    renderHome();
  };
  window.addEventListener("hashchange", route);

  // ---------- Inzoomen: knoppen of twee vingers; ingezoomd schuif je met een vinger ----------
  const MAX_ZOOM = 3;
  let zoom = 1, base = null, pinch = null;
  function setZoom(z, cx, cy) {
    z = Math.min(Math.max(z, 1), MAX_ZOOM);
    if (z < 1.05) z = 1;
    const wrap = els.stageWrap, st = els.stage;
    if (z === 1 && zoom === 1) return;
    const wr = wrap.getBoundingClientRect(), r = st.getBoundingClientRect();
    if (cx == null) { cx = wr.left + wr.width / 2; cy = wr.top + wr.height / 2; }
    const fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    if (zoom === 1) base = { w: r.width, h: r.height };
    zoom = z;
    wrap.classList.toggle("zoomed", z > 1);
    Object.assign(st.style, z > 1
      ? { width: base.w * z + "px", height: base.h * z + "px", maxWidth: "none", aspectRatio: "auto" }
      : { width: "", height: "", maxWidth: "", aspectRatio: "" });
    // hetzelfde punt van de bladzijde onder de vingers houden
    const n = st.getBoundingClientRect();
    wrap.scrollLeft += n.left + fx * n.width - cx;
    wrap.scrollTop += n.top + fy * n.height - cy;
    $("btnZoomOut").hidden = z === 1;
    $("btnZoomIn").disabled = z === MAX_ZOOM;
  }
  $("btnZoomIn").onclick = () => setZoom(zoom < 1.75 ? 1.75 : zoom < 2.4 ? 2.4 : MAX_ZOOM);
  $("btnZoomOut").onclick = () => setZoom(zoom > 2.4 ? 2.4 : zoom > 1.75 ? 1.75 : 1);
  window.addEventListener("resize", () => setZoom(1));

  const spread = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  els.stageWrap.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2 && !EDIT) pinch = { d: spread(e.touches), z: zoom };
  }, { passive: true });
  els.stageWrap.addEventListener("touchmove", (e) => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const [a, b] = e.touches;
    setZoom(pinch.z * spread(e.touches) / pinch.d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
  }, { passive: false });
  const endPinch = (e) => { if (e.touches.length < 2) pinch = null; };
  els.stageWrap.addEventListener("touchend", endPinch);
  els.stageWrap.addEventListener("touchcancel", endPinch);
  // iPhone: niet de hele app vergroten (dan schuiven kop en voet uit beeld), alleen de bladzijde
  ["gesturestart", "gesturechange"].forEach((n) => els.lesson.addEventListener(n, (e) => e.preventDefault()));

  // Vegen: Arabisch boek, dus naar rechts vegen = volgende pagina
  let sx = null, sy = null;
  els.stageWrap.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  els.stageWrap.addEventListener("touchend", (e) => {
    if (sx == null || EDIT || zoom > 1) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx > 0 ? els.next : els.prev).click();
  });

  document.addEventListener("keydown", (e) => {
    if (els.lesson.hidden || EDIT) return;
    if (!els.splash.hidden) {
      if (["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); hideSplash(); }
      return;
    }
    if (e.key === "ArrowLeft") els.next.click();
    if (e.key === "ArrowRight") els.prev.click();
    if (e.key === " ") { e.preventDefault(); playAll(); }
  });

  // ---------- Bewerkmodus: vierkanten tekenen/verschuiven, daarna exporteren ----------
  if (EDIT) {
    document.body.classList.add("editing");
    els.editBar.hidden = false;
    let selected = -1, drag = null;

    const rel = (e) => {
      const r = els.hotspots.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    const tiles = () => BOOK.pages[current].tiles;
    const select = (i) => {
      selected = i;
      [...els.hotspots.children].forEach((c, j) => c.classList.toggle("selected", j === i));
    };
    const nextId = () => {
      const pp = String(BOOK.pages[current].n).padStart(2, "0");
      let k = 1;
      while (tiles().some((t) => t.id === `p${pp}_${String(k).padStart(2, "0")}`)) k++;
      return `p${pp}_${String(k).padStart(2, "0")}`;
    };

    els.hotspots.addEventListener("pointerdown", (e) => {
      const p = rel(e);
      const idx = [...els.hotspots.children].indexOf(e.target);
      els.hotspots.setPointerCapture(e.pointerId);
      if (idx >= 0 && e.target.classList.contains("tile")) {
        select(idx);
        const t = tiles()[idx];
        drag = { mode: "move", t, el: e.target, ox: p.x - t.x, oy: p.y - t.y };
      } else {
        select(-1);
        const d = document.createElement("div");
        d.className = "draft";
        els.hotspots.appendChild(d);
        drag = { mode: "new", sx: p.x, sy: p.y, el: d, box: null };
      }
    });
    els.hotspots.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const p = rel(e);
      if (drag.mode === "move") {
        drag.t.x = +(p.x - drag.ox).toFixed(4); drag.t.y = +(p.y - drag.oy).toFixed(4);
        place(drag.el, drag.t);
      } else {
        drag.box = {
          x: Math.min(drag.sx, p.x), y: Math.min(drag.sy, p.y),
          w: Math.abs(p.x - drag.sx), h: Math.abs(p.y - drag.sy),
        };
        place(drag.el, drag.box);
      }
    });
    els.hotspots.addEventListener("pointerup", () => {
      if (drag && drag.mode === "new") {
        drag.el.remove();
        const b = drag.box;
        if (b && b.w > 0.02 && b.h > 0.01) {
          const r4 = (v) => +v.toFixed(4);
          tiles().push({ id: nextId(), x: r4(b.x), y: r4(b.y), w: r4(b.w), h: r4(b.h) });
          renderTiles();
          select(tiles().length - 1);
        }
      }
      drag = null;
    });
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selected >= 0) {
        tiles().splice(selected, 1);
        renderTiles();
        select(-1);
      }
    });
    const origRender = renderPage;
    renderPage = function () { selected = -1; origRender(); };

    els.exportBtn.onclick = () => {
      const f = (v) => v.toFixed(4);
      const lines = [
        "// Aangepast in de bewerkmodus. Coördinaten zijn fracties (0-1) van de pagina.",
        "// Audio: audio/<id>.mp3, of een eigen bestandsnaam via het veld audio.",
        "window.BOOK = {",
        `  title: ${JSON.stringify(BOOK.title)},`,
        `  cover: ${JSON.stringify(BOOK.cover)},`,
        "  chapters: [",
        ...(BOOK.chapters || []).map((c) => `    ${JSON.stringify(c).replace(/"(\w+)":/g, "$1: ")},`),
        "  ],",
        "  pages: [",
        ...BOOK.pages.flatMap((p) => [
          `    { n: ${p.n}, title: ${JSON.stringify(p.title)}, nl: ${JSON.stringify(p.nl || "")}, en: ${JSON.stringify(p.en || "")}, image: ${JSON.stringify(p.image)}, tiles: [`,
          ...p.tiles.map((t) => `      { id: "${t.id}", x: ${f(t.x)}, y: ${f(t.y)}, w: ${f(t.w)}, h: ${f(t.h)}${t.audio ? `, audio: ${JSON.stringify(t.audio)}` : ""} },`),
          "    ] },",
        ]),
        "  ]",
        "};",
      ];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([lines.join("\n") + "\n"], { type: "text/javascript" }));
      a.download = "book-data.js";
      a.click();
    };
  }

  // ---------- Offline (PWA) ----------
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    // Nieuwe versie actief geworden? Eén keer verversen zodat iedereen meteen de update ziet.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => {});
  }

  applyLang();
  route();
})();
