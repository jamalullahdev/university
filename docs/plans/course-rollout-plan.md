# VU PrepHub course rollout plan

Use the CS401 reader as the baseline. The first implementation milestone is one authenticated lesson with a direct topic link, a short inline glossary, and a worked example that a second reviewer can reproduce. The second milestone runs a different subject through the same reader and production process.

## Start here

| Workstream | Deliverable | First decision |
| --- | --- | --- |
| Student navigation | [Course reader navigation](course-reader-navigation.md) | Build around one course and term with **Plan**, **Learn**, and **Practice**. Keep search, one-click resume, exact lesson links, and glossary hints close to the student’s current task. |
| Production team | [Course production bots](course-production-bots.md) | Run the roles on one objective before wiring them into automation. Keep the author, content checker, and independent tester separate for that objective. |
| Course delivery | [36-term rollout queue](course-rollout-queue.md) | Open the CS401 midterm pilot. Collect missing exam evidence in parallel and advance the next course only when its lesson is reviewable. |
| Evidence intake | [Past-paper source check](past-paper-source-check.md) and [more source leads](course-rollout-queue.md#first-supplemental-source-leads) | Verify the course, term, session, document contents, and provenance of each useful candidate. |

## Execution sequence

1. **Agree on stable lesson IDs and run the CS401 trial.** Use segmented addressing as the first objective. Keep the existing local reader as the experience reference and carry approved content through the existing course-access boundary. The course lead records the exact handout pages and term scope. The tester independently calculates the address, alias, and wraparound examples before reviewing the keys.
2. **Build the shared reader and run the CS601 trial.** Load the outline, lesson, and glossary from the course package. Teach Nyquist and Shannon capacity with explicit channel assumptions and one original visualization. A student must be able to resume the lesson, find it via search, and move from practice feedback to the same lesson in both courses.
3. **Repeat content production in small batches.** Freeze the evidence for the selected objectives. Draft the learning views and practice, build the visuals, check each claim against a source, and independently solve the questions. Wire validated work into the reader and run browser checks before adding the next batch.
4. **Automate the steps that have passed the trials.** Start with the queue runner and input validator, then add the SVG and plot generator, the evidence checker, and the independent test runner. Keep generated images with the reviewed lesson and use a photography source with documented rights where a real object matters.
5. **Stage and release course by course.** Test signed-out and entitled access, check keyboard and phone navigation, and record the reviewed revision. Resolve the relevant blockers in the [security review](../security-review.md) before a production release.

## What qualifies as done

- **Lesson:** Every mapped objective has a source anchor, a beginner explanation, an in-depth mechanism and worked example, a concise sprint recap, a recall prompt, and the necessary glossary or visual support.
- **Practice:** Assessed topics link to lessons. Evaluable answers and marking points are independently checked. Original practice and historical paper evidence have clear labels.
- **Navigation:** A new student can start in at most two selections, a returning student can resume in one, and scoped search or feedback opens the exact lesson. Confirm at desktop and phone widths.
- **Release:** The checked revision and its evidence are linked from the queue. Public assets exclude protected lessons and answer keys. Course and term boundaries have been verified.

Scope conflicts belong to the affected job. For example, the ENG201 sources disagree about the midterm cutoff. Resolve it with offering-specific VU evidence before labelling topics by term, while source-backed concept work can continue.

## Implementation record

- Two reviewed lessons now use the same protected outline and module endpoints. The workspace implements exact topic links, scoped search over the reviewed lesson titles and glossary, per-account/course/term resume on the current device, and review links for mapped practice questions. Lessons without a reviewed guide continue through the phase reader.
- Run `node pipeline/check-lesson-sources.js CS401 CS601` to reproduce the source check. It uses Poppler’s `pdfinfo` and `pdftotext` to test page bounds and text availability and reports each source file’s SHA-256 hash. The checker and independent tester also ran separate semantic reviews of the pilots. [Source check](course-pilot-content-check.md) · [Test calculations](course-pilot-test-evidence.md)
- Validated all 18 packages and dry-ran Firestore ingestion for both pilots. Verified the protected outline and module endpoints against the local mirror for enrolled, guest, expired, and wrong-course access. Workspace smoke checks exercised focused rendering, scoped search, resume, and review link generation with a simulated page. Browser controls in this chat could not open the local preview, so mobile layout, click paths, and keyboard interaction remain open.
- Production automation begins with the local source checker. Automated queue dispatch and image generation, full-term content, and production rollout remain open.
