(function () {
  const path = location.pathname.split('/').pop() || 'index.html';
  const pageNames = {
    'dashboard.html': 'Dashboard',
    'phases.html': 'Curriculum Overview & Mind Map',
    'phase1.html': 'Foundations & 7-Layer OSI',
    'phase2.html': 'Signals & Channel Limits',
    'phase3.html': 'Line Coding, PCM & Modulation',
    'phase4.html': 'Multiplexing, Media & Switching',
    'phase5.html': 'Error Control, MAC & Devices',
    'cheatsheet.html': 'Real-Time Cheat Sheet',
    'glossary.html': 'Glossary (92 Terms)',
    'test.html': 'Exam Simulator'
  };

  const navGroups = [
    {
      label: 'Overview',
      items: [
        { href: 'dashboard.html', text: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' }
      ]
    },
    {
      label: 'Full Detailed Study',
      items: [
        { href: 'phases.html', text: 'Curriculum & Mind Map', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { href: 'phase1.html', text: '1. Foundations & OSI', icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>' },
        { href: 'phase2.html', text: '2. Signals & Limits', icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
        { href: 'phase3.html', text: '3. Coding & Modulation', icon: '<path d="M3 17h4l3-10 4 10 3-6h4"/>' },
        { href: 'phase4.html', text: '4. Media & Switching', icon: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 12h12"/>' },
        { href: 'phase5.html', text: '5. Error, MAC & Devices', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' }
      ]
    },
    {
      label: 'Revision & Practice',
      items: [
        { href: 'cheatsheet.html', text: 'Cheat Sheet', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
        { href: 'glossary.html', text: 'Glossary (92)', icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
        { href: 'test.html', text: 'Exam Simulator', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' }
      ]
    }
  ];

  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const oldTopbar = document.querySelector('header.topbar');
  if (oldTopbar) oldTopbar.remove();

  const shell = document.createElement('div');
  shell.className = 'shell';
  if (localStorage.getItem('vu_sidebar_collapsed') === '1') shell.classList.add('collapsed');

  const head = document.head;
  if (head && !head.querySelector('link[rel="icon"]')) {
    const iconLight = document.createElement('link');
    iconLight.rel = 'icon';
    iconLight.media = '(prefers-color-scheme: light)';
    iconLight.href = 'assets/logo-light.png';
    const iconDark = document.createElement('link');
    iconDark.rel = 'icon';
    iconDark.media = '(prefers-color-scheme: dark)';
    iconDark.href = 'assets/logo-dark.jpg';
    head.appendChild(iconLight);
    head.appendChild(iconDark);
  }

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  let sideHTML = `
    <a class="brand" href="dashboard.html">
      <img class="brand-logo brand-logo-light" src="assets/logo-light.png" alt="VU PrepHub" />
      <img class="brand-logo brand-logo-dark" src="assets/logo-dark.jpg" alt="VU PrepHub" />
      <span class="brand-text">VU <span>PrepHub</span></span>
    </a>`;
  navGroups.forEach((g, idx) => {
    const hasActive = g.items.some(it => path === it.href);
    const savedState = localStorage.getItem('vu_nav_group_' + idx);
    const isCollapsed = savedState === '1' && !hasActive;
    const isOverview = g.label === 'Overview';

    if (isOverview) {
      sideHTML += `<div class="nav-section-label">${g.label}</div>`;
      g.items.forEach(it => {
        const isActive = path === it.href;
        sideHTML += `
          <a class="side-link ${isActive ? 'active' : ''}" href="${it.href}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg>
            <span class="nav-item-text">${it.text}</span>
          </a>`;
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
      const isActive = path === it.href;
      sideHTML += `
        <a class="side-link ${isActive ? 'active' : ''}" href="${it.href}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg>
          <span class="nav-item-text">${it.text}</span>
        </a>`;
    });
    sideHTML += `</div></div>`;
  });
  sideHTML += `<div class="sidebar-foot"><span class="sidebar-foot-text">CS601 · Data Communication</span></div>`;
  sidebar.innerHTML = sideHTML;

  sidebar.querySelectorAll('.nav-section-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.nav-group');
      const idx = group.getAttribute('data-group-idx');
      const nowCollapsed = group.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!nowCollapsed));
      localStorage.setItem('vu_nav_group_' + idx, nowCollapsed ? '1' : '0');
    });
  });

  const mainArea = document.createElement('div');
  mainArea.className = 'main-area';

  const topbar = document.createElement('header');
  topbar.className = 'topbar';
  topbar.innerHTML = `
    <div class="topbar-left">
      <button class="collapse-btn" id="sidebarToggle" title="Toggle sidebar" aria-label="Toggle sidebar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
      </button>
      <div class="breadcrumbs">VU PrepHub &nbsp;/&nbsp; CS601 &nbsp;/&nbsp; <strong>${pageNames[path] || 'Study'}</strong></div>
    </div>
    <div class="topbar-right">
      <div class="topbar-meta">Midterm · 50 Min Exam</div>
      <div class="course-sw-wrap" id="courseSwWrap"><button type="button" class="course-sw-btn" id="courseSwBtn"><span>CS601</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button><div class="course-sw-menu" id="courseSwMenu"></div></div><button type="button" class="ai-agent-btn" id="openAiAgentBtn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>
        <span>AI Agent</span>
      </button>
      <a class="auth-btn" href="login.html" id="openAuthBtn" style="text-decoration:none;">Account</a>
    </div>
  `;

  mainArea.appendChild(topbar);
  if (mainEl) mainArea.appendChild(mainEl);
  if (footerEl) mainArea.appendChild(footerEl);

  shell.appendChild(sidebar);
  shell.appendChild(mainArea);
  document.body.prepend(shell);

  // Side AI Agent Coming Soon Drawer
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
        <p style="margin:0; font-size:0.88rem; color:var(--muted);">Ask any question about CS601, CS401, CS411, CS201, or MGT101 and get instant step-by-step explanations grounded directly in official VU handouts and verified past papers.</p>
      </div>
      <div class="clean-subcard" style="margin:0;">
        <strong>Planned Capabilities</strong>
        <ul style="margin:6px 0 0; padding-left:18px; font-size:0.84rem; color:var(--ink-body);">
          <li>Step-by-step Nyquist, Shannon &amp; CRC numerical solver</li>
          <li>Instant past-paper reference lookup</li>
          <li>Beginner-friendly concept breakdowns from zero</li>
        </ul>
      </div>
    </aside>
  `;
  document.body.appendChild(aiBackdrop);
  document.getElementById('openAiAgentBtn').addEventListener('click', () => aiBackdrop.classList.add('open'));
  document.getElementById('aiCloseBtn').addEventListener('click', () => aiBackdrop.classList.remove('open'));
  aiBackdrop.addEventListener('click', e => { if (e.target === aiBackdrop) aiBackdrop.classList.remove('open'); });

  if (!document.querySelector('script[src="firebase-auth.js"]')) {
    const authScript = document.createElement('script');
    authScript.type = 'module';
    authScript.src = 'firebase-auth.js';
    document.body.appendChild(authScript);
  }

  document.getElementById('sidebarToggle').addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      shell.classList.toggle('mobile-open');
    } else {
      shell.classList.toggle('collapsed');
      localStorage.setItem('vu_sidebar_collapsed', shell.classList.contains('collapsed') ? '1' : '0');
    }
  });

  const swList = [{"c": "CS601", "t": "Data Communication", "h": "phases.html"}, {"c": "CS401", "t": "Computer Architecture", "h": "courses/cs401/phases.html"}, {"c": "CS411", "t": "Visual Programming", "h": "courses/cs411/phases.html"}, {"c": "CS501", "t": "Adv. Computer Arch", "h": "courses/cs501/phases.html"}, {"c": "CS101", "t": "Intro to Computing", "h": "courses/cs101/phases.html"}, {"c": "CS201", "t": "Intro to Programming", "h": "courses/cs201/phases.html"}, {"c": "CS301", "t": "Data Structures", "h": "courses/cs301/phases.html"}, {"c": "CS302", "t": "Digital Logic Design", "h": "courses/cs302/phases.html"}, {"c": "CS304", "t": "Object Oriented Prog", "h": "courses/cs304/phases.html"}, {"c": "CS403", "t": "Database Systems", "h": "courses/cs403/phases.html"}, {"c": "CS604", "t": "Operating Systems", "h": "courses/cs604/phases.html"}, {"c": "CS610", "t": "Computer Networks", "h": "courses/cs610/phases.html"}, {"c": "ENG101", "t": "English Comprehension", "h": "courses/eng101/phases.html"}, {"c": "ENG201", "t": "Tech English Writing", "h": "courses/eng201/phases.html"}, {"c": "MTH101", "t": "Calculus & Analyt. Geom", "h": "courses/mth101/phases.html"}, {"c": "MGT101", "t": "Financial Accounting", "h": "courses/mgt101/phases.html"}, {"c": "PAK301", "t": "Pakistan Studies", "h": "courses/pak301/phases.html"}, {"c": "ISL202", "t": "Islamic Studies", "h": "courses/isl202/phases.html"}];
  const swWrap = document.getElementById('courseSwWrap');
  const swMenu = document.getElementById('courseSwMenu');
  if (swWrap && swMenu) {
    swList.forEach(x => {
      const a = document.createElement('a');
      a.className = 'course-sw-item' + (x.c === 'CS601' ? ' active' : '');
      a.href = x.h;
      a.innerHTML = `<span>${x.c}</span><small>${x.t}</small>`;
      swMenu.appendChild(a);
    });
    document.getElementById('courseSwBtn').addEventListener('click', e => {
      e.stopPropagation();
      swWrap.classList.toggle('open');
    });
    document.addEventListener('click', () => swWrap.classList.remove('open'));
  }
})();