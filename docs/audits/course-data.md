# Course data audit

10 December 2026

## Coverage

| Check | Result |
| --- | --- |
| Course data | 18 packages, 90 phases, 288 planner weeks, 194 section diagrams, 90 mind-map branches |
| Guided lessons | 19 in midterm, covering all 18 courses. Each maps to its intended course, term, phase and planner section. All 36 mapped MCQ IDs resolve to the intended course and term. |
| Assessment structure | 2,270 MCQs, including 1,362 midterm and 908 final, and 540 written questions. All 2,810 IDs are distinct and each MCQ has distinct options after normalization. |
| Guide evidence | 19 cited records resolve to readable local PDF pages. I located matching topic text in the cited pages for each guide. The source check verifies local file access, page range and extractable text, and emits a SHA-256 fingerprint for each cited file. |
| Local PDF inventory | 786 files, 690 unique hashes, 68 duplicate groups and 96 redundant copies across the course catalog and standalone archive. |

The audit scanned the full structured dataset and hashed all local PDFs in those two trees. I reviewed the guided lessons' examples, recall exercises and mapped questions, checked selected source covers and recalculated worked examples where the arithmetic or answer was in doubt. The remaining legacy explanations and banks still need claim-by-claim review against the handouts.

## Findings that affect teaching and assessment

| Priority | Finding | Evidence and action |
| --- | --- | --- |
| High | Midterm and final coverage need stronger source mapping | ENG201's official course calendar places the midterm after lecture 20, a local student final compilation starts at lecture 23, and the planner puts the split after lecture 30. The applicable offering's split remains unresolved. MTH101 and PAK301 have no PDFs in their local final-term folders. Confirm the offering and term scope before treating exam allocations or topic frequency as verified. [Past-paper source check](../plans/past-paper-source-check.md) · [ENG201 planner](../../data/courses/eng201/study_plan.json) |
| High | New guide coverage ends at the midterm | Each course has a sourced midterm guide and CS401 has two. There are zero sourced final guides in this format. Continue in official lecture order with coverage tracked by course, term and objective. [Course packages](../../data/courses) |
| High | The practice bank lacks item-level evidence | All 2,810 questions lack structured source or reference fields. Course-level notes describe alignment, and all 18 course source lists use course landing pages for their handout links. Add a source type and an exact handout, lecture/page or verified paper-pattern record where available. Retain the distinction between original practice and attributed exam material. [Course schema](../../data/schema) · [Example course sources](../../data/courses/eng201/sources.json) |
| Medium | Raw MCQs contain answer cues | In 610 MCQs across seven courses, only the keyed option uses Markdown bold. In 130, only the keyed option uses inline code. In 1,254, the keyed answer is more than 1.8 times the length of the longest distractor after removing markup delimiters, which identifies items for review. Some choices include their own proof, such as the Hamming parity-bit inequality in CS601. Inspect semantic cues even when display formatting is made consistent. [CS601 bank](../../data/courses/cs601/mcqs.json) |
| Medium | Schema and practice records disagree | The bank uses `trace` on 109 MCQs and 80 written questions outside the published enum. Seventy-three written questions exceed or fall outside the declared 3/5-mark set, with 27 at four marks, 38 at six and eight at seven. Decide how the exam modes handle variable marks and align the schema with the accepted range. [Course schema](../../data/schema) |
| Medium | A glossary abbreviation has multiple valid expansions | CS601 uses `STP` for Shielded Twisted Pair in midterm and Spanning Tree Protocol in final. A dictionary keyed by abbreviation alone can give the second definition in the first context. Use the section or term when resolving inline definitions. [CS601 glossary](../../data/courses/cs601/glossary.json) |

## Corrected in the course packages

- **CS610** — Corrected the CRC worked example. Data `10110` with generator `1011` has remainder `000` and codeword `10110000`. Updated its diagram and explanation to describe detectable bursts by length and interpret a zero remainder as no error detected. Separated the literal-prefix byte-stuffing practice from the handout's `ESC x`, `ESC y` and `ESC z` convention on PDF page 17. [Module](../../data/courses/cs610/modules.json) · [MCQs](../../data/courses/cs610/mcqs.json) · [Written practice](../../data/courses/cs610/subjectives.json)
- **CS601** — Corrected the CRC trace for `110101` with generator `1011` to remainder `111` and codeword `110101111`. Replaced a contradictory written trace for `110010` with the actual division windows and clarified the parity and CRC detection guarantees. Fixed PPP octet-stuffing examples so the reserved byte is transformed with XOR `0x20` after the escape prefix. [Module](../../data/courses/cs601/modules.json) · [MCQs](../../data/courses/cs601/mcqs.json) · [Written practice](../../data/courses/cs601/subjectives.json) · [RFC 1662 §4.2](https://www.rfc-editor.org/rfc/rfc1662#section-4.2)
- **CS604** — Changed the process-state answer to **Ready** and identified the ready queue as the place a runnable process waits. Reconciled the Optimal page-replacement trace with nine faults on the given reference string. [MCQs](../../data/courses/cs604/mcqs.json) · [Written practice](../../data/courses/cs604/subjectives.json)
- **CS501** — Replaced the contradictory Booth multiplication steps with a five-cycle trace that yields `1110110010`, or −78 in signed 10-bit representation. [Module](../../data/courses/cs501/modules.json)
- **CS302** — Corrected the flip-flop reasoning and verified the cycle among the four unused counter states. The revised explanation distinguishes reset initialization from recovery when the circuit later reaches an unused state. [Written practice](../../data/courses/cs302/subjectives.json)
- **ENG201** — Updated the bank count from 115 to 125 MCQs plus 30 written questions and recorded the term-boundary conflict in the source notes. [Sources](../../data/courses/eng201/sources.json)

## Local source curation

The course catalog contains 758 PDFs, including 87 in `handout` folders. It has 678 unique files, 55 duplicate groups, and 12 groups that span different course folders. Sixteen of the standalone CS601 archive's 28 PDFs share hashes with files in the catalog across 15 groups. Hashes only match byte-identical documents, so a separate content comparison is needed for rescans and repackaged compilations.

| Filed under | Cover or opening page shows | Example files |
| --- | --- | --- |
| CS101 | CS201 handout and CS201 short notes | `CS101_vu_highlighted_1hs_Goz7.pdf`, `CS101_vuanswer_extra_1_yx5Rt1.pdf` |
| CS301 | CS302 | `CS301_vu_updated_1gHwqOUW.pdf`, `CS301_vuanswer_extra_1oicZJeK.pdf` |
| CS302 | CS304 notes | `CS302_vuanswer_extra_19kN50Oq.pdf` |
| CS304 | CS401 notes | `CS304_vuanswer_extra_1aIep4sk.pdf` |
| ENG101 | ENG201 | `ENG101_vu_updated_1UJIQ5kd.pdf`, `ENG101_vuanswer_extra_1Lc3IV-6.pdf` |
| MTH101 | MTH102 | `MTH101_vu_updated_1oZxuaHW.pdf` |
| MGT101 | MGT111 | `MGT101_vu_updated_1YVtPP2I.pdf` |

The CS601 handout folder also contains material for CS602 and requirements engineering. The guided lesson cites `CS601_vu_updated_11k00zle.pdf`, whose pages contain the CS601 communications material. Select handouts by course identity and content, then record the edition and PDF-page offset. Before counting past-paper signals, record each document's course, term, session where known and source type. Preserve the files as evidence while reviewing acquisition and filing. [Local catalog](../../course_catalog_data) · [Standalone archive](../../past_papers_pdfs) · [Past-paper source check](../plans/past-paper-source-check.md)

## Verification

- `node pipeline/validate-data.js` passed all 18 packages.
- `node tests/data-integrity.test.js` passed nine tests.
- `node pipeline/check-lesson-sources.js` resolved 19 citation records with zero errors. Official edition, topic coverage beyond the inspected pages and full item-level correctness still need editorial verification.
