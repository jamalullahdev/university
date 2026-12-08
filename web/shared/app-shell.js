(function () {
  window.__VU_REQUIRES_AUTH__ = true;

  // Apply unified light/dark theme immediately before paint
  const savedTheme = localStorage.getItem('vu_lp_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const parts = location.pathname.split('/').filter(Boolean);
  const rawLast = (parts[parts.length - 1] || '').replace(/\.html$/i, '').toLowerCase();
  const isDash = rawLast === 'dashboard' || parts.length === 0;

  let courseCode = 'CS601';
  if (parts[0] && parts[0].toLowerCase() === 'courses' && parts[1]) {
    courseCode = parts[1].toUpperCase();
  }
  const pathKey = isDash ? 'dashboard' : (rawLast || 'phases');

  const coursesList = window.VU_COURSES || [];
  const cfg = coursesList.find(c => c.c === courseCode) || coursesList[0] || {
    c: 'CS601',
    t: 'Data Communication',
    short: 'Data Communication',
    phasesList: ['1. Foundations & OSI', '2. Signals & Limits', '3. Coding & Modulation', '4. Media & Switching', '5. Error, MAC & Devices'],
    glossaryCount: 92
  };
  const cl = cfg.c.toLowerCase();
  const basePrefix = '/courses/' + cl;

  const pageNames = {
    dashboard: 'Study Dashboard',
    phases: 'Curriculum & Mind Map',
    phase1: (cfg.phasesList && cfg.phasesList[0]) || 'Phase 1',
    phase2: (cfg.phasesList && cfg.phasesList[1]) || 'Phase 2',
    phase3: (cfg.phasesList && cfg.phasesList[2]) || 'Phase 3',
    phase4: (cfg.phasesList && cfg.phasesList[3]) || 'Phase 4',
    phase5: (cfg.phasesList && cfg.phasesList[4]) || 'Phase 5',
    sources: 'Videos & Written Notes',
    cheatsheet: 'Real-Time Cheat Sheet',
    glossary: 'Glossary (' + (cfg.glossaryCount || 15) + ')',
    test: cfg.c + ' Exam Simulator'
  };

  const phaseIcons = [
    '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>',
    '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    '<path d="M3 17h4l3-10 4 10 3-6h4"/>',
    '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 12h12"/>',
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
  ];

  const navGroups = [
    {
      label: 'Student Portal',
      static: true,
      items: [
        { key: 'dashboard', href: '/dashboard', text: 'Study Dashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
        { key: '__catalog__', href: '/catalog', text: '18 Courses Catalog', icon: '<path d="M4 6h16M4 10h16M4 14h16M4 18h10"/>' }
      ]
    },
    {
      label: cfg.c + ' Detailed Study',
      items: [
        { key: 'phases', href: basePrefix + '/phases', text: 'Curriculum & Mind Map', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { key: 'phase1', href: basePrefix + '/phase1', text: pageNames.phase1, icon: phaseIcons[0] },
        { key: 'phase2', href: basePrefix + '/phase2', text: pageNames.phase2, icon: phaseIcons[1] },
        { key: 'phase3', href: basePrefix + '/phase3', text: pageNames.phase3, icon: phaseIcons[2] },
        { key: 'phase4', href: basePrefix + '/phase4', text: pageNames.phase4, icon: phaseIcons[3] },
        { key: 'phase5', href: basePrefix + '/phase5', text: pageNames.phase5, icon: phaseIcons[4] }
      ]
    },
    {
      label: cfg.c + ' Sources & Exam',
      items: [
        { key: 'sources', href: basePrefix + '/sources', text: 'Videos & Written Notes', icon: '<polygon points="5 3 19 12 5 21 5 3"/>' },
        { key: 'cheatsheet', href: basePrefix + '/cheatsheet', text: 'Cheat Sheet', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
        { key: 'glossary', href: basePrefix + '/glossary', text: pageNames.glossary, icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
        { key: 'test', href: basePrefix + '/test', text: 'Exam Simulator', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' }
      ]
    }
  ];

  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const oldTopbar = document.querySelector('header.topbar');
  if (oldTopbar) oldTopbar.remove();

  const head = document.head;
  if (head && !head.querySelector('link[rel="icon"]')) {
    const l1 = document.createElement('link'); l1.rel = 'icon'; l1.media = '(prefers-color-scheme: light)'; l1.href = '/assets/logo-light.png';
    const l2 = document.createElement('link'); l2.rel = 'icon'; l2.media = '(prefers-color-scheme: dark)'; l2.href = '/assets/logo-dark.jpg';
    head.appendChild(l1); head.appendChild(l2);
  }
  if (head && !head.querySelector('link[rel="modulepreload"][href*="firebase-auth"]')) {
    const pre = document.createElement('link');
    pre.rel = 'modulepreload';
    pre.href = '/firebase-auth.js?v=11';
    head.appendChild(pre);
  }

  // Fast-path cached session check (prevents "Checking Student Session..." flash on module/course navigation)
  let cachedUser = null;
  try {
    const raw = sessionStorage.getItem('vu_ui_session');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.uid && parsed.email) cachedUser = parsed;
    }
  } catch (_) {}

  const shell = document.createElement('div');
  shell.className = 'shell';
  if (localStorage.getItem('vu_sidebar_collapsed') === '1') shell.classList.add('collapsed');

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  let sideHTML = `
    <div class="sidebar-head">
      <a class="brand" href="/dashboard">
        <img class="brand-logo brand-logo-light" src="/assets/logo-light.png" alt="VU PrepHub" />
        <img class="brand-logo brand-logo-dark" src="/assets/logo-dark.jpg" alt="VU PrepHub" />
        <span class="brand-text">VU <span>PrepHub</span></span>
      </a>
      <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Close sidebar">&times;</button>
    </div>`;

  navGroups.forEach((g, idx) => {
    const hasActive = g.items.some(it => pathKey === it.key);
    const savedState = localStorage.getItem('vu_nav_' + cl + '_' + idx);
    const isCollapsed = savedState === '1' && !hasActive;

    if (g.static) {
      sideHTML += `<div class="nav-section-label">${g.label}</div>`;
      g.items.forEach(it => {
        const isActive = pathKey === it.key;
        sideHTML += `<a class="side-link ${isActive ? 'active' : ''}" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`;
      });
      return;
    }

    sideHTML += `
      <div class="nav-group ${isCollapsed ? 'collapsed' : ''}" data-group-idx="${idx}">
        <button type="button" class="nav-section-toggle" aria-expanded="${!isCollapsed}">
          <span>${g.label}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="nav-group-items">`;
    g.items.forEach(it => {
      const isActive = !isDash && pathKey === it.key;
      sideHTML += `<a class="side-link ${isActive ? 'active' : ''}" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`;
    });
    sideHTML += `</div></div>`;
  });

  sideHTML += `<div class="sidebar-foot"><span class="sidebar-foot-text">${isDash ? 'VU PrepHub · 18 Courses' : cfg.c + ' · ' + cfg.t}<br/><a href="/" style="color:var(--muted); text-decoration:underline; font-size:0.72rem;">Public Home</a></span></div>`;
  sidebar.innerHTML = sideHTML;

  sidebar.querySelectorAll('.nav-section-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.nav-group');
      const idx = group.getAttribute('data-group-idx');
      const nowCollapsed = group.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!nowCollapsed));
      localStorage.setItem('vu_nav_' + cl + '_' + idx, nowCollapsed ? '1' : '0');
    });
  });

  const mainArea = document.createElement('div');
  mainArea.className = 'main-area';

  const crumbHtml = isDash
    ? `<span class="crumb-prefix">VU PrepHub &nbsp;/&nbsp; </span>Portal &nbsp;/&nbsp; <strong>Study Dashboard</strong>`
    : `<span class="crumb-prefix">VU PrepHub &nbsp;/&nbsp; </span>${cfg.c} &nbsp;/&nbsp; <strong>${pageNames[pathKey] || 'Study'}</strong>`;

  const authLabel = cachedUser ? (cachedUser.displayName || cachedUser.email.split('@')[0]) : 'Sign In';

  const topbar = document.createElement('header');
  topbar.className = 'topbar';
  topbar.innerHTML = `
    <div class="topbar-left">
      <button type="button" class="collapse-btn" id="sidebarToggle" title="Toggle sidebar" aria-label="Toggle sidebar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
      </button>
      <div class="breadcrumbs">${crumbHtml}</div>
    </div>
    <div class="topbar-right">
      <div class="topbar-meta">${isDash ? '18 VU Courses' : cfg.c + ' · Official Syllabus'}</div>
      <div class="course-sw-wrap" id="courseSwWrap"><button type="button" class="course-sw-btn" id="courseSwBtn"><span>${isDash ? 'Courses' : cfg.c}</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button><div class="course-sw-menu" id="courseSwMenu"></div></div>
      <button type="button" class="ws-theme-btn" id="wsThemeToggle" aria-label="Toggle light or dark theme" title="Toggle theme">${savedTheme === 'dark' ? '&#9728;' : '&#9790;'}</button>
      <button type="button" class="ai-agent-btn" id="openAiAgentBtn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>
        <span>AI Agent</span>
      </button>
      <button type="button" class="auth-btn" id="openAuthBtn">${authLabel}</button>
    </div>
  `;

  mainArea.appendChild(topbar);
  if (mainEl) mainArea.appendChild(mainEl);
  if (footerEl) mainArea.appendChild(footerEl);

  const sideBackdrop = document.createElement('div');
  sideBackdrop.className = 'sidebar-backdrop';
  shell.appendChild(sideBackdrop);
  shell.appendChild(sidebar);
  shell.appendChild(mainArea);

  if (!cachedUser) {
    shell.style.display = 'none';
    const authGate = document.createElement('div');
    authGate.id = 'vuAuthGate';
    authGate.className = 'vu-auth-gate';
    authGate.innerHTML = `<div class="vu-auth-gate-card"><div class="eyebrow">VU PrepHub Access Control</div><h2>Checking Student Session...</h2><p>Verifying your sign-in status before opening course materials.</p></div>`;
    document.body.prepend(authGate);
  }
  document.body.prepend(shell);

  // Workspace theme toggle synced with public pages
  const wsThemeBtn = document.getElementById('wsThemeToggle');
  if (wsThemeBtn) {
    wsThemeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('vu_lp_theme', next);
      wsThemeBtn.innerHTML = next === 'dark' ? '&#9728;' : '&#9790;';
    });
  }

  document.getElementById('sidebarCloseBtn')?.addEventListener('click', () => shell.classList.remove('mobile-open'));
  sideBackdrop.addEventListener('click', () => shell.classList.remove('mobile-open'));

  const aiBackdrop = document.createElement('div');
  aiBackdrop.id = 'vuAiDrawer';
  aiBackdrop.className = 'ai-drawer-backdrop';
  aiBackdrop.innerHTML = `
    <aside class="ai-drawer" role="dialog" aria-modal="true" aria-label="VU PrepHub AI Agent">
      <div class="ai-drawer-head">
        <div>
          <div class="eyebrow" style="margin-bottom:2px;">Context-Specific Tutor</div>
          <h2>VU PrepHub AI Agent</h2>
        </div>
        <button type="button" class="auth-close" id="aiCloseBtn" aria-label="Close">&times;</button>
      </div>
      <div class="ai-coming-box">
        <span class="ai-coming-badge">Coming Soon</span>
        <h3 style="margin:4px 0 8px; color:var(--ink);">${cfg.c} Handout &amp; Exam Tutor</h3>
        <p style="margin:0; font-size:0.88rem; color:var(--muted);">Context-specific RAG assistant grounded in official ${cfg.c} Virtual University handouts, video lectures, and verified past papers.</p>
      </div>
    </aside>
  `;
  document.body.appendChild(aiBackdrop);
  document.getElementById('openAiAgentBtn').addEventListener('click', () => aiBackdrop.classList.add('open'));
  document.getElementById('aiCloseBtn').addEventListener('click', () => aiBackdrop.classList.remove('open'));
  aiBackdrop.addEventListener('click', e => { if (e.target === aiBackdrop) aiBackdrop.classList.remove('open'); });

  if (!document.querySelector('script[src*="firebase-auth.js"]')) {
    const authScript = document.createElement('script');
    authScript.type = 'module';
    authScript.src = '/firebase-auth.js?v=11';
    document.body.appendChild(authScript);
  }

  document.getElementById('sidebarToggle').addEventListener('click', e => {
    e.stopPropagation();
    if (window.innerWidth <= 900) shell.classList.toggle('mobile-open');
    else {
      shell.classList.toggle('collapsed');
      localStorage.setItem('vu_sidebar_collapsed', shell.classList.contains('collapsed') ? '1' : '0');
    }
  });

  mainArea.addEventListener('click', () => {
    if (window.innerWidth <= 900 && shell.classList.contains('mobile-open')) shell.classList.remove('mobile-open');
  });

  const swWrap = document.getElementById('courseSwWrap');
  const swMenu = document.getElementById('courseSwMenu');
  if (swWrap && swMenu) {
    const validPages = ['phases', 'phase1', 'phase2', 'phase3', 'phase4', 'phase5', 'sources', 'cheatsheet', 'glossary', 'test'];
    const targetSeg = validPages.includes(pathKey) ? pathKey : 'phases';
    coursesList.forEach(x => {
      const a = document.createElement('a');
      a.className = 'course-sw-item' + (!isDash && x.c === cfg.c ? ' active' : '');
      a.href = '/courses/' + x.c.toLowerCase() + '/' + targetSeg;
      a.innerHTML = `<span>${x.c}</span><small>${x.short || x.t}</small>`;
      swMenu.appendChild(a);
    });
    const swBtn = document.getElementById('courseSwBtn');
    swBtn.setAttribute('aria-haspopup', 'true');
    swBtn.setAttribute('aria-expanded', 'false');
    swBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const open = swWrap.classList.toggle('open');
      swBtn.setAttribute('aria-expanded', String(open));
    });
    swMenu.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', () => {
      swWrap.classList.remove('open');
      swBtn.setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      shell.classList.remove('mobile-open');
      aiBackdrop.classList.remove('open');
      if (swWrap) swWrap.classList.remove('open');
    }
  });
})();
