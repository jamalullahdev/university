/**
 * VU PrepHub — Canonical Course Data Validator
 * Zero-tolerance quality gate enforcing:
 *  1. 8-file schema completeness & Midterm (Weeks 1-8, Phases 1-3) vs Final (Weeks 9-16, Phases 4-5) split
 *  2. >= 20 verified MCQs and >= 5 full step-by-step Subjectives per phase (1..5)
 *  3. Zero fake boilerplate explanations, zero PDF watermark junk, zero template fillers
 *  4. Zero cross-subject domain contamination (purity rules)
 *  5. Zero unexplained uncommon abbreviations (inline expansion or glossary/termsUsed required)
 *  6. Comprehensive, well-labeled explanatory SVGs (>= 1400 chars, >= 10 elements, <title> & <desc>)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCHEMA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/course.schema.json'), 'utf8'));
const PURITY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/domain-purity-rules.json'), 'utf8'));

const JUNK_REGEXES = PURITY.universalJunkPatterns.map(p => new RegExp(p, 'i'));
const FAKE_EXP_REGEXES = PURITY.fakeExplanationPatterns.map(p => new RegExp(p, 'i'));
const TMPL_SUBJ_REGEXES = PURITY.templateSubjectivePatterns.map(p => new RegExp(p, 'i'));
const MUST_EXPAND_SET = new Set(PURITY.mustExpandInCourseText.GLOBAL || []);

const REQUIRED_FILES = [
  'meta.json',
  'study_plan.json',
  'modules.json',
  'mindmap.json',
  'mcqs.json',
  'subjectives.json',
  'glossary.json',
  'sources.json'
];

function checkJunkAndPurity(text, label, codeU, errors) {
  const s = String(text || '');
  if (!s) return;
  for (const re of JUNK_REGEXES) {
    if (re.test(s)) {
      errors.push(`[${codeU}] Watermark/junk pattern ${re} matched in ${label}`);
      break;
    }
  }
  const forbidden = PURITY.courseForbiddenPatterns[codeU] || [];
  for (const pat of forbidden) {
    const re = new RegExp(pat, 'i');
    if (re.test(s)) {
      errors.push(`[${codeU}] Domain purity violation (forbidden ${pat}) in ${label}`);
    }
  }
}

function checkAbbreviations(text, label, codeU, definedAbbrs, errors) {
  const s = String(text || '');
  if (!s) return;
  const tokens = new Set(s.match(/\b[A-Z]{2,6}\b/g) || []);
  for (const tok of tokens) {
    if (tok === codeU) continue;
    if (!MUST_EXPAND_SET.has(tok)) continue;
    // Accepted if expanded inline like "Direct Memory Access (DMA)" or "(DMA)" or defined in termsUsed/glossary
    const expandedInline = new RegExp(`\\(${tok}\\)`).test(s) || new RegExp(`\\b${tok}\\s*\\([^)]{4,}\\)`).test(s);
    if (!expandedInline && !definedAbbrs.has(tok)) {
      errors.push(`[${codeU}] Unexplained abbreviation "${tok}" in ${label} — expand inline as "Full Name (${tok})" or define in termsUsed/glossary.`);
    }
  }
}

function validateSvgRichness(svg, label, codeU, errors) {
  const s = String(svg || '').trim();
  const minLen = SCHEMA.files['modules.json'].minSvgLength || 1400;
  const minEls = SCHEMA.files['modules.json'].minSvgElements || 10;
  if (!/^<svg\b/i.test(s) || !/<\/svg>$/i.test(s)) {
    errors.push(`[${codeU}] Invalid SVG wrapper in ${label}`);
    return;
  }
  if (!/viewBox\s*=\s*["'][^"']+["']/i.test(s)) {
    errors.push(`[${codeU}] SVG missing viewBox in ${label}`);
  }
  if (!/<title(?:\s[^>]*)?>[\s\S]+?<\/title>/i.test(s) || !/<desc(?:\s[^>]*)?>[\s\S]+?<\/desc>/i.test(s)) {
    errors.push(`[${codeU}] SVG missing <title> or <desc> accessibility annotations in ${label}`);
  }
  if (s.length < minLen) {
    errors.push(`[${codeU}] SVG too simple (${s.length} chars < ${minLen}) in ${label} — build a comprehensive, richly labeled diagram.`);
  }
  const elCount = (s.match(/<(rect|circle|ellipse|path|line|polygon|polyline|text)\b/gi) || []).length;
  if (elCount < minEls) {
    errors.push(`[${codeU}] SVG has too few visual elements (${elCount} < ${minEls}) in ${label}.`);
  }

  // Geometry overflow & collision check
  const vb = s.match(/viewBox=["']0\s+0\s+(\d+)\s+(\d+)["']/i);
  const W = vb ? Number(vb[1]) : 920;
  const texts = [...s.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi)];
  const items = [];
  for (const m of texts) {
    const attrs = m[1];
    const parentX = Number((attrs.match(/\bx=["'](-?[0-9.]+)["']/) || [])[1] || 0);
    const parentY = Number((attrs.match(/\by=["'](-?[0-9.]+)["']/) || [])[1] || 0);
    const parentFs = Number((attrs.match(/font-size=["']([0-9.]+)["']/) || [])[1] || 12);
    const parentAnchor = (attrs.match(/text-anchor=["']([^"']+)["']/) || [])[1] || 'start';
    if (/<tspan/i.test(m[2])) {
      let curY = parentY;
      for (const tm of m[2].matchAll(/<tspan\b([^>]*)>([\s\S]*?)<\/tspan>/gi)) {
        const ta = tm[1];
        const inner = tm[2].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
        const absY = ta.match(/\by=["'](-?[0-9.]+)["']/i);
        const relDy = ta.match(/\bdy=["'](-?[0-9.]+)["']/i);
        if (absY) curY = Number(absY[1]);
        else if (relDy) curY += Number(relDy[1]);
        if (!inner) continue;
        const x = Number((ta.match(/\bx=["'](-?[0-9.]+)["']/) || [])[1] || parentX);
        const fsA = Number((ta.match(/font-size=["']([0-9.]+)["']/) || [])[1] || parentFs);
        const anc = (ta.match(/text-anchor=["']([^"']+)["']/) || [])[1] || parentAnchor;
        const w = inner.length * fsA * 0.56;
        const x1 = anc === 'middle' ? x - w / 2 : (anc === 'end' ? x - w : x);
        const x2 = x1 + w;
        if (x2 > W - 4 || x1 < 2) errors.push(`[${codeU}] SVG tspan clipped (${Math.round(x1)}..${Math.round(x2)} vs W=${W}) in ${label}: "${inner.slice(0, 45)}"`);
        items.push({ x1, x2, y: curY, inner });
      }
    } else {
      const inner = m[2].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
      if (!inner) continue;
      const w = inner.length * parentFs * 0.56;
      const x1 = parentAnchor === 'middle' ? parentX - w / 2 : (parentAnchor === 'end' ? parentX - w : parentX);
      const x2 = x1 + w;
      if (x2 > W - 4 || x1 < 2) errors.push(`[${codeU}] SVG text clipped (${Math.round(x1)}..${Math.round(x2)} vs W=${W}) in ${label}: "${inner.slice(0, 45)}"`);
      items.push({ x1, x2, y: parentY, inner });
    }
  }
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (Math.abs(a.y - b.y) < 10 && Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 4) {
        errors.push(`[${codeU}] SVG text overlap at y=${a.y} in ${label}: "${a.inner.slice(0, 28)}" <-> "${b.inner.slice(0, 28)}"`);
      }
    }
  }
}

function validateCourseObject(pkg) {
  const errors = [];
  const codeU = String((pkg && (pkg.code || (pkg.meta && pkg.meta.code))) || 'UNKNOWN').toUpperCase();

  // 1. Glossary & defined abbreviations registry
  const glossary = Array.isArray(pkg.glossary) ? pkg.glossary : [];
  if (glossary.length < SCHEMA.files['glossary.json'].minTotal) {
    errors.push(`[${codeU}] glossary.json has ${glossary.length} items (min ${SCHEMA.files['glossary.json'].minTotal}).`);
  }
  const glossaryAbbrs = new Set();
  glossary.forEach((g, idx) => {
    for (const f of SCHEMA.files['glossary.json'].requiredFields) {
      if (g[f] === undefined || g[f] === null || String(g[f]).trim() === '') {
        errors.push(`[${codeU}] glossary[${idx}] missing required field "${f}".`);
      }
    }
    if (g.abbr) glossaryAbbrs.add(String(g.abbr).toUpperCase().trim());
    const paren = String(g.term || '').match(/\(([A-Z]{2,6})\)/);
    if (paren) glossaryAbbrs.add(paren[1]);
    checkJunkAndPurity(`${g.term} ${g.definition}`, `glossary[${idx}]`, codeU, errors);
  });

  // 2. Meta
  const meta = pkg.meta || {};
  for (const f of SCHEMA.files['meta.json'].required) {
    if (meta[f] === undefined || meta[f] === null || meta[f] === '') {
      errors.push(`[${codeU}] meta.json missing required field "${f}".`);
    }
  }
  if (meta.track && !SCHEMA.files['meta.json'].tracks.includes(meta.track)) {
    errors.push(`[${codeU}] meta.json invalid track "${meta.track}".`);
  }
  if (meta.sampleMcq) {
    for (const f of SCHEMA.files['meta.json'].sampleMcqRequired) {
      if (meta.sampleMcq[f] === undefined || meta.sampleMcq[f] === null) {
        errors.push(`[${codeU}] meta.sampleMcq missing "${f}".`);
      }
    }
    if (!Array.isArray(meta.sampleMcq.o) || meta.sampleMcq.o.length !== 4) {
      errors.push(`[${codeU}] meta.sampleMcq.o must have 4 options.`);
    }
    checkJunkAndPurity(`${meta.sampleMcq.q} ${meta.sampleMcq.e}`, 'meta.sampleMcq', codeU, errors);
  }
  checkJunkAndPurity(`${meta.title} ${meta.overview}`, 'meta.json', codeU, errors);

  const phases = (pkg.modules && Array.isArray(pkg.modules.phases)) ? pkg.modules.phases : [];

  // 3. Study Plan (Weeks 1-8 Midterm + Weeks 9-16 Final)
  const sp = pkg.study_plan || {};
  for (const termKey of ['midterm', 'final']) {
    const block = sp[termKey];
    if (!block || !Array.isArray(block.weeks)) {
      errors.push(`[${codeU}] study_plan.json missing "${termKey}.weeks" array.`);
      continue;
    }
    const expectedWeeks = termKey === 'midterm' ? SCHEMA.files['study_plan.json'].midtermWeeks : SCHEMA.files['study_plan.json'].finalWeeks;
    const gotWeeks = block.weeks.map(w => w.week).sort((a, b) => a - b);
    if (JSON.stringify(gotWeeks) !== JSON.stringify(expectedWeeks)) {
      errors.push(`[${codeU}] study_plan.${termKey}.weeks must cover weeks ${expectedWeeks.join(',')} (got ${gotWeeks.join(',')}).`);
    }
    block.weeks.forEach((w, idx) => {
      for (const f of SCHEMA.files['study_plan.json'].weekRequired) {
        if (w[f] === undefined || w[f] === null || (Array.isArray(w[f]) && w[f].length === 0)) {
          errors.push(`[${codeU}] study_plan.${termKey}.weeks[${idx}] missing "${f}".`);
        }
      }
      if (w.lessonSection !== undefined) {
        const phase = phases.find((entry) => entry.id === w.phaseId && entry.term === termKey);
        if (!Number.isInteger(w.lessonSection) || !phase?.sections?.[w.lessonSection]) {
          errors.push(`[${codeU}] study_plan.${termKey}.w${w.week} links to a missing lesson section.`);
        }
      }
      checkJunkAndPurity(`${w.title} ${(w.goals || []).join(' ')} ${w.checkpoint}`, `study_plan.${termKey}.w${w.week}`, codeU, errors);
    });
  }

  // 4. Modules (5 phases: 1-3 midterm, 4-5 final; 5-slot pedagogy + rich SVGs)
  if (phases.length !== SCHEMA.files['modules.json'].phaseCount) {
    errors.push(`[${codeU}] modules.json must have exactly 5 phases (got ${phases.length}).`);
  }
  let svgCount = 0;
  const lessonIds = new Set();
  phases.forEach((p, pidx) => {
    const expectedId = pidx + 1;
    const expectedTerm = expectedId <= 3 ? 'midterm' : 'final';
    if (p.id !== expectedId) errors.push(`[${codeU}] modules.phases[${pidx}].id must be ${expectedId} (got ${p.id}).`);
    if (p.term !== expectedTerm) errors.push(`[${codeU}] modules.phases[${pidx}].term must be "${expectedTerm}" (got "${p.term}").`);
    if (!p.foundation || !p.foundation.title || !p.foundation.plainBase || !Array.isArray(p.foundation.prerequisiteTerms)) {
      errors.push(`[${codeU}] Phase ${expectedId} missing calm foundation (Before You Start) slot.`);
    } else {
      checkJunkAndPurity(`${p.foundation.title} ${p.foundation.plainBase}`, `Phase ${expectedId} foundation`, codeU, errors);
    }
    const secs = Array.isArray(p.sections) ? p.sections : [];
    if (secs.length < SCHEMA.files['modules.json'].minSectionsPerPhase) {
      errors.push(`[${codeU}] Phase ${expectedId} needs >= ${SCHEMA.files['modules.json'].minSectionsPerPhase} sections (got ${secs.length}).`);
    }
    secs.forEach((sec, sidx) => {
      const label = `Phase ${expectedId} section[${sidx}] (${sec.heading || 'untitled'})`;
      for (const f of SCHEMA.files['modules.json'].sectionRequired) {
        if (sec[f] === undefined || sec[f] === null || sec[f] === '') {
          errors.push(`[${codeU}] ${label} missing required slot "${f}".`);
        }
      }
      const secAbbrs = new Set(glossaryAbbrs);
      if (Array.isArray(sec.termsUsed)) {
        sec.termsUsed.forEach(t => {
          if (t && t.abbr) secAbbrs.add(String(t.abbr).toUpperCase().trim());
        });
      }
      checkJunkAndPurity(`${sec.heading} ${sec.foundationNote} ${sec.explanation} ${(sec.keyPoints || []).join(' ')}`, label, codeU, errors);
      checkAbbreviations(`${sec.foundationNote} ${sec.explanation}`, label, codeU, secAbbrs, errors);

      if (!sec.workedExample || !sec.workedExample.problem || !Array.isArray(sec.workedExample.steps) || sec.workedExample.steps.length < 2 || !sec.workedExample.answer) {
        errors.push(`[${codeU}] ${label} workedExample must include problem, >=2 steps, and answer.`);
      }
      if (!sec.examFocus || !sec.examFocus.testedRule || !sec.examFocus.commonMistake) {
        errors.push(`[${codeU}] ${label} examFocus must include testedRule and commonMistake.`);
      }
      if (sec.visual && sec.visual.type === 'svg') {
        svgCount++;
        validateSvgRichness(sec.visual.content, label, codeU, errors);
        checkJunkAndPurity(sec.visual.content, `${label} SVG`, codeU, errors);
      } else if (!sec.visual || !sec.visual.content) {
        errors.push(`[${codeU}] ${label} missing visual diagram.`);
      }
      if (sec.learningGuide !== undefined) {
        const guide = sec.learningGuide;
        const fields = [guide?.topicId, guide?.title, guide?.source?.title, guide?.source?.fileName,
          guide?.beginner?.summary, guide?.core?.example?.prompt, guide?.core?.example?.answer,
          guide?.practice?.prompt, guide?.practice?.hint, guide?.practice?.answer,
          guide?.diagram?.alt, guide?.diagram?.caption];
        const lists = [guide?.source?.sections, guide?.beginner?.steps, guide?.core?.paragraphs,
          guide?.core?.example?.steps, guide?.sprint?.takeaways, guide?.practice?.steps];
        const textPresent = (value) => typeof value === 'string' && value.trim().length > 0;
        const pagesPresent = (items) => Array.isArray(items) && items.length > 0 &&
          items.every((page) => Number.isInteger(page) && page > 0);
        if (!fields.every(textPresent) ||
            !lists.every((items) => Array.isArray(items) && items.length > 0 && items.every(textPresent)) ||
            !pagesPresent(guide?.source?.pdfPages) ||
            (guide?.source?.printedPages !== null && !pagesPresent(guide?.source?.printedPages))) {
          errors.push(`[${codeU}] ${label} learningGuide requires all modes, worked steps, diagram alt text, and handout page citations.`);
        } else {
          checkJunkAndPurity([...fields, ...lists.flat()].join(' '), `${label} learning guide`, codeU, errors);
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.topicId) || lessonIds.has(guide.topicId)) {
            errors.push(`[${codeU}] ${label} needs a unique, lowercase learning guide topicId.`);
          }
          lessonIds.add(guide.topicId);
          for (const key of ['aliases', 'practiceQuestionIds']) {
            if (guide[key] !== undefined && (!Array.isArray(guide[key]) || !guide[key].every(textPresent))) {
              errors.push(`[${codeU}] ${label} learning guide ${key} must be a list of nonempty text values.`);
            }
          }
          if (Array.isArray(guide.practiceQuestionIds)) {
            const questionIds = new Set((Array.isArray(pkg.mcqs) ? pkg.mcqs : [])
              .filter((question) => question.term === p.term && Number(question.phase) === p.id)
              .map((question) => question.id));
            for (const id of guide.practiceQuestionIds) {
              if (!questionIds.has(id)) errors.push(`[${codeU}] ${label} links to unknown practice question "${id}".`);
            }
          }
        }
        validateSvgRichness(guide?.diagram?.svg, `${label} learning guide diagram`, codeU, errors);
        if (guide?.diagram?.svg) svgCount++;
      }
    });
  });

  // 5. Mind Map (4-level tree, separate from study plan)
  const mm = pkg.mindmap || {};
  if (!mm.root || !Array.isArray(mm.branches) || mm.branches.length < SCHEMA.files['mindmap.json'].minBranches) {
    errors.push(`[${codeU}] mindmap.json must have root and >= ${SCHEMA.files['mindmap.json'].minBranches} branches.`);
  } else {
    mm.branches.forEach((b, bi) => {
      if (!Array.isArray(b.children) || b.children.length < SCHEMA.files['mindmap.json'].minChildrenPerBranch) {
        errors.push(`[${codeU}] mindmap branch ${bi + 1} needs >= ${SCHEMA.files['mindmap.json'].minChildrenPerBranch} children.`);
      } else {
        b.children.forEach((ch, ci) => {
          if (!Array.isArray(ch.details) || ch.details.length < SCHEMA.files['mindmap.json'].minDetailsPerChild) {
            errors.push(`[${codeU}] mindmap branch ${bi + 1} child ${ci + 1} needs >= ${SCHEMA.files['mindmap.json'].minDetailsPerChild} details.`);
          }
          checkJunkAndPurity(`${b.label} ${ch.label} ${(ch.details || []).map(d => d.label + ' ' + d.keyFact).join(' ')}`, `mindmap b${bi + 1}.c${ci + 1}`, codeU, errors);
        });
      }
    });
  }

  // 6. MCQs (>= 20 per phase, >= 100 total, 0 fake explanations, 0 bare abbreviations, proper term/topic tags)
  const mcqs = Array.isArray(pkg.mcqs) ? pkg.mcqs : [];
  const mcqPerPhase = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const seenStems = new Set();
  if (mcqs.length < SCHEMA.files['mcqs.json'].minTotal) {
    errors.push(`[${codeU}] mcqs.json has ${mcqs.length} MCQs (min ${SCHEMA.files['mcqs.json'].minTotal}).`);
  }
  mcqs.forEach((m, idx) => {
    const label = `mcqs[${idx}] (${m.id || 'no-id'})`;
    for (const f of SCHEMA.files['mcqs.json'].requiredFields) {
      if (m[f] === undefined || m[f] === null || m[f] === '') {
        errors.push(`[${codeU}] ${label} missing field "${f}".`);
      }
    }
    const expectedTerm = m.phase <= 3 ? 'midterm' : 'final';
    if (m.phase >= 1 && m.phase <= 5) {
      mcqPerPhase[m.phase]++;
      if (m.term !== expectedTerm) {
        errors.push(`[${codeU}] ${label} phase ${m.phase} must have term "${expectedTerm}" (got "${m.term}").`);
      }
    } else {
      errors.push(`[${codeU}] ${label} invalid phase "${m.phase}".`);
    }
    if (!Array.isArray(m.o) || m.o.length !== 4) {
      errors.push(`[${codeU}] ${label} must have exactly 4 options.`);
    } else {
      const optNorm = new Set(m.o.map(x => String(x || '').trim().toLowerCase()));
      if (optNorm.size < 4) errors.push(`[${codeU}] ${label} has duplicate or empty options.`);
    }
    if (!Number.isInteger(m.a) || m.a < 0 || m.a > 3) {
      errors.push(`[${codeU}] ${label} invalid answer index a=${m.a}.`);
    }
    const exp = String(m.e || '').trim();
    if (exp.length < SCHEMA.files['mcqs.json'].minExplanationLength) {
      errors.push(`[${codeU}] ${label} explanation too short (${exp.length} chars < ${SCHEMA.files['mcqs.json'].minExplanationLength}).`);
    }
    for (const re of FAKE_EXP_REGEXES) {
      if (re.test(exp)) {
        errors.push(`[${codeU}] ${label} contains fake explanation boilerplate.`);
        break;
      }
    }
    const normStem = String(m.q || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenStems.has(normStem)) {
      errors.push(`[${codeU}] ${label} duplicate MCQ question stem.`);
    }
    seenStems.add(normStem);

    checkJunkAndPurity(`${m.q} ${(m.o || []).join(' ')} ${exp}`, label, codeU, errors);
    // In MCQ explanations, every uncommon abbreviation MUST be expanded inline or defined in glossary
    checkAbbreviations(exp, label, codeU, glossaryAbbrs, errors);
  });
  for (let pid = 1; pid <= 5; pid++) {
    if (mcqPerPhase[pid] < SCHEMA.files['mcqs.json'].minPerPhase) {
      errors.push(`[${codeU}] Phase ${pid} has only ${mcqPerPhase[pid]} MCQs (min ${SCHEMA.files['mcqs.json'].minPerPhase} required for 20-MCQ phase loop).`);
    }
  }
  const ansCounts = [0, 0, 0, 0];
  mcqs.forEach(m => { if (Number.isInteger(m.a) && m.a >= 0 && m.a <= 3) ansCounts[m.a]++; });
  if (mcqs.length > 0) {
    const maxShare = Math.max(...ansCounts) / mcqs.length;
    if (maxShare > 0.42) {
      errors.push(`[${codeU}] Severe MCQ answer-key skew [${ansCounts.join('/')}] (max option share ${(maxShare * 100).toFixed(1)}% > 42%) — rebalance options across A/B/C/D.`);
    }
  }

  // 7. Subjectives & Numericals (>= 5 per phase, >= 25 total, >= 3 steps, >= 220 chars, 0 template fillers)
  const subjs = Array.isArray(pkg.subjectives) ? pkg.subjectives : [];
  const subjPerPhase = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (subjs.length < SCHEMA.files['subjectives.json'].minTotal) {
    errors.push(`[${codeU}] subjectives.json has ${subjs.length} items (min ${SCHEMA.files['subjectives.json'].minTotal}).`);
  }
  subjs.forEach((s, idx) => {
    const label = `subjectives[${idx}] (${s.id || 'no-id'})`;
    for (const f of SCHEMA.files['subjectives.json'].requiredFields) {
      if (s[f] === undefined || s[f] === null || s[f] === '') {
        errors.push(`[${codeU}] ${label} missing field "${f}".`);
      }
    }
    if (s.phase >= 1 && s.phase <= 5) {
      subjPerPhase[s.phase]++;
      const expectedTerm = s.phase <= 3 ? 'midterm' : 'final';
      if (s.term !== expectedTerm) {
        errors.push(`[${codeU}] ${label} phase ${s.phase} must have term "${expectedTerm}".`);
      }
    } else {
      errors.push(`[${codeU}] ${label} invalid phase "${s.phase}".`);
    }
    for (const re of TMPL_SUBJ_REGEXES) {
      if (re.test(String(s.q || '').trim())) {
        errors.push(`[${codeU}] ${label} uses generic template filler prompt.`);
        break;
      }
    }
    const steps = Array.isArray(s.steps) ? s.steps : [];
    if (steps.length < SCHEMA.files['subjectives.json'].minSteps) {
      errors.push(`[${codeU}] ${label} needs >= ${SCHEMA.files['subjectives.json'].minSteps} structured steps (got ${steps.length}).`);
    }
    const combinedLen = `${s.given || ''} ${s.formulaOrRule || ''} ${steps.join(' ')} ${s.finalAnswer || ''}`.trim().length;
    if (combinedLen < SCHEMA.files['subjectives.json'].minTotalAnswerLength) {
      errors.push(`[${codeU}] ${label} answer too short (${combinedLen} chars < ${SCHEMA.files['subjectives.json'].minTotalAnswerLength}).`);
    }
    const fullText = `${s.q} ${s.given || ''} ${s.formulaOrRule || ''} ${steps.join(' ')} ${s.finalAnswer} ${s.examTip}`;
    checkJunkAndPurity(fullText, label, codeU, errors);
    checkAbbreviations(fullText, label, codeU, glossaryAbbrs, errors);
  });
  for (let pid = 1; pid <= 5; pid++) {
    if (subjPerPhase[pid] < SCHEMA.files['subjectives.json'].minPerPhase) {
      errors.push(`[${codeU}] Phase ${pid} has only ${subjPerPhase[pid]} subjectives (min ${SCHEMA.files['subjectives.json'].minPerPhase} required for 5-subjective phase loop).`);
    }
  }

  // 8. Sources
  const src = pkg.sources || {};
  for (const f of SCHEMA.files['sources.json'].required) {
    if (!src[f]) errors.push(`[${codeU}] sources.json missing "${f}".`);
  }
  if (!Array.isArray(src.handouts) || src.handouts.length < SCHEMA.files['sources.json'].minHandouts) {
    errors.push(`[${codeU}] sources.json needs >= 1 handout.`);
  }
  if (!Array.isArray(src.videoLectures) || src.videoLectures.length < SCHEMA.files['sources.json'].minVideoLectures) {
    errors.push(`[${codeU}] sources.json needs >= 2 video lecture ranges (Midterm + Final).`);
  }

  return {
    ok: errors.length === 0,
    code: codeU,
    errors,
    stats: {
      mcqs: mcqs.length,
      mcqPerPhase,
      subjectives: subjs.length,
      subjPerPhase,
      glossary: glossary.length,
      svgs: svgCount
    }
  };
}

function loadCourseDir(courseCode) {
  const codeL = String(courseCode).toLowerCase().trim();
  const dir = path.join(ROOT, 'data/courses', codeL);
  if (!fs.existsSync(dir)) {
    return { ok: false, code: codeL.toUpperCase(), errors: [`Course directory not found: ${dir}`], stats: null };
  }
  const pkg = { code: codeL.toUpperCase() };
  const missing = [];
  for (const f of REQUIRED_FILES) {
    const fp = path.join(dir, f);
    if (!fs.existsSync(fp)) {
      missing.push(f);
      continue;
    }
    try {
      pkg[f.replace('.json', '')] = JSON.parse(fs.readFileSync(fp, 'utf8'));
    } catch (e) {
      return { ok: false, code: codeL.toUpperCase(), errors: [`JSON parse error in ${f}: ${e.message}`], stats: null };
    }
  }
  if (missing.length) {
    return { ok: false, code: codeL.toUpperCase(), errors: [`Missing required files in ${dir}: ${missing.join(', ')}`], stats: null };
  }
  return validateCourseObject(pkg);
}

if (require.main === module) {
  const arg = process.argv.find(a => a.startsWith('--course='));
  const coursesRoot = path.join(ROOT, 'data/courses');
  let codes = [];
  if (arg) {
    codes = arg.replace('--course=', '').split(',').map(s => s.trim()).filter(Boolean);
  } else if (fs.existsSync(coursesRoot)) {
    codes = fs.readdirSync(coursesRoot).filter(d => fs.statSync(path.join(coursesRoot, d)).isDirectory()).sort();
  }
  if (!codes.length) {
    console.error('No courses found in data/courses/.');
    process.exit(1);
  }

  let failCount = 0;
  let totalMcqs = 0, totalSubjs = 0, totalSvgs = 0;
  for (const c of codes) {
    const res = loadCourseDir(c);
    if (res.ok) {
      totalMcqs += res.stats.mcqs;
      totalSubjs += res.stats.subjectives;
      totalSvgs += res.stats.svgs;
      const pM = Object.values(res.stats.mcqPerPhase).join('/');
      const pS = Object.values(res.stats.subjPerPhase).join('/');
      console.log(`PASS | ${res.code.padEnd(7)} | MCQs: ${String(res.stats.mcqs).padStart(3)} (${pM}) | Subj: ${String(res.stats.subjectives).padStart(2)} (${pS}) | SVGs: ${String(res.stats.svgs).padStart(2)} | Glossary: ${res.stats.glossary}`);
    } else {
      failCount++;
      console.error(`FAIL | ${res.code.padEnd(7)} | ${res.errors.length} error(s):`);
      res.errors.slice(0, 15).forEach(e => console.error('   -', e));
      if (res.errors.length > 15) console.error(`   ... and ${res.errors.length - 15} more errors.`);
    }
  }
  console.log(`\nSummary: ${codes.length - failCount}/${codes.length} passed | Total MCQs: ${totalMcqs} | Total Subjectives: ${totalSubjs} | Total Rich SVGs: ${totalSvgs}`);
  process.exit(failCount > 0 ? 1 : 0);
}

module.exports = { validateCourseObject, loadCourseDir, REQUIRED_FILES };
