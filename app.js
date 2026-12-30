/* DeutschBus v2.0 — Course-grade offline-first Android PWA
   Features: Linear A1 course, Foundations guide, color-coded illustrated SRS,
   standalone Verbs + conjugation quiz, offline Dictionary, TTS (de-DE 1.0x/0.7x),
   IndexedDB MediaRecorder audio vault, real-time auto-tracking stopwatch. */
(function () {
  "use strict";

  const STORAGE_KEY = "deutschbus_state_v2";
  const DB_NAME = "deutschbus_audio_db";
  const STORE_NAME = "recordings";
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
  const ROUND_SECONDS = [240, 180, 120];
  const RING_CIRC = 2 * Math.PI * 92;

  const RAMAS = [
    { key: "input", label: "1. Input (Curso / Diccio / Video)", meta: 195 },
    { key: "output", label: "2. Output (Grabadora / Habla)", meta: 195 },
    { key: "language", label: "3. Language-Focused (SRS / Verbos)", meta: 195 },
    { key: "fluency", label: "4. Fluency (4-3-2 / Shadowing)", meta: 195 }
  ];

  const course = window.DEUTSCHBUS_COURSE;
  const ICONS = window.DEUTSCHBUS_ICONS || {};

  // ── Helpers ────────────────────────────────────────────────────────────
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function addDays(iso, days) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function fmtDurationHuman(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (m === 0) return `${r}s`;
    return `${m}m ${String(r).padStart(2, "0")}s`;
  }

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2300);
  }

  function chime() {
    try {
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.45);
    } catch (_) {}
  }

  // ── German TTS (Web Speech API, works offline with Android de-DE pack) ─
  let germanVoice = null;
  function pickGermanVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    germanVoice =
      voices.find((v) => v.lang === "de-DE" && v.localService) ||
      voices.find((v) => v.lang === "de-DE") ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("de")) ||
      null;
    return germanVoice;
  }
  if ("speechSynthesis" in window) {
    pickGermanVoice();
    window.speechSynthesis.onvoiceschanged = pickGermanVoice;
  }

  function speakDE(text, rate = 1.0) {
    if (!("speechSynthesis" in window)) {
      showToast("Este navegador no soporta audio TTS");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const clean = String(text || "").replace(/\|/g, "").replace(/___/g, " ... ");
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = "de-DE";
      u.rate = rate;
      const v = germanVoice || pickGermanVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (_) {
      showToast("Instala voz alemana en Ajustes de Android");
    }
  }

  function speakBtnsHtml(text) {
    const safe = esc(text);
    return `<span class="speak-group">
      <button type="button" class="speak-btn" data-speak="${safe}" data-speed="1.0" title="Escuchar normal">🔊</button>
      <button type="button" class="speak-btn" data-speak="${safe}" data-speed="0.7" title="Escuchar lento">🐢</button>
    </span>`;
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-speak]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    speakDE(btn.dataset.speak, Number(btn.dataset.speed) || 1.0);
  });

  // ── IndexedDB Audio Vault ──────────────────────────────────────────────
  function openAudioDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("Sin IndexedDB"));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveRecording(rec) {
    const db = await openAudioDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(rec);
      tx.oncomplete = () => res(rec);
      tx.onerror = () => rej(tx.error);
    });
  }

  async function listRecordings() {
    try {
      const db = await openAudioDB();
      return await new Promise((res, rej) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => res((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
        req.onerror = () => rej(req.error);
      });
    } catch (_) {
      return [];
    }
  }

  async function deleteRecording(id) {
    const db = await openAudioDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  // ── State ──────────────────────────────────────────────────────────────
  function defaultState() {
    return {
      theme: "light",
      srsProgress: {},     // { id: { stage, lastDate, nextDate, lastRating, reviews } }
      customCards: [],
      lessonProgress: {},  // { lessonId: { stepsDone: {}, drills: {}, passes: {} } }
      seconds: { input: 0, output: 0, language: 0, fluency: 0 }, // REAL tracked seconds!
      reviewsToday: { date: todayISO(), count: 0 },
      translationCache: {},     // { "de-es|norm": { out, source, ts } }
      translationHistory: [],   // [{ id, dir, input, output, deText, esText, source, date }]
      pendingTranslations: []   // [{ id, dir, input, date }]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      return {
        ...defaultState(),
        ...p,
        seconds: { input: 0, output: 0, language: 0, fluency: 0, ...(p.seconds || {}) },
        srsProgress: p.srsProgress || {},
        customCards: Array.isArray(p.customCards) ? p.customCards : [],
        lessonProgress: p.lessonProgress || {},
        translationCache: p.translationCache && typeof p.translationCache === "object" ? p.translationCache : {},
        translationHistory: Array.isArray(p.translationHistory) ? p.translationHistory : [],
        pendingTranslations: Array.isArray(p.pendingTranslations) ? p.pendingTranslations : []
      };
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function allCards() {
    return course.cards.concat(state.customCards);
  }

  function getCardProg(id) {
    return state.srsProgress[id] || { stage: 0, lastDate: "", nextDate: "", lastRating: null, reviews: 0 };
  }

  function getCardStatus(id) {
    const p = getCardProg(id);
    if (!p.lastDate) return "NUEVA";
    if (!p.nextDate || p.nextDate <= todayISO()) return "REPASAR HOY";
    const [y1, m1, d1] = todayISO().split("-").map(Number);
    const [y2, m2, d2] = p.nextDate.split("-").map(Number);
    const diff = Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
    return `En ${diff} d`;
  }

  function getLessonProg(id) {
    if (!state.lessonProgress[id]) state.lessonProgress[id] = { stepsDone: {}, drills: {}, passes: {} };
    return state.lessonProgress[id];
  }

  function nextStage(prev, rating) {
    const k = Number(prev) || 0;
    if (rating === 1) return 1;
    if (rating === 2) return Math.max(1, k);
    if (rating === 3) return Math.min(7, k + 1);
    return Math.min(7, k + 2);
  }

  // ── Real-time auto-tracking activity stopwatch ─────────────────────────
  let currentView = "course";
  let moreTab = "time";
  let dictTab = "translate";
  let trackingPaused = false;
  let activeBranchLabel = "Input · Curso";
  let activeBranchKey = "input";

  function computeActiveBranch() {
    if (currentView === "course") {
      if (activeLessonId && activeStepIdx === 4) return { key: "output", label: "Output · Habla" };
      if (activeLessonId && activeStepIdx === 3) return { key: "language", label: "Language · Práctica" };
      return { key: "input", label: "Input · Curso" };
    }
    if (currentView === "srs") return { key: "language", label: "Language · SRS" };
    if (currentView === "verbs") return { key: "language", label: "Language · Verbos" };
    if (currentView === "dict") return { key: "input", label: dictTab === "translate" ? "Input · Traductor" : "Input · Diccio" };
    if (currentView === "more") {
      if (moreTab === "audio") return { key: "output", label: "Output · Audios" };
      if (moreTab === "fluency") return { key: "fluency", label: "Fluency · 4-3-2" };
      return { key: null, label: "Pausa (Progreso)" };
    }
    return { key: null, label: "Pausa" };
  }

  function updateLiveBar() {
    const br = computeActiveBranch();
    activeBranchKey = br.key;
    activeBranchLabel = br.label;
    const dot = document.getElementById("liveDot");
    const cat = document.getElementById("liveCatLabel");
    const dig = document.getElementById("liveTimeDigits");
    const btn = document.getElementById("btnLivePause");

    const running = !trackingPaused && !document.hidden && activeBranchKey !== null;
    dot.classList.toggle("paused", !running);
    cat.textContent = br.label;
    dig.textContent = activeBranchKey ? fmtMMSS(state.seconds[activeBranchKey] || 0) : "--:--";
    btn.textContent = trackingPaused ? "▶ Reanudar" : "⏸ Pausar";
  }

  setInterval(() => {
    const br = computeActiveBranch();
    activeBranchKey = br.key;
    if (!trackingPaused && !document.hidden && activeBranchKey) {
      state.seconds[activeBranchKey] = (state.seconds[activeBranchKey] || 0) + 1;
      if (state.seconds[activeBranchKey] % 5 === 0) saveState();
      if (currentView === "more" && moreTab === "time" && state.seconds[activeBranchKey] % 5 === 0) {
        renderMoreTime();
      }
    }
    updateLiveBar();
  }, 1000);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveState();
    updateLiveBar();
  });

  document.getElementById("btnLivePause").addEventListener("click", () => {
    trackingPaused = !trackingPaused;
    saveState();
    updateLiveBar();
    showToast(trackingPaused ? "Seguimiento en pausa" : "Seguimiento reanudado");
  });

  // ── Theme & Network ────────────────────────────────────────────────────
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("themeIcon");
    icon.innerHTML = state.theme === "dark"
      ? '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }

  function updateNetworkPill() {
    const pill = document.getElementById("netStatus");
    pill.textContent = navigator.onLine ? "Cache OK" : "Offline";
    pill.classList.toggle("offline", !navigator.onLine);
  }

  function updateDueBadge() {
    const due = allCards().filter((c) => {
      const s = getCardStatus(c.id);
      return s === "NUEVA" || s === "REPASAR HOY";
    }).length;
    const b = document.getElementById("navDueBadge");
    b.style.display = due > 0 ? "grid" : "none";
    b.textContent = due > 99 ? "99+" : String(due);
  }

  // ── Navigation ─────────────────────────────────────────────────────────
  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById("view-" + view).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    window.scrollTo({ top: 0, behavior: "smooth" });
    updateLiveBar();
    if (view === "course") renderCourse();
    if (view === "srs") renderSrs();
    if (view === "verbs") renderVerbs();
    if (view === "dict") renderDict();
    if (view === "more") renderMore();
  }

  // German char bar insertion
  let lastTextEl = null;
  document.addEventListener("focusin", (e) => {
    if (e.target && (e.target.tagName === "TEXTAREA" || e.target.type === "text" || e.target.type === "search")) {
      lastTextEl = e.target;
    }
  });
  document.addEventListener("click", (e) => {
    const k = e.target.closest(".de-key");
    if (!k) return;
    const bar = k.closest(".de-bar");
    const target = (bar && bar.dataset.target && document.getElementById(bar.dataset.target)) || lastTextEl;
    if (!target) return;
    const ch = k.dataset.ch;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    target.value = target.value.slice(0, start) + ch + target.value.slice(end);
    target.focus();
    target.setSelectionRange(start + ch.length, start + ch.length);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // ── Gender helper ──────────────────────────────────────────────────────
  function genderBadge(g) {
    if (g === "der") return '<span class="g-badge der">der · azul</span>';
    if (g === "die") return '<span class="g-badge die">die · rosa</span>';
    if (g === "das") return '<span class="g-badge das">das · gris</span>';
    if (g === "verb") return '<span class="g-badge verb">Verbo</span>';
    if (g === "prep") return '<span class="g-badge prep">Preposición</span>';
    return '<span class="g-badge grammar">Estructura</span>';
  }

  function genderTextClass(g) {
    return g === "der" ? "g-der" : g === "die" ? "g-die" : g === "das" ? "g-das" : "";
  }

  // ── VIEW 1: CURSO (Linear Lessons + Foundations Guide) ─────────────────
  let activeLessonId = null;
  let activeStepIdx = 0;
  let showingFoundations = false;

  function renderCourse() {
    const home = document.getElementById("courseHome");
    const player = document.getElementById("lessonPlayer");
    const found = document.getElementById("foundationsView");

    if (showingFoundations) {
      home.style.display = "none";
      player.style.display = "none";
      found.style.display = "block";
      renderFoundations(found);
      return;
    }
    if (activeLessonId) {
      home.style.display = "none";
      found.style.display = "none";
      player.style.display = "block";
      renderLessonPlayer(player);
      return;
    }

    player.style.display = "none";
    found.style.display = "none";
    home.style.display = "block";

    const totalSec = Object.values(state.seconds).reduce((a, b) => a + b, 0);
    const doneLessons = course.lessons.filter((l) => Object.values(getLessonProg(l.id).stepsDone).filter(Boolean).length >= l.steps.length).length;
    const dueCount = allCards().filter((c) => ["NUEVA", "REPASAR HOY"].includes(getCardStatus(c.id))).length;

    home.innerHTML = `
      <div class="card-hero">
        <div class="kicker">${esc(course.unitSubtitle)}</div>
        <h2>${esc(course.unitTitle)}</h2>
        <p>Sigue las lecciones en orden: cada una explica desde cero antes de pedirte practicar.</p>
        <div class="hero-stats">
          <div class="hero-stat"><div class="val">${doneLessons}/${course.lessons.length}</div><div class="lbl">Lecciones</div></div>
          <div class="hero-stat"><div class="val">${dueCount}</div><div class="lbl">SRS hoy</div></div>
          <div class="hero-stat"><div class="val">${Math.floor(totalSec / 60)}m</div><div class="lbl">Tiempo real</div></div>
        </div>
        <button id="btnOpenFoundations" type="button" class="btn btn-hero btn-block">
          📘 Guía Base: Casos y Pronunciación
        </button>
      </div>

      <div class="section-label"><span>Ruta lineal del curso</span><span>6 lecciones</span></div>
      ${course.lessons.map((l) => {
        const lp = getLessonProg(l.id);
        const dc = Object.values(lp.stepsDone).filter(Boolean).length;
        const complete = dc >= l.steps.length;
        return `<button type="button" class="lesson-item ${complete ? "done" : ""}" data-lesson="${l.id}">
          <span class="lesson-num">${complete ? "✓" : l.number}</span>
          <span class="lesson-meta">
            <div class="lesson-title">${esc(l.title)}</div>
            <div class="lesson-sub">${esc(l.subtitle)}</div>
            <div class="lesson-prog">${dc}/${l.steps.length} pasos · ${esc(l.duration)}</div>
          </span>
          <span style="color:var(--ink-muted); font-size:1.2rem;">›</span>
        </button>`;
      }).join("")}
    `;

    document.getElementById("btnOpenFoundations").addEventListener("click", () => {
      showingFoundations = true;
      renderCourse();
    });
    home.querySelectorAll("[data-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLessonId = btn.dataset.lesson;
        const lp = getLessonProg(activeLessonId);
        const lesson = course.lessons.find((x) => x.id === activeLessonId);
        const firstUndone = lesson.steps.findIndex((_, i) => !lp.stepsDone[i]);
        activeStepIdx = firstUndone >= 0 ? firstUndone : 0;
        renderCourse();
        updateLiveBar();
      });
    });
  }

  function renderFoundations(el) {
    el.innerHTML = `
      <div class="session-bar">
        <button id="btnBackCourseFromFound" type="button" class="btn btn-outline btn-sm">← Curso</button>
        <strong style="font-size:0.9rem;">Guía Base desde cero</strong>
      </div>
      <div class="card">
        <p class="muted mb-0">Consulta esta guía siempre que veas <strong>Nominativ, Akkusativ, Dativ</strong> o una preposición nueva (<code>aus, in, bei, mit</code>). No necesitas haberlos estudiado antes.</p>
      </div>
      ${course.foundations.map((f) => `
        <div class="card">
          <h3 style="margin:0 0 5px; font-size:1rem;">${esc(f.title)}</h3>
          <p style="margin:0 0 8px; font-size:0.86rem; color:var(--ink-soft);">${esc(f.summary)}</p>
          <div class="clean-table-wrap">
            <table class="clean-table">
              <thead><tr>${f.tableHeaders.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${f.rows.map((r) => `<tr>${r.map((cell, ci) => {
                  let cls = "";
                  if (cell.includes("Azul") || cell === "der") cls = "g-der";
                  if (cell.includes("Rosa") || cell === "die") cls = "g-die";
                  if (cell.includes("Gris") || cell === "das") cls = "g-das";
                  return `<td class="${cls}">${ci === 0 ? `<strong>${esc(cell)}</strong>` : esc(cell)}</td>`;
                }).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
          <p class="muted mt-2 mb-0"><strong>Nota:</strong> ${esc(f.note)}</p>
          ${f.id === "pronunciation" ? `<div class="row-wrap mt-2">${["Äpfel", "Wörter", "München", "weiß", "Straße", "Deutschland", "Schule", "wohnen"].map((w) => `<button type="button" class="speak-btn" data-speak="${w}" data-speed="0.8">🔊 ${w}</button>`).join("")}</div>` : ""}
        </div>
      `).join("")}
    `;
    document.getElementById("btnBackCourseFromFound").addEventListener("click", () => {
      showingFoundations = false;
      renderCourse();
    });
  }

  function renderLessonPlayer(el) {
    const lesson = course.lessons.find((l) => l.id === activeLessonId);
    const lp = getLessonProg(lesson.id);
    const step = lesson.steps[activeStepIdx];
    const pct = Math.round(((activeStepIdx + 1) / lesson.steps.length) * 100);
    let content = "";

    if (step.kind === "explain") {
      content = `
        <div class="card">
          <div class="card-tags"><span class="tag teal">Lección ${lesson.number}</span><span class="tag">${esc(lesson.duration)}</span></div>
          <h2 style="margin:10px 0 6px; font-size:1.15rem;">${esc(step.heading)}</h2>
          <p style="margin:0 0 8px; font-size:0.9rem; color:var(--ink-soft);">${esc(step.intro)}</p>
          <div class="rule-formula">${step.formula}</div>
          <ul class="explain-list">${step.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          ${step.table ? `
            <div class="clean-table-wrap">
              <table class="clean-table">
                <thead><tr>${step.table.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
                <tbody>${step.table.rows.map((r) => `<tr>${r.map((c) => {
                  const cls = c.includes("der (azul)") ? "g-der" : c.includes("die (rosa)") ? "g-die" : c.includes("das (gris)") ? "g-das" : "";
                  return `<td class="${cls}">${esc(c)}</td>`;
                }).join("")}</tr>`).join("")}</tbody>
              </table>
            </div>` : ""}
        </div>
      `;
    } else if (step.kind === "listen") {
      content = `
        <div class="card">
          <h2 style="margin:0 0 6px; font-size:1.1rem;">${esc(step.heading)}</h2>
          <p style="margin:0 0 10px; font-size:0.86rem; color:var(--ink-soft);">${esc(step.intro)}</p>
          ${step.dialogue.map((line) => `
            <div class="dialogue-line">
              <div>
                <div class="dl-spk">${esc(line.speaker)}</div>
                <div class="dl-de">${esc(line.de)}</div>
                <div class="dl-es">${esc(line.es)}</div>
              </div>
              ${speakBtnsHtml(line.de)}
            </div>
          `).join("")}
          <div class="video-card">
            <div><div class="v-title">${esc(step.video.title)}</div><div class="v-sub">${esc(step.video.meta)}</div></div>
            <a class="video-link" href="${esc(step.video.url)}" target="_blank" rel="noopener">Abrir ↗</a>
          </div>
          ${step.passes.map((ps, pi) => {
            const chk = !!lp.passes[activeStepIdx + "_" + pi];
            return `<label class="check-item ${chk ? "checked" : ""}">
              <input type="checkbox" data-lpass="${pi}" ${chk ? "checked" : ""}>
              <span>${esc(ps)}</span>
            </label>`;
          }).join("")}
        </div>
      `;
    } else if (step.kind === "vocab") {
      const cards = step.cardIds.map((id) => course.cards.find((c) => c.id === id)).filter(Boolean);
      const verbs = step.verbIds.map((id) => course.verbs.find((v) => v.id === id)).filter(Boolean);
      content = `
        <div class="card">
          <h2 style="margin:0 0 6px; font-size:1.1rem;">${esc(step.heading)}</h2>
          <p class="muted" style="margin-top:0;">${esc(step.intro)}</p>
          ${cards.map((c) => `
            <div class="dict-item d-${esc(c.gender)}">
              ${ICONS[c.img] ? `<div class="dict-thumb">${ICONS[c.img]}</div>` : ""}
              <div class="dict-body">
                <div class="dict-de ${genderTextClass(c.gender)}">${esc(c.term)} ${c.plural ? `<span style="font-weight:400; font-size:0.8rem;">${esc(c.plural)}</span>` : ""}</div>
                <div class="dict-es">${esc(c.answer)}</div>
                <div class="dict-meta">${esc(c.morphology)}</div>
              </div>
              ${speakBtnsHtml(c.term)}
            </div>
          `).join("")}
          ${verbs.length ? `<div class="section-label"><span>Verbos clave de la lección</span></div>
            ${verbs.map((v) => `
              <div class="dict-item">
                <div class="dict-body">
                  <div class="dict-de">${esc(v.inf)} <span class="tag ${v.aux === "sein" ? "amber" : "teal"}" style="font-size:0.63rem;">${esc(v.aux)}</span></div>
                  <div class="dict-es">${esc(v.es)} · <strong>${esc(v.perf)}</strong></div>
                  <div class="dict-meta">${esc(v.ex)}</div>
                </div>
                ${speakBtnsHtml(v.ex)}
              </div>
            `).join("")}` : ""}
        </div>
      `;
    } else if (step.kind === "practice") {
      content = `
        <div class="card">
          <h2 style="margin:0 0 6px; font-size:1.1rem;">${esc(step.heading)}</h2>
          <p class="muted" style="margin-top:0;">${esc(step.intro)}</p>
          ${step.drills.map((dr) => {
            const chosen = lp.drills[dr.id];
            const answered = chosen !== undefined;
            const ok = chosen === dr.answer;
            return `<div class="drill-card">
              <div class="drill-q">${esc(dr.q)}</div>
              ${dr.options.map((o, oi) => `<label class="drill-opt">
                <input type="radio" name="d_${dr.id}" data-ldrill="${dr.id}" value="${oi}" ${chosen === oi ? "checked" : ""}>
                <span>${esc(o)}</span>
              </label>`).join("")}
              ${answered ? `<div class="feedback ${ok ? "ok" : "err"}"><strong>${ok ? "¡Correcto!" : "Revisar:"}</strong> ${esc(dr.why)}</div>` : ""}
            </div>`;
          }).join("")}
        </div>
      `;
    } else if (step.kind === "speak") {
      content = `
        <div class="card">
          <h2 style="margin:0 0 6px; font-size:1.1rem;">${esc(step.heading)}</h2>
          <p style="margin:0 0 8px; font-size:0.87rem; color:var(--ink-soft);">${esc(step.intro)}</p>
          <div class="answer-example" style="margin-bottom:10px;">
            <span>${esc(step.modelPhrase)}</span>
            ${speakBtnsHtml(step.modelPhrase)}
          </div>
          <p class="muted"><strong>Tu reto:</strong> ${esc(step.prompt)}</p>
          <div class="rec-box">
            <div class="muted" id="inlineRecStatus">Listo para grabar (${esc(lesson.id)})</div>
            <div class="rec-timer" id="inlineRecTimer">00:00</div>
            <div class="row">
              <button id="btnInlineRec" class="btn btn-primary flex-1" type="button">${isRecording ? "■ Detener y guardar" : "● Grabar voz"}</button>
              <button id="btnGoAudioVault" class="btn btn-outline" type="button">Ver audios</button>
            </div>
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="session-bar">
        <button id="btnBackCourse" type="button" class="btn btn-outline btn-sm">← Curso</button>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <span class="step-counter">${activeStepIdx + 1}/${lesson.steps.length}</span>
      </div>
      ${content}
      <div class="row mt-2">
        ${activeStepIdx > 0 ? '<button id="btnPrevLStep" type="button" class="btn btn-outline">Anterior</button>' : ""}
        <button id="btnNextLStep" type="button" class="btn btn-primary flex-1">
          ${activeStepIdx < lesson.steps.length - 1 ? "Completar y continuar →" : "Finalizar lección ✓"}
        </button>
      </div>
    `;

    document.getElementById("btnBackCourse").addEventListener("click", () => { activeLessonId = null; renderCourse(); updateLiveBar(); });
    const prevB = document.getElementById("btnPrevLStep");
    if (prevB) prevB.addEventListener("click", () => { activeStepIdx--; renderCourse(); updateLiveBar(); window.scrollTo({ top: 0 }); });
    document.getElementById("btnNextLStep").addEventListener("click", () => {
      lp.stepsDone[activeStepIdx] = true;
      saveState();
      if (activeStepIdx < lesson.steps.length - 1) {
        activeStepIdx++;
      } else {
        activeLessonId = null;
        showToast(`Lección ${lesson.number} completada ✓`);
      }
      renderCourse(); updateLiveBar(); window.scrollTo({ top: 0 });
    });

    el.querySelectorAll("[data-lpass]").forEach((cb) => {
      cb.addEventListener("change", () => {
        lp.passes[activeStepIdx + "_" + cb.dataset.lpass] = cb.checked;
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
        saveState();
      });
    });
    el.querySelectorAll("[data-ldrill]").forEach((r) => {
      r.addEventListener("change", () => {
        lp.drills[r.dataset.ldrill] = Number(r.value);
        saveState();
        renderLessonPlayer(el);
      });
    });
    const inlineRecBtn = document.getElementById("btnInlineRec");
    if (inlineRecBtn) inlineRecBtn.addEventListener("click", () => toggleRecording(`${lesson.title} · Paso 5`));
    const goVault = document.getElementById("btnGoAudioVault");
    if (goVault) goVault.addEventListener("click", () => {
      moreTab = "audio";
      switchView("more");
    });
  }

  // ── VIEW 2: SRS (Color-coded + SVG + TTS + 3 Modes) ────────────────────
  let srsMode = "anki";
  let srsFilter = "due";
  let sessionQueue = [];
  let currentCardId = null;
  let answerRevealed = false;
  let blockPlaced = [];
  let blockBank = [];
  let blockChecked = null;
  let writeChecked = null;

  function filteredSrsCards() {
    const cards = allCards();
    if (srsFilter === "all") return cards;
    if (srsFilter === "hard") return cards.filter((c) => [1, 2].includes(getCardProg(c.id).lastRating));
    if (["der", "die", "das"].includes(srsFilter)) return cards.filter((c) => c.gender === srsFilter);
    return cards.filter((c) => ["NUEVA", "REPASAR HOY"].includes(getCardStatus(c.id)));
  }

  function rebuildQueue() {
    sessionQueue = filteredSrsCards().map((c) => c.id);
    currentCardId = sessionQueue[0] || null;
    resetCardUI();
  }

  function resetCardUI() {
    answerRevealed = false;
    blockChecked = null;
    writeChecked = null;
    const card = allCards().find((c) => c.id === currentCardId);
    if (card && card.blocks && card.blocks.length) {
      blockPlaced = [];
      blockBank = shuffle(card.blocks.map((text, id) => ({ id, text })));
    } else {
      blockPlaced = []; blockBank = [];
    }
  }

  function rateCard(rating) {
    if (!currentCardId) return;
    const prev = getCardProg(currentCardId);
    const st = nextStage(prev.stage, rating);
    const interval = INTERVALS[st];
    const today = todayISO();
    state.srsProgress[currentCardId] = {
      stage: st, lastDate: today, nextDate: addDays(today, interval),
      lastRating: rating, reviews: (prev.reviews || 0) + 1
    };
    if (state.reviewsToday.date !== today) state.reviewsToday = { date: today, count: 0 };
    state.reviewsToday.count++;
    saveState();

    sessionQueue.shift();
    if (rating === 1 || rating === 2) {
      sessionQueue.splice(rating === 1 ? Math.min(2, sessionQueue.length) : sessionQueue.length, 0, currentCardId);
      showToast(rating === 1 ? "Volverá pronto en esta sesión" : "Volverá al final · dif. 1 d");
    } else {
      showToast(`Bien · próximo repaso en ${interval} d`);
    }
    currentCardId = sessionQueue[0] || null;
    if (!currentCardId) renderSrs._cleared = true;
    resetCardUI();
    updateDueBadge();
    renderSrs();
  }

  function renderSrs() {
    const stage = document.getElementById("srsStage");
    if (!currentCardId && !renderSrs._cleared && filteredSrsCards().length) rebuildQueue();
    renderSrs._cleared = false;

    const card = allCards().find((c) => c.id === currentCardId);
    if (!card) {
      stage.innerHTML = `<div class="card" style="text-align:center; padding:26px 16px;">
        <div style="font-size:1.8rem;">✓</div>
        <h3 style="margin:6px 0;">No hay tarjetas en este filtro</h3>
        <p class="muted">Puedes practicar todas, cambiar a un color (der/die/das) o añadir nuevas desde el Diccionario.</p>
        <button id="btnSrsAll" type="button" class="btn btn-primary mt-2">Ver todas las tarjetas</button>
      </div>`;
      document.getElementById("btnSrsAll").addEventListener("click", () => {
        srsFilter = "all";
        document.querySelectorAll("#srsFilterRow .phase-pill").forEach((p) => p.classList.toggle("active", p.dataset.filter === "all"));
        rebuildQueue(); renderSrs();
      });
      return;
    }

    const prog = getCardProg(card.id);
    const status = getCardStatus(card.id);
    const gClass = ["der", "die", "das"].includes(card.gender) ? `card-${card.gender}` : "";
    const promptHtml = esc(card.prompt).replace(/___/g, '<span class="cloze-blank">&nbsp;&nbsp;</span>');
    const artHtml = card.img && ICONS[card.img] ? `<div class="card-art">${ICONS[card.img]}</div>` : "";
    const speakTarget = card.term || card.answer;
    const frontSpeakText = card.prompt.replace(/___/g, " ... ");

    let body = "";
    if (srsMode === "anki") {
      body = `
        <div class="srs-card ${gClass}">
          <div class="card-tags">
            ${genderBadge(card.gender)}
            <span class="tag">${esc(status)} · E${prog.stage}</span>
          </div>
          ${artHtml}
          <div class="cloze-prompt">${promptHtml}</div>
          <div style="text-align:center;">${speakBtnsHtml(answerRevealed ? speakTarget : frontSpeakText)}</div>
          ${answerRevealed ? `
            <div class="answer-panel">
              <div class="answer-main">${esc(card.answer)}</div>
              <div class="answer-detail">${esc(card.morphology || "")}</div>
              ${card.example ? `<div class="answer-example"><span>${esc(card.example)}</span>${speakBtnsHtml(card.example)}</div>` : ""}
              ${card.why ? `<div class="muted mt-2"><strong>¿Por qué?</strong> ${esc(card.why)}</div>` : ""}
            </div>
          ` : '<div class="muted mt-2" style="text-align:center;">Intenta recordar artículo, plural y significado antes de revelar.</div>'}
        </div>
        ${!answerRevealed
          ? '<button id="btnReveal" type="button" class="btn btn-primary btn-block">Mostrar respuesta</button>'
          : `<div class="rating-grid">
              <button type="button" class="rate-btn rate-1" data-srs-rate="1"><span class="rn">1 · Otra vez</span><span class="ri">Hoy</span></button>
              <button type="button" class="rate-btn rate-2" data-srs-rate="2"><span class="rn">2 · Difícil</span><span class="ri">${INTERVALS[Math.max(1, prog.stage)]} d</span></button>
              <button type="button" class="rate-btn rate-3" data-srs-rate="3"><span class="rn">3 · Bien</span><span class="ri">${INTERVALS[Math.min(7, prog.stage + 1)]} d</span></button>
              <button type="button" class="rate-btn rate-4" data-srs-rate="4"><span class="rn">4 · Fácil</span><span class="ri">${INTERVALS[Math.min(7, prog.stage + 2)]} d</span></button>
            </div>`}
      `;
    } else if (srsMode === "blocks") {
      if (!card.blocks || !card.blocks.length) {
        body = `<div class="card"><p class="muted">Esta tarjeta es vocabulario individual. Prueba modo <strong>Cloze</strong> o <strong>Escribir</strong>, o avanza a una oración V2.</p><button id="btnSkipBlk" type="button" class="btn btn-soft btn-block">Siguiente tarjeta →</button></div>`;
      } else {
        body = `<div class="srs-card">
          <div class="card-tags">${genderBadge(card.gender)}<span class="tag">${esc(card.term || "")}</span></div>
          <p class="muted mt-2 mb-0">Ordena las fichas cuidando la posición V2 y el cierre verbal:</p>
          <div class="blocks-zone">${blockPlaced.length ? blockPlaced.map((b, i) => `<button type="button" class="word-chip placed" data-pl="${i}">${esc(b.text)}</button>`).join("") : '<span class="muted">Toca las palabras…</span>'}</div>
          <div class="blocks-bank">${blockBank.map((b, i) => `<button type="button" class="word-chip" data-bk="${i}">${esc(b.text)}</button>`).join("")}</div>
          ${blockChecked ? `<div class="feedback ${blockChecked.ok ? "ok" : "err"}"><strong>${blockChecked.ok ? "¡Exacto!" : "Revisar:"}</strong> ${esc(blockChecked.msg)}</div>` : ""}
        </div>
        <div class="row">
          <button id="btnClrBlk" type="button" class="btn btn-outline">Limpiar</button>
          <button id="btnChkBlk" type="button" class="btn btn-primary flex-1">Comprobar</button>
        </div>
        ${blockChecked ? `<div class="rating-grid mt-2">
          <button type="button" class="rate-btn rate-1" data-srs-rate="1"><span class="rn">1</span><span class="ri">Hoy</span></button>
          <button type="button" class="rate-btn rate-2" data-srs-rate="2"><span class="rn">2</span><span class="ri">1 d</span></button>
          <button type="button" class="rate-btn rate-3" data-srs-rate="3"><span class="rn">3</span><span class="ri">+1</span></button>
          <button type="button" class="rate-btn rate-4" data-srs-rate="4"><span class="rn">4</span><span class="ri">+2</span></button>
        </div>` : ""}`;
      }
    } else {
      body = `<div class="srs-card ${gClass}">
        <div class="card-tags">${genderBadge(card.gender)}${speakBtnsHtml(writeChecked ? (card.term || speakTarget) : frontSpeakText)}</div>
        ${artHtml}
        <div class="cloze-prompt" style="margin:8px 0;">${promptHtml}</div>
        <input id="writeInput" class="input" type="text" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" placeholder="Escribe lo que falta (ä ö ü ß)…">
        <div class="de-bar" data-target="writeInput">
          <span class="lbl">DE:</span>
          ${["ä", "ö", "ü", "Ä", "Ö", "Ü", "ß"].map((ch) => `<button type="button" class="de-key" data-ch="${ch}">${ch}</button>`).join("")}
        </div>
        ${writeChecked ? `<div class="feedback ${writeChecked.ok ? "ok" : "err"}"><strong>${writeChecked.ok ? "¡Perfecto!" : "Revisa:"}</strong> ${esc(writeChecked.msg)}</div>` : ""}
      </div>
      <button id="btnChkWrite" type="button" class="btn btn-primary btn-block">Comprobar escritura</button>
      ${writeChecked ? `<div class="rating-grid mt-2">
        <button type="button" class="rate-btn rate-1" data-srs-rate="1"><span class="rn">1</span><span class="ri">Hoy</span></button>
        <button type="button" class="rate-btn rate-2" data-srs-rate="2"><span class="rn">2</span><span class="ri">1 d</span></button>
        <button type="button" class="rate-btn rate-3" data-srs-rate="3"><span class="rn">3</span><span class="ri">+1</span></button>
        <button type="button" class="rate-btn rate-4" data-srs-rate="4"><span class="rn">4</span><span class="ri">+2</span></button>
      </div>` : ""}`;
    }

    stage.innerHTML = `<div class="muted" style="text-align:right; margin-bottom:5px;">En cola: <strong>${sessionQueue.length}</strong></div>${body}`;

    const rev = document.getElementById("btnReveal");
    if (rev) rev.addEventListener("click", () => { answerRevealed = true; renderSrs(); });
    stage.querySelectorAll(".rate-btn[data-srs-rate]").forEach((b) => b.addEventListener("click", () => rateCard(Number(b.dataset.srsRate))));
    const skip = document.getElementById("btnSkipBlk");
    if (skip) skip.addEventListener("click", () => { sessionQueue.shift(); currentCardId = sessionQueue[0] || null; resetCardUI(); renderSrs(); });
    stage.querySelectorAll("[data-bk]").forEach((c) => c.addEventListener("click", () => { blockPlaced.push(blockBank.splice(Number(c.dataset.bk), 1)[0]); blockChecked = null; renderSrs(); }));
    stage.querySelectorAll("[data-pl]").forEach((c) => c.addEventListener("click", () => { blockBank.push(blockPlaced.splice(Number(c.dataset.pl), 1)[0]); blockChecked = null; renderSrs(); }));
    const clr = document.getElementById("btnClrBlk");
    if (clr) clr.addEventListener("click", () => { resetCardUI(); renderSrs(); });
    const chk = document.getElementById("btnChkBlk");
    if (chk) chk.addEventListener("click", () => {
      const built = blockPlaced.map((b) => b.text).join(" ").trim();
      const target = (card.solutionSentence || "").trim();
      blockChecked = built === target ? { ok: true, msg: `${target}` } : { ok: false, msg: `Correcto: "${target}". ${card.why || ""}` };
      renderSrs();
    });
    const cw = document.getElementById("btnChkWrite");
    if (cw) cw.addEventListener("click", () => {
      const val = document.getElementById("writeInput").value.trim().replace(/\s+/g, " ");
      const target = (card.writeAnswer || card.term || "").trim();
      if (val === target) writeChecked = { ok: true, msg: `${target} — ${card.example || ""}` };
      else if (val.toLowerCase() === target.toLowerCase()) writeChecked = { ok: false, msg: `Cuida mayúsculas/minúsculas: "${target}".` };
      else writeChecked = { ok: false, msg: `Esperado: "${target}". ${card.why || ""}` };
      renderSrs();
    });
  }

  // ── VIEW 3: VERBOS SUELTOS + QUIZ ──────────────────────────────────────
  let vTab = "list";
  let vGroup = "all";
  let vQuizItem = null;
  let vQuizResult = null;

  function renderVerbs() {
    document.getElementById("verbsListPane").style.display = vTab === "list" ? "block" : "none";
    document.getElementById("verbsQuizPane").style.display = vTab === "quiz" ? "block" : "none";
    if (vTab === "quiz") { renderVerbQuiz(); return; }

    const items = course.verbs.filter((v) => vGroup === "all" || v.group === vGroup);
    document.getElementById("verbsList").innerHTML = items.map((v) => `
      <div class="verb-card">
        <div class="verb-head">
          <div>
            <div class="verb-inf">${esc(v.inf)}</div>
            <div class="verb-es">${esc(v.es)} · <span>${esc(v.prep)}</span></div>
          </div>
          ${speakBtnsHtml(v.inf.replace("|", "") + ". " + v.ex)}
        </div>
        <div class="conj-grid">
          <div class="conj-cell"><span>ich</span><strong>${esc(v.pres.ich)}</strong></div>
          <div class="conj-cell"><span>du</span><strong>${esc(v.pres.du)}</strong></div>
          <div class="conj-cell"><span>er/sie/es</span><strong>${esc(v.pres.er)}</strong></div>
          <div class="conj-cell"><span>wir</span><strong>${esc(v.pres.wir)}</strong></div>
          <div class="conj-cell"><span>ihr</span><strong>${esc(v.pres.ihr)}</strong></div>
          <div class="conj-cell"><span>sie/Sie</span><strong>${esc(v.pres.sie)}</strong></div>
        </div>
        <div class="verb-past">
          <span class="tag">Prät: <strong>${esc(v.praet)}</strong></span>
          <span class="tag ${v.aux === "sein" ? "amber" : "teal"}">Perfekt (${esc(v.aux)}): <strong>${esc(v.perf)}</strong></span>
        </div>
        <div class="muted mt-2" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span>${esc(v.ex)}</span>
        </div>
      </div>
    `).join("");
  }

  function nextVerbQuiz() {
    const v = course.verbs[Math.floor(Math.random() * course.verbs.length)];
    const pronKeys = [["ich", "ich"], ["du", "du"], ["er", "er / sie / es"], ["wir", "wir"], ["ihr", "ihr"]];
    const [pk, plbl] = pronKeys[Math.floor(Math.random() * pronKeys.length)];
    vQuizItem = { v, pk, plbl, target: v.pres[pk] };
    vQuizResult = null;
  }

  function renderVerbQuiz() {
    if (!vQuizItem) nextVerbQuiz();
    const { v, plbl, target } = vQuizItem;
    const pane = document.getElementById("verbsQuizPane");
    pane.innerHTML = `
      <div class="card">
        <div class="card-tags"><span class="tag teal">Conjugación aislada</span>${speakBtnsHtml(v.inf.replace("|", ""))}</div>
        <div class="cloze-prompt" style="margin:18px 0 8px;">${esc(v.inf)} <span style="font-weight:400; font-size:0.95rem; color:var(--ink-muted);">(${esc(v.es)})</span></div>
        <p style="text-align:center; font-size:0.92rem; margin:0 0 12px;">Conjuga en presente para <strong>${esc(plbl)}</strong>:</p>
        <input id="vqInput" class="input" type="text" spellcheck="false" autocapitalize="off" placeholder="Escribe la forma conjugada…">
        <div class="de-bar" data-target="vqInput">
          <span class="lbl">DE:</span>
          ${["ä", "ö", "ü", "ß"].map((ch) => `<button type="button" class="de-key" data-ch="${ch}">${ch}</button>`).join("")}
        </div>
        ${vQuizResult ? `<div class="feedback ${vQuizResult.ok ? "ok" : "err"}"><strong>${vQuizResult.ok ? "¡Exacto!" : "Correcto:"}</strong> ${esc(vQuizResult.msg)}</div>` : ""}
        <div class="row mt-3">
          <button id="btnVqCheck" type="button" class="btn btn-primary flex-1">Comprobar</button>
          <button id="btnVqNext" type="button" class="btn btn-outline">Siguiente →</button>
        </div>
      </div>
    `;
    document.getElementById("btnVqCheck").addEventListener("click", () => {
      const val = document.getElementById("vqInput").value.trim().toLowerCase();
      vQuizResult = val === target.toLowerCase()
        ? { ok: true, msg: `${plbl} ${target} · Perfekt: ${v.perf}` }
        : { ok: false, msg: `${plbl} ${target} (no "${val || "vacío"}"). Perfekt: ${v.perf}` };
      renderVerbQuiz();
    });
    document.getElementById("btnVqNext").addEventListener("click", () => { nextVerbQuiz(); renderVerbQuiz(); });
  }

  // ── VIEW 4: DICCIONARIO Y TRADUCTOR (HÍBRIDO ONLINE/OFFLINE) ───────────
  const translatorData = window.DEUTSCHBUS_TRANSLATOR || { phrases: [], lexicon: [] };
  let dictCat = "all";
  let dictQuery = "";
  let trDir = "de-es"; // "de-es" | "es-de"
  let trLastResult = null;
  let trBusy = false;

  function normKey(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[.,!?;:¿¡"'«»„“”()\[\]…]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripDiacriticsEs(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function buildOfflineIndex() {
    const deMap = new Map();       // normalized DE token/term -> { base, es, cat, note, plural }
    const esMap = new Map();       // normalized ES token/term -> { base, de, cat, note, plural }
    const dePhrases = new Map();   // normalized DE phrase -> { de, es, note }
    const esPhrases = new Map();   // normalized ES phrase -> { de, es, note }

    function putDe(key, val) {
      const k = normKey(key);
      if (!k) return;
      if (!deMap.has(k)) deMap.set(k, val);
    }
    function putEs(key, val) {
      const k = normKey(key);
      if (!k) return;
      if (!esMap.has(k)) esMap.set(k, val);
      const kd = normKey(stripDiacriticsEs(k));
      if (kd && !esMap.has(kd)) esMap.set(kd, val);
    }

    // 1. Dictionary nouns, verbs, preps, connectors
    (course.dictionary || []).forEach((d) => {
      const entry = { base: d.de, de: d.de, es: d.es, cat: d.cat, note: d.note || "", plural: d.plural || "" };
      putDe(d.de, entry);
      const bare = d.de.replace(/^(der|die|das)\s+/i, "");
      if (bare !== d.de) {
        putDe(bare, entry);
        // Also index simple plural hints when written explicitly in plural/note
        const pm = String(d.plural || "").match(/die\s+([A-Za-zÄÖÜäöüß]+)/);
        if (pm) putDe(pm[1], { ...entry, note: `Plural de ${d.de}` + (entry.note ? ` · ${entry.note}` : "") });
      }
      // Split Spanish glosses by "/" so single words resolve cleanly
      String(d.es || "").split(/\s*\/\s*/).forEach((part) => {
        const cleanPart = part.replace(/\([^)]*\)/g, "").trim();
        putEs(cleanPart, entry);
        const bareEs = cleanPart.replace(/^(el|la|los|las|un|una)\s+/i, "").trim();
        if (bareEs && bareEs !== cleanPart) putEs(bareEs, entry);
      });
    });

    // 2. Full verb conjugations, Präteritum & Perfekt participles
    (course.verbs || []).forEach((v) => {
      const infClean = v.inf.replace(/\|/g, "");
      const baseNote = `${v.es} · ${v.prep || ""} · Perfekt: ${v.perf}`;
      const baseEntry = { base: infClean, de: infClean, es: v.es, cat: "verb", note: baseNote, plural: v.perf };
      putDe(infClean, baseEntry);

      Object.entries(v.pres || {}).forEach(([pron, form]) => {
        const fClean = String(form).trim();
        const pronLbl = pron === "er" ? "er/sie/es" : pron === "sie" ? "sie/Sie" : pron;
        const formEntry = { base: `${infClean} (${pronLbl})`, de: fClean, es: `${v.es} [${pronLbl}]`, cat: "verb", note: `${infClean} · Präsens (${pronLbl}) · Perfekt: ${v.perf}`, plural: v.perf };
        putDe(fClean, formEntry);
        const parts = fClean.split(/\s+/);
        if (parts.length === 2) {
          // Separable verb parts (e.g. "stehe auf")
          putDe(parts[0], { base: v.inf, de: v.inf, es: `${v.es} (${pronLbl}, separable)`, cat: "verb", note: `Separable: ${v.inf} · prefijo "${parts[1]}" al final`, plural: v.perf });
        }
      });

      if (v.praet) {
        const prClean = String(v.praet).trim();
        putDe(prClean, { base: infClean, de: prClean, es: `${v.es} (pasado)`, cat: "verb", note: `Präteritum de ${infClean}`, plural: v.perf });
      }
      if (v.perf) {
        const ppParts = String(v.perf).trim().split(/\s+/);
        const participle = ppParts[ppParts.length - 1];
        if (participle) {
          putDe(participle, { base: infClean, de: participle, es: `${v.es} (participio)`, cat: "verb", note: `Perfekt: ${v.perf}`, plural: v.perf });
        }
      }
      String(v.es || "").split(/\s*\/\s*/).forEach((part) => {
        const cleanEs = part.replace(/\([^)]*\)/g, "").trim();
        putEs(cleanEs, baseEntry);
      });
    });

    // 3. Function words, declined articles, adverbs, adjectives, numbers
    (translatorData.lexicon || []).forEach((item) => {
      const entry = { base: item.de, de: item.de, es: item.es, cat: item.cat || "expr", note: item.note || "", plural: "" };
      putDe(item.de, entry);
      String(item.es || "").split(/\s*\/\s*/).forEach((part) => {
        const cleanEs = part.replace(/\([^)]*\)/g, "").trim();
        putEs(cleanEs, entry);
      });
    });

    // 4. Phrasebook (both directions)
    (translatorData.phrases || []).forEach((p) => {
      const kd = normKey(p.de);
      const ke = normKey(p.es);
      const ked = normKey(stripDiacriticsEs(ke));
      if (kd) dePhrases.set(kd, p);
      if (ke) esPhrases.set(ke, p);
      if (ked && !esPhrases.has(ked)) esPhrases.set(ked, p);
    });

    return { deMap, esMap, dePhrases, esPhrases };
  }

  const offlineIdx = buildOfflineIndex();

  function tokenizeSentence(text) {
    return String(text || "")
      .replace(/[.,!?;:¿¡"'«»„“”()\[\]…]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }

  function detectGenderFromDe(deText) {
    const t = String(deText || "").trim();
    if (/^der\s+/i.test(t)) return "der";
    if (/^die\s+/i.test(t)) return "die";
    if (/^das\s+/i.test(t)) return "das";
    const match = offlineIdx.deMap.get(normKey(t));
    if (match && ["der", "die", "das", "verb"].includes(match.cat)) return match.cat;
    return "grammar";
  }

  function analyzeOffline(rawText, dir) {
    const text = String(rawText || "").trim();
    const norm = normKey(text);
    const normNoDia = normKey(stripDiacriticsEs(text));
    const cacheKey = `${dir}|${norm}`;
    const isDeToEs = dir === "de-es";

    // Build word-by-word tokens (always inspect German tokens for DE->ES, or ES tokens for ES->DE)
    const rawTokens = tokenizeSentence(text);
    const tokens = rawTokens.map((tok) => {
      const k = normKey(tok);
      const hit = isDeToEs
        ? offlineIdx.deMap.get(k)
        : (offlineIdx.esMap.get(k) || offlineIdx.esMap.get(normKey(stripDiacriticsEs(k))));
      if (hit) {
        return {
          raw: tok,
          found: true,
          base: hit.base || hit.de,
          translation: isDeToEs ? hit.es : hit.de,
          cat: hit.cat || "expr",
          note: hit.note || ""
        };
      }
      return { raw: tok, found: false, base: tok, translation: `[${tok}]`, cat: "miss", note: "" };
    });

    const foundCount = tokens.filter((t) => t.found).length;
    const coverage = tokens.length ? foundCount / tokens.length : 0;
    const offlineGloss = tokens.map((t) => {
      if (!t.found) return `[${t.raw}]`;
      return String(t.translation).replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").split("/")[0].trim();
    }).join(" ");

    // 1. Exact local cache
    if (state.translationCache && state.translationCache[cacheKey]) {
      const c = state.translationCache[cacheKey];
      return { exact: true, output: c.out, source: "cache", note: "", tokens, coverage, offlineGloss };
    }

    // 2. Exact phrasebook match
    const pHit = isDeToEs
      ? offlineIdx.dePhrases.get(norm)
      : (offlineIdx.esPhrases.get(norm) || offlineIdx.esPhrases.get(normNoDia));
    if (pHit) {
      return {
        exact: true,
        output: isDeToEs ? pHit.es : pHit.de,
        source: "phrase",
        note: pHit.note || "",
        tokens,
        coverage: 1,
        offlineGloss
      };
    }

    // 3. Exact single entry match (1–2 words in dictionary/lexicon)
    const wHit = isDeToEs
      ? offlineIdx.deMap.get(norm)
      : (offlineIdx.esMap.get(norm) || offlineIdx.esMap.get(normNoDia));
    if (wHit) {
      return {
        exact: true,
        output: isDeToEs ? wHit.es : wHit.de,
        source: "dict",
        note: wHit.note || "",
        tokens,
        coverage: 1,
        offlineGloss
      };
    }

    return {
      exact: false,
      output: offlineGloss,
      source: "offline-gloss",
      note: coverage === 0
        ? "No está en el diccionario local todavía."
        : "Traducción aproximada palabra por palabra (sin internet o sin respuesta del servidor).",
      tokens,
      coverage,
      offlineGloss
    };
  }

  function buildDeTokensFromText(deText) {
    return tokenizeSentence(deText).map((tok) => {
      const hit = offlineIdx.deMap.get(normKey(tok));
      if (hit) {
        return {
          raw: tok,
          found: true,
          base: hit.base || hit.de,
          translation: hit.es,
          cat: hit.cat || "expr",
          note: hit.note || ""
        };
      }
      return { raw: tok, found: false, base: tok, translation: "", cat: "miss", note: "" };
    }).filter((t) => t.found);
  }

  async function translateOnline(text, dir) {
    const sl = dir === "de-es" ? "de" : "es";
    const tl = dir === "de-es" ? "es" : "de";

    // Helper with AbortController timeout
    async function fetchJson(url) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      try {
        const res = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) return null;
        return await res.json();
      } catch (_) {
        clearTimeout(timer);
        return null;
      }
    }

    // Provider 1: Google translate_a/single (public GTX endpoint)
    const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
    const gData = await fetchJson(gUrl);
    if (Array.isArray(gData) && Array.isArray(gData[0])) {
      const out = gData[0].map((seg) => (Array.isArray(seg) ? seg[0] || "" : "")).join("").trim();
      if (out) return { ok: true, out, provider: "online" };
    }

    // Provider 2: MyMemory fallback (strictly reject quota warning strings)
    const mUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sl}|${tl}`;
    const mData = await fetchJson(mUrl);
    if (mData && Number(mData.responseStatus) === 200 && mData.responseData && typeof mData.responseData.translatedText === "string") {
      const out = mData.responseData.translatedText.trim();
      if (out && !/MYMEMORY WARNING/i.test(out)) {
        return { ok: true, out, provider: "online" };
      }
    }

    return { ok: false };
  }

  function recordHistory(dir, input, output, source) {
    const deText = dir === "de-es" ? input : output;
    const esText = dir === "de-es" ? output : input;
    const normIn = normKey(input);
    state.translationHistory = (state.translationHistory || []).filter(
      (h) => !(h.dir === dir && normKey(h.input) === normIn)
    );
    state.translationHistory.unshift({
      id: "tr_" + Date.now(),
      dir,
      input,
      output,
      deText,
      esText,
      source,
      date: todayISO()
    });
    if (state.translationHistory.length > 25) state.translationHistory.length = 25;
  }

  function saveTranslationToSrs(deText, esText, note) {
    const gender = detectGenderFromDe(deText);
    const cleanDe = String(deText || "").trim();
    const cleanEs = String(esText || "").trim();
    const stripped = cleanDe.replace(/^(der|die|das)\s+/i, "");
    state.customCards.push({
      id: `T${String(state.customCards.length + 1).padStart(2, "0")}`,
      type: gender === "verb" ? "Verbo" : ["der", "die", "das"].includes(gender) ? "Sustantivo" : "Frase",
      gender,
      img: gender === "verb" ? "verb" : ["der", "die", "das"].includes(gender) ? "word" : "grammar",
      term: cleanDe,
      plural: "",
      prompt: `¿Cómo se dice "${cleanEs}" en alemán? (___)`,
      answer: `${cleanDe} (${cleanEs})`,
      writeAnswer: stripped,
      morphology: note || "Añadida desde el Traductor",
      example: cleanDe.split(/\s+/).length >= 3 ? cleanDe : "",
      why: ""
    });
    saveState();
    updateDueBadge();
    showToast(`"${cleanDe.slice(0, 22)}" añadida a SRS`);
  }

  function sourceBadgeHtml(source) {
    if (source === "online") return '<span class="tag ok">Online · guardado offline</span>';
    if (source === "cache") return '<span class="tag teal">Caché offline</span>';
    if (source === "phrase") return '<span class="tag teal">Frase offline</span>';
    if (source === "dict") return '<span class="tag teal">Léxico offline</span>';
    return '<span class="tag amber">Desglose offline</span>';
  }

  function renderTranslatorUI() {
    const isDeEs = trDir === "de-es";
    const fromEl = document.getElementById("trDirFrom");
    const toEl = document.getElementById("trDirTo");
    const inpEl = document.getElementById("trInput");
    if (fromEl) fromEl.textContent = isDeEs ? "Alemán" : "Español";
    if (toEl) toEl.textContent = isDeEs ? "Español" : "Alemán";
    if (inpEl) inpEl.placeholder = isDeEs ? "Escribe una palabra o frase en alemán…" : "Escribe una palabra o frase en español…";

    renderTranslatorResult();
    renderPendingTranslations();
    renderTranslationHistory();
  }

  function renderTranslatorResult() {
    const box = document.getElementById("trResult");
    if (!box) return;
    if (trBusy) {
      box.innerHTML = '<div class="tr-result-card"><span class="tag teal">Traduciendo…</span><p class="muted mt-2 mb-0">Consultando servicio en línea (con respaldo offline).</p></div>';
      return;
    }
    if (!trLastResult) {
      box.innerHTML = "";
      return;
    }

    const r = trLastResult;
    const deText = r.dir === "de-es" ? r.input : r.output;
    const esText = r.dir === "de-es" ? r.output : r.input;
    const cardGender = ["der", "die", "das"].includes(detectGenderFromDe(deText)) ? `tr-${detectGenderFromDe(deText)}` : "";
    const outColorCls = r.dir === "es-de" ? genderTextClass(detectGenderFromDe(deText)) : "";
    const sl = r.dir === "de-es" ? "de" : "es";
    const tl = r.dir === "de-es" ? "es" : "de";
    const tokensToShow = (r.deTokens && r.deTokens.length) ? r.deTokens : (r.tokens || []);
    const showQueueBtn = r.source === "offline-gloss";
    const showExtLinks = showQueueBtn && navigator.onLine;
    const alreadyPending = (state.pendingTranslations || []).some((p) => p.dir === r.dir && normKey(p.input) === normKey(r.input));

    box.innerHTML = `
      <div class="tr-result-card ${cardGender}">
        <div class="card-tags">
          ${sourceBadgeHtml(r.source)}
          ${speakBtnsHtml(deText)}
        </div>
        <div class="tr-out-text ${outColorCls}">${esc(r.output || "Sin traducción local")}</div>
        ${r.note ? `<div class="tr-note">${esc(r.note)}</div>` : ""}
        <div class="row-wrap mt-2">
          <button id="btnTrCopy" type="button" class="btn btn-outline btn-sm">Copiar</button>
          <button id="btnTrAddSrs" type="button" class="btn btn-soft btn-sm">+ SRS</button>
          ${showQueueBtn ? `<button id="btnTrQueue" type="button" class="btn btn-amber btn-sm" ${alreadyPending ? "disabled" : ""}>${alreadyPending ? "En cola Wi-Fi" : "Guardar para Wi-Fi"}</button>` : ""}
        </div>
        ${showExtLinks ? `
          <div class="tr-ext-links">
            <a class="tr-ext-link" href="https://translate.google.com/?sl=${sl}&tl=${tl}&text=${encodeURIComponent(r.input)}&op=translate" target="_blank" rel="noopener">Google Translate ↗</a>
            <a class="tr-ext-link" href="https://www.deepl.com/translator#${sl}/${tl}/${encodeURIComponent(r.input)}" target="_blank" rel="noopener">DeepL ↗</a>
          </div>
        ` : ""}
        ${tokensToShow.length ? `
          <div class="tr-tokens-title">Desglose palabra por palabra (colores de género)</div>
          <div class="tr-tokens">
            ${tokensToShow.map((t) => {
              const cls = ["der", "die", "das", "verb"].includes(t.cat) ? `tok-${t.cat}` : (!t.found ? "tok-miss" : "");
              const label = t.found ? (t.base || t.raw) : t.raw;
              const rawSub = String(t.translation || "");
              const sub = t.found ? rawSub.split(/\/(?![^(]*\))/)[0].trim() : "sin entrada local";
              return `<div class="tr-tok ${cls}" title="${esc(t.note || "")}"><strong>${esc(label)}</strong><span>${esc(sub)}</span></div>`;
            }).join("")}
          </div>
        ` : ""}
      </div>
    `;

    const cpy = document.getElementById("btnTrCopy");
    if (cpy) cpy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(r.output);
        showToast("Traducción copiada");
      } catch (_) {
        showToast("No se pudo copiar");
      }
    });

    const addSrs = document.getElementById("btnTrAddSrs");
    if (addSrs) addSrs.addEventListener("click", () => {
      saveTranslationToSrs(deText, esText, r.note || "Desde el Traductor");
    });

    const qBtn = document.getElementById("btnTrQueue");
    if (qBtn && !alreadyPending) qBtn.addEventListener("click", () => {
      state.pendingTranslations.unshift({ id: "pq_" + Date.now(), dir: r.dir, input: r.input, date: todayISO() });
      saveState();
      renderTranslatorResult();
      renderPendingTranslations();
      showToast("Guardada para traducir con Wi-Fi");
    });
  }

  function renderPendingTranslations() {
    const wrap = document.getElementById("trPendingWrap");
    const list = document.getElementById("trPendingList");
    if (!wrap || !list) return;
    const pending = state.pendingTranslations || [];
    if (!pending.length) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "block";
    list.innerHTML = pending.map((p) => `
      <div class="tr-hist-item">
        <div class="tr-hist-body" data-pqrun="${esc(p.id)}">
          <div class="tr-hist-de">${esc(p.input)}</div>
          <div class="tr-hist-meta">${p.dir === "de-es" ? "DE → ES" : "ES → DE"} · ${esc(p.date)}</div>
        </div>
        <div class="tr-hist-actions">
          <button type="button" class="btn btn-danger-soft tr-mini-btn" data-pqdel="${esc(p.id)}">Quitar</button>
        </div>
      </div>
    `).join("");

    list.querySelectorAll("[data-pqrun]").forEach((el) => el.addEventListener("click", () => {
      const p = pending.find((x) => x.id === el.dataset.pqrun);
      if (!p) return;
      trDir = p.dir;
      document.getElementById("trInput").value = p.input;
      runTranslation(p.input);
    }));
    list.querySelectorAll("[data-pqdel]").forEach((btn) => btn.addEventListener("click", () => {
      state.pendingTranslations = state.pendingTranslations.filter((x) => x.id !== btn.dataset.pqdel);
      saveState();
      renderPendingTranslations();
      renderTranslatorResult();
    }));
  }

  function renderTranslationHistory() {
    const wrap = document.getElementById("trHistoryWrap");
    const list = document.getElementById("trHistoryList");
    if (!wrap || !list) return;
    const hist = state.translationHistory || [];
    if (!hist.length) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "block";
    list.innerHTML = hist.map((h) => {
      const g = detectGenderFromDe(h.deText);
      const cls = genderTextClass(g);
      return `<div class="tr-hist-item">
        <div class="tr-hist-body" data-hreplay="${esc(h.id)}">
          <div class="tr-hist-de ${cls}">${esc(h.deText)}</div>
          <div class="tr-hist-es">${esc(h.esText)}</div>
          <div class="tr-hist-meta">${h.dir === "de-es" ? "DE → ES" : "ES → DE"} · ${esc(h.source)} · ${esc(h.date)}</div>
        </div>
        <div class="tr-hist-actions">
          ${speakBtnsHtml(h.deText)}
          <div class="row" style="gap:4px;">
            <button type="button" class="btn btn-soft tr-mini-btn" data-hsrs="${esc(h.id)}">+ SRS</button>
            <button type="button" class="btn btn-outline tr-mini-btn" data-hdel="${esc(h.id)}" aria-label="Eliminar">✕</button>
          </div>
        </div>
      </div>`;
    }).join("");

    list.querySelectorAll("[data-hreplay]").forEach((el) => el.addEventListener("click", () => {
      const h = hist.find((x) => x.id === el.dataset.hreplay);
      if (!h) return;
      trDir = h.dir;
      document.getElementById("trInput").value = h.input;
      const deTokens = h.dir === "de-es" ? analyzeOffline(h.input, "de-es").tokens : buildDeTokensFromText(h.deText);
      trLastResult = { dir: h.dir, input: h.input, output: h.output, source: "cache", note: "", tokens: deTokens, deTokens };
      renderTranslatorUI();
    }));
    list.querySelectorAll("[data-hsrs]").forEach((btn) => btn.addEventListener("click", () => {
      const h = hist.find((x) => x.id === btn.dataset.hsrs);
      if (!h) return;
      saveTranslationToSrs(h.deText, h.esText, "Desde historial del Traductor");
    }));
    list.querySelectorAll("[data-hdel]").forEach((btn) => btn.addEventListener("click", () => {
      state.translationHistory = state.translationHistory.filter((x) => x.id !== btn.dataset.hdel);
      saveState();
      renderTranslationHistory();
    }));
  }

  async function runTranslation(rawText) {
    const text = String(rawText ?? document.getElementById("trInput").value ?? "").trim();
    if (!text) {
      showToast("Escribe una palabra o frase");
      return;
    }
    const dir = trDir;
    const norm = normKey(text);
    const cacheKey = `${dir}|${norm}`;
    const local = analyzeOffline(text, dir);

    // 1. Instant offline hit (cache, exact phrase, or exact word)
    if (local.exact) {
      const deTokens = dir === "de-es" ? local.tokens : buildDeTokensFromText(local.output);
      trLastResult = {
        dir, input: text, output: local.output, source: local.source,
        note: local.note, tokens: local.tokens, deTokens
      };
      if (local.source !== "cache") {
        state.translationCache[cacheKey] = { out: local.output, source: local.source, ts: Date.now() };
      }
      recordHistory(dir, text, local.output, local.source === "cache" ? "caché" : "offline");
      saveState();
      renderTranslatorUI();
      return;
    }

    // 2. Online full-sentence translation when Wi-Fi is available
    if (navigator.onLine) {
      trBusy = true;
      renderTranslatorResult();
      const online = await translateOnline(text, dir);
      trBusy = false;
      if (online.ok) {
        const deTokens = dir === "de-es" ? local.tokens : buildDeTokensFromText(online.out);
        trLastResult = {
          dir, input: text, output: online.out, source: "online",
          note: "Guardada automáticamente en tu caché offline.", tokens: local.tokens, deTokens
        };
        state.translationCache[cacheKey] = { out: online.out, source: "online", ts: Date.now() };
        state.pendingTranslations = (state.pendingTranslations || []).filter((p) => !(p.dir === dir && normKey(p.input) === norm));
        recordHistory(dir, text, online.out, "online");
        saveState();
        renderTranslatorUI();
        return;
      }
      // Server unreachable / rate-limited → show offline breakdown + fallback links
      trLastResult = {
        dir, input: text, output: local.output, source: "offline-gloss",
        note: "Sin respuesta del servidor por ahora. Mostrando análisis local (puedes abrir Google Translate / DeepL abajo).",
        tokens: local.tokens, deTokens: dir === "de-es" ? local.tokens : []
      };
      renderTranslatorUI();
      return;
    }

    // 3. Offline & not exact match → show word-by-word breakdown + queue option
    trLastResult = {
      dir, input: text, output: local.output, source: "offline-gloss",
      note: local.note, tokens: local.tokens, deTokens: dir === "de-es" ? local.tokens : []
    };
    renderTranslatorUI();
  }

  async function syncPendingTranslations() {
    if (!navigator.onLine) {
      showToast("Necesitas Wi-Fi para traducir pendientes");
      return;
    }
    const items = (state.pendingTranslations || []).slice();
    if (!items.length) return;
    let done = 0;
    for (const p of items) {
      const res = await translateOnline(p.input, p.dir);
      if (res.ok) {
        const ck = `${p.dir}|${normKey(p.input)}`;
        state.translationCache[ck] = { out: res.out, source: "online", ts: Date.now() };
        recordHistory(p.dir, p.input, res.out, "online");
        state.pendingTranslations = state.pendingTranslations.filter((x) => x.id !== p.id);
        done++;
      }
    }
    saveState();
    renderTranslatorUI();
    showToast(done ? `${done} traducción(es) completadas ✓` : "Servidor ocupado · intenta luego");
  }

  function renderDict() {
    document.querySelectorAll("#dictModeSeg button").forEach((b) => b.classList.toggle("active", b.dataset.dtab === dictTab));
    document.getElementById("dictTranslatePane").style.display = dictTab === "translate" ? "block" : "none";
    document.getElementById("dictListPane").style.display = dictTab === "dict" ? "block" : "none";
    updateLiveBar();
    if (dictTab === "translate") {
      renderTranslatorUI();
      return;
    }

    const q = dictQuery.trim().toLowerCase();
    const list = course.dictionary.filter((d) => {
      if (dictCat !== "all" && d.cat !== dictCat) return false;
      if (!q) return true;
      return d.de.toLowerCase().includes(q) || d.es.toLowerCase().includes(q) || (d.note || "").toLowerCase().includes(q);
    });
    document.getElementById("dictCount").textContent = `${list.length} resultado(s)`;
    document.getElementById("dictList").innerHTML = list.map((d, idx) => {
      const cls = ["der", "die", "das"].includes(d.cat) ? `d-${d.cat}` : "";
      const txtCls = genderTextClass(d.cat);
      return `<div class="dict-item ${cls}">
        ${d.img && ICONS[d.img] ? `<div class="dict-thumb">${ICONS[d.img]}</div>` : ""}
        <div class="dict-body">
          <div class="dict-de ${txtCls}">${esc(d.de)} <span style="font-weight:400; font-size:0.77rem;">${esc(d.plural || "")}</span></div>
          <div class="dict-es">${esc(d.es)}</div>
          <div class="dict-meta">${esc(d.note || "")}</div>
        </div>
        <div class="dict-actions">
          ${speakBtnsHtml(d.de)}
          <button type="button" class="btn btn-soft btn-sm" style="min-height:26px; padding:2px 8px; font-size:0.7rem;" data-adddict="${idx}">+ SRS</button>
        </div>
      </div>`;
    }).join("");

    document.querySelectorAll("[data-adddict]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = list[Number(btn.dataset.adddict)];
        const id = `D${String(state.customCards.length + 1).padStart(2, "0")}`;
        const stripped = d.de.replace(/^(der|die|das)\s+/i, "");
        state.customCards.push({
          id, type: d.cat === "verb" ? "Verbo" : ["der", "die", "das"].includes(d.cat) ? "Sustantivo" : "Frase",
          gender: d.cat, img: d.img || "", term: d.de, plural: d.plural,
          prompt: `¿Cómo se dice "${d.es}" en alemán? (___)`,
          answer: `${d.de}${d.plural ? ", " + d.plural : ""} (${d.es})`,
          writeAnswer: stripped,
          morphology: d.note || "",
          example: "", why: ""
        });
        saveState(); updateDueBadge();
        showToast(`"${d.de}" añadida a SRS`);
      });
    });
  }

  // ── VIEW 5: MÁS (Tiempo, Audios IndexedDB, 4-3-2, Sync) ────────────────
  function renderMore() {
    document.querySelectorAll("#moreSeg button").forEach((b) => b.classList.toggle("active", b.dataset.mtab === moreTab));
    ["time", "audio", "fluency", "sync"].forEach((t) => {
      document.getElementById("morePane-" + t).style.display = t === moreTab ? "block" : "none";
    });
    updateLiveBar();
    if (moreTab === "time") renderMoreTime();
    if (moreTab === "audio") renderAudioVault();
    if (moreTab === "fluency") renderTimerUI();
  }

  function renderMoreTime() {
    const totalSec = Object.values(state.seconds).reduce((a, b) => a + b, 0);
    document.getElementById("totalTimeBadge").textContent = fmtDurationHuman(totalSec);
    document.getElementById("ramasContainer").innerHTML = RAMAS.map((r) => {
      const sec = state.seconds[r.key] || 0;
      const mins = sec / 60;
      const pct = Math.min(100, Math.round((mins / r.meta) * 100));
      return `<div class="rama-row">
        <div class="rama-top">
          <span class="rama-name">${esc(r.label)}</span>
          <span class="rama-val">${fmtDurationHuman(sec)} / ${r.meta}m (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>`;
    }).join("");

    const cards = allCards();
    const counts = Array(8).fill(0);
    cards.forEach((c) => { counts[Math.min(7, Math.max(0, getCardProg(c.id).stage || 0))]++; });
    const maxC = Math.max(1, ...counts);
    document.getElementById("srsTotalBadge").textContent = `${cards.length} tarjetas`;
    document.getElementById("stageChart").innerHTML = counts.map((cnt, st) => {
      const h = Math.max(6, Math.round((cnt / maxC) * 52));
      return `<div class="stage-col"><span class="cnt">${cnt}</span><div class="stage-bar" style="height:${h}px; opacity:${cnt ? 1 : 0.2};"></div><span class="sl">E${st}</span></div>`;
    }).join("");
  }

  // ── MediaRecorder Audio Vault ──────────────────────────────────────────
  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let recSeconds = 0;
  let recInterval = null;
  let recLabel = "";

  async function toggleRecording(labelOverride) {
    if (isRecording && mediaRecorder) {
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("Este navegador no permite grabar audio aquí");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "";
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recChunks = [];
      recLabel = labelOverride || (document.getElementById("recTagInput").value.trim() || "Práctica oral");
      recSeconds = 0;
      isRecording = true;

      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(recInterval);
        isRecording = false;
        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        const ext = (blob.type || "").includes("mp4") ? "m4a" : "webm";
        await saveRecording({
          id: "rec_" + Date.now(),
          label: recLabel,
          date: todayISO(),
          duration: recSeconds,
          mime: blob.type || "audio/webm",
          ext,
          createdAt: Date.now(),
          blob
        });
        state.seconds.output = (state.seconds.output || 0) + recSeconds;
        saveState();
        updateRecUI();
        renderAudioVault();
        if (currentView === "course" && activeLessonId) renderLessonPlayer(document.getElementById("lessonPlayer"));
        showToast(`Audio guardado offline (${fmtMMSS(recSeconds)})`);
      };

      mediaRecorder.start();
      recInterval = setInterval(() => { recSeconds++; updateRecUI(); }, 1000);
      updateRecUI();
    } catch (_) {
      showToast("Permite el acceso al micrófono para grabar");
    }
  }

  function updateRecUI() {
    const t1 = document.getElementById("recTimer");
    const s1 = document.getElementById("recStatusLbl");
    const b1 = document.getElementById("btnRecToggle");
    if (t1) t1.textContent = fmtMMSS(recSeconds);
    if (s1) s1.textContent = isRecording ? `Grabando: ${recLabel}` : "Listo para grabar";
    if (b1) {
      b1.textContent = isRecording ? "■ Detener y guardar" : "● Grabar voz";
      b1.className = isRecording ? "btn btn-danger flex-1" : "btn btn-primary flex-1";
    }
    const t2 = document.getElementById("inlineRecTimer");
    const s2 = document.getElementById("inlineRecStatus");
    const b2 = document.getElementById("btnInlineRec");
    if (t2) t2.textContent = fmtMMSS(recSeconds);
    if (s2) s2.textContent = isRecording ? "Grabando tu voz…" : "Listo para grabar";
    if (b2) {
      b2.textContent = isRecording ? "■ Detener y guardar" : "● Grabar voz";
      b2.className = isRecording ? "btn btn-danger flex-1" : "btn btn-primary flex-1";
    }
  }

  async function renderAudioVault() {
    const list = await listRecordings();
    document.getElementById("audioCountBadge").textContent = `${list.length} grabaciones`;
    const container = document.getElementById("audioList");
    if (!list.length) {
      container.innerHTML = '<div class="card"><p class="muted mb-0">Aún no tienes audios guardados. Graba en el autobús o sube un archivo de tu grabadora nativa.</p></div>';
      return;
    }
    container.innerHTML = list.map((rec) => {
      const url = URL.createObjectURL(rec.blob);
      return `<div class="rec-item">
        <div class="rec-meta"><strong>${esc(rec.label)}</strong><span>${esc(rec.date)} · ${fmtMMSS(rec.duration || 0)}</span></div>
        <audio controls preload="metadata" src="${url}"></audio>
        <div class="row">
          <button type="button" class="btn btn-soft btn-sm flex-1" data-sharer="${rec.id}">Compartir / Subir</button>
          <button type="button" class="btn btn-outline btn-sm" data-dlr="${rec.id}">Descargar</button>
          <button type="button" class="btn btn-danger-soft btn-sm" data-delr="${rec.id}">Borrar</button>
        </div>
      </div>`;
    }).join("");

    container.querySelectorAll("[data-dlr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = list.find((r) => r.id === btn.dataset.dlr);
        if (!rec) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(rec.blob);
        a.download = `aleman_${rec.date}_${rec.id}.${rec.ext || "webm"}`;
        a.click();
      });
    });
    container.querySelectorAll("[data-sharer]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const rec = list.find((r) => r.id === btn.dataset.sharer);
        if (!rec) return;
        const file = new File([rec.blob], `aleman_${rec.date}.${rec.ext || "webm"}`, { type: rec.mime || "audio/webm" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: rec.label }); } catch (_) {}
        } else {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(rec.blob);
          a.download = file.name;
          a.click();
          showToast("Audio descargado (compártelo a Drive/Antigravity)");
        }
      });
    });
    container.querySelectorAll("[data-delr]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await deleteRecording(btn.dataset.delr);
        renderAudioVault();
        showToast("Grabación eliminada");
      });
    });
  }

  // ── 4-3-2 Timer ────────────────────────────────────────────────────────
  let tRound = 0;
  let tLeft = ROUND_SECONDS[0];
  let tInt = null;

  function renderTimerUI() {
    document.getElementById("timerDigits").textContent = fmtMMSS(tLeft);
    document.getElementById("timerPhaseLbl").textContent = `Ronda ${tRound + 1} de 3`;
    const ratio = Math.max(0, Math.min(1, tLeft / ROUND_SECONDS[tRound]));
    document.getElementById("timerRing").setAttribute("stroke-dashoffset", String(RING_CIRC * (1 - ratio)));
    for (let i = 0; i < 3; i++) {
      const p = document.getElementById("pPill" + i);
      p.classList.toggle("active", i === tRound);
      p.classList.toggle("done", i < tRound);
    }
    document.getElementById("btnTimerToggle").textContent = tInt ? "Pausar" : (tLeft < ROUND_SECONDS[tRound] ? "Reanudar" : "Iniciar");
  }

  function advance432() {
    if (tInt) { clearInterval(tInt); tInt = null; }
    chime();
    if (tRound < 2) { tRound++; tLeft = ROUND_SECONDS[tRound]; }
    else { tRound = 0; tLeft = ROUND_SECONDS[0]; showToast("¡4-3-2 completado!"); }
    renderTimerUI();
  }

  // ── Sync / Export ──────────────────────────────────────────────────────
  function buildSummaryTxt() {
    const cards = allCards();
    const lines = [
      `RESUMEN DEUTSCHBUS v2.1.0 (${todayISO()})`,
      `Tiempo real: Input ${fmtDurationHuman(state.seconds.input)} | Output ${fmtDurationHuman(state.seconds.output)} | Language ${fmtDurationHuman(state.seconds.language)} | Fluency ${fmtDurationHuman(state.seconds.fluency)}`,
      `Lecciones: ${course.lessons.map((l) => `${l.id}:${Object.values(getLessonProg(l.id).stepsDone).filter(Boolean).length}/${l.steps.length}`).join(" · ")}`,
      `Tarjetas SRS (${cards.length}):`,
      ...cards.map((c) => {
        const p = getCardProg(c.id);
        return `- ${c.id} (${c.gender}): E${p.stage} | calif:${p.lastRating ?? "-"} | próx:${p.nextDate || "NUEVA"}`;
      })
    ];
    return lines.join("\n");
  }

  function downloadFile(name, content, mime) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; a.click();
  }

  // ── Event wiring ───────────────────────────────────────────────────────
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark"; saveState(); applyTheme();
  });

  document.querySelectorAll("#srsModeSeg button").forEach((b) => b.addEventListener("click", () => {
    srsMode = b.dataset.mode;
    document.querySelectorAll("#srsModeSeg button").forEach((x) => x.classList.toggle("active", x === b));
    resetCardUI(); renderSrs();
  }));
  document.querySelectorAll("#srsFilterRow .phase-pill").forEach((b) => b.addEventListener("click", () => {
    srsFilter = b.dataset.filter;
    document.querySelectorAll("#srsFilterRow .phase-pill").forEach((x) => x.classList.toggle("active", x === b));
    rebuildQueue(); renderSrs();
  }));

  document.getElementById("btnNewCard").addEventListener("click", () => document.getElementById("newCardModal").classList.add("open"));
  document.getElementById("btnCancelNewCard").addEventListener("click", () => document.getElementById("newCardModal").classList.remove("open"));
  document.getElementById("btnSubmitNewCard").addEventListener("click", () => {
    const prompt = document.getElementById("ncPrompt").value.trim();
    const answer = document.getElementById("ncAnswer").value.trim();
    if (!prompt || !answer) { showToast("Completa frente y reverso"); return; }
    const g = document.getElementById("ncGender").value;
    state.customCards.push({
      id: `N${String(state.customCards.length + 1).padStart(2, "0")}`,
      type: ["der", "die", "das"].includes(g) ? "Sustantivo" : g === "verb" ? "Verbo" : "Estructura",
      gender: g, img: g === "verb" ? "verb" : g === "grammar" ? "grammar" : "thing",
      term: answer.split(",")[0].trim(), plural: "",
      prompt, answer, writeAnswer: document.getElementById("ncWrite").value.trim() || answer,
      morphology: document.getElementById("ncMorph").value.trim(),
      example: document.getElementById("ncExample").value.trim(), why: ""
    });
    saveState(); updateDueBadge();
    ["ncPrompt", "ncAnswer", "ncWrite", "ncMorph", "ncExample"].forEach((k) => { document.getElementById(k).value = ""; });
    document.getElementById("newCardModal").classList.remove("open");
    rebuildQueue(); renderSrs(); showToast("Tarjeta añadida ✓");
  });

  document.querySelectorAll("#verbsModeSeg button").forEach((b) => b.addEventListener("click", () => {
    vTab = b.dataset.vtab;
    document.querySelectorAll("#verbsModeSeg button").forEach((x) => x.classList.toggle("active", x === b));
    renderVerbs();
  }));
  document.querySelectorAll("#verbsFilterRow .phase-pill").forEach((b) => b.addEventListener("click", () => {
    vGroup = b.dataset.vgroup;
    document.querySelectorAll("#verbsFilterRow .phase-pill").forEach((x) => x.classList.toggle("active", x === b));
    renderVerbs();
  }));

  document.querySelectorAll("#dictModeSeg button").forEach((b) => b.addEventListener("click", () => {
    dictTab = b.dataset.dtab;
    renderDict();
  }));
  document.getElementById("btnTrSwap").addEventListener("click", () => {
    trDir = trDir === "de-es" ? "es-de" : "de-es";
    if (trLastResult && trLastResult.output) {
      document.getElementById("trInput").value = trLastResult.output;
      trLastResult = null;
    }
    renderTranslatorUI();
  });
  document.getElementById("btnTrRun").addEventListener("click", () => runTranslation());
  document.getElementById("btnTrClear").addEventListener("click", () => {
    document.getElementById("trInput").value = "";
    trLastResult = null;
    renderTranslatorResult();
    document.getElementById("trInput").focus();
  });
  document.getElementById("btnTrSyncPending").addEventListener("click", () => syncPendingTranslations());
  document.getElementById("trInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      runTranslation();
    }
  });

  document.getElementById("dictSearch").addEventListener("input", (e) => { dictQuery = e.target.value; renderDict(); });
  document.querySelectorAll("#dictFilterRow .phase-pill").forEach((b) => b.addEventListener("click", () => {
    dictCat = b.dataset.dcat;
    document.querySelectorAll("#dictFilterRow .phase-pill").forEach((x) => x.classList.toggle("active", x === b));
    renderDict();
  }));

  document.querySelectorAll("#moreSeg button").forEach((b) => b.addEventListener("click", () => { moreTab = b.dataset.mtab; renderMore(); }));
  document.getElementById("btnRecToggle").addEventListener("click", () => toggleRecording());
  document.getElementById("btnUploadAudio").addEventListener("click", () => document.getElementById("audioFileInput").click());
  document.getElementById("audioFileInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await saveRecording({
      id: "up_" + Date.now(), label: document.getElementById("recTagInput").value.trim() || file.name,
      date: todayISO(), duration: 0, mime: file.type || "audio/mpeg",
      ext: (file.name.split(".").pop() || "mp3"), createdAt: Date.now(), blob: file
    });
    renderAudioVault(); showToast("Audio importado offline ✓"); e.target.value = "";
  });

  document.getElementById("btnTimerToggle").addEventListener("click", () => {
    if (tInt) { clearInterval(tInt); tInt = null; }
    else { tInt = setInterval(() => { tLeft--; if (tLeft <= 0) advance432(); else renderTimerUI(); }, 1000); }
    renderTimerUI();
  });
  document.getElementById("btnTimerNext").addEventListener("click", advance432);
  document.getElementById("btnTimerReset").addEventListener("click", () => {
    if (tInt) { clearInterval(tInt); tInt = null; }
    tRound = 0; tLeft = ROUND_SECONDS[0]; renderTimerUI();
  });

  document.getElementById("btnExportTxt").addEventListener("click", async () => {
    const txt = buildSummaryTxt();
    const prev = document.getElementById("exportPreview");
    prev.textContent = txt; prev.style.display = "block";
    try { await navigator.clipboard.writeText(txt); showToast("Resumen copiado"); }
    catch (_) { downloadFile(`deutschbus_resumen_${todayISO()}.txt`, txt, "text/plain;charset=utf-8"); showToast("Resumen .txt descargado"); }
  });
  document.getElementById("btnExportJson").addEventListener("click", () => {
    downloadFile(`deutschbus_backup_${todayISO()}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2), "application/json");
    showToast("Respaldo .json descargado");
  });
  document.getElementById("btnExportCsv").addEventListener("click", () => {
    const cc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["ID", "Gender", "Front", "Back", "Example", "Stage", "NextDate"].map(cc).join(",")];
    allCards().forEach((c) => {
      const p = getCardProg(c.id);
      rows.push([c.id, c.gender, c.prompt, `${c.answer} | ${c.morphology || ""}`, c.example || "", p.stage, p.nextDate || ""].map(cc).join(","));
    });
    downloadFile(`deutschbus_srs_${todayISO()}.csv`, "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
    showToast("CSV descargado");
  });
  document.getElementById("btnImportJson").addEventListener("click", () => document.getElementById("importFileInput").click());
  document.getElementById("importFileInput").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(String(r.result));
        if (obj.state) { state = { ...defaultState(), ...obj.state }; saveState(); applyTheme(); rebuildQueue(); updateDueBadge(); renderMoreTime(); showToast("Respaldo restaurado ✓"); }
        else showToast("JSON no válido");
      } catch (_) { showToast("Error leyendo JSON"); }
    };
    r.readAsText(f); e.target.value = "";
  });

  document.getElementById("btnResetAll").addEventListener("click", () => document.getElementById("resetModal").classList.add("open"));
  document.getElementById("btnCancelReset").addEventListener("click", () => document.getElementById("resetModal").classList.remove("open"));
  document.getElementById("btnConfirmReset").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState(); saveState(); applyTheme(); rebuildQueue(); updateDueBadge();
    document.getElementById("resetModal").classList.remove("open");
    renderMoreTime(); showToast("Progreso reiniciado");
  });

  // PWA install prompt
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredPrompt = e;
    document.getElementById("installBanner").classList.add("show");
    document.getElementById("btnInstallSettings").style.display = "inline-flex";
  });
  async function installApp() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null;
    document.getElementById("installBanner").classList.remove("show");
    document.getElementById("btnInstallSettings").style.display = "none";
  }
  document.getElementById("btnInstallTop").addEventListener("click", installApp);
  document.getElementById("btnInstallSettings").addEventListener("click", installApp);
  window.addEventListener("online", updateNetworkPill);
  window.addEventListener("offline", updateNetworkPill);

  const btnForceUpd = document.getElementById("btnForceUpdate");
  if (btnForceUpd) {
    btnForceUpd.addEventListener("click", async () => {
      if (!navigator.onLine) {
        showToast("Necesitas Wi-Fi para buscar actualizaciones");
        return;
      }
      try {
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.update()));
        }
      } catch (_) {}
      location.reload();
    });
  }

  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloadedForSw = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloadedForSw) return;
      reloadedForSw = true;
      location.reload();
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
        reg.update().catch(() => {});
        document.getElementById("pwaStatusText").textContent = "Versión v2.1.0 · Offline listo ✓";
      }).catch(() => {});
    });
  }

  // Boot
  applyTheme();
  updateNetworkPill();
  updateDueBadge();
  updateLiveBar();
  renderCourse();
})();
