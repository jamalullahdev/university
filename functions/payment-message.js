"use strict";

// Parse only the merchant's incoming QR receipt. Outgoing payments, cashback,
// and general wallet messages must never become payment evidence.
function parseReceivedQrPayment(body) {
  if (typeof body !== "string" || body.length > 1000) return null;
  const text = body.replace(/\s+/g, " ").trim();
  const receipt = text.match(/\bTx\s*ID\s*:\s*([A-Za-z0-9-]{8,40})\s*[.\-]?\s*QR\s+Payment\s+Rs\.?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s+received\s+from\b/i);
  if (!receipt) return null;

  const amountText = receipt[2].replace(/,/g, "");
  const [rupees, fraction = ""] = amountText.split(".");
  const amountPaisa = Number(rupees) * 100 + Number((fraction + "00").slice(0, 2));
  if (!Number.isSafeInteger(amountPaisa) || amountPaisa <= 0) return null;

  const suffix = text.slice(receipt.index + receipt[0].length).match(/^\s*([*xX]+)(\d{2,4})\b/);
  return {
    transactionId: receipt[1].toUpperCase(),
    amountPaisa,
    payerLastDigits: suffix ? suffix[2] : ""
  };
}

module.exports = { parseReceivedQrPayment };
