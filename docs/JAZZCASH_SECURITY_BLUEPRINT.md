# VU PrepHub — JazzCash Anti-Scam & Backend Security Blueprint

This document explains how **VU PrepHub** separates frontend (`web/`) from backend (`functions/`, `firestore.rules`, `storage.rules`) and defeats every common payment scam used against Pakistani EdTech / student portals when connecting the **JazzCash Merchant API**.

---

## 1. Access Model & Owner Separation

| Account Type | Access Level | Enforcement Layer |
| --- | --- | --- |
| **Platform Owner (`Jamalullah830`)** | Full access to all 18 courses, dashboards, and manual verification | Frontend gate (`^jamalullah830@`) + `firestore.rules` + `storage.rules` + `functions/index.js` |
| **Any Other Created Student Account** | Strictly locked to sequential flow: `Create Account -> Verify Email -> Choose Courses -> JazzCash Checkout -> Server Verification` | Blocked from `/dashboard` and `/courses/*/*` until `users/{uid}.paymentStatus == "paid"` is set by Cloud Functions |
| **Guest Visitor** | Public marketing pages (`/`, `/catalog`, `/pricing`, `/login`) only | No backdoor course dashboard links in `/catalog` |

---

## 2. JazzCash Anti-Scam Threat Matrix & Defenses Implemented

| Attack Vector (How Scammers Cheat) | How VU PrepHub Defeats It | Where Implemented |
| --- | --- | --- |
| **1. Forged Return URL** (`?pp_ResponseCode=000` typed into browser address bar) | **Never trusts `pp_ReturnURL`**. Entitlements are granted *only* after server-side HMAC-SHA256 verification + independent server-to-server `PaymentInquiry`. | `functions/index.js` (`jazzcashCallback`, `jazzcashVerifyStatus`) |
| **2. Amount Tampering** (editing DevTools / localStorage to pay PKR 1 instead of PKR 500) | Pricing is computed **100% server-side** (`calculateBundlePKR`: 1–3 = PKR 400 / `40000` paisa, 4 = PKR 500 / `50000` paisa, +PKR 200/extra). IPN handler rejects any callback where `Number(pp_Amount) !== order.amountPaisa` and logs `amount_tamper_alert`. | `functions/index.js` |
| **3. Fake Payment Screenshots / WhatsApp Receipt Edits** | Uses **JazzCash MWALLET REST API v2.0** (direct MPIN push to student's phone) + automatic IPN + `PaymentInquiry` check (`pp_ResponseCode === "000"` and `pp_PaymentResponseCode === "121"`). No manual screenshot trust required. | `functions/jazzcash.js` (`initiateMWalletTransaction`, `inquireTransactionStatus`) |
| **4. Transaction Replay Across Multiple Accounts** (re-submitting one valid `pp_TxnRefNo` for a friend's account) | Atomic Firestore transaction writes `usedTransactions/{pp_TxnRefNo}` using `tx.create()`. Any second attempt sees the existing receipt lock and cannot double-grant or transfer entitlements. | `functions/index.js` (`settleOrderAndGrantEntitlements`) |
| **5. Forged Webhook / Signature Brute-Force** | Every payload signature is verified via HMAC-SHA256 over alphabetically sorted non-empty fields prefixed by `JAZZCASH_INTEGRITY_SALT`, compared with **`crypto.timingSafeEqual`** (constant-time). | `functions/jazzcash.js` (`computeSecureHash`, `verifySecureHash`) |
| **6. Credential Leakage (`pp_Password` / `Integrity Salt` in browser HTML)** | All three credentials live exclusively in **Firebase Secret Manager** (`defineSecret`). Server-to-server MWALLET REST calls keep `pp_Password` and `JAZZCASH_INTEGRITY_SALT` 100% invisible to browsers and source code. | `functions/index.js` |
| **7. Client Firestore Privilege Escalation** (student modifying `paymentStatus: "paid"` in browser console) | `firestore.rules` explicitly blocks client writes to `entitledCourses`, `planTier`, `paymentStatus`, `expiresAt`, `activeSessionId`, `role`, `verifiedOrderIds`, and blocks all client writes to `orders/`, `usedTransactions/`, and `paymentAuditLogs/`. | `firestore.rules` |
| **8. Spam / Order Flood** | Per-user server-side rate limit (max 5 payment initiations per hour) + 30-minute JazzCash `pp_TxnExpiryDateTime` window in PKT (`UTC+5`). | `functions/index.js`, `functions/jazzcash.js` |
| **9. Account Sharing Across Friends** | Server-managed `activeSessionId` via `claimDeviceSession` + client session guard. | `functions/index.js`, `web/firebase-auth.js` |

---

## 3. Go-Live Checklist When Connecting Your JazzCash Merchant Account

1. **Enable Firebase Backend APIs** in the Firebase Console (`vu-prephub`):
   - Upgrade to **Blaze** (pay-as-you-go — still free within generous Cloud Functions / Firestore free-tier quotas).
   - Enable **Cloud Firestore** (region `asia-south1`) and **Firebase Storage**.
2. **Register Secrets (NEVER commit secrets to Git or `web/`)**:
   ```powershell
   npx firebase-tools functions:secrets:set JAZZCASH_MERCHANT_ID --project vu-prephub
   npx firebase-tools functions:secrets:set JAZZCASH_PASSWORD --project vu-prephub
   npx firebase-tools functions:secrets:set JAZZCASH_INTEGRITY_SALT --project vu-prephub
   ```
3. **Test in JazzCash Sandbox First** (`JAZZCASH_ENV=sandbox` is the default):
   ```powershell
   npx firebase-tools deploy --only firestore:rules,storage,functions --project vu-prephub
   ```
4. **Configure JazzCash Portal IPN URL**:
   - In your JazzCash Merchant Portal, set the **IPN Listener URL** to your deployed `jazzcashCallback` Cloud Function URL (`https://asia-south1-vu-prephub.cloudfunctions.net/jazzcashCallback`).
5. **Switch to Production**:
   - Set `JAZZCASH_ENV=live`, update secrets to Live Merchant credentials, run a real PKR 10 / PKR 400 test transaction, verify `orders/{txnRefNo}` moves to `status: "paid"` and `usedTransactions/{txnRefNo}` is written, and confirm `paymentAuditLogs` shows `signatureValid: true`.
6. **Final Paid-Content Hardening (Optional Phase 2)**:
   - Once Firestore is active, migrate static `questions_data.js` JSON payloads into the protected `questionBanks/{courseCode}` Firestore collection so unauthenticated users cannot scrape raw answer keys via static URLs.
