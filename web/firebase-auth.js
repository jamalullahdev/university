import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  projectId: "vu-prephub",
  appId: "1:266443019906:web:47ca38f6c71e6962cfc69b",
  storageBucket: "vu-prephub.firebasestorage.app",
  apiKey: "AIzaSyBT3nmLsVd3Gtt3yFki-AZGjQCOvu7i1vE",
  authDomain: "vu-prephub.firebaseapp.com",
  messagingSenderId: "266443019906",
  measurementId: "G-LXCWJGWHZ1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Single-Session / Anti-Multiple-Login Guard
const TAB_ID = sessionStorage.getItem("vu_tab_id") || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
sessionStorage.setItem("vu_tab_id", TAB_ID);
const SESSION_KEY = "vu_active_session";
const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("vu_prephub_session") : null;

function claimSingleSession(uid) {
  const payload = { uid, tabId: TAB_ID, ts: Date.now() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  if (bc) bc.postMessage({ type: "SESSION_CLAIMED", ...payload });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120;
}

function validatePassword(pw, isSignup) {
  if (!pw || pw.length < (isSignup ? 8 : 6)) {
    return isSignup ? "Password must be at least 8 characters." : "Password must be at least 6 characters.";
  }
  if (isSignup && (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw))) {
    return "Password must include at least 1 letter and 1 number.";
  }
  return null;
}

function validateName(name) {
  if (!name || name.length < 2 || name.length > 50 || /[<>]/.test(name)) {
    return "Enter a valid full name (2–50 characters, no < or >).";
  }
  return null;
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
        <a class="btn btn-outline" href="/login" style="width:100%; justify-content:center; margin-top:10px;">3-Step Enrollment &amp; Courses</a>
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
    if (now - lastSubmitTs < 1500) {
      showMsg("Please wait a moment before retrying.", false);
      return;
    }
    lastSubmitTs = now;

    const email = document.getElementById("authEmail").value.trim();
    const password = passInput.value;
    const name = document.getElementById("authName").value.trim();

    if (!validateEmail(email)) {
      showMsg("Please enter a valid email address.", false);
      return;
    }
    if (mode === "signup") {
      const nameErr = validateName(name);
      if (nameErr) { showMsg(nameErr, false); return; }
    }
    if (mode !== "reset") {
      const pwErr = validatePassword(password, mode === "signup");
      if (pwErr) { showMsg(pwErr, false); return; }
    }

    // Prevent concurrent login if another active session is open
    if (mode === "signin" || mode === "signup") {
      try {
        const curSess = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
        if (curSess && curSess.tabId !== TAB_ID && (Date.now() - curSess.ts) < 300000 && auth.currentUser) {
          showMsg("Another active session is already open in another tab. Sign out there first.", false);
          return;
        }
      } catch (_) {}
    }

    submitBtn.disabled = true;
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) await updateProfile(cred.user, { displayName: name });
        claimSingleSession(cred.user.uid);
        await sendEmailVerification(cred.user);
        showMsg("Account created! Verification email sent to " + email + ".", true);
      } else if (mode === "signin") {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        claimSingleSession(cred.user.uid);
        showMsg("Signed in successfully.", true);
        setTimeout(() => wrap.classList.remove("open"), 700);
      } else {
        await sendPasswordResetEmail(auth, email);
        showMsg("Password reset link sent to " + email + ".", true);
      }
    } catch (err) {
      showMsg(err.message.replace("Firebase: ", ""), false);
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById("authResendBtn").addEventListener("click", async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      document.getElementById("authVerifyNote").textContent = "Verification email resent! Check your inbox/spam.";
    } catch (err) {
      document.getElementById("authVerifyNote").textContent = err.message;
    }
  });

  document.getElementById("authSignOutBtn").addEventListener("click", async () => {
    isSigningOut = true;
    localStorage.removeItem(SESSION_KEY);
    await signOut(auth);
    wrap.classList.remove("open");
    if (window.__VU_REQUIRES_AUTH__) {
      window.location.replace("/login");
    }
  });

  if (bc) {
    bc.addEventListener("message", async ev => {
      if (ev.data && ev.data.type === "SESSION_CLAIMED" && ev.data.tabId !== TAB_ID && auth.currentUser) {
        await signOut(auth);
      }
    });
  }
  window.addEventListener("storage", async ev => {
    if (ev.key === SESSION_KEY && ev.newValue && auth.currentUser) {
      try {
        const data = JSON.parse(ev.newValue);
        if (data.tabId !== TAB_ID) await signOut(auth);
      } catch (_) {}
    }
  });
}

let isSigningOut = false;

function bindTopbar() {
  ensureModal();
  const btn = document.getElementById("openAuthBtn");
  const modal = document.getElementById("vuAuthModal");
  if (btn) {
    btn.addEventListener("click", () => modal.classList.add("open"));
  }
  onAuthStateChanged(auth, user => {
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
        verifyNote.textContent = "Email verified.";
        resendBtn.style.display = "none";
      } else {
        verifyNote.textContent = "Email not verified yet — check your inbox for the verification link.";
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
          gateEl.innerHTML = `<div class="vu-auth-gate-card"><div class="eyebrow">Student Access Required</div><h2>Sign In to Access This Course</h2><p>Create your account or sign in with your registered email to open study phases, mind maps, and exam simulators.</p><a class="btn" href="${loginUrl}" style="justify-content:center; width:100%;">Go to Sign In &rarr;</a></div>`;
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
