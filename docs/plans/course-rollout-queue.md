# VU PrepHub course rollout queue

Current source and editorial status is tracked in the [course source workboard](course-source-workboard.md), [source research queue](source-research-queue.md), and [content audit checklist](content-audit-checklist.md). Those records distinguish a checked first lesson from a reviewed full term.

Each row has a midterm job and a final job. A job owns its term’s source pack, coverage map, lessons, glossary, visual briefs, practice, and review record. Published course content requires evidence for every objective in the mapped syllabus. Past papers guide practice style and documented exam emphasis.

## First lesson in every course

The first content pass has one handout-grounded midterm lesson in each of the 18 courses. Each lesson is linked from the study plan and includes Beginner, In depth, Exam sprint, and Recall check modes and a teaching SVG. The Plan screen opens the first available lesson or resumes the one last studied.

| Course | Lesson | Source PDF pages | Linked MCQs |
| --- | --- | --- | ---: |
| CS101 | [Trace an exclusive OR truth table](../../data/courses/cs101/modules.json) | [49, 50](../../course_catalog_data/CS101/handout/CS101_vu_updated_1N_9ZMxb.pdf) | 1 |
| CS201 | [Trace a for loop with continue and break](../../data/courses/cs201/modules.json) | [59, 60, 69, 72, 73](../../course_catalog_data/CS201/handout/CS201_vu_updated_1jR56zBm.pdf) | 2 |
| CS301 | [Evaluate postfix with an operand stack](../../data/courses/cs301/modules.json) | [63, 64](../../course_catalog_data/CS301/handout/CS301_vu_updated_1mhg8XcE.pdf) | 2 |
| CS302 | [Build a full adder from two half adders](../../data/courses/cs302/modules.json) | [134, 135, 136, 137](../../course_catalog_data/CS302/handout/CS302_vu_updated_1gHwqOUW.pdf) | 2 |
| CS304 | [Protect object state behind a public interface](../../data/courses/cs304/modules.json) | [15, 16, 17, 18, 19, 23](../../course_catalog_data/CS304/handout/CS304_vu_updated_1b_fzOcg.pdf) | 1 |
| CS401 | [Calculate an 8088 physical address](../../data/courses/cs401/modules.json) | [20, 21, 22, 34, 35](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf) | 5 |
| CS403 | [Read both sides of relationship cardinality](../../data/courses/cs403/modules.json) | [91, 92, 93](../../course_catalog_data/CS403/handout/CS403_vu_updated_1ykT6xsL.pdf) | 1 |
| CS411 | [Trace a preview event and its bubbling partner](../../data/courses/cs411/modules.json) | [118, 119](../../course_catalog_data/CS411/handout/CS411_vu_updated_1ETUUq2u.pdf) | 1 |
| CS501 | [Calculate processor execution time](../../data/courses/cs501/modules.json) | [42](../../course_catalog_data/CS501/handout/CS501_vu_updated_1H-UF1W7.pdf) | 2 |
| CS601 | [Choose between the Nyquist and Shannon limits](../../data/courses/cs601/modules.json) | [162, 168, 169, 170, 171, 172, 173, 175, 180, 181, 184, 185](../../course_catalog_data/CS601/handout/CS601_vu_updated_11k00zle.pdf) | 4 |
| CS604 | [Trace the five states of a process](../../data/courses/cs604/modules.json) | [32, 33](../../course_catalog_data/CS604/handout/CS604_vu_updated_1sgBZYGP.pdf) | 1 |
| CS610 | [Encode and decode frames with byte stuffing](../../data/courses/cs610/modules.json) | [17](../../course_catalog_data/CS610/handout/CS610_vu_updated_1knUa58N.pdf) | 1 |
| ENG101 | [Find the main idea of a paragraph](../../data/courses/eng101/modules.json) | [20, 21](../../course_catalog_data/ENG101/handout/ENG101_vu_updated_1UiG73PC.pdf) | 2 |
| ENG201 | [Write for the action your reader needs to take](../../data/courses/eng201/modules.json) | [20, 21](../../course_catalog_data/ENG201/handout/ENG201_vu_updated_1UJIQ5kd.pdf) | 2 |
| ISL202 | [Explain the four premises of Tawheed](../../data/courses/isl202/modules.json) | [3, 4](../../course_catalog_data/ISL202/handout/ISL202_vu_updated_1cxf4jSR.pdf) | 2 |
| MGT101 | [Trace a transaction through the accounting equation](../../data/courses/mgt101/modules.json) | [37, 38, 40](../../course_catalog_data/MGT101/handout/MGT101_vu_updated_1t3PP9ql.pdf) | 2 |
| MTH101 | [Solve absolute value inequalities as distances](../../data/courses/mth101/modules.json) | [18, 19, 20](../../course_catalog_data/MTH101/handout/MTH101_vu_updated_1Iw91JTT.pdf) | 2 |
| PAK301 | [Distinguish four stages in the ideology of Pakistan](../../data/courses/pak301/modules.json) | [1](../../course_catalog_data/PAK301/handout/PAK301_vu_updated_1PGh2JeM.pdf) | 2 |

The CS401 and CS601 pilots also have an [independent source and claim check](course-pilot-content-check.md) and [independent calculation evidence](course-pilot-test-evidence.md). All 18 packages and local source citations passed the automated checks. The table records the first topic only. Full midterm and final review remain in the queue below.

The next CS401 midterm topic, [relative jump targets](../../data/courses/cs401/modules.json), is now in the shared reader. Week 5 opens it directly. The lesson cites PDF pages 45–46 of the same handout and links one exact practice question. The worked example, recall answer, and signed-byte endpoints passed arithmetic checks. A second reviewer and browser checks are still open.

## Run order

1. **Pilot the reader and the team on CS401 midterm.** Start with segmented addressing and branches. The local CS401 reader and its handout-cited addressing example give the team a design and content baseline. Verify the current midterm scope before expanding the existing guide.
2. **Test transfer on CS601 midterm and reconcile CS401 final.** Use Nyquist and Shannon capacity to prove the same reader and review process can teach diagrams and numericals. Independently confirm where CS401 midterm ends and which topics belong in the final.
3. **Run source intake for thin collections in parallel.** Start with MTH101 final, PAK301 final, both ISL202 terms, and the duplicate-heavy finals in CS302, CS403, and CS610. Check whether each candidate fills an objective or question-format gap. Draft from confirmed handout coverage while paper provenance is being resolved.
4. **Expand in small course batches.** Finish one representative lesson through authoring, independent testing, and the reader before opening the full term to production. Review the feedback before opening the next batch. Advance midterm and final jobs independently when their evidence is ready.

## Course jobs

The table shows byte-distinct local PDFs in `course_catalog_data` per course and term. Where raw counts differ, they appear in parentheses. Byte-distinct files can still contain repeated papers, unreadable scans, or incorrect course or term labels. CS601’s separate 28-file archive is additional and may overlap. The job descriptions track the work beyond the first lesson, including full term source intake and coverage.

| Batch | Course | Local handouts / midterm / final | Midterm job and first action | Final job and first action |
| --- | --- | --- | --- | --- |
| 1 | CS401 · Computer Architecture and Assembly Language Programming | 3 / 25 / 4 | **CS401-M · In progress.** Segmented addressing and relative jumps are in the reader. Independently review relative jumps, verify the term cutoff, and check appendix answers before migration. | **CS401-F · Source intake.** Verify the term boundary and bring independently attributable practice for stack frames, interrupts, and later architecture topics. |
| 2 | CS601 · Data Communication | 3 / 30 (33) / 4 (8) | **CS601-M · Next pilot.** Reconcile the archived revision pack and term map, then draft one Nyquist and Shannon capacity lesson. | **CS601-F · Source intake.** Compare distinct papers against the final outline. Start with one verified framing, error-control, or protocol trace. |
| 3 | CS101 · Introduction to Computing | 6 / 40 / 37 | **CS101-M · Intake.** Select representative dated papers and map the first computing-system model. | **CS101-F · Intake.** Check for later-syllabus coverage gaps across the large collection before drafting. |
| 3 | CS201 · Introduction to Programming | 12 / 71 / 35 | **CS201-M · Intake.** Identify the current handout edition and select loops and functions examples with independently executable tests. | **CS201-F · Intake.** Confirm the final-topic sequence, group old variants, and test examples for edge cases. |
| 3 | CS301 · Data Structures | 5 / 36 / 4 (8) | **CS301-M · Intake.** Check filenames against title pages and remove cross-course matches. Start with a stack or queue trace. | **CS301-F · Supplement.** Compare candidate final papers with the four local byte-distinct files. Reproduce heap and sorting traces. |
| 3 | CS302 · Digital Logic Design | 4 / 24 (26) / 2 (8) | **CS302-M · Intake.** Verify truth tables and redraw one logic circuit from a sourced objective. | **CS302-F · Supplement.** Search beyond the two local copies using final sequential logic objectives. Test flip-flop or state transitions. |
| 3 | CS304 · Object Oriented Programming | 4 / 21 (22) / 6 (7) | **CS304-M · Intake.** Map class and inheritance objectives and compile the examples used to teach them. | **CS304-F · Intake.** Confirm which advanced language topics are assessed and test polymorphism examples. |
| 3 | CS403 · Database Management Systems | 5 / 21 (23) / 3 (8) | **CS403-M · Intake.** Check entity relationships and diagram conventions against the official handout. | **CS403-F · Supplement.** Seek written SQL and normalization coverage. Run original queries against declared schemas and fixtures. |
| 4 | CS411 · Visual Programming | 1 / 6 / 12 | **CS411-M · Supplement.** Check the sole local handout edition and compare incoming papers with the six local files. Start with an event-routing trace. | **CS411-F · Intake.** Check framework versions and scope. Verify the behavior of the first data binding or asynchronous exercise. |
| 4 | CS501 · Advanced Computer Architecture | 2 / 11 / 12 | **CS501-M · Intake.** Verify handout edition, pipeline assumptions, and timing diagram labels. | **CS501-F · Intake.** Identify missing advanced topics in the paper set and reproduce calculation examples. |
| 4 | CS604 · Operating Systems | 4 / 25 (27) / 4 | **CS604-M · Intake.** Map process scheduling objectives and calculate an independent waiting-time trace. | **CS604-F · Supplement.** Check which final objectives the four files cover and seek missing applied questions. |
| 4 | CS610 · Computer Networks | 4 / 29 (31) / 2 (8) | **CS610-M · Intake.** Verify a packet path example and label each layer transition. | **CS610-F · Supplement.** Verify the two local files against later routing and protocol objectives and fill coverage gaps. |
| 5 | ENG101 · English Comprehension | 11 / 34 / 38 | **ENG101-M · Intake.** Classify passages and comprehension objectives. Draft an original passage with inference evidence. | **ENG101-F · Intake.** Check term labels and broken copies. Review distractors and passage-to-answer evidence independently. |
| 5 | ENG201 · Business and Technical English Writing | 3 / 22 (23) / 4 | **ENG201-M · Scope conflict.** Reconcile the VU calendar, local study plan, and paper compilation before tagging topics by term. Draft an original memo example against confirmed handout objectives. | **ENG201-F · Scope conflict and supplement.** Resolve the term boundary and seek later writing task examples. One of the four local final files is a highlighted handout. |
| 5 | ISL202 · Islamic Studies | 5 / 3 / 1 | **ISL202-M · Supplement.** Confirm sources are ISL202 and align Arabic terms and translations to the course edition. | **ISL202-F · Supplement.** Seek additional identifiable papers and independently check references, transliteration, and translations. |
| 5 | MGT101 · Financial Accounting | 4 / 28 (29) / 21 | **MGT101-M · Intake.** Walk a journal transaction through both sides of the ledger and test the resulting balances. | **MGT101-F · Intake.** Verify the assessed adjustments from the handout and recalculate statements and marking points. |
| 5 | MTH101 · Calculus & Analytical Geometry | 6 / 10 / 0 | **MTH101-M · Intake.** Confirm actual paper term labels and produce a checked extrema graph. | **MTH101-F · Supplement.** Compare third-party final candidates with the current syllabus and independently solve each chosen question type. |
| 5 | PAK301 · Pakistan Studies | 5 / 6 / 0 | **PAK301-M · Intake.** Check session and topics against the verified course edition and source each timeline entry. | **PAK301-F · Supplement.** Inspect separately dated final candidates and OCR scans where needed. Verify dates and institutional labels at their source. |

“Supplement” prioritizes a source search. It leaves the handout-based lesson track open and flags any unsubstantiated exam-frequency claim. Candidates are leads until the collector checks the title page, course, term, date or session if shown, readable questions, duplication, and use rights. A listing count alone does not establish coverage.

## First supplemental source leads

| Job | Evidence inspected | Intake decision |
| --- | --- | --- |
| MTH101-F | A third-party hosted calculus paper labelled final examination from 2009. [VU Study PDF](https://www.vustudy.com/wp-content/uploads/2020/04/12.-Download_-MTH101-Final-Term-Solved-MCQs-Shared-by-Gulshin-Ali.pdf#page=1) | Accessible sample of historical exam style. Compare with current term scope and confirm a newer independent source before making emphasis claims. |
| PAK301-F | A third-party index with separately labelled papers and a hosted compilation that yielded mostly watermarks in text extraction. [PAK301 index](https://virtualuniversitypk.com/vu-files/pak301-files/final-term/past-papers/) · [Compiled PDF](https://vupapers.com/wp-content/uploads/2022/09/PAK301-Final-Term-Solved-Papers-By-Waqar-3.pdf#page=1) | Prefer identifiable sessions. Visually inspect scans before counting their questions. |
| ISL202-M / ISL202-F | The directory lists term collections, and the final subdirectory explicitly separates past papers from quizzes and notes. A second site offers a page preview for a final compilation. [ISL202 directory](https://virtualuniversitypk.com/vu-files/isl202-files/) · [Final material categories](https://virtualuniversitypk.com/vu-files/isl202-files/final-term/) · [Final preview](https://vubuddy.com/courses/isl202/past-papers/isl202-final-term-past-papers) | Check the final candidate against the one local final file. Use exact course code because ISL201 material also appears in search results. |
| CS301-F | Final directory with identifiable items and a preview of a solved compilation. [CS301 final directory](https://vubuddy.com/courses/cs301/final-term-past-papers) · [Compiled MCQ preview](https://vubuddy.com/courses/cs301/past-papers/cs301-final-term-solved-mcqs) | Check both written and objective formats. Compare files against the local corpus before counting. |
| CS302-F | A third-party hosted PDF identifies Digital Logic Design and final term. [CS302 final PDF](https://www.vustudy.com/wp-content/uploads/2020/04/CS302-Finalterm-Solved-MCQs-with-Reference.pdf#page=1) | Check overlap with the two local distinct files. Seek written or circuit examples where the PDF is objective-only. |
| CS403-F | A hosted document labels a written Database Management Systems paper as Fall 2012 final. [CS403 written paper](https://www.vustudy.com/wp-content/uploads/2020/04/CS403-Final-term-Subjectives-Solved-With-References-by-Moaaz-vustudy.com_.pdf#page=3) | Use to identify written formats after checking against the local compiled banks and today’s handout scope. |
| CS601-F | A hosted compilation identifies Data Communication and final-term MCQs. [CS601 final MCQ compilation](https://vusolvedpaper.com/wp-content/uploads/2022/02/cs601-finalterm-mcqs-with-reference-solved-by-arslan.pdf#page=1) | Check overlap and independently solve the questions. Search for additional subjective and numerical coverage. |
| CS610-F | A third-party term listing shows Computer Networks final files. [CS610 final listing](https://vupark.com/?course=CS610&exam=final&paper=past&url=paper-files) | Inspect individual pages or PDFs before counting. Treat merged sets as one source until constituent sessions can be separated. |

The official VU course pages remain the starting point for confirming scope and edition. The retrieval tool could not open the MTH101, PAK301, and ISL202 OpenCourseWare URLs during this pass. Their course metadata and local handouts are available for evidence review. [Local course source records](../../data/courses)

## Job checklist and ownership

- [ ] **Source curator** identifies the official handout edition, scope, page references, and usable past-paper evidence. Records exclusions, confidence, and remaining gaps.
- [ ] **Curriculum mapper** assigns stable objective IDs, prerequisites, and exam boundary. Marks objectives that still need evidence.
- [ ] **Lesson author and practice analyst** produce full, beginner, sprint, and recall material. Create original examples and questions with worked answers or a marking rubric.
- [ ] **Visual producer** builds teaching assets from explicit briefs. Records factual labels, alternate text, attribution, and source or generation provenance.
- [ ] **Content checker** flags missing references, insufficient coverage, answer or terminology conflicts, unsupported exam claims, and assets without provenance.
- [ ] **Independent tester** re-solves examples and selected questions, verifies visual claims, and performs a student walkthrough without using the author’s answer key.
- [ ] **Reader and release owner** verifies course and term navigation, search, glossary, protected content, and mobile layouts. Records release status and changes.

Track each job through **Intake → Scoped → Draft → Check → Independent test → Ready → Released**. Use **Needs evidence** or **Changes requested** as explicit blocked stages with the next action and responsible role. Store one current revision per lesson in review. Advance only when the reviewer can reproduce the evidence for that revision.
