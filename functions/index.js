/**
 * VU PrepHub — Authoritative Cloud Functions Backend (asia-south1)
 * Cleanly separated from static frontend (web/).
 *
 * Security Guarantees:
 *  1. Owner access requires the configured verified email or a server-issued admin claim.
 *  2. All other students must complete verified JazzCash payment via server-side HMAC-SHA256 + PaymentInquiry.
 *  3. Pricing is computed strictly server-side in PKR & paisa (never trusts client amounts).
 *  4. Anti-replay ledger (usedTransactions/{pp_TxnRefNo}) prevents reusing one receipt across accounts.
 *  5. Paid study content & exam banks live strictly behind authenticated APIs (`content-api.js`);
 *     answer keys (`a`, `e`) are stripped before submission and graded server-side.
 */
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const crypto = require("node:crypto");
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
const { recordUnsettledOrderStatus } = require("./order-status");
const { parseReceivedQrPayment } = require("./payment-message");

// Firebase Secret Manager bindings (configured via `firebase functions:secrets:set ...`)
const JAZZCASH_MERCHANT_ID = defineSecret("JAZZCASH_MERCHANT_ID");
const JAZZCASH_PASSWORD = defineSecret("JAZZCASH_PASSWORD");
const JAZZCASH_INTEGRITY_SALT = defineSecret("JAZZCASH_INTEGRITY_SALT");
const JAZZCASH_ENV = defineString("JAZZCASH_ENV", { default: "sandbox" });
const PAYMENT_MESSAGE_BRIDGE_TOKEN = defineSecret("PAYMENT_MESSAGE_BRIDGE_TOKEN");

/**
 * Owner-phone bridge intake. A receipt is only a review candidate: this
 * endpoint never changes an order, payment status, or course entitlement.
 * The bridge token is stored in Secret Manager and must not appear in Hosting.
 */
exports.paymentMessageWebhook = onRequest(
  { region: "asia-south1", secrets: [PAYMENT_MESSAGE_BRIDGE_TOKEN] },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method Not Allowed" });
      return;
    }
    const expected = PAYMENT_MESSAGE_BRIDGE_TOKEN.value();
    const supplied = String(req.get("X-VUP-Bridge-Token") || "");
    const expectedBytes = Buffer.from(expected || "");
    const suppliedBytes = Buffer.from(supplied);
    if (expectedBytes.length < 32 || suppliedBytes.length !== expectedBytes.length ||
        !crypto.timingSafeEqual(expectedBytes, suppliedBytes)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const receipt = parseReceivedQrPayment(body.message);
    if (!receipt) {
      res.status(422).json({ error: "Not a received QR payment message" });
      return;
    }
    const sender = String(body.sender || "").trim().slice(0, 40);
    const receiptRef = db.collection("paymentMessageReceipts").doc(receipt.transactionId);
    try {
      await receiptRef.create({
        ...receipt,
        sender,
        status: "needs_review",
        source: "owner_phone_message",
        receivedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      const autoUnlocked = await tryAutoMatchQrOrder(receipt.transactionId);
      res.status(201).json({ accepted: true, autoUnlocked });
    } catch (error) {
      if (error.code === 6 || error.code === "already-exists") {
        res.status(200).json({ accepted: true, duplicate: true });
        return;
      }
      throw error;
    }
  }
);

/**
 * VU runs two semester seasons per year:
 *  - Fall Semester: October 1 -> end of February (Feb 28/29 23:59:59 PKT)
 *  - Spring Semester: March 1 -> end of September (Sep 30 23:59:59 PKT)
 */
function getVuSemesterEndTimestamp(now = new Date()) {
  const pktOffsetMs = 5 * 60 * 60 * 1000;
  const pkt = new Date(now.getTime() + pktOffsetMs);
  const year = pkt.getUTCFullYear();
  const month = pkt.getUTCMonth(); // 0=Jan .. 11=Dec
  let endUtcMs;
  if (month >= 9) {
    // Oct–Dec -> end of February next year (day 0 of March = last day of Feb)
    endUtcMs = Date.UTC(year + 1, 2, 0, 23, 59, 59, 999) - pktOffsetMs;
  } else if (month <= 1) {
    // Jan–Feb -> end of February this year
    endUtcMs = Date.UTC(year, 2, 0, 23, 59, 59, 999) - pktOffsetMs;
  } else {
    // Mar–Sep -> end of September this year
    endUtcMs = Date.UTC(year, 8, 30, 23, 59, 59, 999) - pktOffsetMs;
  }
  return admin.firestore.Timestamp.fromMillis(endUtcMs);
}

async function tryAutoMatchQrOrder(transactionId) {
  const receiptRef = db.collection("paymentMessageReceipts").doc(transactionId);
  const claimRef = db.collection("qrPaymentClaims").doc(transactionId);
  const usedRef = db.collection("usedQrReceipts").doc(transactionId);
  return db.runTransaction(async (tx) => {
    const [receiptSnap, claimSnap, usedSnap] = await Promise.all([
      tx.get(receiptRef), tx.get(claimRef), tx.get(usedRef)
    ]);
    if (!receiptSnap.exists || !claimSnap.exists || usedSnap.exists) return false;
    const receipt = receiptSnap.data();
    const claim = claimSnap.data();
    if (receipt.status !== "needs_review") return false;
    const orderRef = db.collection("orders").doc(claim.orderId);
    const userRef = db.collection("users").doc(claim.uid);
    const [orderSnap, userSnap] = await Promise.all([tx.get(orderRef), tx.get(userRef)]);
    if (!orderSnap.exists) return false;
    const order = orderSnap.data();
    if (order.status !== "pending" || order.paymentMethod !== "jazzcash_qr") return false;
    if (Number(receipt.amountPaisa) !== Number(order.amountPaisa)) return false;

    const existing = userSnap.exists ? userSnap.data() : {};
    const mergedCourses = [...new Set([...(existing.entitledCourses || []), ...(order.courses || [])])];
    const now = admin.firestore.FieldValue.serverTimestamp();
    const semesterExpiresAt = getVuSemesterEndTimestamp();

    tx.create(usedRef, { transactionId, orderId: claim.orderId, uid: claim.uid, amountPaisa: receipt.amountPaisa, approvedAt: now });
    tx.update(receiptRef, { status: "approved", matchedOrderId: claim.orderId, approvedAt: now, autoApproved: true });
    tx.update(orderRef, { status: "paid", paidAt: now, verifiedBy: "auto_qr_sms_bridge", matchedTransactionId: transactionId });
    tx.set(userRef, {
      entitledCourses: mergedCourses,
      planTier: mergedCourses.length >= 4 ? "bundle_4_plus" : "starter_3",
      paymentStatus: "paid",
      semesterExpiresAt,
      updatedAt: now
    }, { merge: true });
    return true;
  });
}

/** Recent QR receipt candidates for the owner review screen. */
exports.listPaymentMessageReceipts = onCall({ region: "asia-south1" }, async (req) => {
  if (!isOwnerAuth(req.auth)) throw new HttpsError("permission-denied", "Owner access required.");
  const snap = await db.collection("paymentMessageReceipts")
    .orderBy("receivedAt", "desc")
    .limit(20)
    .get();
  const claims = await Promise.all(snap.docs.map((doc) =>
    db.collection("qrPaymentClaims").doc(doc.id).get()
  ));
  return {
    receipts: snap.docs.map((doc, index) => {
      const item = doc.data();
      return {
        transactionId: doc.id,
        amountPKR: item.amountPaisa / 100,
        payerLastDigits: item.payerLastDigits || "",
        sender: item.sender || "",
        claimedOrderId: claims[index].exists ? claims[index].data().orderId : "",
        status: item.status || "needs_review",
        receivedAt: item.receivedAt?.toDate?.().toISOString() || ""
      };
    })
  };
});

/**
 * Owner-reviewed QR settlement. SMS creates a candidate only; the owner must
 * independently check the transaction in JazzCash Business before calling.
 */
exports.approveQrEnrollment = onCall({ region: "asia-south1" }, async (req) => {
  if (!isOwnerAuth(req.auth)) throw new HttpsError("permission-denied", "Owner access required.");
  const orderId = String(req.data?.orderId || "").trim();
  const transactionId = String(req.data?.transactionId || "").trim().toUpperCase();
  const reviewNote = String(req.data?.reviewNote || "").trim();
  if (!/^T[0-9A-Za-z-]{8,60}$/.test(orderId) ||
      !/^[0-9A-Z-]{8,40}$/.test(transactionId) ||
      reviewNote.length < 8 || reviewNote.length > 200) {
    throw new HttpsError("invalid-argument", "Order ID, QR transaction ID, and review note of 8–200 characters are required.");
  }

  const orderRef = db.collection("orders").doc(orderId);
  const receiptRef = db.collection("paymentMessageReceipts").doc(transactionId);
  const claimRef = db.collection("qrPaymentClaims").doc(transactionId);
  const usedReceiptRef = db.collection("usedQrReceipts").doc(transactionId);
  const usedOrderRef = db.collection("usedTransactions").doc(orderId);
  const expiry = admin.firestore.Timestamp.fromMillis(Date.now() + 150 * 86400000);

  return db.runTransaction(async (tx) => {
    const [orderSnap, receiptSnap, claimSnap, usedReceiptSnap, usedOrderSnap] = await Promise.all([
      tx.get(orderRef), tx.get(receiptRef), tx.get(claimRef), tx.get(usedReceiptRef), tx.get(usedOrderRef)
    ]);
    if (!orderSnap.exists || !receiptSnap.exists) {
      throw new HttpsError("not-found", "Order or received QR transaction was not found.");
    }
    const order = orderSnap.data();
    const receipt = receiptSnap.data();
    const student = await admin.auth().getUser(order.uid);
    if (!student.emailVerified) {
      throw new HttpsError("failed-precondition", "Student email must be verified before QR approval.");
    }
    const userRef = db.collection("users").doc(order.uid);
    const userSnap = await tx.get(userRef);
    if (order.paymentMethod !== "jazzcash_qr" || order.status !== "pending") {
      throw new HttpsError("failed-precondition", "A pending QR order is required.");
    }
    if (!claimSnap.exists || claimSnap.data().orderId !== orderId ||
        claimSnap.data().uid !== order.uid || order.claimedQrTransactionId !== transactionId) {
      throw new HttpsError("failed-precondition", "The student must claim this exact transaction ID for the order.");
    }
    if (userSnap.exists && userSnap.data().accessHold === true) {
      throw new HttpsError("failed-precondition", "This account is under payment review.");
    }
    if (usedReceiptSnap.exists || usedOrderSnap.exists || receipt.status !== "needs_review") {
      throw new HttpsError("already-exists", "This order or QR transaction has already been used.");
    }
    if (Number(receipt.amountPaisa) !== Number(order.amountPaisa)) {
      throw new HttpsError("failed-precondition", "QR receipt amount does not match the order.");
    }

    tx.create(usedReceiptRef, {
      transactionId, orderId, uid: order.uid, amountPaisa: receipt.amountPaisa,
      approvedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    tx.create(usedOrderRef, {
      txnRefNo: orderId, uid: order.uid, amountPaisa: order.amountPaisa,
      retrievalRefNo: transactionId, source: "owner_qr_review",
      settledAt: admin.firestore.FieldValue.serverTimestamp()
    });
    tx.update(receiptRef, {
      status: "approved", matchedOrderId: orderId, reviewedBy: req.auth.uid,
      reviewedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    tx.update(claimRef, { status: "approved", reviewedAt: admin.firestore.FieldValue.serverTimestamp() });
    tx.update(orderRef, {
      status: "paid", retrievalRefNo: transactionId,
      verifiedBy: req.auth.token.email || req.auth.uid,
      verificationSource: "owner_qr_review", manualReviewNote: reviewNote,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    tx.set(userRef, {
      email: order.email,
      entitledCourses: admin.firestore.FieldValue.arrayUnion(...order.courses),
      planTier: order.planTier, paymentStatus: "paid", accessHold: false,
      expiresAt: expiry,
      verifiedOrderIds: admin.firestore.FieldValue.arrayUnion(orderId),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return { ok: true, orderId, transactionId, granted: order.courses };
  });
});

/**
 * Atomically marks a verified JazzCash transaction as settled and grants course entitlements.
 * Enforces strict idempotency & cross-account anti-replay via `usedTransactions/{txnRefNo}`.
 */
async function settleOrderAndGrantEntitlements({
  txnRefNo,
  retrievalRefNo,
  verifiedBy,
  source,
  reviewNote = "",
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
    const userRef = db.collection("users").doc(order.uid);
    const userSnap = await tx.get(userRef);
    if (userSnap.exists && userSnap.data().accessHold === true && source !== "owner_manual") {
      throw new HttpsError("failed-precondition", "This account is under payment review.");
    }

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
      manualReviewNote: source === "owner_manual" ? reviewNote : "",
      verifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    tx.set(
      userRef,
      {
        email: order.email,
        entitledCourses: admin.firestore.FieldValue.arrayUnion(...order.courses),
        planTier: order.planTier,
        paymentStatus: "paid",
        accessHold: false,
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
  const method = String(paymentMethod || "jazzcash_mwallet");
  if (method !== "jazzcash_mwallet" && method !== "jazzcash_qr") {
    throw new HttpsError("invalid-argument", "Unsupported payment method.");
  }
  if (method === "jazzcash_qr" && !req.auth.token.email_verified && !isOwnerAuth(req.auth)) {
    throw new HttpsError("failed-precondition", "Verify your email before creating a QR order.");
  }
  if (method === "jazzcash_qr") {
    const oneHourAgo = admin.firestore.Timestamp.fromMillis(Date.now() - 3600 * 1000);
    const recent = await db.collection("orders")
      .where("uid", "==", req.auth.uid)
      .where("createdAt", ">=", oneHourAgo)
      .limit(6).get();
    if (recent.size >= 5) {
      throw new HttpsError("resource-exhausted", "Too many payment orders. Please try again later.");
    }
  }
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
    paymentMethod: method,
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

/** Student claim for a QR transfer; matching receipts still require owner review. */
exports.claimQrPayment = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth || !req.auth.token.email_verified) {
    throw new HttpsError("unauthenticated", "A verified account is required.");
  }
  const orderId = String(req.data?.orderId || "").trim();
  const transactionId = String(req.data?.transactionId || "").trim().toUpperCase();
  if (!/^T[0-9A-Za-z-]{8,60}$/.test(orderId) || !/^[0-9A-Z-]{8,40}$/.test(transactionId)) {
    throw new HttpsError("invalid-argument", "Enter a valid order ID and QR transaction ID.");
  }
  const orderRef = db.collection("orders").doc(orderId);
  const receiptRef = db.collection("paymentMessageReceipts").doc(transactionId);
  const claimRef = db.collection("qrPaymentClaims").doc(transactionId);
  const usedRef = db.collection("usedQrReceipts").doc(transactionId);
  return db.runTransaction(async (tx) => {
    const [orderSnap, receiptSnap, claimSnap, usedSnap] = await Promise.all([
      tx.get(orderRef), tx.get(receiptRef), tx.get(claimRef), tx.get(usedRef)
    ]);
    if (!orderSnap.exists || orderSnap.data().uid !== req.auth.uid) {
      throw new HttpsError("not-found", "Your QR order was not found.");
    }
    const order = orderSnap.data();
    if (order.paymentMethod !== "jazzcash_qr" || order.status !== "pending") {
      throw new HttpsError("failed-precondition", "A pending QR order is required.");
    }
    if (order.claimedQrTransactionId && order.claimedQrTransactionId !== transactionId) {
      throw new HttpsError("failed-precondition", "This order already has a different transaction claim. Contact support to correct it.");
    }
    if (claimSnap.exists && claimSnap.data().orderId !== orderId) {
      throw new HttpsError("already-exists", "This transaction ID has been claimed for another order.");
    }
    if (usedSnap.exists || (receiptSnap.exists && receiptSnap.data().status !== "needs_review")) {
      throw new HttpsError("already-exists", "This transaction ID has already been reviewed.");
    }
    if (receiptSnap.exists && Number(receiptSnap.data().amountPaisa) !== Number(order.amountPaisa)) {
      throw new HttpsError("failed-precondition", "The received amount does not match your order.");
    }
    if (!claimSnap.exists) {
      tx.create(claimRef, {
        transactionId, orderId, uid: req.auth.uid, amountPaisa: order.amountPaisa,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    const userRef = db.collection("users").doc(req.auth.uid);
    const userSnap = await tx.get(userRef);
    const existing = userSnap.exists ? userSnap.data() : {};
    const mergedCourses = [...new Set([...(existing.entitledCourses || []), ...(order.courses || [])])];
    const now = admin.firestore.FieldValue.serverTimestamp();

    if (receiptSnap.exists && receiptSnap.data().status === "needs_review" && Number(receiptSnap.data().amountPaisa) === Number(order.amountPaisa)) {
      const semesterExpiresAt = getVuSemesterEndTimestamp();
      tx.create(usedRef, { transactionId, orderId, uid: req.auth.uid, amountPaisa: order.amountPaisa, approvedAt: now });
      tx.update(receiptRef, { status: "approved", matchedOrderId: orderId, approvedAt: now, autoApproved: true });
      tx.update(orderRef, {
        claimedQrTransactionId: transactionId,
        qrMatchStatus: "approved",
        status: "paid",
        paidAt: now,
        verifiedBy: "auto_qr_sms_bridge",
        matchedTransactionId: transactionId,
        claimSubmittedAt: now
      });
      tx.set(userRef, {
        entitledCourses: mergedCourses,
        planTier: mergedCourses.length >= 4 ? "bundle_4_plus" : "starter_3",
        paymentStatus: "paid",
        expiresAt: semesterExpiresAt,
        updatedAt: now
      }, { merge: true });
      return { status: "paid", autoApproved: true, orderId };
    }

    const provisionalExpiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000);
    tx.update(orderRef, {
      claimedQrTransactionId: transactionId,
      qrMatchStatus: "provisional_access",
      claimSubmittedAt: now
    });
    if (existing.paymentStatus !== "paid") {
      tx.set(userRef, {
        entitledCourses: mergedCourses,
        planTier: mergedCourses.length >= 4 ? "bundle_4_plus" : "starter_3",
        paymentStatus: "provisional",
        expiresAt: provisionalExpiresAt,
        updatedAt: now
      }, { merge: true });
    }
    return { status: "provisional", provisionalHours: 24, orderId };
  });
});

/** Lets the student return to a pending QR order after leaving the payment app. */
exports.getQrOrderStatus = onCall({ region: "asia-south1" }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const orderId = String(req.data?.orderId || "").trim();
  if (!/^T[0-9A-Za-z-]{8,60}$/.test(orderId)) {
    throw new HttpsError("invalid-argument", "Valid order ID required.");
  }
  const snap = await db.collection("orders").doc(orderId).get();
  if (!snap.exists || snap.data().uid !== req.auth.uid || snap.data().paymentMethod !== "jazzcash_qr") {
    throw new HttpsError("not-found", "Your QR order was not found.");
  }
  const order = snap.data();
  return {
    orderId,
    status: order.status,
    totalPKR: order.totalPKR,
    courses: order.courses,
    claimedQrTransactionId: order.claimedQrTransactionId || "",
    qrMatchStatus: order.qrMatchStatus || ""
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
    const currentOrder = await recordUnsettledOrderStatus(db, db.collection("orders").doc(txnRefNo), {
      status: isPending ? "pending_mpin" : "failed",
      gatewayResponseCode: code,
      gatewayResponseMessage: String(jcRes.pp_ResponseMessage || "").slice(0, 160),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    if (!currentOrder) throw new HttpsError("not-found", "Order reference not found.");
    if (currentOrder.status === "paid") {
      return { status: "paid", txnRefNo, referenceId: billRef, granted: currentOrder.courses };
    }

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
      const currentOrder = await recordUnsettledOrderStatus(db, orderRef, {
        status: "failed",
        gatewayResponseCode: String(payload.pp_ResponseCode || ""),
        gatewayResponseMessage: String(payload.pp_ResponseMessage || "").slice(0, 160),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      if (!currentOrder) {
        res.status(404).json({ pp_ResponseCode: "999", pp_ResponseMessage: "Unknown order" });
        return;
      }
      res.status(200).json({
        pp_ResponseCode: "000",
        pp_ResponseMessage: currentOrder.status === "paid" ? "Order already paid" : "Failure recorded"
      });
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
  const { orderId, semesterDays, reviewNote } = req.data || {};
  if (!orderId) throw new HttpsError("invalid-argument", "orderId is required.");
  const note = String(reviewNote || "").trim();
  if (note.length < 8 || note.length > 200) throw new HttpsError("invalid-argument", "A review note of 8–200 characters is required.");

  const result = await settleOrderAndGrantEntitlements({
    txnRefNo: String(orderId),
    retrievalRefNo: "OWNER-MANUAL",
    verifiedBy: req.auth.token.email || req.auth.uid,
    source: "owner_manual",
    reviewNote: note,
    semesterDays
  });

  return { ok: true, ...result };
});

/** Owner review action for a disputed or reversed payment. Access is denied immediately. */
exports.revokeEnrollment = onCall({ region: "asia-south1" }, async (req) => {
  if (!isOwnerAuth(req.auth)) throw new HttpsError("permission-denied", "Owner access required.");
  const orderId = String((req.data || {}).orderId || "").trim();
  const reason = String((req.data || {}).reason || "").trim();
  if (!/^T[0-9A-Za-z-]{8,60}$/.test(orderId) || reason.length < 8 || reason.length > 200) {
    throw new HttpsError("invalid-argument", "Valid order reference and reason of 8–200 characters required.");
  }
  const orderRef = db.collection("orders").doc(orderId);
  return db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) throw new HttpsError("not-found", "Order not found.");
    const order = orderSnap.data() || {};
    if (order.status !== "paid" && order.status !== "revoked") {
      throw new HttpsError("failed-precondition", "Only a paid order can be revoked.");
    }
    const userRef = db.collection("users").doc(order.uid);
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError("not-found", "Enrollment account not found.");
    if (order.status === "revoked" && userSnap.data().accessHold === true) return { ok: true, alreadyRevoked: true };
    tx.update(orderRef, {
      status: "revoked",
      revokedAt: admin.firestore.FieldValue.serverTimestamp(),
      revokedBy: req.auth.uid,
      revocationReason: reason
    });
    tx.update(userRef, {
      paymentStatus: "revoked",
      accessHold: true,
      revokedEntitlements: Array.isArray(userSnap.data().entitledCourses) ? userSnap.data().entitledCourses : [],
      entitledCourses: [],
      revokedAt: admin.firestore.FieldValue.serverTimestamp(),
      revocationReason: reason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { ok: true, alreadyRevoked: false };
  });
});

/** Reinstates a reviewed plan without creating a new payment or extending its original expiry. */
exports.restoreEnrollment = onCall({ region: "asia-south1" }, async (req) => {
  if (!isOwnerAuth(req.auth)) throw new HttpsError("permission-denied", "Owner access required.");
  const orderId = String((req.data || {}).orderId || "").trim();
  const reviewNote = String((req.data || {}).reviewNote || "").trim();
  if (!/^T[0-9A-Za-z-]{8,60}$/.test(orderId) || reviewNote.length < 8 || reviewNote.length > 200) {
    throw new HttpsError("invalid-argument", "Valid order reference and review note of 8–200 characters required.");
  }
  const orderRef = db.collection("orders").doc(orderId);
  return db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists || orderSnap.data().status !== "revoked") {
      throw new HttpsError("failed-precondition", "A revoked paid order is required.");
    }
    const order = orderSnap.data();
    const userRef = db.collection("users").doc(order.uid);
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists || userSnap.data().accessHold !== true) {
      throw new HttpsError("failed-precondition", "Account is not under review.");
    }
    const previous = userSnap.data().revokedEntitlements;
    const restoredCourses = Array.isArray(previous) && previous.length ? previous : order.courses;
    tx.update(orderRef, {
      status: "paid",
      restoredAt: admin.firestore.FieldValue.serverTimestamp(),
      restoredBy: req.auth.uid,
      restoreReviewNote: reviewNote
    });
    tx.update(userRef, {
      paymentStatus: "paid",
      accessHold: false,
      entitledCourses: restoredCourses,
      revokedEntitlements: admin.firestore.FieldValue.delete(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { ok: true, courses: restoredCourses };
  });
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
