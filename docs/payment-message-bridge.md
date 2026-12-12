# Owner phone to cloud receipt bridge

## Current implementation

`paymentMessageWebhook` accepts a narrowly formatted incoming QR payment SMS from the owner's phone and writes its transaction ID, amount, masked payer suffix, sender, and server receipt time to `paymentMessageReceipts`. It never marks an order paid or grants course access. Repeated transaction IDs are not inserted again. The owner-only `listPaymentMessageReceipts` function provides the recent receipt list in checkout's access management panel. The owner can use `approveQrEnrollment` after checking the transaction in JazzCash Business; it requires an unused receipt, a pending QR order, the exact amount, a verified student email, and a review note.

The parser accepts messages shaped like `TxID:123456789012. QR Payment Rs 400.00 received from *********022`. It ignores the separate “paid to” message and cashback messages shown in the supplied screenshot. The original full message is not stored in Firestore.

## Phone connection

Phone Link displaying messages on Windows does not itself send them to Firebase. A phone automation must watch **new SMS** and send an HTTPS POST. Automate for Android has an SMS received block and an HTTP request block, so a small flow can use:

1. SMS received → capture sender and message body.
2. Filter to the JazzCash merchant sender once its actual ID is known, and to messages containing `QR Payment` and `received from`.
3. HTTP POST to `https://asia-south1-vu-prephub.cloudfunctions.net/paymentMessageWebhook` with `Content-Type: application/json`, `X-VUP-Bridge-Token: <secret>`, and JSON body `{"sender":"<sender>","message":"<SMS text>"}`.
4. Treat HTTP 200 or 201 as delivered; retry other network failures. Do not forward unrelated messages or OTPs.

The bridge token must be a random value of at least 32 bytes, stored in Firebase Secret Manager as `PAYMENT_MESSAGE_BRIDGE_TOKEN` and in the phone automation's private configuration. It must never be embedded in the public website or committed to Git. Rotate it if the phone is lost or the automation is shared.

## Order matching and the supplied QR

The two supplied JPEGs are byte-for-byte identical. The decoded EMV merchant QR has point-of-initiation method `11` (static) and no transaction-amount field (`54`). It can therefore be reused for 1–3 courses (PKR 400), 4 (PKR 500), 5 (PKR 700), 6 (PKR 900), and larger bundles; the student must type the exact website amount in the payment app. The original poster is copied to `web/assets/merchant-raast-qr.jpg`. No fabricated amount-specific QR was generated.

A QR receipt message has an amount and a transaction ID, but the sample does not contain the website's order ID. Several students can pay the same amount. Checkout now creates an order and collects the payer's transaction ID. `claimQrPayment` reserves each ID for one order; `approveQrEnrollment` requires the claimed ID, an unused owner-phone receipt, and the exact server-calculated amount. The owner must check that payment really appears in the JazzCash Business account before approving access. An SMS can be spoofed or delayed, and a phone bridge can resend one; neither the SMS nor the customer's screenshot is sufficient proof by itself.

This bridge is local code only. It cannot receive live messages until Cloud Functions and Firestore are enabled/deployed, the token is configured, and the owner's phone automation is set up and tested.
