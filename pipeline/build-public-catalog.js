/**
 * VU PrepHub — Public-Only Course Catalog Builder
 *
 * Reads valid canonical course packages from `data/courses/<code_lower>/{meta.json, study_plan.json}`,
 * sorts them in canonical 18-course order, strips ALL private/internal fields, runs a strict
 * public-purity self-audit, and writes `web/js/public-catalog.js` defining `window.VU_PUBLIC_CATALOG`.
 *
 * Security Guarantees:
 *  - STRICTLY ZERO `/courses/` paths
 *  - STRICTLY ZERO `/dashboard` paths
 *  - STRICTLY ZERO raw stat strings under headings (e.g., "5 Phases · 181 MCQs · 33 Subjectives")
 *  - STRICTLY ZERO full question banks
 *  - Emits ONLY whitelisted public keys:
 *      { code, title, shortTitle, track, credits, instructor, overview,
 *        midtermLectures, finalLectures, midtermTopics, finalTopics, sampleMcq }
 */
const fs = require("fs");
const path = require("path");
const { CANONICAL_COURSES } = require("../functions/auth-guard");
const { plainQuestionOption } = require("../functions/question-options");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_DIR = path.join(ROOT, "data", "courses");
const DEFAULT_OUT_FILE = path.join(ROOT, "web", "js", "public-catalog.js");

const PUBLIC_ENTRY_KEYS = Object.freeze([
  "code",
  "title",
  "shortTitle",
  "track",
  "credits",
  "instructor",
  "overview",
  "midtermLectures",
  "finalLectures",
  "midtermTopics",
  "finalTopics",
  "sampleMcq"
]);

const FORBIDDEN_PUBLIC_PATTERNS = [
  { name: "private /courses/ route", re: /\/courses\//i },
  { name: "private /dashboard route", re: /\/dashboard\b/i },
  { name: "legacy static bank reference", re: /questions_data\.js/i },
  { name: "raw stat clutter string", re: /\b\d+\s+(?:MCQs|Subjectives|SVGs)\b|\b\d+\s+Phases\s*[·•]/i }
];

function extractTermTopics(termBlock, lectureTopics) {
  if (Array.isArray(lectureTopics)) {
    const topics = lectureTopics.filter((topic) => typeof topic === "string").map((topic) => topic.trim()).filter(Boolean);
    if (topics.length) return topics;
  }
  if (!termBlock || !Array.isArray(termBlock.weeks)) return [];
  return termBlock.weeks
    .slice()
    .sort((a, b) => Number(a.week || 0) - Number(b.week || 0))
    .map((w) => String((w && w.title) || "").trim())
    .filter(Boolean);
}

function sanitizeSampleMcq(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (!raw.q || !Array.isArray(raw.o) || raw.o.length !== 4 || !Number.isInteger(raw.a)) {
    return null;
  }
  return {
    q: String(raw.q).trim(),
    o: raw.o.map((opt) => plainQuestionOption(opt).trim()),
    a: Number(raw.a),
    e: String(raw.e || "").trim(),
    term: String(raw.term || "midterm").trim().toLowerCase(),
    topic: String(raw.topic || "").trim()
  };
}

function buildPublicEntry(meta, studyPlan) {
  const code = String((meta && meta.code) || "").toUpperCase().trim();
  const title = String((meta && meta.title) || "").trim();
  const shortTitle = String((meta && meta.shortTitle) || title).trim();
  const track = String((meta && meta.track) || "").trim().toLowerCase();
  const credits = Number(meta && meta.credits);
  const instructor = String((meta && meta.instructor) || "").trim();
  const overview = String((meta && meta.overview) || "").trim();
  const midtermLectures = String((meta && meta.midtermLectures) || "").trim();
  const finalLectures = String((meta && meta.finalLectures) || "").trim();
  const midtermTopics = extractTermTopics(studyPlan && studyPlan.midterm, meta?.midtermTopics);
  const finalTopics = extractTermTopics(studyPlan && studyPlan.final, meta?.finalTopics);
  const sampleMcq = sanitizeSampleMcq(meta && meta.sampleMcq);

  if (
    !code || !title || !shortTitle || !track || !Number.isFinite(credits) ||
    !instructor || !overview || !midtermLectures || !finalLectures ||
    midtermTopics.length === 0 || finalTopics.length === 0 || !sampleMcq
  ) {
    return null;
  }

  return {
    code,
    title,
    shortTitle,
    track,
    credits,
    instructor,
    overview,
    midtermLectures,
    finalLectures,
    midtermTopics,
    finalTopics,
    sampleMcq
  };
}

/**
 * Audits serialized public catalog entries & JS payload against all leak/clutter rules.
 * Throws if any forbidden path, raw stat clutter, or non-whitelisted key is detected.
 */
function assertCatalogPublicPurity(entries, serializedJs) {
  const allowedKeys = new Set(PUBLIC_ENTRY_KEYS);
  for (const entry of entries) {
    const keys = Object.keys(entry);
    for (const k of keys) {
      if (!allowedKeys.has(k)) {
        throw new Error(`Public catalog leak: non-whitelisted key "${k}" on course ${entry.code || "UNKNOWN"}.`);
      }
    }
    for (const reqKey of PUBLIC_ENTRY_KEYS) {
      if (!(reqKey in entry)) {
        throw new Error(`Public catalog entry missing required key "${reqKey}" on course ${entry.code || "UNKNOWN"}.`);
      }
    }
  }

  const text = String(serializedJs || JSON.stringify(entries));
  for (const rule of FORBIDDEN_PUBLIC_PATTERNS) {
    if (rule.re.test(text)) {
      throw new Error(`Public catalog purity check FAILED: found ${rule.name} (${rule.re}).`);
    }
  }
}

function buildPublicCatalog({
  dataDir = DEFAULT_DATA_DIR,
  outFile = DEFAULT_OUT_FILE,
  write = true,
  strict = false
} = {}) {
  const canonicalRank = new Map(CANONICAL_COURSES.map((c, idx) => [c, idx]));
  const entries = [];
  const skipped = [];

  if (fs.existsSync(dataDir)) {
    const dirs = fs
      .readdirSync(dataDir)
      .filter((d) => {
        try {
          return fs.statSync(path.join(dataDir, d)).isDirectory();
        } catch (_) {
          return false;
        }
      });

    // Sort strictly by canonical 18-course order (any unknown extra folders sort alphabetically after)
    dirs.sort((a, b) => {
      const ra = canonicalRank.has(a.toUpperCase()) ? canonicalRank.get(a.toUpperCase()) : 999;
      const rb = canonicalRank.has(b.toUpperCase()) ? canonicalRank.get(b.toUpperCase()) : 999;
      if (ra !== rb) return ra - rb;
      return a.localeCompare(b);
    });

    for (const dirName of dirs) {
      const courseDir = path.join(dataDir, dirName);
      const metaPath = path.join(courseDir, "meta.json");
      const planPath = path.join(courseDir, "study_plan.json");
      const codeU = dirName.toUpperCase();

      if (!fs.existsSync(metaPath) || !fs.existsSync(planPath)) {
        skipped.push({ code: codeU, reason: "missing meta.json or study_plan.json (partial batch)" });
        continue;
      }

      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
        const studyPlan = JSON.parse(fs.readFileSync(planPath, "utf8"));
        const entry = buildPublicEntry(meta, studyPlan);
        if (!entry) {
          skipped.push({ code: codeU, reason: "incomplete public metadata or study_plan fields" });
          continue;
        }
        entries.push(entry);
      } catch (err) {
        skipped.push({ code: codeU, reason: `JSON parse error: ${err.message}` });
      }
    }
  }

  if (strict && entries.length < CANONICAL_COURSES.length) {
    throw new Error(
      `Strict catalog build requires all ${CANONICAL_COURSES.length} canonical courses (found ${entries.length}).`
    );
  }

  const header = [
    "/**",
    " * Auto-generated by pipeline/build-public-catalog.js — PUBLIC MARKETING CATALOG ONLY.",
    " * Strictly zero private routes, zero dashboard links, zero raw stat clutter, zero paid banks.",
    " */",
    ""
  ].join("\n");

  const serializedJs = `${header}window.VU_PUBLIC_CATALOG = ${JSON.stringify(entries, null, 2)};\n`;
  assertCatalogPublicPurity(entries, serializedJs);

  if (write) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, serializedJs, "utf8");
  }

  return {
    ok: true,
    count: entries.length,
    totalCanonical: CANONICAL_COURSES.length,
    entries,
    skipped,
    outFile,
    serializedJs
  };
}

if (require.main === module) {
  const strict = process.argv.includes("--strict");
  try {
    const res = buildPublicCatalog({ strict, write: true });
    console.log(
      `[build-public-catalog] Generated ${res.count}/${res.totalCanonical} public course entries -> ${res.outFile}`
    );
    if (res.skipped.length) {
      for (const s of res.skipped) {
        console.log(`  SKIP ${s.code}: ${s.reason}`);
      }
    }
    console.log("[build-public-catalog] Public purity audit PASSED (0 leaks, 0 private paths, 0 raw stat clutter).");
  } catch (err) {
    console.error("[build-public-catalog] ERROR:", err.message);
    process.exit(1);
  }
}

module.exports = {
  PUBLIC_ENTRY_KEYS,
  FORBIDDEN_PUBLIC_PATTERNS,
  extractTermTopics,
  sanitizeSampleMcq,
  buildPublicEntry,
  assertCatalogPublicPurity,
  buildPublicCatalog
};
