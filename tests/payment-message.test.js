"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parseReceivedQrPayment } = require("../functions/payment-message");

test("reads the received QR payment shown in the merchant message", () => {
  assert.deepEqual(
    parseReceivedQrPayment("TxID:456065390039. QR Payment Rs 20.00 received from *********022"),
    { transactionId: "456065390039", amountPaisa: 2000, payerLastDigits: "022" }
  );
});

test("ignores paid-to, cashback, and unrelated messages", () => {
  assert.equal(parseReceivedQrPayment("Rs 20.00 paid to MUHAMMAD Shop, Till ID: 985167606. Fee 0.00, TID: 456065390039 via QR Code."), null);
  assert.equal(parseReceivedQrPayment("Dear Merchant, you have received MDR Cashback of Rs 0.05 in your JazzCash Business account. Cashback TID: 515808870121"), null);
  assert.equal(parseReceivedQrPayment("QR Payment Rs 400 received from *********022"), null);
});

test("normalizes whole-rupee and comma-formatted amounts", () => {
  assert.deepEqual(
    parseReceivedQrPayment("Tx ID: AB12345678. QR Payment Rs 1,100 received from ****123"),
    { transactionId: "AB12345678", amountPaisa: 110000, payerLastDigits: "123" }
  );
});
