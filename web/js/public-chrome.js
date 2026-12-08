/**
 * VU PrepHub — Shared Public Funnel Navbar, Mobile Drawer, Theme Toggle & Footer
 * Strict rule: Never renders a Workspace / Dashboard shortcut while user is signed out.
 */
import { subscribeAuth, signOutStudent, getUiSession } from "/js/firebase-client.js";

function initTheme() {
  const saved = localStorage.getItem("vu_theme") || localStorage.getItem("vu_lp_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
}

function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("vu_theme", next);
    localStorage.setItem("vu_lp_theme", next);
  } catch (_) {}
  updateThemeIcons();
}

function updateThemeIcons() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.textContent = dark ? "\u2600" : "\u263E";
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  });
}

function currentRoute() {
  const p = window.location.pathname.replace(/\/+$/, "").replace(/\.html$/, "");
  return p || "/";
}

function renderChrome() {
  initTheme();
  const route = currentRoute();
  const active = (r) => (route === r ? "is-active" : "");

  const headerHost = document.querySelector("[data-chrome='header']");
  if (headerHost) {
    headerHost.innerHTML = `
      <header class="vp-topbar">
        <div class="vp-topbar-inner">
          <a class="vp-brand" href="/">
            <img class="logo-light" src="/assets/logo-light.png" alt="VU PrepHub logo" />
            <img class="logo-dark" src="/assets/logo-dark.jpg" alt="VU PrepHub logo" />
            <span>VU PrepHub<span class="vp-brand-dot">.</span></span>
          </a>
          <nav class="vp-nav" aria-label="Main navigation">
            <a class="${active("/catalog")}" href="/catalog">Courses (18)</a>
            <a class="${active("/pricing")}" href="/pricing">Pricing</a>
            <a class="${active("/login")}" href="/login" id="navAuthLink">Sign In</a>
          </nav>
          <div class="vp-topbar-actions">
            <button type="button" class="vp-icon-btn" data-theme-toggle title="Toggle light or dark theme">&#9790;</button>
            <a class="vp-btn vp-btn-primary vp-btn-sm vp-desktop-cta" id="navCtaBtn" href="/login?mode=enroll">Enroll Now &rarr;</a>
            <button type="button" class="vp-icon-btn vp-mobile-toggle" id="vpMobileToggle" aria-label="Toggle menu" aria-expanded="false">&#9776;</button>
          </div>
        </div>
      </header>
      <nav class="vp-mobile-drawer" id="vpMobileDrawer" aria-label="Mobile navigation">
        <a href="/">Home</a>
        <a href="/catalog">Courses (18)</a>
        <a href="/pricing">Pricing</a>
        <a href="/login" id="drawerAuthLink">Sign In / Enroll</a>
        <a href="/checkout">Semester Checkout</a>
      </nav>
    `;
  }

  const footerHost = document.querySelector("[data-chrome='footer']");
  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="vp-footer">
        <div class="vp-footer-inner">
          <div>&copy; ${new Date().getFullYear()} VU PrepHub · Built for Virtual University of Pakistan students.</div>
          <div class="vp-footer-links">
            <a href="/catalog">18 Courses</a>
            <a href="/pricing">Pricing</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms</a>
            <a href="/account-deletion">Delete Account</a>
          </div>
        </div>
      </footer>
    `;
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });
  updateThemeIcons();

  const toggleBtn = document.getElementById("vpMobileToggle");
  const drawer = document.getElementById("vpMobileDrawer");
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // Only reveal Workspace link when a genuine authenticated session exists
  const applyAuthUI = (user) => {
    const authLink = document.getElementById("navAuthLink");
    const ctaBtn = document.getElementById("navCtaBtn");
    const drawerAuth = document.getElementById("drawerAuthLink");
    if (user && user.email) {
      if (authLink) {
        authLink.textContent = "Sign Out";
        authLink.href = "#signout";
        authLink.onclick = async (e) => {
          e.preventDefault();
          await signOutStudent();
          window.location.href = "/login";
        };
      }
      if (ctaBtn) {
        ctaBtn.textContent = "Open Workspace \u2192";
        ctaBtn.href = "/workspace";
      }
      if (drawerAuth) {
        drawerAuth.textContent = "Open Workspace";
        drawerAuth.href = "/workspace";
      }
    } else {
      if (authLink) {
        authLink.textContent = "Sign In";
        authLink.href = "/login";
        authLink.onclick = null;
      }
      if (ctaBtn) {
        ctaBtn.textContent = "Enroll Now \u2192";
        ctaBtn.href = "/login?mode=enroll";
      }
      if (drawerAuth) {
        drawerAuth.textContent = "Sign In / Enroll";
        drawerAuth.href = "/login";
      }
    }
  };

  applyAuthUI(getUiSession());
  subscribeAuth(applyAuthUI);
}

renderChrome();
