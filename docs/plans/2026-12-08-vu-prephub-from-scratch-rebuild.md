# VU PrepHub — From-Scratch Data-First Architecture, Security & UI Rebuild Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` or `executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild VU PrepHub cleanly from first principles in strict sequence — starting with a brutal critic audit (completed), then (1) verified, domain-pure Midterm + Final course datasets with deep step-by-step subjective/numerical solutions and zero unexplained abbreviations, (2) automated validation & publishing pipeline, (3) strict frontend/backend separation with zero hidden static links, `Jamalullah830`-only owner access, and anti-scam JazzCash verification, and (4) a calm, minimal glassmorphic frontend & clean 4-tab `/workspace` with guided Phase Study Plans (`Learn -> 20 MCQs -> 5 Subjectives -> Tick ✓`), separate Mind Map, and Exam Portal with a `1–50 min` brightness-style timer slider.

**Architecture:** Strictly separate four layers so nothing gets mixed together: read-only local PDFs (`course_catalog_data/`), canonical verified JSON datasets (`data/courses/<CODE>/`), backend security & APIs (`functions/`, `firestore.rules`, `storage.rules`), and public static frontend (`web/`). Public Hosting serves ONLY marketing pages, a public-only catalog (zero internal routes or stat clutter), sequential onboarding/checkout, and an empty `/workspace` shell fetching course modules, mind maps, and server-graded exams exclusively from authenticated backend APIs.

**Tech Stack:** Node.js 20, Python 3 (PDF extraction), JSON Schema + custom purity/abbreviation/anti-junk validator, Firebase Auth, Cloud Firestore, Firebase Storage, Cloud Functions v2 (`asia-south1`, Secret Manager), JazzCash Merchant REST API v2.0 (`MWALLET` + `IPN` + `PaymentInquiry`), Vanilla ES Modules + Glassmorphic CSS (`Fraunces` + `Plus Jakarta Sans` + `IBM Plex Mono`).

**Companion Docs (Kept Cleanly Separate):**
- **Critic Audit Report:** `docs/CRITIC_AUDIT_REPORT.md`
- **Development Architecture Mind Map:** `docs/ARCHITECTURE_MINDMAP.md`
- **JazzCash Security Blueprint:** `docs/JAZZCASH_SECURITY_BLUEPRINT.md`

---

## Global Constraints

1. **Strict Build Order (No Shortcuts):** Critic Audit (done) -> Phase 1 Canonical Data First (`data/courses/`) -> Phase 2 Validation & Pipeline (`pipeline/`) -> Phase 3 Backend Security & JazzCash (`functions/`, `*.rules`) -> Phase 4 Minimal Glassmorphic UI & 4-Tab `/workspace` (`web/`) -> Phase 5 Retire Legacy Static Leaks, Audit & Deploy.
2. **Separate Midterm & Final Examinations Everywhere:** Every course cleanly separates **Midterm Exam** (Phases 1–3, Weeks 1–8) and **Final Exam** (Phases 4–5, Weeks 9–16) across study plans, MCQs, subjective/numerical banks, mind maps, and exam submissions — never lumped together.
3. **Guaranteed Guided Study Plan Loop (`Learn -> 20 MCQs -> 5 Subjectives -> Tick ✓`):** Every single phase (`1..5`) in every one of the 18 courses MUST have:
   - **`>= 20` verified MCQs** (`>= 100` MCQs per course, `0` fake boilerplate explanations, `0` PDF watermarks), each tagged with `{ term, phase, topic, topicOrder, questionType }`.
   - **`>= 5` thorough Subjective & Numerical questions** (`>= 25–30` per course, `0` generic `"Define and explain"` template fillers, `>= 220` chars with structured `steps[]` / `markingPoints[]` / worked formulas).
   - Supports user-selectable ordering: **`In-Phase / By Topic Sequence`** OR **`Random Shuffle`**.
4. **Zero Unexplained Abbreviations & Calm 5-Slot Pedagogy:**
   - Every uncommon abbreviation/acronym MUST be expanded inline on first use per topic/explanation (e.g., `Direct Memory Access (DMA)`, `Straight-Line Method (SLM)`, `Mean Value Theorem (MVT)`) AND defined in `termsUsed` / `glossary.json` for subtle hover/tap `<abbr>` definitions.
   - Replace the disliked green analogy boxes completely with a calm, neutral, professional **5-Slot Teaching Layout** (simple enough for a 10-year-old to follow the logic, styled with serious adult clarity — no childishness, no overly fancy gimmicks):
     1. **Slot 1 — Foundation (`Before You Start`):** Neutral hairline-accented card building the base concept in 2–3 crisp sentences before introducing technical terms.
     2. **Slot 2 — Core Mechanism (`How It Works`):** Balanced explanation (not too long, not cryptic) with every abbreviation expanded on first use.
     3. **Slot 3 — Visual Map (`See How It Connects`):** One clean, properly labeled SVG/image directly below.
     4. **Slot 4 — Worked Example (`Step-by-Step`):** Concrete problem -> steps -> final answer.
     5. **Slot 5 — Exam Focus (`Key Rule & Common Mistake`):** Exactly what VU tests + the #1 trap.
5. **Clean Flat Workspace (No Complex Sitemap; Mind Map & Study Plan Strictly Separate):** Only **4 flat workspace tabs** inside `/workspace`: (1) `Study Plan` (Guided Midterm/Final loop), (2) `Mind Map` (separate 4-level visual tree), (3) `Exam Portal` (Midterm vs Final + By-Topic/Random toggle + continuous **1–50 min brightness-style timer slider** + submission/grading), and (4) `Glossary & Sources`.
6. **Strict Single-Owner & Zero Hidden Links:** Only `Jamalullah830` (`^jamalullah830@`) has owner access. Public `web/` has ZERO hidden `/courses/*` links, ZERO `questions_data.js` files on production Hosting, ZERO Dashboard button when signed out, and ZERO JazzCash secrets in client code.
7. **Authoritative Pricing (Server-Calculated in Paisa):** 1–3 subjects = PKR 400 (`40000` paisa); 4 subjects = PKR 500 (`50000` paisa, 50% off PKR 1,000); extra subjects > 4 = +PKR 200 (`+20000` paisa).
8. **Visual Craft:** `Fraunces` display + `Plus Jakarta Sans` UI/body + `IBM Plex Mono` micro-labels (no Inter/Roboto/Arial), floating glassmorphic navbar, custom editorial images (`hero-editorial.jpg`, `feature-mindmap.jpg`, `feature-mastery.jpg`), minimal homepage with interactive study-path & 1-question explorer (**remove "VU PrepHub Workspace Preview" tab**), clean course names in `/catalog` (no crammed stat strings under headings).
9. **Continuous Local Study Access:** Keep `Jamalullah830`'s local CS401 server (`http://127.0.0.1:8080`) running uninterrupted throughout the rebuild.

---

## Review Focus (Top 6 Failure Modes Pinned With Automated Tests)

1. **Fake Explanations, Watermark Scrapes & Shallow Subjectives (Critic Finding #1–3):** Any MCQ with `"Verified from ... solved past papers"`, any PDF watermark (`AL-JUNA`, `PREPARED BY`, `INSTITUE OF`, `MOAAZ`, `WAQAR`, `►`), any `"Define and explain"` template filler, or any subjective answer `< 220` chars / missing `steps[]` -> **Expected:** `pipeline/validate-data.js` exits non-zero immediately.
2. **Unexplained Abbreviations & Cross-Subject Bleed (Critic Finding #4–7):** Bare acronyms (`DMA`, `SLM`, `MVT`, etc.) without inline expansion or `termsUsed`/`glossary` definition, or foreign keywords (e.g., CS terms in `ISL202`) -> **Expected:** `pipeline/validate-data.js` fails build with exact file/item ID.
3. **Phase Loop Under-Count or Missing Term/Topic Metadata:** Any phase (`1..5`) having `< 20` MCQs or `< 5` Subjectives, or any question missing `term` (`midterm` | `final`), `topic`, or `topicOrder` -> **Expected:** `pipeline/validate-data.js` fails build; topic-order vs random sorting unit test passes deterministically.
4. **Direct URL / Static File Bypass ("Hidden Link" Leak):** Unpaid user requests `/courses/cs401/questions_data.js` or inspects `web/js/public-catalog.js` -> **Expected:** `404` / zero static course data in `web/`; `getExamSession` strips `a` and `e` server-side before submission.
5. **JazzCash Amount Tampering, Return-URL Spoofing & Receipt Replay:** Fake IPN POST, tampered `pp_Amount`, spoofed `?pp_ResponseCode=000`, or replayed `pp_TxnRefNo` -> **Expected:** Rejected by constant-time `verifySecureHash`, rejected by exact `amountPaisa` match, verified independently via `inquireTransactionStatus`, and blocked by atomic `usedTransactions/{txnRefNo}` create transaction.
6. **Non-Owner Account Bypass via `/catalog`, `/login`, or `/workspace`:** Unpaid student (`student@vu.edu.pk` or `jamalullah813@...`) attempts to open workspace -> **Expected:** Zero workspace links in `/catalog`, sequential enrollment lock in `/login` -> `/checkout`, and `403` / locked gate in `/workspace` with zero study data fetched.

---

## Phase 1: Course Data & Pedagogy Foundation First (`data/courses/`)

### Task 1.1: Strict Course Schemas, Purity/Abbreviation/Anti-Junk Rules & Automated Validator

**Files:**
- Create: `data/schema/course.schema.json`
- Create: `data/schema/domain-purity-rules.json`
- Create: `pipeline/validate-data.js`
- Test: `tests/data-integrity.test.js`

**Interfaces:**
- Produces: `validateCourseDir(courseCode: string) -> { ok: boolean, errors: string[], stats: CourseStats }` and CLI `node pipeline/validate-data.js [--course=CODE]`.

- [ ] **Step 1: Define `data/schema/course.schema.json` and `data/schema/domain-purity-rules.json`**
  Exact schemas for all 8 files per course:
  - `meta.json`: `{ code, title, shortTitle, track, credits, instructor, ocwUrl, overview, midtermLectures, finalLectures, sampleMcq }`.
  - `study_plan.json`: `{ midterm: { label, weeks: [{ week: 1..8, title, lectureRange, phaseId: 1..3, goals: string[], checkpoint }] }, final: { label, weeks: [{ week: 9..16, title, lectureRange, phaseId: 4..5, goals: string[], checkpoint }] } }`.
  - `modules.json`: `{ phases: [{ id: 1..5, term: "midterm"|"final", title, lectureRange, foundation: { title, plainBase, prerequisiteTerms: [{ term, meaning }] }, sections: [{ topicId, topicOrder, heading, foundationNote, explanation, termsUsed: [{ abbr, full, plainMeaning }], keyPoints: string[], workedExample: { problem, steps: string[], answer }, visual: { type: "svg"|"image", caption, alt, content }, examFocus: { testedRule, commonMistake } }] }] }`.
  - `mindmap.json`: `{ root, branches: [{ phaseId: 1..5, term: "midterm"|"final", label, children: [{ label, details: [{ label, keyFact }] }] }] }`.
  - `mcqs.json`: `[{ id, term: "midterm"|"final", phase: 1..5, topic: string, topicOrder: number, questionType: "conceptual"|"numerical"|"code"|"scenario", q, o: [4 strings], a: 0..3, e: string (45–340 chars, genuine teaching explanation, every uncommon abbreviation expanded) }]`.
  - `subjectives.json`: `[{ id, term: "midterm"|"final", phase: 1..5, topic: string, topicOrder: number, questionType: "conceptual"|"numerical"|"code"|"derivation", marks: 3|5, q, given?: string, formulaOrRule?: string, steps: string[] (>= 3 steps), finalAnswer: string, examTip: string }]` (combined structured answer >= 220 chars).
  - `glossary.json`: `[{ term, abbr?: string, definition, phase: 1..5, termScope: "midterm"|"final" }]`.
  - `sources.json`: `{ ocwUrl, handouts: [{ title, url }], videoLectures: [{ range, title, term: "midterm"|"final", url }], pastPapersNote }`.
- [ ] **Step 2: Write failing unit tests in `tests/data-integrity.test.js`**
  Pin Review Focus #1, #2, #3: validator MUST reject (a) fake `"Verified from ... solved past papers"` explanation, (b) watermark junk `"PREPARED BY"` / `"AL-JUNATD"`, (c) generic `"Define and explain"` subjective filler or `< 220` chars / `< 3` steps, (d) cross-subject keyword (`"OSI layer"` in `ISL202`), (e) unexplained bare abbreviation (`"DMA"` with no inline expansion and no `termsUsed`/`glossary` entry), (f) `< 20` MCQs or `< 5` Subjectives in any phase `1..5`, and (g) missing `term` or `topicOrder`.
- [ ] **Step 3: Run test to verify failure**
  Run: `node tests/data-integrity.test.js` -> Expected: FAIL (`Cannot find module '../pipeline/validate-data.js'`).
- [ ] **Step 4: Implement `pipeline/validate-data.js`**
- [ ] **Step 5: Run test to verify PASS & commit**
  Run: `node tests/data-integrity.test.js` -> Expected: `7/7 PASS`. Commit `"feat(data): add strict full-term schemas, anti-junk, abbreviation, and purity validator"`.

---

### Task 1.2: Raw Handout & Past-Paper Extractor + Official Final-Term Syllabus Completion

**Files:**
- Create: `pipeline/extract-raw-pdfs.py`
- Modify: `course_catalog_data/ocw_official_modules.json` (add verified official `ISL202` Lectures 1–30 outline)
- Modify: `.gitignore` (ignore `data/raw_extracts/`)

**Interfaces:**
- Consumes: `course_catalog_data/<CODE>/{handout,midterm,final}/*.pdf`
- Produces: Clean text outlines (`Lectures 1–45` / `1–30`) and watermark-stripped past-paper question pools inside `data/raw_extracts/<CODE>/` for accurate authoring.

- [ ] **Step 1: Implement `pipeline/extract-raw-pdfs.py` (with automated watermark line stripping)**
- [ ] **Step 2: Verify official Midterm (Lectures 1–22 / 1–15) and Final (Lectures 23–45 / 16–30) outlines for all 18 courses (including `ISL202`, `MTH101`, `PAK301`)**
- [ ] **Step 3: Run extraction summary & commit**
  Run: `python pipeline/extract-raw-pdfs.py --summary` -> Expected: `18/18 courses extracted`. Commit `"feat(pipeline): add watermark-stripping PDF handout and past-paper extractor"`.

---

### Task 1.3: Build Canonical Full-Term Datasets — Priority Batch A (`ISL202`, `MTH101`, `MGT101`)

**Files:**
- Create: `data/courses/isl202/*.json` (8 files)
- Create: `data/courses/mth101/*.json` (8 files)
- Create: `data/courses/mgt101/*.json` (8 files)

**Exact Per-Course Requirements:**
- **5 Phases cleanly split into Midterm (Phases 1–3, Weeks 1–8) & Final Exam (Phases 4–5, Weeks 9–16).**
- **`>= 100` MCQs each (`>= 20` per phase, every single explanation genuine, zero boilerplate, every abbreviation expanded).**
- **`>= 30` deep Subjective & Numerical Q&As each (`>= 5` per phase, full `Given -> Formula/Rule -> Step-by-Step -> Final Answer -> Exam Tip`).**
- **Calm 5-Slot Modules + Domain-Specific SVG Diagrams** (e.g., `ISL202`: Five Pillars matrix, Hadith authenticity chain, Makki/Madani Seerah timeline; `MTH101`: Limit/Continuity plot, Tangent vs Derivative curve, Riemann Integral shaded region, Series convergence flow; `MGT101`: Accounting Cycle flow, Debit/Credit T-Account rules, Bank Reconciliation bridge, SLM vs Reducing Balance depreciation chart).

- [ ] **Step 1: Author & validate `ISL202`** (`node pipeline/validate-data.js --course=ISL202` -> `PASS, 0 errors`)
- [ ] **Step 2: Author & validate `MTH101`** (`node pipeline/validate-data.js --course=MTH101` -> `PASS, 0 errors`)
- [ ] **Step 3: Author & validate `MGT101`** (`node pipeline/validate-data.js --course=MGT101` -> `PASS, 0 errors`)
- [ ] **Step 4: Commit Batch A** (`"feat(data): build full-term datasets, 100+ MCQs, 30+ worked subjectives, and visuals for ISL202, MTH101, MGT101"`).

---

### Task 1.4: Build Canonical Full-Term Datasets — Priority Batch B (`CS401`, `CS501`, `ENG101`, `ENG201`, `CS610`, `PAK301`)

**Files:**
- Create: `data/courses/{cs401,cs501,eng101,eng201,cs610,pak301}/*.json` (48 files)

- [ ] **Step 1: Build & validate `CS401`** (preserve/clean all 142+ MCQs with real explanations & expanded register abbreviations like `CS`, `IP`, `SP`, `BP`, `ISR`, `IVT`, `TSR`; boost Subjectives `11 -> 30+` full worked 8088 Assembly & memory-addressing solutions; separate Midterm Phases 1–3 vs Final Phases 4–5).
- [ ] **Step 2: Build & validate `CS501`** (`>= 100` MCQs, `>= 30` worked CPI/Amdahl/Cache/Pipeline numericals & RTL derivations, 5-stage pipeline & cache mapping SVGs).
- [ ] **Step 3: Build & validate `ENG101` & `ENG201`** (`>= 100` MCQs each, `>= 30` structured writing/comprehension/report-drafting model answers each, reading strategy & 7 C's / Business Letter diagrams).
- [ ] **Step 4: Build & validate `CS610` & `PAK301`** (`>= 100` MCQs each, `>= 30` worked IPv4 subnetting/routing numericals for `CS610` & structured constitutional/historical model answers for `PAK301`, full Midterm + Final separation).
- [ ] **Step 5: Run validation gate & commit**
  Run: `node pipeline/validate-data.js --course=CS401,CS501,ENG101,ENG201,CS610,PAK301` -> Expected: `6/6 PASS, 0 errors`. Commit `"feat(data): build full-term datasets for CS401, CS501, ENG101, ENG201, CS610, PAK301"`.

---

### Task 1.5: Build Canonical Full-Term Datasets — Core Batch C (`CS601`, `CS101`, `CS201`, `CS301`, `CS302`, `CS304`, `CS403`, `CS411`, `CS604`)

**Files:**
- Create: `data/courses/{cs601,cs101,cs201,cs301,cs302,cs304,cs403,cs411,cs604}/*.json` (72 files)

- [ ] **Step 1: Rebuild & clean every single one of these 9 courses from scratch into the exact 8-file schema**
  - Strip ALL 100% of fake `"Verified from solved past papers"` explanations and replace with real, clear conceptual explanations expanding every uncommon abbreviation!
  - Strip ALL 27 watermark MCQs and ALL 5 watermark/cross-contaminated Subjectives (e.g., the ENG101 answer inside CS101!).
  - Upgrade EVERY course's Subjectives/Numericals to `>= 30` full step-by-step worked answers (e.g., `CS601` Shannon/Nyquist/CRC numericals, `CS302` K-Map/Boolean/Flip-Flop derivations, `CS201`/`CS304` C++ code traces, `CS301` BST/AVL/Heap traces, `CS403` SQL/Normalization worked examples, `CS604` CPU Scheduling Gantt/Banker's Algorithm numericals, `CS411` WPF/Async code answers).
  - Separate Midterm (Phases 1–3, Weeks 1–8) vs Final Exam (Phases 4–5, Weeks 9–16) cleanly in every course, ensuring `>= 20` MCQs and `>= 5` Subjectives in every phase.
- [ ] **Step 2: Run full 18-course validation gate**
  Run: `node pipeline/validate-data.js`
  Expected: `18/18 COURSES PASS | Total MCQs >= 2,100 | Total Subjs >= 540 | Every Phase >= 20 MCQs & >= 5 Subjs | FakeExp: 0 | Watermarks: 0 | BareAbbr: 0 | PurityErrors: 0`.
- [ ] **Step 3: Commit Batch C**
  Commit `"feat(data): complete validated full-term datasets across all 18 VU courses"`.

---

## Phase 2: Data Publishing & Local Mirror Pipeline (`pipeline/`)

### Task 2.1: Public-Only Catalog Generator (`pipeline/build-public-catalog.js`)

**Files:**
- Create: `pipeline/build-public-catalog.js`
- Create: `web/js/public-catalog.js`

- [ ] **Step 1: Implement `pipeline/build-public-catalog.js`**
  Emits ONLY `{ code, title, track, credits, instructor, overview, midtermTopics, finalTopics, sampleMcq }` — ZERO `/courses/*` URLs, ZERO `/dashboard` links, ZERO raw stat strings under headings, ZERO paid exam banks.
- [ ] **Step 2: Run generator, assert 0 leaked paths, and commit**
  Commit `"feat(pipeline): generate public-only course catalog with zero private routes"`.

---

### Task 2.2: Firestore Seeder & Local Authenticated API Mirror (`pipeline/seed-firestore.js`, `pipeline/dev-api-server.js`)

**Files:**
- Create: `pipeline/seed-firestore.js`
- Create: `pipeline/dev-api-server.js`

- [ ] **Step 1: Implement `pipeline/seed-firestore.js` with `--dry-run` Firestore document size check (< 1 MiB/doc)**
- [ ] **Step 2: Implement `pipeline/dev-api-server.js` (loopback `127.0.0.1:8080` ONLY)**
  Exposes the exact same API contract as Cloud Functions (`checkStudentAccess`, `getStudentDashboard`, `getCourseOverview`, `getCourseModule`, `getCourseMindmap`, `getPhasePractice`, `getExamSession`, `gradeExamAttempt`) reading directly from `data/courses/<CODE>/`, including `term` (`midterm` | `final`), `order` (`topic` | `random`), answer stripping on `getExamSession`, and server-style grading.
- [ ] **Step 3: Run dry-run + local API smoke tests and commit**
  Commit `"feat(pipeline): add Firestore ingestion pipeline and local dev API mirror"`.

---

## Phase 3: Backend Security, Frontend/Backend Separation & Anti-Scam JazzCash Engine

### Task 3.1: Auth Guard, Firestore/Storage Rules & Authenticated Content/Exam APIs

**Files:**
- Create: `functions/auth-guard.js`
- Create: `functions/content-api.js`
- Verify/Refine: `firestore.rules`, `storage.rules`, `functions/jazzcash.js`, `functions/index.js`
- Test: `tests/backend-security.test.js`

**Interfaces:**
- `auth-guard.js`: `isOwnerAuth(auth)`, `requireCourseAccess(db, auth, courseCode)`.
- `content-api.js`:
  - `getStudentDashboard()` -> `{ role, email, entitledCourses, progress }`
  - `getCourseOverview({ courseCode })` -> `{ meta, studyPlan, sources, glossary }`
  - `getCourseModule({ courseCode, phaseId })` -> `{ phase }` (5-slot cards + visuals)
  - `getCourseMindmap({ courseCode })` -> `{ mindmap }` (separate from study plan)
  - `getPhasePractice({ courseCode, phaseId, order: "topic"|"random" })` -> `{ mcqs: [20 items, stripped of a/e], subjectives: [5 worked items with full steps] }`
  - `getExamSession({ courseCode, term: "midterm"|"final", order: "topic"|"random", phaseId?, count? })` -> `{ sessionId, questions: [stripped of a/e] }`
  - `gradeExamAttempt({ courseCode, answers })` -> `{ score, total, byTopic, review: [{ id, ok, correctIndex, explanation }] }`
- `jazzcash.js` + `index.js`: `jazzcashInitiateMWallet`, `jazzcashCallback` (IPN), `jazzcashVerifyStatus` (`PaymentInquiry`), `checkStudentAccess`, `verifyEnrollment`, `claimDeviceSession`.

- [ ] **Step 1: Write comprehensive security test suite `tests/backend-security.test.js`**
  Pins Review Focus #4, #5, #6: owner match (`jamalullah830@` passes, `jamalullah813@` rejected), unpaid/unverified/expired student rejected, `getExamSession` strips `a` & `e`, topic-order vs random sorting deterministic, JazzCash HMAC-SHA256 valid + tampered amount rejected + constant-time verify + mobile/CNIC normalization + server pricing in paisa (`40000`/`50000`/`+20000`) + zero secret/private path leaks in `web/`.
- [ ] **Step 2: Implement `functions/auth-guard.js`, `functions/content-api.js`, and wire into `functions/index.js`**
- [ ] **Step 3: Run syntax & full security test suite and commit**
  Run: `node --check functions/auth-guard.js; if ($?) { node --check functions/content-api.js }; if ($?) { node --check functions/jazzcash.js }; if ($?) { node --check functions/index.js }; if ($?) { node tests/backend-security.test.js }` -> Expected: ALL PASS.
  Commit `"feat(backend): add authenticated content/exam APIs, auth-guard, and JazzCash security tests"`.

---

## Phase 4: Minimal Glassmorphic Visual Redesign & Clean 4-Tab Workspace (`web/`)

### Task 4.1: Calm, Professional Glassmorphic Design System (`web/css/`)

**Files:**
- Create: `web/css/design-tokens.css`
- Create: `web/css/public.css`
- Create: `web/css/workspace.css`

**Exact UI/Pedagogy Styling Rules:**
- **Typography:** `Fraunces` display + `Plus Jakarta Sans` UI/body + `IBM Plex Mono` codes/micro-labels (NO Inter/Roboto/Arial).
- **Glassmorphism (Restrained & Professional):** Floating frosted navbar, clean glass cards with subtle hairline borders — zero loud gradients, zero overly fancy animations, zero childish styling.
- **Calm 5-Slot Topic Cards (Replaces Old Green Box):** Neutral slate/ice hairline-accented `Before You Start` foundation card -> crisp `How It Works` prose with dotted-underline `<abbr class="term-def">` hover/tap popovers -> clean bordered `Visual Map` -> structured `Worked Example` card -> muted amber/navy `Exam Focus` footer.
- **Brightness-Style Timer Slider (`1–50 min`):** Custom sleek horizontal range control (`.vu-time-slider`) with live filled progress track, smooth thumb, crisp numeric badge (`1 min` to `50 min`), and optional `Untimed` toggle.

- [ ] **Step 1: Write `web/css/design-tokens.css`, `web/css/public.css`, and `web/css/workspace.css`**
- [ ] **Step 2: Commit** (`"feat(ui): build calm Fraunces + Plus Jakarta Sans glassmorphic and 5-slot pedagogy styles"`).

---

### Task 4.2: Minimal Homepage, Clean Catalog, Split Glass Sign-In & JazzCash Checkout

**Files:**
- Create: `web/js/public-chrome.js`, `web/js/firebase-client.js`
- Rewrite: `web/index.html`, `web/catalog.html`, `web/pricing.html`, `web/login.html`, `web/checkout.html`

- [ ] **Step 1: Build `web/js/public-chrome.js` & `web/js/firebase-client.js`** (floating glass navbar with ZERO Dashboard button when signed out; clean Auth + API transport).
- [ ] **Step 2: Rewrite `web/index.html`**
  Minimal editorial hero + `hero-editorial.jpg`, **remove "VU PrepHub Workspace Preview" tab completely**, add interactive **Explore a VU Study Path** widget (pick subject -> toggle Midterm vs Final Weeks -> test 1 real sample MCQ live), showcase `feature-mindmap.jpg` & `feature-mastery.jpg`, calm FAQ.
- [ ] **Step 3: Rewrite `web/catalog.html` & `web/pricing.html`**
  `/catalog` displays clean professional course names, codes, tracks, credits, and concise Midterm/Final scope — **ZERO raw stat clutter under headings, ZERO hidden `/courses/*` or `/dashboard` links!**
- [ ] **Step 4: Rewrite `web/login.html` & `web/checkout.html`**
  Split glassmorphic Sign-In & 3-Step Sequential Enrollment (`Jamalullah830` -> `/workspace`; all other accounts -> strict `Verify Email -> Courses -> Pricing -> JazzCash MPIN Checkout -> Server Verification`).
- [ ] **Step 5: Commit** (`"feat(ui): rebuild minimal homepage, clean catalog, split sign-in, and JazzCash checkout"`).

---

### Task 4.3: Clean 4-Tab Authenticated Student Workspace (`web/workspace.html`, `web/js/workspace-app.js`)

**Files:**
- Create: `web/workspace.html`, `web/js/workspace-app.js`
- Update: `web/dashboard.html` (clean redirect to `/workspace`)

**Exact 4-Tab Behavior (Zero Sitemap Bloat, Mind Map & Study Plan Completely Separate):**
- **Topbar:** Course Switcher (entitled courses, instant switch with zero page reload or auth flash) + **Midterm / Final Term Switcher** + Light/Dark toggle + Account badge.
- **Tab 1 — `Study Plan` (Guided Phase Mastery Loop):**
  - Shows Midterm Phases (`1–3`, Weeks `1–8`) OR Final Phases (`4–5`, Weeks `9–16`) depending on active Term toggle.
  - Inside each phase, 3 crystal-clear sequential steps + mastery tick:
    1. **Learn Concepts:** Clean 5-Slot cards (`Before You Start` -> `How It Works` with tap/hover abbreviation tooltips -> `Visual Map` -> `Worked Example` -> `Exam Focus`).
    2. **20-MCQ Phase Check:** Interactive 20-question quiz with **`By Topic Sequence`** / **`Random Shuffle`** toggle -> submits to `gradeExamAttempt` -> shows score + full teaching explanations.
    3. **5 Subjective & Numerical Model Questions:** Shows 5 real VU-style short/long/numerical questions with expandable **Step-by-Step Model Answers** (`Given -> Formula/Rule -> Steps -> Final Answer -> Exam Tip`) so the student understands exact exam framing & grading.
    4. **Tick Phase Complete (`✓`):** Persists completion checkmark per course/term/phase!
- **Tab 2 — `Mind Map` (Completely Separate):** Uncluttered 4-level NotebookLM-style interactive concept tree (`Midterm` / `Final` / `Full Course` filter, smooth zoom/fit `>= 0.20`, zero CSS transition lag).
- **Tab 3 — `Exam Portal` (Dedicated Exam Submission):**
  - Clean **`Midterm Exam`** vs **`Final Exam`** mode selector.
  - Clean **`By Topic / In-Phase Sequence`** vs **`Random Exam Order`** selector (+ optional phase filter).
  - **Brightness-Style Continuous Timer Bar (`1 min` to `50 min`):** Smooth range slider (`min="1" max="50"`) with live visual fill + minute readout + optional `Untimed` toggle.
  - Real `Submit Exam` button -> server-graded result breakdown by topic + full conceptual review + separate Subjective/Numerical practice mode.
- **Tab 4 — `Glossary & Sources`:** Searchable course abbreviation/term dictionary + verified official VU OCW lectures & handout links.

- [ ] **Step 1: Build `web/workspace.html`, `web/js/workspace-app.js`, and redirect `web/dashboard.html`**
- [ ] **Step 2: Smoke-test all 4 tabs locally on `http://127.0.0.1:8080/workspace` across `CS401`, `ISL202`, `MTH101`, `MGT101`**
- [ ] **Step 3: Commit** (`"feat(workspace): build clean 4-tab authenticated workspace with guided study loop and 1-50m timer slider"`).

---

## Phase 5: Retire Legacy Static Leaks, Full Audit & Live Deployment

### Task 5.1: Remove Legacy Static Paid Files, Audit Everything & Deploy

- [ ] **Step 1: Retire legacy static `web/courses/*` files & old duplicated assets** (per user's chosen timing) and update `firebase.json`, `web/sitemap.xml`, `web/robots.txt`.
- [ ] **Step 2: Run ALL automated verification gates:**
  - `node pipeline/validate-data.js` (`18/18 PASS`, `0` fake explanations, `0` watermarks, `0` bare abbreviations, `>= 20` MCQs & `>= 5` Subjectives per phase)
  - `node tests/data-integrity.test.js` (`PASS`)
  - `node tests/backend-security.test.js` (`PASS`)
  - `node --check` on every `.js` file across `web/js/`, `pipeline/`, `functions/` (`0` errors)
  - Public leak scan confirming `0` `/courses/` links or `questions_data.js` in `web/`.
- [ ] **Step 3: Full Third-Party Critic Browser Verification (`/browser`, `Model: "flash"`, Desktop `1440×900` & Mobile `390×844`):**
  - Verify local `http://127.0.0.1:8080` across `/`, `/catalog`, `/login`, `/checkout`, and `/workspace` (`CS401`, `ISL202`, `MTH101`, `MGT101`: Midterm vs Final toggle, 5-Slot cards with hover/tap abbreviation definitions, 20-MCQ phase check + 5 worked Subjectives + phase tick, separate Mind Map, Exam Portal `1–50 min` slider + Topic-Sequence vs Random toggle).
  - Deploy Hosting (`npx firebase-tools deploy --only hosting --project vu-prephub`) and verify live `https://vu-prephub.web.app` (clean public UI, non-owner strictly locked out, `0` console/network errors, `404` on legacy static course paths).
- [ ] **Step 4: Commit & push cleanly to `origin/main`**, and deliver exact 3-command Firebase Blaze + `seed-firestore.js` + JazzCash secret activation runbook.
