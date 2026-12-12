/**
 * VU PrepHub — Frontend Auth & Backend API Bridge
 * Cleanly separates unauthenticated static funnel from authenticated Cloud Functions / Local API Mirror.
 */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  reload,
  onAuthStateChanged,
  signOut,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFunctions,
  httpsCallable
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js";

export const firebaseConfig = {
  projectId: "vu-prephub",
  appId: "1:266443019906:web:47ca38f6c71e6962cfc69b",
  storageBucket: "vu-prephub.firebasestorage.app",
  apiKey: "AIzaSyBT3nmLsVd3Gtt3yFki-AZGjQCOvu7i1vE",
  authDomain: "vu-prephub.firebaseapp.com",
  messagingSenderId: "266443019906",
  measurementId: "G-LXCWJGWHZ1"
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
const functions = getFunctions(app, "asia-south1");

const UI_SESSION_KEY = "vu_ui_session";

export function isLoopbackHost() {
  const h = window.location.hostname;
  return h === "127.0.0.1" || h === "localhost";
}

export function isOwnerEmail(email) {
  return String(email || "").trim().toLowerCase() === "jamalullah830@gmail.com";
}

export function getUiSession() {
  try {
    const raw = sessionStorage.getItem(UI_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.uid && parsed.email ? parsed : null;
  } catch (_) {
    return null;
  }
}

export function setUiSession(user) {
  if (!user) {
    try { sessionStorage.removeItem(UI_SESSION_KEY); } catch (_) {}
    return;
  }
  try {
    sessionStorage.setItem(UI_SESSION_KEY, JSON.stringify({
      uid: user.uid,
      email: user.email || "",
      displayName: user.displayName || "",
      emailVerified: Boolean(user.emailVerified),
      ts: Date.now()
    }));
  } catch (_) {}
}

/**
 * Mirrors server PKR bundle calculator purely for instant checkout/pricing UI preview.
 * Authoritative billing always calculates strictly on backend servers.
 */
export function previewBundlePKR(courses) {
  const unique = Array.from(new Set((Array.isArray(courses) ? courses : []).map((c) => String(c || "").toUpperCase().trim()).filter(Boolean)));
  const count = unique.length;
  if (count === 0) return { courses: unique, count: 0, totalPKR: 0, strikePKR: 0, planTier: "none" };
  if (count <= 3) return { courses: unique, count, totalPKR: 400, strikePKR: 800, planTier: "starter_3" };
  if (count === 4) return { courses: unique, count, totalPKR: 500, strikePKR: 1200, planTier: "bundle_4" };
  return {
    courses: unique,
    count,
    totalPKR: 500 + (count - 4) * 200,
    strikePKR: count * 350,
    planTier: "bundle_4_plus"
  };
}

function getLocalTestHeaders() {
  const params = new URLSearchParams(window.location.search || "");
  const headers = { "Content-Type": "application/json" };
  const testRole = params.get("testRole");
  const testCourses = params.get("testCourses");
  if (testRole) headers["X-Test-Role"] = testRole;
  if (testCourses) headers["X-Test-Courses"] = testCourses;
  return headers;
}

/**
 * Unified API bridge:
 * - On local loopback without an active Firebase session: hits `/api/v1/<fn>` on dev-api-server.js.
 * - On live Firebase Hosting (or when Firebase Auth user is signed in): invokes Cloud Function `asia-south1`.
 */
export async function callBackend(fnName, payload = {}) {
  const useLocalMirror = isLoopbackHost() && !auth.currentUser;
  if (useLocalMirror) {
    const res = await fetch(`/api/v1/${encodeURIComponent(fnName)}`, {
      method: "POST",
      headers: getLocalTestHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data && data.error && data.error.message) || `API request failed (${res.status})`;
      const code = (data && data.error && data.error.code) || "unknown";
      const err = new Error(msg);
      err.code = code;
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const callable = httpsCallable(functions, fnName);
  const result = await callable(payload);
  return result && result.data;
}

export async function signInStudent(email, password) {
  const cleanEmail = String(email || "").trim();
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
  setUiSession(cred.user);
  return cred.user;
}

export async function registerStudent({ name, email, password }) {
  const cleanEmail = String(email || "").trim();
  if (/^jamalullah/i.test(cleanEmail) && !isOwnerEmail(cleanEmail)) {
    throw new Error("Reserved prefix blocked. Please use your own student email address.");
  }
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  if (name) {
    await updateProfile(cred.user, { displayName: String(name).trim().slice(0, 60) });
  }
  try { await sendEmailVerification(cred.user); } catch (_) {}
  setUiSession(cred.user);
  return cred.user;
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) throw new Error("Sign in first.");
  await sendEmailVerification(auth.currentUser);
}

export async function refreshStudentVerification() {
  if (!auth.currentUser) throw new Error("Sign in first.");
  await reload(auth.currentUser);
  await auth.currentUser.getIdToken(true);
  setUiSession(auth.currentUser);
  return auth.currentUser;
}

export async function resetStudentPassword(email) {
  await sendPasswordResetEmail(auth, String(email || "").trim());
}

export async function signOutStudent() {
  setUiSession(null);
  try { await signOut(auth); } catch (_) {}
}

export function subscribeAuth(cb) {
  return onAuthStateChanged(auth, (user) => {
    setUiSession(user);
    cb(user);
  });
}

export async function deleteCurrentAccount() {
  if (!auth.currentUser) throw new Error("Sign in first before deleting your account.");
  const u = auth.currentUser;
  await deleteUser(u);
  setUiSession(null);
}
