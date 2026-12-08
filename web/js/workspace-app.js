/**
 * VU PrepHub — Unified 4-Tab Authenticated Study Workspace Controller
 * Tabs: Study Plan | Mind Map | Exam Portal | Glossary & Sources
 */
import {
  callBackend,
  signOutStudent,
  subscribeAuth,
  isLoopbackHost
} from "/js/firebase-client.js";

const SHEET_PREFS_KEY = "vu_sheet_prefs";
const LAST_COURSE_KEY = "vu_last_course";

const DEFAULT_SHEET = {
  width: "balanced",
  size: "reading",
  tint: "ivory",
  leading: "comfort"
};

function loadSheetPrefs() {
  try {
    const raw = localStorage.getItem(SHEET_PREFS_KEY);
    return raw ? { ...DEFAULT_SHEET, ...JSON.parse(raw) } : { ...DEFAULT_SHEET };
  } catch (_) {
    return { ...DEFAULT_SHEET };
  }
}

function saveSheetPrefs(prefs) {
  try { localStorage.setItem(SHEET_PREFS_KEY, JSON.stringify(prefs)); } catch (_) {}
}

function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildAbbrMap(glossary, termsUsed) {
  const map = new Map();
  (Array.isArray(glossary) ? glossary : []).forEach((g) => {
    if (g && g.abbr && g.term) {
      map.set(String(g.abbr).trim(), `${g.term}: ${g.definition || ""}`);
    }
  });
  (Array.isArray(termsUsed) ? termsUsed : []).forEach((t) => {
    if (t && t.abbr && t.full) {
      map.set(String(t.abbr).trim(), `${t.full} (${t.abbr}): ${t.plainMeaning || ""}`);
    }
  });
  return map;
}

function formatRichText(raw, abbrMap) {
  let html = esc(raw || "")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");

  if (!abbrMap || abbrMap.size === 0) return html;

  // Decorate uppercase abbreviations ONLY inside plain text segments (skip HTML tags)
  const parts = html.split(/(<[^>]+>)/g);
  const keys = Array.from(abbrMap.keys()).filter((k) => /^[A-Z0-9]{2,8}$/.test(k));
  if (!keys.length) return html;
  const regex = new RegExp(`\\b(${keys.join("|")})\\b`, "g");

  return parts.map((seg) => {
    if (seg.startsWith("<")) return seg;
    return seg.replace(regex, (m) => {
      const tip = abbrMap.get(m);
      return tip ? `<abbr class="vp-abbr" title="${esc(tip)}">${m}</abbr>` : m;
    });
  }).join("");
}

const state = {
  userInfo: null,
  entitledCourses: [],
  progress: {},
  courseCode: "",
  activeTab: "study",
  studyTerm: "midterm",
  activePhaseId: 1,
  practiceOrder: "topic",
  sheet: loadSheetPrefs(),

  // Cached active course payloads
  overview: null,
  mindmap: null,
  phaseModules: new Map(),
  phasePracticeCache: new Map(),

  // Phase MCQ practice responses & server grade results keyed by `${courseCode}:${phaseId}:${order}`
  practiceAnswers: {},
  practiceResults: {},

  // Mind Map state
  mmTerm: "all",
  mmZoom: 1,
  mmQuery: "",
  mmSelectedFact: null,

  // Exam Portal state
  examTerm: "midterm",
  examOrder: "topic",
  examPhaseFilter: "all",
  examCount: "20",
  examMinutes: 25,
  examSession: null,
  examAnswers: {},
  examResult: null,
  examTimerHandle: null,
  examSecondsLeft: 0,

  // Glossary state
  glossTerm: "all",
  glossQuery: ""
};

const mainEl = document.getElementById("wsMain");
const courseSelectEl = document.getElementById("wsCourseSelect");
const progressPillEl = document.getElementById("wsProgressPill");
const userLabelEl = document.getElementById("wsUserLabel");

function initWorkspaceTheme() {
  const btn = document.getElementById("wsThemeBtn");
  const syncIcon = () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (btn) btn.textContent = dark ? "\u2600" : "\u263E";
  };
  syncIcon();
  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("vu_theme", next); } catch (_) {}
      syncIcon();
    });
  }
}

document.getElementById("wsSignOutBtn")?.addEventListener("click", async () => {
  clearExamTimer();
  await signOutStudent();
  window.location.href = "/login";
});

function clearExamTimer() {
  if (state.examTimerHandle) {
    clearInterval(state.examTimerHandle);
    state.examTimerHandle = null;
  }
}

function getPhaseCompleted(courseCode, phaseId) {
  const cp = state.progress[courseCode] || {};
  return Boolean(cp[`phase-${phaseId}`] && cp[`phase-${phaseId}`].completed);
}

function updateProgressPill() {
  if (!progressPillEl || !state.courseCode) return;
  let done = 0;
  for (let p = 1; p <= 5; p++) {
    if (getPhaseCompleted(state.courseCode, p)) done++;
  }
  progressPillEl.textContent = `${done} / 5 Phases`;
}

function renderGateMessage(title, msg, ctaHref, ctaLabel) {
  mainEl.innerHTML = `
    <div class="vp-panel vp-glass" style="max-width:580px;margin:48px auto;text-align:center;">
      <span class="vp-badge vp-badge-amber" style="margin-bottom:12px;">Workspace Access Check</span>
      <h2 style="font-size:1.65rem;margin-bottom:10px;">${esc(title)}</h2>
      <p style="color:var(--ink-muted);margin:0 0 22px;">${esc(msg)}</p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <a class="vp-btn vp-btn-primary" href="${esc(ctaHref)}">${esc(ctaLabel)} &rarr;</a>
        <a class="vp-btn vp-btn-ghost" href="/">Return Home</a>
      </div>
    </div>
  `;
}

async function selectCourse(code) {
  clearExamTimer();
  state.examSession = null;
  state.examResult = null;
  state.examAnswers = {};
  state.mmSelectedFact = null;
  state.courseCode = code;
  try { localStorage.setItem(LAST_COURSE_KEY, code); } catch (_) {}

  if (courseSelectEl) courseSelectEl.value = code;
  updateProgressPill();

  mainEl.innerHTML = `<div class="vp-panel vp-glass" style="max-width:520px;margin:40px auto;text-align:center;">Loading <strong>${esc(code)}</strong> study data...</div>`;

  try {
    state.overview = await callBackend("getCourseOverview", { courseCode: code });
    await ensurePhaseLoaded(state.activePhaseId);
    renderActiveTab();
  } catch (err) {
    renderGateMessage("Unable to Load Course", err.message || "Check enrollment access for this subject.", "/checkout", "Go to Checkout");
  }
}

async function ensurePhaseLoaded(phaseId) {
  const modKey = `${state.courseCode}:${phaseId}`;
  if (!state.phaseModules.has(modKey)) {
    const res = await callBackend("getCourseModule", { courseCode: state.courseCode, phaseId });
    state.phaseModules.set(modKey, res.phase);
  }
  const pracKey = `${state.courseCode}:${phaseId}:${state.practiceOrder}`;
  if (!state.phasePracticeCache.has(pracKey)) {
    const prac = await callBackend("getPhasePractice", {
      courseCode: state.courseCode,
      phaseId,
      order: state.practiceOrder
    });
    state.phasePracticeCache.set(pracKey, prac);
  }
}

async function ensureMindmapLoaded() {
  if (!state.mindmap || state.mindmap.courseCode !== state.courseCode) {
    state.mindmap = await callBackend("getCourseMindmap", { courseCode: state.courseCode });
  }
}

function setActiveTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll("[data-ws-tab]").forEach((btn) => {
    const on = btn.getAttribute("data-ws-tab") === tab;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-selected", String(on));
  });
  renderActiveTab();
}

document.querySelectorAll("[data-ws-tab]").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.getAttribute("data-ws-tab")));
});

async function renderActiveTab() {
  if (!state.overview) return;
  if (state.activeTab === "study") {
    await ensurePhaseLoaded(state.activePhaseId);
    renderStudyPlanTab();
  } else if (state.activeTab === "mindmap") {
    mainEl.innerHTML = `<div class="vp-panel vp-glass" style="text-align:center;margin:30px auto;max-width:440px;">Loading interactive Mind Map...</div>`;
    await ensureMindmapLoaded();
    renderMindmapTab();
  } else if (state.activeTab === "exam") {
    renderExamTab();
  } else if (state.activeTab === "glossary") {
    renderGlossaryTab();
  }
}

/* ==================== TAB 1: STUDY PLAN + SHEET CUSTOMIZER + 20 MCQS + 5 SUBJECTIVES ==================== */
function renderStudyPlanTab() {
  const meta = (state.overview && state.overview.meta) || {};
  const studyPlan = (state.overview && state.overview.studyPlan) || {};
  const glossary = (state.overview && state.overview.glossary) || [];
  const termBlock = state.studyTerm === "final" ? studyPlan.final : studyPlan.midterm;
  const allowedPhases = state.studyTerm === "final" ? [4, 5] : [1, 2, 3];
  if (!allowedPhases.includes(state.activePhaseId)) {
    state.activePhaseId = allowedPhases[0];
  }

  const phaseData = state.phaseModules.get(`${state.courseCode}:${state.activePhaseId}`);
  const pracKey = `${state.courseCode}:${state.activePhaseId}:${state.practiceOrder}`;
  const practiceData = state.phasePracticeCache.get(pracKey);
  const weeks = (termBlock && Array.isArray(termBlock.weeks) ? termBlock.weeks : []).filter((w) => Number(w.phaseId) === state.activePhaseId);
  const doneNow = getPhaseCompleted(state.courseCode, state.activePhaseId);
  const abbrGlobal = buildAbbrMap(glossary, []);

  const customizerHtml = `
    <div class="ws-customizer vp-glass" aria-label="Reading sheet customization">
      <div class="ws-cust-group">
        <span class="ws-cust-label">Sheet Width</span>
        ${["focused", "balanced", "wide"].map((w) => `<button type="button" class="ws-chip-sm ${state.sheet.width === w ? "is-active" : ""}" data-sheet-width="${w}">${w[0].toUpperCase() + w.slice(1)}</button>`).join("")}
      </div>
      <div class="ws-cust-group">
        <span class="ws-cust-label">Text</span>
        ${[["compact", "15px"], ["reading", "17px"], ["large", "19px"]].map(([k, lbl]) => `<button type="button" class="ws-chip-sm ${state.sheet.size === k ? "is-active" : ""}" data-sheet-size="${k}">${lbl}</button>`).join("")}
      </div>
      <div class="ws-cust-group">
        <span class="ws-cust-label">Paper</span>
        ${["ivory", "white", "cream", "night"].map((t) => `<button type="button" class="ws-chip-sm ${state.sheet.tint === t ? "is-active" : ""}" data-sheet-tint="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}
      </div>
      <div class="ws-cust-group">
        <span class="ws-cust-label">Spacing</span>
        ${["snug", "comfort", "airy"].map((l) => `<button type="button" class="ws-chip-sm ${state.sheet.leading === l ? "is-active" : ""}" data-sheet-leading="${l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join("")}
      </div>
    </div>
  `;

  const foundation = phaseData && phaseData.foundation;
  const sections = (phaseData && Array.isArray(phaseData.sections)) ? phaseData.sections : [];

  const learnHtml = phaseData ? `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;">
      <div>
        <span class="vp-badge">${esc(phaseData.lectureRange || `Phase ${state.activePhaseId}`)}</span>
        <h2 style="font-size:1.75rem;margin-top:8px;">${esc(phaseData.title)}</h2>
        <div style="font-size:0.88rem;color:var(--ink-muted);margin-top:4px;">${esc(meta.code)} · ${esc(meta.title)}</div>
      </div>
      <button type="button" class="vp-btn ${doneNow ? "vp-btn-ghost" : "vp-btn-primary"} vp-btn-sm" id="wsTogglePhaseDone">
        ${doneNow ? "\u2713 Phase Completed" : "Tick Phase Complete \u2713"}
      </button>
    </div>

    ${weeks.length ? `
      <div style="margin-top:14px;display:grid;gap:8px;">
        ${weeks.map((w) => `
          <div style="padding:10px 14px;border-radius:11px;background:var(--bg-subtle);font-size:0.85rem;">
            <strong class="mono" style="color:var(--accent);">Week ${w.week} (${esc(w.lectureRange)}):</strong> ${esc(w.title)} &mdash; <span style="color:var(--ink-muted);">${esc(w.checkpoint)}</span>
          </div>
        `).join("")}
      </div>
    ` : ""}

    ${foundation ? `
      <section class="ws-foundation" aria-label="Phase foundation">
        <h3 style="font-size:1.15rem;margin-bottom:6px;">${esc(foundation.title || "Before You Start")}</h3>
        <p style="margin:0;">${formatRichText(foundation.plainBase, abbrGlobal)}</p>
        ${Array.isArray(foundation.prerequisiteTerms) && foundation.prerequisiteTerms.length ? `
          <div class="ws-prereq-grid">
            ${foundation.prerequisiteTerms.map((pt) => `
              <div class="ws-prereq-item">
                <strong style="display:block;color:var(--ink-primary);margin-bottom:3px;">${esc(pt.term)}</strong>
                <span style="color:var(--ink-muted);">${esc(pt.meaning)}</span>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </section>
    ` : ""}

    ${sections.map((sec, sIdx) => {
      const secAbbr = buildAbbrMap(glossary, sec.termsUsed);
      const ex = sec.workedExample;
      const ef = sec.examFocus;
      return `
        <article class="ws-topic-card">
          <span class="vp-badge">Topic ${state.activePhaseId}.${sIdx + 1}</span>
          <h3 style="font-size:1.4rem;margin-top:8px;">${esc(sec.heading)}</h3>
          ${sec.foundationNote ? `<div class="ws-hook-note"><strong>Why it matters:</strong> ${formatRichText(sec.foundationNote, secAbbr)}</div>` : ""}
          <div>${formatRichText(sec.explanation, secAbbr)}</div>

          ${Array.isArray(sec.termsUsed) && sec.termsUsed.length ? `
            <div class="ws-terms-row">
              ${sec.termsUsed.map((t) => `<span class="ws-term-chip"><strong>${esc(t.abbr)}</strong> (${esc(t.full)}): ${esc(t.plainMeaning)}</span>`).join("")}
            </div>
          ` : ""}

          ${Array.isArray(sec.keyPoints) && sec.keyPoints.length ? `
            <div style="margin:14px 0;">
              <strong style="font-size:0.9rem;text-transform:uppercase;letter-spacing:0.03em;" class="mono">Key Exam Points</strong>
              <ul style="margin:6px 0 0;padding-left:20px;display:grid;gap:6px;">
                ${sec.keyPoints.map((kp) => `<li>${formatRichText(kp, secAbbr)}</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          ${sec.visual && sec.visual.content ? `
            <figure class="ws-svg-frame">
              ${sec.visual.content}
              <figcaption class="ws-svg-caption">${esc(sec.visual.caption || "")}</figcaption>
            </figure>
          ` : ""}

          ${ex ? `
            <div class="ws-worked-box">
              <strong class="mono" style="color:var(--accent);font-size:0.8rem;">WORKED EXAMPLE</strong>
              <p style="margin:6px 0 8px;font-weight:600;">${formatRichText(ex.problem, secAbbr)}</p>
              <ol style="margin:0 0 8px;padding-left:20px;display:grid;gap:4px;font-size:0.94em;">
                ${(ex.steps || []).map((st) => `<li>${formatRichText(st, secAbbr)}</li>`).join("")}
              </ol>
              <div style="font-weight:700;color:var(--emerald);">Answer: ${formatRichText(ex.answer, secAbbr)}</div>
            </div>
          ` : ""}

          ${ef ? `
            <div class="ws-exam-trap">
              <strong>Exam Focus:</strong> ${formatRichText(ef.testedRule, secAbbr)}<br/>
              <span style="color:var(--ink-muted);"><strong>Avoid Mistake:</strong> ${formatRichText(ef.commonMistake, secAbbr)}</span>
            </div>
          ` : ""}
        </article>
      `;
    }).join("")}
  ` : `<p>Module content loading...</p>`;

  const pracMcqs = (practiceData && Array.isArray(practiceData.mcqs)) ? practiceData.mcqs : [];
  const pracSubjs = (practiceData && Array.isArray(practiceData.subjectives)) ? practiceData.subjectives : [];
  const savedPracAns = state.practiceAnswers[pracKey] || {};
  const savedPracResult = state.practiceResults[pracKey] || null;
  const reviewMap = new Map();
  if (savedPracResult && Array.isArray(savedPracResult.review)) {
    savedPracResult.review.forEach((r) => reviewMap.set(r.id, r));
  }

  const practiceHtml = `
    <section class="ws-step-divider" id="wsPhasePractice">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <div>
          <span class="vp-badge">Step 2 · Phase ${state.activePhaseId} Check</span>
          <h3 style="font-size:1.35rem;margin-top:6px;">${pracMcqs.length}-Question Concept Drill</h3>
        </div>
        <div class="vp-term-switch" style="margin:0;">
          <button type="button" class="vp-term-btn ${state.practiceOrder === "topic" ? "is-active" : ""}" data-prac-order="topic">By Topic Sequence</button>
          <button type="button" class="vp-term-btn ${state.practiceOrder === "random" ? "is-active" : ""}" data-prac-order="random">Random Order</button>
        </div>
      </div>

      ${pracMcqs.map((q, idx) => {
        const chosen = savedPracAns[q.id];
        const rev = reviewMap.get(q.id);
        return `
          <div class="ws-practice-q">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <span class="mono" style="font-size:0.78rem;color:var(--accent);font-weight:700;">Q${idx + 1} · ${esc(q.topic)}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">${esc(q.questionType)}</span>
            </div>
            <p style="margin:0 0 10px;font-weight:600;">${formatRichText(q.q, abbrGlobal)}</p>
            <div class="vp-sample-opts">
              ${q.o.map((opt, oi) => {
                let cls = "vp-sample-opt";
                if (rev) {
                  if (oi === rev.correctIndex) cls += " is-correct";
                  else if (chosen === oi) cls += " is-wrong";
                } else if (chosen === oi) {
                  cls += " is-active";
                }
                const styleSelected = (!rev && chosen === oi) ? 'style="border-color:var(--accent);background:var(--accent-soft);"' : "";
                return `<button type="button" class="${cls}" ${styleSelected} data-prac-q="${esc(q.id)}" data-prac-o="${oi}"><span class="mono">${String.fromCharCode(65 + oi)}.</span><span>${formatRichText(opt, abbrGlobal)}</span></button>`;
              }).join("")}
            </div>
            ${rev ? `<div class="vp-sample-feedback"><strong>${rev.ok ? "Correct!" : "Explanation:"}</strong> ${formatRichText(rev.explanation, abbrGlobal)}</div>` : ""}
          </div>
        `;
      }).join("")}

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px;">
        <button type="button" class="vp-btn vp-btn-primary" id="wsGradePhaseDrillBtn">Grade Phase ${state.activePhaseId} MCQs on Server</button>
        ${savedPracResult ? `<div class="vp-badge vp-badge-emerald" style="font-size:0.9rem;padding:8px 14px;">Score: ${savedPracResult.score} / ${savedPracResult.total} (${savedPracResult.percentage}%)</div>` : ""}
      </div>
    </section>

    <section class="ws-step-divider" id="wsPhaseSubjectives">
      <span class="vp-badge vp-badge-amber">Step 3 · Model Answers</span>
      <h3 style="font-size:1.35rem;margin:8px 0 14px;">${pracSubjs.length} Worked Subjective &amp; Numerical Solutions</h3>
      ${pracSubjs.map((s, idx) => `
        <details class="ws-subj-card" ${idx === 0 ? "open" : ""}>
          <summary>${idx + 1}. [${s.marks || 5} Marks · ${esc(s.topic)}] ${formatRichText(s.q, abbrGlobal)}</summary>
          <div style="margin-top:12px;display:grid;gap:10px;font-size:0.94em;">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);">
              <strong class="mono" style="font-size:0.78rem;color:var(--accent);">RULE / FORMULA:</strong> ${formatRichText(s.formulaOrRule, abbrGlobal)}
            </div>
            <ol style="margin:0;padding-left:20px;display:grid;gap:6px;">
              ${(s.steps || []).map((st) => `<li>${formatRichText(st, abbrGlobal)}</li>`).join("")}
            </ol>
            <div style="padding:10px 12px;border-radius:10px;background:var(--emerald-soft);color:var(--emerald);font-weight:700;">
              Final Answer: ${formatRichText(s.finalAnswer, abbrGlobal)}
            </div>
            <div style="font-size:0.86rem;color:var(--ink-muted);"><strong>Exam Tip:</strong> ${formatRichText(s.examTip, abbrGlobal)}</div>
          </div>
        </details>
      `).join("")}
    </section>

    <div class="ws-step-divider" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
      <div>
        <strong>Step 4 · Finish Phase ${state.activePhaseId}</strong>
        <div style="font-size:0.88rem;color:var(--ink-muted);">Mark this phase complete to update your semester tracker.</div>
      </div>
      <button type="button" class="vp-btn vp-btn-primary" id="wsBottomPhaseDone">
        ${doneNow ? "\u2713 Completed (Click to Undo)" : `Mark Phase ${state.activePhaseId} Complete \u2713`}
      </button>
    </div>
  `;

  mainEl.innerHTML = `
    <div class="ws-grid-layout">
      <aside class="ws-sidebar vp-glass">
        <div class="ws-term-bar" role="group" aria-label="Exam Term">
          <button type="button" class="ws-term-btn ${state.studyTerm === "midterm" ? "is-active" : ""}" data-study-term="midterm">Midterm (1–3)</button>
          <button type="button" class="ws-term-btn ${state.studyTerm === "final" ? "is-active" : ""}" data-study-term="final">Final (4–5)</button>
        </div>
        <div style="font-size:0.8rem;color:var(--ink-muted);">
          ${state.studyTerm === "midterm" ? esc(meta.midtermLectures || "Weeks 1–8") : esc(meta.finalLectures || "Weeks 9–16")}
        </div>
        <div class="ws-phase-list">
          ${allowedPhases.map((pid) => {
            const done = getPhaseCompleted(state.courseCode, pid);
            const active = state.activePhaseId === pid;
            return `
              <button type="button" class="ws-phase-btn ${active ? "is-active" : ""}" data-select-phase="${pid}">
                <div>
                  <span class="ws-phase-title">Phase ${pid}</span>
                  <span class="ws-phase-sub">${pid <= 3 ? "Midterm Core" : "Final Core"}</span>
                </div>
                <span class="ws-check-badge ${done ? "is-done" : ""}">${done ? "\u2713" : pid}</span>
              </button>
            `;
          }).join("")}
        </div>
      </aside>

      <div>
        ${customizerHtml}
        <div class="ws-paper" data-width="${state.sheet.width}" data-size="${state.sheet.size}" data-tint="${state.sheet.tint}" data-leading="${state.sheet.leading}">
          ${learnHtml}
          ${practiceHtml}
        </div>
      </div>
    </div>
  `;

  // Wire Sidebar Term & Phase switches
  mainEl.querySelectorAll("[data-study-term]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.studyTerm = btn.getAttribute("data-study-term");
      state.activePhaseId = state.studyTerm === "final" ? 4 : 1;
      await ensurePhaseLoaded(state.activePhaseId);
      renderStudyPlanTab();
    });
  });

  mainEl.querySelectorAll("[data-select-phase]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.activePhaseId = Number(btn.getAttribute("data-select-phase"));
      await ensurePhaseLoaded(state.activePhaseId);
      renderStudyPlanTab();
    });
  });

  // Wire Reading Sheet Customizer
  const applySheetKey = (attr, key) => {
    mainEl.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sheet[key] = btn.getAttribute(attr);
        saveSheetPrefs(state.sheet);
        renderStudyPlanTab();
      });
    });
  };
  applySheetKey("data-sheet-width", "width");
  applySheetKey("data-sheet-size", "size");
  applySheetKey("data-sheet-tint", "tint");
  applySheetKey("data-sheet-leading", "leading");

  // Wire Phase Order Toggle (By-Topic vs Random)
  mainEl.querySelectorAll("[data-prac-order]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.practiceOrder = btn.getAttribute("data-prac-order");
      await ensurePhaseLoaded(state.activePhaseId);
      renderStudyPlanTab();
    });
  });

  // Wire Phase Practice Option Clicks
  mainEl.querySelectorAll("[data-prac-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const qid = btn.getAttribute("data-prac-q");
      const oi = Number(btn.getAttribute("data-prac-o"));
      if (!state.practiceAnswers[pracKey]) state.practiceAnswers[pracKey] = {};
      state.practiceAnswers[pracKey][qid] = oi;
      renderStudyPlanTab();
    });
  });

  // Grade Phase 20-MCQ Drill on Server
  document.getElementById("wsGradePhaseDrillBtn")?.addEventListener("click", async () => {
    const ans = state.practiceAnswers[pracKey] || {};
    const payloadAns = {};
    pracMcqs.forEach((q) => {
      payloadAns[q.id] = ans[q.id] !== undefined ? ans[q.id] : null;
    });
    try {
      const result = await callBackend("gradeExamAttempt", {
        courseCode: state.courseCode,
        term: state.studyTerm,
        sessionId: `PHASE-${state.activePhaseId}`,
        answers: payloadAns
      });
      state.practiceResults[pracKey] = result;
      renderStudyPlanTab();
    } catch (err) {
      alert(err.message || "Could not grade phase check.");
    }
  });

  // Wire Phase Complete Buttons
  const toggleComplete = async () => {
    const nextDone = !getPhaseCompleted(state.courseCode, state.activePhaseId);
    const res = await callBackend("saveStudyProgress", {
      courseCode: state.courseCode,
      phaseId: state.activePhaseId,
      completed: nextDone
    });
    if (res && res.progress) state.progress = res.progress;
    updateProgressPill();
    renderStudyPlanTab();
  };
  document.getElementById("wsTogglePhaseDone")?.addEventListener("click", toggleComplete);
  document.getElementById("wsBottomPhaseDone")?.addEventListener("click", toggleComplete);
}

/* ==================== TAB 2: SEPARATE INTERACTIVE MIND MAP ==================== */
function renderMindmapTab() {
  const mm = state.mindmap && state.mindmap.mindmap;
  if (!mm) {
    mainEl.innerHTML = `<div class="vp-panel vp-glass">Mind map not available for this course.</div>`;
    return;
  }

  const branches = (Array.isArray(mm.branches) ? mm.branches : []).filter((b) => {
    if (state.mmTerm !== "all" && String(b.term).toLowerCase() !== state.mmTerm) return false;
    return true;
  });

  const q = state.mmQuery.trim().toLowerCase();

  mainEl.innerHTML = `
    <div class="mm-shell vp-glass">
      <div class="mm-toolbar">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="vp-term-switch" style="margin:0;">
            <button type="button" class="vp-term-btn ${state.mmTerm === "all" ? "is-active" : ""}" data-mm-term="all">All Phases</button>
            <button type="button" class="vp-term-btn ${state.mmTerm === "midterm" ? "is-active" : ""}" data-mm-term="midterm">Midterm (1–3)</button>
            <button type="button" class="vp-term-btn ${state.mmTerm === "final" ? "is-active" : ""}" data-mm-term="final">Final (4–5)</button>
          </div>
          <input type="search" class="vp-search-input" id="mmSearchInput" style="min-width:210px;padding:7px 12px;" value="${esc(state.mmQuery)}" placeholder="Highlight concept..." />
        </div>

        <div style="display:flex;gap:6px;align-items:center;">
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomOut">-</button>
          <span class="mono" style="min-width:52px;text-align:center;font-size:0.84rem;" id="mmZoomReadout">${Math.round(state.mmZoom * 100)}%</span>
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomIn">+</button>
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomFit">Fit</button>
        </div>
      </div>

      ${state.mmSelectedFact ? `
        <div style="padding:12px 20px;background:var(--accent-soft);border-bottom:1px solid var(--border-hairline);display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <strong style="color:var(--ink-primary);">${esc(state.mmSelectedFact.label)}:</strong>
            <span>${esc(state.mmSelectedFact.keyFact)}</span>
          </div>
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmCloseFact">Clear</button>
        </div>
      ` : ""}

      <div class="mm-viewport" id="mmViewport">
        <div class="mm-stage" id="mmStage" style="transform: scale(${state.mmZoom});">
          <div><span class="mm-root-pill">${esc(mm.root)}</span></div>
          <div class="mm-branches">
            ${branches.map((br) => `
              <div class="mm-branch">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                  <span class="vp-badge">${br.term === "final" ? "Final" : "Midterm"} · P${br.phaseId}</span>
                </div>
                <h3 style="font-size:1.12rem;margin-bottom:10px;">${esc(br.label)}</h3>
                ${(br.children || []).map((ch) => `
                  <div style="margin-bottom:10px;">
                    <div style="font-weight:700;font-size:0.9rem;color:var(--ink-primary);">${esc(ch.label)}</div>
                    ${(ch.details || []).map((dt) => {
                      const hit = q && (dt.label.toLowerCase().includes(q) || dt.keyFact.toLowerCase().includes(q));
                      return `
                        <button type="button" class="mm-detail-btn" data-mm-fact='${esc(JSON.stringify(dt))}' style="${hit ? "border-color:var(--amber);background:var(--amber-soft);" : ""}">
                          <strong>${esc(dt.label)}</strong>
                          <div style="font-size:0.78rem;color:var(--ink-muted);">${esc(dt.keyFact)}</div>
                        </button>
                      `;
                    }).join("")}
                  </div>
                `).join("")}
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;

  mainEl.querySelectorAll("[data-mm-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mmTerm = btn.getAttribute("data-mm-term");
      renderMindmapTab();
    });
  });

  document.getElementById("mmSearchInput")?.addEventListener("input", (e) => {
    state.mmQuery = e.target.value || "";
    renderMindmapTab();
  });

  const applyZoom = (z) => {
    state.mmZoom = Math.max(0.20, Math.min(2.0, Number(z.toFixed(2))));
    const stage = document.getElementById("mmStage");
    const ro = document.getElementById("mmZoomReadout");
    if (stage) stage.style.transform = `scale(${state.mmZoom})`;
    if (ro) ro.textContent = `${Math.round(state.mmZoom * 100)}%`;
  };
  document.getElementById("mmZoomOut")?.addEventListener("click", () => applyZoom(state.mmZoom - 0.15));
  document.getElementById("mmZoomIn")?.addEventListener("click", () => applyZoom(state.mmZoom + 0.15));
  document.getElementById("mmZoomFit")?.addEventListener("click", () => {
    const vp = document.getElementById("mmViewport");
    const w = vp ? vp.clientWidth - 56 : 820;
    applyZoom(Math.max(0.20, Math.min(1, w / 860)));
  });

  document.getElementById("mmCloseFact")?.addEventListener("click", () => {
    state.mmSelectedFact = null;
    renderMindmapTab();
  });

  mainEl.querySelectorAll("[data-mm-fact]").forEach((btn) => {
    btn.addEventListener("click", () => {
      try {
        state.mmSelectedFact = JSON.parse(btn.getAttribute("data-mm-fact"));
        renderMindmapTab();
      } catch (_) {}
    });
  });
}

/* ==================== TAB 3: EXAM PORTAL (MIDTERM VS FINAL + 1-50 MIN SLIDER + SERVER GRADING) ==================== */
function renderExamTab() {
  const glossary = (state.overview && state.overview.glossary) || [];
  const abbrGlobal = buildAbbrMap(glossary, []);

  // View 3: Graded Server Result
  if (state.examResult) {
    const res = state.examResult;
    const topics = Object.values(res.byTopic || {});
    const qLookup = new Map((state.examSession?.questions || []).map((q) => [q.id, q]));

    mainEl.innerHTML = `
      <div class="vp-panel vp-glass" style="max-width:960px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:20px;">
          <div>
            <span class="vp-badge vp-badge-emerald">Authoritative Server Result</span>
            <h2 style="font-size:1.9rem;margin-top:8px;">${res.score} / ${res.total} Correct (${res.percentage}%)</h2>
          </div>
          <button type="button" class="vp-btn vp-btn-primary" id="exNewExamBtn">Configure Another Exam</button>
        </div>

        ${topics.length ? `
          <div style="padding:18px;border-radius:14px;background:var(--bg-subtle);margin-bottom:22px;">
            <strong class="mono" style="font-size:0.82rem;color:var(--accent);display:block;margin-bottom:12px;">BY-TOPIC MASTERY BREAKDOWN</strong>
            ${topics.map((t) => `
              <div class="ex-topic-bar-row">
                <span style="font-weight:600;">${esc(t.topic)}</span>
                <div class="ex-bar-track"><div class="ex-bar-fill" style="width:${t.percentage}%;"></div></div>
                <span class="mono" style="text-align:right;">${t.correct}/${t.total} (${t.percentage}%)</span>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div style="display:grid;gap:12px;">
          ${(res.review || []).map((r, i) => {
            const orig = qLookup.get(r.id);
            return `
              <div class="ws-practice-q">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="mono" style="font-size:0.78rem;font-weight:700;">Q${i + 1} · ${esc(r.topic)}</span>
                  <span class="vp-badge ${r.ok ? "vp-badge-emerald" : ""}" style="${r.ok ? "" : "background:var(--rose-soft);color:var(--rose);"}">${r.ok ? "Correct" : "Missed"}</span>
                </div>
                ${orig ? `<p style="margin:0 0 8px;font-weight:600;">${formatRichText(orig.q, abbrGlobal)}</p>` : ""}
                ${orig && Array.isArray(orig.o) ? `
                  <div style="font-size:0.88rem;margin-bottom:8px;">
                    Your pick: <strong>${r.chosen !== null ? esc(String.fromCharCode(65 + r.chosen)) : "Unanswered"}</strong> ·
                    Correct: <strong style="color:var(--emerald);">${esc(String.fromCharCode(65 + r.correctIndex))}. ${formatRichText(orig.o[r.correctIndex], abbrGlobal)}</strong>
                  </div>
                ` : ""}
                <div class="vp-sample-feedback" style="margin-top:6px;">${formatRichText(r.explanation, abbrGlobal)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
    document.getElementById("exNewExamBtn")?.addEventListener("click", () => {
      state.examResult = null;
      state.examSession = null;
      renderExamTab();
    });
    return;
  }

  // View 2: Live Timed Exam Running
  if (state.examSession) {
    const sess = state.examSession;
    const mins = Math.floor(state.examSecondsLeft / 60);
    const secs = state.examSecondsLeft % 60;
    const answeredCount = Object.values(state.examAnswers).filter((v) => v !== null && v !== undefined).length;

    mainEl.innerHTML = `
      <div style="max-width:960px;margin:0 auto;">
        <div class="ex-timer-bar vp-glass">
          <div>
            <strong class="mono" style="color:var(--accent);">${esc(sess.courseCode)} · ${sess.term.toUpperCase()} EXAM</strong>
            <span style="margin-left:12px;font-size:0.86rem;color:var(--ink-muted);">${answeredCount} / ${sess.questions.length} answered · Order: ${esc(sess.order)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="mono" id="exCountdownClock" style="font-size:1.18rem;font-weight:700;color:${state.examSecondsLeft <= 60 ? "var(--rose)" : "var(--ink-primary)"};">
              ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}
            </span>
            <button type="button" class="vp-btn vp-btn-primary vp-btn-sm" id="exSubmitNowBtn">Submit &amp; Grade</button>
          </div>
        </div>

        ${sess.questions.map((q, idx) => {
          const chosen = state.examAnswers[q.id];
          return `
            <div class="ws-practice-q">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span class="mono" style="font-size:0.78rem;color:var(--accent);font-weight:700;">Question ${idx + 1} of ${sess.questions.length} · ${esc(q.topic)} (Phase ${q.phase})</span>
              </div>
              <p style="margin:0 0 10px;font-weight:600;">${formatRichText(q.q, abbrGlobal)}</p>
              <div class="vp-sample-opts">
                ${q.o.map((opt, oi) => `
                  <button type="button" class="vp-sample-opt" style="${chosen === oi ? "border-color:var(--accent);background:var(--accent-soft);font-weight:600;" : ""}" data-ex-q="${esc(q.id)}" data-ex-o="${oi}">
                    <span class="mono">${String.fromCharCode(65 + oi)}.</span>
                    <span>${formatRichText(opt, abbrGlobal)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
          <button type="button" class="vp-btn vp-btn-ghost" id="exCancelBtn">Cancel Session</button>
          <button type="button" class="vp-btn vp-btn-primary" id="exSubmitBottomBtn">Submit All Answers for Server Grading &rarr;</button>
        </div>
      </div>
    `;

    mainEl.querySelectorAll("[data-ex-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.examAnswers[btn.getAttribute("data-ex-q")] = Number(btn.getAttribute("data-ex-o"));
        renderExamTab();
      });
    });

    document.getElementById("exCancelBtn")?.addEventListener("click", () => {
      clearExamTimer();
      state.examSession = null;
      renderExamTab();
    });

    const submitHandler = () => submitActiveExam();
    document.getElementById("exSubmitNowBtn")?.addEventListener("click", submitHandler);
    document.getElementById("exSubmitBottomBtn")?.addEventListener("click", submitHandler);
    return;
  }

  // View 1: Exam Portal Configuration (Midterm vs Final + By-Topic/Random + 1-50 Min Brightness Slider)
  const pct = Math.round(((state.examMinutes - 1) / 49) * 100);
  const phaseChoices = state.examTerm === "final" ? [4, 5] : [1, 2, 3];

  mainEl.innerHTML = `
    <div class="vp-panel vp-glass" style="max-width:780px;margin:0 auto;">
      <span class="vp-badge">Exam Simulator · Server-Graded</span>
      <h2 style="font-size:1.85rem;margin:10px 0 8px;">${esc(state.courseCode)} Practice &amp; Timed Mock Exam</h2>
      <p style="margin:0 0 20px;color:var(--ink-muted);">Answer keys never leave the server before submission. Separate Midterm and Final banks completely, choose question sequence, and tune exam time between 1 and 50 minutes.</p>

      <div class="vp-field">
        <label>1. Exam Scope (Strict Separation)</label>
        <div class="ws-term-bar">
          <button type="button" class="ws-term-btn ${state.examTerm === "midterm" ? "is-active" : ""}" data-ex-term="midterm">Midterm Examination (Phases 1–3)</button>
          <button type="button" class="ws-term-btn ${state.examTerm === "final" ? "is-active" : ""}" data-ex-term="final">Final Examination (Phases 4–5)</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:14px;" class="ex-config-row">
        <div class="vp-field">
          <label for="exOrderSel">2. Question Sequence</label>
          <select class="vp-input" id="exOrderSel">
            <option value="topic" ${state.examOrder === "topic" ? "selected" : ""}>By Topic / In-Phase Sequence</option>
            <option value="random" ${state.examOrder === "random" ? "selected" : ""}>Random Shuffle</option>
          </select>
        </div>
        <div class="vp-field">
          <label for="exPhaseSel">3. Phase Filter</label>
          <select class="vp-input" id="exPhaseSel">
            <option value="all" ${state.examPhaseFilter === "all" ? "selected" : ""}>All ${state.examTerm === "final" ? "Final" : "Midterm"} Phases</option>
            ${phaseChoices.map((p) => `<option value="${p}" ${String(state.examPhaseFilter) === String(p) ? "selected" : ""}>Phase ${p} Only</option>`).join("")}
          </select>
        </div>
        <div class="vp-field">
          <label for="exCountSel">4. Question Count</label>
          <select class="vp-input" id="exCountSel">
            ${["10", "20", "40", "all"].map((c) => `<option value="${c}" ${state.examCount === c ? "selected" : ""}>${c === "all" ? "Full Term Bank" : `${c} Questions`}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="ex-slider-card">
        <div class="ex-slider-head">
          <div>
            <strong>5. Adjustable Exam Timer Control</strong>
            <div style="font-size:0.82rem;color:var(--ink-muted);">Slide continuously anywhere from 1 minute sprint to 50 minute full mock.</div>
          </div>
          <div class="ex-time-readout" id="exSliderReadout">${String(state.examMinutes).padStart(2, "0")}:00</div>
        </div>
        <input type="range" class="ex-brightness-slider" id="exTimerSlider" min="1" max="50" step="1" value="${state.examMinutes}" style="--pct:${pct}%;" aria-label="Exam timer duration in minutes (1 to 50)" />
        <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--ink-muted);margin-top:6px;" class="mono">
          <span>1 min</span>
          <span>15 min</span>
          <span>25 min</span>
          <span>40 min</span>
          <span>50 min</span>
        </div>
      </div>

      <button type="button" class="vp-btn vp-btn-primary" id="exStartBtn" style="width:100%;">Start Timed ${state.examTerm === "final" ? "Final" : "Midterm"} Exam (${state.examMinutes} min) &rarr;</button>
    </div>
  `;

  mainEl.querySelectorAll("[data-ex-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.examTerm = btn.getAttribute("data-ex-term");
      state.examPhaseFilter = "all";
      renderExamTab();
    });
  });

  document.getElementById("exOrderSel")?.addEventListener("change", (e) => { state.examOrder = e.target.value; });
  document.getElementById("exPhaseSel")?.addEventListener("change", (e) => { state.examPhaseFilter = e.target.value; });
  document.getElementById("exCountSel")?.addEventListener("change", (e) => { state.examCount = e.target.value; });

  const slider = document.getElementById("exTimerSlider");
  const readout = document.getElementById("exSliderReadout");
  const startBtn = document.getElementById("exStartBtn");
  slider?.addEventListener("input", () => {
    const val = Math.max(1, Math.min(50, Number(slider.value)));
    state.examMinutes = val;
    const p = Math.round(((val - 1) / 49) * 100);
    slider.style.setProperty("--pct", `${p}%`);
    if (readout) readout.textContent = `${String(val).padStart(2, "0")}:00`;
    if (startBtn) startBtn.textContent = `Start Timed ${state.examTerm === "final" ? "Final" : "Midterm"} Exam (${val} min) \u2192`;
  });

  startBtn?.addEventListener("click", async () => {
    try {
      const payload = {
        courseCode: state.courseCode,
        term: state.examTerm,
        order: state.examOrder
      };
      if (state.examPhaseFilter !== "all") payload.phaseId = Number(state.examPhaseFilter);
      if (state.examCount !== "all") payload.count = Number(state.examCount);

      const session = await callBackend("getExamSession", payload);
      state.examSession = session;
      state.examAnswers = {};
      state.examResult = null;
      state.examSecondsLeft = state.examMinutes * 60;
      clearExamTimer();
      state.examTimerHandle = setInterval(() => {
        state.examSecondsLeft = Math.max(0, state.examSecondsLeft - 1);
        const clk = document.getElementById("exCountdownClock");
        if (clk) {
          const mm = Math.floor(state.examSecondsLeft / 60);
          const ss = state.examSecondsLeft % 60;
          clk.textContent = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
        }
        if (state.examSecondsLeft === 0) {
          clearExamTimer();
          submitActiveExam();
        }
      }, 1000);
      renderExamTab();
    } catch (err) {
      alert(err.message || "Could not start exam session.");
    }
  });
}

async function submitActiveExam() {
  if (!state.examSession) return;
  clearExamTimer();
  const payloadAns = {};
  state.examSession.questions.forEach((q) => {
    payloadAns[q.id] = state.examAnswers[q.id] !== undefined ? state.examAnswers[q.id] : null;
  });
  try {
    state.examResult = await callBackend("gradeExamAttempt", {
      courseCode: state.courseCode,
      term: state.examSession.term,
      sessionId: state.examSession.sessionId,
      answers: payloadAns
    });
    renderExamTab();
  } catch (err) {
    alert(err.message || "Failed to grade exam attempt.");
  }
}

/* ==================== TAB 4: GLOSSARY & OFFICIAL SOURCES ==================== */
function renderGlossaryTab() {
  const glossary = (state.overview && state.overview.glossary) || [];
  const sources = (state.overview && state.overview.sources) || {};
  const q = state.glossQuery.trim().toLowerCase();

  const items = glossary.filter((g) => {
    if (state.glossTerm !== "all" && String(g.termScope || "").toLowerCase() !== state.glossTerm) return false;
    if (!q) return true;
    return (
      String(g.term || "").toLowerCase().includes(q) ||
      String(g.abbr || "").toLowerCase().includes(q) ||
      String(g.definition || "").toLowerCase().includes(q)
    );
  });

  mainEl.innerHTML = `
    <div style="display:grid;gap:24px;">
      <section class="vp-panel vp-glass">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px;">
          <div>
            <span class="vp-badge">Acronyms &amp; Key Terms</span>
            <h2 style="font-size:1.65rem;margin-top:6px;">${esc(state.courseCode)} Glossary (${items.length})</h2>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <div class="vp-term-switch" style="margin:0;">
              <button type="button" class="vp-term-btn ${state.glossTerm === "all" ? "is-active" : ""}" data-gl-term="all">All</button>
              <button type="button" class="vp-term-btn ${state.glossTerm === "midterm" ? "is-active" : ""}" data-gl-term="midterm">Midterm</button>
              <button type="button" class="vp-term-btn ${state.glossTerm === "final" ? "is-active" : ""}" data-gl-term="final">Final</button>
            </div>
            <input type="search" class="vp-search-input" id="glSearchInput" style="min-width:220px;" value="${esc(state.glossQuery)}" placeholder="Search term or acronym..." />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;">
          ${items.map((g) => `
            <article style="padding:14px;border-radius:12px;background:var(--bg-paper-white);border:1px solid var(--border-hairline);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                <span class="mono" style="font-size:0.74rem;color:var(--accent);font-weight:700;">Phase ${g.phase || 1} · ${esc((g.termScope || "midterm").toUpperCase())}</span>
                ${g.abbr ? `<span class="vp-badge">${esc(g.abbr)}</span>` : ""}
              </div>
              <strong style="display:block;color:var(--ink-primary);margin-bottom:4px;">${esc(g.term)}</strong>
              <div style="font-size:0.88rem;color:var(--ink-muted);">${esc(g.definition)}</div>
            </article>
          `).join("")}
        </div>
      </section>

      <section class="vp-panel vp-glass">
        <span class="vp-badge vp-badge-emerald">Verified Official VU Links</span>
        <h2 style="font-size:1.5rem;margin:8px 0 12px;">VU OpenCourseWare Handouts &amp; Video Lectures</h2>
        ${Array.isArray(sources.handouts) ? sources.handouts.map((h) => `
          <div style="margin-bottom:10px;"><a class="vp-btn vp-btn-ghost vp-btn-sm" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(h.title)} &#8599;</a></div>
        `).join("") : ""}
        <div style="display:grid;gap:8px;margin-top:12px;">
          ${(sources.videoLectures || []).map((v) => `
            <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" style="padding:12px 14px;border-radius:11px;background:var(--bg-paper-white);border:1px solid var(--border-hairline);display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <span class="mono" style="font-size:0.78rem;color:var(--accent);font-weight:700;">${esc(v.range)} (${esc(v.term)})</span>
                <div style="font-weight:600;color:var(--ink-primary);">${esc(v.title)}</div>
              </div>
              <span class="mono">&#8599;</span>
            </a>
          `).join("")}
        </div>
        ${sources.pastPapersNote ? `<p style="margin:14px 0 0;font-size:0.86rem;color:var(--ink-muted);">${esc(sources.pastPapersNote)}</p>` : ""}
      </section>
    </div>
  `;

  mainEl.querySelectorAll("[data-gl-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.glossTerm = btn.getAttribute("data-gl-term");
      renderGlossaryTab();
    });
  });

  document.getElementById("glSearchInput")?.addEventListener("input", (e) => {
    state.glossQuery = e.target.value || "";
    renderGlossaryTab();
  });
}

/* ==================== WORKSPACE BOOTSTRAP ==================== */
async function bootstrapWorkspace() {
  initWorkspaceTheme();

  // Wait briefly for Firebase auth state on live hosting; loopback mirror falls back directly
  if (!isLoopbackHost()) {
    const signedUser = await new Promise((resolve) => {
      const unsub = subscribeAuth((user) => {
        unsub();
        resolve(user);
      });
    });
    if (!signedUser) {
      if (courseSelectEl) courseSelectEl.innerHTML = `<option value="">Sign in required</option>`;
      renderGateMessage(
        "Sign In to Open Workspace",
        "Please sign in with your enrolled VU student account or owner credentials (Jamalullah830).",
        "/login",
        "Go to Sign In"
      );
      return;
    }
  }

  try {
    const dash = await callBackend("getStudentDashboard", {});
    state.userInfo = dash;
    state.entitledCourses = Array.isArray(dash.entitledCourses) ? dash.entitledCourses : [];
    state.progress = dash.progress || {};

    if (userLabelEl) {
      userLabelEl.textContent = dash.role === "owner" ? `${dash.email} (Owner)` : dash.email;
    }

    if (!dash.authorized || state.entitledCourses.length === 0) {
      if (courseSelectEl) courseSelectEl.innerHTML = `<option value="">No active courses</option>`;
      const msg = !dash.emailVerified && dash.role !== "owner"
        ? "Verify your email address first before entering the Study Workspace."
        : "Your account does not have an active semester course enrollment yet.";
      renderGateMessage("Enrollment Required", msg, "/checkout", "Unlock Courses via JazzCash");
      return;
    }

    courseSelectEl.innerHTML = state.entitledCourses
      .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
      .join("");
    courseSelectEl.addEventListener("change", (e) => {
      selectCourse(e.target.value);
    });

    const urlCode = new URLSearchParams(window.location.search || "").get("course");
    const savedCode = localStorage.getItem(LAST_COURSE_KEY);
    const initial = [urlCode, savedCode, state.entitledCourses[0]]
      .map((c) => (c ? String(c).toUpperCase().trim() : ""))
      .find((c) => state.entitledCourses.includes(c)) || state.entitledCourses[0];

    await selectCourse(initial);
  } catch (err) {
    if (courseSelectEl) courseSelectEl.innerHTML = `<option value="">Sign in required</option>`;
    renderGateMessage("Sign In to Open Workspace", err.message || "Please sign in with your enrolled VU account or Jamalullah830.", "/login", "Go to Sign In");
  }
}

bootstrapWorkspace();
