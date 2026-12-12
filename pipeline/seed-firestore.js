/**
 * VU PrepHub — Validated Canonical Dataset -> Cloud Firestore Ingestion Pipeline
 *
 * Pre-flight Safety Gates:
 *  1. Runs `validateCourseDir` (`pipeline/validate-data.js`) on every target course first;
 *     aborts immediately if ANY validation, purity, watermark, or abbreviation error exists.
 *  2. Enforces strict Firestore document payload size cap (`< 900 KB`, safely under Firestore's 1 MiB limit)
 *     on every single emitted document.
 *  3. Supports `--dry-run` without requiring live Firebase credentials or `firebase-admin`.
 *
 * Target Firestore Document Paths (8 docs per course):
 *  - `courseContent/{CODE}/bundle/overview`
 *  - `courseContent/{CODE}/bundle/mindmap`
 *  - `courseContent/{CODE}/modules/phase-1` ... `phase-5`
 *  - `questionBanks/{CODE}` (server-only via firestore.rules)
 *
 * Usage:
 *  node pipeline/seed-firestore.js --dry-run
 *  node pipeline/seed-firestore.js --dry-run --course=CS401,ISL202
 *  GOOGLE_APPLICATION_CREDENTIALS=./sa.json node pipeline/seed-firestore.js --project=vu-prephub
 */
const fs = require("fs");
const path = require("path");
const { loadCourseDir, validateCourseObject, REQUIRED_FILES } = require("./validate-data");
const { CANONICAL_COURSES } = require("../functions/auth-guard");
const { buildLessonOutline } = require("../functions/lesson-outline");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_DIR = path.join(ROOT, "data", "courses");
const MAX_DOC_BYTES = 900 * 1024; // 900 KB strict ceiling (Firestore hard limit = 1 MiB)

/**
 * Alias for canonical course pre-flight validation.
 */
function validateCourseDir(courseCode) {
  return loadCourseDir(courseCode);
}

/**
 * Loads all 8 canonical JSON files for a validated course directory.
 */
function loadCoursePackage(courseCode, dataDir = DEFAULT_DATA_DIR) {
  const codeL = String(courseCode || "").toLowerCase().trim();
  const codeU = codeL.toUpperCase();
  const dir = path.join(dataDir, codeL);

  const pkg = { code: codeU };
  for (const fileName of REQUIRED_FILES) {
    const fp = path.join(dir, fileName);
    if (!fs.existsSync(fp)) {
      throw new Error(`Missing required file ${fileName} in ${dir}`);
    }
    pkg[fileName.replace(".json", "")] = JSON.parse(fs.readFileSync(fp, "utf8"));
  }
  return pkg;
}

/**
 * Transforms a canonical 8-file course package into the exact 8 Firestore documents.
 */
function buildFirestoreDocsForCourse(pkg, updatedAt = new Date().toISOString()) {
  const codeU = String((pkg && (pkg.code || (pkg.meta && pkg.meta.code))) || "").toUpperCase().trim();
  if (!codeU) {
    throw new Error("Cannot build Firestore documents without course code.");
  }

  const docs = [];

  docs.push({
    docPath: `courseContent/${codeU}/bundle/overview`,
    data: {
      code: codeU,
      meta: pkg.meta,
      studyPlan: pkg.study_plan,
      sources: pkg.sources,
      lessons: buildLessonOutline(pkg.modules),
      glossary: pkg.glossary,
      schemaVersion: "2.0.0",
      updatedAt
    }
  });

  docs.push({
    docPath: `courseContent/${codeU}/bundle/mindmap`,
    data: {
      code: codeU,
      root: pkg.mindmap.root,
      branches: pkg.mindmap.branches,
      schemaVersion: "2.0.0",
      updatedAt
    }
  });

  const phases = (pkg.modules && Array.isArray(pkg.modules.phases)) ? pkg.modules.phases : [];
  for (const phase of phases) {
    const pid = Number(phase.id);
    docs.push({
      docPath: `courseContent/${codeU}/modules/phase-${pid}`,
      data: {
        code: codeU,
        ...phase,
        schemaVersion: "2.0.0",
        updatedAt
      }
    });
  }

  docs.push({
    docPath: `questionBanks/${codeU}`,
    data: {
      code: codeU,
      mcqs: pkg.mcqs,
      subjectives: pkg.subjectives,
      mcqCount: Array.isArray(pkg.mcqs) ? pkg.mcqs.length : 0,
      subjectiveCount: Array.isArray(pkg.subjectives) ? pkg.subjectives.length : 0,
      schemaVersion: "2.0.0",
      updatedAt
    }
  });

  return docs;
}

/**
 * Checks UTF-8 JSON payload size of every Firestore document against MAX_DOC_BYTES (< 900 KB).
 */
function checkDocSizes(docs, maxBytes = MAX_DOC_BYTES) {
  const violations = [];
  const report = [];

  for (const item of docs) {
    const bytes = Buffer.byteLength(JSON.stringify(item.data), "utf8");
    const kb = Number((bytes / 1024).toFixed(2));
    report.push({ docPath: item.docPath, bytes, kb });
    if (bytes >= maxBytes) {
      violations.push(
        `Document ${item.docPath} is ${kb} KB (${bytes} bytes), exceeding the ${(maxBytes / 1024).toFixed(0)} KB safety ceiling.`
      );
    }
  }

  return {
    ok: violations.length === 0,
    maxBytes,
    report,
    violations
  };
}

function loadFirebaseAdmin() {
  const candidates = [
    path.join(ROOT, "functions", "node_modules", "firebase-admin"),
    "firebase-admin"
  ];
  for (const modPath of candidates) {
    try {
      return require(modPath);
    } catch (_) {}
  }
  throw new Error(
    'firebase-admin is not installed. Run "npm install" inside "functions/" before live seeding, or pass --dry-run to validate payloads locally.'
  );
}

function discoverCourseDirs(dataDir = DEFAULT_DATA_DIR) {
  if (!fs.existsSync(dataDir)) return [];
  const canonicalRank = new Map(CANONICAL_COURSES.map((c, idx) => [c, idx]));
  const dirs = fs
    .readdirSync(dataDir)
    .filter((d) => {
      try {
        return fs.statSync(path.join(dataDir, d)).isDirectory();
      } catch (_) {
        return false;
      }
    });

  dirs.sort((a, b) => {
    const ra = canonicalRank.has(a.toUpperCase()) ? canonicalRank.get(a.toUpperCase()) : 999;
    const rb = canonicalRank.has(b.toUpperCase()) ? canonicalRank.get(b.toUpperCase()) : 999;
    if (ra !== rb) return ra - rb;
    return a.localeCompare(b);
  });

  return dirs.map((d) => d.toUpperCase());
}

/**
 * Validates, size-checks, and (unless dryRun === true) uploads courses to Firestore.
 */
async function seedCourses({
  codes = null,
  dryRun = true,
  dataDir = DEFAULT_DATA_DIR,
  projectId = "vu-prephub",
  db = null,
  skipPartial = false
} = {}) {
  const targets = Array.isArray(codes) && codes.length > 0
    ? codes.map((c) => String(c).toUpperCase().trim()).filter(Boolean)
    : discoverCourseDirs(dataDir);

  if (targets.length === 0) {
    return {
      ok: true,
      dryRun,
      seeded: [],
      skipped: [],
      errors: [],
      totalDocs: 0,
      maxDocBytesObserved: 0
    };
  }

  let firestoreDb = db;
  let adminSdk = null;
  if (!dryRun && !firestoreDb) {
    adminSdk = loadFirebaseAdmin();
    if (!adminSdk.apps || adminSdk.apps.length === 0) {
      adminSdk.initializeApp({ projectId });
    }
    firestoreDb = adminSdk.firestore();
  }

  const seeded = [];
  const skipped = [];
  const errors = [];
  let totalDocs = 0;
  let maxDocBytesObserved = 0;

  for (const codeU of targets) {
    const courseDir = path.join(dataDir, codeU.toLowerCase());
    if (skipPartial) {
      const missingAny = REQUIRED_FILES.some((f) => !fs.existsSync(path.join(courseDir, f)));
      if (missingAny) {
        skipped.push({ code: codeU, reason: "partial course directory (missing 1 or more JSON files)" });
        continue;
      }
    }

    // 1. Pre-flight canonical validation gate
    let pkg;
    let validation;
    if (path.resolve(dataDir) === path.resolve(DEFAULT_DATA_DIR)) {
      validation = validateCourseDir(codeU);
      if (validation.ok) {
        pkg = loadCoursePackage(codeU, dataDir);
      }
    } else {
      try {
        pkg = loadCoursePackage(codeU, dataDir);
        validation = validateCourseObject(pkg);
      } catch (err) {
        validation = { ok: false, errors: [err.message] };
      }
    }
    if (!validation.ok) {
      errors.push({
        code: codeU,
        stage: "validation",
        messages: validation.errors
      });
      continue;
    }

    // 2. Build all 8 Firestore documents & verify < 900 KB limit
    const docs = buildFirestoreDocsForCourse(pkg);
    const sizeCheck = checkDocSizes(docs, MAX_DOC_BYTES);

    for (const r of sizeCheck.report) {
      if (r.bytes > maxDocBytesObserved) maxDocBytesObserved = r.bytes;
    }

    if (!sizeCheck.ok) {
      errors.push({
        code: codeU,
        stage: "size-limit",
        messages: sizeCheck.violations
      });
      continue;
    }

    // 3. Upload atomically per course in live mode
    if (!dryRun) {
      const batch = firestoreDb.batch();
      const serverTs =
        adminSdk && adminSdk.firestore && adminSdk.firestore.FieldValue
          ? adminSdk.firestore.FieldValue.serverTimestamp()
          : new Date().toISOString();

      for (const docItem of docs) {
        const ref = firestoreDb.doc(docItem.docPath);
        batch.set(ref, { ...docItem.data, updatedAt: serverTs });
      }
      await batch.commit();
    }

    totalDocs += docs.length;
    seeded.push({
      code: codeU,
      docCount: docs.length,
      docs: sizeCheck.report
    });
  }

  return {
    ok: errors.length === 0,
    dryRun,
    seeded,
    skipped,
    errors,
    totalDocs,
    maxDocBytesObserved
  };
}

if (require.main === module) {
  (async () => {
    const dryRun = process.argv.includes("--dry-run");
    const skipPartial = process.argv.includes("--skip-partial");
    const courseArg = process.argv.find((a) => a.startsWith("--course="));
    const projectArg = process.argv.find((a) => a.startsWith("--project="));
    const codes = courseArg
      ? courseArg.replace("--course=", "").split(",").map((s) => s.trim()).filter(Boolean)
      : null;
    const projectId = projectArg ? projectArg.replace("--project=", "").trim() : "vu-prephub";

    const modeLabel = dryRun ? "DRY-RUN" : `LIVE (${projectId})`;
    console.log(`[seed-firestore] Starting ${modeLabel} ingestion check...`);

    try {
      const res = await seedCourses({ codes, dryRun, projectId, skipPartial });
      for (const item of res.seeded) {
        const largest = item.docs.reduce((m, d) => (d.bytes > m.bytes ? d : m), { kb: 0, docPath: "" });
        console.log(
          `  OK   | ${item.code.padEnd(7)} | ${item.docCount} docs | largest: ${largest.kb} KB (${largest.docPath})`
        );
      }
      for (const s of res.skipped) {
        console.log(`  SKIP | ${s.code.padEnd(7)} | ${s.reason}`);
      }
      for (const e of res.errors) {
        console.error(`  FAIL | ${e.code.padEnd(7)} | [${e.stage}] ${e.messages.length} error(s):`);
        e.messages.slice(0, 10).forEach((m) => console.error("         -", m));
      }
      console.log(
        `\n[seed-firestore] Done (${modeLabel}): ${res.seeded.length} course(s), ${res.totalDocs} doc(s), max payload ${(res.maxDocBytesObserved / 1024).toFixed(2)} KB (< 900 KB limit).`
      );
      if (!res.ok) process.exit(1);
    } catch (err) {
      console.error("[seed-firestore] FATAL:", err.message);
      process.exit(1);
    }
  })();
}

module.exports = {
  MAX_DOC_BYTES,
  validateCourseDir,
  loadCoursePackage,
  buildFirestoreDocsForCourse,
  checkDocSizes,
  discoverCourseDirs,
  seedCourses
};
