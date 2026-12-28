/* DeutschBus — Offline-first Android PWA logic
   Single source of truth stored in localStorage with JSON/CSV/TXT sync. */
(function () {
  "use strict";

  const STORAGE_KEY = "deutschbus_state_v1";
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
  const ROUND_SECONDS = [240, 180, 120]; // 4-3-2 technique
  const RING_CIRC = 2 * Math.PI * 92; // ~578.05

  const RAMAS = [
    { key: "input", label: "1. Input (videos / lectura)", meta: 195 },
    { key: "output", label: "2. Output (monólogo / escritura)", meta: 195 },
    { key: "language", label: "3. Language-Focused (SRS / gram.)", meta: 195 },
    { key: "fluency", label: "4. Fluency (4-3-2 / shadowing)", meta: 195 }
  ];

  // ── Utilities ──────────────────────────────────────────────────────────
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDays(iso, days) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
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
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.48);
    } catch (_) {}
  }

  function nextStage(prevStage, rating) {
    const k = Number(prevStage) || 0;
    if (rating === 1) return 1;
    if (rating === 2) return Math.max(1, k);
    if (rating === 3) return Math.min(7, k + 1);
    return Math.min(7, k + 2);
  }

  function detectDefaultDayId(days) {
    const d = new Date();
    const map = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const candidate = map[d.getDay()];
    return days.some((x) => x.id === candidate) ? candidate : days[0].id;
  }

  // ── State management ───────────────────────────────────────────────────
  const pack = window.DEUTSCHBUS_PACK;

  function defaultState() {
    return {
      theme: "light",
      weekId: pack.weekId,
      selectedDay: detectDefaultDayId(pack.days),
      srsProgress: {},   // { cardId: { stage, lastDate, nextDate, lastRating, reviews } }
      customCards: [],   // user-added cards from videos
      dayProgress: {},   // { dayId: { stepsDone: {0:true...}, wifiChecks:{}, videoChecks:{}, drillAnswers:{} } }
      minutes: { input: 0, output: 0, language: 0, fluency: 0 },
      outputLogs: [],    // [{ date, dayId, topic, text, words }]
      reviewsToday: { date: todayISO(), count: 0 }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        minutes: { input: 0, output: 0, language: 0, fluency: 0, ...(parsed.minutes || {}) },
        srsProgress: parsed.srsProgress || {},
        customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
        dayProgress: parsed.dayProgress || {},
        outputLogs: Array.isArray(parsed.outputLogs) ? parsed.outputLogs : []
      };
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      showToast("No se pudo guardar localmente");
    }
  }

  function allCards() {
    return pack.cards.concat(state.customCards);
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

  function getDueCards(filter = "due") {
    const cards = allCards();
    if (filter === "all") return cards;
    if (filter === "hard") {
      return cards.filter((c) => {
        const p = getCardProg(c.id);
        return p.lastRating === 1 || p.lastRating === 2;
      });
    }
    return cards.filter((c) => {
      const st = getCardStatus(c.id);
      return st === "NUEVA" || st === "REPASAR HOY";
    });
  }

  function getDayProg(dayId) {
    if (!state.dayProgress[dayId]) {
      state.dayProgress[dayId] = { stepsDone: {}, wifiChecks: {}, videoChecks: {}, drillAnswers: {}, pmChecks: {} };
    }
    return state.dayProgress[dayId];
  }

  function addMinutes(ramaKey, mins) {
    state.minutes[ramaKey] = Math.max(0, (state.minutes[ramaKey] || 0) + mins);
    saveState();
    updateHeaderAndBadges();
    renderProgress();
  }

  function bumpReviewCount() {
    const today = todayISO();
    if (!state.reviewsToday || state.reviewsToday.date !== today) {
      state.reviewsToday = { date: today, count: 0 };
    }
    state.reviewsToday.count++;
  }

  // ── Theme & Network ────────────────────────────────────────────────────
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("themeIcon");
    if (state.theme === "dark") {
      icon.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
    } else {
      icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  }

  function updateNetworkPill() {
    const pill = document.getElementById("netStatus");
    if (navigator.onLine) {
      pill.textContent = "Cache OK";
      pill.classList.remove("offline");
    } else {
      pill.textContent = "Offline";
      pill.classList.add("offline");
    }
  }

  function updateHeaderAndBadges() {
    document.getElementById("weekLabel").textContent = pack.weekLabel;
    const dueCount = getDueCards("due").length;
    const badge = document.getElementById("navDueBadge");
    if (dueCount > 0) {
      badge.textContent = dueCount > 99 ? "99+" : String(dueCount);
      badge.style.display = "grid";
    } else {
      badge.style.display = "none";
    }
  }

  // ── Navigation ─────────────────────────────────────────────────────────
  let currentView = "today";
  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById("view-" + view).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "today") renderToday();
    if (view === "srs") renderSrs();
    if (view === "fluency") renderFluency();
    if (view === "progress") renderProgress();
  }

  // ── German character bar insertion ─────────────────────────────────────
  let activeTextTarget = null;
  document.addEventListener("focusin", (e) => {
    if (e.target && (e.target.tagName === "TEXTAREA" || e.target.type === "text")) {
      activeTextTarget = e.target;
    }
  });

  document.addEventListener("click", (e) => {
    const keyBtn = e.target.closest(".de-key");
    if (!keyBtn) return;
    const bar = keyBtn.closest(".de-bar");
    const targetId = bar ? bar.dataset.target : null;
    const target = (targetId && document.getElementById(targetId)) || activeTextTarget;
    if (!target) return;
    const ch = keyBtn.dataset.ch;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    target.value = target.value.slice(0, start) + ch + target.value.slice(end);
    target.focus();
    target.setSelectionRange(start + ch.length, start + ch.length);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // ── VIEW 1: HOY (Guided flow) ──────────────────────────────────────────
  let activeStepIdx = null; // null = day overview, 0..4 = step player

  function getDaySteps(day) {
    return [
      { idx: 0, title: "Checklist Wi-Fi (6:31 AM)", desc: `${day.wifiTasks.length} ítems rápidos antes de salir`, rama: null },
      { idx: 1, title: "Regla y lectura i+1", desc: day.readingTitle, rama: "input", credit: 10 },
      { idx: 2, title: "Ejercicios Active Recall", desc: `${day.drills.length || 0} reactivos con explicación`, rama: "language", credit: 10 },
      { idx: 3, title: "Videos offline (3 pasadas)", desc: `${day.videos.length} recurso(s) · pausa para YT`, rama: "input", credit: 15 },
      { idx: 4, title: day.pmMode === "timer" ? "Bloque PM: Fluidez 4-3-2" : "Bloque PM: Pushed Output", desc: day.pmTitle, rama: day.pmMode === "timer" ? "fluency" : "output", credit: 10 }
    ];
  }

  function renderDayStrip() {
    const strip = document.getElementById("dayStrip");
    strip.innerHTML = pack.days.map((d) => {
      const dp = getDayProg(d.id);
      const doneCount = Object.values(dp.stepsDone).filter(Boolean).length;
      const cls = ["day-chip", d.id === state.selectedDay ? "active" : "", doneCount >= 4 ? "done" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-day="${d.id}" role="tab" aria-selected="${d.id === state.selectedDay}">
        <div class="dw">${esc(d.short)}</div>
        <div class="dn">${esc(d.num)}</div>
        <div class="dot"></div>
      </button>`;
    }).join("");
    strip.querySelectorAll(".day-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedDay = btn.dataset.day;
        activeStepIdx = null;
        saveState();
        renderToday();
      });
    });
  }

  function renderToday() {
    renderDayStrip();
    const day = pack.days.find((d) => d.id === state.selectedDay) || pack.days[0];
    const dp = getDayProg(day.id);
    const steps = getDaySteps(day);
    const homeEl = document.getElementById("todayHome");
    const playerEl = document.getElementById("sessionPlayer");

    if (activeStepIdx !== null) {
      homeEl.style.display = "none";
      playerEl.style.display = "block";
      renderStepPlayer(day, dp, steps, activeStepIdx);
      return;
    }

    homeEl.style.display = "block";
    playerEl.style.display = "none";

    const dueCount = getDueCards("due").length;
    const revCount = (state.reviewsToday && state.reviewsToday.date === todayISO()) ? state.reviewsToday.count : 0;
    const totalMin = Object.values(state.minutes).reduce((a, b) => a + b, 0);
    const completedSteps = steps.filter((s) => dp.stepsDone[s.idx]).length;
    const nextUndone = steps.find((s) => !dp.stepsDone[s.idx]);

    homeEl.innerHTML = `
      <div class="card-hero">
        <div class="kicker">${esc(pack.dateRange)}</div>
        <h2>${esc(day.fullTitle)}</h2>
        <p>${esc(day.focus)}</p>
        <div class="hero-stats">
          <div class="hero-stat"><div class="val">${dueCount}</div><div class="lbl">SRS pendientes</div></div>
          <div class="hero-stat"><div class="val">${completedSteps}/5</div><div class="lbl">Pasos hoy</div></div>
          <div class="hero-stat"><div class="val">${totalMin}m</div><div class="lbl">Esta semana</div></div>
        </div>
        <button id="btnStartGuided" type="button" class="btn btn-hero btn-block">
          ${completedSteps === 0 ? "Empezar sesión guiada →" : completedSteps === 5 ? "Repasar sesión completada" : `Continuar: ${esc(nextUndone.title)} →`}
        </button>
      </div>

      <div class="row mb-0" style="margin-bottom:10px;">
        <button id="btnQuickSrs" type="button" class="btn btn-soft flex-1 btn-sm">Ir directo a SRS (${dueCount})</button>
        <button id="btnQuickFluency" type="button" class="btn btn-outline flex-1 btn-sm">${day.pmMode === "timer" ? "Abrir 4-3-2" : "Escribir monólogo"}</button>
      </div>

      <div class="section-label">
        <span>Flujo seguidito del día</span>
        <span>${revCount} repasos hoy</span>
      </div>
      <div class="flow-list">
        ${steps.map((s) => `
          <button type="button" class="flow-step ${dp.stepsDone[s.idx] ? "completed" : ""}" data-step="${s.idx}">
            <span class="step-badge">${dp.stepsDone[s.idx] ? "✓" : s.idx + 1}</span>
            <span class="meta">
              <div class="title">${esc(s.title)}</div>
              <div class="desc">${esc(s.desc)}</div>
            </span>
            <span class="chev">›</span>
          </button>
        `).join("")}
      </div>
    `;

    document.getElementById("btnStartGuided").addEventListener("click", () => {
      activeStepIdx = nextUndone ? nextUndone.idx : 0;
      renderToday();
    });
    document.getElementById("btnQuickSrs").addEventListener("click", () => switchView("srs"));
    document.getElementById("btnQuickFluency").addEventListener("click", () => {
      switchView("fluency");
      selectFluencyTab(day.pmMode === "timer" ? "timer" : "output");
    });
    homeEl.querySelectorAll(".flow-step").forEach((b) => {
      b.addEventListener("click", () => {
        activeStepIdx = Number(b.dataset.step);
        renderToday();
      });
    });
  }

  function renderStepPlayer(day, dp, steps, idx) {
    const playerEl = document.getElementById("sessionPlayer");
    const step = steps[idx];
    const pct = Math.round(((idx + 1) / steps.length) * 100);
    let bodyHtml = "";

    if (idx === 0) {
      bodyHtml = `
        <div class="card">
          <div class="card-tags"><span class="tag teal">6:31–7:01 AM · Wi-Fi</span></div>
          <h3 style="margin:10px 0 8px; font-size:1.1rem;">Preparación antes del autobús</h3>
          ${day.wifiTasks.map((t, i) => {
            const checked = !!dp.wifiChecks[i];
            return `<label class="check-item ${checked ? "checked" : ""}">
              <input type="checkbox" data-wifi="${i}" ${checked ? "checked" : ""}>
              <span>${esc(t)}</span>
            </label>`;
          }).join("")}
          <p class="muted mt-2 mb-0">Tarjetas clave hoy: <strong>${esc(day.recommendedCards.join(", "))}</strong></p>
          <button id="btnGoDaySrs" type="button" class="btn btn-soft btn-block mt-3">Repasar tarjetas SRS ahora →</button>
        </div>
      `;
    } else if (idx === 1) {
      bodyHtml = `
        <div class="card">
          <div class="card-tags"><span class="tag teal">Mini-guía</span><span class="tag">Input i+1</span></div>
          <h3 style="margin:10px 0 4px; font-size:1.1rem;">${esc(day.ruleTitle)}</h3>
          <div class="rule-formula">${day.ruleFormula}</div>
          <p class="muted" style="font-size:0.86rem; color:var(--ink-soft); margin:6px 0 0;">${esc(day.ruleBody)}</p>
        </div>
        <div class="card">
          <div class="card-tags"><span class="tag info">Lectura graduada</span></div>
          <h3 style="margin:10px 0 8px; font-size:1.05rem;">${esc(day.readingTitle)}</h3>
          <div class="reading-box">${esc(day.readingText)}</div>
          <table class="vocab-table">
            <thead><tr><th>Término</th><th>Forma / Plural</th><th>Pista</th></tr></thead>
            <tbody>
              ${day.vocab.map(([a, b, c]) => `<tr><td class="vocab-term">${esc(a)}</td><td>${esc(b)}</td><td class="muted">${esc(c)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (idx === 2) {
      if (!day.drills.length) {
        bodyHtml = `<div class="card"><h3 style="margin-top:0;">Día sin drills extra</h3><p class="muted">Hoy toca repaso ligero en SRS y preparar el Examen Semanal 1 en Wi-Fi.</p></div>`;
      } else {
        bodyHtml = `<div class="card"><div class="card-tags"><span class="tag amber">Active Recall</span><span class="tag">Sin pistas previas</span></div>
          <p class="muted mt-2">Elige tu respuesta antes de ver la explicación gramatical.</p>
          ${day.drills.map((dr) => {
            const chosen = dp.drillAnswers[dr.id];
            const answered = chosen !== undefined;
            const correct = chosen === dr.answer;
            return `<div class="drill-card">
              <div class="drill-q">${esc(dr.id)} · ${esc(dr.q)}</div>
              ${dr.options.map((opt, oi) => `
                <label class="drill-opt">
                  <input type="radio" name="dr_${dr.id}" data-drill="${dr.id}" value="${oi}" ${chosen === oi ? "checked" : ""}>
                  <span>${esc(opt)}</span>
                </label>
              `).join("")}
              ${answered ? `<div class="feedback ${correct ? "ok" : "err"}"><strong>${correct ? "¡Correcto!" : "Revisar:"}</strong> ${esc(dr.why)}</div>` : ""}
            </div>`;
          }).join("")}
        </div>`;
      }
    } else if (idx === 3) {
      if (!day.videos.length) {
        bodyHtml = `<div class="card"><h3 style="margin-top:0;">Sin videos obligatorios hoy</h3><p class="muted">Escucha ligera de episodios ya conocidos para consolidar.</p></div>`;
      } else {
        bodyHtml = `
          <div class="card">
            <div class="card-tags"><span class="tag info">Pausa para video / audio</span></div>
            <h3 style="margin:10px 0 4px; font-size:1.08rem;">Protocolo de 3 pasadas (YT Premium)</h3>
            <p class="muted" style="margin-top:0;">Repite el <strong>mismo</strong> video corto antes de cambiar al siguiente:</p>
            ${["Pasada 1: 0.75x SIN subtítulos (idea global)", "Pasada 2: 1.0x CON subs DE (máx. 2–3 palabras nuevas a SRS)", "Pasada 3: 1.0x SIN subtítulos (shadowing en voz baja)"].map((lbl, i) => {
              const checked = !!dp.videoChecks[i];
              return `<label class="check-item ${checked ? "checked" : ""}">
                <input type="checkbox" data-vidpass="${i}" ${checked ? "checked" : ""}>
                <span>${esc(lbl)}</span>
              </label>`;
            }).join("")}
            <div class="section-label"><span>Recursos verificados de hoy</span></div>
            ${day.videos.map((v) => `
              <div class="video-card">
                <div><div class="v-title">${esc(v.title)}</div><div class="v-sub">${esc(v.meta)}</div></div>
                <a class="video-link" href="${esc(v.url)}" target="_blank" rel="noopener">Abrir ↗</a>
              </div>
            `).join("")}
            <p class="muted mb-0">Sal solo a YouTube / YT Music para verlo offline y regresa aquí para marcar tu avance.</p>
          </div>
        `;
      }
    } else if (idx === 4) {
      bodyHtml = `
        <div class="card">
          <div class="card-tags"><span class="tag ${day.pmMode === "timer" ? "amber" : "teal"}">6:00–8:00 PM · Autobús</span></div>
          <h3 style="margin:10px 0 4px; font-size:1.1rem;">${esc(day.pmTitle)}</h3>
          <p style="margin:0 0 10px; font-size:0.9rem; color:var(--ink-soft);">${esc(day.pmTopic)}</p>
          ${day.pmChecks.map((c, i) => {
            const checked = !!dp.pmChecks[i];
            return `<label class="check-item ${checked ? "checked" : ""}">
              <input type="checkbox" data-pmchk="${i}" ${checked ? "checked" : ""}>
              <span>${esc(c)}</span>
            </label>`;
          }).join("")}
          <button id="btnOpenPmTool" type="button" class="btn btn-amber btn-block mt-3">
            ${day.pmMode === "timer" ? "Abrir Temporizador 4-3-2 →" : "Abrir Monólogo escrito →"}
          </button>
        </div>
      `;
    }

    playerEl.innerHTML = `
      <div class="session-bar">
        <button id="btnBackToToday" type="button" class="btn btn-outline btn-sm">← Hoy</button>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <span class="step-counter">${idx + 1}/${steps.length}</span>
      </div>
      ${bodyHtml}
      <div class="row mt-2">
        ${idx > 0 ? `<button id="btnPrevStep" type="button" class="btn btn-outline">Anterior</button>` : ""}
        <button id="btnCompleteStep" type="button" class="btn btn-primary flex-1">
          ${dp.stepsDone[idx] ? (idx < steps.length - 1 ? "Siguiente paso →" : "Volver al resumen") : (idx < steps.length - 1 ? `Listo · Siguiente →` : "Completar día ✓")}
        </button>
      </div>
    `;

    document.getElementById("btnBackToToday").addEventListener("click", () => {
      activeStepIdx = null;
      renderToday();
    });
    const prevBtn = document.getElementById("btnPrevStep");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      activeStepIdx = Math.max(0, idx - 1);
      renderToday();
    });

    document.getElementById("btnCompleteStep").addEventListener("click", () => {
      if (!dp.stepsDone[idx]) {
        dp.stepsDone[idx] = true;
        if (step.rama && step.credit) {
          addMinutes(step.rama, step.credit);
          showToast(`+${step.credit} min a ${step.rama}`);
        } else {
          saveState();
        }
      }
      if (idx < steps.length - 1) {
        activeStepIdx = idx + 1;
      } else {
        activeStepIdx = null;
        showToast("¡Día completado!");
      }
      renderToday();
    });

    const goSrs = document.getElementById("btnGoDaySrs");
    if (goSrs) goSrs.addEventListener("click", () => switchView("srs"));

    const openPm = document.getElementById("btnOpenPmTool");
    if (openPm) openPm.addEventListener("click", () => {
      switchView("fluency");
      selectFluencyTab(day.pmMode === "timer" ? "timer" : "output");
      if (day.pmMode === "timer") {
        document.getElementById("timerPromptInput").value = day.pmTopic;
      }
    });

    playerEl.querySelectorAll("[data-wifi]").forEach((cb) => {
      cb.addEventListener("change", () => {
        dp.wifiChecks[cb.dataset.wifi] = cb.checked;
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
        saveState();
      });
    });
    playerEl.querySelectorAll("[data-vidpass]").forEach((cb) => {
      cb.addEventListener("change", () => {
        dp.videoChecks[cb.dataset.vidpass] = cb.checked;
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
        saveState();
      });
    });
    playerEl.querySelectorAll("[data-pmchk]").forEach((cb) => {
      cb.addEventListener("change", () => {
        dp.pmChecks[cb.dataset.pmchk] = cb.checked;
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
        saveState();
      });
    });
    playerEl.querySelectorAll("[data-drill]").forEach((r) => {
      r.addEventListener("change", () => {
        dp.drillAnswers[r.dataset.drill] = Number(r.value);
        saveState();
        renderStepPlayer(day, dp, steps, idx);
      });
    });
  }

  // ── VIEW 2: SRS (Anki + Bloques V2 + Escribir) ─────────────────────────
  let srsMode = "anki";
  let srsFilter = "due";
  let sessionQueue = [];
  let currentCardId = null;
  let answerRevealed = false;
  let blockPlaced = [];
  let blockBank = [];
  let blockChecked = null; // null | { ok, msg }
  let writeChecked = null; // null | { ok, msg }

  function rebuildQueue() {
    sessionQueue = getDueCards(srsFilter).map((c) => c.id);
    currentCardId = sessionQueue.length ? sessionQueue[0] : null;
    resetCardInteraction();
  }

  function resetCardInteraction() {
    answerRevealed = false;
    blockChecked = null;
    writeChecked = null;
    const card = allCards().find((c) => c.id === currentCardId);
    if (card && card.blocks && card.blocks.length) {
      blockPlaced = [];
      blockBank = shuffle(card.blocks.map((w, i) => ({ id: i, text: w })));
    } else {
      blockPlaced = [];
      blockBank = [];
    }
  }

  function rateCurrentCard(rating) {
    if (!currentCardId) return;
    const prev = getCardProg(currentCardId);
    const st = nextStage(prev.stage, rating);
    const interval = INTERVALS[st];
    const today = todayISO();
    state.srsProgress[currentCardId] = {
      stage: st,
      lastDate: today,
      nextDate: addDays(today, interval),
      lastRating: rating,
      reviews: (prev.reviews || 0) + 1
    };
    bumpReviewCount();
    saveState();

    // Remove current from front; if rating 1 or 2, re-queue at end (Anki style!)
    sessionQueue.shift();
    if (rating === 1 || rating === 2) {
      const insertAt = rating === 1 ? Math.min(2, sessionQueue.length) : sessionQueue.length;
      sessionQueue.splice(insertAt, 0, currentCardId);
      showToast(rating === 1 ? "Volverá pronto en esta sesión" : "Volverá al final · dif. 1d");
    } else {
      showToast(`Bien · próxima vez en ${interval} d`);
      if (state.reviewsToday.count % 5 === 0) addMinutes("language", 5);
    }

    currentCardId = sessionQueue.length ? sessionQueue[0] : null;
    resetCardInteraction();
    updateHeaderAndBadges();
    renderSrs();
  }

  function renderSrs() {
    const stage = document.getElementById("srsStage");
    if (currentCardId && !sessionQueue.includes(currentCardId)) rebuildQueue();
    if (!currentCardId && sessionQueue.length === 0) {
      // Only auto-rebuild when switching filters/modes, check if there really are none
      const available = getDueCards(srsFilter);
      if (available.length && !renderSrs._justCleared) {
        rebuildQueue();
      }
    }
    renderSrs._justCleared = false;

    const card = allCards().find((c) => c.id === currentCardId);
    if (!card) {
      const label = srsFilter === "due" ? "¡Todo repasado por hoy!" : srsFilter === "hard" ? "Sin tarjetas difíciles (1–2)" : "Sin tarjetas disponibles";
      stage.innerHTML = `
        <div class="card" style="text-align:center; padding:30px 18px;">
          <div style="font-size:2rem; margin-bottom:8px;">✓</div>
          <h2 style="margin:0 0 6px; font-size:1.18rem;">${esc(label)}</h2>
          <p class="muted" style="margin:0 0 14px;">Excelente sesión de recuperación activa. Puedes practicar todas las tarjetas en modo <strong>Bloques V2</strong> o <strong>Escribir</strong>.</p>
          <div class="row">
            <button id="btnPracticeAll" type="button" class="btn btn-primary flex-1">Practicar todas</button>
            <button id="btnAddMore" type="button" class="btn btn-outline flex-1">+ Nueva tarjeta</button>
          </div>
        </div>
      `;
      document.getElementById("btnPracticeAll").addEventListener("click", () => {
        srsFilter = "all";
        updateFilterPills();
        rebuildQueue();
        renderSrs();
      });
      document.getElementById("btnAddMore").addEventListener("click", openNewCardModal);
      return;
    }

    const prog = getCardProg(card.id);
    const status = getCardStatus(card.id);
    const statusClass = status === "REPASAR HOY" ? "danger" : status === "NUEVA" ? "info" : "ok";
    const promptHtml = esc(card.prompt).replace(/___/g, '<span class="cloze-blank">&nbsp;&nbsp;&nbsp;</span>');

    let body = "";
    if (srsMode === "anki") {
      body = `
        <div class="srs-card">
          <div class="card-tags">
            <span class="tag teal">${esc(card.id)} · ${esc(card.type)}</span>
            <span class="tag ${statusClass}">${esc(status)} · E${prog.stage}</span>
          </div>
          <div class="cloze-prompt">${promptHtml}</div>
          ${answerRevealed ? `
            <div class="answer-panel">
              <div class="answer-main">${esc(card.answer)}</div>
              <div class="answer-detail">${esc(card.morphology || "")}</div>
              ${card.example ? `<div class="answer-example">${esc(card.example)}</div>` : ""}
              ${card.why ? `<div class="muted mt-2"><strong>¿Por qué?</strong> ${esc(card.why)}</div>` : ""}
            </div>
          ` : `<div class="muted" style="text-align:center;">Intenta evocar la respuesta y la forma gramatical antes de revelar.</div>`}
        </div>
        ${!answerRevealed ? `
          <button id="btnRevealCard" type="button" class="btn btn-primary btn-block">Mostrar respuesta</button>
        ` : `
          <div class="rating-grid">
            <button type="button" class="rate-btn rate-1" data-rate="1"><span class="rn">1 · Otra vez</span><span class="ri">Reintentar hoy</span></button>
            <button type="button" class="rate-btn rate-2" data-rate="2"><span class="rn">2 · Difícil</span><span class="ri">${INTERVALS[Math.max(1, prog.stage)]} d</span></button>
            <button type="button" class="rate-btn rate-3" data-rate="3"><span class="rn">3 · Bien</span><span class="ri">${INTERVALS[Math.min(7, prog.stage + 1)]} d</span></button>
            <button type="button" class="rate-btn rate-4" data-rate="4"><span class="rn">4 · Fácil</span><span class="ri">${INTERVALS[Math.min(7, prog.stage + 2)]} d</span></button>
          </div>
        `}
      `;
    } else if (srsMode === "blocks") {
      if (!card.blocks || !card.blocks.length) {
        body = `<div class="card"><p class="muted">Esta tarjeta no tiene bloques ordenables. Usa el modo <strong>Cloze (Anki)</strong> o <strong>Escribir</strong>.</p><button id="btnSkipBlock" type="button" class="btn btn-soft btn-block">Siguiente tarjeta →</button></div>`;
      } else {
        body = `
          <div class="srs-card">
            <div class="card-tags">
              <span class="tag teal">${esc(card.id)} · Ordenar V2</span>
              <span class="tag">${esc(card.topic)}</span>
            </div>
            <p class="muted mt-2 mb-0">Toca las palabras en el orden correcto (cuida posición V2 y Satzklammer):</p>
            <div class="blocks-zone" id="blocksZone">
              ${blockPlaced.length === 0 ? '<span class="muted">Toca las fichas de abajo…</span>' : blockPlaced.map((b, i) => `<button type="button" class="word-chip placed" data-placed="${i}">${esc(b.text)}</button>`).join("")}
            </div>
            <div class="blocks-bank">
              ${blockBank.map((b, i) => `<button type="button" class="word-chip" data-bank="${i}">${esc(b.text)}</button>`).join("")}
            </div>
            ${blockChecked ? `<div class="feedback ${blockChecked.ok ? "ok" : "err"}"><strong>${blockChecked.ok ? "¡Exacto!" : "Casi:"}</strong> ${esc(blockChecked.msg)}</div>` : ""}
          </div>
          <div class="row">
            <button id="btnClearBlocks" type="button" class="btn btn-outline">Limpiar</button>
            <button id="btnCheckBlocks" type="button" class="btn btn-primary flex-1">${blockChecked ? "Verificar de nuevo" : "Comprobar orden"}</button>
          </div>
          ${blockChecked ? `<div class="rating-grid mt-2">
            <button type="button" class="rate-btn rate-1" data-rate="1"><span class="rn">1 · Repetir</span><span class="ri">Hoy</span></button>
            <button type="button" class="rate-btn rate-2" data-rate="2"><span class="rn">2 · Difícil</span><span class="ri">1 d</span></button>
            <button type="button" class="rate-btn rate-3" data-rate="3"><span class="rn">3 · Bien</span><span class="ri">+1 et.</span></button>
            <button type="button" class="rate-btn rate-4" data-rate="4"><span class="rn">4 · Fácil</span><span class="ri">+2 et.</span></button>
          </div>` : ""}
        `;
      }
    } else {
      body = `
        <div class="srs-card">
          <div class="card-tags">
            <span class="tag teal">${esc(card.id)} · Escribir</span>
            <span class="tag">${esc(card.topic)}</span>
          </div>
          <div class="cloze-prompt" style="margin:14px 0;">${promptHtml}</div>
          <input id="writeInput" class="input" type="text" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" placeholder="Escribe lo que falta (ä ö ü ß)…">
          <div class="de-bar" data-target="writeInput">
            <span class="lbl">DE:</span>
            <button type="button" class="de-key" data-ch="ä">ä</button>
            <button type="button" class="de-key" data-ch="ö">ö</button>
            <button type="button" class="de-key" data-ch="ü">ü</button>
            <button type="button" class="de-key" data-ch="Ä">Ä</button>
            <button type="button" class="de-key" data-ch="Ö">Ö</button>
            <button type="button" class="de-key" data-ch="Ü">Ü</button>
            <button type="button" class="de-key" data-ch="ß">ß</button>
          </div>
          ${writeChecked ? `<div class="feedback ${writeChecked.ok ? "ok" : "err"}"><strong>${writeChecked.ok ? "¡Precisión perfecta!" : "Revisa:"}</strong> ${esc(writeChecked.msg)}</div>` : ""}
        </div>
        <button id="btnCheckWrite" type="button" class="btn btn-primary btn-block">Comprobar escritura</button>
        ${writeChecked ? `<div class="rating-grid mt-2">
          <button type="button" class="rate-btn rate-1" data-rate="1"><span class="rn">1 · Repetir</span><span class="ri">Hoy</span></button>
          <button type="button" class="rate-btn rate-2" data-rate="2"><span class="rn">2 · Difícil</span><span class="ri">1 d</span></button>
          <button type="button" class="rate-btn rate-3" data-rate="3"><span class="rn">3 · Bien</span><span class="ri">+1 et.</span></button>
          <button type="button" class="rate-btn rate-4" data-rate="4"><span class="rn">4 · Fácil</span><span class="ri">+2 et.</span></button>
        </div>` : ""}
      `;
    }

    stage.innerHTML = `<div class="muted" style="text-align:right; margin-bottom:6px;">Cola restante: <strong>${sessionQueue.length}</strong></div>${body}`;

    const revBtn = document.getElementById("btnRevealCard");
    if (revBtn) revBtn.addEventListener("click", () => { answerRevealed = true; renderSrs(); });

    stage.querySelectorAll("[data-rate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (sessionQueue.length === 1) renderSrs._justCleared = true;
        rateCurrentCard(Number(btn.dataset.rate));
      });
    });

    const skipBlock = document.getElementById("btnSkipBlock");
    if (skipBlock) skipBlock.addEventListener("click", () => {
      sessionQueue.shift();
      currentCardId = sessionQueue[0] || null;
      resetCardInteraction();
      renderSrs();
    });

    stage.querySelectorAll("[data-bank]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const idx = Number(chip.dataset.bank);
        blockPlaced.push(blockBank.splice(idx, 1)[0]);
        blockChecked = null;
        renderSrs();
      });
    });
    stage.querySelectorAll("[data-placed]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const idx = Number(chip.dataset.placed);
        blockBank.push(blockPlaced.splice(idx, 1)[0]);
        blockChecked = null;
        renderSrs();
      });
    });
    const clrBlocks = document.getElementById("btnClearBlocks");
    if (clrBlocks) clrBlocks.addEventListener("click", () => { resetCardInteraction(); renderSrs(); });

    const chkBlocks = document.getElementById("btnCheckBlocks");
    if (chkBlocks) chkBlocks.addEventListener("click", () => {
      const built = blockPlaced.map((b) => b.text).join(" ").trim();
      const target = (card.solutionSentence || "").trim();
      if (built === target) {
        blockChecked = { ok: true, msg: `${target} — ${card.why || ""}` };
      } else {
        blockChecked = { ok: false, msg: `Orden correcto: "${target}". ${card.why || ""}` };
      }
      renderSrs();
    });

    const chkWrite = document.getElementById("btnCheckWrite");
    if (chkWrite) chkWrite.addEventListener("click", () => {
      const inp = document.getElementById("writeInput");
      const val = inp.value.trim().replace(/\s+/g, " ");
      const target = (card.writeAnswer || card.answer).trim().replace(/\s+/g, " ");
      if (val === target) {
        writeChecked = { ok: true, msg: `"${target}". ${card.example || ""}` };
      } else if (val.toLowerCase() === target.toLowerCase()) {
        writeChecked = { ok: false, msg: `¡Cuidado con mayúsculas/minúsculas! Se escribe: "${target}".` };
      } else {
        writeChecked = { ok: false, msg: `Esperado: "${target}". ${card.why || ""}` };
      }
      renderSrs();
    });
  }

  function updateFilterPills() {
    document.querySelectorAll("#srsFilterRow .phase-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.filter === srsFilter);
    });
  }

  // ── New card modal ─────────────────────────────────────────────────────
  function openNewCardModal() {
    document.getElementById("newCardModal").classList.add("open");
    document.getElementById("ncPrompt").focus();
  }
  function closeNewCardModal() {
    document.getElementById("newCardModal").classList.remove("open");
  }

  // ── VIEW 3: FLUIDEZ (4-3-2 Timer & Pushed Output) ──────────────────────
  let fTab = "timer";
  let timerRound = 0; // 0=4m, 1=3m, 2=2m
  let timerLeft = ROUND_SECONDS[0];
  let timerInterval = null;

  function selectFluencyTab(tab) {
    fTab = tab;
    document.querySelectorAll("#fluencySeg button").forEach((b) => b.classList.toggle("active", b.dataset.ftab === tab));
    document.getElementById("fluencyTimerPane").style.display = tab === "timer" ? "block" : "none";
    document.getElementById("fluencyOutputPane").style.display = tab === "output" ? "block" : "none";
    renderFluency();
  }

  function renderTimerUI() {
    const m = String(Math.floor(timerLeft / 60)).padStart(2, "0");
    const s = String(timerLeft % 60).padStart(2, "0");
    document.getElementById("timerDigits").textContent = `${m}:${s}`;
    document.getElementById("timerPhaseLbl").textContent = `Ronda ${timerRound + 1} de 3`;
    const total = ROUND_SECONDS[timerRound];
    const ratio = Math.max(0, Math.min(1, timerLeft / total));
    document.getElementById("timerRing").setAttribute("stroke-dashoffset", String(RING_CIRC * (1 - ratio)));
    for (let i = 0; i < 3; i++) {
      const pill = document.getElementById("pPill" + i);
      pill.classList.toggle("active", i === timerRound);
      pill.classList.toggle("done", i < timerRound);
    }
    document.getElementById("btnTimerToggle").textContent = timerInterval ? "Pausar" : (timerLeft < ROUND_SECONDS[timerRound] ? "Reanudar" : "Iniciar");
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function advanceRound() {
    stopTimer();
    chime();
    if (timerRound < 2) {
      timerRound++;
      timerLeft = ROUND_SECONDS[timerRound];
      showToast(`Ronda ${timerRound + 1} lista (${ROUND_SECONDS[timerRound] / 60} min)`);
    } else {
      timerRound = 0;
      timerLeft = ROUND_SECONDS[0];
      addMinutes("fluency", 9);
      showToast("¡4-3-2 completado! +9 min a Fluidez");
    }
    renderTimerUI();
  }

  function renderFluency() {
    renderTimerUI();
    const day = pack.days.find((d) => d.id === state.selectedDay) || pack.days[0];
    document.getElementById("outputTopic").textContent = day.pmTopic;
    document.getElementById("outputChecklist").innerHTML = day.pmChecks.map((c) => `
      <span class="tag teal" style="margin:0 4px 5px 0;">✓ ${esc(c)}</span>
    `).join("");

    const listEl = document.getElementById("outputLogList");
    if (!state.outputLogs.length) {
      listEl.innerHTML = `<div class="card"><p class="muted mb-0">Aún no hay entradas guardadas. Escribe 3–5 frases arriba para revisarlas después con Wi-Fi.</p></div>`;
    } else {
      listEl.innerHTML = state.outputLogs.slice().reverse().map((l) => `
        <div class="log-item">
          <div class="log-meta"><strong>${esc(l.date)}</strong><span>${l.words} palabras</span></div>
          <p>${esc(l.text)}</p>
        </div>
      `).join("");
    }
  }

  // ── VIEW 4: PROGRESO & SYNC ────────────────────────────────────────────
  function renderProgress() {
    const total = Object.values(state.minutes).reduce((a, b) => a + b, 0);
    document.getElementById("totalMinutesLbl").textContent = `${total} / 780 min (${Math.round((total / 780) * 100)}%)`;

    document.getElementById("ramasContainer").innerHTML = RAMAS.map((r) => {
      const val = state.minutes[r.key] || 0;
      const pct = Math.min(100, Math.round((val / r.meta) * 100));
      return `<div class="rama-row">
        <div class="rama-top">
          <span class="rama-name">${esc(r.label)}</span>
          <span class="rama-val">${val} / ${r.meta} min (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <div class="rama-actions">
          <button type="button" class="btn btn-outline btn-sm" data-addmin="${r.key}" data-delta="5">+5m</button>
          <button type="button" class="btn btn-outline btn-sm" data-addmin="${r.key}" data-delta="15">+15m</button>
          <button type="button" class="btn btn-outline btn-sm" data-addmin="${r.key}" data-delta="-5">-5m</button>
        </div>
      </div>`;
    }).join("");

    document.querySelectorAll("[data-addmin]").forEach((b) => {
      b.addEventListener("click", () => addMinutes(b.dataset.addmin, Number(b.dataset.delta)));
    });

    // Stage bars 0..7
    const cards = allCards();
    const counts = Array(8).fill(0);
    cards.forEach((c) => {
      const st = Math.min(7, Math.max(0, getCardProg(c.id).stage || 0));
      counts[st]++;
    });
    const maxC = Math.max(1, ...counts);
    document.getElementById("srsTotalBadge").textContent = `${cards.length} tarjetas`;
    document.getElementById("stageChart").innerHTML = counts.map((cnt, st) => {
      const h = Math.max(6, Math.round((cnt / maxC) * 52));
      return `<div class="stage-col">
        <span class="cnt">${cnt}</span>
        <div class="stage-bar" style="height:${h}px; opacity:${cnt ? 1 : 0.2};"></div>
        <span class="sl">E${st}</span>
      </div>`;
    }).join("");
  }

  function buildTxtSummary() {
    const cards = allCards();
    const total = Object.values(state.minutes).reduce((a, b) => a + b, 0);
    const lines = [
      `RESUMEN DEUTSCHBUS — ${pack.weekLabel.toUpperCase()} (${todayISO()})`,
      `4 Ramas (min): Input ${state.minutes.input} | Output ${state.minutes.output} | Language ${state.minutes.language} | Fluency ${state.minutes.fluency} | TOTAL ${total}/780`,
      `Tarjetas SRS (${cards.length}):`,
      ...cards.map((c) => {
        const p = getCardProg(c.id);
        return `- ${c.id}: etapa ${p.stage} | últ. calif: ${p.lastRating ?? "-"} | próx: ${p.nextDate || "NUEVA"}`;
      })
    ];
    if (state.outputLogs.length) {
      lines.push("", "Monólogos recientes:");
      state.outputLogs.slice(-3).forEach((l) => {
        lines.push(`[${l.date} · ${l.words}p] ${l.text.replace(/\n+/g, " / ")}`);
      });
    }
    return lines.join("\n");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── Event wiring ───────────────────────────────────────────────────────
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.addEventListener("click", () => switchView(b.dataset.view));
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.querySelectorAll("#srsModeSeg button").forEach((b) => {
    b.addEventListener("click", () => {
      srsMode = b.dataset.mode;
      document.querySelectorAll("#srsModeSeg button").forEach((x) => x.classList.toggle("active", x === b));
      resetCardInteraction();
      renderSrs();
    });
  });

  document.querySelectorAll("#srsFilterRow .phase-pill").forEach((b) => {
    b.addEventListener("click", () => {
      srsFilter = b.dataset.filter;
      updateFilterPills();
      rebuildQueue();
      renderSrs();
    });
  });

  document.getElementById("btnNewCard").addEventListener("click", openNewCardModal);
  document.getElementById("btnCancelNewCard").addEventListener("click", closeNewCardModal);
  document.getElementById("btnSubmitNewCard").addEventListener("click", () => {
    const prompt = document.getElementById("ncPrompt").value.trim();
    const answer = document.getElementById("ncAnswer").value.trim();
    if (!prompt || !answer) {
      showToast("Completa frente y reverso");
      return;
    }
    const id = `C${String(state.customCards.length + 1).padStart(2, "0")}`;
    state.customCards.push({
      id,
      type: document.getElementById("ncType").value,
      topic: "Captura video",
      prompt,
      answer,
      writeAnswer: document.getElementById("ncWrite").value.trim() || answer,
      morphology: document.getElementById("ncMorph").value.trim(),
      example: document.getElementById("ncExample").value.trim(),
      why: "",
      blocks: []
    });
    saveState();
    ["ncPrompt", "ncAnswer", "ncWrite", "ncMorph", "ncExample"].forEach((k) => { document.getElementById(k).value = ""; });
    closeNewCardModal();
    rebuildQueue();
    updateHeaderAndBadges();
    renderSrs();
    showToast(`Tarjeta ${id} guardada`);
  });

  // Fluency tabs & controls
  document.querySelectorAll("#fluencySeg button").forEach((b) => {
    b.addEventListener("click", () => selectFluencyTab(b.dataset.ftab));
  });

  document.getElementById("btnTimerToggle").addEventListener("click", () => {
    if (timerInterval) {
      stopTimer();
    } else {
      timerInterval = setInterval(() => {
        timerLeft--;
        if (timerLeft <= 0) {
          advanceRound();
        } else {
          renderTimerUI();
        }
      }, 1000);
    }
    renderTimerUI();
  });

  document.getElementById("btnTimerNext").addEventListener("click", advanceRound);
  document.getElementById("btnTimerReset").addEventListener("click", () => {
    stopTimer();
    timerRound = 0;
    timerLeft = ROUND_SECONDS[0];
    renderTimerUI();
  });

  const outTa = document.getElementById("outputTextarea");
  outTa.addEventListener("input", () => {
    const wc = outTa.value.trim() ? outTa.value.trim().split(/\s+/).length : 0;
    document.getElementById("outputWordCount").textContent = `${wc} palabras`;
  });

  document.getElementById("btnSaveOutput").addEventListener("click", () => {
    const text = outTa.value.trim();
    if (!text) {
      showToast("Escribe al menos una frase");
      return;
    }
    const wc = text.split(/\s+/).length;
    const day = pack.days.find((d) => d.id === state.selectedDay) || pack.days[0];
    state.outputLogs.push({ date: todayISO(), dayId: day.id, topic: day.pmTitle, text, words: wc });
    outTa.value = "";
    document.getElementById("outputWordCount").textContent = "0 palabras";
    addMinutes("output", 10);
    renderFluency();
    showToast("Monólogo guardado (+10 min Output)");
  });

  // Exports & Imports
  document.getElementById("btnExportTxt").addEventListener("click", async () => {
    const txt = buildTxtSummary();
    const prev = document.getElementById("exportPreview");
    prev.textContent = txt;
    prev.style.display = "block";
    try {
      await navigator.clipboard.writeText(txt);
      showToast("Resumen copiado");
    } catch (_) {
      downloadFile(`deutschbus_resumen_${todayISO()}.txt`, txt, "text/plain;charset=utf-8");
      showToast("Resumen .txt descargado");
    }
  });

  document.getElementById("btnExportJson").addEventListener("click", () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2);
    downloadFile(`deutschbus_backup_${todayISO()}.json`, payload, "application/json");
    showToast("Respaldo .json descargado");
  });

  document.getElementById("btnExportCsv").addEventListener("click", () => {
    const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["ID", "Front", "Back", "Example", "Stage", "NextDate"].map(csvCell).join(",")];
    allCards().forEach((c) => {
      const p = getCardProg(c.id);
      rows.push([c.id, c.prompt, `${c.answer} | ${c.morphology || ""}`, c.example || "", p.stage, p.nextDate || ""].map(csvCell).join(","));
    });
    downloadFile(`deutschbus_srs_${todayISO()}.csv`, "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
    showToast("CSV descargado");
  });

  document.getElementById("btnImportJson").addEventListener("click", () => {
    document.getElementById("importFileInput").click();
  });

  document.getElementById("importFileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (obj.state && typeof obj.state === "object") {
          state = { ...defaultState(), ...obj.state };
          saveState();
          applyTheme();
          rebuildQueue();
          updateHeaderAndBadges();
          renderProgress();
          showToast("Respaldo restaurado ✓");
        } else if (Array.isArray(obj.customCards)) {
          state.customCards = state.customCards.concat(obj.customCards);
          saveState();
          rebuildQueue();
          updateHeaderAndBadges();
          showToast(`${obj.customCards.length} tarjetas importadas`);
        } else {
          showToast("Formato JSON no reconocido");
        }
      } catch (_) {
        showToast("Error leyendo archivo JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // Reset modal
  const resetModal = document.getElementById("resetModal");
  document.getElementById("btnResetAll").addEventListener("click", () => resetModal.classList.add("open"));
  document.getElementById("btnCancelReset").addEventListener("click", () => resetModal.classList.remove("open"));
  document.getElementById("btnConfirmReset").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    saveState();
    applyTheme();
    rebuildQueue();
    updateHeaderAndBadges();
    activeStepIdx = null;
    resetModal.classList.remove("open");
    renderProgress();
    showToast("Progreso reiniciado");
  });

  // PWA Install Prompt (Android Chrome)
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById("installBanner").classList.add("show");
    document.getElementById("btnInstallSettings").style.display = "inline-flex";
  });

  async function triggerInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    document.getElementById("installBanner").classList.remove("show");
    document.getElementById("btnInstallSettings").style.display = "none";
    if (outcome === "accepted") showToast("DeutschBus instalado ✓");
  }

  document.getElementById("btnInstallTop").addEventListener("click", triggerInstall);
  document.getElementById("btnInstallSettings").addEventListener("click", triggerInstall);

  window.addEventListener("online", updateNetworkPill);
  window.addEventListener("offline", updateNetworkPill);

  // Service worker registration
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").then(() => {
        document.getElementById("pwaStatusText").textContent = "Offline listo ✓ · Todos los archivos guardados en caché local.";
      }).catch(() => {
        document.getElementById("pwaStatusText").textContent = "Abre en Chrome HTTPS para habilitar el modo offline completo.";
      });
    });
  }

  // Boot
  applyTheme();
  updateNetworkPill();
  rebuildQueue();
  updateHeaderAndBadges();
  renderToday();
})();
