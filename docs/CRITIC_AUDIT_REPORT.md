# VU PrepHub — Brutal Third-Party Critic Audit Report

**Audit Date:** 2026-12-08  
**Scope:** All 18 course datasets (`web/courses/*/questions_data.js`, `phase1–5.html`, `phases.html`, `test.html`), public pages (`index.html`, `catalog.html`, `login.html`, `checkout.html`, `courses-meta.js`), and backend security boundaries.

---

## Executive Verdict: Why Patching Fails & From-Scratch Rebuild Is Mandatory

Running automated forensic scans across all 18 live courses uncovered **systemic data corruption, shallow answers, fake explanations, missing exam structure, and exposed static paid files**. Patching UI skins over this foundation would still ship broken learning material.

---

## 1. Content & Question Bank Failures (Hard Counts Verified on Disk)

| Severity | Finding | Verified Evidence Across 18 Courses |
| --- | --- | --- |
| **CRITICAL** | **78% of MCQs Have Fake Boilerplate Explanations** | **1,305 / 1,680 MCQs** only state `"Correct Answer: X. — Verified from <COURSE> solved past papers."` They teach zero reasoning. |
| **CRITICAL** | **58% of Subjectives Are Auto-Generated Template Fillers** | **210 / 364 subjectives** are generic `"Define and explain <Term> in CS101"` prompts with 1-sentence answers. |
| **CRITICAL** | **85% of Subjective & Numerical Answers Are Too Short** | **308 / 364 answers** are `< 160` characters (avg **85 chars in MGT101**, **92 chars in CS401**, **109 chars in CS101**, **121 chars in MTH101**). Only **19 / 364 (5%)** have step-by-step derivations. `MTH101` has **0** worked numerical calculus solutions; `CS401` has only **11** subjectives total. |
| **CRITICAL** | **Raw Scraped PDF Watermarks & Cross-Subject Bleed** | **27 MCQs + 5 Subjectives** contain raw watermarks (`AL-JUNATD TECH INSTITUTE`, `PREPARED BY For any query feel free to ask`, `INSTITUE OF GROUP`, `►`). Example in `CS101`: Q `"Posttest loop structures refer to?"` has an **ENG101 reading-passage question + watermark** pasted as the answer! Another `CS101` Excel formula question has `"PREPARED BY For any query feel free to ask"` as the answer. |
| **HIGH** | **Zero Midterm vs. Final Examination Separation** | **`0 / 1,680` MCQs** carry a `term` (`midterm` / `final`) tag; **`0 / 18` courses** separate Midterm (Weeks 1–8) from Final Term (Weeks 9–16). |
| **HIGH** | **Zero Topic-Sequence Metadata** | **`0 / 1,680` MCQs** carry a `topic` or `topicOrder` tag — students cannot practice questions in proper in-phase topic sequence vs. random order. |
| **HIGH** | **Unexplained Bare Abbreviations Everywhere** | **1,440+ bare acronyms** inside explanations (`DMA`, `RTL`, `SLM`, `MVT`, `RISC`, `FTP`, `DBMS`, `ISR`, etc.) appear without expansion or hover/tap definitions, stranding beginners. |
| **MEDIUM** | **Critically Thin Courses Fail 20-MCQ/Phase Loop** | `ISL202` (25 MCQs), `MTH101` (25), `CS501` (29), `ENG101` (39), `ENG201` (47), `MGT101` (49), `CS610` (59) cannot support even 15–20 MCQs per phase across Midterm & Final. |

---

## 2. Pedagogy & Workspace UX Failures

1. **Disliked Green Foundation Boxes:** Current `.analogy-box` / green sections feel loud, clunky, and unhelpful instead of building a calm, clear base concept before every new topic.
2. **Missing Guided Study Plan Loop:** Students have no clear sequential workflow (`Learn Phase -> 20 Phase MCQs -> 5 Subjective/Numerical Model Answers -> Tick Phase Complete ✓`) separated cleanly from the Mind Map.
3. **Rigid Exam Timer (`25 / 50 / 90 min`):** 25 minutes is too rigid for quick drills; no continuous brightness-style `1–50 min` slider exists (`<input type="range" min="1" max="50">` = `false`).
4. **Homepage & Catalog Clutter:** Homepage still has the unnecessary "VU PrepHub Workspace Preview" tab; `/catalog` dumps raw number strings underneath headings (`5 Phases · 142 MCQs · 11 Subjectives`); fonts and navbar lack calm editorial glassmorphic polish.

---

## 3. Security & Architecture Failures

1. **Hidden Static Links / Public Paid Files:** All 180 course HTML files and all 18 `questions_data.js` answer keys sit inside public Firebase Hosting (`web/courses/*`). Hiding navbar links leaves direct URLs wide open.
2. **Catalog & Login Bypasses:** `web/catalog.html` checks `sessionStorage['vu_ui_session']` and exposes direct course links; `web/login.html` offers `"Open Study Dashboard"` and `"Open Selected Course"` to unpaid accounts; `web/checkout.html` generates fake client-side order references.
3. **Client-Only Auth & Answer Keys:** Answer indices (`a`) and explanations (`e`) are shipped directly to the browser before submission. True security requires stripping answers on the backend and grading exclusively via `gradeExamAttempt`.
4. **JazzCash Scam Exposure (Without Backend):** Any client-side return URL (`pp_ReturnURL`) or client-supplied amount can be trivially forged unless enforced by server-to-server `MWALLET v2.0` + constant-time `HMAC-SHA256` IPN + independent `PaymentInquiry` + atomic `usedTransactions/{pp_TxnRefNo}` replay lock.

---

## 4. Mandatory Quality Gates Enforced by the Rebuild

Every single failure above is converted into a **hard automated build failure** in `pipeline/validate-data.js` and `tests/backend-security.test.js`:
- `>= 20 MCQs per phase` (`>= 100 MCQs/course`) and `>= 5 full step-by-step Subjectives/Numericals per phase` (`>= 25–30/course`), strictly tagged `midterm` vs `final`, `phase`, `topic`, `topicOrder`, and `questionType`.
- `0` fake boilerplate explanations, `0` watermark junk strings, `0` template `"Define and explain"` fillers, `0` subjective answers `< 220` chars or lacking structured steps.
- `0` unexplained bare abbreviations and `0` cross-subject keyword bleed.
- `0` static `questions_data.js` or hidden `/courses/*` routes in public `web/` on production switchover.
