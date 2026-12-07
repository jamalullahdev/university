(function () {
  const path = location.pathname.split('/').pop() || 'index.html';
  const pageNames = {
    'index.html': 'Dashboard',
    'phases.html': 'Full Detailed Study',
    'phase1.html': 'Phase 1 · Foundations & OSI',
    'phase2.html': 'Phase 2 · Signals & Limits',
    'phase3.html': 'Phase 3 · Coding & Modulation',
    'phase4.html': 'Phase 4 · Media & Switching',
    'phase5.html': 'Phase 5 · Error, MAC & Devices',
    'fast-track.html': 'Short-Time Revision',
    'glossary.html': 'Glossary (92 Terms)',
    'cheatsheet.html': 'Formula Sheet',
    'test.html': 'Exam Simulator'
  };

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { href: 'index.html', text: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' }
      ]
    },
    {
      label: 'Study Categories',
      items: [
        { href: 'phases.html', match: ['phases.html','phase1.html','phase2.html','phase3.html','phase4.html','phase5.html'], text: 'Full Detailed', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { href: 'fast-track.html', text: 'Short-Time Prep', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' }
      ]
    },
    {
      label: 'Reference & Practice',
      items: [
        { href: 'glossary.html', text: 'Glossary (92)', icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
        { href: 'cheatsheet.html', text: 'Formula Sheet', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>' },
        { href: 'test.html', text: 'Exam Simulator', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' }
      ]
    }
  ];

  // Wrap existing body children inside .shell > .sidebar + .main-area
  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const oldTopbar = document.querySelector('header.topbar');
  if (oldTopbar) oldTopbar.remove();

  const shell = document.createElement('div');
  shell.className = 'shell';
  if (localStorage.getItem('vu_sidebar_collapsed') === '1') shell.classList.add('collapsed');

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  let sideHTML = `
    <a class="brand" href="index.html">
      <span class="brand-mark">VU</span>
      <span class="brand-text">VU <span>PrepHub</span></span>
    </a>`;
  navGroups.forEach(g => {
    sideHTML += `<div class="nav-section-label">${g.label}</div>`;
    g.items.forEach(it => {
      const isActive = it.match ? it.match.includes(path) : path === it.href;
      sideHTML += `
        <a class="side-link ${isActive ? 'active' : ''}" href="${it.href}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg>
          <span class="nav-item-text">${it.text}</span>
        </a>`;
    });
  });
  sideHTML += `<div class="sidebar-foot"><span class="sidebar-foot-text">CS601 · Data Communication</span></div>`;
  sidebar.innerHTML = sideHTML;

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
    <div class="topbar-meta">Midterm · 50 Min Exam</div>
  `;

  mainArea.appendChild(topbar);
  if (mainEl) mainArea.appendChild(mainEl);
  if (footerEl) mainArea.appendChild(footerEl);

  shell.appendChild(sidebar);
  shell.appendChild(mainArea);
  document.body.prepend(shell);

  document.getElementById('sidebarToggle').addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      shell.classList.toggle('mobile-open');
    } else {
      shell.classList.toggle('collapsed');
      localStorage.setItem('vu_sidebar_collapsed', shell.classList.contains('collapsed') ? '1' : '0');
    }
  });
})();
