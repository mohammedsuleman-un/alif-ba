// Leestimer voor de boekpagina's: de docent kiest een tijd (1-10 minuten) en de kinderen lezen zolang de timer loopt.
// De timer loopt door als je van pagina wisselt, en is alleen zichtbaar op het lesscherm. Bij 0 klinkt een zacht belletje.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const lesson = $("lesson"), bar = lesson && lesson.querySelector(".bar");
  if (!lesson || !bar) return;
  let lang = "nl";
  try { lang = JSON.parse(localStorage.getItem("lang")) || "nl"; } catch { /* */ }
  const T = {
    nl: { btn: "Leestimer", title: "Hoe lang mogen de kinderen lezen?", custom: "Zelf invullen", sec: "sec", min: "min", stop: "Stoppen", pause: "Pauze", go: "Verder", up: "Tijd om!", close: "Sluiten", again: "Nog een keer" },
    en: { btn: "Reading timer", title: "How long may the children read?", custom: "Enter your own", sec: "sec", min: "min", stop: "Stop", pause: "Pause", go: "Resume", up: "Time's up!", close: "Close", again: "Again" },
    ar: { btn: "مؤقّت القراءة", title: "كم من الوقت يقرأ الأطفال؟", custom: "أدخل وقتًا", sec: "ث", min: "د", stop: "إيقاف", pause: "إيقاف مؤقت", go: "متابعة", up: "انتهى الوقت!", close: "إغلاق", again: "مرة أخرى" },
    tr: { btn: "Okuma süresi", title: "Çocuklar ne kadar okuyabilir?", custom: "Kendin yaz", sec: "sn", min: "dk", stop: "Durdur", pause: "Duraklat", go: "Devam", up: "Süre doldu!", close: "Kapat", again: "Tekrar" },
  };
  const t = () => T[lang] || T.nl;
  const last = () => { try { return +localStorage.getItem("lesson_timer_sec") || 120; } catch { return 120; } };
  const label = (sec) => { const x = t(), m = Math.floor(sec / 60), r = sec % 60; return (m ? m + " " + x.min : "") + (m && r ? " " : "") + (r ? r + " " + x.sec : ""); };

  // knop in de balk, voor de afspeelknop
  const btn = document.createElement("button");
  btn.id = "btnTimer"; btn.type = "button"; btn.className = "icon-btn"; btn.textContent = "⏱";
  btn.style.fontSize = "20px";
  bar.insertBefore(btn, $("btnPlayAll"));
  const pill = document.createElement("div"); pill.id = "lessonTimer"; pill.hidden = true;
  const menu = document.createElement("div"); menu.id = "timerMenu"; menu.hidden = true;
  const over = document.createElement("div"); over.id = "timerOver"; over.hidden = true;
  lesson.append(pill, menu, over);

  let total = 0, left = 0, running = false, handle = null, t0 = 0, leftAtStart = 0;
  const fmt = (s) => { s = Math.ceil(s); return String(Math.floor(s / 60)).padStart(1, "0") + ":" + String(s % 60).padStart(2, "0"); };

  function chime() {
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = new C();
      [0, 0.35, 0.7].forEach((d, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.value = [660, 880, 1100][i]; o.connect(g); g.connect(c.destination);
        const s = c.currentTime + d; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.25, s + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.6);
        o.start(s); o.stop(s + 0.65);
      });
      setTimeout(() => c.close && c.close(), 1800);
    } catch { /* geen geluid */ }
  }
  function draw() {
    const x = t();
    if (!total) { pill.hidden = true; return; }
    pill.hidden = lesson.hidden;
    pill.classList.toggle("warn", left <= 10 && running);
    pill.innerHTML = `<span class="lt-time">${fmt(left)}</span><button type="button" data-a="pp" aria-label="${running ? x.pause : x.go}">${running ? "⏸" : "▶"}</button><button type="button" data-a="stop" aria-label="${x.stop}">✕</button>`;
    pill.style.setProperty("--p", (total ? left / total : 0).toFixed(3));
  }
  function tick() {
    left = Math.max(0, leftAtStart - (performance.now() - t0) / 1000);
    if (left <= 0) { clearInterval(handle); handle = null; running = false; const m = total; total = 0; draw(); finish(m); return; }
    draw();
  }
  function start(sec) {
    sec = Math.max(5, Math.min(5999, Math.round(sec) || 120));
    total = sec; left = total; try { localStorage.setItem("lesson_timer_sec", String(sec)); } catch { /* */ }
    resume();
  }
  function resume() { running = true; t0 = performance.now(); leftAtStart = left; clearInterval(handle); handle = setInterval(tick, 250); draw(); }
  function pause() { running = false; clearInterval(handle); handle = null; draw(); }
  function stop() { running = false; clearInterval(handle); handle = null; total = 0; draw(); }
  function finish(min) {
    chime();
    const x = t();
    over.hidden = false;
    over.innerHTML = `<div class="lt-card"><div class="lt-big">⏰</div><h2>${x.up}</h2><button type="button" data-a="again" data-m="${min}">${x.again} (${label(min)})</button><button type="button" data-a="close" class="ghost">${x.close}</button></div>`;
  }
  function openMenu() {
    const x = t();
    menu.hidden = false;
    menu.innerHTML = `<div class="lt-card"><h3>${x.title}</h3><div class="lt-opts">${[30, 60, 120, 180, 300, 600, 900].map((m) => `<button type="button" data-m="${m}" class="${m === last() ? "sel" : ""}">${label(m)}</button>`).join("")}</div>
      <div class="lt-custom"><b>${x.custom}</b><span><input id="ltMin" type="number" min="0" max="99" inputmode="numeric" value="${Math.floor(last() / 60)}" aria-label="${x.min}"> ${x.min}</span><span><input id="ltSec" type="number" min="0" max="59" inputmode="numeric" value="${last() % 60}" aria-label="${x.sec}"> ${x.sec}</span><button type="button" data-a="custom" class="sel">▶</button></div><button type="button" data-a="close" class="ghost">${x.close}</button></div>`;
  }
  btn.addEventListener("click", () => { btn.setAttribute("aria-label", t().btn); btn.title = t().btn; total ? (menu.hidden ? openMenu() : (menu.hidden = true)) : openMenu(); });
  menu.addEventListener("click", (e) => {
    const m = e.target.closest("[data-m]"), a = e.target.closest("[data-a]");
    if (a && a.dataset.a === "custom") { const sec = (+$("ltMin").value || 0) * 60 + (+$("ltSec").value || 0); if (sec >= 5) { menu.hidden = true; start(sec); } else $("ltSec").focus(); }
    else if (m) { menu.hidden = true; start(+m.dataset.m); } else if (a || e.target === menu) menu.hidden = true;
  });
  over.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]");
    if (a && a.dataset.a === "again") { over.hidden = true; start(+a.dataset.m); } else if (a || e.target === over) over.hidden = true;
  });
  pill.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "stop") stop(); else running ? pause() : resume();
  });
  // alleen zichtbaar op het lesscherm; taal bijwerken
  new MutationObserver(() => { try { lang = JSON.parse(localStorage.getItem("lang")) || "nl"; } catch { /* */ } draw(); }).observe(lesson, { attributes: true, attributeFilter: ["hidden"] });
  btn.title = t().btn; btn.setAttribute("aria-label", t().btn);

  const css = document.createElement("style");
  css.textContent = `
#lesson { position: relative; }
#lessonTimer { position: absolute; top: 74px; inset-inline-start: 10px; z-index: 30; display: flex; align-items: center; gap: 6px; padding: 4px 6px 4px 12px; border-radius: 24px; background: rgba(255, 250, 240, .96); border: 3px solid #c99a3c; box-shadow: 0 4px 10px rgba(60, 40, 10, .25); font-family: "Nunito", sans-serif; color: #3a2410; }
#lessonTimer .lt-time { font-weight: 800; font-size: 22px; font-variant-numeric: tabular-nums; min-width: 2.6em; }
#lessonTimer button { width: 32px; height: 32px; border-radius: 50%; border: 0; background: #f0dca0; font-size: 15px; cursor: pointer; }
#lessonTimer.warn { border-color: #e07a5f; animation: ltPulse .8s ease-in-out infinite; }
@keyframes ltPulse { 50% { transform: scale(1.06); } }
#timerMenu, #timerOver { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; background: rgba(40, 25, 5, .55); }
#timerMenu[hidden], #timerOver[hidden], #lessonTimer[hidden] { display: none; }
.lt-card { background: #fffaf0; border: 3px solid #c99a3c; border-radius: 24px; padding: 20px; max-width: 340px; width: 88vw; text-align: center; color: #3a2410; display: flex; flex-direction: column; gap: 12px; font-family: "Nunito", sans-serif; }
.lt-card h2, .lt-card h3 { margin: 0; }
.lt-big { font-size: 64px; line-height: 1; }
.lt-opts { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.lt-card button { padding: 12px 18px; border-radius: 16px; border: 3px solid #e5c97a; background: #fff; font-weight: 800; font-size: 18px; color: #3a2410; cursor: pointer; }
.lt-card button.sel, .lt-card button[data-a="again"] { background: #f2c14e; border-color: #c99a3c; }
.lt-custom { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; border-top: 2px dashed #e5c97a; padding-top: 10px; }
.lt-custom b { width: 100%; font-size: 14px; }
.lt-custom input { width: 3.2em; padding: 8px 4px; border-radius: 12px; border: 3px solid #e5c97a; font: 800 18px "Nunito", sans-serif; text-align: center; color: #3a2410; }
.lt-card button.ghost { background: transparent; border-color: transparent; font-size: 15px; }
`;
  document.head.appendChild(css);
})();
