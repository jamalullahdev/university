/**
 * VU PrepHub authenticated study workspace.
 */
import {
  callBackend,
  signOutStudent,
  subscribeAuth,
  isLoopbackHost
} from "/js/firebase-client.js";
import { paths, recommendPath, buildStudyDays } from "/js/study-paths.js";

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

function buildAbbrMap(glossary, termsUsed, phaseId) {
  const map = new Map();
  const entriesByAbbr = new Map();
  (Array.isArray(glossary) ? glossary : []).forEach((g) => {
    if (g && g.abbr && g.term) {
      const abbr = String(g.abbr).trim();
      if (!entriesByAbbr.has(abbr)) entriesByAbbr.set(abbr, []);
      entriesByAbbr.get(abbr).push(g);
    }
  });
  for (const [abbr, entries] of entriesByAbbr) {
    const matching = entries.filter((g) => Number(g.phase) === phaseId);
    const eligible = matching.length ? matching : entries;
    if (new Set(eligible.map((g) => g.term)).size !== 1) continue;
    const [entry] = eligible;
    map.set(abbr, `${entry.term}: ${entry.definition || ""}`);
  }
  (Array.isArray(termsUsed) ? termsUsed : []).forEach((t) => {
    if (t && t.abbr && t.full) {
      map.set(String(t.abbr).trim(), `${t.full} (${t.abbr}): ${t.plainMeaning || ""}`);
    }
  });
  return map;
}

function formatRichText(raw, abbrMap, interactive = false) {
  let html = esc(raw || "")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");

  if (!abbrMap || abbrMap.size === 0) return html;

  // Decorate uppercase abbreviations ONLY inside plain text segments (skip HTML tags)
  const parts = html.split(/(<[^>]+>)/g);
  const keys = Array.from(abbrMap.keys()).filter((k) => /^[A-Za-z0-9]{2,8}$/.test(k));
  if (!keys.length) return html;
  const regex = new RegExp(`\\b(${keys.join("|")})\\b`, "g");

  return parts.map((seg) => {
    if (seg.startsWith("<")) return seg;
    return seg.replace(regex, (m) => {
      const tip = abbrMap.get(m);
      if (tip && interactive) return `<button type="button" class="ws-inline-term" aria-description="${esc(tip)}">${m}</button>`;
      return tip ? `<abbr class="vp-abbr" title="${esc(tip)}">${m}</abbr>` : m;
    });
  }).join("");
}

const state = {
  userInfo: null,
  entitledCourses: [],
  progress: {},
  courseCode: "",
  activeTab: "paths",
  courseRequest: 0,
  viewRequest: 0,
  planner: null,
  lessonMode: "beginner",
  focusedLesson: null,
  routeNotice: "",
  courseQuery: "",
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
  examTimed: true,
  examSession: null,
  examAnswers: {},
  examResult: null,
  examReviewFilter: "missed",
  examWorkedQuestions: [],
  examTimerHandle: null,
  examSecondsLeft: 0,
  examStarting: false,
  examSubmitting: null,

  // Glossary state
  glossTerm: "all",
  glossQuery: "",

  // Study note depth: "detailed" | "summary"
  noteDepth: "detailed"
};

const mainEl = document.getElementById("wsMain");
const courseSelectEl = document.getElementById("wsCourseSelect");
const progressPillEl = document.getElementById("wsProgressPill");
const userLabelEl = document.getElementById("wsUserLabel");
const inlineHint = document.getElementById("wsInlineHint");
let activeHintTerm;
let hintPinned = false;
let hintTimer;

function closeInlineHint() {
  clearTimeout(hintTimer);
  inlineHint.hidden = true;
  activeHintTerm = null;
  hintPinned = false;
}

function showInlineHint(term) {
  clearTimeout(hintTimer);
  activeHintTerm = term;
  inlineHint.textContent = term.getAttribute("aria-description");
  inlineHint.hidden = false;
  const rect = term.getBoundingClientRect();
  const above = rect.top - inlineHint.offsetHeight - 5;
  inlineHint.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - inlineHint.offsetWidth - 8))}px`;
  inlineHint.style.top = `${above >= 6 ? above : rect.bottom + 5}px`;
}

mainEl.addEventListener("focusin", (event) => {
  const term = event.target.closest(".ws-inline-term");
  if (!term) return;
  if (activeHintTerm !== term) hintPinned = false;
  showInlineHint(term);
});
mainEl.addEventListener("focusout", (event) => {
  if (activeHintTerm && event.target === activeHintTerm && !hintPinned) closeInlineHint();
});
mainEl.addEventListener("pointerover", (event) => {
  const term = event.target.closest(".ws-inline-term");
  if (term && !hintPinned && event.pointerType !== "touch") showInlineHint(term);
});
function deferHintClose() {
  clearTimeout(hintTimer);
  if (activeHintTerm && !hintPinned && document.activeElement !== activeHintTerm) {
    hintTimer = setTimeout(closeInlineHint, 180);
  }
}
mainEl.addEventListener("pointerout", (event) => {
  if (event.target === activeHintTerm) deferHintClose();
});
inlineHint.addEventListener("pointerenter", () => clearTimeout(hintTimer));
inlineHint.addEventListener("pointerleave", deferHintClose);
document.addEventListener("click", (event) => {
  const term = event.target.closest(".ws-inline-term");
  if (term && (!hintPinned || activeHintTerm !== term)) {
    hintPinned = true;
    showInlineHint(term);
  } else if (!inlineHint.contains(event.target)) closeInlineHint();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeHintTerm) closeInlineHint();
});
window.addEventListener("scroll", closeInlineHint, { passive: true, capture: true });
window.addEventListener("resize", closeInlineHint);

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

function signInHref() {
  const params = new URLSearchParams({ next: `/workspace${window.location.search}` });
  return `/login?${params}`;
}

async function selectCourse(code, route = new URLSearchParams()) {
  const request = ++state.courseRequest;
  state.viewRequest++;
  clearExamTimer();
  state.examSession = null;
  state.examResult = null;
  state.examWorkedQuestions = [];
  state.examAnswers = {};
  state.examSubmitting = null;
  state.mmSelectedFact = null;
  state.courseCode = code;
  state.examCount = code === "CS401" ? "all" : "20";
  state.examTimed = code !== "CS401";
  state.overview = null;
  state.courseQuery = "";
  state.mmQuery = "";
  state.glossQuery = "";
  try { localStorage.setItem(LAST_COURSE_KEY, code); } catch (_) {}

  if (courseSelectEl) courseSelectEl.value = code;
  updateProgressPill();

  mainEl.innerHTML = `<div class="vp-panel vp-glass" style="max-width:520px;margin:40px auto;text-align:center;">Loading <strong>${esc(code)}</strong> study data...</div>`;

  try {
    const overview = await callBackend("getCourseOverview", { courseCode: code });
    if (request !== state.courseRequest) return;
    state.overview = overview;
    state.planner = loadPlanner();
    await applyRoute(route, false);
  } catch (err) {
    if (request !== state.courseRequest) return;
    renderGateMessage("Unable to Load Course", err.message || "Check enrollment access for this subject.", "/checkout", "Go to Checkout");
  }
}

async function ensurePhaseLoaded(phaseId, loadPractice = true) {
  const courseCode = state.courseCode;
  const order = state.practiceOrder;
  const modKey = `${courseCode}:${phaseId}`;
  const pracKey = `${courseCode}:${phaseId}:${order}`;
  await Promise.all([
    state.phaseModules.has(modKey) || callBackend("getCourseModule", { courseCode, phaseId })
      .then((res) => state.phaseModules.set(modKey, res.phase)),
    !loadPractice || state.phasePracticeCache.has(pracKey) || callBackend("getPhasePractice", { courseCode, phaseId, order })
      .then((prac) => state.phasePracticeCache.set(pracKey, prac))
  ]);
}

async function ensureMindmapLoaded() {
  if (!state.mindmap || state.mindmap.courseCode !== state.courseCode) {
    state.mindmap = await callBackend("getCourseMindmap", { courseCode: state.courseCode });
  }
}

const routes = { paths: "plan", study: "learn", exam: "practice", mindmap: "mind-map", glossary: "glossary", search: "search" };

function courseRoute(tab, term, lessonId, phaseId) {
  const url = new URL(window.location.href);
  url.searchParams.set("course", state.courseCode);
  url.searchParams.set("term", term);
  url.searchParams.set("view", routes[tab]);
  if (lessonId) url.searchParams.set("lesson", lessonId);
  else url.searchParams.delete("lesson");
  if (phaseId) url.searchParams.set("phase", String(phaseId));
  else url.searchParams.delete("phase");
  url.hash = "";
  return url;
}

function lessonOutline(term) {
  return (state.overview?.lessons || []).filter((lesson) => lesson.term === term);
}

function resumeKey(term) {
  return `vu_resume:${state.userInfo.uid || state.userInfo.email}:${state.courseCode}:${term}`;
}

function rememberedLesson(term) {
  try {
    const saved = JSON.parse(localStorage.getItem(resumeKey(term)));
    const lesson = lessonOutline(term).find((item) => item.id === saved?.id);
    return lesson ? { lesson, mode: saved.mode } : null;
  } catch (_) {
    return null;
  }
}

function rememberLesson(lesson) {
  try {
    localStorage.setItem(resumeKey(lesson.term), JSON.stringify({ id: lesson.id, mode: state.lessonMode }));
  } catch (_) {}
}

function openLesson(lesson, mode = "beginner", writeHistory = true) {
  state.studyTerm = lesson.term;
  state.activePhaseId = lesson.phaseId;
  state.focusedLesson = lesson;
  state.routeNotice = "";
  state.lessonMode = lessonModes.some(([id]) => id === mode) ? mode : "beginner";
  return setActiveTab("study", true, `wsLessonSection${lesson.sectionIndex}`, writeHistory);
}

function applyRoute(params, focus) {
  const term = params.get("term") === "final" ? "final" : "midterm";
  const tab = Object.keys(routes).find((key) => routes[key] === params.get("view")) || "paths";
  const requestedId = params.get("lesson");
  const target = lessonOutline(term).find((lesson) => lesson.id === requestedId);
  state.studyTerm = term;
  if (!state.examSession) updateExamTerm(term);
  const phases = term === "final" ? [4, 5] : [1, 2, 3];
  const requestedPhase = Number(params.get("phase"));
  state.activePhaseId = tab === "study" && phases.includes(requestedPhase) ? requestedPhase : phases[0];
  state.focusedLesson = null;
  state.routeNotice = "";
  if (tab === "study" && requestedId) {
    if (target) {
      const resume = rememberedLesson(term);
      return openLesson(target, resume?.lesson.id === target.id ? resume.mode : "beginner", false);
    }
    state.routeNotice = "This lesson link is unavailable for this term. Choose a lesson from the course outline.";
  }
  return setActiveTab(tab, focus, "", false);
}

function setActiveTab(tab, focusContent = false, sectionId = "", writeHistory = true) {
  if (!state.overview) return Promise.resolve();
  const course = state.courseCode;
  const lesson = state.focusedLesson;
  state.activeTab = tab;
  const term = tab === "exam" ? state.examTerm : state.studyTerm;
  if (writeHistory) {
    const url = courseRoute(tab, term, tab === "study" ? lesson?.id : "", tab === "study" && !lesson ? state.activePhaseId : null);
    if (url.href !== window.location.href) history.pushState(null, "", url);
  }
  document.querySelectorAll("[data-ws-tab]").forEach((btn) => {
    const on = btn.getAttribute("data-ws-tab") === tab;
    btn.classList.toggle("is-active", on);
    if (on) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  return renderActiveTab().then(() => {
    if (focusContent && state.activeTab === tab && course === state.courseCode && lesson === state.focusedLesson) {
      if (tab === "search") {
        document.getElementById("wsCourseSearch")?.focus();
        return;
      }
      const section = sectionId && document.getElementById(sectionId);
      if (section) {
        section.focus({ preventScroll: true });
        section.scrollIntoView({ block: "start", behavior: "instant" });
      } else {
        mainEl.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  });
}

document.querySelectorAll("[data-ws-tab]").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.getAttribute("data-ws-tab"), true));
});

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("course")?.trim().toUpperCase() || state.initialCourse;
  if (!state.entitledCourses.includes(code)) return;
  if (code !== state.courseCode) selectCourse(code, params);
  else if (state.overview) applyRoute(params, true);
});

async function renderActiveTab() {
  if (!state.overview) return;
  closeInlineHint();
  const view = ++state.viewRequest;
  try {
    if (state.activeTab === "paths") {
      renderPathsTab();
    } else if (state.activeTab === "study") {
      await ensurePhaseLoaded(state.activePhaseId, !state.focusedLesson);
      if (view === state.viewRequest) {
        renderStudyPlanTab();
        if (state.focusedLesson && document.getElementById(`wsLessonSection${state.focusedLesson.sectionIndex}`)) {
          rememberLesson(state.focusedLesson);
        }
      }
    } else if (state.activeTab === "mindmap") {
      mainEl.innerHTML = '<p class="ws-paths" role="status">Loading mind map…</p>';
      await ensureMindmapLoaded();
      if (view === state.viewRequest) renderMindmapTab();
    } else if (state.activeTab === "exam") {
      renderExamTab();
    } else if (state.activeTab === "glossary") {
      renderGlossaryTab();
    } else if (state.activeTab === "search") {
      renderCourseSearch();
    }
  } catch (error) {
    if (view !== state.viewRequest) return;
    mainEl.innerHTML = `<section class="ws-paths" role="alert"><h1>Could not load this section</h1><p>${esc(error.message)}</p><button type="button" class="vp-btn vp-btn-ghost" id="wsRetry">Try again</button></section>`;
    document.getElementById("wsRetry")?.addEventListener("click", renderActiveTab);
  }
}

function plannerKey() {
  return `vu_study_plan:${state.userInfo.email}:${state.courseCode}`;
}

function loadPlanner() {
  try {
    return JSON.parse(localStorage.getItem(plannerKey())) || null;
  } catch (_) {
    return null;
  }
}

function savePlanner() {
  try {
    localStorage.setItem(plannerKey(), JSON.stringify(state.planner));
    return true;
  } catch (_) {
    return false;
  }
}

function openPlanPhase(term, phaseId, mode, lessonSection) {
  const target = lessonOutline(term).find((lesson) => lesson.phaseId === phaseId && String(lesson.sectionIndex) === lessonSection);
  if (target) return openLesson(target, mode);
  state.focusedLesson = null;
  state.routeNotice = "";
  state.studyTerm = term;
  state.activePhaseId = phaseId;
  state.lessonMode = mode;
  setActiveTab("study", true, lessonSection === undefined ? "" : `wsLessonSection${lessonSection}`);
}

function renderCourseSearch() {
  const term = state.studyTerm;
  mainEl.innerHTML = `
    <section class="ws-paths">
      <header class="ws-path-header">
        <p class="ws-course-label">${esc(state.courseCode)} · ${term === "final" ? "Final" : "Midterm"}</p>
        <h1>Search course</h1>
      </header>
      <div class="ws-planner">
        <label for="wsCourseSearch">Lesson or glossary term</label>
        <input type="search" id="wsCourseSearch" value="${esc(state.courseQuery)}" placeholder="Search by topic or abbreviation" autocomplete="off" />
        <p id="wsSearchCount" role="status"></p>
        <div id="wsSearchResults"></div>
      </div>
    </section>`;
  const input = document.getElementById("wsCourseSearch");
  const results = document.getElementById("wsSearchResults");
  const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  function updateResults() {
    state.courseQuery = input.value;
    const query = normalize(input.value);
    document.getElementById("wsSearchCount").textContent = "";
    if (!query) {
      results.replaceChildren();
      return;
    }
    const matches = (value) => {
      const item = normalize(value);
      return query.length <= 3 ? item.split(" ").includes(query) : query.split(" ").every((word) => item.includes(word));
    };
    const lessons = lessonOutline(term).filter((lesson) => [lesson.title, ...lesson.aliases].some(matches));
    const glossary = (state.overview.glossary || []).filter((item) =>
      (!item.termScope || item.termScope === "all" || item.termScope === term) &&
      [item.abbr, item.term].some(matches)).sort((first, second) =>
      Number(normalize(second.abbr) === query) - Number(normalize(first.abbr) === query));
    document.getElementById("wsSearchCount").textContent = `${lessons.length + glossary.length} results`;
    results.innerHTML = `
      ${lessons.length ? `<h2>Lessons</h2><ul>${lessons.map((lesson) =>
        `<li><a href="${esc(courseRoute("study", term, lesson.id).href)}" data-lesson-link="${esc(lesson.id)}">${esc(lesson.title)}</a> <span>${esc(lesson.chapter)}</span></li>`).join("")}</ul>` : ""}
      ${glossary.length ? `<h2>Glossary</h2><dl>${glossary.map((item) =>
        `<dt>${esc(item.abbr)} · ${esc(item.term)}</dt><dd>${esc(item.definition)}</dd>`).join("")}</dl>` : ""}
      ${!lessons.length && !glossary.length ? '<p>Try a different term, or <button type="button" class="ws-topic-link" id="wsBrowseFromSearch">browse lessons</button>.</p>' : ""}
    `;
    bindLessonLinks(results);
    document.getElementById("wsBrowseFromSearch")?.addEventListener("click", () => {
      state.focusedLesson = null;
      setActiveTab("study", true);
    });
  }
  input.addEventListener("input", updateResults);
  updateResults();
}

function bindLessonLinks(parent = mainEl) {
  parent.querySelectorAll("[data-lesson-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const lesson = state.overview?.lessons.find((item) => item.id === link.dataset.lessonLink);
      if (!lesson) return;
      event.preventDefault();
      const saved = rememberedLesson(lesson.term);
      openLesson(lesson, saved?.lesson.id === lesson.id ? saved.mode : "beginner");
    });
  });
}

function reviewLessonLink(lesson) {
  return lesson ? `<p><a class="ws-topic-link" href="${esc(courseRoute("study", lesson.term, lesson.id).href)}" data-lesson-link="${esc(lesson.id)}">Review lesson · ${esc(lesson.title)}</a></p>` : "";
}

function renderPathsTab() {
  const { meta, studyPlan } = state.overview;
  const plan = state.planner;
  const term = plan?.term ?? state.studyTerm;
  const weeks = Array.isArray(studyPlan?.[term]?.weeks) ? studyPlan[term].weeks : [];
  const schedule = plan ? buildStudyDays(weeks, plan.days, plan.minutes, plan.path) : [];
  const completed = new Set(Array.isArray(plan?.completed) ? plan.completed : []);
  const nextDay = schedule.find((day) => !completed.has(day.day))?.day;
  const chunks = Array.from({ length: Math.ceil(schedule.length / 7) }, (_, i) => schedule.slice(i * 7, i * 7 + 7));
  const chosen = paths.find((path) => path.id === plan?.path);
  const recommendation = paths.find((path) => path.id === recommendPath(plan?.days, plan?.goal));
  const resume = rememberedLesson(state.studyTerm);
  const nextLesson = resume?.lesson || lessonOutline(state.studyTerm)[0];

  mainEl.innerHTML = `
    <div class="ws-paths">
      <header class="ws-path-header">
        <p class="ws-course-label">${esc(meta?.code || state.courseCode)} · ${esc(meta?.title)}</p>
        <h1>Choose how to study</h1>
        ${nextLesson ? `<p class="ws-next-lesson"><a class="vp-btn vp-btn-primary" href="${esc(courseRoute("study", nextLesson.term, nextLesson.id).href)}" data-lesson-link="${esc(nextLesson.id)}">${resume ? "Continue studying" : "Start journey (no time limit)"}</a> <span>${esc(nextLesson.title)}</span></p>` : ""}
      </header>
      <div class="ws-path-options" aria-label="Study paths">
        ${paths.map((path) => `
          <button class="ws-path-option" type="button" data-path-choice="${path.id}">
            <strong>${path.title}</strong>
            <span>${path.description}</span>
          </button>`).join("")}
      </div>
      <section class="ws-planner" aria-labelledby="wsPlannerTitle">
        <header>
          <h2 id="wsPlannerTitle">Optional study goal</h2>
          <p>You can start studying immediately without any timer or deadline, or optionally set a goal below.</p>
        </header>
        <form id="wsPlannerForm">
          <label>Exam term
            <select name="term">
              <option value="midterm">Midterm</option>
              <option value="final" ${term === "final" ? "selected" : ""}>Final</option>
            </select>
          </label>
          <label>Study goal
            <select name="goal">
              <option value="open" ${!plan?.goal || plan?.goal === "open" ? "selected" : ""}>Master at my own pace (no time limit)</option>
              <option value="learn" ${plan?.goal === "learn" ? "selected" : ""}>Understand the material</option>
              <option value="practice" ${plan?.goal === "practice" ? "selected" : ""}>Practice for the exam</option>
            </select>
          </label>
          <label>Study days (optional)
            <input name="days" type="number" min="1" max="365" value="${esc(plan?.days ?? "")}" placeholder="No deadline" />
          </label>
          <label>Minutes per day (optional)
            <input name="minutes" type="number" min="15" max="720" value="${esc(plan?.minutes ?? "")}" placeholder="At your own pace" />
          </label>
          <label>Study path
            <select name="path">
              <option value="auto">Recommend a path</option>
              ${paths.map((path) => `<option value="${path.id}" ${plan?.choice === path.id ? "selected" : ""}>${path.title}</option>`).join("")}
            </select>
          </label>
          <button class="vp-btn vp-btn-primary" type="submit">${plan ? "Update plan" : "Create plan"}</button>
        </form>
        <p id="wsPlannerNotice" role="status"></p>
      </section>
      ${chosen ? `
        <section class="ws-schedule" aria-labelledby="wsScheduleTitle">
          <header class="ws-schedule-header">
            <div>
              <p class="ws-course-label">${term === "final" ? "Final" : "Midterm"} · ${esc(plan.minutes)} min a day</p>
              <h2 id="wsScheduleTitle" tabindex="-1">${chosen.title}</h2>
            </div>
            <button class="vp-btn vp-btn-ghost" type="button" id="wsGoPractice">Open exam practice</button>
          </header>
          ${chosen.id === "sprint" ? "<p>This plan prioritizes review. Use Guided study when you have time to build full coverage.</p>" : ""}
          ${plan.choice === "auto" ? `<p>Recommended for ${esc(plan.days)} available ${plan.days === 1 ? "day" : "days"} and your study priority.</p>` :
            chosen.id !== recommendation?.id ? `<p>The planner suggests ${esc(recommendation?.title)} for these settings. Your selection is still active.</p>` : ""}
          ${!chunks.length ? "<p>A schedule is unavailable for this term. You can still open practice or switch terms.</p>" : ""}
          ${chunks.length ? `<p id="wsScheduleProgress" aria-live="polite">${completed.size} / ${schedule.length} study days complete</p>` : ""}
          ${chunks.map((chunk, i) => `
            <details class="ws-schedule-group" ${(nextDay ? chunk.some((day) => day.day === nextDay) : i === 0) ? "open" : ""}>
              <summary>${chunk.length === 1 ? `Day ${chunk[0].day}` : `Days ${chunk[0].day}–${chunk.at(-1).day}`}</summary>
              <ol start="${chunk[0].day}">
                ${chunk.map((day) => `
                  <li>
                    <details ${day.day === nextDay ? "open" : ""}>
                      <summary>${esc(day.task)}</summary>
                      ${day.objective ? `<p>${esc(day.objective)}</p>` : ""}
                      <ul class="ws-schedule-times">${day.steps.map(([time, action]) => `<li>${esc(time)} min · ${esc(action)}</li>`).join("")}</ul>
                      <ul class="ws-schedule-topics">
                        ${day.units.map((unit) => `
                          <li>
                            <strong>${esc(unit.title)}</strong>
                            <span>${esc(unit.lectureRange)}${unit.checkpoint ? ` · ${esc(unit.checkpoint)}` : ""}</span>
                            <button type="button" class="ws-topic-link" data-plan-phase="${esc(unit.phaseId)}" ${Number.isInteger(unit.lessonSection) ? `data-plan-section="${unit.lessonSection}"` : ""}>
                              ${Number.isInteger(unit.lessonSection) ? "Open topic" : `Open phase ${esc(unit.phaseId)} lessons`}
                            </button>
                          </li>`).join("")}
                      </ul>
                      <label class="ws-day-complete"><input type="checkbox" data-complete-day="${day.day}" ${completed.has(day.day) ? "checked" : ""} /> Mark day ${day.day} complete</label>
                    </details>
                  </li>`).join("")}
              </ol>
            </details>`).join("")}
        </section>` : ""}
    </div>`;

  const form = document.getElementById("wsPlannerForm");
  bindLessonLinks();
  mainEl.querySelectorAll("[data-path-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const path = button.dataset.pathChoice;
      if (path === "practice") {
        if (!state.examSession) {
          updateExamTerm(form.elements.term.value);
          state.examPhaseFilter = "all";
        }
        setActiveTab("exam", true);
        return;
      }
      form.elements.path.value = path;
      if (path === "sprint") form.elements.days.value = 1;
      form.elements.days.focus();
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const daysRaw = Number(values.get("days"));
    const minutesRaw = Number(values.get("minutes"));
    const days = daysRaw > 0 ? daysRaw : 35;
    const minutes = minutesRaw > 0 ? minutesRaw : 45;
    const goal = values.get("goal") || "open";
    const choice = values.get("path");
    const nextPlan = {
      term: values.get("term"),
      days,
      minutes,
      goal,
      choice,
      path: choice === "auto" ? recommendPath(days, goal) : choice
    };
    const samePlan = ["term", "days", "minutes", "path"].every((key) => plan?.[key] === nextPlan[key]);
    state.planner = { ...nextPlan, completed: samePlan ? [...completed] : [] };
    const saved = savePlanner();
    renderPathsTab();
    document.getElementById("wsPlannerNotice").textContent = saved ? "Plan saved on this device." : "Plan ready for this visit.";
    document.getElementById("wsScheduleTitle")?.focus();
  });
  mainEl.querySelectorAll("[data-complete-day]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const day = Number(checkbox.dataset.completeDay);
      if (checkbox.checked) completed.add(day);
      else completed.delete(day);
      state.planner.completed = [...completed];
      savePlanner();
      document.getElementById("wsScheduleProgress").textContent = `${completed.size} / ${schedule.length} study days complete`;
    });
  });
  mainEl.querySelectorAll("[data-plan-phase]").forEach((button) => {
    button.addEventListener("click", () => {
      openPlanPhase(term, Number(button.dataset.planPhase), chosen.id === "guided" ? "core" : chosen.id, button.dataset.planSection);
    });
  });
  document.getElementById("wsGoPractice")?.addEventListener("click", () => {
    if (!state.examSession) {
      updateExamTerm(term);
      state.examPhaseFilter = "all";
      const drillMinutes = chosen.id === "sprint" ? schedule[0]?.steps.at(-1)[0] : plan.minutes;
      state.examMinutes = Math.min(50, drillMinutes ?? plan.minutes);
    }
    setActiveTab("exam", true);
  });
}

const lessonModes = [["beginner", "Beginner"], ["core", "In depth"], ["sprint", "Exam sprint"], ["practice", "Recall check"]];

function diagramImage(svg, alt) {
  if (typeof svg !== "string" || !/^\s*<svg[\s>]/i.test(svg)) return "";
  const source = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return `<img loading="lazy" src="${esc(source)}" alt="${esc(alt)}" />`;
}

function renderLearningGuide(guide, mode, sectionIndex, abbrMap) {
  if (!guide) return "";
  const rich = (text) => formatRichText(text, abbrMap, true);
  const list = (items, tag = "ul") => `<${tag}>${items.map((item) => `<li>${rich(item)}</li>`).join("")}</${tag}>`;
  const paragraphs = (items) => items.map((item) => `<p>${rich(item)}</p>`).join("");
  const example = guide.core.example;
  const content = {
    beginner: () => paragraphs([guide.beginner.summary]) + list(guide.beginner.steps, "ol"),
    core: () => paragraphs(guide.core.paragraphs) + `<h4>Worked example</h4><p>${rich(example.prompt)}</p>` +
      list(example.steps, "ol") + `<p><strong>${rich(example.answer)}</strong></p>`,
    sprint: () => list(guide.sprint.takeaways),
    practice: () => `<p>${rich(guide.practice.prompt)}</p>
      <details><summary>Show hint</summary><p>${rich(guide.practice.hint)}</p></details>
      <details><summary>Check answer</summary><p>${rich(guide.practice.answer)}</p>${list(guide.practice.steps, "ol")}</details>`
  };
  const diagram = (mode === "beginner" || mode === "core") && guide.diagram;
  return `
    <section class="ws-learning-guide" aria-labelledby="wsGuideTitle${sectionIndex}">
      <h4 id="wsGuideTitle${sectionIndex}">${esc(guide.title)}</h4>
      <div class="ws-lesson-modes" role="group" aria-label="Lesson depth">
        ${lessonModes.map(([id, label]) => `<button type="button" class="ws-chip-sm" data-lesson-mode="${id}" aria-pressed="${id === mode}">${label}</button>`).join("")}
      </div>
      <div class="ws-lesson-copy">${content[mode]()}</div>
      ${diagram ? `<figure class="ws-svg-frame">${diagramImage(diagram.svg, diagram.alt)}<figcaption class="ws-svg-caption">${esc(diagram.caption)}</figcaption></figure>` : ""}
      <p class="ws-guide-source">${esc(guide.source.title)} · ${esc(guide.source.sections.join(", "))} · PDF pages ${esc(guide.source.pdfPages.join(", "))}</p>
    </section>`;
}

/* ==================== TAB 1: STUDY PLAN + SHEET CUSTOMIZER + 20 MCQS + 5 SUBJECTIVES ==================== */
function renderStudyPlanTab() {
  closeInlineHint();
  const readingOptionsOpen = Boolean(mainEl.querySelector(".ws-reading-options[open]"));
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
  const abbrGlobal = buildAbbrMap(glossary, [], state.activePhaseId);
  const lessons = lessonOutline(state.studyTerm);
  const focused = state.focusedLesson;
  const lessonLinks = lessons.map((lesson) => `
    <a class="ws-topic-link" href="${esc(courseRoute("study", lesson.term, lesson.id).href)}" data-lesson-link="${esc(lesson.id)}" ${lesson.id === focused?.id ? 'aria-current="location"' : ""}>${esc(lesson.title)}</a>`).join("");

  const customizerHtml = `
    <div class="ws-customizer vp-glass" aria-label="Reading sheet customization">
      <div class="ws-cust-group">
        <span class="ws-cust-label">Notes</span>
        <button type="button" class="ws-chip-sm ${state.noteDepth === "detailed" ? "is-active" : ""}" data-note-depth="detailed">Deep Detailed</button>
        <button type="button" class="ws-chip-sm ${state.noteDepth === "summary" ? "is-active" : ""}" data-note-depth="summary">Complete Summary</button>
      </div>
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
      if (focused && sIdx !== focused.sectionIndex) return "";
      const secAbbr = buildAbbrMap(glossary, sec.termsUsed, state.activePhaseId);
      const ex = sec.workedExample;
      const ef = sec.examFocus;
      if (state.noteDepth === "summary") {
        return `
          <article class="ws-topic-card" id="wsLessonSection${sIdx}" tabindex="-1">
            <span class="vp-badge">Topic ${state.activePhaseId}.${sIdx + 1} · Complete Summary</span>
            <h3 style="font-size:1.35rem;margin-top:8px;">${esc(sec.heading)}</h3>
            ${sec.foundationNote ? `<div class="ws-hook-note"><strong>Core Concept:</strong> ${formatRichText(sec.foundationNote, secAbbr, true)}</div>` : ""}
            ${Array.isArray(sec.termsUsed) && sec.termsUsed.length ? `
              <div class="ws-terms-row">
                ${sec.termsUsed.map((t) => `<span class="ws-term-chip"><strong>${esc(t.abbr)}</strong> (${esc(t.full)}): ${esc(t.plainMeaning)}</span>`).join("")}
              </div>
            ` : ""}
            ${Array.isArray(sec.keyPoints) && sec.keyPoints.length ? `
              <div style="margin:12px 0;">
                <strong style="font-size:0.9rem;text-transform:uppercase;letter-spacing:0.03em;" class="mono">All Key Points &amp; Rules</strong>
                <ul style="margin:6px 0 0;padding-left:20px;display:grid;gap:6px;">
                  ${sec.keyPoints.map((kp) => `<li>${formatRichText(kp, secAbbr)}</li>`).join("")}
                </ul>
              </div>
            ` : ""}
            ${ex && ex.takeaway ? `<p style="margin:10px 0;font-size:0.92rem;"><strong>Worked Example Takeaway:</strong> ${formatRichText(ex.takeaway, secAbbr)}</p>` : ""}
            ${ef ? `<p style="margin:8px 0 0;font-size:0.9rem;color:var(--accent);"><strong>Exam Focus:</strong> ${formatRichText(typeof ef === "string" ? ef : (ef.mcqTrap || ef.subjectiveTip || ""), secAbbr)}</p>` : ""}
          </article>
        `;
      }
      return `
        <article class="ws-topic-card" id="wsLessonSection${sIdx}" tabindex="-1">
          <span class="vp-badge">Topic ${state.activePhaseId}.${sIdx + 1}</span>
          <h3 style="font-size:1.4rem;margin-top:8px;">${esc(sec.heading)}</h3>
          ${renderLearningGuide(sec.learningGuide, state.lessonMode, sIdx, secAbbr)}
          ${focused ? `<button type="button" id="wsShowPhasePractice" class="vp-btn vp-btn-ghost">Open phase practice</button>` : ""}
          ${focused ? `<details class="ws-reading-options" ${state.lessonMode === "core" ? "open" : ""}><summary>Full topic notes</summary>` : ""}
          ${sec.foundationNote ? `<div class="ws-hook-note"><strong>Why it matters:</strong> ${formatRichText(sec.foundationNote, secAbbr, Boolean(focused))}</div>` : ""}
          <div>${formatRichText(sec.explanation, secAbbr, Boolean(focused))}</div>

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
              ${diagramImage(sec.visual.content, sec.visual.alt || sec.visual.caption || sec.heading)}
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
          ${focused ? "</details>" : ""}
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
    <section class="ws-step-divider" id="wsPhasePractice" tabindex="-1">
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
        const lesson = rev && lessons.find((item) => item.practiceQuestionIds?.includes(q.id));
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
                return `<button type="button" class="${cls}" ${styleSelected} aria-pressed="${chosen === oi}" data-prac-q="${esc(q.id)}" data-prac-o="${oi}"><span class="mono">${String.fromCharCode(65 + oi)}.</span><span>${formatRichText(opt, abbrGlobal)}</span></button>`;
              }).join("")}
            </div>
            ${rev ? `<div class="vp-sample-feedback"><strong>${rev.ok ? "Correct!" : "Explanation:"}</strong> ${formatRichText(rev.explanation, abbrGlobal)}</div>` : ""}
            ${reviewLessonLink(lesson)}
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
    ${state.routeNotice ? `<p class="ws-route-notice" role="status">${esc(state.routeNotice)}</p>` : ""}
    <div class="ws-grid-layout">
      <aside class="ws-sidebar vp-glass">
        <div class="ws-term-bar" role="group" aria-label="Exam Term">
          <button type="button" class="ws-term-btn ${state.studyTerm === "midterm" ? "is-active" : ""}" data-study-term="midterm">Midterm (1–3)</button>
          <button type="button" class="ws-term-btn ${state.studyTerm === "final" ? "is-active" : ""}" data-study-term="final">Final (4–5)</button>
        </div>
        ${lessonLinks ? `<nav class="ws-lesson-outline" aria-label="Reviewed lessons">${lessonLinks}</nav>` : ""}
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
        <details class="ws-reading-options" ${readingOptionsOpen ? "open" : ""}><summary>Reading settings</summary>${customizerHtml}</details>
        <div class="ws-paper" data-width="${state.sheet.width}" data-size="${state.sheet.size}" data-tint="${state.sheet.tint}" data-leading="${state.sheet.leading}">
          ${learnHtml}
          ${focused ? "" : practiceHtml}
        </div>
      </div>
    </div>
  `;
  bindLessonLinks();
  document.getElementById("wsShowPhasePractice")?.addEventListener("click", () => {
    state.focusedLesson = null;
    setActiveTab("study", true, "wsPhasePractice");
  });

  mainEl.querySelectorAll("[data-lesson-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const sectionId = button.closest(".ws-topic-card").id;
      state.lessonMode = button.dataset.lessonMode;
      if (focused) rememberLesson(focused);
      renderStudyPlanTab();
      document.getElementById(sectionId)?.querySelector(`[data-lesson-mode="${state.lessonMode}"]`)?.focus();
    });
  });

  // Wire Sidebar Term & Phase switches
  mainEl.querySelectorAll("[data-study-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.studyTerm = btn.getAttribute("data-study-term");
      state.activePhaseId = state.studyTerm === "final" ? 4 : 1;
      state.focusedLesson = null;
      state.routeNotice = "";
      setActiveTab("study", true);
    });
  });

  mainEl.querySelectorAll("[data-select-phase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activePhaseId = Number(btn.getAttribute("data-select-phase"));
      state.focusedLesson = null;
      state.routeNotice = "";
      setActiveTab("study", true);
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
  document.querySelectorAll("[data-note-depth]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.noteDepth = btn.dataset.noteDepth === "summary" ? "summary" : "detailed";
      renderStudyPlanTab();
    });
  });
  applySheetKey("data-sheet-size", "size");
  applySheetKey("data-sheet-tint", "tint");
  applySheetKey("data-sheet-leading", "leading");

  // Wire Phase Order Toggle (By-Topic vs Random)
  mainEl.querySelectorAll("[data-prac-order]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.practiceOrder = btn.getAttribute("data-prac-order");
      setActiveTab("study");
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
      restoreAnswerFocus("prac", qid, oi);
    });
  });

  // Grade Phase 20-MCQ Drill on Server
  document.getElementById("wsGradePhaseDrillBtn")?.addEventListener("click", async () => {
    const view = state.viewRequest;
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
      if (view === state.viewRequest) renderStudyPlanTab();
    } catch (err) {
      if (view === state.viewRequest) alert(err.message || "Could not grade phase check.");
    }
  });

  // Wire Phase Complete Buttons
  const toggleComplete = async () => {
    const view = state.viewRequest;
    const nextDone = !getPhaseCompleted(state.courseCode, state.activePhaseId);
    try {
      const res = await callBackend("saveStudyProgress", {
        courseCode: state.courseCode,
        phaseId: state.activePhaseId,
        completed: nextDone
      });
      if (res && res.progress) state.progress = res.progress;
      updateProgressPill();
      if (view === state.viewRequest) renderStudyPlanTab();
    } catch (err) {
      if (view === state.viewRequest) alert(err.message || "Could not update phase progress.");
    }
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
          <input type="search" class="vp-search-input" id="mmSearchInput" aria-label="Highlight mind map concepts" style="min-width:210px;padding:7px 12px;" value="${esc(state.mmQuery)}" placeholder="Highlight concept..." />
        </div>

        <div style="display:flex;gap:6px;align-items:center;">
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomOut" aria-label="Zoom out">-</button>
          <span class="mono" style="min-width:52px;text-align:center;font-size:0.84rem;" id="mmZoomReadout">${Math.round(state.mmZoom * 100)}%</span>
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomIn" aria-label="Zoom in">+</button>
          <button type="button" class="vp-btn vp-btn-ghost vp-btn-sm" id="mmZoomFit" aria-label="Fit mind map to view">Fit</button>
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
                        <button type="button" class="mm-detail-btn${hit ? " is-highlighted" : ""}" data-mm-fact='${esc(JSON.stringify(dt))}'>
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
    const query = state.mmQuery.trim().toLowerCase();
    mainEl.querySelectorAll("[data-mm-fact]").forEach((fact) => {
      fact.classList.toggle("is-highlighted", Boolean(query && fact.textContent.toLowerCase().includes(query)));
    });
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
function updateExamTerm(term) {
  if (term !== state.examTerm) state.examPhaseFilter = "all";
  state.examTerm = term;
}

function restoreAnswerFocus(scope, id, option) {
  mainEl.querySelector(`[data-${scope}-q="${CSS.escape(id)}"][data-${scope}-o="${option}"]`)?.focus({ preventScroll: true });
}

function renderExamTab() {
  const glossary = (state.overview && state.overview.glossary) || [];
  const abbrGlobal = buildAbbrMap(glossary, []);

  // View 3: Graded Server Result
  if (state.examResult) {
    const res = state.examResult;
    const missedCount = (res.review || []).filter((item) => !item.ok).length;
    const shownReview = state.examReviewFilter === "missed" ? (res.review || []).filter((item) => !item.ok) : (res.review || []);
    const topics = Object.values(res.byTopic || {});
    const qLookup = new Map((state.examSession?.questions || []).map((q) => [q.id, q]));
    const lessons = lessonOutline(state.examTerm);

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

        ${state.examWorkedQuestions.length ? `
          <details class="ws-subj-card" style="margin-bottom:20px;">
            <summary>${state.examWorkedQuestions.length} worked written questions from this term</summary>
            ${state.examWorkedQuestions.map((s) => `
              <details class="ws-subj-card" style="margin-top:12px;">
                <summary>${esc(s.q)}</summary>
                <ol>${(s.steps || []).map((step) => `<li>${formatRichText(step, abbrGlobal)}</li>`).join("")}</ol>
                <p><strong>Answer</strong> ${formatRichText(s.finalAnswer, abbrGlobal)}</p>
              </details>
            `).join("")}
          </details>` : ""}

        <div class="vp-term-switch" style="margin-bottom:16px;" role="group" aria-label="Review questions">
          <button type="button" class="vp-term-btn ${state.examReviewFilter === "missed" ? "is-active" : ""}" data-ex-review="missed">Missed (${missedCount})</button>
          <button type="button" class="vp-term-btn ${state.examReviewFilter === "all" ? "is-active" : ""}" data-ex-review="all">All (${res.total})</button>
        </div>
        ${shownReview.length ? `<div style="display:grid;gap:12px;">
          ${shownReview.map((r) => {
            const i = (res.review || []).indexOf(r);
            const orig = qLookup.get(r.id);
            const lesson = lessons.find((item) => item.practiceQuestionIds?.includes(r.id));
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
                ${reviewLessonLink(lesson)}
              </div>
            `;
          }).join("")}
        </div>` : `<p style="color:var(--ink-muted);">No missed questions in this session.</p>`}
      </div>
    `;
    bindLessonLinks();
    mainEl.querySelectorAll("[data-ex-review]").forEach((button) => button.addEventListener("click", () => {
      state.examReviewFilter = button.dataset.exReview;
      renderExamTab();
    }));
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
            <span style="margin-left:12px;font-size:0.86rem;color:var(--ink-muted);" id="exAnsweredCount">${answeredCount} / ${sess.questions.length} answered · Order: ${esc(sess.order)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="mono" id="exCountdownClock" style="font-size:1.18rem;font-weight:700;color:${state.examTimed && state.examSecondsLeft <= 60 ? "var(--rose)" : "var(--ink-primary)"};">
              ${state.examTimed ? `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}` : "Untimed"}
            </span>
            <button type="button" class="vp-btn vp-btn-primary vp-btn-sm" id="exSubmitNowBtn">Submit &amp; Grade</button>
          </div>
        </div>

        ${sess.questions.map((q, idx) => {
          const chosen = state.examAnswers[q.id];
          return `
            <div class="ws-practice-q">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span class="mono" style="font-size:0.78rem;color:var(--accent);font-weight:700;">Question ${idx + 1} of ${sess.questions.length} · ${esc(q.topic)}</span>
              </div>
              <p style="margin:0 0 10px;font-weight:600;">${formatRichText(q.q, abbrGlobal)}</p>
              <div class="vp-sample-opts">
                ${q.o.map((opt, oi) => `
                  <button type="button" class="vp-sample-opt" style="${chosen === oi ? "border-color:var(--accent);background:var(--accent-soft);font-weight:600;" : ""}" aria-pressed="${chosen === oi}" data-ex-q="${esc(q.id)}" data-ex-o="${oi}">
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
        const id = btn.getAttribute("data-ex-q");
        const option = Number(btn.getAttribute("data-ex-o"));
        state.examAnswers[id] = option;
        btn.closest(".vp-sample-opts")?.querySelectorAll("[data-ex-q]").forEach((choice) => {
          const selected = Number(choice.getAttribute("data-ex-o")) === option;
          choice.setAttribute("aria-pressed", String(selected));
          choice.style.borderColor = selected ? "var(--accent)" : "";
          choice.style.background = selected ? "var(--accent-soft)" : "";
          choice.style.fontWeight = selected ? "600" : "";
        });
        const progress = document.getElementById("exAnsweredCount");
        if (progress) progress.textContent = `${Object.keys(state.examAnswers).length} / ${sess.questions.length} answered · Order: ${sess.order}`;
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

  // View 1: Exam practice configuration
  const pct = Math.round(((state.examMinutes - 1) / 49) * 100);
  const phaseChoices = state.examTerm === "final" ? [4, 5] : state.courseCode === "CS401" ? [1, 2, 3, 4, 5] : [1, 2, 3];

  mainEl.innerHTML = `
    <div class="vp-panel vp-glass" style="max-width:780px;margin:0 auto;">
      <span class="vp-badge">Exam Simulator · Server-Graded</span>
      <h2 style="font-size:1.85rem;margin:10px 0 8px;">${esc(state.courseCode)} Practice &amp; Timed Mock Exam</h2>
      <div class="vp-field">
        <label>Term</label>
        <div class="ws-term-bar">
          <button type="button" class="ws-term-btn ${state.examTerm === "midterm" ? "is-active" : ""}" data-ex-term="midterm">Midterm</button>
          <button type="button" class="ws-term-btn ${state.examTerm === "final" ? "is-active" : ""}" data-ex-term="final">Final</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:14px;" class="ex-config-row">
        <div class="vp-field">
          <label for="exOrderSel">Question order</label>
          <select class="vp-input" id="exOrderSel">
            <option value="topic" ${state.examOrder === "topic" ? "selected" : ""}>By Topic / In-Phase Sequence</option>
            <option value="random" ${state.examOrder === "random" ? "selected" : ""}>Random Shuffle</option>
          </select>
        </div>
        <div class="vp-field">
          <label for="exPhaseSel">Custom practice phase</label>
          <select class="vp-input" id="exPhaseSel">
            <option value="all" ${state.examPhaseFilter === "all" ? "selected" : ""}>Full ${state.examTerm} bank</option>
            ${phaseChoices.map((p) => `<option value="${p}" ${String(state.examPhaseFilter) === String(p) ? "selected" : ""}>${state.courseCode === "CS401" && state.examTerm === "midterm" && p >= 4 ? p === 4 ? "Stack and subroutines" : "Display and strings" : `Phase ${p}`}</option>`).join("")}
          </select>
        </div>
        <div class="vp-field">
          <label for="exCountSel">Custom question count</label>
          <select class="vp-input" id="exCountSel">
            ${["10", "20", "40", "all"].map((c) => `<option value="${c}" ${state.examCount === c ? "selected" : ""}>${c === "all" ? "Full Term Bank" : `${c} Questions`}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="vp-field" style="margin-top:18px;">
        <label for="exTimedCheck" style="display:flex;align-items:center;gap:10px;cursor:pointer;">
          <input type="checkbox" id="exTimedCheck" ${state.examTimed ? "checked" : ""} /> Timed practice
        </label>
        <p style="font-size:0.85rem;color:var(--ink-muted);margin:6px 0 0;">For a full question bank, untimed practice lets you work through every question at your own pace. Choose a shorter set for a timed drill.</p>
      </div>

      <div class="ex-slider-card" id="exTimerConfig" style="${state.examTimed ? "" : "display:none;"}">
        <div class="ex-slider-head">
          <div>
            <strong>Time limit</strong>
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

      <button type="button" class="vp-btn vp-btn-primary" id="exStartBtn" style="width:100%;">Start practice</button>
    </div>
  `;

  mainEl.querySelectorAll("[data-ex-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      updateExamTerm(btn.getAttribute("data-ex-term"));
      state.examPhaseFilter = "all";
      state.studyTerm = state.examTerm;
      if (state.focusedLesson?.term !== state.studyTerm) {
        state.focusedLesson = null;
        state.activePhaseId = state.studyTerm === "final" ? 4 : 1;
      }
      setActiveTab("exam");
    });
  });

  document.getElementById("exOrderSel")?.addEventListener("change", (e) => { state.examOrder = e.target.value; });
  document.getElementById("exPhaseSel")?.addEventListener("change", (e) => { state.examPhaseFilter = e.target.value; });
  document.getElementById("exCountSel")?.addEventListener("change", (e) => { state.examCount = e.target.value; });
  document.getElementById("exTimedCheck")?.addEventListener("change", (e) => {
    state.examTimed = e.target.checked;
    const timerConfig = document.getElementById("exTimerConfig");
    if (timerConfig) timerConfig.style.display = state.examTimed ? "" : "none";
  });

  const slider = document.getElementById("exTimerSlider");
  const readout = document.getElementById("exSliderReadout");
  const startBtn = document.getElementById("exStartBtn");
  slider?.addEventListener("input", () => {
    const val = Math.max(1, Math.min(50, Number(slider.value)));
    state.examMinutes = val;
    const p = Math.round(((val - 1) / 49) * 100);
    slider.style.setProperty("--pct", `${p}%`);
    if (readout) readout.textContent = `${String(val).padStart(2, "0")}:00`;
  });

  const startExam = async (button) => {
    const view = state.viewRequest;
    const minutes = state.examMinutes;
    if (state.examStarting) return;
    state.examStarting = true;
    button.disabled = true;
    try {
      const payload = {
        courseCode: state.courseCode,
        term: state.examTerm,
        order: state.examOrder
      };
      if (state.examPhaseFilter !== "all") payload.phaseId = Number(state.examPhaseFilter);
      if (state.examCount !== "all") payload.count = Number(state.examCount);

      const session = await callBackend("getExamSession", payload);
      if (view !== state.viewRequest) return;
      state.examSession = session;
      state.examAnswers = {};
      state.examResult = null;
      state.examReviewFilter = "missed";
      state.examSecondsLeft = state.examTimed ? minutes * 60 : 0;
      clearExamTimer();
      if (state.examTimed) {
        const deadline = Date.now() + state.examSecondsLeft * 1000;
        state.examTimerHandle = setInterval(() => {
        state.examSecondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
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
      }
      renderExamTab();
    } catch (err) {
      if (view === state.viewRequest) alert(err.message || "Could not start exam session.");
    } finally {
      state.examStarting = false;
      button.disabled = false;
    }
  };
  startBtn?.addEventListener("click", (event) => startExam(event.currentTarget));
}

async function submitActiveExam() {
  const session = state.examSession;
  if (!session || state.examSubmitting === session || state.examResult) return;
  state.examSubmitting = session;
  clearExamTimer();
  const payloadAns = {};
  session.questions.forEach((q) => {
    payloadAns[q.id] = state.examAnswers[q.id] !== undefined ? state.examAnswers[q.id] : null;
  });
  try {
    const result = await callBackend("gradeExamAttempt", {
      courseCode: session.courseCode,
      term: session.term,
      sessionId: session.sessionId,
      answers: payloadAns
    });
    if (state.examSession !== session) return;
    state.examResult = result;
      if (session.courseCode === "CS401" && !session.phaseId) {
        try {
          const worked = await callBackend("getPhasePractice", {
            courseCode: session.courseCode,
            term: session.term,
            order: session.order
          });
          state.examWorkedQuestions = worked.subjectives || [];
        } catch (_) {
          state.examWorkedQuestions = [];
        }
      }
      if (state.examSession !== session) return;
    if (state.activeTab === "exam") renderExamTab();
  } catch (err) {
    if (state.examSession === session) alert(err.message || "Failed to grade exam attempt.");
  } finally {
    if (state.examSubmitting === session) state.examSubmitting = null;
  }
}

/* ==================== TAB 4: GLOSSARY & OFFICIAL SOURCES ==================== */
function renderGlossaryTab() {
  const glossary = (state.overview && state.overview.glossary) || [];
  const sources = (state.overview && state.overview.sources) || {};
  const safeSources = (items) => Array.isArray(items)
    ? items.filter((item) => /^https?:\/\//i.test(item?.url || ""))
    : [];
  function matchingItems() {
    const q = state.glossQuery.trim().toLowerCase();
    return glossary.filter((g) => {
      const term = String(g.termScope || "midterm").toLowerCase();
      if (state.glossTerm !== "all" && term !== "all" && term !== state.glossTerm) return false;
      return [g.term, g.abbr, g.definition].some((value) => String(value || "").toLowerCase().includes(q));
    });
  }

  function renderItems(items) {
    if (!items.length) return "<p>No matching terms.</p>";
    return items.map((g) => `
      <article style="padding:14px;border-radius:12px;background:var(--bg-paper-white);border:1px solid var(--border-hairline);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
          <span class="mono" style="font-size:0.74rem;color:var(--accent);font-weight:700;">Phase ${esc(g.phase || 1)} · ${esc((g.termScope || "midterm").toUpperCase())}</span>
          ${g.abbr ? `<span class="vp-badge">${esc(g.abbr)}</span>` : ""}
        </div>
        <strong style="display:block;color:var(--ink-primary);margin-bottom:4px;">${esc(g.term)}</strong>
        <div style="font-size:0.88rem;color:var(--ink-muted);">${esc(g.definition)}</div>
      </article>
    `).join("");
  }
  const items = matchingItems();

  mainEl.innerHTML = `
    <div style="display:grid;gap:24px;">
      <section class="vp-panel vp-glass">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px;">
          <div>
            <span class="vp-badge">Acronyms &amp; Key Terms</span>
            <h2 style="font-size:1.65rem;margin-top:6px;">${esc(state.courseCode)} Glossary <span id="glMatchCount" aria-live="polite">(${items.length})</span></h2>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <div class="vp-term-switch" style="margin:0;">
              <button type="button" class="vp-term-btn ${state.glossTerm === "all" ? "is-active" : ""}" data-gl-term="all">All</button>
              <button type="button" class="vp-term-btn ${state.glossTerm === "midterm" ? "is-active" : ""}" data-gl-term="midterm">Midterm</button>
              <button type="button" class="vp-term-btn ${state.glossTerm === "final" ? "is-active" : ""}" data-gl-term="final">Final</button>
            </div>
            <input type="search" class="vp-search-input" id="glSearchInput" aria-label="Search glossary terms" style="min-width:220px;" value="${esc(state.glossQuery)}" placeholder="Search term or acronym..." />
          </div>
        </div>

        <div id="glResults" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px;">${renderItems(items)}</div>
      </section>

      <section class="vp-panel vp-glass">
        <span class="vp-badge vp-badge-emerald">Verified Official VU Links</span>
        <h2 style="font-size:1.5rem;margin:8px 0 12px;">VU OpenCourseWare Handouts &amp; Video Lectures</h2>
        ${safeSources(sources.handouts).map((h) => `
          <div style="margin-bottom:10px;"><a class="vp-btn vp-btn-ghost vp-btn-sm" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(h.title)} &#8599;</a></div>
        `).join("")}
        <div style="display:grid;gap:8px;margin-top:12px;">
          ${safeSources(sources.videoLectures).map((v) => `
            <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" style="padding:12px 14px;border-radius:11px;background:var(--bg-paper-white);border:1px solid var(--border-hairline);display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <span class="mono" style="font-size:0.78rem;color:var(--accent);font-weight:700;">${esc(v.lectureRange || v.range)} (${esc(v.term)})</span>
                <div style="font-weight:600;color:var(--ink-primary);">${esc(v.title)}</div>
              </div>
              <span class="mono">&#8599;</span>
            </a>
          `).join("")}
        </div>
        ${sources.pastPapersNote && !safeSources(sources.pastPapers).length ? `<p style="margin:14px 0 0;font-size:0.86rem;color:var(--ink-muted);">${esc(sources.pastPapersNote)}</p>` : ""}
      </section>
      ${safeSources(sources.pastPapers).length ? `
        <section class="vp-panel vp-glass">
          <h2 style="font-size:1.5rem;margin:0 0 12px;">Past papers and student recalls</h2>
          ${safeSources(sources.pastPapers).map((paper) => `
            <p><a href="${esc(paper.url)}" target="_blank" rel="noopener noreferrer">${esc(paper.title)} &#8599;</a><br>${esc(paper.description)}</p>
          `).join("")}
          <p style="margin-bottom:0;color:var(--ink-muted);">${esc(sources.pastPapersNote || "")}</p>
        </section>` : ""}
    </div>
  `;

  mainEl.querySelectorAll("[data-gl-term]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.glossTerm = btn.getAttribute("data-gl-term");
      renderGlossaryTab();
      mainEl.querySelector(`[data-gl-term="${state.glossTerm}"]`)?.focus();
    });
  });

  document.getElementById("glSearchInput")?.addEventListener("input", (e) => {
    state.glossQuery = e.target.value || "";
    const matches = matchingItems();
    document.getElementById("glResults").innerHTML = renderItems(matches);
    document.getElementById("glMatchCount").textContent = `(${matches.length})`;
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
        signInHref(),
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
        : dash.paymentStatus === "under_review"
          ? "Your enrollment is under payment review. Course access is paused until the review is complete."
        : "Your account does not have an active semester course enrollment yet.";
      renderGateMessage(dash.paymentStatus === "under_review" ? "Payment Review" : "Enrollment Required", msg, dash.paymentStatus === "under_review" ? "/login" : "/checkout", dash.paymentStatus === "under_review" ? "Back to account" : "Choose Courses");
      return;
    }

    courseSelectEl.innerHTML = state.entitledCourses
      .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
      .join("");
    courseSelectEl.addEventListener("change", (e) => {
      const url = courseRoute("paths", state.studyTerm);
      url.searchParams.set("course", e.target.value);
      history.pushState(null, "", url);
      selectCourse(e.target.value, url.searchParams);
    });

    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get("course")?.trim().toUpperCase();
    let savedCode;
    try { savedCode = localStorage.getItem(LAST_COURSE_KEY); } catch (_) {}
    if (urlCode && !state.entitledCourses.includes(urlCode) && params.has("lesson")) {
      renderGateMessage("Course Access Required", "This lesson is unavailable for your current enrollment.", "/checkout", "View enrollment");
      return;
    }
    const initial = [urlCode, savedCode, state.entitledCourses[0]]
      .map((c) => (c ? String(c).toUpperCase().trim() : ""))
      .find((c) => state.entitledCourses.includes(c)) || state.entitledCourses[0];

    state.initialCourse = initial;
    await selectCourse(initial, params);
  } catch (err) {
    if (courseSelectEl) courseSelectEl.innerHTML = `<option value="">Sign in required</option>`;
    renderGateMessage("Sign In to Open Workspace", err.message || "Please sign in with your enrolled VU account.", signInHref(), "Go to Sign In");
  }
}

bootstrapWorkspace();
