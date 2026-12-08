/**
 * TDD Test Suite for VU PrepHub Canonical Course Data Validator
 * Pins Review Focus #1, #2, #3 + SVG richness + Abbreviation Clarity + Midterm/Final split.
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { validateCourseObject } = require('../pipeline/validate-data.js');

function makeRichSvg(label) {
  const boxes = [];
  for (let i = 0; i < 6; i++) {
    boxes.push(`<rect x="${30 + i * 140}" y="80" width="120" height="70" rx="10" fill="#f1f5f9" stroke="#2563eb" stroke-width="1.5"/>`);
    boxes.push(`<text x="${90 + i * 140}" y="115" text-anchor="middle" font-size="13" fill="#0f172a">Step ${i + 1}</text>`);
    if (i < 5) boxes.push(`<line x1="${150 + i * 140}" y1="115" x2="${170 + i * 140}" y2="115" stroke="#2563eb" stroke-width="2"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 360" role="img" aria-label="${label}">
    <title>${label}</title>
    <desc>Detailed multi-step explanatory architecture diagram showing inputs, transitions, formulas, and checkpoints for ${label}.</desc>
    <rect x="8" y="8" width="904" height="344" rx="16" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="32" y="42" font-size="18" font-weight="700" fill="#0f172a">${label} — Complete Conceptual Flow</text>
    ${boxes.join('\n    ')}
    <rect x="30" y="190" width="860" height="125" rx="12" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="52" y="222" font-size="14" font-weight="600" fill="#1e3a8a">Key Verification Rule &amp; Worked Relation</text>
    <text x="52" y="250" font-size="13" fill="#334155">Each stage builds directly on the prior layer with concrete checks so learners never skip intermediate reasoning.</text>
    <text x="52" y="280" font-size="12" fill="#475569">Legend: Blue border = Core stage · Solid arrow = Sequential flow · Callout = Exam verification checkpoint</text>
  </svg>`;
}

function buildValidCourseFixture(code = 'ISL202') {
  const midtermWeeks = [1, 2, 3, 4, 5, 6, 7, 8].map(w => ({
    week: w,
    title: `Midterm Week ${w} Core Unit`,
    lectureRange: `Lectures ${(w - 1) * 2 + 1}-${w * 2}`,
    phaseId: w <= 3 ? 1 : (w <= 6 ? 2 : 3),
    goals: [`Understand foundational topic ${w}`, `Solve practice questions for week ${w}`],
    checkpoint: `Complete 20 MCQs and 5 subjective reviews for Week ${w}.`
  }));
  const finalWeeks = [9, 10, 11, 12, 13, 14, 15, 16].map(w => ({
    week: w,
    title: `Final Week ${w} Core Unit`,
    lectureRange: `Lectures ${(w - 1) * 2 + 1}-${w * 2}`,
    phaseId: w <= 12 ? 4 : 5,
    goals: [`Master advanced final topic ${w}`, `Review past-paper essay points for week ${w}`],
    checkpoint: `Complete Final Phase check for Week ${w}.`
  }));

  const phases = [1, 2, 3, 4, 5].map(pid => ({
    id: pid,
    term: pid <= 3 ? 'midterm' : 'final',
    title: `Phase ${pid}: Core Islamic Concept Group ${pid}`,
    lectureRange: `Lectures ${(pid - 1) * 6 + 1}-${pid * 6}`,
    foundation: {
      title: `Before You Start Phase ${pid}`,
      plainBase: `Think of Phase ${pid} as building a clear foundation before studying detailed primary texts and principles.`,
      prerequisiteTerms: [{ term: `Term ${pid}`, meaning: `Plain-language explanation of foundational concept ${pid}.` }]
    },
    sections: [1, 2].map(s => ({
      topicId: `p${pid}_t${s}`,
      topicOrder: s,
      heading: `Topic ${pid}.${s}: Structured Principle`,
      foundationNote: `Start with a simple everyday anchor for topic ${pid}.${s} before moving into formal terminology.`,
      explanation: `In topic ${pid}.${s}, every core idea is explained step-by-step with clear context and zero unexplained acronyms so any student can follow smoothly.`,
      termsUsed: [{ abbr: `T${pid}${s}`, full: `Concept Term ${pid}.${s}`, plainMeaning: `Simple meaning of concept ${pid}.${s}.` }],
      keyPoints: [`Primary takeaway 1 for ${pid}.${s}`, `Primary takeaway 2 for ${pid}.${s}`],
      workedExample: {
        problem: `Explain how Principle ${pid}.${s} applies in a real exam scenario.`,
        steps: [
          `Identify the core principle tested in Topic ${pid}.${s}.`,
          `Connect it to the primary textual evidence and moral rationale.`,
          `State the direct practical outcome clearly.`
        ],
        answer: `Therefore, Principle ${pid}.${s} establishes balanced conduct backed by clear evidence.`
      },
      visual: {
        type: 'svg',
        caption: `Figure ${pid}.${s}: Complete conceptual roadmap for Topic ${pid}.${s}`,
        alt: `Structured diagram illustrating Topic ${pid}.${s}`,
        content: makeRichSvg(`Topic ${pid}.${s}`)
      },
      examFocus: {
        testedRule: `Examiners frequently compare the primary elements of Topic ${pid}.${s}.`,
        commonMistake: `Students often state a definition without giving its practical implication.`
      }
    }))
  }));

  const mcqs = [];
  for (let pid = 1; pid <= 5; pid++) {
    for (let i = 1; i <= 20; i++) {
      const aIdx = (i - 1) % 4;
      const opts = [
        `Accurate foundational principle ${pid}.${i}`,
        `Unrelated secondary claim ${pid}.${i}`,
        `Incomplete summary ${pid}.${i}`,
        `Opposite incorrect statement ${pid}.${i}`
      ];
      if (aIdx !== 0) {
        const tmp = opts[0];
        opts[0] = opts[aIdx];
        opts[aIdx] = tmp;
      }
      mcqs.push({
        id: `${code}-P${pid}-Q${i}`,
        term: pid <= 3 ? 'midterm' : 'final',
        phase: pid,
        topic: `Topic ${pid}.${i <= 10 ? 1 : 2}`,
        topicOrder: i,
        questionType: 'conceptual',
        q: `In Phase ${pid}, which statement accurately describes principle ${i} of Islamic Studies?`,
        o: opts,
        a: aIdx,
        e: `Principle ${pid}.${i} is anchored directly in the primary syllabus framework, ensuring balanced faith and practical ethics without ambiguity.`
      });
    }
  }

  const subjectives = [];
  for (let pid = 1; pid <= 5; pid++) {
    for (let i = 1; i <= 5; i++) {
      subjectives.push({
        id: `${code}-P${pid}-S${i}`,
        term: pid <= 3 ? 'midterm' : 'final',
        phase: pid,
        topic: `Topic ${pid}.${i <= 3 ? 1 : 2}`,
        topicOrder: i,
        questionType: 'conceptual',
        marks: i % 2 === 0 ? 5 : 3,
        q: `Explain the significance and practical application of concept ${pid}.${i} in detail.`,
        formulaOrRule: `Core Principle ${pid}.${i}: Definition -> Primary Evidence -> Practical Application`,
        steps: [
          `Step 1 (Definition): Clearly define concept ${pid}.${i} in precise, student-friendly language.`,
          `Step 2 (Evidence): Cite the core textual basis and contextual significance taught in lectures.`,
          `Step 3 (Application): Demonstrate two concrete ways this principle guides individual and community conduct.`
        ],
        finalAnswer: `In summary, concept ${pid}.${i} connects foundational belief to consistent daily ethics and social responsibility, earning full marks when structured with definition, evidence, and application.`,
        examTip: `Use clear numbered headings in your VU exam sheet to secure all ${i % 2 === 0 ? 5 : 3} marks.`
      });
    }
  }

  const glossary = [];
  for (let i = 1; i <= 25; i++) {
    glossary.push({
      term: `Key Term ${i}`,
      definition: `Clear, beginner-friendly definition of Key Term ${i} in the course syllabus.`,
      phase: ((i - 1) % 5) + 1,
      termScope: i <= 15 ? 'midterm' : 'final'
    });
  }

  return {
    code,
    meta: {
      code,
      title: 'Islamic Studies',
      shortTitle: 'Islamic Studies',
      track: 'allied',
      credits: 2,
      instructor: 'VU Islamic Studies Faculty',
      ocwUrl: 'https://ocw.vu.edu.pk/CourseDetails.aspx?course=ISL202',
      overview: 'Comprehensive Midterm and Final study plan covering Faith, Worship, Ethics, Quranic & Hadith Sciences, and Seerah.',
      midtermLectures: 'Lectures 1-15',
      finalLectures: 'Lectures 16-30',
      sampleMcq: {
        q: 'Which core concept represents mindful God-consciousness that guides ethical restraint?',
        o: ['Taqwa', 'Qiyas', 'Ijma', 'Ghanimah'],
        a: 0,
        e: 'Taqwa means active consciousness of Allah that motivates righteous action and guards against wrongdoing.',
        term: 'midterm',
        topic: 'Faith & Taqwa'
      }
    },
    study_plan: {
      midterm: { label: 'Midterm Examination (Weeks 1-8)', weeks: midtermWeeks },
      final: { label: 'Final Examination (Weeks 9-16)', weeks: finalWeeks }
    },
    modules: { phases },
    mindmap: {
      root: `${code} — Islamic Studies`,
      branches: [1, 2, 3, 4, 5].map(pid => ({
        phaseId: pid,
        term: pid <= 3 ? 'midterm' : 'final',
        label: `Phase ${pid} Core Pillar`,
        children: [1, 2, 3].map(c => ({
          label: `Branch ${pid}.${c}`,
          details: [
            { label: `Detail ${pid}.${c}.1`, keyFact: `Clear factual point ${pid}.${c}.1` },
            { label: `Detail ${pid}.${c}.2`, keyFact: `Clear factual point ${pid}.${c}.2` }
          ]
        }))
      }))
    },
    mcqs,
    subjectives,
    glossary,
    sources: {
      ocwUrl: 'https://ocw.vu.edu.pk/CourseDetails.aspx?course=ISL202',
      handouts: [{ title: 'VU Official ISL202 Handout', url: 'https://ocw.vu.edu.pk/CourseDetails.aspx?course=ISL202' }],
      videoLectures: [
        { range: 'Lectures 1-15', title: 'Midterm Lectures', term: 'midterm', url: 'https://ocw.vu.edu.pk/CourseDetails.aspx?course=ISL202' },
        { range: 'Lectures 16-30', title: 'Final Term Lectures', term: 'final', url: 'https://ocw.vu.edu.pk/CourseDetails.aspx?course=ISL202' }
      ],
      pastPapersNote: 'Verified against official VU handouts and cleaned midterm/final exam themes.'
    }
  };
}

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  PASS:', name);
  } catch (err) {
    console.error('  FAIL:', name, '\n   ->', err.message);
    process.exitCode = 1;
  }
}

console.log('Running TDD Data Integrity Validator Tests...');

test('1. Valid canonical fixture passes with 0 errors', () => {
  const res = validateCourseObject(buildValidCourseFixture('ISL202'));
  assert.strictEqual(res.ok, true, 'Expected ok=true, got errors: ' + res.errors.join(' | '));
});

test('2. Rejects fake boilerplate MCQ explanation', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.mcqs[0].e = 'Correct Answer: Taqwa. — Verified from ISL202 solved past papers.';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /boilerplate|fake explanation/i.test(e)), 'Expected fake explanation error, got: ' + res.errors);
});

test('3. Rejects scraped PDF watermark junk', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.subjectives[0].finalAnswer += ' PREPARED BY AL-JUNAID TECH INSTITUTE';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /watermark|junk/i.test(e)), 'Expected watermark error, got: ' + res.errors);
});

test('4. Rejects cross-subject domain contamination (OSI layer in ISL202)', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.mcqs[3].e = 'This concept operates at the OSI layer inside network routing tables during transmission.';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /domain purity|forbidden/i.test(e)), 'Expected domain purity error, got: ' + res.errors);
});

test('5. Rejects unexplained bare technical abbreviation (DMA without expansion or glossary)', () => {
  const fx = buildValidCourseFixture('CS401');
  fx.meta.code = 'CS401';
  fx.mcqs[0].e = 'Using DMA transfers data straight to memory without pausing the main execution pipeline.';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /abbreviation|DMA/i.test(e)), 'Expected abbreviation error, got: ' + res.errors);
});

test('6. Accepts technical abbreviation when properly expanded inline (Direct Memory Access (DMA))', () => {
  const fx = buildValidCourseFixture('CS401');
  fx.meta.code = 'CS401';
  fx.meta.title = 'Computer Architecture & Assembly Language';
  fx.meta.overview = 'Complete Midterm and Final architecture study covering registers, branching, interrupts, and memory.';
  fx.mcqs[0].e = 'Using Direct Memory Access (DMA) transfers data directly to memory without stalling the processor.';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, true, 'Expected inline expansion to pass, got: ' + res.errors.join(' | '));
});

test('7. Rejects thin subjective answer (<220 chars or <3 steps) & template filler', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.subjectives[0].q = 'Define and explain Taqwa in ISL202';
  fx.subjectives[0].steps = ['Short line'];
  fx.subjectives[0].finalAnswer = 'Too short.';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /template/i.test(e)) && res.errors.some(e => /steps|length|short/i.test(e)), 'Got: ' + res.errors);
});

test('8. Rejects phase with <20 MCQs or <5 Subjectives', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.mcqs = fx.mcqs.filter(m => !(m.phase === 5 && m.topicOrder === 20));
  fx.subjectives = fx.subjectives.filter(s => !(s.phase === 4 && s.topicOrder === 5));
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /Phase 5.*MCQs/i.test(e)) && res.errors.some(e => /Phase 4.*subjectives/i.test(e)), 'Got: ' + res.errors);
});

test('9. Rejects overly simple / stub SVG diagram', () => {
  const fx = buildValidCourseFixture('ISL202');
  fx.modules.phases[0].sections[0].visual.content = '<svg viewBox="0 0 200 100"><rect width="50" height="50"/></svg>';
  const res = validateCourseObject(fx);
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => /SVG/i.test(e)), 'Expected SVG richness error, got: ' + res.errors);
});

console.log(`\nDone: ${passed} tests passed.`);
