/**
 * VU PrepHub — Authenticated Course Content, Guided Phase Practice & Server-Graded Exam APIs
 *
 * Shared pure helpers (`stripExamAnswers`, `orderQuestions`, `selectPhasePractice`,
 * `buildExamSessionPayload`, `gradeAnswersAgainstBank`) are consumed identically by both
 * Firebase Cloud Functions (`functions/index.js`) and the local loopback mirror
 * (`pipeline/dev-api-server.js`) so local and production contracts never drift.
 *
 * Security Guarantees:
 *  1. Every paid endpoint enforces `requireCourseAccess(db, req.auth, courseCode)`.
 *  2. Answer keys (`a`) and explanations (`e`) NEVER leave the server before submission
 *     (`stripExamAnswers` removes them on both `getPhasePractice` and `getExamSession`).
 *  3. Term practice follows the exam scope independently of the order of study phases.
 *  4. Server-side grading computes authoritative score, percentage, per-topic breakdown,
 *     and full conceptual review strictly against `questionBanks/{CODE}`.
 */
const crypto = require("crypto");
const { plainQuestionOption } = require("./question-options");
const {
  HttpsError,
  resolveUserAccess,
  requireCourseAccess
} = require("./auth-guard");

const ALLOWED_TERMS = new Set(["midterm", "final"]);

function normalizeOrderMode(mode) {
  const s = String(mode || "topic").trim().toLowerCase();
  if (s === "random" || s === "shuffle") return "random";
  if (s === "topic" || s === "sequence" || s === "in-phase") return "topic";
  throw new HttpsError("invalid-argument", 'order must be "topic" or "random".');
}

function normalizePhaseId(phaseId) {
  const pid = Number(phaseId);
  if (!Number.isInteger(pid) || pid < 1 || pid > 5) {
    throw new HttpsError("invalid-argument", "phaseId must be an integer between 1 and 5.");
  }
  return pid;
}

function normalizeTerm(term) {
  const t = String(term || "midterm").trim().toLowerCase();
  if (!ALLOWED_TERMS.has(t)) {
    throw new HttpsError("invalid-argument", 'term must be "midterm" or "final".');
  }
  return t;
}

function inferTermFromPhase(phase) {
  return Number(phase) <= 3 ? "midterm" : "final";
}

function isInExamTerm(question, term) {
  if (!question) return false;
  const studyTerm = String(question.term || inferTermFromPhase(question.phase)).toLowerCase();
  return studyTerm === term || (term === "midterm" && question.midtermEligible === true);
}

/**
 * Strips answer key (`a`), explanation (`e`), and any non-whitelisted fields from MCQs
 * so exam questions sent to clients NEVER contain answers prior to submission.
 */
function stripExamAnswers(mcqs, examTerm) {
  if (!Array.isArray(mcqs)) return [];
  return mcqs.map((m) => {
    const phase = Number(m && m.phase) || 1;
    const term = m && m.term ? String(m.term).toLowerCase() : inferTermFromPhase(phase);
    return {
      id: String((m && m.id) || ""),
      term: examTerm || term,
      phase,
      topic: String((m && m.topic) || ""),
      topicOrder: Number((m && m.topicOrder) || 0),
      questionType: String((m && m.questionType) || "conceptual"),
      q: String((m && m.q) || ""),
      o: Array.isArray(m && m.o) ? m.o.map(plainQuestionOption) : []
    };
  });
}

/**
 * Orders a list of questions without mutating the source array:
 *  - mode === "topic": deterministic sort by (phase ASC, topicOrder ASC, id ASC)
 *  - mode === "random": unbiased Fisher-Yates shuffle
 */
function orderQuestions(items, mode = "topic", rng = Math.random) {
  const list = Array.isArray(items) ? items.slice() : [];
  const normalizedMode = normalizeOrderMode(mode);

  if (normalizedMode === "topic") {
    list.sort((a, b) => {
      const pDiff = (Number(a && a.phase) || 0) - (Number(b && b.phase) || 0);
      if (pDiff !== 0) return pDiff;
      const tDiff = (Number(a && a.topicOrder) || 0) - (Number(b && b.topicOrder) || 0);
      if (tDiff !== 0) return tDiff;
      return String((a && a.id) || "").localeCompare(String((b && b.id) || ""));
    });
    return list;
  }

  const randomFn = typeof rng === "function" ? rng : Math.random;
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

function formatWorkedQuestion(question, examTerm) {
  const phase = Number(question.phase || 1);
  return {
    id: String(question.id || ""),
    term: examTerm || String(question.term || inferTermFromPhase(phase)).toLowerCase(),
    phase,
    topic: String(question.topic || ""),
    topicOrder: Number(question.topicOrder || 0),
    questionType: String(question.questionType || "conceptual"),
    marks: Number(question.marks || 5),
    q: String(question.q || ""),
    given: String(question.given || ""),
    formulaOrRule: String(question.formulaOrRule || ""),
    steps: Array.isArray(question.steps) ? question.steps.map(String) : [],
    finalAnswer: String(question.finalAnswer || ""),
    examTip: String(question.examTip || "")
  };
}

/**
 * Selects guided Phase Practice bundle for a single phase (1..5):
 *  - 20 MCQs stripped of answer key (`a`) & explanation (`e`), ordered by "topic" or "random"
 *  - 5 full worked Subjectives/Numericals with step-by-step solutions for that phase
 */
function selectPhasePractice({
  mcqs,
  subjectives,
  phaseId,
  order = "topic",
  mcqCount = 20,
  subjectiveCount = 5,
  rng
}) {
  const pid = normalizePhaseId(phaseId);
  const normalizedOrder = normalizeOrderMode(order);

  const phaseMcqs = (Array.isArray(mcqs) ? mcqs : []).filter((m) => Number(m && m.phase) === pid);
  const phaseSubjs = (Array.isArray(subjectives) ? subjectives : []).filter((s) => Number(s && s.phase) === pid);

  const orderedMcqs = orderQuestions(phaseMcqs, normalizedOrder, rng);
  const orderedSubjs = orderQuestions(phaseSubjs, normalizedOrder, rng);

  const mcqLimit = Math.max(1, Math.min(Number(mcqCount) || 20, orderedMcqs.length || 20));
  const subjLimit = Math.max(1, Math.min(Number(subjectiveCount) || 5, orderedSubjs.length || 5));

  return {
    phaseId: pid,
    term: inferTermFromPhase(pid),
    order: normalizedOrder,
    mcqs: stripExamAnswers(orderedMcqs.slice(0, mcqLimit)),
    subjectives: orderedSubjs.slice(0, subjLimit).map((s) => formatWorkedQuestion(s)),
    totalAvailableMcqs: phaseMcqs.length,
    totalAvailableSubjectives: phaseSubjs.length
  };
}

/**
 * Builds an exam session for one term and optional phase,
 * ordered by "topic" or "random", with all answer keys (`a`, `e`) stripped.
 */
function buildExamSessionPayload({
  courseCode,
  mcqs,
  term = "midterm",
  order = "topic",
  phaseId = null,
  count = null,
  rng
}) {
  const code = String(courseCode || "").toUpperCase().trim();
  const normalizedTerm = normalizeTerm(term);
  const normalizedOrder = normalizeOrderMode(order);
  const bank = Array.isArray(mcqs) ? mcqs : [];

  let parsedPhaseId = null;
  if (phaseId !== null && phaseId !== undefined && phaseId !== "") {
    parsedPhaseId = normalizePhaseId(phaseId);
    const expectedTerm = inferTermFromPhase(parsedPhaseId);
    const hasQuestionsInTerm = bank.some((q) => Number(q?.phase) === parsedPhaseId && isInExamTerm(q, normalizedTerm));
    if (expectedTerm !== normalizedTerm && !hasQuestionsInTerm) {
      throw new HttpsError(
        "invalid-argument",
        `Phase ${parsedPhaseId} belongs to "${expectedTerm}", not "${normalizedTerm}".`
      );
    }
  }

  const inScope = bank.filter((q) => isInExamTerm(q, normalizedTerm) &&
    (parsedPhaseId === null || Number(q.phase) === parsedPhaseId));
  let filtered = orderQuestions(inScope, normalizedOrder, rng);

  if (count !== null && count !== undefined && count !== "") {
    const n = Number(count);
    if (!Number.isInteger(n) || n < 1 || n > 200) {
      throw new HttpsError("invalid-argument", "count must be an integer between 1 and 200.");
    }
    filtered = filtered.slice(0, Math.min(n, filtered.length));
  }

  const questions = stripExamAnswers(filtered, normalizedTerm);
  const sessionId = "EXM-" + crypto.randomBytes(8).toString("hex").toUpperCase();

  return {
    sessionId,
    courseCode: code,
    term: normalizedTerm,
    phaseId: parsedPhaseId,
    order: normalizedOrder,
    totalQuestions: questions.length,
    questions
  };
}

/**
 * Grades submitted student answers server-side against the authoritative question bank.
 * Accepts:
 *  - Object map `{ [questionId]: chosenIndex }` (canonical)
 *  - Array `[{ id, chosen }]`
 *  - Legacy numeric index map `{ "0": chosenIndex }` (fallback if key isn't an ID)
 */
function gradeAnswersAgainstBank({ courseCode, mcqs, answers }) {
  const bank = Array.isArray(mcqs) ? mcqs : [];
  const byId = new Map();
  bank.forEach((q) => {
    if (q && q.id !== undefined && q.id !== null) {
      byId.set(String(q.id), q);
    }
  });

  const entries = [];
  if (Array.isArray(answers)) {
    for (const item of answers) {
      if (!item || typeof item !== "object") continue;
      const key = item.id !== undefined ? String(item.id) : "";
      if (!key) continue;
      entries.push([key, item.chosen]);
    }
  } else if (answers && typeof answers === "object") {
    for (const [k, v] of Object.entries(answers)) {
      entries.push([String(k), v]);
    }
  } else {
    throw new HttpsError("invalid-argument", "answers must be an object map or array.");
  }

  let score = 0;
  let total = 0;
  const seen = new Set();
  const byTopic = {};
  const review = [];

  for (const [key, rawChosen] of entries) {
    let q = byId.get(key);
    if (!q && /^\d+$/.test(key)) {
      const idx = Number(key);
      if (Number.isInteger(idx) && idx >= 0 && idx < bank.length) {
        q = bank[idx];
      }
    }
    if (!q) continue;

    const qid = String(q.id || key);
    if (seen.has(qid)) continue;
    seen.add(qid);

    const chosenNum =
      rawChosen === null || rawChosen === undefined || rawChosen === ""
        ? null
        : Number(rawChosen);
    const chosenValid = Number.isInteger(chosenNum) && chosenNum >= 0 && chosenNum <= 3;
    const ok = chosenValid && chosenNum === Number(q.a);

    total++;
    if (ok) score++;

    const topicName = String(q.topic || `Phase ${q.phase || 1}`);
    const phaseNum = Number(q.phase || 1);
    const termName = String(q.term || inferTermFromPhase(phaseNum)).toLowerCase();

    if (!byTopic[topicName]) {
      byTopic[topicName] = {
        topic: topicName,
        phase: phaseNum,
        term: termName,
        correct: 0,
        total: 0,
        percentage: 0
      };
    }
    byTopic[topicName].total++;
    if (ok) byTopic[topicName].correct++;

    review.push({
      id: qid,
      ok,
      chosen: chosenValid ? chosenNum : null,
      correctIndex: Number(q.a),
      explanation: String(q.e || ""),
      topic: topicName,
      phase: phaseNum,
      term: termName
    });
  }

  for (const t of Object.values(byTopic)) {
    t.percentage = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
  }

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return {
    courseCode: String(courseCode || "").toUpperCase().trim(),
    score,
    total,
    percentage,
    byTopic,
    review
  };
}

/**
 * Creates raw async handlers (taking `{ auth, data }`) for all authenticated content & exam APIs.
 * Shared by Cloud Functions wrappers and the local dev loopback server.
 */
function createContentHandlers(db, admin) {
  return {
    async getStudentDashboard(req) {
      if (!req || !req.auth) {
        throw new HttpsError("unauthenticated", "Sign in required.");
      }
      const access = await resolveUserAccess(db, req.auth);
      return {
        role: access.role,
        uid: req.auth.uid,
        email: access.email,
        emailVerified: access.emailVerified,
        authorized: access.authorized,
        paymentStatus: access.paymentStatus,
        entitledCourses: access.entitledCourses,
        progress: access.progress
      };
    },

    async getCourseOverview(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);
      const snap = await db
        .collection("courseContent")
        .doc(access.courseCode)
        .collection("bundle")
        .doc("overview")
        .get();

      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Course overview for ${access.courseCode} is not published yet.`);
      }
      const doc = snap.data() || {};
      return {
        courseCode: access.courseCode,
        meta: doc.meta || null,
        studyPlan: doc.studyPlan || doc.study_plan || null,
        sources: doc.sources || null,
        lessons: Array.isArray(doc.lessons) ? doc.lessons : [],
        glossary: Array.isArray(doc.glossary) ? doc.glossary : []
      };
    },

    async getCourseModule(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);
      const pid = normalizePhaseId(data.phaseId);

      const snap = await db
        .collection("courseContent")
        .doc(access.courseCode)
        .collection("modules")
        .doc(`phase-${pid}`)
        .get();

      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Phase ${pid} module for ${access.courseCode} is not published yet.`);
      }
      return {
        courseCode: access.courseCode,
        phaseId: pid,
        phase: snap.data()
      };
    },

    async getCourseMindmap(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);

      const snap = await db
        .collection("courseContent")
        .doc(access.courseCode)
        .collection("bundle")
        .doc("mindmap")
        .get();

      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Mind map for ${access.courseCode} is not published yet.`);
      }
      const doc = snap.data() || {};
      return {
        courseCode: access.courseCode,
        mindmap: {
          root: doc.root || "",
          branches: Array.isArray(doc.branches) ? doc.branches : []
        }
      };
    },

    async getPhasePractice(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);

      const snap = await db.collection("questionBanks").doc(access.courseCode).get();
      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Question bank for ${access.courseCode} is not published yet.`);
      }
      const bank = snap.data() || {};
      if (data.phaseId == null && data.term != null) {
        const term = normalizeTerm(data.term);
        const subjectives = (bank.subjectives || []).filter((question) => isInExamTerm(question, term));
        return {
          courseCode: access.courseCode,
          term,
          subjectives: orderQuestions(subjectives, data.order).map((s) => formatWorkedQuestion(s, term))
        };
      }
      const practice = selectPhasePractice({
        mcqs: bank.mcqs || [],
        subjectives: bank.subjectives || [],
        phaseId: data.phaseId,
        order: data.order || "topic",
        mcqCount: 20,
        subjectiveCount: 5
      });
      return {
        courseCode: access.courseCode,
        ...practice
      };
    },

    async getExamSession(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);

      const snap = await db.collection("questionBanks").doc(access.courseCode).get();
      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Question bank for ${access.courseCode} is not published yet.`);
      }
      const bank = snap.data() || {};
      return buildExamSessionPayload({
        courseCode: access.courseCode,
        mcqs: bank.mcqs || [],
        term: data.term || "midterm",
        order: data.order || "topic",
        phaseId: data.phaseId,
        count: data.count
      });
    },

    async gradeExamAttempt(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);

      const snap = await db.collection("questionBanks").doc(access.courseCode).get();
      if (!snap || !snap.exists) {
        throw new HttpsError("not-found", `Question bank for ${access.courseCode} is not published yet.`);
      }
      const bank = snap.data() || {};
      const result = gradeAnswersAgainstBank({
        courseCode: access.courseCode,
        mcqs: bank.mcqs || [],
        answers: data.answers || {}
      });

      // Best-effort server audit record (never fails grading if collection is absent in unit mocks)
      try {
        const attemptsCol = db.collection("examAttempts");
        if (attemptsCol && typeof attemptsCol.add === "function") {
          await attemptsCol.add({
            uid: access.uid,
            courseCode: access.courseCode,
            sessionId: String(data.sessionId || "").slice(0, 64),
            term: data.term ? String(data.term).toLowerCase() : "",
            score: result.score,
            total: result.total,
            percentage: result.percentage,
            createdAt:
              admin && admin.firestore && admin.firestore.FieldValue
                ? admin.firestore.FieldValue.serverTimestamp()
                : new Date().toISOString()
          });
        }
      } catch (_) {}

      return result;
    },

    async saveStudyProgress(req) {
      const data = (req && req.data) || {};
      const access = await requireCourseAccess(db, req && req.auth, data.courseCode);
      const pid = normalizePhaseId(data.phaseId);
      const completed = Boolean(data.completed);

      const userRef = db.collection("users").doc(access.uid);
      let existingProgress = {};
      try {
        const snap = await userRef.get();
        if (snap && snap.exists && snap.data() && typeof snap.data().progress === "object") {
          existingProgress = { ...snap.data().progress };
        }
      } catch (_) {}

      const courseProgress = { ...(existingProgress[access.courseCode] || {}) };
      courseProgress[`phase-${pid}`] = {
        completed,
        updatedAt: new Date().toISOString()
      };
      existingProgress[access.courseCode] = courseProgress;

      if (typeof userRef.set === "function") {
        await userRef.set(
          {
            progress: existingProgress,
            updatedAt:
              admin && admin.firestore && admin.firestore.FieldValue
                ? admin.firestore.FieldValue.serverTimestamp()
                : new Date().toISOString()
          },
          { merge: true }
        );
      }

      return {
        ok: true,
        courseCode: access.courseCode,
        phaseId: pid,
        completed,
        progress: existingProgress
      };
    }
  };
}

function wrapCallable(handlerName, { onCall, db, admin, region = "asia-south1" }) {
  const handlers = createContentHandlers(db, admin);
  const fn = handlers[handlerName];
  if (typeof onCall === "function") {
    return onCall({ region }, fn);
  }
  return fn;
}

function getStudentDashboard(deps) {
  return wrapCallable("getStudentDashboard", deps);
}
function getCourseOverview(deps) {
  return wrapCallable("getCourseOverview", deps);
}
function getCourseModule(deps) {
  return wrapCallable("getCourseModule", deps);
}
function getCourseMindmap(deps) {
  return wrapCallable("getCourseMindmap", deps);
}
function getPhasePractice(deps) {
  return wrapCallable("getPhasePractice", deps);
}
function getExamSession(deps) {
  return wrapCallable("getExamSession", deps);
}
function gradeExamAttempt(deps) {
  return wrapCallable("gradeExamAttempt", deps);
}
function saveStudyProgress(deps) {
  return wrapCallable("saveStudyProgress", deps);
}

function buildContentApiFunctions({ onCall, db, admin, region = "asia-south1" }) {
  const deps = { onCall, db, admin, region };
  return {
    getStudentDashboard: getStudentDashboard(deps),
    getCourseOverview: getCourseOverview(deps),
    getCourseModule: getCourseModule(deps),
    getCourseMindmap: getCourseMindmap(deps),
    getPhasePractice: getPhasePractice(deps),
    getExamSession: getExamSession(deps),
    gradeExamAttempt: gradeExamAttempt(deps),
    saveStudyProgress: saveStudyProgress(deps)
  };
}

module.exports = {
  // Pure testable helpers
  stripExamAnswers,
  orderQuestions,
  selectPhasePractice,
  buildExamSessionPayload,
  gradeAnswersAgainstBank,
  // Handler & Cloud Function builders
  createContentHandlers,
  buildContentApiFunctions,
  getStudentDashboard,
  getCourseOverview,
  getCourseModule,
  getCourseMindmap,
  getPhasePractice,
  getExamSession,
  gradeExamAttempt,
  saveStudyProgress
};
