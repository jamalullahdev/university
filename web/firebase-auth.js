import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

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

const UI_SESSION_KEY = "vu_ui_session";

export function getUiSession() {
  try {
    const raw = sessionStorage.getItem(UI_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.uid || !parsed.email) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

export function setUiSession(user) {
  if (!user) return clearUiSession();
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

export function clearUiSession() {
  try { sessionStorage.removeItem(UI_SESSION_KEY); } catch (_) {}
  try { localStorage.removeItem("vu_active_session"); } catch (_) {}
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120;
}

export function validatePassword(pw, isSignup) {
  if (!pw || pw.length < (isSignup ? 8 : 6)) {
    return isSignup ? "Password must be at least 8 characters." : "Password must be at least 6 characters.";
  }
  if (isSignup && (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw))) {
    return "Password must include at least 1 letter and 1 number.";
  }
  return null;
}

export function validateName(name) {
  if (!name || name.length < 2 || name.length > 50 || /[<>]/.test(name)) {
    return "Enter a valid full name (2–50 characters, no < or >).";
  }
  return null;
}

export async function signInUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  setUiSession(cred.user);
  return cred.user;
}

export async function signUpUser(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) await updateProfile(cred.user, { displayName: name });
  setUiSession(cred.user);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function sendReset(email) {
  await sendPasswordResetEmail(auth, email);
}

let isSigningOut = false;

export async function signOutUser() {
  isSigningOut = true;
  clearUiSession();
  await signOut(auth);
}

export async function resendVerification() {
  if (!auth.currentUser) throw new Error("Not signed in.");
  await sendEmailVerification(auth.currentUser);
}

export async function deleteCurrentAccount() {
  if (!auth.currentUser) throw new Error("Not signed in.");
  await deleteUser(auth.currentUser);
  clearUiSession();
  localStorage.clear();
  sessionStorage.clear();
}

export function onAuth(callback) {
  return onAuthStateChanged(auth, user => {
    if (user) setUiSession(user);
    else clearUiSession();
    callback(user);
  });
}

function ensureModal() {
  if (document.getElementById("vuAuthModal")) return;
  const wrap = document.createElement("div");
  wrap.id = "vuAuthModal";
  wrap.className = "auth-modal-backdrop";
  wrap.innerHTML = `
    <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
      <div class="auth-modal-head">
        <div>
          <div class="eyebrow" style="margin-bottom:2px;">VU PrepHub Account</div>
          <h2 id="authModalTitle">Sign In with Email</h2>
        </div>
        <button type="button" class="auth-close" id="authCloseBtn" aria-label="Close">&times;</button>
      </div>
      <div class="auth-tabs">
        <button type="button" class="auth-tab active" data-mode="signin">Sign In</button>
        <button type="button" class="auth-tab" data-mode="signup">Create Account</button>
        <button type="button" class="auth-tab" data-mode="reset">Reset Password</button>
      </div>
      <form id="vuAuthForm">
        <div class="auth-field" id="authNameWrap" style="display:none;">
          <label for="authName">Full Name</label>
          <input type="text" id="authName" placeholder="e.g. Ayesha Khan" autocomplete="name" />
        </div>
        <div class="auth-field">
          <label for="authEmail">Email Address</label>
          <input type="email" id="authEmail" placeholder="student@vu.edu.pk" required autocomplete="email" />
        </div>
        <div class="auth-field" id="authPassWrap">
          <label for="authPass">Password</label>
          <input type="password" id="authPass" placeholder="Minimum 6 characters" minlength="6" autocomplete="current-password" />
        </div>
        <div class="auth-msg" id="authMsg" style="display:none;"></div>
        <button type="submit" class="btn" id="authSubmitBtn" style="width:100%; justify-content:center; margin-top:6px;">Sign In</button>
        <a class="btn btn-outline" href="/login" style="width:100%; justify-content:center; margin-top:10px;">3-Step Enrollment &amp; Courses</a>
      </form>
      <div id="authSignedInBox" style="display:none;">
        <p class="auth-user-line">Signed in as <strong id="authUserEmail"></strong></p>
        <p id="authVerifyNote" style="font-size:0.84rem; color:var(--muted); margin:6px 0 14px;"></p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" id="authResendBtn" style="display:none;">Resend Verification Email</button>
          <button type="button" class="btn" id="authSignOutBtn">Sign Out</button>
        </div>
        <a class="btn btn-outline" href="/dashboard" style="width:100%; justify-content:center; margin-top:10px;">Study Dashboard</a>
        <a class="btn btn-outline" href="/login?step=2" style="width:100%; justify-content:center; margin-top:8px;">Manage / Add Subjects (+PKR 200)</a>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  let mode = "signin";
  const titleEl = document.getElementById("authModalTitle");
  const nameWrap = document.getElementById("authNameWrap");
  const passWrap = document.getElementById("authPassWrap");
  const submitBtn = document.getElementById("authSubmitBtn");
  const msgEl = document.getElementById("authMsg");
  const formEl = document.getElementById("vuAuthForm");
  const passInput = document.getElementById("authPass");

  function showMsg(text, ok) {
    msgEl.style.display = "block";
    msgEl.className = "auth-msg " + (ok ? "ok" : "warn");
    msgEl.textContent = text;
  }

  wrap.querySelectorAll(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      mode = tab.getAttribute("data-mode");
      wrap.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      msgEl.style.display = "none";
      if (mode === "signin") {
        titleEl.textContent = "Sign In with Email";
        nameWrap.style.display = "none";
        passWrap.style.display = "block";
        passInput.required = true;
        submitBtn.textContent = "Sign In";
      } else if (mode === "signup") {
        titleEl.textContent = "Create Your Account";
        nameWrap.style.display = "block";
        passWrap.style.display = "block";
        passInput.required = true;
        submitBtn.textContent = "Create Account & Verify Email";
      } else {
        titleEl.textContent = "Reset Password";
        nameWrap.style.display = "none";
        passWrap.style.display = "none";
        passInput.required = false;
        submitBtn.textContent = "Send Reset Email";
      }
    });
  });

  document.getElementById("authCloseBtn").addEventListener("click", () => wrap.classList.remove("open"));
  wrap.addEventListener("click", e => { if (e.target === wrap) wrap.classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") wrap.classList.remove("open"); });

  let lastSubmitTs = 0;
  formEl.addEventListener("submit", async e => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmitTs < 1200) {
      showMsg("Please wait a moment before retrying.", false);
      return;
    }
    lastSubmitTs = now;

    const email = document.getElementById("authEmail").value.trim();
    const password = passInput.value;
    const name = document.getElementById("authName").value.trim();

    if (!validateEmail(email)) return showMsg("Please enter a valid email address.", false);
    if (mode === "signup") {
      const nameErr = validateName(name);
      if (nameErr) return showMsg(nameErr, false);
    }
    if (mode !== "reset") {
      const pwErr = validatePassword(password, mode === "signup");
      if (pwErr) return showMsg(pwErr, false);
    }

    submitBtn.disabled = true;
    try {
      if (mode === "signup") {
        await signUpUser(name, email, password);
        showMsg("Account created! Verification email sent to " + email + ".", true);
      } else if (mode === "signin") {
        await signInUser(email, password);
        showMsg("Signed in successfully.", true);
        setTimeout(() => wrap.classList.remove("open"), 500);
      } else {
        await sendReset(email);
        showMsg("Password reset link sent to " + email + ".", true);
      }
    } catch (err) {
      showMsg(err.message.replace("Firebase: ", ""), false);
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById("authResendBtn").addEventListener("click", async () => {
    try {
      await resendVerification();
      document.getElementById("authVerifyNote").textContent = "Verification email resent! Check your inbox/spam.";
    } catch (err) {
      document.getElementById("authVerifyNote").textContent = err.message;
    }
  });

  document.getElementById("authSignOutBtn").addEventListener("click", async () => {
    await signOutUser();
    wrap.classList.remove("open");
    if (window.__VU_REQUIRES_AUTH__) {
      window.location.replace("/login");
    }
  });
}

function bindTopbar() {
  if (!window.__VU_REQUIRES_AUTH__ && !document.getElementById("openAuthBtn")) return;
  ensureModal();
  const btn = document.getElementById("openAuthBtn");
  const modal = document.getElementById("vuAuthModal");
  if (btn && !btn.dataset.vuBound) {
    btn.dataset.vuBound = "1";
    btn.addEventListener("click", () => modal.classList.add("open"));
  }
  onAuth(user => {
    const formEl = document.getElementById("vuAuthForm");
    const tabsEl = modal.querySelector(".auth-tabs");
    const boxEl = document.getElementById("authSignedInBox");
    const resendBtn = document.getElementById("authResendBtn");
    const verifyNote = document.getElementById("authVerifyNote");
    const gateEl = document.getElementById("vuAuthGate");
    const shellEl = document.querySelector(".shell");
    if (user) {
      if (gateEl) gateEl.remove();
      if (shellEl) shellEl.style.display = "";
      if (btn) btn.textContent = user.displayName || user.email.split("@")[0];
      formEl.style.display = "none";
      tabsEl.style.display = "none";
      boxEl.style.display = "block";
      document.getElementById("authUserEmail").textContent = user.email;
      if (user.emailVerified) {
        verifyNote.textContent = "Email verified · Active semester session.";
        resendBtn.style.display = "none";
      } else {
        verifyNote.textContent = "Email not verified yet — verify your inbox link to protect your account.";
        resendBtn.style.display = "inline-flex";
      }
    } else {
      if (btn) btn.textContent = "Sign In";
      formEl.style.display = "block";
      tabsEl.style.display = "flex";
      boxEl.style.display = "none";
      if (window.__VU_REQUIRES_AUTH__ && !isSigningOut) {
        if (shellEl) shellEl.style.display = "none";
        const loginUrl = "/login?next=" + encodeURIComponent(location.pathname + location.search);
        if (gateEl) {
          gateEl.innerHTML = `<div class="vu-auth-gate-card"><div class="eyebrow">Student Access Required</div><h2>Sign In to Access This Course</h2><p>Create your account or sign in with your registered email to open study phases, mind maps, video sources, and exam simulators.</p><a class="btn" href="${loginUrl}" style="justify-content:center; width:100%;">Go to Sign In &rarr;</a></div>`;
        }
        window.location.replace(loginUrl);
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindTopbar);
} else {
  bindTopbar();
}
