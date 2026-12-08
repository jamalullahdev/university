/**
 * VU PrepHub — Authoritative Cloud Functions Backend (asia-south1)
 * Cleanly separated from static frontend (web/).
 *
 * Security Guarantees:
 *  1. Single owner ONLY: Jamalullah830 (^jamalullah830@ or admin === true).
 *  2. All other students must complete verified JazzCash payment via server-side HMAC-SHA256 + PaymentInquiry.
 *  3. Pricing is computed strictly server-side in PKR & paisa (never trusts client amounts).
 *  4. Anti-replay ledger (usedTransactions/{pp_TxnRefNo}) prevents reusing one receipt across accounts.
 *  5. Paid study content & exam banks live strictly behind authenticated APIs (`content-api.js`);
 *     answer keys (`a`, `e`) are stripped before submission and graded server-side.
 */
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const {
  isOwnerAuth,
  resolveUserAccess,
  calculateBundlePKR
} = require("./auth-guard");
const {
  getStudentDashboard,
  getCourseOverview,
  getCourseModule,
  getCourseMindmap,
  getPhasePractice,
  getExamSession,
  gradeExamAttempt,
  saveStudyProgress
} = require("./content-api");
const {
  generateTxnRefNo,
  verifySecureHash,
  normalizePakMobile,
  normalizeCnicLast6,
  inquireTransactionStatus,
  initiateMWalletTransaction
} = require("./jazzcash");

admin.initializeApp();
const db = admin.firestore();

// Firebase Secret Manager bindings (configured via `firebase functions:secrets:set ...`)
const JAZZCASH_MERCHANT_ID = defineSecret("JAZZCASH_MERCHANT_ID");
const JAZZCASH_PASSWORD = defineSecret("JAZZCASH_PASSWORD");
const JAZZCASH_INTEGRITY_SALT = defineSecret("JAZZCASH_INTEGRITY_SALT");
const JAZZCASH_ENV = defineString("JAZZCASH_ENV", { default: "sandbox" });

/**
 * Atomically marks a verified JazzCash transaction as settled and grants course entitlements.
 * Enforces strict idempotency & cross-account anti-replay via `usedTransactions/{txnRefNo}`.
 */
async function settleOrderAndGrantEntitlements({
  txnRefNo,
  retrievalRefNo,
  verifiedBy,
  source,
  semesterDays = 150
}) {
  const orderRef = db.collection("orders").doc(txnRefNo);
  const usedRef = db.collection("usedTransactions").doc(txnRefNo);
  const days = Math.min(365, Math.max(30, Number(semesterDays || 150)));
  const expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + days * 86400000);

  return db.runTransaction(async (tx) => {
    const [orderSnap, usedSnap] = await Promise.all([tx.get(orderRef), tx.get(usedRef)]);
    if (!orderSnap.exists) {
      throw new HttpsError("not-found", "Order reference not found.");
    }
    const order = orderSnap.data();

    // Anti-replay: block redeeming a settled transaction for a different user
    if (usedSnap.exists) {
      const usedData = usedSnap.data() || {};
      if (usedData.uid && usedData.uid !== order.uid) {
        throw new HttpsError("already-exists", "Transaction reference already redeemed by another account.");
      }
      return { alreadySettled: true, uid: order.uid, granted: order.courses };
    }

    if (order.status === "paid") {
      return { alreadySettled: true, uid: order.uid, granted: order.courses };
    }

    tx.create(usedRef, {
      txnRefNo,
      uid: order.uid,
      amountPaisa: order.amountPaisa,
      retrievalRefNo: retrievalRefNo || "",
      source,
      settledAt: admin.firestore.FieldValue.serverTimestamp()
    });

    tx.update(orderRef, {
      status: "paid",
      retrievalRefNo: retrievalRefNo || "",
      verifiedBy,
      verificationSource: source,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    tx.set(
      db.collection("users").doc(order.uid),
      {
        email: order.email,
        entitledCourses: admin.firestore.FieldValue.arrayUnion(...order.courses),
        planTier: order.planTier,
        paymentStatus: "paid",
        expiresAt,
        verifiedOrderIds: admin.firestore.FieldValue.arrayUnion(txnRefNo),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    return {
      alreadySettled: false,
      uid: order.uid,
      granted: order.courses,
      expiresAt: expiresAt.toDate().toISOString()
    };
  });
}

/**
 * 1. Check authoritative student/owner access status.
 */
exports.checkStudentAccess = onCall({ region: "asia-south1" }, async (req) => {
  const access = await resolveUserAccess(db, req.auth);
  return {
    authenticated: access.authenticated,
    authorized: access.authorized,
    role: access.role,
    email: access.email,
    emailVerified: access.emailVerified,
    paymentStatus: access.paymentStatus,
    entitledCourses: access.entitledCourses
  };
});

/**
 * 2. Create a server-priced order (pre-checkout step).
 */
exports.createOrder = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required to create an order.");
  const { courses, paymentMethod } = req.data || {};
  const pricing = calculateBundlePKR(courses);
  const txnRefNo = generateTxnRefNo();
  const billRef = "VUP" + txnRefNo.slice(-10);

  const orderDoc = {
    uid: req.auth.uid,
    email: req.auth.token.email || "",
    txnRefNo,
    referenceId: billRef,
    courses: pricing.courses,
    totalPKR: pricing.totalPKR,
    amountPaisa: pricing.amountPaisa,
    strikePKR: pricing.strikePKR,
    planTier: pricing.planTier,
    currency: "PKR",
    paymentMethod: String(paymentMethod || "jazzcash_mwallet").slice(0, 40),
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  };

  await db.collection("orders").doc(txnRefNo).set(orderDoc);
  return {
    orderId: txnRefNo,
    txnRefNo,
    referenceId: billRef,
    ...pricing,
    currency: "PKR",
    status: "pending"
  };
});

/**
 * 3. Server-to-server JazzCash MWALLET initiation (anti-scam: secrets never leave server).
 * Student submits chosen courses + JazzCash mobile number (03XXXXXXXXX) + last 6 CNIC digits.
 * Student receives an official JazzCash MPIN prompt directly on their mobile handset.
 */
exports.jazzcashInitiateMWallet = onCall(
  {
    region: "asia-south1",
    secrets: [JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT]
  },
  async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required.");
    if (!req.auth.token.email_verified && !isOwnerAuth(req.auth)) {
      throw new HttpsError("failed-precondition", "Please verify your email address before paying.");
    }

    const { courses, mobileNumber, cnicLast6 } = req.data || {};
    const pricing = calculateBundlePKR(courses);
    const mobile = normalizePakMobile(mobileNumber);
    const cnic = normalizeCnicLast6(cnicLast6);
    if (!mobile) {
      throw new HttpsError("invalid-argument", "Enter a valid 11-digit JazzCash mobile number (03XXXXXXXXX).");
    }
    if (!cnic) {
      throw new HttpsError("invalid-argument", "Enter the last 6 digits of the CNIC registered with JazzCash.");
    }

    // Per-user rate limit: max 5 payment initiations per hour
    const oneHourAgo = admin.firestore.Timestamp.fromMillis(Date.now() - 3600 * 1000);
    const recentSnap = await db
      .collection("orders")
      .where("uid", "==", req.auth.uid)
      .where("createdAt", ">=", oneHourAgo)
      .limit(6)
      .get();
    if (recentSnap.size >= 5) {
      throw new HttpsError("resource-exhausted", "Too many payment attempts. Please wait before trying again.");
    }

    const txnRefNo = generateTxnRefNo();
    const billRef = "VUP" + txnRefNo.slice(-10);

    await db.collection("orders").doc(txnRefNo).set({
      uid: req.auth.uid,
      email: req.auth.token.email || "",
      txnRefNo,
      referenceId: billRef,
      courses: pricing.courses,
      totalPKR: pricing.totalPKR,
      amountPaisa: pricing.amountPaisa,
      strikePKR: pricing.strikePKR,
      planTier: pricing.planTier,
      currency: "PKR",
      paymentMethod: "jazzcash_mwallet",
      maskedMobile: mobile.slice(0, 4) + "****" + mobile.slice(-3),
      status: "initiated",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const merchantId = JAZZCASH_MERCHANT_ID.value();
    const password = JAZZCASH_PASSWORD.value();
    const salt = JAZZCASH_INTEGRITY_SALT.value();
    const env = JAZZCASH_ENV.value();

    const jcRes = await initiateMWalletTransaction({
      txnRefNo,
      billRef,
      amountPaisa: pricing.amountPaisa,
      description: `VU PrepHub ${pricing.courses.join(", ")}`,
      mobileNumber: mobile,
      cnicLast6: cnic,
      merchantId,
      password,
      integritySalt: salt,
      env
    });

    // Log raw response securely (excluding sensitive password/CNIC)
    await db.collection("paymentAuditLogs").add({
      event: "mwallet_init_response",
      txnRefNo,
      uid: req.auth.uid,
      responseCode: String(jcRes.pp_ResponseCode || ""),
      responseMessage: String(jcRes.pp_ResponseMessage || ""),
      retrievalRefNo: String(jcRes.pp_RetrievalReferenceNo || ""),
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Verify immediate response hash + confirm via PaymentInquiry before unlocking
    const hashOk = jcRes.pp_SecureHash ? verifySecureHash(jcRes, salt) : false;
    if (hashOk && String(jcRes.pp_ResponseCode) === "000" && Number(jcRes.pp_Amount) === pricing.amountPaisa) {
      const inquiry = await inquireTransactionStatus({
        txnRefNo,
        merchantId,
        password,
        integritySalt: salt,
        env
      });
      if (inquiry.verified) {
        const settled = await settleOrderAndGrantEntitlements({
          txnRefNo,
          retrievalRefNo: inquiry.retrievalRefNo || String(jcRes.pp_RetrievalReferenceNo || ""),
          verifiedBy: "jazzcash_mwallet_inquiry",
          source: "mwallet_sync"
        });
        return {
          status: "paid",
          txnRefNo,
          referenceId: billRef,
          granted: settled.granted,
          message: "Payment verified by JazzCash. Your selected courses are now unlocked."
        };
      }
    }

    // Pending MPIN or declined
    const code = String(jcRes.pp_ResponseCode || "UNKNOWN");
    const isPending = code === "124" || code === "157";
    await db.collection("orders").doc(txnRefNo).update({
      status: isPending ? "pending_mpin" : "failed",
      gatewayResponseCode: code,
      gatewayResponseMessage: String(jcRes.pp_ResponseMessage || "").slice(0, 160),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      status: isPending ? "pending_mpin" : "failed",
      txnRefNo,
      referenceId: billRef,
      responseCode: code,
      message: isPending
        ? "MPIN prompt sent to your JazzCash mobile number. Confirm it to unlock your courses."
        : String(jcRes.pp_ResponseMessage || "Payment was not approved by JazzCash.")
    };
  }
);

/**
 * 4. JazzCash Server-to-Server IPN Webhook (Anti-Scam Fortress).
 * Never trusts client redirects; verifies HMAC-SHA256 via timingSafeEqual, checks exact amountPaisa,
 * confirms independently via PaymentInquiry, and enforces anti-replay idempotency.
 */
exports.jazzcashCallback = onRequest(
  {
    region: "asia-south1",
    secrets: [JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT]
  },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method Not Allowed" });
      return;
    }

    const payload = req.body || {};
    const txnRefNo = String(payload.pp_TxnRefNo || "").trim();
    const merchantId = JAZZCASH_MERCHANT_ID.value();
    const password = JAZZCASH_PASSWORD.value();
    const salt = JAZZCASH_INTEGRITY_SALT.value();
    const env = JAZZCASH_ENV.value();

    // 1. Constant-time HMAC-SHA256 signature verification
    const signatureValid = verifySecureHash(payload, salt);
    await db.collection("paymentAuditLogs").add({
      event: "ipn_received",
      txnRefNo,
      signatureValid,
      responseCode: String(payload.pp_ResponseCode || ""),
      amountReceived: String(payload.pp_Amount || ""),
      ip: req.ip || "",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    if (!signatureValid) {
      res.status(403).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Invalid SecureHash" });
      return;
    }

    if (!txnRefNo || String(payload.pp_MerchantID || "") !== merchantId) {
      res.status(400).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Merchant or TxnRef mismatch" });
      return;
    }

    const orderRef = db.collection("orders").doc(txnRefNo);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) {
      res.status(404).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Unknown order" });
      return;
    }
    const order = orderSnap.data();

    // 2. Reject non-success responses without granting access
    if (String(payload.pp_ResponseCode) !== "000") {
      await orderRef.update({
        status: "failed",
        gatewayResponseCode: String(payload.pp_ResponseCode || ""),
        gatewayResponseMessage: String(payload.pp_ResponseMessage || "").slice(0, 160),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      res.status(200).json({ pp_ResponseCode: "000", pp_ResponseMessage: "Failure recorded" });
      return;
    }

    // 3. Strict amount-tampering check (exact paisa match)
    if (Number(payload.pp_Amount) !== Number(order.amountPaisa)) {
      await db.collection("paymentAuditLogs").add({
        event: "amount_tamper_alert",
        txnRefNo,
        expectedPaisa: order.amountPaisa,
        receivedPaisa: payload.pp_Amount,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      res.status(400).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Amount mismatch" });
      return;
    }

    // 4. Independent server-to-server PaymentInquiry confirmation
    const inquiry = await inquireTransactionStatus({
      txnRefNo,
      merchantId,
      password,
      integritySalt: salt,
      env
    });

    if (!inquiry.verified) {
      res.status(409).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Inquiry verification failed" });
      return;
    }

    // 5. Atomic idempotent unlock
    await settleOrderAndGrantEntitlements({
      txnRefNo,
      retrievalRefNo: inquiry.retrievalRefNo || String(payload.pp_RetrievalReferenceNo || ""),
      verifiedBy: "jazzcash_ipn_and_inquiry",
      source: "ipn_webhook"
    });

    res.status(200).json({ pp_ResponseCode: "000", pp_ResponseMessage: "IPN Processed" });
  }
);

/**
 * 5. Verify/poll pending order status using server-side JazzCash PaymentInquiry.
 */
exports.jazzcashVerifyStatus = onCall(
  {
    region: "asia-south1",
    secrets: [JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT]
  },
  async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required.");
    const txnRefNo = String((req.data && req.data.txnRefNo) || "").trim();
    if (!txnRefNo) throw new HttpsError("invalid-argument", "txnRefNo is required.");

    const orderSnap = await db.collection("orders").doc(txnRefNo).get();
    if (!orderSnap.exists) throw new HttpsError("not-found", "Order not found.");
    const order = orderSnap.data();
    if (order.uid !== req.auth.uid && !isOwnerAuth(req.auth)) {
      throw new HttpsError("permission-denied", "Cannot inspect another student's order.");
    }

    if (order.status === "paid") {
      return { status: "paid", txnRefNo, granted: order.courses };
    }

    const inquiry = await inquireTransactionStatus({
      txnRefNo,
      merchantId: JAZZCASH_MERCHANT_ID.value(),
      password: JAZZCASH_PASSWORD.value(),
      integritySalt: JAZZCASH_INTEGRITY_SALT.value(),
      env: JAZZCASH_ENV.value()
    });

    if (inquiry.verified) {
      const inquiryAmount = inquiry.raw && inquiry.raw.pp_Amount;
      if (
        inquiryAmount !== undefined &&
        inquiryAmount !== null &&
        String(inquiryAmount).trim() !== "" &&
        Number(inquiryAmount) !== Number(order.amountPaisa)
      ) {
        await db.collection("paymentAuditLogs").add({
          event: "inquiry_amount_tamper_alert",
          txnRefNo,
          expectedPaisa: order.amountPaisa,
          receivedPaisa: inquiryAmount,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        throw new HttpsError("failed-precondition", "Payment amount mismatch detected during verification.");
      }

      const settled = await settleOrderAndGrantEntitlements({
        txnRefNo,
        retrievalRefNo: inquiry.retrievalRefNo,
        verifiedBy: "jazzcash_manual_inquiry",
        source: "status_poll"
      });
      return { status: "paid", txnRefNo, granted: settled.granted };
    }

    return { status: order.status || "pending", txnRefNo, paymentCode: inquiry.paymentCode };
  }
);

/**
 * 6. Owner-only manual enrollment verification (strictly Jamalullah830 or admin claim).
 */
exports.verifyEnrollment = onCall({ region: "asia-south1" }, async (req) => {
  if (!isOwnerAuth(req.auth)) {
    throw new HttpsError("permission-denied", "Only the platform owner (Jamalullah830) can manually approve enrollments.");
  }
  const { orderId, semesterDays } = req.data || {};
  if (!orderId) throw new HttpsError("invalid-argument", "orderId is required.");

  const result = await settleOrderAndGrantEntitlements({
    txnRefNo: String(orderId),
    retrievalRefNo: "OWNER-MANUAL",
    verifiedBy: req.auth.token.email || req.auth.uid,
    source: "owner_manual",
    semesterDays
  });

  return { ok: true, ...result };
});

/**
 * 7. Single-device active session tracking (prevents credential sharing across devices).
 */
exports.claimDeviceSession = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const deviceId = String((req.data && req.data.deviceId) || "").trim().slice(0, 80);
  if (!deviceId) throw new HttpsError("invalid-argument", "deviceId is required.");

  await db.collection("users").doc(req.auth.uid).set(
    {
      activeSessionId: deviceId,
      lastActiveAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return { ok: true, activeSessionId: deviceId };
});

/**
 * 8–15. Authenticated Workspace Content, Guided Phase Practice & Server-Graded Exam APIs.
 */
const contentApiDeps = { onCall, db, admin, region: "asia-south1" };
exports.getStudentDashboard = getStudentDashboard(contentApiDeps);
exports.getCourseOverview = getCourseOverview(contentApiDeps);
exports.getCourseModule = getCourseModule(contentApiDeps);
exports.getCourseMindmap = getCourseMindmap(contentApiDeps);
exports.getPhasePractice = getPhasePractice(contentApiDeps);
exports.getExamSession = getExamSession(contentApiDeps);
exports.gradeExamAttempt = gradeExamAttempt(contentApiDeps);
exports.saveStudyProgress = saveStudyProgress(contentApiDeps);
