const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

const ALLOWED_COURSES = new Set([
  "CS601", "CS401", "CS501", "CS302", "CS604", "CS610", "CS411", "CS101",
  "CS201", "CS301", "CS304", "CS403", "ENG101", "ENG201", "MTH101", "MGT101",
  "PAK301", "ISL202"
]);

/**
 * Authoritative Ending-Semester Promo Pricing (PKR):
 * - 1 to 3 subjects: PKR 400 flat
 * - 4 subjects: PKR 500 (50% off PKR 1,000)
 * - Extra subjects (> 4): +PKR 200 per subject
 */
function calculateBundlePKR(courseCodes) {
  const unique = [...new Set((courseCodes || []).map(c => String(c).toUpperCase().trim()))]
    .filter(c => ALLOWED_COURSES.has(c));
  const n = unique.length;
  if (n === 0) throw new HttpsError("invalid-argument", "Select at least 1 valid VU course.");
  if (n < 4) {
    return { courses: unique, totalPKR: 400, planTier: "starter", strikePKR: null };
  }
  if (n === 4) {
    return { courses: unique, totalPKR: 500, planTier: "semester_4", strikePKR: 1000 };
  }
  return {
    courses: unique,
    totalPKR: 500 + (n - 4) * 200,
    planTier: "semester_plus",
    strikePKR: 1000 + (n - 4) * 200
  };
}

exports.createOrder = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required to create an order.");
  const { courses, paymentMethod } = req.data || {};
  const pricing = calculateBundlePKR(courses);
  const referenceId = "VUP-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  const orderDoc = {
    uid: req.auth.uid,
    email: req.auth.token.email || "",
    referenceId,
    courses: pricing.courses,
    totalPKR: pricing.totalPKR,
    strikePKR: pricing.strikePKR,
    planTier: pricing.planTier,
    currency: "PKR",
    paymentMethod: String(paymentMethod || "jazzcash_easypaisa").slice(0, 40),
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  };

  const ref = await db.collection("orders").add(orderDoc);
  return { orderId: ref.id, ...pricing, referenceId, currency: "PKR", status: "pending" };
});

exports.verifyEnrollment = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth || req.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Admin custom claim required to approve enrollments.");
  }
  const { orderId, semesterDays } = req.data || {};
  if (!orderId) throw new HttpsError("invalid-argument", "orderId is required.");

  const orderRef = db.collection("orders").doc(String(orderId));
  const snap = await orderRef.get();
  if (!snap.exists) throw new HttpsError("not-found", "Order not found.");
  const order = snap.data();

  const days = Math.min(365, Math.max(30, Number(semesterDays || 150)));
  const expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + days * 86400000);

  await db.runTransaction(async (tx) => {
    tx.update(orderRef, {
      status: "paid",
      verifiedBy: req.auth.uid,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    tx.set(db.collection("users").doc(order.uid), {
      email: order.email,
      entitledCourses: admin.firestore.FieldValue.arrayUnion(...order.courses),
      planTier: order.planTier,
      paymentStatus: "paid",
      expiresAt,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  });

  return { ok: true, uid: order.uid, granted: order.courses, expiresAt: expiresAt.toDate().toISOString() };
});

exports.claimDeviceSession = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const deviceId = String((req.data && req.data.deviceId) || "").trim().slice(0, 80);
  if (!deviceId) throw new HttpsError("invalid-argument", "deviceId is required.");

  await db.collection("users").doc(req.auth.uid).set({
    activeSessionId: deviceId,
    lastActiveAt: admin.firestore.FieldValue.serverTimestamp()
  }, { merge: true });

  return { ok: true, activeSessionId: deviceId };
});

exports.gradeExamAttempt = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth || !req.auth.token.email_verified) {
    throw new HttpsError("permission-denied", "Verified student account required.");
  }
  const courseCode = String((req.data && req.data.courseCode) || "").toUpperCase();
  const answers = (req.data && req.data.answers) || {};
  if (!ALLOWED_COURSES.has(courseCode)) {
    throw new HttpsError("invalid-argument", "Invalid course code.");
  }

  const userSnap = await db.collection("users").doc(req.auth.uid).get();
  const u = userSnap.data() || {};
  if (u.paymentStatus !== "paid" || !Array.isArray(u.entitledCourses) || !u.entitledCourses.includes(courseCode)) {
    throw new HttpsError("permission-denied", "No active entitlement for " + courseCode);
  }

  const bankSnap = await db.collection("questionBanks").doc(courseCode).get();
  if (!bankSnap.exists) throw new HttpsError("not-found", "Question bank not seeded in Firestore yet.");
  const mcqs = bankSnap.data().mcqs || [];

  let score = 0;
  let graded = 0;
  const review = [];
  for (const [idxStr, chosen] of Object.entries(answers)) {
    const i = Number(idxStr);
    if (!Number.isInteger(i) || i < 0 || i >= mcqs.length) continue;
    graded++;
    const ok = Number(chosen) === mcqs[i].a;
    if (ok) score++;
    review.push({ index: i, ok, correctIndex: mcqs[i].a, explanation: mcqs[i].e });
  }
  return { courseCode, score, total: graded, review };
});
