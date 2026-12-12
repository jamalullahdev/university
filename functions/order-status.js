"use strict";

// This update competes with settlement. Both writers must read the same order
// within Firestore transactions so an out-of-order response cannot undo payment.
async function recordUnsettledOrderStatus(db, orderRef, update) {
  return db.runTransaction(async (transaction) => {
    const current = await transaction.get(orderRef);
    if (!current.exists) return null;
    const order = current.data();
    if (order.status === "paid") return order;
    transaction.update(orderRef, update);
    return { ...order, ...update };
  });
}

module.exports = { recordUnsettledOrderStatus };
