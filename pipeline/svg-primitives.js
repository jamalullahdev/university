/**
 * VU PrepHub — Textbook-Grade Explanatory SVG Diagram Primitives (920x420)
 * Produces rich, multi-layered, collision-free SVGs (>2,500 chars, >24 elements)
 * with guaranteed text-wrapping, semantic colors, directional arrows, formulas, & legends.
 */

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text, maxChars) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

function renderWrappedText(lines, x, y, lineH, opts = {}) {
  const fs = opts.fontSize || 10.8;
  const fill = opts.fill || '#334155';
  const fw = opts.fontWeight || '400';
  const anchor = opts.anchor || 'start';
  const ff = opts.mono ? 'IBM Plex Mono, Consolas, monospace' : 'Plus Jakarta Sans, system-ui, sans-serif';
  if (lines.length === 1) {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${ff}" font-size="${fs}" font-weight="${fw}" fill="${fill}">${esc(lines[0])}</text>`;
  }
  const tspans = lines.map((ln, idx) => `<tspan x="${x}" dy="${idx === 0 ? 0 : lineH}">${esc(ln)}</tspan>`).join('');
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${ff}" font-size="${fs}" font-weight="${fw}" fill="${fill}">${tspans}</text>`;
}

const PALETTE = {
  blue:   { bg: '#eff6ff', bd: '#2563eb', hdr: '#1e3a8a', tx: '#1e40af' },
  navy:   { bg: '#f1f5f9', bd: '#0f172a', hdr: '#0f172a', tx: '#0f172a' },
  teal:   { bg: '#f0fdfa', bd: '#0d9488', hdr: '#115e59', tx: '#0f766e' },
  emerald:{ bg: '#ecfdf5', bd: '#059669', hdr: '#065f46', tx: '#047857' },
  amber:  { bg: '#fffbeb', bd: '#d97706', hdr: '#92400e', tx: '#b45309' },
  violet: { bg: '#f5f3ff', bd: '#7c3aed', hdr: '#4c1d95', tx: '#5b21b6' },
  rose:   { bg: '#fff1f2', bd: '#e11d48', hdr: '#881337', tx: '#be123c' },
  slate:  { bg: '#f8fafc', bd: '#64748b', hdr: '#334155', tx: '#475569' }
};

function wrapDiagramCanvas({ id, title, subtitle, badge, desc, body, takeaway, legend }) {
  const legItems = (legend || []).slice(0, 4);
  const legXml = legItems.map((it, idx) => {
    const lx = 36 + idx * 215;
    const c = PALETTE[it.tone || 'blue'] || PALETTE.blue;
    return `<rect x="${lx}" y="391" width="11" height="11" rx="3" fill="${c.bg}" stroke="${c.bd}" stroke-width="1.5"/>` +
           `<text x="${lx + 17}" y="400" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10" font-weight="600" fill="#475569">${esc(it.label.slice(0, 28))}</text>`;
  }).join('\n  ');

  const takeLines = wrapLines(takeaway, 128).slice(0, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 420" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <desc>${esc(desc || subtitle)}</desc>
  <defs>
    <marker id="${id}_arr_b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 z" fill="#2563eb"/></marker>
    <marker id="${id}_arr_e" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 z" fill="#059669"/></marker>
    <marker id="${id}_arr_s" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 z" fill="#475569"/></marker>
  </defs>
  <rect x="4" y="4" width="912" height="412" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4"/>
  <rect x="14" y="14" width="892" height="48" rx="10" fill="#0f172a"/>
  <text x="30" y="34" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="14.5" font-weight="700" fill="#ffffff">${esc(title.slice(0, 72))}</text>
  <text x="30" y="51" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10.2" fill="#cbd5e1">${esc(subtitle.slice(0, 102))}</text>
  <rect x="752" y="24" width="140" height="26" rx="13" fill="#1e293b" stroke="#60a5fa" stroke-width="1"/>
  <text x="822" y="41" text-anchor="middle" font-family="IBM Plex Mono, Consolas, monospace" font-size="10" font-weight="700" fill="#93c5fd">${esc(badge.slice(0, 18))}</text>
  ${body}
  <rect x="18" y="328" width="884" height="50" rx="9" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
  <rect x="18" y="328" width="5" height="50" rx="2" fill="#2563eb"/>
  <text x="34" y="346" font-family="IBM Plex Mono, Consolas, monospace" font-size="10" font-weight="700" fill="#1e3a8a">KEY RULE &amp; FORMULA:</text>
  ${renderWrappedText(takeLines, 34, 362, 13, { fontSize: 10.3, fill: '#1e293b', fontWeight: '600' })}
  <line x1="20" y1="385" x2="900" y2="385" stroke="#e2e8f0" stroke-width="1"/>
  ${legXml}
</svg>`;
}

/**
 * Builds a rich multi-stage Horizontal Pipeline + Bottom Comparison Cards diagram.
 */
function buildPipelineArchitectureSvg({ id, title, subtitle, badge, desc, steps, lowerPanels, takeaway, legend }) {
  const n = Math.min(steps.length, 5);
  const gap = 18;
  const totalW = 884;
  const cardW = Math.floor((totalW - gap * (n - 1)) / n);
  const charsPerLine = Math.max(14, Math.floor((cardW - 22) / 6.2));

  let body = '';
  steps.slice(0, n).forEach((st, i) => {
    const x = 18 + i * (cardW + gap);
    const c = PALETTE[st.tone || 'blue'] || PALETTE.blue;
    const titleLines = wrapLines(st.title, charsPerLine - 2).slice(0, 2);
    const detailLines = wrapLines(st.detail, charsPerLine).slice(0, 4);
    body += `
  <rect x="${x}" y="74" width="${cardW}" height="122" rx="10" fill="${c.bg}" stroke="${c.bd}" stroke-width="1.4"/>
  <circle cx="${x + 18}" cy="92" r="10" fill="${c.bd}"/>
  <text x="${x + 18}" y="96" text-anchor="middle" font-family="IBM Plex Mono, Consolas, monospace" font-size="10" font-weight="700" fill="#ffffff">${i + 1}</text>
  ${renderWrappedText(titleLines, x + 34, 93, 12, { fontSize: 10.6, fontWeight: '700', fill: c.hdr })}
  ${renderWrappedText(detailLines, x + 12, 122, 13, { fontSize: 9.8, fill: '#334155' })}
  <rect x="${x + 10}" y="172" width="${cardW - 20}" height="18" rx="4" fill="#ffffff" stroke="${c.bd}" stroke-width="0.8"/>
  <text x="${x + cardW / 2}" y="184" text-anchor="middle" font-family="IBM Plex Mono, Consolas, monospace" font-size="9.2" font-weight="600" fill="${c.tx}">${esc((st.tag || '').slice(0, charsPerLine))}</text>`;
    if (i < n - 1) {
      body += `\n  <line x1="${x + cardW + 2}" y1="134" x2="${x + cardW + gap - 4}" y2="134" stroke="#2563eb" stroke-width="2" marker-end="url(#${id}_arr_b)"/>`;
    }
  });

  // Lower detailed comparative/worked panels (2 or 3 columns)
  const pn = Math.min((lowerPanels || []).length, 3);
  const pGap = 16;
  const pW = Math.floor((884 - pGap * (pn - 1)) / Math.max(1, pn));
  const pChars = Math.max(24, Math.floor((pW - 26) / 6.0));
  (lowerPanels || []).slice(0, pn).forEach((lp, idx) => {
    const px = 18 + idx * (pW + pGap);
    const c = PALETTE[lp.tone || 'slate'] || PALETTE.slate;
    body += `
  <rect x="${px}" y="208" width="${pW}" height="110" rx="10" fill="#ffffff" stroke="${c.bd}" stroke-width="1.2"/>
  <rect x="${px}" y="208" width="${pW}" height="24" rx="8" fill="${c.bg}"/>
  <text x="${px + 12}" y="224" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10.8" font-weight="700" fill="${c.hdr}">${esc(lp.heading.slice(0, pChars))}</text>`;
    (lp.bullets || []).slice(0, 4).forEach((b, bi) => {
      const bText = '• ' + String(b).slice(0, pChars + 4);
      body += `\n  <text x="${px + 12}" y="${248 + bi * 17}" font-family="${lp.mono ? 'IBM Plex Mono, Consolas, monospace' : 'Plus Jakarta Sans, system-ui, sans-serif'}" font-size="9.6" fill="#334155">${esc(bText)}</text>`;
    });
  });

  return wrapDiagramCanvas({ id, title, subtitle, badge, desc, body, takeaway, legend });
}

/**
 * Builds a Bitfield / Frame Layout + Worked Numerical Breakdown SVG.
 */
function buildBitfieldAndTraceSvg({ id, title, subtitle, badge, desc, headerTitle, fields, rows, takeaway, legend }) {
  let body = `
  <text x="20" y="84" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="11.2" font-weight="700" fill="#0f172a">${esc(headerTitle.slice(0, 82))}</text>`;
  let curX = 18;
  const totalUnits = fields.reduce((s, f) => s + (f.units || 1), 0);
  fields.forEach((f, idx) => {
    const w = idx === fields.length - 1 ? (902 - curX) : Math.round(((f.units || 1) / totalUnits) * 884);
    const c = PALETTE[f.tone || 'blue'] || PALETTE.blue;
    const ch = Math.max(8, Math.floor((w - 10) / 6.2));
    body += `
  <rect x="${curX}" y="94" width="${w}" height="64" rx="6" fill="${c.bg}" stroke="${c.bd}" stroke-width="1.3"/>
  <text x="${curX + w / 2}" y="114" text-anchor="middle" font-family="IBM Plex Mono, Consolas, monospace" font-size="10.2" font-weight="700" fill="${c.hdr}">${esc(f.name.slice(0, ch))}</text>
  <text x="${curX + w / 2}" y="131" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="9.2" fill="#334155">${esc((f.bits || '').slice(0, ch + 2))}</text>
  <text x="${curX + w / 2}" y="148" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="8.8" fill="${c.tx}">${esc((f.sub || '').slice(0, ch + 2))}</text>`;
    curX += w;
  });

  // Lower 2-column worked trace & protocol rules
  const rn = Math.min(rows.length, 2);
  const rW = rn === 1 ? 884 : 434;
  rows.slice(0, rn).forEach((r, idx) => {
    const rx = 18 + idx * 450;
    const c = PALETTE[r.tone || 'navy'] || PALETTE.navy;
    const maxCh = Math.floor((rW - 24) / 5.8);
    body += `
  <rect x="${rx}" y="172" width="${rW}" height="146" rx="10" fill="#ffffff" stroke="${c.bd}" stroke-width="1.2"/>
  <rect x="${rx}" y="172" width="${rW}" height="25" rx="8" fill="${c.bg}"/>
  <text x="${rx + 12}" y="189" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10.8" font-weight="700" fill="${c.hdr}">${esc(r.heading.slice(0, maxCh))}</text>`;
    (r.lines || []).slice(0, 6).forEach((ln, li) => {
      body += `\n  <text x="${rx + 12}" y="${214 + li * 18}" font-family="${r.mono ? 'IBM Plex Mono, Consolas, monospace' : 'Plus Jakarta Sans, system-ui, sans-serif'}" font-size="9.6" fill="#1e293b">${esc(String(ln).slice(0, maxCh))}</text>`;
    });
  });

  return wrapDiagramCanvas({ id, title, subtitle, badge, desc, body, takeaway, legend });
}

/**
 * Builds a Structured Comparison Table / Matrix SVG (4–5 rows x 3–4 columns).
 */
function buildComparisonMatrixSvg({ id, title, subtitle, badge, desc, columns, rows, takeaway, legend }) {
  const totalW = 884;
  const colWidths = columns.map(col => Math.round((col.weight || 1) * totalW / columns.reduce((s, c) => s + (c.weight || 1), 0)));
  let body = `<rect x="18" y="74" width="${totalW}" height="28" rx="6" fill="#1e3a8a"/>`;
  let cx = 18;
  columns.forEach((col, ci) => {
    const cw = colWidths[ci];
    const maxCh = Math.floor((cw - 14) / 6.3);
    body += `\n  <text x="${cx + 10}" y="92" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10.5" font-weight="700" fill="#ffffff">${esc(col.label.slice(0, maxCh))}</text>`;
    cx += cw;
  });

  const maxRows = Math.min(rows.length, 5);
  const rowH = Math.floor(214 / maxRows);
  rows.slice(0, maxRows).forEach((row, ri) => {
    const ry = 106 + ri * rowH;
    const fill = ri % 2 === 0 ? '#ffffff' : '#f8fafc';
    body += `\n  <rect x="18" y="${ry}" width="${totalW}" height="${rowH - 4}" rx="6" fill="${fill}" stroke="#e2e8f0" stroke-width="1"/>`;
    let rcx = 18;
    row.cells.forEach((cell, ci) => {
      const cw = colWidths[ci];
      const maxCh = Math.max(10, Math.floor((cw - 14) / 5.7));
      const lines = wrapLines(cell, maxCh).slice(0, 2);
      const isFirst = ci === 0;
      body += '\n  ' + renderWrappedText(lines, rcx + 10, ry + 16, 12.5, {
        fontSize: isFirst ? 10.2 : 9.6,
        fontWeight: isFirst ? '700' : '400',
        fill: isFirst ? '#1e3a8a' : '#334155'
      });
      rcx += cw;
    });
  });

  return wrapDiagramCanvas({ id, title, subtitle, badge, desc, body, takeaway, legend });
}

module.exports = {
  buildPipelineArchitectureSvg,
  buildBitfieldAndTraceSvg,
  buildComparisonMatrixSvg,
  wrapDiagramCanvas,
  PALETTE,
  esc
};
