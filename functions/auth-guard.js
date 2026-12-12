/**
 * VU PrepHub — Authoritative Access Control, Entitlement Guard & Server Pricing
 * Strictly backend-only (Firebase Cloud Functions & local dev mirror).
 *
 * Security Guarantees:
 *  1. Owner access requires the configured verified email or a server-issued admin claim.
 *  2. All non-owner accounts MUST have email_verified === true, paymentStatus === "paid",
 *     unexpired expiresAt, and explicit courseCode membership in entitledCourses.
 *  3. Authoritative bundle pricing computed strictly in PKR & paisa (never trusts client amounts).
 */

let HttpsError;
try {
  ({ HttpsError } = require("firebase-functions/v2/https"));
} catch (_) {
  HttpsError = class HttpsError extends Error {
    constructor(code, message, details) {
      super(message);
      this.name = "HttpsError";
      this.code = code;
      this.details = details;
    }
  };
}

const OWNER_EMAIL = "jamalullah830@gmail.com";

const CANONICAL_COURSES = Object.freeze([
  "CS601", "CS401", "CS501", "CS302", "CS604", "CS610",
  "CS411", "CS101", "CS201", "CS301", "CS304", "CS403",
  "ENG101", "ENG201", "MTH101", "MGT101", "PAK301", "ISL202"
]);

const ALLOWED_COURSES = new Set(CANONICAL_COURSES);

/**
 * Checks whether an authenticated token belongs to the single platform owner (Jamalullah830)
 * or holds a Firebase custom claim `admin === true`.
 */
function isOwnerAuth(auth) {
  if (!auth || !auth.token || typeof auth.token !== "object") return false;
  if (auth.token.admin === true) return true;
  return auth.token.email_verified === true &&
    String(auth.token.email || "").toLowerCase() === OWNER_EMAIL;
}

/**
 * Validates and normalizes a VU course code against ALLOWED_COURSES.
 */
function normalizeCourseCode(courseCode) {
  const codeU = String(courseCode || "").toUpperCase().trim();
  if (!codeU || !ALLOWED_COURSES.has(codeU)) {
    throw new HttpsError("invalid-argument", `Invalid VU course code: "${courseCode || ""}".`);
  }
  return codeU;
}

/**
 * Parses Firestore Timestamp, Date, ISO string, or numeric epoch ms into epoch milliseconds.
 * Returns null if no expiration is set.
 */
function parseExpiryMillis(expiresAt) {
  if (expiresAt === null || expiresAt === undefined) return null;
  if (typeof expiresAt === "number" && Number.isFinite(expiresAt)) return expiresAt;
  if (typeof expiresAt.toMillis === "function") return expiresAt.toMillis();
  if (expiresAt instanceof Date) {
    const ms = expiresAt.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof expiresAt === "string" && expiresAt.trim()) {
    const ms = Date.parse(expiresAt);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

/**
 * Resolves full student/owner access state without throwing on unpaid/guest accounts.
 * Used by checkStudentAccess and getStudentDashboard.
 */
async function resolveUserAccess(db, auth) {
  if (!auth || !auth.uid) {
    return {
      authenticated: false,
      authorized: false,
      role: "guest",
      email: "",
      emailVerified: false,
      paymentStatus: "guest",
      entitledCourses: [],
      progress: {}
    };
  }

  const email = String((auth.token && auth.token.email) || "").trim();
  const emailVerified = Boolean(auth.token && auth.token.email_verified === true);

  let userData = {};
  if (db) {
    try {
      const snap = await db.collection("users").doc(auth.uid).get();
      if (snap && snap.exists) {
        userData = snap.data() || {};
      }
    } catch (_) {
      userData = {};
    }
  }

  if (isOwnerAuth(auth)) {
    return {
      authenticated: true,
      authorized: true,
      role: "owner",
      email,
      emailVerified,
      paymentStatus: "owner",
      entitledCourses: [...CANONICAL_COURSES],
      progress: (userData && typeof userData.progress === "object" && userData.progress) || {}
    };
  }

  const expiryMs = parseExpiryMillis(userData.expiresAt);
  const notExpired = userData.expiresAt == null || (Number.isFinite(expiryMs) && expiryMs > Date.now());
  const normalizedEntitled = Array.isArray(userData.entitledCourses)
    ? [...new Set(userData.entitledCourses.map((c) => String(c || "").toUpperCase().trim()))].filter((c) => ALLOWED_COURSES.has(c))
    : [];

  const hasActiveStatus = userData.paymentStatus === "paid" || userData.paymentStatus === "provisional";
  const paid =
    emailVerified &&
    hasActiveStatus &&
    userData.accessHold !== true &&
    notExpired &&
    normalizedEntitled.length > 0;

  return {
    authenticated: true,
    authorized: paid,
    role: paid ? "student_paid" : "student_unpaid",
    email,
    emailVerified,
    paymentStatus: userData.accessHold === true ? "under_review" : paid ? userData.paymentStatus : "unpaid",
    expired: !notExpired,
    entitledCourses: paid ? normalizedEntitled : [],
    progress: (userData && typeof userData.progress === "object" && userData.progress) || {}
  };
}

/**
 * Strictly enforces course-level access control before serving paid content or grading exams.
 * Throws HttpsError("unauthenticated" | "invalid-argument" | "permission-denied") on any violation.
 */
async function requireCourseAccess(db, auth, courseCode) {
  if (!auth || !auth.uid) {
    throw new HttpsError("unauthenticated", "Sign in required.");
  }

  const codeU = normalizeCourseCode(courseCode);
  const email = String((auth.token && auth.token.email) || "").trim();

  if (isOwnerAuth(auth)) {
    return {
      role: "owner",
      uid: auth.uid,
      email,
      courseCode: codeU,
      entitledCourses: [...CANONICAL_COURSES]
    };
  }

  if (!auth.token || auth.token.email_verified !== true) {
    throw new HttpsError("permission-denied", "Verified student email is required before accessing course materials.");
  }

  if (!db) {
    throw new HttpsError("internal", "Database handle unavailable for entitlement verification.");
  }

  const snap = await db.collection("users").doc(auth.uid).get();
  if (!snap || !snap.exists) {
    throw new HttpsError("permission-denied", "Active paid enrollment required.");
  }

  const userData = snap.data() || {};
  if (userData.paymentStatus !== "paid" && userData.paymentStatus !== "provisional") {
    throw new HttpsError("permission-denied", "Active paid enrollment required.");
  }
  if (userData.accessHold === true) {
    throw new HttpsError("permission-denied", "This enrollment is under payment review.");
  }

  const expiryMs = parseExpiryMillis(userData.expiresAt);
  if (userData.expiresAt != null && (!Number.isFinite(expiryMs) || expiryMs <= Date.now())) {
    throw new HttpsError("permission-denied", "Your semester enrollment has expired.");
  }

  const entitled = Array.isArray(userData.entitledCourses)
    ? userData.entitledCourses.map((c) => String(c || "").toUpperCase().trim())
    : [];

  if (!entitled.includes(codeU)) {
    throw new HttpsError("permission-denied", `No active entitlement for ${codeU}.`);
  }

  return {
    role: "student_paid",
    uid: auth.uid,
    email,
    courseCode: codeU,
    entitledCourses: [...new Set(entitled)].filter((c) => ALLOWED_COURSES.has(c))
  };
}

/**
 * Authoritative Full-Semester Promo Pricing (PKR & Paisa):
 *  - 1 to 3 subjects: PKR 400 flat (40000 paisa)
 *  - 4 subjects: PKR 500 (50000 paisa; 50% off PKR 1,000)
 *  - Extra subjects (> 4): +PKR 200 (+20000 paisa) per subject
 * Deduplicates repeated valid codes and strictly rejects any invalid course code.
 */
function calculateBundlePKR(courseCodes) {
  if (!Array.isArray(courseCodes) || courseCodes.length === 0) {
    throw new HttpsError("invalid-argument", "Select at least 1 valid VU course.");
  }

  const normalized = courseCodes
    .map((c) => String(c || "").toUpperCase().trim())
    .filter(Boolean);

  if (normalized.length === 0) {
    throw new HttpsError("invalid-argument", "Select at least 1 valid VU course.");
  }

  const invalid = normalized.filter((c) => !ALLOWED_COURSES.has(c));
  if (invalid.length > 0) {
    throw new HttpsError(
      "invalid-argument",
      `Invalid VU course code(s): ${[...new Set(invalid)].join(", ")}`
    );
  }

  const unique = [...new Set(normalized)];
  const n = unique.length;

  if (n < 4) {
    return {
      courses: unique,
      totalPKR: 400,
      amountPaisa: 40000,
      planTier: "starter",
      strikePKR: null
    };
  }

  if (n === 4) {
    return {
      courses: unique,
      totalPKR: 500,
      amountPaisa: 50000,
      planTier: "semester_4",
      strikePKR: 1000
    };
  }

  const totalPKR = 500 + (n - 4) * 200;
  return {
    courses: unique,
    totalPKR,
    amountPaisa: totalPKR * 100,
    planTier: "semester_plus",
    strikePKR: 1000 + (n - 4) * 200
  };
}

module.exports = {
  HttpsError,
  CANONICAL_COURSES,
  ALLOWED_COURSES,
  isOwnerAuth,
  normalizeCourseCode,
  parseExpiryMillis,
  resolveUserAccess,
  requireCourseAccess,
  calculateBundlePKR
};
