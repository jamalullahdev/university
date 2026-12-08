/**
 * VU PrepHub — JazzCash Merchant API Cryptographic & Anti-Scam Verification Helper
 * Strictly backend-only (Firebase Cloud Functions). Never bundle into web/.
 */
const crypto = require("crypto");

const JAZZCASH_ENDPOINTS = {
  sandbox: {
    mwalletRest: "https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction",
    paymentInquiry: "https://sandbox.jazzcash.com.pk/ApplicationAPI/API/PaymentInquiry/Inquire"
  },
  live: {
    mwalletRest: "https://payments.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction",
    paymentInquiry: "https://payments.jazzcash.com.pk/ApplicationAPI/API/PaymentInquiry/Inquire"
  }
};

/**
 * Formats a Date into JazzCash's required PKT (UTC+5) YYYYMMDDHHmmss timestamp.
 */
function formatJazzCashTimestamp(date = new Date()) {
  const pktMs = date.getTime() + 5 * 60 * 60 * 1000;
  const d = new Date(pktMs);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds())
  );
}

/**
 * Generates a cryptographically unique <= 20-char JazzCash pp_TxnRefNo.
 * Format: T + YYMMDDHHmmss (12) + 6 random hex chars = 19 chars max.
 */
function generateTxnRefNo() {
  const ts = formatJazzCashTimestamp(new Date()).slice(2); // YYMMDDHHmmss (12 chars)
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase(); // 6 chars
  return `T${ts}${rand}`;
}

/**
 * Computes JazzCash pp_SecureHash using HMAC-SHA256:
 * 1. Exclude pp_SecureHash and any empty/null/undefined values.
 * 2. Sort remaining keys in ASCII/alphabetical order (A-Z).
 * 3. Build canonical string: integritySalt + "&" + val1 + "&" + val2 ...
 * 4. Compute HMAC-SHA256(key = integritySalt, data = canonical) as UPPERCASE HEX.
 */
function computeSecureHash(params, integritySalt) {
  if (!integritySalt || typeof integritySalt !== "string") {
    throw new Error("Missing JazzCash integrity salt.");
  }
  const keys = Object.keys(params || {})
    .filter((k) => {
      if (k === "pp_SecureHash") return false;
      const v = params[k];
      if (v === null || v === undefined) return false;
      return String(v).trim() !== "";
    })
    .sort();

  const values = keys.map((k) => String(params[k]));
  const canonical = [integritySalt, ...values].join("&");
  return crypto
    .createHmac("sha256", integritySalt)
    .update(canonical, "utf8")
    .digest("hex")
    .toUpperCase();
}

/**
 * Constant-time verification of incoming JazzCash pp_SecureHash.
 * Prevents timing side-channel attacks and catches any payload tampering.
 */
function verifySecureHash(payload, integritySalt) {
  const received = String((payload && payload.pp_SecureHash) || "").trim().toUpperCase();
  if (!/^[0-9A-F]{64}$/.test(received)) {
    return false;
  }
  const expected = computeSecureHash(payload, integritySalt);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Validates Pakistani mobile number format for JazzCash MWALLET (03XXXXXXXXX).
 */
function normalizePakMobile(input) {
  const digits = String(input || "").replace(/\D+/g, "");
  if (/^923\d{9}$/.test(digits)) return "0" + digits.slice(2);
  if (/^03\d{9}$/.test(digits)) return digits;
  return null;
}

/**
 * Validates last 6 digits of CNIC required by JazzCash MWALLET v2.0.
 */
function normalizeCnicLast6(input) {
  const digits = String(input || "").replace(/\D+/g, "");
  if (/^\d{6}$/.test(digits)) return digits;
  return null;
}

/**
 * Server-to-server JazzCash PaymentInquiry verification.
 * Independently confirms with JazzCash that pp_TxnRefNo actually settled.
 */
async function inquireTransactionStatus({ txnRefNo, merchantId, password, integritySalt, env = "sandbox" }) {
  const endpoints = env === "live" ? JAZZCASH_ENDPOINTS.live : JAZZCASH_ENDPOINTS.sandbox;
  const body = {
    pp_TxnRefNo: String(txnRefNo),
    pp_MerchantID: String(merchantId),
    pp_Password: String(password)
  };
  body.pp_SecureHash = computeSecureHash(body, integritySalt);

  const res = await fetch(endpoints.paymentInquiry, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    throw new Error(`JazzCash PaymentInquiry HTTP ${res.status}`);
  }
  const data = await res.json();
  const hashValid = data.pp_SecureHash ? verifySecureHash(data, integritySalt) : true;
  const responseCode = String(data.pp_ResponseCode || "");
  const paymentCode = String(data.pp_PaymentResponseCode || "");
  const statusText = String(data.pp_Status || "").toUpperCase();

  // JazzCash settled success: inquiry succeeded (000) AND payment response settled (121 or COMPLETED)
  const verified =
    hashValid &&
    responseCode === "000" &&
    (paymentCode === "121" || paymentCode === "000" || statusText === "COMPLETED");

  return {
    verified,
    hashValid,
    responseCode,
    paymentCode,
    statusText,
    retrievalRefNo: String(data.pp_RetrievalReferenceNo || ""),
    raw: data
  };
}

/**
 * Server-to-server JazzCash MWALLET REST v2.0 initiation.
 * Keeps pp_Password & integritySalt strictly inside Cloud Functions (never in browser).
 */
async function initiateMWalletTransaction({
  txnRefNo,
  billRef,
  amountPaisa,
  description,
  mobileNumber,
  cnicLast6,
  merchantId,
  password,
  integritySalt,
  env = "sandbox"
}) {
  const endpoints = env === "live" ? JAZZCASH_ENDPOINTS.live : JAZZCASH_ENDPOINTS.sandbox;
  const now = new Date();
  const expiry = new Date(now.getTime() + 30 * 60 * 1000); // 30-min payment window

  const payload = {
    pp_Language: "EN",
    pp_MerchantID: String(merchantId),
    pp_SubMerchantID: "",
    pp_Password: String(password),
    pp_BankID: "",
    pp_ProductID: "",
    pp_TxnRefNo: String(txnRefNo),
    pp_Amount: String(amountPaisa),
    pp_TxnCurrency: "PKR",
    pp_TxnDateTime: formatJazzCashTimestamp(now),
    pp_BillReference: String(billRef).slice(0, 20),
    pp_Description: String(description).slice(0, 100),
    pp_TxnExpiryDateTime: formatJazzCashTimestamp(expiry),
    pp_MobileNumber: mobileNumber,
    pp_CNIC: cnicLast6,
    ppmpf_1: "",
    ppmpf_2: "",
    ppmpf_3: "",
    ppmpf_4: "",
    ppmpf_5: ""
  };

  payload.pp_SecureHash = computeSecureHash(payload, integritySalt);

  const res = await fetch(endpoints.mwalletRest, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`JazzCash MWALLET HTTP ${res.status}`);
  }
  const data = await res.json();
  return data;
}

module.exports = {
  JAZZCASH_ENDPOINTS,
  formatJazzCashTimestamp,
  generateTxnRefNo,
  computeSecureHash,
  verifySecureHash,
  normalizePakMobile,
  normalizeCnicLast6,
  inquireTransactionStatus,
  initiateMWalletTransaction
};
