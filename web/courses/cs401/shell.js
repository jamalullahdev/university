(function () {
  window.__VU_REQUIRES_AUTH__ = true;
  const rawSeg = (location.pathname.split('/').filter(Boolean).pop() || '').replace(/\.html$/i, '').toLowerCase();
  const pathKey = rawSeg || 'phases';

  const pageNames = {
    phases: 'Curriculum & Mind Map',
    phase1: '1. Registers & Segmented Memory',
    phase2: '2. Addressing, Flags & Branching',
    phase3: '3. Bitwise, Shifts & Multiplication',
    phase4: '4. Stack, Subroutines & Parameters',
    phase5: '5. Interrupts, Video, BIOS & Threads',
    cheatsheet: 'Real-Time Cheat Sheet',
    glossary: 'Glossary (60+ Terms)',
    test: 'CS401 Exam Simulator'
  };

  const navGroups = [
    {
      label: 'Platform',
      static: true,
      items: [
        { key: '__home__', href: '/', text: 'Home Page', icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>' },
        { key: '__catalog__', href: '/catalog', text: '18 Courses Catalog', icon: '<path d="M4 6h16M4 10h16M4 14h16M4 18h10"/>' }
      ]
    },
    {
      label: 'CS401 Detailed Study',
      items: [
        { key: 'phases', href: '/courses/cs401/phases', text: 'Curriculum & Mind Map', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { key: 'phase1', href: '/courses/cs401/phase1', text: '1. Registers & Memory', icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/>' },
        { key: 'phase2', href: '/courses/cs401/phase2', text: '2. Flags & Branching', icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
        { key: 'phase3', href: '/courses/cs401/phase3', text: '3. Bitwise & Shifts', icon: '<path d="M3 17h4l3-10 4 10 3-6h4"/>' },
        { key: 'phase4', href: '/courses/cs401/phase4', text: '4. Stack & Subroutines', icon: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/>' },
        { key: 'phase5', href: '/courses/cs401/phase5', text: '5. Interrupts & Video', icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>' }
      ]
    },
    {
      label: 'CS401 Revision & Exam',
      items: [
        { key: 'cheatsheet', href: '/courses/cs401/cheatsheet', text: 'Cheat Sheet', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
        { key: 'glossary', href: '/courses/cs401/glossary', text: 'Glossary', icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
        { key: 'test', href: '/courses/cs401/test', text: 'Exam Simulator', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' }
      ]
    }
  ];

  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const head = document.head;
  if (head && !head.querySelector('link[rel="icon"]')) {
    const iconLight = document.createElement('link');
    iconLight.rel = 'icon'; iconLight.media = '(prefers-color-scheme: light)'; iconLight.href = '/assets/logo-light.png';
    const iconDark = document.createElement('link');
    iconDark.rel = 'icon'; iconDark.media = '(prefers-color-scheme: dark)'; iconDark.href = '/assets/logo-dark.jpg';
    head.appendChild(iconLight); head.appendChild(iconDark);
  }

  const shell = document.createElement('div');
  shell.className = 'shell';
  if (localStorage.getItem('vu_sidebar_collapsed') === '1') shell.classList.add('collapsed');

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  let sideHTML = `
    <div class="sidebar-head">
      <a class="brand" href="/">
        <img class="brand-logo brand-logo-light" src="/assets/logo-light.png" alt="VU PrepHub" />
        <img class="brand-logo brand-logo-dark" src="/assets/logo-dark.jpg" alt="VU PrepHub" />
        <span class="brand-text">VU <span>PrepHub</span></span>
      </a>
      <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Close sidebar">&times;</button>
    </div>`;

  navGroups.forEach((g, idx) => {
    const hasActive = g.items.some(it => pathKey === it.key);
    const savedState = localStorage.getItem('vu_cs401_nav_' + idx);
    const isCollapsed = savedState === '1' && !hasActive;
    if (g.static) {
      sideHTML += `<div class="nav-section-label">${g.label}</div>`;
      g.items.forEach(it => {
        sideHTML += `<a class="side-link" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`;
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
      const isActive = pathKey === it.key;
      sideHTML += `<a class="side-link ${isActive ? 'active' : ''}" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`;
    });
    sideHTML += `</div></div>`;
  });
  sideHTML += `<div class="sidebar-foot"><span class="sidebar-foot-text">CS401 · Computer Architecture</span></div>`;
  sidebar.innerHTML = sideHTML;

  sidebar.querySelectorAll('.nav-section-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.nav-group');
      const idx = group.getAttribute('data-group-idx');
      const nowCollapsed = group.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!nowCollapsed));
      localStorage.setItem('vu_cs401_nav_' + idx, nowCollapsed ? '1' : '0');
    });
  });

  const mainArea = document.createElement('div');
  mainArea.className = 'main-area';
  const topbar = document.createElement('header');
  topbar.className = 'topbar';
  topbar.innerHTML = `
    <div class="topbar-left">
      <button type="button" class="collapse-btn" id="sidebarToggle" title="Toggle sidebar" aria-label="Toggle sidebar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
      </button>
      <div class="breadcrumbs"><span class="crumb-prefix">VU PrepHub &nbsp;/&nbsp; </span>CS401 &nbsp;/&nbsp; <strong>${pageNames[pathKey] || 'Study'}</strong></div>
    </div>
    <div class="topbar-right">
      <div class="topbar-meta">CS401 · Assembly &amp; Arch</div>
      <div class="course-sw-wrap" id="courseSwWrap"><button type="button" class="course-sw-btn" id="courseSwBtn"><span>CS401</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button><div class="course-sw-menu" id="courseSwMenu"></div></div>
      <button type="button" class="ai-agent-btn" id="openAiAgentBtn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>
        <span>AI Agent</span>
      </button>
      <button type="button" class="auth-btn" id="openAuthBtn">Sign In</button>
    </div>
  `;

  mainArea.appendChild(topbar);
  if (mainEl) mainArea.appendChild(mainEl);
  if (footerEl) mainArea.appendChild(footerEl);
  const sideBackdrop = document.createElement('div');
  sideBackdrop.className = 'sidebar-backdrop';
  shell.style.display = 'none';
  shell.appendChild(sideBackdrop);
  shell.appendChild(sidebar);
  shell.appendChild(mainArea);
  document.body.prepend(shell);
  const authGate = document.createElement('div');
  authGate.id = 'vuAuthGate';
  authGate.className = 'vu-auth-gate';
  authGate.innerHTML = `<div class="vu-auth-gate-card"><div class="eyebrow">VU PrepHub Access Control</div><h2>Checking Student Session...</h2><p>Verifying your sign-in status before opening course materials.</p></div>`;
  document.body.prepend(authGate);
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
        <h3 style="margin:4px 0 8px; color:var(--ink);">Handout &amp; Past-Paper RAG Assistant</h3>
        <p style="margin:0; font-size:0.88rem; color:var(--muted);">Interactive Assembly debugger, register-trace explainer, and CS401 past-paper lookup coming soon.</p>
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
    authScript.src = '/firebase-auth.js?v=10';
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
    if (window.innerWidth <= 900 && shell.classList.contains('mobile-open')) {
      shell.classList.remove('mobile-open');
    }
  });

  const swList = [
    { c: 'CS601', t: 'Data Communication', h: '/phases' },
    { c: 'CS401', t: 'Computer Architecture', h: '/courses/cs401/phases' },
    { c: 'CS411', t: 'Visual Programming', h: '/courses/cs411/phases' },
    { c: 'CS501', t: 'Advanced Computer Arch', h: '/courses/cs501/phases' },
    { c: 'CS101', t: 'Intro to Computing', h: '/courses/cs101/phases' },
    { c: 'CS201', t: 'Intro to Programming', h: '/courses/cs201/phases' },
    { c: 'CS301', t: 'Data Structures', h: '/courses/cs301/phases' },
    { c: 'CS302', t: 'Digital Logic Design', h: '/courses/cs302/phases' },
    { c: 'CS304', t: 'Object Oriented Prog', h: '/courses/cs304/phases' },
    { c: 'CS403', t: 'Database Systems', h: '/courses/cs403/phases' },
    { c: 'CS604', t: 'Operating Systems', h: '/courses/cs604/phases' },
    { c: 'CS610', t: 'Computer Networks', h: '/courses/cs610/phases' },
    { c: 'ENG101', t: 'English Comprehension', h: '/courses/eng101/phases' },
    { c: 'ENG201', t: 'Tech English Writing', h: '/courses/eng201/phases' },
    { c: 'MTH101', t: 'Calculus & Analyt. Geom', h: '/courses/mth101/phases' },
    { c: 'MGT101', t: 'Financial Accounting', h: '/courses/mgt101/phases' },
    { c: 'PAK301', t: 'Pakistan Studies', h: '/courses/pak301/phases' },
    { c: 'ISL202', t: 'Islamic Studies', h: '/courses/isl202/phases' }
  ];
  const swWrap = document.getElementById('courseSwWrap');
  const swMenu = document.getElementById('courseSwMenu');
  if (swWrap && swMenu) {
    const validPages = ['phases', 'phase1', 'phase2', 'phase3', 'phase4', 'phase5', 'cheatsheet', 'glossary', 'test'];
    const targetSeg = validPages.includes(pathKey) ? pathKey : 'phases';
    swList.forEach(x => {
      const a = document.createElement('a');
      a.className = 'course-sw-item' + (x.c === 'CS401' ? ' active' : '');
      a.href = x.c === 'CS601' ? '/' + targetSeg : '/courses/' + x.c.toLowerCase() + '/' + targetSeg;
      a.innerHTML = `<span>${x.c}</span><small>${x.t}</small>`;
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
