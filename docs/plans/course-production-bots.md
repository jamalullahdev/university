# Course production team

Use the CS401 reader as the reference for chapter navigation, worked examples, and inline definitions. The production team turns official Virtual University material into independently checked lessons and practice, one term and a small set of objectives at a time. Start with the two dry runs below. The [course rollout queue](course-rollout-queue.md) decides what advances next. The [navigation plan](course-reader-navigation.md) defines the student-facing checks.

## Team and handoffs

Each role receives a brief with the course, term, objective IDs, source packet, permitted output paths, and acceptance checks. Return the files changed, the evidence used, unresolved items, and a pass or fail decision where the role performs review. A lead can combine compatible drafting roles on small batches. The author, content checker, and independent tester must be separate for the same batch.

| Role | Inputs and work | Required handoff |
| --- | --- | --- |
| Production lead | Pick a batch from the queue. Assign one writer per draft artifact, freeze source versions, and schedule review. Route failures back to the responsible role. | Batch brief, assigned owners, revision, status, dependencies, and next decision. |
| Source curator | Start with official VU course pages, syllabus and handouts, and the local archive. For gaps, search by course code, term and likely exam sessions. Open candidate documents, verify the cover or headings, check readability, record source rights, and group duplicates. | Source manifest with page references, source type, retrieval date, rights or attribution, known term, and inclusion status. Keep failed links and source gaps visible. |
| Curriculum mapper | Reconcile official objectives, prerequisites and term boundaries. Compare the existing course package and mark missing, mismatched, or overly broad topics. | An ordered objective map with stable lesson IDs, claim-to-source anchors, prerequisites, current coverage, and exam relevance confidence. |
| Past paper analyst | Map independently verified papers to the objective list, distinguish exam originals from reconstructions and third-party solutions, and group repeated or near-duplicate questions before counting. | A topic-to-evidence matrix with paper and page references, question types, supported exam patterns, exclusions, and a shortfall list. |
| Lesson author | Create original explanations using the official map and one-line glossary definitions. Write beginner and in-depth views, a worked example, an exam recap, and a recall prompt. Write or revise practice based on the evidence matrix. | An objective-sized lesson with four views, source anchors, glossary keys, a worked answer, practice, and a list of claims needing extra review. |
| Visual generator | Work from the verified lesson and worked trace. Produce a labeled SVG for logic or process, a plotted figure for data, or an attributed photo when a real object, place, or historical record adds context. | The asset, alt text, caption, objective ID, edit source or generation details, and provenance. Report corrections to the content checker. |
| Content checker | Compare the authored claims, notation, dates, names, instructions, glossary, diagram labels, and marking guide to the approved sources. Verify that exam-emphasis claims match the paper evidence. | A claim-by-claim report with source and location for each correction. Mark uncertain or unsupported items and return the draft for revision. |
| Independent context tester | Receive the objective, sources, prompts, and assumptions. Solve and record the result before opening the author’s answers. Then check distractors, rubrics, edge cases, rendering, and whether the explanation helps reproduce the result. | Independent solutions or reasoned comparisons, tool and input details, discrepancy log, and pass or fail against the current revision. |
| Reader and release QA | Assemble the reviewed material in the existing course package and authorized reader. Run data, navigation, practice, accessibility, and entitlement checks in staging. | Local or staging report, tested routes and role matrix, validator output, build-access review, and release or rollback evidence. |

### Task brief

Use the same brief for each course and append the assigned role’s handoff from the table.

> Work on the listed course, term, objectives, and revision. Use the approved source packet and record the exact anchors behind each decision. Save only the assigned artifacts and report their locations. Identify unsupported claims, gaps, or conflicts as findings. Return a decision with its evidence and the next owner for each open item.

Give the curator permission to search for the listed gaps and require a candidate manifest before a source enters the approved packet. Give the author measurable outputs for the four learning views, glossary terms, and practice. Give the visual generator an approved trace and specify which features must be exact. Ask the content checker to return the claim, source, and correction for every substantive error. Hold the author’s solutions out of the tester’s first brief and compare them only after the tester records an independent result.

## Shared record

Use the course code, term, and stable objective ID as the common key. Record a revision on each handoff and attach evidence to that revision. Carry the key from syllabus map to lesson, glossary entries, figures, practice, reader link, and review. Keep the existing eight course-package files under `data/courses/<code>/` as the integration target. Use the current package schema and review checks before proposing a compatible schema change. [Current course schema](../../data/schema/course.schema.json)

| Record | Minimum fields |
| --- | --- |
| Batch | Course code, term, objective IDs, revision, assigned roles, dependencies, status, next action. |
| Source and coverage | Source ID, title, class, edition or session where known, origin link or local file, retrieved date, rights, content hash for local copies, PDF and printed page where applicable, course and term checks, objective IDs, coverage gaps, confidence. |
| Lesson and practice | Stable objective and lesson IDs, prerequisites, learning views, term, page anchors, glossary keys, worked example, assessed objective, independently checked answer, rationale or marking points, question origin and related paper IDs. |
| Visual | Asset ID, objective, teaching purpose, text alternative, verified labels, file path, format, creator, source or generation settings, license or reuse rights, review status. |
| Review | Reviewer role, batch revision, evidence links, check performed, expected and observed results, finding severity, status, follow-up owner. |

An original VU document can establish the syllabus. A past paper can establish that a topic or format appeared in a documented exam. A third-party solution can point to a question, then its answer needs an independent check. Preserve those distinctions in the manifest and in student-facing labels. Refer to recurrence as the number of distinct usable papers containing the topic out of the papers reviewed, with known session range. “Appears in three of eight reviewed papers” is a supported claim when the manifest confirms it. Unknown term, unreadable pages, and inaccessible files stay unresolved.

If the archive is thin, continue with original syllabus-aligned questions and identify them as original practice. Give verified items and inferred coverage separate labels. Record what a missing paper prevents the team from claiming. Quote selectively where rights allow, credit attributable material, and link to the source instead of republishing handouts or complete question banks.

## Batch workflow

1. **Queue the objective.** Start with one objective per pilot. When both pilots clear review, trial batches of two to four related objectives in one term. Keep at most one active authoring batch per course, with source checks for another course running independently.
2. **Freeze the source packet.** Collect official anchors and verified paper evidence. If a required official source is missing, record the missing coverage and pause that objective. Where only paper evidence is missing, continue syllabus coverage and original practice with clear labels.
3. **Draft lesson and assessment.** The author and paper analyst work from the same approved objective map. Start visuals after the worked trace and values are fixed. Merge work by objective and assign a new revision whenever the source or worked answer changes.
4. **Review and test.** The content checker verifies source fidelity. The independent tester derives answers before comparing them with the draft. Both return evidence for the same revision. A failed answer or source mismatch goes back to its owner. Rerun the affected checks after revision.
5. **Preview and release.** Integrate in the existing course package and authorized reader. Check desktop and mobile use. The lead advances the queue when review evidence exists. Production publishing follows explicit authorization and the security review. [Security review](../security-review.md)
6. **Record closure.** Update the queue with the tested revision and unresolved source gaps. Reopen an affected objective when a source changes, a reported error reproduces, or a navigation link breaks. Retain the previous approved revision for rollback.

Use the stages in the [course queue](course-rollout-queue.md#job-checklist-and-ownership). Staging and release require an explicit evidence link beside the status.

## What to automate first

1. **Batch runner.** Read the next queue record and fill the task brief. Store reports against the batch revision. Reuse completed outputs on a retry when the source and draft revisions match. Give each run its own output paths and have the lead apply reviewed content to the course package.
2. **Source and content checks.** Validate required source IDs, local hash, referenced page bounds, term, objective links, and missing fields before opening semantic review. Then have the checker compare claims to the cited pages and attach exact locations for conflicts.
3. **Visual generation.** Start with a reusable SVG or plotting job that accepts a reviewed sequence, numeric values, labels, and teaching purpose. Render a preview and run geometry and label checks. Add an image-generation provider for illustrative assets after the SVG job works. Record the prompt, provider or rendering method, and provenance. A reviewer signs off on the rendered image.
4. **Independent testing.** Make the runner send a separate brief with the question and source context, then record the tester’s result before comparison. Prefer replayable fixtures for calculations, code, logic, and queries. Store expected and observed values beside the review decision.
5. **Reader and release checks.** Run local checks from a proposed course-package change. Capture route and role test evidence in staging. Keep publish credentials outside authoring, source, and visual jobs.

## Quality checks by artifact

- **Every lesson.** The title, terminology and assumptions agree with the source. The beginner view explains the idea with low prerequisites. The deeper view gives the mechanism, example, and limits. The recap retains rules students need under time pressure. The recall prompt can be attempted before seeing the answer.
- **Assembly, programming, and hardware.** Record the target instruction set, language version, or hardware model. Compile or simulate in a disposable environment when supported. Trace registers, flags, memory, and addresses independently. For logic and architecture, test representative cases and boundary states.
- **Networks, signals, systems, and calculus.** Write the assumptions and units before calculation. Recompute step by step and use a script, calculator, trace, or alternate derivation as appropriate. Verify units, sign conventions, limits, rounding, and graph axes. For operating systems and networking, check event order and protocol conditions.
- **Databases and accounting.** Run queries against a small fixture with expected rows, including duplicates or nulls when relevant. Reconcile journal debits and credits, ledger balances, the trial balance, and currency or rounding assumptions.
- **English, Islamic Studies, and Pakistan Studies.** Check quotations, translations, dates, attributions, chronology, and passage evidence. Identify the assigned edition or translation where relevant. Evaluate writing prompts against the marking rubric and account for multiple defensible interpretations with evidence.
- **Assessment.** Verify each released keyed answer and implemented rubric, then confirm that distractors are distinguishable under the stated assumptions. For a reused pattern, show how the source supports it and label an original adaptation accurately. Keep timed-attempt answers protected until grading.
- **Images and diagrams.** Prefer reproducible SVGs and plots for technical quantities. Use the draft’s verified coordinates, numeric values, labels, and arrows as inputs. Generated imagery can serve illustrative scenes. Obtain factual reference photographs from sources with documented rights. Preserve captions and useful alt text, confirm monochrome and phone-size legibility, and validate rendered diagrams against the lesson.
- **Reader and integration.** Run the existing per-course and full validator, data-integrity tests, and relevant backend tests. Inspect actual staging responses as paid and unauthorized users. Check topic deep links, previous and next navigation, glossary by hover, tap and keyboard, course and term switching, progress restoration, practice grading, asset errors, and empty search. Inspect public assets for protected content and answer keys. [Validator](../../pipeline/validate-data.js) · [Data-integrity tests](../../tests/data-integrity.test.js) · [Backend tests](../../tests/backend-security.test.js)

A clean package validator result confirms structural checks. Accuracy and readiness require evidence from independent content, solution, and reader checks. Block staging for wrong answers, broken required routes, unsupported factual claims, inaccessible mandatory content, untracked rights, or protected content exposure. Keep small editorial improvements in the queue when they do not impair learning or access.

## Pilot dry runs

| Pilot | Assignment and test | Evidence required before expanding |
| --- | --- | --- |
| CS401 midterm, segmented addressing | Use the current guide as the baseline. Verify the VU handout’s segmented memory and address wraparound sections for the named edition. Have the independent tester derive a normal physical address, overlapping aliases and wraparound. Check that `CS`, `IP`, and hexadecimal arithmetic agree across the guide, figure, and questions. | A verified page manifest, three independently recomputed cases, author and checker signoff, and a staged mobile and desktop route with review before grading. [CS401 course data](../../data/courses/cs401/modules.json) |
| CS601 midterm, Nyquist and Shannon capacity | Confirm the exact handout and syllabus anchors, then test an explicitly noiseless Nyquist example and a noisy Shannon example. Use a graph or annotated figure that identifies channel bandwidth, signal levels, and signal-to-noise ratio. Test the likely mistake of inserting a decibel value directly into a formula that uses a linear ratio. | A source-backed lesson with units, independently recomputed worked and boundary examples, one original question for each condition, and successful navigation and glossary checks in the same reader. [CS601 study plan](../../data/courses/cs601/study_plan.json) |

Run the two dry runs before increasing batch size. The plan defines roles and checks. Turning them into automated jobs, selecting providers, and deploying new course material are subsequent implementation steps. Local previews and draft evidence are sufficient for the initial handoff.
