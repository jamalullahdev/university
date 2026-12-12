/**
 * VU PrepHub — Backend, Auth Guard, Content/Exam API & Anti-Scam JazzCash Security Test Suite
 *
 * Pins Review Focus #4, #5, #6 and all non-negotiable security invariants:
 *  - Exact verified owner email or explicit server-issued admin claim
 *  - Strict entitlement enforcement (verified + paid + unexpired + entitled course)
 *  - Zero pre-submission answer-key leaks (stripExamAnswers on getPhasePractice & getExamSession)
 *  - Strict Midterm vs Final separation & deterministic topic vs random ordering
 *  - Guided Phase Practice (20 stripped MCQs + 5 worked Subjectives per phase)
 *  - Server-side exam grading (score, percentage, byTopic, review with explanations)
 *  - Server-authoritative bundle pricing in paisa (40000 / 50000 / 70000 + duplicate/invalid handling)
 *  - JazzCash HMAC-SHA256 + crypto.timingSafeEqual, amount tampering rejection, txnRefNo, mobile/CNIC
 *  - Secret Manager isolation, Firestore/Storage rules audit, zero secret leaks in web/
 *  - Public catalog purity & Firestore seeder < 900 KB document size guard
 *  - Live loopback HTTP integration against pipeline/dev-api-server.js (owner, unpaid, fake-owner, guest, paid)
 */
const assert = require("assert");
const fs = require("fs");
const { recordUnsettledOrderStatus } = require("../functions/order-status");
const http = require("http");
const os = require("os");
const path = require("path");

const {
  CANONICAL_COURSES,
  ALLOWED_COURSES,
  isOwnerAuth,
  resolveUserAccess,
  requireCourseAccess,
  calculateBundlePKR
} = require("../functions/auth-guard");
const {
  stripExamAnswers,
  orderQuestions,
  selectPhasePractice,
  buildExamSessionPayload,
  gradeAnswersAgainstBank,
  createContentHandlers
} = require("../functions/content-api");
const {
  generateTxnRefNo,
  computeSecureHash,
  verifySecureHash,
  normalizePakMobile,
  normalizeCnicLast6
} = require("../functions/jazzcash");
const {
  buildPublicCatalog,
  assertCatalogPublicPurity,
  PUBLIC_ENTRY_KEYS
} = require("../pipeline/build-public-catalog");
const {
  MAX_DOC_BYTES,
  buildFirestoreDocsForCourse,
  checkDocSizes,
  seedCourses
} = require("../pipeline/seed-firestore");
const { createDevApiServer } = require("../pipeline/dev-api-server");

const ROOT = path.resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// Test Helpers & Fixtures
// ---------------------------------------------------------------------------
function makeSeededRng(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function buildCoursePackageFixture(code = "CS401") {
  const midtermWeeks = [1, 2, 3, 4, 5, 6, 7, 8].map((w) => ({
    week: w,
    title: `${code} Midterm Unit ${w}`,
    lectureRange: `Lectures ${(w - 1) * 3 + 1}-${w * 3}`,
    phaseId: w <= 3 ? 1 : w <= 6 ? 2 : 3,
    goals: [`Master week ${w} topic`],
    checkpoint: `Finish Phase check ${w}`
  }));
  const finalWeeks = [9, 10, 11, 12, 13, 14, 15, 16].map((w) => ({
    week: w,
    title: `${code} Final Unit ${w}`,
    lectureRange: `Lectures ${(w - 1) * 3 + 1}-${w * 3}`,
    phaseId: w <= 12 ? 4 : 5,
    goals: [`Master final week ${w} topic`],
    checkpoint: `Finish Final Phase check ${w}`
  }));

  const phases = [1, 2, 3, 4, 5].map((pid) => ({
    id: pid,
    term: pid <= 3 ? "midterm" : "final",
    title: `Phase ${pid}: Core Concept Group ${pid}`,
    lectureRange: `Lectures ${(pid - 1) * 9 + 1}-${pid * 9}`,
    foundation: {
      title: `Before You Start Phase ${pid}`,
      plainBase: `Clear foundation for phase ${pid}.`,
      prerequisiteTerms: [{ term: `Base ${pid}`, meaning: `Plain meaning ${pid}.` }]
    },
    sections: [1, 2].map((s) => ({
      topicId: `p${pid}_t${s}`,
      topicOrder: s,
      heading: `Topic ${pid}.${s}`,
      foundationNote: `Foundation note ${pid}.${s}`,
      explanation: `Detailed explanation for topic ${pid}.${s}.`,
      termsUsed: [],
      keyPoints: [`Key point ${pid}.${s}`],
      workedExample: {
        problem: `Solve example ${pid}.${s}`,
        steps: ["Step 1", "Step 2"],
        answer: `Answer ${pid}.${s}`
      },
      visual: { type: "svg", caption: "Fig", alt: "Diagram", content: "<svg viewBox='0 0 100 100'></svg>" },
      examFocus: { testedRule: "Core rule", commonMistake: "Common trap" }
    }))
  }));

  const mcqs = [];
  for (let pid = 1; pid <= 5; pid++) {
    for (let i = 1; i <= 22; i++) {
      mcqs.push({
        id: `${code}-P${pid}-Q${String(i).padStart(2, "0")}`,
        term: pid <= 3 ? "midterm" : "final",
        phase: pid,
        topic: `Topic ${pid}.${i <= 11 ? 1 : 2}`,
        topicOrder: i,
        questionType: i % 3 === 0 ? "numerical" : "conceptual",
        q: `Question ${i} for ${code} Phase ${pid}?`,
        o: ["Option A", "Option B", "Option C", "Option D"],
        a: i % 4,
        e: `Authoritative conceptual explanation for ${code} Phase ${pid} item ${i}.`
      });
    }
  }

  const subjectives = [];
  for (let pid = 1; pid <= 5; pid++) {
    for (let i = 1; i <= 6; i++) {
      subjectives.push({
        id: `${code}-P${pid}-S${i}`,
        term: pid <= 3 ? "midterm" : "final",
        phase: pid,
        topic: `Topic ${pid}.${i <= 3 ? 1 : 2}`,
        topicOrder: i,
        questionType: "conceptual",
        marks: i % 2 === 0 ? 5 : 3,
        q: `Explain worked mechanism ${pid}.${i} for ${code}.`,
        given: `Given context ${pid}.${i}`,
        formulaOrRule: `Rule ${pid}.${i}`,
        steps: [
          `Step 1: State core mechanism for ${pid}.${i}.`,
          `Step 2: Apply exact derivation rules.`,
          `Step 3: Conclude with verification.`
        ],
        finalAnswer: `Final worked conclusion for ${code} Phase ${pid} Subjective ${i} meeting full grading rubric criteria.`,
        examTip: `Highlight intermediate steps clearly to earn full marks.`
      });
    }
  }

  return {
    code,
    meta: {
      code,
      title: code === "CS401" ? "Computer Architecture & Assembly Language" : "Islamic Studies",
      shortTitle: code === "CS401" ? "Computer Architecture" : "Islamic Studies",
      track: code === "CS401" ? "arch" : "allied",
      credits: code === "CS401" ? 3 : 2,
      instructor: "VU Faculty",
      ocwUrl: `https://ocw.vu.edu.pk/CourseDetails.aspx?course=${code}`,
      overview: `Structured Midterm and Final study plan for ${code}.`,
      midtermLectures: "Lectures 1-22",
      finalLectures: "Lectures 23-45",
      sampleMcq: {
        q: `Sample question for ${code}?`,
        o: ["A", "B", "C", "D"],
        a: 1,
        e: "Clear explanation for the public preview question.",
        term: "midterm",
        topic: "Foundations"
      }
    },
    study_plan: {
      midterm: { label: "Midterm (Weeks 1-8)", weeks: midtermWeeks },
      final: { label: "Final (Weeks 9-16)", weeks: finalWeeks }
    },
    modules: { phases },
    mindmap: {
      root: `${code} Concept Tree`,
      branches: phases.map((p) => ({
        phaseId: p.id,
        term: p.term,
        label: p.title,
        children: [
          { label: "Child A", details: [{ label: "D1", keyFact: "Fact 1" }, { label: "D2", keyFact: "Fact 2" }] }
        ]
      }))
    },
    mcqs,
    subjectives,
    glossary: [{ term: "Term 1", definition: "Clear definition", phase: 1, termScope: "midterm" }],
    sources: {
      ocwUrl: `https://ocw.vu.edu.pk/CourseDetails.aspx?course=${code}`,
      handouts: [{ title: `${code} Handout`, url: `https://ocw.vu.edu.pk/${code}` }],
      videoLectures: [
        { range: "Lectures 1-22", title: "Midterm", term: "midterm", url: `https://ocw.vu.edu.pk/${code}` },
        { range: "Lectures 23-45", title: "Final", term: "final", url: `https://ocw.vu.edu.pk/${code}` }
      ],
      pastPapersNote: "Verified past-paper themes."
    }
  };
}

function createMockDb(usersByUid = {}, coursePackages = {}) {
  return {
    collection(colName) {
      if (colName === "users") {
        return {
          doc(uid) {
            return {
              async get() {
                const u = usersByUid[uid];
                return { exists: Boolean(u), data: () => (u ? { ...u } : undefined) };
              },
              async set(payload, opts) {
                usersByUid[uid] = opts && opts.merge ? { ...(usersByUid[uid] || {}), ...payload } : { ...payload };
              }
            };
          }
        };
      }
      if (colName === "courseContent") {
        return {
          doc(code) {
            const pkg = coursePackages[code];
            return {
              collection(sub) {
                return {
                  doc(docId) {
                    return {
                      async get() {
                        if (!pkg) return { exists: false, data: () => undefined };
                        if (sub === "bundle" && docId === "overview") {
                          return {
                            exists: true,
                            data: () => ({
                              code,
                              meta: pkg.meta,
                              studyPlan: pkg.study_plan,
                              sources: pkg.sources,
                              glossary: pkg.glossary
                            })
                          };
                        }
                        if (sub === "bundle" && docId === "mindmap") {
                          return { exists: true, data: () => ({ code, ...pkg.mindmap }) };
                        }
                        if (sub === "modules") {
                          const m = /^phase-(\d+)$/.exec(docId);
                          const phase = m && pkg.modules.phases.find((p) => p.id === Number(m[1]));
                          return phase ? { exists: true, data: () => ({ code, ...phase }) } : { exists: false, data: () => undefined };
                        }
                        return { exists: false, data: () => undefined };
                      }
                    };
                  }
                };
              }
            };
          }
        };
      }
      if (colName === "questionBanks") {
        return {
          doc(code) {
            const pkg = coursePackages[code];
            return {
              async get() {
                if (!pkg) return { exists: false, data: () => undefined };
                return { exists: true, data: () => ({ code, mcqs: pkg.mcqs, subjectives: pkg.subjectives }) };
              }
            };
          }
        };
      }
      return {
        async add() {},
        doc: () => ({ async get() { return { exists: false, data: () => undefined }; } })
      };
    }
  };
}

function httpRequest({ port, method = "GET", reqPath = "/", headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload !== null) {
      reqHeaders["Content-Type"] = "application/json";
      reqHeaders["Content-Length"] = Buffer.byteLength(payload, "utf8");
    }
    const req = http.request(
      { hostname: "127.0.0.1", port, path: reqPath, method, headers: reqHeaders },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          let json = null;
          try {
            json = JSON.parse(text);
          } catch (_) {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    req.on("error", reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------
const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

// === 1. Owner Auth Guard & Regression Tests ===
test("1. Only the exact verified owner email or a server-issued admin claim grants owner access", () => {
  assert.strictEqual(isOwnerAuth({ uid: "u1", token: { email: "jamalullah830@gmail.com", email_verified: true } }), true);
  assert.strictEqual(isOwnerAuth({ uid: "u2", token: { email: "JAMALULLAH830@GMAIL.COM", email_verified: true } }), true);
  assert.strictEqual(isOwnerAuth({ uid: "u3", token: { email: "jamalullah830@outlook.com", email_verified: true } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "u5", token: { email: "jamalullah830@gmail.com", email_verified: false } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "u4", token: { email: "other@vu.edu.pk", admin: true } }), true);
});

test("2. Owner regression: jamalullah813@ and spoofed prefixes MUST be rejected", () => {
  assert.strictEqual(isOwnerAuth({ uid: "bad1", token: { email: "jamalullah813@gmail.com" } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "bad2", token: { email: "JAMALULLAH813@gmail.com" } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "bad3", token: { email: "xjamalullah830@gmail.com" } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "bad4", token: { email: "owner@jamalullah830.com" } }), false);
  assert.strictEqual(isOwnerAuth({ uid: "bad5", token: { email: "student@vu.edu.pk" } }), false);
  assert.strictEqual(isOwnerAuth(null), false);
  assert.strictEqual(isOwnerAuth({}), false);
  assert.strictEqual(isOwnerAuth({ token: {} }), false);
});

// === 2. Strict Course Entitlement Guard ===
test("3. requireCourseAccess: rejects guest, jamalullah813@, unpaid, unverified, expired, wrong-course, invalid-course", async () => {
  const futureTs = { toMillis: () => Date.now() + 86400000 * 30 };
  const pastTs = { toMillis: () => Date.now() - 86400000 };
  const db = createMockDb({
    "uid-813": { paymentStatus: "unpaid", entitledCourses: [] },
    "uid-unpaid": { paymentStatus: "unpaid", entitledCourses: ["CS401"] },
    "uid-unverified": { paymentStatus: "paid", expiresAt: futureTs, entitledCourses: ["CS401"] },
    "uid-expired": { paymentStatus: "paid", expiresAt: pastTs, entitledCourses: ["CS401"] },
    "uid-paid-cs401": { paymentStatus: "paid", expiresAt: futureTs, entitledCourses: ["CS401"] }
  });

  // Guest -> unauthenticated
  await assert.rejects(
    () => requireCourseAccess(db, null, "CS401"),
    (err) => err.code === "unauthenticated"
  );

  // Invalid course -> invalid-argument
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "o1", token: { email: "jamalullah830@gmail.com" } }, "HACK999"),
    (err) => err.code === "invalid-argument"
  );

  // jamalullah813@ -> permission-denied!
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "uid-813", token: { email: "jamalullah813@gmail.com", email_verified: true } }, "CS401"),
    (err) => err.code === "permission-denied"
  );

  // Unpaid student -> permission-denied
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "uid-unpaid", token: { email: "s@vu.edu.pk", email_verified: true } }, "CS401"),
    (err) => err.code === "permission-denied"
  );

  // Paid but unverified email -> permission-denied
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "uid-unverified", token: { email: "u@vu.edu.pk", email_verified: false } }, "CS401"),
    (err) => err.code === "permission-denied"
  );

  // Paid but expired -> permission-denied
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "uid-expired", token: { email: "e@vu.edu.pk", email_verified: true } }, "CS401"),
    (err) => err.code === "permission-denied"
  );

  // Paid for CS401 requesting CS601 -> permission-denied
  await assert.rejects(
    () => requireCourseAccess(db, { uid: "uid-paid-cs401", token: { email: "p@vu.edu.pk", email_verified: true } }, "CS601"),
    (err) => err.code === "permission-denied"
  );

  // Paid for CS401 requesting CS401 -> PASS
  const paidRes = await requireCourseAccess(
    db,
    { uid: "uid-paid-cs401", token: { email: "p@vu.edu.pk", email_verified: true } },
    "cs401"
  );
  assert.strictEqual(paidRes.role, "student_paid");
  assert.strictEqual(paidRes.courseCode, "CS401");

  // Owner jamalullah830@ requesting ANY valid course (even with no Firestore doc) -> PASS
  const ownerRes = await requireCourseAccess(
    db,
    { uid: "uid-owner", token: { email: "jamalullah830@gmail.com", email_verified: true } },
    "ISL202"
  );
  assert.strictEqual(ownerRes.role, "owner");
  assert.strictEqual(ownerRes.courseCode, "ISL202");
  assert.strictEqual(ownerRes.entitledCourses.length, 18);
});

// === 3. Answer Stripping & Ordering ===
test("4. stripExamAnswers removes `a` and `e` on every question without mutating source", () => {
  const pkg = buildCoursePackageFixture("CS401");
  const sample = pkg.mcqs.slice(0, 10).map((m) => ({ ...m, answer: m.a, secretHint: "leak" }));
  sample[0].o = ["plain", "**`visible value`**", "`alternative`", "Another option with **`*ptr` in code**"];
  const stripped = stripExamAnswers(sample);
  assert.deepStrictEqual(stripped[0].o, ["plain", "visible value", "alternative", "Another option with *ptr in code"]);
  assert.strictEqual(sample[0].o[1], "**`visible value`**");

  assert.strictEqual(stripped.length, 10);
  for (let i = 0; i < stripped.length; i++) {
    const q = stripped[i];
    assert.strictEqual("a" in q, false, "Stripped question must NOT contain `a`");
    assert.strictEqual("e" in q, false, "Stripped question must NOT contain `e`");
    assert.strictEqual("answer" in q, false);
    assert.strictEqual("secretHint" in q, false);
    assert.deepStrictEqual(
      Object.keys(q).sort(),
      ["id", "o", "phase", "q", "questionType", "term", "topic", "topicOrder"]
    );
    // Original object untouched
    assert.strictEqual(typeof sample[i].a, "number");
    assert.strictEqual(typeof sample[i].e, "string");
  }
});

test("5. orderQuestions: 'topic' sorts deterministically by (phase, topicOrder, id); 'random' preserves exact set", () => {
  const unsorted = [
    { id: "Q-B", phase: 2, topicOrder: 1 },
    { id: "Q-D", phase: 1, topicOrder: 3 },
    { id: "Q-C", phase: 1, topicOrder: 2 },
    { id: "Q-A2", phase: 1, topicOrder: 2 },
    { id: "Q-A1", phase: 1, topicOrder: 1 },
    { id: "Q-E", phase: 3, topicOrder: 1 }
  ];
  const snapshot = JSON.stringify(unsorted);

  const byTopic = orderQuestions(unsorted, "topic");
  assert.deepStrictEqual(
    byTopic.map((x) => x.id),
    ["Q-A1", "Q-A2", "Q-C", "Q-D", "Q-B", "Q-E"]
  );
  // Source array must NOT be mutated
  assert.strictEqual(JSON.stringify(unsorted), snapshot);

  const shuffled = orderQuestions(unsorted, "random", makeSeededRng(12345));
  assert.strictEqual(shuffled.length, unsorted.length);
  assert.deepStrictEqual(
    shuffled.map((x) => x.id).sort(),
    unsorted.map((x) => x.id).sort()
  );
  assert.notDeepStrictEqual(
    shuffled.map((x) => x.id),
    byTopic.map((x) => x.id),
    "Random shuffle with deterministic PRNG should permute topic order"
  );
});

// === 4. Guided Phase Practice & Exam Session Midterm/Final Separation ===
test("6. selectPhasePractice returns 20 stripped MCQs + 5 worked Subjectives for exact phase", () => {
  const pkg = buildCoursePackageFixture("CS401");
  const p2 = selectPhasePractice({
    mcqs: pkg.mcqs,
    subjectives: pkg.subjectives,
    phaseId: 2,
    order: "topic"
  });

  assert.strictEqual(p2.phaseId, 2);
  assert.strictEqual(p2.term, "midterm");
  assert.strictEqual(p2.mcqs.length, 20);
  assert.strictEqual(p2.subjectives.length, 5);
  assert.ok(p2.mcqs.every((m) => m.phase === 2 && !("a" in m) && !("e" in m)));
  assert.ok(p2.subjectives.every((s) => s.phase === 2 && Array.isArray(s.steps) && s.steps.length >= 3 && s.finalAnswer.length > 20));
  // Topic sequence strictly ascending
  for (let i = 1; i < p2.mcqs.length; i++) {
    assert.ok(p2.mcqs[i].topicOrder >= p2.mcqs[i - 1].topicOrder);
  }

  const p5Rand = selectPhasePractice({
    mcqs: pkg.mcqs,
    subjectives: pkg.subjectives,
    phaseId: 5,
    order: "random",
    rng: makeSeededRng(77)
  });
  assert.strictEqual(p5Rand.phaseId, 5);
  assert.strictEqual(p5Rand.term, "final");
  assert.strictEqual(p5Rand.mcqs.length, 20);
  assert.strictEqual(p5Rand.subjectives.length, 5);
  assert.ok(p5Rand.mcqs.every((m) => m.phase === 5 && !("a" in m) && !("e" in m)));
});

test("7. buildExamSessionPayload strictly separates Midterm vs Final and strips answers", () => {
  const pkg = buildCoursePackageFixture("CS401");
  const mid = buildExamSessionPayload({ courseCode: "CS401", mcqs: pkg.mcqs, term: "midterm", order: "topic" });
  const fin = buildExamSessionPayload({ courseCode: "CS401", mcqs: pkg.mcqs, term: "final", order: "random", rng: makeSeededRng(9) });

  assert.ok(mid.sessionId.startsWith("EXM-"));
  assert.strictEqual(mid.term, "midterm");
  assert.ok(mid.questions.length === 66); // 3 phases * 22
  assert.ok(mid.questions.every((q) => q.term === "midterm" && q.phase <= 3 && !("a" in q) && !("e" in q)));

  assert.strictEqual(fin.term, "final");
  assert.ok(fin.questions.length === 44); // 2 phases * 22
  assert.ok(fin.questions.every((q) => q.term === "final" && q.phase >= 4 && !("a" in q) && !("e" in q)));

  // Reject cross-term phase mismatch
  assert.throws(
    () => buildExamSessionPayload({ courseCode: "CS401", mcqs: pkg.mcqs, term: "midterm", phaseId: 4 }),
    (err) => err.code === "invalid-argument"
  );
  assert.throws(
    () => buildExamSessionPayload({ courseCode: "CS401", mcqs: pkg.mcqs, term: "final", phaseId: 2 }),
    (err) => err.code === "invalid-argument"
  );
});

test("CS401 full midterm includes stack and display while retaining the full original bank", () => {
  const mcqs = require("../data/courses/cs401/mcqs.json");
  const session = buildExamSessionPayload({ courseCode: "CS401", mcqs, term: "midterm" });
  assert.strictEqual(session.totalQuestions, mcqs.filter((question) => question.term === "midterm" || question.midtermEligible).length);
  assert.ok(session.totalQuestions > 100);
  assert.ok(session.questions.some((question) => /blue component of the foreground/i.test(question.q)));
  assert.ok(session.questions.some((question) => /local variable/i.test(question.q)));
  assert.ok(session.questions.every((question) => question.term === "midterm" && !("a" in question) && !("e" in question)));
  const display = buildExamSessionPayload({ courseCode: "CS401", mcqs, term: "midterm", phaseId: 5 });
  assert.ok(display.questions.length > 10);
});

// === 5. Server-Side Exam Grading ===
test("8. gradeAnswersAgainstBank computes accurate score, percentage, byTopic breakdown, and explanations", () => {
  const pkg = buildCoursePackageFixture("CS401");
  const q1 = pkg.mcqs[0]; // Topic 1.1
  const q2 = pkg.mcqs[1]; // Topic 1.1
  const q3 = pkg.mcqs[12]; // Topic 1.2
  const q4 = pkg.mcqs[22]; // Topic 2.1

  const graded = gradeAnswersAgainstBank({
    courseCode: "CS401",
    mcqs: pkg.mcqs,
    answers: {
      [q1.id]: q1.a,            // right
      [q2.id]: (q2.a + 1) % 4,  // wrong
      [q3.id]: q3.a,            // right
      [q4.id]: q4.a             // right
    }
  });

  assert.strictEqual(graded.courseCode, "CS401");
  assert.strictEqual(graded.score, 3);
  assert.strictEqual(graded.total, 4);
  assert.strictEqual(graded.percentage, 75);
  assert.strictEqual(graded.review.length, 4);
  assert.strictEqual(graded.byTopic["Topic 1.1"].correct, 1);
  assert.strictEqual(graded.byTopic["Topic 1.1"].total, 2);
  assert.strictEqual(graded.byTopic["Topic 1.1"].percentage, 50);
  assert.strictEqual(graded.byTopic["Topic 1.2"].correct, 1);
  assert.strictEqual(graded.byTopic["Topic 2.1"].correct, 1);

  const wrongItem = graded.review.find((r) => r.id === q2.id);
  assert.strictEqual(wrongItem.ok, false);
  assert.strictEqual(wrongItem.correctIndex, q2.a);
  assert.strictEqual(wrongItem.explanation, q2.e);
});

test("9. Content API handlers enforce auth end-to-end with mock Firestore", async () => {
  const pkg = buildCoursePackageFixture("CS401");
  const db = createMockDb(
    {
      "student-unpaid": { paymentStatus: "unpaid", entitledCourses: [] },
      "student-paid": {
        paymentStatus: "paid",
        expiresAt: { toMillis: () => Date.now() + 10000000 },
        entitledCourses: ["CS401"]
      }
    },
    { CS401: pkg }
  );
  const handlers = createContentHandlers(db, null);

  // Unpaid student rejected on getExamSession
  await assert.rejects(
    () =>
      handlers.getExamSession({
        auth: { uid: "student-unpaid", token: { email: "u@vu.edu.pk", email_verified: true } },
        data: { courseCode: "CS401", term: "midterm" }
      }),
    (err) => err.code === "permission-denied"
  );

  // Paid student gets stripped exam session and server-graded result
  const paidAuth = { uid: "student-paid", token: { email: "p@vu.edu.pk", email_verified: true } };
  const session = await handlers.getExamSession({
    auth: paidAuth,
    data: { courseCode: "CS401", term: "midterm", order: "topic", count: 10 }
  });
  assert.strictEqual(session.questions.length, 10);
  assert.ok(session.questions.every((q) => !("a" in q) && !("e" in q)));

  const answers = {};
  session.questions.forEach((q) => {
    const real = pkg.mcqs.find((m) => m.id === q.id);
    answers[q.id] = real.a;
  });
  const grade = await handlers.gradeExamAttempt({
    auth: paidAuth,
    data: { courseCode: "CS401", answers }
  });
  assert.strictEqual(grade.score, 10);
  assert.strictEqual(grade.total, 10);
  assert.strictEqual(grade.percentage, 100);
});

// === 6. Server-Authoritative Pricing ===
test("10. calculateBundlePKR: exact paisa tiers (1-3=40000, 4=50000, 5=70000), duplicates ignored, invalid rejected", () => {
  assert.strictEqual(calculateBundlePKR(["CS401"]).amountPaisa, 40000);
  assert.strictEqual(calculateBundlePKR(["CS401", "CS601"]).amountPaisa, 40000);
  assert.strictEqual(calculateBundlePKR(["CS401", "CS601", "ISL202"]).amountPaisa, 40000);

  const four = calculateBundlePKR(["CS401", "CS601", "ISL202", "MTH101"]);
  assert.strictEqual(four.totalPKR, 500);
  assert.strictEqual(four.amountPaisa, 50000);
  assert.strictEqual(four.strikePKR, 1000);
  assert.strictEqual(four.planTier, "semester_4");

  const five = calculateBundlePKR(["CS401", "CS601", "ISL202", "MTH101", "MGT101"]);
  assert.strictEqual(five.totalPKR, 700);
  assert.strictEqual(five.amountPaisa, 70000);
  assert.strictEqual(five.strikePKR, 1200);
  assert.strictEqual(five.planTier, "semester_plus");

  const six = calculateBundlePKR(["CS401", "CS601", "ISL202", "MTH101", "MGT101", "PAK301"]);
  assert.strictEqual(six.amountPaisa, 90000);

  // Duplicates ignored cleanly
  const dupes = calculateBundlePKR(["cs401", "CS401", "CS401", "CS601"]);
  assert.deepStrictEqual(dupes.courses, ["CS401", "CS601"]);
  assert.strictEqual(dupes.amountPaisa, 40000);

  // Invalid course codes MUST throw
  assert.throws(() => calculateBundlePKR(["FAKE999"]), (err) => err.code === "invalid-argument");
  assert.throws(() => calculateBundlePKR(["CS401", "FAKE999"]), (err) => err.code === "invalid-argument");
  assert.throws(() => calculateBundlePKR([]), (err) => err.code === "invalid-argument");
  assert.throws(() => calculateBundlePKR(null), (err) => err.code === "invalid-argument");
});

// === 7. JazzCash Crypto & Anti-Scam Engine ===
test("11. JazzCash computeSecureHash & constant-time verifySecureHash defeat amount tampering & forged hashes", () => {
  const salt = "TEST_SALT_99887766";
  const payload = {
    pp_Version: "2.0",
    pp_TxnType: "MWALLET",
    pp_Language: "EN",
    pp_MerchantID: "MC12345",
    pp_TxnRefNo: "T261208120000ABCDEF",
    pp_Amount: "50000",
    pp_TxnCurrency: "PKR",
    pp_ResponseCode: "000",
    pp_SubMerchantID: "",
    ppmpf_1: null
  };
  const validHash = computeSecureHash(payload, salt);
  assert.match(validHash, /^[0-9A-F]{64}$/);

  const signed = { ...payload, pp_SecureHash: validHash };
  assert.strictEqual(verifySecureHash(signed, salt), true, "Valid JazzCash HMAC-SHA256 must verify");

  // Tampered amount (PKR 500 -> PKR 1) MUST be rejected!
  assert.strictEqual(
    verifySecureHash({ ...signed, pp_Amount: "100" }, salt),
    false,
    "Tampered pp_Amount must fail SecureHash verification"
  );

  // Wrong salt MUST be rejected
  assert.strictEqual(verifySecureHash(signed, "WRONG_SALT"), false);

  // Forged / short / non-hex / empty hashes MUST be rejected
  assert.strictEqual(verifySecureHash({ ...payload, pp_SecureHash: "A".repeat(64) }, salt), false);
  assert.strictEqual(verifySecureHash({ ...payload, pp_SecureHash: validHash.slice(0, 32) }, salt), false);
  assert.strictEqual(verifySecureHash({ ...payload, pp_SecureHash: "G".repeat(64) }, salt), false);
  assert.strictEqual(verifySecureHash({ ...payload, pp_SecureHash: "" }, salt), false);
  assert.strictEqual(verifySecureHash(payload, salt), false);
});

test("12. JazzCash txnRefNo (<=20 chars), PK mobile normalization & 6-digit CNIC validation", () => {
  const refs = new Set();
  for (let i = 0; i < 20; i++) {
    const r = generateTxnRefNo();
    assert.ok(r.length <= 20, `pp_TxnRefNo too long: ${r} (${r.length})`);
    assert.match(r, /^T\d{12}[0-9A-F]{6}$/);
    refs.add(r);
  }
  assert.strictEqual(refs.size, 20, "Generated txnRefNo values must be unique");

  assert.strictEqual(normalizePakMobile("03001234567"), "03001234567");
  assert.strictEqual(normalizePakMobile("0300-1234567"), "03001234567");
  assert.strictEqual(normalizePakMobile("+92 301 9876543"), "03019876543");
  assert.strictEqual(normalizePakMobile("923451112233"), "03451112233");
  assert.strictEqual(normalizePakMobile("02112345678"), null);
  assert.strictEqual(normalizePakMobile("030012345"), null);
  assert.strictEqual(normalizePakMobile("not-a-phone"), null);

  assert.strictEqual(normalizeCnicLast6("123456"), "123456");
  assert.strictEqual(normalizeCnicLast6("12-3456"), "123456");
  assert.strictEqual(normalizeCnicLast6("12345"), null);
  assert.strictEqual(normalizeCnicLast6("1234567"), null);
  assert.strictEqual(normalizeCnicLast6("abcdef"), null);
});

// === 8. Static Backend, Rules & Web Secret-Leak Audits ===
test("13. Static audit: Secret Manager, timingSafeEqual, amount check, anti-replay, and Firestore/Storage rules", () => {
  const indexSrc = fs.readFileSync(path.join(ROOT, "functions", "index.js"), "utf8");
  const jcSrc = fs.readFileSync(path.join(ROOT, "functions", "jazzcash.js"), "utf8");
  const fsRules = fs.readFileSync(path.join(ROOT, "firestore.rules"), "utf8");
  const stRules = fs.readFileSync(path.join(ROOT, "storage.rules"), "utf8");

  assert.ok(indexSrc.includes('defineSecret("JAZZCASH_MERCHANT_ID")'));
  assert.ok(indexSrc.includes('defineSecret("JAZZCASH_PASSWORD")'));
  assert.ok(indexSrc.includes('defineSecret("JAZZCASH_INTEGRITY_SALT")'));
  assert.ok(indexSrc.includes("Number(payload.pp_Amount) !== Number(order.amountPaisa)"));
  assert.ok(indexSrc.includes("inquireTransactionStatus"));
  assert.ok(indexSrc.includes("usedTransactions"));
  assert.ok(indexSrc.includes("tx.create(usedRef"));
  assert.ok(jcSrc.includes("crypto.timingSafeEqual"));

  // Owner strictly 830, NEVER 813 in rules or backend
  for (const rules of [fsRules, stRules]) {
    assert.ok(rules.includes("get('email', '').lower() == 'jamalullah830@gmail.com'"));
    assert.ok(rules.includes("get('email_verified', false) == true"));
  }
  assert.match(fsRules, /affectedKeys\(\)\.hasOnly\(\[/);
  assert.strictEqual(/813/.test(fsRules), false, "firestore.rules must NEVER mention 813");
  assert.strictEqual(/813/.test(stRules), false, "storage.rules must NEVER mention 813");
  assert.strictEqual(/813/.test(indexSrc), false, "functions/index.js must NEVER mention 813");

  // questionBanks & usedTransactions MUST block client read/write
  assert.match(fsRules, /match \/questionBanks\/\{courseCode\}\s*\{\s*allow read, write: if false;/);
  assert.match(fsRules, /match \/usedTransactions\/\{txnRefNo\}\s*\{\s*allow read, write: if false;/);
});

test("14. Zero JazzCash secret strings or jamalullah813 anywhere inside web/", () => {
  const webDir = path.join(ROOT, "web");
  const textExts = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".xml", ".webmanifest", ".svg"]);
  const forbidden = [
    "JAZZCASH_PASSWORD",
    "JAZZCASH_INTEGRITY_SALT",
    "JAZZCASH_MERCHANT_ID",
    "pp_Password",
    "pp_IntegritySalt",
    "jamalullah813"
  ];

  const leaks = [];
  for (const filePath of walkFiles(webDir)) {
    const ext = path.extname(filePath).toLowerCase();
    if (!textExts.has(ext)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    for (const secret of forbidden) {
      if (content.includes(secret)) {
        leaks.push(`${path.relative(ROOT, filePath)} contains "${secret}"`);
      }
    }
  }
  assert.deepStrictEqual(leaks, [], "Forbidden backend secret/string leaked into web/: " + leaks.join("; "));
});

// === 9. Public Catalog Purity & Seeder Payload Limit Guards ===
test("15. build-public-catalog emits ONLY whitelisted public keys with ZERO private routes or stat clutter", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vu-cat-test-"));
  try {
    const cs401 = buildCoursePackageFixture("CS401");
    const isl202 = buildCoursePackageFixture("ISL202");
    fs.mkdirSync(path.join(tmpDir, "isl202"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "cs401"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "isl202", "meta.json"), JSON.stringify(isl202.meta));
    fs.writeFileSync(path.join(tmpDir, "isl202", "study_plan.json"), JSON.stringify(isl202.study_plan));
    fs.writeFileSync(path.join(tmpDir, "cs401", "meta.json"), JSON.stringify(cs401.meta));
    fs.writeFileSync(path.join(tmpDir, "cs401", "study_plan.json"), JSON.stringify(cs401.study_plan));

    // Also place an incomplete partial folder to confirm graceful handling
    fs.mkdirSync(path.join(tmpDir, "mth101"), { recursive: true });

    const outPath = path.join(tmpDir, "public-catalog.js");
    const res = buildPublicCatalog({ dataDir: tmpDir, outFile: outPath, write: true });

    assert.strictEqual(res.count, 2);
    // Canonical order: CS401 comes before ISL202 even though isl202 was created first
    assert.deepStrictEqual(res.entries.map((e) => e.code), ["CS401", "ISL202"]);
    assert.strictEqual(res.skipped.length, 1);
    assert.strictEqual(res.skipped[0].code, "MTH101");

    for (const entry of res.entries) {
      assert.deepStrictEqual(Object.keys(entry).sort(), [...PUBLIC_ENTRY_KEYS].sort());
    }
    assert.strictEqual(/\/courses\//.test(res.serializedJs), false);
    assert.strictEqual(/\/dashboard\b/.test(res.serializedJs), false);

    // Confirm purity guard actively rejects leaked routes & raw stat strings
    assert.throws(() => assertCatalogPublicPurity([], 'window.VU_PUBLIC_CATALOG = [{"url":"/courses/cs401/phases"}];'));
    assert.throws(() => assertCatalogPublicPurity([], 'window.VU_PUBLIC_CATALOG = [{"url":"/dashboard"}];'));
    assert.throws(() => assertCatalogPublicPurity([], 'window.VU_PUBLIC_CATALOG = [{"s":"5 Phases · 142 MCQs"}];'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("16. seed-firestore builds exact 8 doc paths and enforces < 900 KB limit per Firestore document", () => {
  const pkg = buildCoursePackageFixture("CS401");
  const docs = buildFirestoreDocsForCourse(pkg);
  const paths = docs.map((d) => d.docPath);
  assert.deepStrictEqual(paths, [
    "courseContent/CS401/bundle/overview",
    "courseContent/CS401/bundle/mindmap",
    "courseContent/CS401/modules/phase-1",
    "courseContent/CS401/modules/phase-2",
    "courseContent/CS401/modules/phase-3",
    "courseContent/CS401/modules/phase-4",
    "courseContent/CS401/modules/phase-5",
    "questionBanks/CS401"
  ]);

  const okSize = checkDocSizes(docs, MAX_DOC_BYTES);
  assert.strictEqual(okSize.ok, true);

  // Oversized doc >= 900 KB MUST fail
  const bloated = [{ docPath: "courseContent/CS401/modules/phase-1", data: { blob: "X".repeat(MAX_DOC_BYTES + 100) } }];
  const failSize = checkDocSizes(bloated, MAX_DOC_BYTES);
  assert.strictEqual(failSize.ok, false);
  assert.strictEqual(failSize.violations.length, 1);
});

test("Unsettled status updates preserve a concurrently paid order", async () => {
  const orderRef = {};
  let order = { status: "paid", courses: ["CS401"] };
  let writes = 0;
  const db = {
    runTransaction: (compareAndWrite) => compareAndWrite({
      get: async (ref) => {
        assert.strictEqual(ref, orderRef);
        return { exists: Boolean(order), data: () => order };
      },
      update: (ref, changes) => {
        assert.strictEqual(ref, orderRef);
        writes++;
        order = { ...order, ...changes };
      }
    })
  };
  for (const status of ["pending_mpin", "failed"]) {
    assert.strictEqual((await recordUnsettledOrderStatus(db, orderRef, { status })).status, "paid");
  }
  assert.strictEqual(writes, 0);
  order = { status: "initiated" };
  assert.strictEqual((await recordUnsettledOrderStatus(db, orderRef, { status: "failed" })).status, "failed");
  assert.strictEqual(writes, 1);
  order = null;
  assert.strictEqual(await recordUnsettledOrderStatus(db, orderRef, { status: "failed" }), null);
  assert.strictEqual(writes, 1);
});

test("Malformed non-null enrollment expiry denies dashboard and course access", async () => {
  const db = createMockDb({ student: {
    paymentStatus: "paid", entitledCourses: ["CS401"], expiresAt: "invalid-date"
  } });
  const auth = { uid: "student", token: { email_verified: true, email: "student@example.com" } };
  assert.strictEqual((await resolveUserAccess(db, auth)).authorized, false);
  await assert.rejects(() => requireCourseAccess(db, auth, "CS401"), { code: "permission-denied" });
});

test("Payment review hold denies both dashboard and direct course access", async () => {
  const db = createMockDb({ student: {
    paymentStatus: "paid", entitledCourses: ["CS401"], expiresAt: null, accessHold: true
  } });
  const auth = { uid: "student", token: { email_verified: true, email: "student@example.com" } };
  assert.strictEqual((await resolveUserAccess(db, auth)).authorized, false);
  await assert.rejects(() => requireCourseAccess(db, auth, "CS401"), { code: "permission-denied" });
  const rules = fs.readFileSync(path.join(ROOT, "firestore.rules"), "utf8");
  assert.match(rules, /userData\(\)\.get\('accessHold', false\) != true/);
});

// === 10. Live Loopback HTTP Integration Test (pipeline/dev-api-server.js) ===
test("17. dev-api-server loopback HTTP contract matches Cloud Functions across owner, unpaid, fake-owner, guest & paid roles", async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "vu-devapi-test-"));
  const dataDir = path.join(tmpRoot, "courses");
  const webDir = path.join(tmpRoot, "web");
  fs.mkdirSync(path.join(dataDir, "cs401"), { recursive: true });
  fs.mkdirSync(path.join(dataDir, "isl202"), { recursive: true });
  fs.mkdirSync(webDir, { recursive: true });
  fs.writeFileSync(path.join(webDir, "index.html"), "<h1>Home</h1>");
  fs.writeFileSync(path.join(webDir, "workspace.html"), "<h1>Workspace</h1>");

  for (const code of ["CS401", "ISL202"]) {
    const pkg = buildCoursePackageFixture(code);
    if (code === "CS401") pkg.mcqs = require("../data/courses/cs401/mcqs.json");
    const dir = path.join(dataDir, code.toLowerCase());
    fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(pkg.meta));
    fs.writeFileSync(path.join(dir, "study_plan.json"), JSON.stringify(pkg.study_plan));
    fs.writeFileSync(path.join(dir, "modules.json"), JSON.stringify(pkg.modules));
    fs.writeFileSync(path.join(dir, "mindmap.json"), JSON.stringify(pkg.mindmap));
    fs.writeFileSync(path.join(dir, "mcqs.json"), JSON.stringify(pkg.mcqs));
    fs.writeFileSync(path.join(dir, "subjectives.json"), JSON.stringify(pkg.subjectives));
    fs.writeFileSync(path.join(dir, "glossary.json"), JSON.stringify(pkg.glossary));
    fs.writeFileSync(path.join(dir, "sources.json"), JSON.stringify(pkg.sources));
  }

  const server = createDevApiServer({ webDir, dataDir });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    // Clean URL works
    const wsHtml = await httpRequest({ port, method: "GET", reqPath: "/workspace" });
    assert.strictEqual(wsHtml.status, 200);
    assert.ok(wsHtml.text.includes("Workspace"));

    const sameOrigin = await httpRequest({
      port, reqPath: "/api/v1/health", headers: { Origin: `http://127.0.0.1:${port}` }
    });
    assert.strictEqual(sameOrigin.status, 200);
    const otherOrigin = await httpRequest({
      port, method: "OPTIONS", reqPath: "/api/v1/getCourseOverview", headers: { Origin: "https://example.com" }
    });
    assert.strictEqual(otherOrigin.status, 403);
    const otherHost = await httpRequest({ port, reqPath: "/api/v1/health", headers: { Host: "example.com" } });
    assert.strictEqual(otherHost.status, 403);

    // Path traversal blocked
    const trav = await httpRequest({ port, method: "GET", reqPath: "/../courses/cs401/mcqs.json" });
    assert.ok(trav.status === 403 || trav.status === 404, `Expected 403/404 on traversal, got ${trav.status}`);

    // Default owner access
    const accessOwner = await httpRequest({ port, method: "POST", reqPath: "/api/v1/checkStudentAccess", body: {} });
    assert.strictEqual(accessOwner.status, 200);
    assert.strictEqual(accessOwner.json.role, "owner");
    assert.strictEqual(accessOwner.json.authorized, true);
    assert.strictEqual(accessOwner.json.entitledCourses.length, 18);

    // Unpaid test role blocked with 403
    const accessUnpaid = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/checkStudentAccess",
      headers: { "X-Test-Role": "unpaid" },
      body: {}
    });
    assert.strictEqual(accessUnpaid.status, 200);
    assert.strictEqual(accessUnpaid.json.authorized, false);
    assert.strictEqual(accessUnpaid.json.role, "student_unpaid");

    const lockedOverview = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getCourseOverview",
      headers: { "X-Test-Role": "unpaid" },
      body: { courseCode: "CS401" }
    });
    assert.strictEqual(lockedOverview.status, 403);
    assert.strictEqual(lockedOverview.json.error.code, "permission-denied");

    // Fake owner (jamalullah813@) blocked with 403
    const fakeOwner = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getExamSession",
      headers: { "X-Test-Role": "fake-owner" },
      body: { courseCode: "CS401", term: "midterm" }
    });
    assert.strictEqual(fakeOwner.status, 403);
    assert.strictEqual(fakeOwner.json.error.code, "permission-denied");

    // Guest blocked with 401
    const guestExam = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getExamSession",
      headers: { "X-Test-Role": "guest" },
      body: { courseCode: "CS401", term: "midterm" }
    });
    assert.strictEqual(guestExam.status, 401);
    assert.strictEqual(guestExam.json.error.code, "unauthenticated");

    // Paid single-course student: CS401 allowed, ISL202 denied
    const paidCs401 = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getCourseMindmap",
      headers: { "X-Test-Role": "paid", "X-Test-Courses": "CS401" },
      body: { courseCode: "CS401" }
    });
    assert.strictEqual(paidCs401.status, 200);
    assert.strictEqual(paidCs401.json.mindmap.root, "CS401 Concept Tree");

    const paidIslDenied = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getCourseMindmap",
      headers: { "X-Test-Role": "paid", "X-Test-Courses": "CS401" },
      body: { courseCode: "ISL202" }
    });
    assert.strictEqual(paidIslDenied.status, 403);

    // Guided Phase Practice: 20 stripped MCQs + 5 worked Subjectives
    const phaseRes = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getPhasePractice",
      body: { courseCode: "CS401", phaseId: 1, order: "topic" }
    });
    assert.strictEqual(phaseRes.status, 200);
    assert.strictEqual(phaseRes.json.mcqs.length, 20);
    assert.strictEqual(phaseRes.json.subjectives.length, 5);
    assert.ok(phaseRes.json.mcqs.every((m) => !("a" in m) && !("e" in m)));

    // Exam Session + Server Grading
    const examRes = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getExamSession",
      body: { courseCode: "CS401", term: "final", order: "topic", count: 5 }
    });
    assert.strictEqual(examRes.status, 200);
    assert.strictEqual(examRes.json.term, "final");
    assert.strictEqual(examRes.json.questions.length, 5);
    assert.ok(examRes.json.questions.every((q) => q.term === "final" && q.phase >= 4 && !("a" in q) && !("e" in q)));

    const submitted = {};
    examRes.json.questions.forEach((q) => {
      submitted[q.id] = 0;
    });
    const gradeRes = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/gradeExamAttempt",
      body: { courseCode: "CS401", answers: submitted }
    });
    assert.strictEqual(gradeRes.status, 200);
    assert.strictEqual(gradeRes.json.total, 5);
    assert.strictEqual(gradeRes.json.review.length, 5);
    assert.ok(gradeRes.json.review.every((r) => typeof r.correctIndex === "number" && r.explanation.length > 10));

    // Save Study Progress persists across dashboard read
    const saveProg = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/saveStudyProgress",
      body: { courseCode: "CS401", phaseId: 1, completed: true }
    });
    assert.strictEqual(saveProg.status, 200);
    assert.strictEqual(saveProg.json.progress.CS401["phase-1"].completed, true);

    // Browser Referer ?testRole=unpaid enforces locked unpaid gate automatically
    const refUnpaid = await httpRequest({
      port,
      method: "POST",
      reqPath: "/api/v1/getCourseOverview",
      headers: { Referer: `http://127.0.0.1:${port}/workspace?testRole=unpaid` },
      body: { courseCode: "CS401" }
    });
    assert.strictEqual(refUnpaid.status, 403);
    assert.strictEqual(refUnpaid.json.error.code, "permission-denied");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("18. seed-firestore pre-flight gate refuses to seed any course failing validate-data.js", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vu-seed-test-"));
  try {
    const badPkg = buildCoursePackageFixture("ISL202");
    // Corrupt MCQ with fake boilerplate explanation so pre-flight validator MUST reject
    badPkg.mcqs[0].e = "Correct Answer: A. — Verified from ISL202 solved past papers.";
    const dir = path.join(tmpDir, "isl202");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(badPkg.meta));
    fs.writeFileSync(path.join(dir, "study_plan.json"), JSON.stringify(badPkg.study_plan));
    fs.writeFileSync(path.join(dir, "modules.json"), JSON.stringify(badPkg.modules));
    fs.writeFileSync(path.join(dir, "mindmap.json"), JSON.stringify(badPkg.mindmap));
    fs.writeFileSync(path.join(dir, "mcqs.json"), JSON.stringify(badPkg.mcqs));
    fs.writeFileSync(path.join(dir, "subjectives.json"), JSON.stringify(badPkg.subjectives));
    fs.writeFileSync(path.join(dir, "glossary.json"), JSON.stringify(badPkg.glossary));
    fs.writeFileSync(path.join(dir, "sources.json"), JSON.stringify(badPkg.sources));

    const res = await seedCourses({ codes: ["ISL202"], dryRun: true, dataDir: tmpDir });
    assert.strictEqual(res.ok, false);
    assert.strictEqual(res.seeded.length, 0);
    assert.strictEqual(res.errors.length, 1);
    assert.strictEqual(res.errors[0].stage, "validation");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Execute All Tests Sequentially
// ---------------------------------------------------------------------------
(async () => {
  console.log("Running VU PrepHub Backend & Payment Security Test Suite...\n");
  let passed = 0;
  let failed = 0;

  for (const t of tests) {
    try {
      await t.fn();
      passed++;
      console.log(`  PASS: ${t.name}`);
    } catch (err) {
      failed++;
      console.error(`  FAIL: ${t.name}\n   -> ${err && err.stack ? err.stack : err}`);
    }
  }

  console.log(`\nSummary: ${passed}/${tests.length} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
})();
