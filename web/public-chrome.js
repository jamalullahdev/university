(function () {
  const path = (location.pathname.replace(/\/+$/, '') || '/').replace(/\.html$/, '');

  function renderChrome() {
    const headerHost = document.getElementById('lpHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="lp-header">
          <a class="lp-brand" href="/">
            <img class="logo-light" src="/assets/logo-light.png" alt="VU PrepHub" />
            <img class="logo-dark" src="/assets/logo-dark.jpg" alt="VU PrepHub" />
            <span>vuprephub<span>.</span></span>
          </a>
          <nav class="lp-nav" aria-label="Main navigation">
            <details class="lp-products-menu" id="lpPlatformMenu">
              <summary>Platform &#9662;</summary>
              <div class="lp-products-panel">
                <a href="/catalog"><strong>18 VU Courses</strong><small>CS601, CS401, CS411, CS501, CS101–MGT101 &amp; Allied</small></a>
                <a href="/dashboard"><strong>Study Workspace</strong><small>Sequenced phase tracker &amp; switched course view</small></a>
                <a href="/phases"><strong>4-Level Mind Maps</strong><small>NotebookLM-style interactive concept branches</small></a>
                <a href="/cheatsheet"><strong>Real-Time Cheat Sheets</strong><small>Live-searchable equations &amp; comparison tables</small></a>
                <a href="/test"><strong>Flexible Exam Simulator</strong><small>25/50/90 min or untimed practice + full bank</small></a>
              </div>
            </details>
            <a href="/catalog" data-match="/catalog">Courses (18)</a>
            <a href="/pricing" data-match="/pricing">Pricing</a>
            <a href="/dashboard" data-match="/dashboard">Workspace</a>
            <a href="/login" data-match="/login">Sign In</a>
          </nav>
          <div class="lp-header-right">
            <button type="button" class="lp-theme-btn" id="themeToggle" aria-label="Toggle light or dark theme" title="Toggle theme">&#9790;</button>
            <button type="button" class="lp-mobile-btn" id="lpMobileBtn" aria-label="Open menu" aria-expanded="false">&#9776;</button>
            <a class="lp-cta-btn" href="/login">Get Started &rarr;</a>
          </div>
        </header>
        <nav class="lp-mobile-drawer" id="lpMobileDrawer" aria-label="Mobile navigation">
          <a href="/">Home</a>
          <a href="/catalog">Courses (18)</a>
          <a href="/pricing">Pricing</a>
          <a href="/dashboard">Study Workspace</a>
          <a href="/phases">Mind Maps</a>
          <a href="/test">Exam Simulator</a>
          <a href="/login">3-Step Enrollment / Sign In</a>
        </nav>`;
    }

    const footerHost = document.getElementById('lpFooterHost');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="lp-footer">
          <span>&copy; 2026 VU PrepHub · Built for Virtual University Students</span>
          <div class="lp-footer-links">
            <a href="/catalog">Courses (18)</a>
            <a href="/pricing">Pricing</a>
            <a href="/dashboard">Workspace</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms</a>
            <a href="/account-deletion">Account Deletion</a>
          </div>
        </footer>`;
    }
  }

  renderChrome();

  // Active nav link highlight
  document.querySelectorAll('.lp-nav > a[data-match]').forEach(a => {
    if (a.getAttribute('data-match') === path) a.classList.add('active');
  });

  // Theme toggle synchronized across all public pages
  const toggle = document.getElementById('themeToggle');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('vu_lp_theme', t);
    if (toggle) toggle.innerHTML = t === 'dark' ? '&#9728;' : '&#9790;';
  }
  applyTheme(localStorage.getItem('vu_lp_theme') || 'light');
  if (toggle) {
    toggle.addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // Close Platform dropdown on outside click or Escape
  const menu = document.getElementById('lpPlatformMenu');
  if (menu) {
    document.addEventListener('click', e => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) menu.open = false;
    });
  }

  // Mobile drawer toggle
  const mobBtn = document.getElementById('lpMobileBtn');
  const mobDrawer = document.getElementById('lpMobileDrawer');
  if (mobBtn && mobDrawer) {
    mobBtn.addEventListener('click', () => {
      const open = mobDrawer.classList.toggle('open');
      mobBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobDrawer.classList.contains('open')) {
        mobDrawer.classList.remove('open');
        mobBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Sync aria-expanded on FAQ details
  document.querySelectorAll('.lp-faq details').forEach(det => {
    const sum = det.querySelector('summary');
    if (!sum) return;
    sum.setAttribute('aria-expanded', String(det.open));
    det.addEventListener('toggle', () => {
      sum.setAttribute('aria-expanded', String(det.open));
    });
  });
})();
