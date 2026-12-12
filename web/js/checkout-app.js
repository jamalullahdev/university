import {
  previewBundlePKR,
  callBackend,
  subscribeAuth,
  refreshStudentVerification,
  isOwnerEmail
} from "/js/firebase-client.js";

const catalog = Array.isArray(window.VU_PUBLIC_CATALOG) ? window.VU_PUBLIC_CATALOG : [];
const byId = (id) => document.getElementById(id);
const selected = new Set();
const preselected = new URLSearchParams(location.search).get("courses") ||
  new URLSearchParams(location.search).get("course") || "";
preselected.split(",").map((s) => s.trim().toUpperCase()).forEach((code) => {
  if (catalog.some((course) => course.code === code)) selected.add(code);
});
if (!selected.size && catalog[0]) selected.add(catalog[0].code);

let currentUser = null;
let activeOrder = null;
let restoredUid = "";

function status(message, kind = "") {
  const el = byId("checkoutStatus");
  el.hidden = false;
  el.className = "vp-status-box" + (kind ? ` is-${kind}` : "");
  el.textContent = message;
}

function storageKey(uid) { return `vu_pending_qr_${uid}`; }

function saveOrder(order) {
  if (!currentUser) return;
  try { localStorage.setItem(storageKey(currentUser.uid), JSON.stringify(order)); } catch (_) {}
}

function clearOrder() {
  if (currentUser) {
    try { localStorage.removeItem(storageKey(currentUser.uid)); } catch (_) {}
  }
  activeOrder = null;
  byId("qrPaymentPanel").hidden = true;
  byId("goToPaymentBtn").hidden = false;
  byId("checkoutAuthHint").hidden = false;
}

function renderCourses() {
  const query = byId("checkoutCourseSearch").value.trim().toLowerCase();
  const matching = catalog.filter((course) => `${course.code} ${course.shortTitle || course.title}`.toLowerCase().includes(query));
  byId("checkoutCourseEmpty").hidden = matching.length > 0;
  byId("checkoutCourseChips").replaceChildren(...matching.map((course) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `vp-checkout-course${selected.has(course.code) ? " is-selected" : ""}`;
    const marker = document.createElement("span");
    marker.className = "vp-checkout-course-marker";
    marker.setAttribute("aria-hidden", "true");
    marker.textContent = selected.has(course.code) ? "✓" : "+";
    const details = document.createElement("span");
    details.className = "vp-checkout-course-details";
    const code = document.createElement("strong");
    code.textContent = course.code;
    const title = document.createElement("span");
    title.textContent = course.shortTitle || course.title;
    details.append(code, title);
    button.append(marker, details);
    button.setAttribute("aria-pressed", selected.has(course.code) ? "true" : "false");
    button.addEventListener("click", () => {
      if (selected.has(course.code)) selected.delete(course.code);
      else selected.add(course.code);
      clearOrder();
      renderCourses();
    });
    return button;
  }));
  const price = previewBundlePKR([...selected]);
  byId("checkoutCountLabel").textContent = `${price.count} ${price.count === 1 ? "course" : "courses"} selected`;
  byId("checkoutTotalLabel").textContent = `PKR ${price.totalPKR.toLocaleString()}`;
  const loginLink = byId("checkoutAuthHint").querySelector("a");
  if (loginLink) loginLink.href = `/login?courses=${encodeURIComponent([...selected].join(","))}`;
}
renderCourses();
byId("checkoutCourseSearch").addEventListener("input", renderCourses);

function buildDynamicRaastPayload(amountPKR) {
  const amt = String(Math.round(Number(amountPKR) || 0));
  if (!amt || amt === "0") return null;
  const amtTag = "54" + String(amt.length).padStart(2, "0") + amt;
  const head =
    "000201" +
    "010212" +
    "2606000205" +
    "2876003222ba31adc143423f992daa16e6fa69310108WMBLPKKA0224PK31JCMA0010103116641218" +
    "52045734" +
    "5802PK" +
    "5913MUHAMMAD Shop" +
    "6006Multan" +
    "5303586" +
    amtTag +
    "62460214+92-31166412180611031166412180709985167606" +
    "6304";
  let crc = 0xFFFF;
  for (let i = 0; i < head.length; i++) {
    crc ^= (head.charCodeAt(i) << 8);
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return head + crc.toString(16).toUpperCase().padStart(4, "0");
}

function renderDynamicQr(amountPKR) {
  const img = byId("merchantQrImg");
  const link = byId("merchantQrLink");
  const hint = byId("qrScanHint");
  const payload = buildDynamicRaastPayload(amountPKR);
  if (!img || !payload || typeof window.qrcode !== "function") return;
  try {
    const qr = window.qrcode(0, "M");
    qr.addData(payload);
    qr.make();
    const dataUrl = qr.createDataURL(8, 12);
    img.src = dataUrl;
    img.width = 320;
    img.height = 320;
    img.alt = `Dynamic JazzCash Raast QR for PKR ${amountPKR} (MUHAMMAD Shop)`;
    if (link) link.href = dataUrl;
    if (hint) hint.textContent = `Scan this dynamic QR with JazzCash or any Raast app — PKR ${Number(amountPKR).toLocaleString()} is pre-filled automatically.`;
  } catch (_) {}
}

function showOrder(order, scroll = false) {
  activeOrder = order;
  byId("qrAmountLabel").textContent = `PKR ${Number(order.totalPKR).toLocaleString()}`;
  byId("qrOrderId").textContent = order.orderId;
  byId("qrTransactionId").value = order.claimedQrTransactionId || "";
  renderDynamicQr(order.totalPKR);
  byId("qrPaymentPanel").hidden = false;
  byId("goToPaymentBtn").hidden = true;
  byId("checkoutAuthHint").hidden = true;
  byId("refreshEmailBtn").hidden = true;
  if (scroll) byId("payHeading").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function restoreOrder(user) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey(user.uid)) || "null"); } catch (_) { return; }
  if (!saved?.orderId) return;
  try {
    const order = await callBackend("getQrOrderStatus", { orderId: saved.orderId });
    if (order.status === "paid") {
      localStorage.removeItem(storageKey(user.uid));
      status("Payment approved. Your courses are ready in the workspace.", "success");
      return;
    }
    if (order.status !== "pending") return;
    selected.clear();
    order.courses.forEach((code) => selected.add(code));
    renderCourses();
    showOrder(order);
  } catch (_) {
    try { localStorage.removeItem(storageKey(user.uid)); } catch (_) {}
  }
}

function renderAuth(user) {
  currentUser = user;
  const hint = byId("checkoutAuthHint");
  if (user?.email) {
    hint.textContent = user.emailVerified || isOwnerEmail(user.email)
      ? `Signed in as ${user.email}. Create a payment reference to continue.`
      : `Signed in as ${user.email}. Verify your email before payment.`;
  } else {
    hint.replaceChildren("Please ");
    const link = document.createElement("a");
    link.href = `/login?courses=${encodeURIComponent([...selected].join(","))}`;
    link.textContent = "create an account or sign in";
    hint.append(link, " before paying.");
  }
  byId("refreshEmailBtn").hidden = !user || user.emailVerified || isOwnerEmail(user.email);
  if (!activeOrder) {
    hint.hidden = false;
    byId("goToPaymentBtn").hidden = false;
  }
  byId("ownerApproveBox").hidden = !user || !isOwnerEmail(user.email);
  if (user?.emailVerified && restoredUid !== user.uid) {
    restoredUid = user.uid;
    restoreOrder(user);
  }
}
subscribeAuth(renderAuth);

byId("refreshEmailBtn").addEventListener("click", async () => {
  try {
    renderAuth(await refreshStudentVerification());
    status(currentUser?.emailVerified ? "Email verified. You can continue to payment." : "Email is not verified yet.", currentUser?.emailVerified ? "success" : "");
  } catch (error) { status(error.message || "Could not refresh verification.", "error"); }
});

byId("goToPaymentBtn").addEventListener("click", async () => {
  if (!selected.size) return status("Choose at least one course first.", "error");
  if (!currentUser) {
    location.href = `/login?courses=${encodeURIComponent([...selected].join(","))}`;
    return;
  }
  if (!currentUser.emailVerified && !isOwnerEmail(currentUser.email)) {
    return status("Verify your email before creating a payment reference.", "error");
  }
  if (activeOrder && activeOrder.courses.join(",") === [...selected].join(",")) {
    showOrder(activeOrder, true);
    return;
  }
  const button = byId("goToPaymentBtn");
  button.disabled = true;
  try {
    const order = await callBackend("createOrder", { courses: [...selected], paymentMethod: "jazzcash_qr" });
    showOrder(order, true);
    saveOrder(order);
    status("Payment reference created. Enter the exact amount in your payment app, then submit its transaction ID.");
  } catch (error) { status(error.message || "Could not create the payment reference.", "error"); }
  finally { button.disabled = false; }
});

byId("qrClaimForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!activeOrder) return status("Create a payment reference first.", "error");
  const transactionId = byId("qrTransactionId").value.trim().toUpperCase();
  const button = byId("qrClaimForm").querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const result = await callBackend("claimQrPayment", { orderId: activeOrder.orderId, transactionId });
    activeOrder.claimedQrTransactionId = transactionId;
    saveOrder(activeOrder);
    status(result.status === "receipt_seen"
      ? "We found a matching amount in the merchant messages. Your payment is awaiting owner review."
      : "Transaction ID submitted. We will check the merchant receipt before opening access.", "success");
  } catch (error) { status(error.message || "Could not submit the transaction ID.", "error"); }
  finally { button.disabled = false; }
});

byId("refreshQrOrderBtn").addEventListener("click", async () => {
  if (!activeOrder) return;
  try {
    const order = await callBackend("getQrOrderStatus", { orderId: activeOrder.orderId });
    if (order.status === "paid") {
      clearOrder();
      status("Payment approved. Your courses are ready.", "success");
      location.href = "/workspace";
    } else {
      status(order.claimedQrTransactionId
        ? "Your transaction is still awaiting owner review."
        : "Pay the exact amount and submit your transaction ID to start review.");
    }
  } catch (error) { status(error.message || "Could not check payment status.", "error"); }
});

byId("ownerRefreshReceiptsBtn").addEventListener("click", async () => {
  const list = byId("ownerReceiptList");
  list.textContent = "Loading receipts...";
  try {
    const result = await callBackend("listPaymentMessageReceipts");
    list.replaceChildren();
    if (!result.receipts?.length) {
      list.textContent = "No received QR payment messages yet.";
      return;
    }
    const ul = document.createElement("ul");
    ul.className = "vp-owner-receipt-list";
    result.receipts.forEach((receipt) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `PKR ${Number(receipt.amountPKR).toLocaleString()} · TxID ${receipt.transactionId} · ${receipt.claimedOrderId || "No order claim"} · ${receipt.status}`;
      button.addEventListener("click", () => {
        byId("ownerQrTransactionId").value = receipt.transactionId;
        if (receipt.claimedOrderId) byId("ownerOrderId").value = receipt.claimedOrderId;
      });
      li.append(button);
      ul.append(li);
    });
    list.append(ul);
  } catch (error) { list.textContent = error.message || "Could not load QR receipts."; }
});

byId("ownerApproveQrBtn").addEventListener("click", async () => {
  const orderId = byId("ownerOrderId").value.trim();
  const transactionId = byId("ownerQrTransactionId").value.trim();
  const reviewNote = byId("ownerReason").value.trim();
  if (!orderId || !transactionId || reviewNote.length < 8) {
    return status("Enter the order ID, received QR transaction ID, and a review note of at least 8 characters.", "error");
  }
  try {
    await callBackend("approveQrEnrollment", { orderId, transactionId, reviewNote });
    status(`QR payment ${transactionId} reviewed. Courses for order ${orderId} are unlocked.`, "success");
    byId("ownerRefreshReceiptsBtn").click();
  } catch (error) { status(error.message || "QR approval failed.", "error"); }
});

byId("ownerApproveBtn").addEventListener("click", async () => {
  const orderId = byId("ownerOrderId").value.trim();
  const reviewNote = byId("ownerReason").value.trim();
  if (!orderId || reviewNote.length < 8) return status("Enter the order ID and a review note of at least 8 characters.", "error");
  try {
    await callBackend("verifyEnrollment", { orderId, reviewNote });
    status(`Order ${orderId} approved.`, "success");
  } catch (error) { status(error.message || "Approval failed.", "error"); }
});

byId("ownerRevokeBtn").addEventListener("click", async () => {
  const orderId = byId("ownerOrderId").value.trim();
  const reason = byId("ownerReason").value.trim();
  if (!orderId || reason.length < 8) return status("Enter the order ID and a reason of at least 8 characters.", "error");
  if (!confirm(`Revoke the plan linked to ${orderId}?`)) return;
  try {
    await callBackend("revokeEnrollment", { orderId, reason });
    status(`Plan linked to ${orderId} revoked.`, "success");
  } catch (error) { status(error.message || "Revocation failed.", "error"); }
});

byId("ownerRestoreBtn").addEventListener("click", async () => {
  const orderId = byId("ownerOrderId").value.trim();
  const reviewNote = byId("ownerReason").value.trim();
  if (!orderId || reviewNote.length < 8) return status("Enter the order ID and a review note of at least 8 characters.", "error");
  try {
    await callBackend("restoreEnrollment", { orderId, reviewNote });
    status(`Reviewed plan ${orderId} restored.`, "success");
  } catch (error) { status(error.message || "Restore failed.", "error"); }
});
