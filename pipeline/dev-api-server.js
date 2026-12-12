/**
 * VU PrepHub — Local Loopback Static & Authenticated API Mirror Server (127.0.0.1 ONLY)
 *
 * Serves:
 *  1. Public static files from `web/` with clean URLs (`/workspace`, `/catalog`, `/pricing`,
 *     `/login`, `/checkout`, `/privacy`, `/terms`, `/account-deletion`, `/dashboard`) plus
 *     legacy `/courses/*` fallback until Phase 5 retires legacy static pages.
 *  2. Authenticated `/api/v1/*` JSON POST endpoints with the EXACT Cloud Functions contract:
 *       - POST /api/v1/checkStudentAccess
 *       - POST /api/v1/getStudentDashboard
 *       - POST /api/v1/getCourseOverview
 *       - POST /api/v1/getCourseModule
 *       - POST /api/v1/getCourseMindmap
 *       - POST /api/v1/getPhasePractice
 *       - POST /api/v1/getExamSession
 *       - POST /api/v1/gradeExamAttempt
 *       - POST /api/v1/saveStudyProgress
 *       - POST /api/v1/createOrder
 *       - GET  /api/v1/health
 *  3. Reads canonical JSON datasets live from `data/courses/<code_lower>/` and executes the
 *     exact same pure helpers & handlers from `functions/auth-guard.js` and `functions/content-api.js`.
 *  4. Supports local QA role simulation via `X-Test-Role` header or `?testRole=` query param
 *     (`owner` [default], `unpaid`, `guest`, `paid`, `unverified`, `expired`, `fake-owner`).
 *
 * Usage:
 *  node pipeline/dev-api-server.js
 *  node pipeline/dev-api-server.js --port=8081
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const {
  HttpsError,
  CANONICAL_COURSES,
  resolveUserAccess,
  calculateBundlePKR
} = require("../functions/auth-guard");
const { createContentHandlers } = require("../functions/content-api");
const { buildLessonOutline } = require("../functions/lesson-outline");
const { generateTxnRefNo } = require("../functions/jazzcash");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_WEB_DIR = path.join(ROOT, "web");
const DEFAULT_DATA_DIR = path.join(ROOT, "data", "courses");
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB JSON request body limit

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const ERROR_HTTP_STATUS = {
  "invalid-argument": 400,
  "unauthenticated": 401,
  "permission-denied": 403,
  "not-found": 404,
  "already-exists": 409,
  "failed-precondition": 412,
  "resource-exhausted": 429,
  "internal": 500
};

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (_) {
    return null;
  }
}

function makeSnap(exists, dataObj) {
  return {
    exists: Boolean(exists),
    data: () => (exists ? dataObj : undefined)
  };
}

/**
 * Firestore-compatible local filesystem adapter so `functions/content-api.js` and
 * `functions/auth-guard.js` execute 100% identically against `data/courses/<code_lower>/`.
 */
function createLocalFsDb({ dataDir = DEFAULT_DATA_DIR, usersStore, attemptsLog }) {
  function coursePath(courseCode, fileName) {
    return path.join(dataDir, String(courseCode || "").toLowerCase().trim(), fileName);
  }

  return {
    collection(colName) {
      if (colName === "users") {
        return {
          doc(uid) {
            return {
              async get() {
                const u = usersStore.get(uid);
                return makeSnap(Boolean(u), u ? { ...u } : undefined);
              },
              async set(payload, opts) {
                const prev = (opts && opts.merge && usersStore.get(uid)) || {};
                usersStore.set(uid, { ...prev, ...payload });
              }
            };
          }
        };
      }

      if (colName === "courseContent") {
        return {
          doc(courseCode) {
            const codeU = String(courseCode || "").toUpperCase().trim();
            return {
              collection(subCol) {
                if (subCol === "bundle") {
                  return {
                    doc(docId) {
                      return {
                        async get() {
                          if (docId === "overview") {
                            const meta = readJsonSafe(coursePath(codeU, "meta.json"));
                            const studyPlan = readJsonSafe(coursePath(codeU, "study_plan.json"));
                            const sources = readJsonSafe(coursePath(codeU, "sources.json"));
                            const glossary = readJsonSafe(coursePath(codeU, "glossary.json"));
                            if (!meta || !studyPlan) return makeSnap(false);
                            return makeSnap(true, {
                              code: codeU,
                              meta,
                              studyPlan,
                              lessons: buildLessonOutline(readJsonSafe(coursePath(codeU, "modules.json"))),
                              sources: sources || null,
                              glossary: Array.isArray(glossary) ? glossary : []
                            });
                          }
                          if (docId === "mindmap") {
                            const mm = readJsonSafe(coursePath(codeU, "mindmap.json"));
                            if (!mm) return makeSnap(false);
                            return makeSnap(true, {
                              code: codeU,
                              root: mm.root || "",
                              branches: Array.isArray(mm.branches) ? mm.branches : []
                            });
                          }
                          return makeSnap(false);
                        }
                      };
                    }
                  };
                }

                if (subCol === "modules") {
                  return {
                    doc(phaseDocId) {
                      return {
                        async get() {
                          const match = /^phase-(\d+)$/i.exec(String(phaseDocId || ""));
                          if (!match) return makeSnap(false);
                          const pid = Number(match[1]);
                          const mods = readJsonSafe(coursePath(codeU, "modules.json"));
                          const phases = mods && Array.isArray(mods.phases) ? mods.phases : [];
                          const found = phases.find((p) => Number(p.id) === pid);
                          if (!found) return makeSnap(false);
                          return makeSnap(true, { code: codeU, ...found });
                        }
                      };
                    }
                  };
                }

                return { doc: () => ({ async get() { return makeSnap(false); } }) };
              }
            };
          }
        };
      }

      if (colName === "questionBanks") {
        return {
          doc(courseCode) {
            const codeU = String(courseCode || "").toUpperCase().trim();
            return {
              async get() {
                const mcqs = readJsonSafe(coursePath(codeU, "mcqs.json"));
                const subjectives = readJsonSafe(coursePath(codeU, "subjectives.json"));
                if (!Array.isArray(mcqs)) return makeSnap(false);
                return makeSnap(true, {
                  code: codeU,
                  mcqs,
                  subjectives: Array.isArray(subjectives) ? subjectives : []
                });
              }
            };
          }
        };
      }

      if (colName === "examAttempts") {
        return {
          async add(record) {
            attemptsLog.push({ id: `ATT-${attemptsLog.length + 1}`, ...record });
          }
        };
      }

      return { doc: () => ({ async get() { return makeSnap(false); } }) };
    }
  };
}

/**
 * Resolves simulated auth context for local loopback QA testing.
 * Defaults to platform owner (`jamalullah830@gmail.com`) unless `X-Test-Role` or `?testRole=` overrides it.
 */
function buildLocalAuthContext(req, parsedUrl, usersStore) {
  let refererParams = null;
  if (req.headers.referer) {
    try {
      const refUrl = new URL(req.headers.referer);
      if (refUrl.hostname === "127.0.0.1" || refUrl.hostname === "localhost") {
        refererParams = refUrl.searchParams;
      }
    } catch (_) {}
  }

  const roleHeader = req.headers["x-test-role"];
  const roleQuery = parsedUrl.searchParams.get("testRole") || (refererParams && refererParams.get("testRole"));
  const role = String(roleHeader || roleQuery || "owner").trim().toLowerCase();

  if (role === "guest" || role === "signed-out") {
    return null;
  }

  if (role === "unpaid") {
    const uid = "local-test-unpaid";
    if (!usersStore.has(uid)) {
      usersStore.set(uid, {
        email: "student@vu.edu.pk",
        paymentStatus: "unpaid",
        entitledCourses: [],
        progress: {}
      });
    }
    return {
      uid,
      token: { email: "student@vu.edu.pk", email_verified: true }
    };
  }

  if (role === "unverified") {
    const uid = "local-test-unverified";
    usersStore.set(uid, {
      email: "unverified@vu.edu.pk",
      paymentStatus: "paid",
      expiresAt: Date.now() + 150 * 86400000,
      entitledCourses: ["CS401"],
      progress: {}
    });
    return {
      uid,
      token: { email: "unverified@vu.edu.pk", email_verified: false }
    };
  }

  if (role === "expired") {
    const uid = "local-test-expired";
    usersStore.set(uid, {
      email: "expired@vu.edu.pk",
      paymentStatus: "paid",
      expiresAt: Date.now() - 86400000,
      entitledCourses: ["CS401"],
      progress: {}
    });
    return {
      uid,
      token: { email: "expired@vu.edu.pk", email_verified: true }
    };
  }

  if (role === "fake-owner" || role === "813") {
    const uid = "local-test-813";
    usersStore.set(uid, {
      email: "jamalullah813@gmail.com",
      paymentStatus: "unpaid",
      entitledCourses: [],
      progress: {}
    });
    return {
      uid,
      token: { email: "jamalullah813@gmail.com", email_verified: true }
    };
  }

  if (role === "paid") {
    const uid = "local-test-paid";
    const coursesRaw =
      req.headers["x-test-courses"] ||
      parsedUrl.searchParams.get("testCourses") ||
      (refererParams && refererParams.get("testCourses")) ||
      "CS401";
    const courses = String(coursesRaw)
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const prev = usersStore.get(uid) || {};
    usersStore.set(uid, {
      email: "paid.student@vu.edu.pk",
      paymentStatus: "paid",
      expiresAt: Date.now() + 150 * 86400000,
      entitledCourses: courses,
      progress: prev.progress || {}
    });
    return {
      uid,
      token: { email: "paid.student@vu.edu.pk", email_verified: true }
    };
  }

  // Default: platform owner Jamalullah830 for uninterrupted local study
  const ownerUid = "local-owner-jamalullah830";
  if (!usersStore.has(ownerUid)) {
    usersStore.set(ownerUid, {
      email: "jamalullah830@gmail.com",
      paymentStatus: "owner",
      entitledCourses: [...CANONICAL_COURSES],
      progress: {}
    });
  }
  return {
    uid: ownerUid,
    token: { email: "jamalullah830@gmail.com", email_verified: true }
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new HttpsError("invalid-argument", "Request body exceeds 1 MB limit."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        // Seamlessly accept both direct JSON payload `{ courseCode }` and Firebase callable `{ data: { courseCode } }`
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          parsed.data &&
          typeof parsed.data === "object" &&
          Object.keys(parsed).length === 1
        ) {
          return resolve(parsed.data);
        }
        resolve(parsed);
      } catch (_) {
        reject(new HttpsError("invalid-argument", "Invalid JSON request body."));
      }
    });
    req.on("error", (err) => reject(err));
  });
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  });
  res.end(body);
}

function resolveStaticFile(webDir, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname || "/");
  } catch (_) {
    return { status: 400 };
  }

  // Reject null bytes, Windows backslashes, and explicit traversal segments
  if (decoded.includes("\0") || decoded.includes("\\") || /(?:^|\/)\.\.(?:\/|$)/.test(decoded)) {
    return { status: 403 };
  }

  const normalizedRel = decoded.replace(/^\/+/, "");
  const rootResolved = path.resolve(webDir);

  const candidates = [];
  if (!normalizedRel) {
    candidates.push(path.join(rootResolved, "index.html"));
  } else {
    const direct = path.resolve(rootResolved, normalizedRel);
    candidates.push(direct);
    if (!path.extname(direct)) {
      candidates.push(`${direct}.html`);
      candidates.push(path.join(direct, "index.html"));
    }
  }

  for (const candidate of candidates) {
    // Enforce strict confinement inside webDir
    const rel = path.relative(rootResolved, candidate);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      return { status: 403 };
    }
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return { status: 200, filePath: candidate };
      }
    } catch (_) {}
  }

  const notFoundPage = path.join(rootResolved, "404.html");
  if (fs.existsSync(notFoundPage)) {
    return { status: 404, filePath: notFoundPage };
  }
  return { status: 404 };
}

function listAvailableCourses(dataDir) {
  if (!fs.existsSync(dataDir)) return [];
  return fs
    .readdirSync(dataDir)
    .filter((d) => {
      const full = path.join(dataDir, d);
      try {
        return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, "meta.json"));
      } catch (_) {
        return false;
      }
    })
    .map((d) => d.toUpperCase())
    .sort();
}

function createDevApiServer({
  webDir = DEFAULT_WEB_DIR,
  dataDir = DEFAULT_DATA_DIR
} = {}) {
  const usersStore = new Map();
  const attemptsLog = [];
  const localDb = createLocalFsDb({ dataDir, usersStore, attemptsLog });
  const contentHandlers = createContentHandlers(localDb, null);

  const apiRoutes = {
    async checkStudentAccess(reqCtx) {
      const access = await resolveUserAccess(localDb, reqCtx.auth);
      return {
        authenticated: access.authenticated,
        authorized: access.authorized,
        role: access.role,
        email: access.email,
        emailVerified: access.emailVerified,
        paymentStatus: access.paymentStatus,
        entitledCourses: access.entitledCourses
      };
    },
    getStudentDashboard: contentHandlers.getStudentDashboard,
    getCourseOverview: contentHandlers.getCourseOverview,
    getCourseModule: contentHandlers.getCourseModule,
    getCourseMindmap: contentHandlers.getCourseMindmap,
    getPhasePractice: contentHandlers.getPhasePractice,
    getExamSession: contentHandlers.getExamSession,
    gradeExamAttempt: contentHandlers.gradeExamAttempt,
    saveStudyProgress: contentHandlers.saveStudyProgress,
    async createOrder(reqCtx) {
      if (!reqCtx.auth) throw new HttpsError("unauthenticated", "Sign in required to create an order.");
      const { courses } = reqCtx.data || {};
      const pricing = calculateBundlePKR(courses);
      const txnRefNo = generateTxnRefNo();
      const billRef = "VUP" + txnRefNo.slice(-10);
      return {
        orderId: txnRefNo,
        txnRefNo,
        referenceId: billRef,
        ...pricing,
        currency: "PKR",
        status: "pending"
      };
    }
  };

  const server = http.createServer(async (req, res) => {
    const host = req.headers.host;
    const origin = req.headers.origin;
    const parsedUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = parsedUrl.pathname;
    if (!/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(host || "") ||
        (origin && origin !== `http://${host}`) ||
        (pathname.startsWith("/api/v1/") && req.headers["sec-fetch-site"] === "cross-site")) {
      sendJson(res, 403, { error: { code: "permission-denied", message: "Local same-origin requests only." } });
      return;
    }
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // 1. Local API Mirror (/api/v1/*)
    if (pathname.startsWith("/api/v1/")) {
      const endpoint = pathname.slice("/api/v1/".length).replace(/\/+$/, "");

      if (endpoint === "health" && req.method === "GET") {
        sendJson(res, 200, {
          ok: true,
          mode: "local-dev-mirror",
          host: "127.0.0.1",
          coursesAvailable: listAvailableCourses(dataDir)
        });
        return;
      }

      if (req.method !== "POST") {
        sendJson(res, 405, { error: { code: "method-not-allowed", message: "Use POST for /api/v1/* endpoints." } });
        return;
      }

      const handler = apiRoutes[endpoint];
      if (!handler) {
        sendJson(res, 404, { error: { code: "not-found", message: `Unknown API endpoint: ${endpoint}` } });
        return;
      }

      try {
        const body = await readJsonBody(req);
        const auth = buildLocalAuthContext(req, parsedUrl, usersStore);
        const result = await handler({ auth, data: body });
        sendJson(res, 200, result);
      } catch (err) {
        const code = (err && err.code) || "internal";
        const httpStatus = ERROR_HTTP_STATUS[code] || 500;
        sendJson(res, httpStatus, {
          error: {
            code,
            message: (err && err.message) || "Internal server error"
          }
        });
      }
      return;
    }

    // 2. Public Static Files & Clean URLs from web/
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Method Not Allowed");
      return;
    }

    const resolved = resolveStaticFile(webDir, pathname);
    if (resolved.status === 403 || resolved.status === 400) {
      res.writeHead(resolved.status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(resolved.status === 403 ? "Forbidden" : "Bad Request");
      return;
    }

    if (!resolved.filePath) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(resolved.filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const headers = {
      "Content-Type": mime,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=60"
    };

    res.writeHead(resolved.status, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(resolved.filePath).pipe(res);
  });

  return server;
}

if (require.main === module) {
  const portArg = process.argv.find((a) => a.startsWith("--port="));
  const port = Number(portArg ? portArg.replace("--port=", "") : process.env.PORT || 8080);
  const server = createDevApiServer();
  // STRICTLY loopback 127.0.0.1 ONLY (never 0.0.0.0)
  server.listen(port, "127.0.0.1", () => {
    console.log(`[dev-api-server] VU PrepHub local mirror listening on http://127.0.0.1:${port}`);
    console.log(`[dev-api-server] Static web root: ${DEFAULT_WEB_DIR}`);
    console.log(`[dev-api-server] Canonical data dir: ${DEFAULT_DATA_DIR}`);
    console.log(`[dev-api-server] Available courses: ${listAvailableCourses(DEFAULT_DATA_DIR).join(", ") || "(awaiting Phase 1 batch)"}`);
  });
}

module.exports = {
  createLocalFsDb,
  createDevApiServer,
  resolveStaticFile
};
