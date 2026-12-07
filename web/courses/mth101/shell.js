(function () {
  const path = location.pathname.split('/').pop() || 'phases.html';
  const pageNames = {
    'phases.html': 'Curriculum & Mind Map',
    'phase1.html': 'Phase 1 · Core Foundations',
    'phase2.html': 'Phase 2 · Core Mechanics',
    'phase3.html': 'Phase 3 · Applied Methods',
    'phase4.html': 'Phase 4 · System Architecture',
    'phase5.html': 'Phase 5 · Exam Mastery',
    'cheatsheet.html': 'Real-Time Cheat Sheet',
    'glossary.html': 'Glossary',
    'test.html': 'MTH101 Exam Simulator'
  };
  const navGroups = [
    { label: 'Platform', items: [{ href: '../../dashboard.html', text: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' }] },
    { label: 'MTH101 Detailed Study', items: [
      { href: 'phases.html', text: 'Curriculum & Mind Map', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
      { href: 'phase1.html', text: '1. Foundations', icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>' },
      { href: 'phase2.html', text: '2. Core Mechanics', icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
      { href: 'phase3.html', text: '3. Applied Methods', icon: '<path d="M3 17h4l3-10 4 10 3-6h4"/>' },
      { href: 'phase4.html', text: '4. Deep Architecture', icon: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 12h12"/>' },
      { href: 'phase5.html', text: '5. Exam Mastery', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' }
    ] },
    { label: 'MTH101 Revision & Exam', items: [
      { href: 'cheatsheet.html', text: 'Cheat Sheet', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
      { href: 'glossary.html', text: 'Glossary', icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
      { href: 'test.html', text: 'Exam Simulator', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' }
    ] }
  ];
  const mainEl = document.querySelector('main'), footerEl = document.querySelector('footer'), head = document.head;
  if (head && !head.querySelector('link[rel="icon"]')) {
    const l1 = document.createElement('link'); l1.rel = 'icon'; l1.media = '(prefers-color-scheme: light)'; l1.href = '../../assets/logo-light.png';
    const l2 = document.createElement('link'); l2.rel = 'icon'; l2.media = '(prefers-color-scheme: dark)'; l2.href = '../../assets/logo-dark.jpg';
    head.appendChild(l1); head.appendChild(l2);
  }
  const shell = document.createElement('div'); shell.className = 'shell';
  if (localStorage.getItem('vu_sidebar_collapsed') === '1') shell.classList.add('collapsed');
  const sidebar = document.createElement('aside'); sidebar.className = 'sidebar';
  let sideHTML = `<a class="brand" href="../../index.html"><img class="brand-logo brand-logo-light" src="../../assets/logo-light.png" alt="VU PrepHub" /><img class="brand-logo brand-logo-dark" src="../../assets/logo-dark.jpg" alt="VU PrepHub" /><span class="brand-text">VU <span>PrepHub</span></span></a>`;
  navGroups.forEach((g, idx) => {
    const hasActive = g.items.some(it => path === it.href);
    const isCollapsed = localStorage.getItem('vu_mth101_nav_' + idx) === '1' && !hasActive;
    if (g.label === 'Platform') {
      sideHTML += `<div class="nav-section-label">${g.label}</div>`;
      g.items.forEach(it => { sideHTML += `<a class="side-link" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`; });
      return;
    }
    sideHTML += `<div class="nav-group ${isCollapsed ? 'collapsed' : ''}" data-group-idx="${idx}"><button type="button" class="nav-section-toggle" aria-expanded="${!isCollapsed}"><span>${g.label}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button><div class="nav-group-items">`;
    g.items.forEach(it => { sideHTML += `<a class="side-link ${path === it.href ? 'active' : ''}" href="${it.href}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span class="nav-item-text">${it.text}</span></a>`; });
    sideHTML += `</div></div>`;
  });
  sideHTML += `<div class="sidebar-foot"><span class="sidebar-foot-text">MTH101 · Calculus &amp; Analytical Ge</span></div>`;
  sidebar.innerHTML = sideHTML;
  sidebar.querySelectorAll('.nav-section-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = btn.closest('.nav-group'), idx = g.getAttribute('data-group-idx'), nc = g.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!nc)); localStorage.setItem('vu_mth101_nav_' + idx, nc ? '1' : '0');
    });
  });
  const mainArea = document.createElement('div'); mainArea.className = 'main-area';
  const topbar = document.createElement('header'); topbar.className = 'topbar';
  topbar.innerHTML = `<div class="topbar-left"><button class="collapse-btn" id="sidebarToggle" title="Toggle sidebar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg></button><div class="breadcrumbs">VU PrepHub &nbsp;/&nbsp; MTH101 &nbsp;/&nbsp; <strong>${pageNames[path] || 'Study'}</strong></div></div><div class="topbar-right"><div class="topbar-meta">MTH101 · Official Syllabus</div><div class="course-sw-wrap" id="courseSwWrap"><button type="button" class="course-sw-btn" id="courseSwBtn"><span>MTH101</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg></button><div class="course-sw-menu" id="courseSwMenu"></div></div><button type="button" class="ai-agent-btn" id="openAiAgentBtn"><span>AI Agent</span></button><a class="auth-btn" href="../../login.html" style="text-decoration:none;">Account</a></div>`;
  mainArea.appendChild(topbar); if (mainEl) mainArea.appendChild(mainEl); if (footerEl) mainArea.appendChild(footerEl);
  shell.appendChild(sidebar); shell.appendChild(mainArea); document.body.prepend(shell);
  const aiBackdrop = document.createElement('div'); aiBackdrop.id = 'vuAiDrawer'; aiBackdrop.className = 'ai-drawer-backdrop';
  aiBackdrop.innerHTML = `<aside class="ai-drawer"><div class="ai-drawer-head"><div><div class="eyebrow">Context-Specific Tutor</div><h2>VU PrepHub AI Agent</h2></div><button type="button" class="auth-close" id="aiCloseBtn">&times;</button></div><div class="ai-coming-box"><span class="ai-coming-badge">Coming Soon</span><h3 style="margin:4px 0 8px;">MTH101 Handout &amp; Exam Tutor</h3><p style="margin:0; font-size:0.88rem; color:var(--muted);">Context-specific RAG assistant grounded in MTH101 handouts &amp; past papers coming soon.</p></div></aside>`;
  document.body.appendChild(aiBackdrop);
  document.getElementById('openAiAgentBtn').addEventListener('click', () => aiBackdrop.classList.add('open'));
  document.getElementById('aiCloseBtn').addEventListener('click', () => aiBackdrop.classList.remove('open'));
  aiBackdrop.addEventListener('click', e => { if (e.target === aiBackdrop) aiBackdrop.classList.remove('open'); });
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    if (window.innerWidth <= 900) shell.classList.toggle('mobile-open');
    else { shell.classList.toggle('collapsed'); localStorage.setItem('vu_sidebar_collapsed', shell.classList.contains('collapsed') ? '1' : '0'); }
  });

  const swList = [{"c": "CS601", "t": "Data Communication", "h": "../../phases.html"}, {"c": "CS401", "t": "Computer Architecture", "h": "../../courses/cs401/phases.html"}, {"c": "CS411", "t": "Visual Programming", "h": "../../courses/cs411/phases.html"}, {"c": "CS501", "t": "Adv. Computer Arch", "h": "../../courses/cs501/phases.html"}, {"c": "CS101", "t": "Intro to Computing", "h": "../../courses/cs101/phases.html"}, {"c": "CS201", "t": "Intro to Programming", "h": "../../courses/cs201/phases.html"}, {"c": "CS301", "t": "Data Structures", "h": "../../courses/cs301/phases.html"}, {"c": "CS302", "t": "Digital Logic Design", "h": "../../courses/cs302/phases.html"}, {"c": "CS304", "t": "Object Oriented Prog", "h": "../../courses/cs304/phases.html"}, {"c": "CS403", "t": "Database Systems", "h": "../../courses/cs403/phases.html"}, {"c": "CS604", "t": "Operating Systems", "h": "../../courses/cs604/phases.html"}, {"c": "CS610", "t": "Computer Networks", "h": "../../courses/cs610/phases.html"}, {"c": "ENG101", "t": "English Comprehension", "h": "../../courses/eng101/phases.html"}, {"c": "ENG201", "t": "Tech English Writing", "h": "../../courses/eng201/phases.html"}, {"c": "MTH101", "t": "Calculus & Analyt. Geom", "h": "../../courses/mth101/phases.html"}, {"c": "MGT101", "t": "Financial Accounting", "h": "../../courses/mgt101/phases.html"}, {"c": "PAK301", "t": "Pakistan Studies", "h": "../../courses/pak301/phases.html"}, {"c": "ISL202", "t": "Islamic Studies", "h": "../../courses/isl202/phases.html"}];
  const swWrap = document.getElementById('courseSwWrap');
  const swMenu = document.getElementById('courseSwMenu');
  if (swWrap && swMenu) {
    swList.forEach(x => {
      const a = document.createElement('a');
      a.className = 'course-sw-item' + (x.c === 'MTH101' ? ' active' : '');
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