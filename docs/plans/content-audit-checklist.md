# Course content audit checklist

Checked on 10 December 2026. This is the editorial queue for the 18 course packages. A passing schema validator establishes file structure. It does not establish that a question appeared in a VU exam or that its answer is correct.

## Review procedure for each course and term

- [ ] Identify the VU course calendar and the actual handout edition. Record the document title, course code, PDF page, printed page, and lecture or module number.
- [ ] Inventory every local paper by course, term, semester or date, document type, readability, and SHA-256. Treat a solved compilation, quiz, and student recall as different evidence types. Group overlapping copies before counting frequency.
- [ ] Build a topic map from the official lectures. Give every exam objective a midterm, final, or unresolved status. Match the site's study phases to this map without assuming that phase numbers are term boundaries.
- [ ] Review each question and worked answer against the handout. Record a source reference per item. Check option uniqueness, the keyed answer, explanation, units, arithmetic, code trace, and edge cases.
- [ ] Compare verified paper prompts and recalls with the bank. Log each missing topic or question form, then write original practice questions with a trace to the source. Keep the original questions available.
- [ ] Check the generated exam path as a student. Count the full term bank, small practice selections, written practice, answer hiding before submission, and feedback after submission.
- [ ] Have a second reviewer verify disputed keys and the completed coverage map before marking a term reviewed.

Status terms used below are **source intake**, **mapping**, **item review**, and **independent review**. A course advances only after the evidence for its current stage is recorded. An unchecked box is an open task.

## CS401

- [x] Official lecture sequence checked. Stack and parameters occur in lectures 13–15, display memory and positions in 16–18, strings in 19–21, and introductory interrupts in 22. BIOS and DOS interrupts follow in lecture 23. [VU calendar](https://ocw.vu.edu.pk/CourseOverview.aspx?cat=Computer+Science%2FInformation+Technology+&course=CS401)
- [x] Local handout checked for display attributes and address calculation. PDF pages 80–81 describe the character and attribute bytes and colour bits. PDF pages 87–89 cover zero-based screen offsets. [Local handout](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf)
- [x] Midterm exam path includes the stack and display items that were previously tagged to later study phases. The current full selection contains 133 MCQs from a 168-item course bank. Its written bank has 24 questions in the same lecture scope. [MCQs](../../data/courses/cs401/mcqs.json) · [Written questions](../../data/courses/cs401/subjectives.json)
- [ ] Verify every one of those 133 MCQs and 24 written answers against a page or lecture. Most question records have no item-level source fields. The `midtermEligible` flag identifies the added lecture-scope selection but is not a citation.
- [ ] Inspect the newly written colour-bit questions and the existing `0x0741` and `0x1230` examples for consistency. Text mode attributes use foreground blue at bit 0, background blue at bit 4, foreground intensity at bit 3, and blink at bit 7 in the handout's configuration. Check the example's requested foreground or background carefully.
- [ ] Reconcile the term field on study phases 4 and 5 with the lecture calendar. Several records still say `final` for stack and display despite their midterm eligibility. Course readers, topic cards, and analytics need to show the exam scope accurately.
- [ ] Compare the student's campus paper question by question if a copy or recall becomes available. The reported 33 questions and one calculation describe that single paper. They are not the bank size or a general exam distribution.
- [ ] Independently review the overlapping Moaaz and Junaid compilations before recording repeated-question counts. [Source check](past-paper-source-check.md)

### Display colour item review

Checked the keys and explanations below against the local CS401 handout. PDF pages 80–81 establish the character and attribute bytes, `0xB800`, the eight attribute bits, and the `0x0741` and `0x1230` examples. PDF pages 87–89 establish the screen offset calculation. The handout itself contains an isolated transposition of “80 rows and 25 columns” in its opening display discussion. Its 80-word row explanation, later offset formula, and 80 × 25 display examples establish 80 columns and 25 rows. [Local handout](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf)

| Question ID | Result | Evidence checked |
| --- | --- | --- |
| `cs401-p5-01` | Key and explanation pass | 80 columns × 25 rows and two bytes per cell, PDF pages 80–81 and 87–89. |
| `cs401-p5-02` | Key and explanation pass | The lower-address byte holds the character; the higher-address byte holds the attribute, PDF page 81. |
| `cs401-p5-03` | Key and explanation pass | `0x0741` displays `A` with a low-intensity white or light-gray foreground on black, PDF page 81. |
| `cs401-p5-04` | Key and explanation pass | `0x1230` at offset 160 appears in the first column of the second row, PDF page 81. The formula is on PDF pages 87–89. |
| `cs401-p5-05` | Key and explanation pass | Foreground red is bit 2 and background red is bit 6, PDF page 81. |
| `cs401-p5-paper-31` | Key and explanation pass | Foreground blue is bit 0, PDF page 81. |
| `cs401-p5-paper-32` | Key and explanation pass | Background blue is bit 4, PDF page 81. |
| `cs401-p5-paper-33` | Key and explanation pass | Bit 3 controls foreground intensity and bit 7 controls blinking in the handout's text-mode example, PDF page 81. |
| `cs401-p5-paper-34` | Key and explanation pass | The handout explicitly decodes attribute `12h` as green on blue, PDF page 81. |

No key error was found in these nine items. The existing `term: final` fields still conflict with their `midtermEligible` flags and the official lecture order. That is a cataloguing issue for the course-level term review above.

### Stack, string and introductory interrupt item review

I inspected the remaining `midtermEligible` questions from lectures 13–22 against the local handout. These items keep their original question IDs and answer choices. The relevant handout passages are PDF pages 67–75 for stack, `CALL`, `RET n`, parameters and local variables; pages 91–95 for string operations and prefixes; and pages 103–105 for the interrupt table and `INT`/`IRET`. [Local handout](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf)

| Item IDs | Outcome and handout evidence |
| --- | --- |
| `cs401-p4-01`–`cs401-p4-08` | Keys agree with SS:SP, two-byte downward pushes, near/far return order and BP frame offsets, PDF pages 67–72 and 75. `cs401-p4-03` recalculates to SP `00FCh`, physical address `300FCh`. |
| `cs401-p4-09`–`cs401-p4-11` | Keys agree with C and Pascal conventions, `RET 6` cleanup, and the handout's maximum of seven register parameters, PDF pages 68 and 72–75. |
| `cs401-p4-12` | **Wording error in keyed option and explanation.** An unbalanced `PUSH AX` makes `RET` load the saved AX value into IP, as the handout's `RET` operation confirms on PDF pages 67–68. The stated inevitable “crash” is unsupported. Execution can jump to any address selected by that value and may later fail. Keep the IP consequence, remove the categorical crash claim. |
| `cs401-p4-13`–`cs401-p4-17` | Keys agree with 256 four-byte vectors in the first 1,024 bytes, `21h × 4 = 84h`, push order FLAGS/CS/IP and reverse `IRET` order, PDF pages 103–105. |
| `cs401-p5-06`–`cs401-p5-09` | Keys agree with MOVS source and destination, STOSB DI advance and `REP` decrementing CX without modifying flags, PDF pages 91–95. |
| `cs401-p5-10` | **Source conflict, key direction needs an editorial decision.** Its answer says CMPS subtracts `[ES:DI]` from `[DS:SI]`, matching Intel's instruction reference. The VU handout says it subtracts the source from the destination on PDF page 93. The explanation currently says only “subtraction” and does not alert the student to this conflict. Keep a verified hardware answer and explicitly explain the handout discrepancy, or revise the exercise to ask only about comparison and `REPNE SCASB`. [Intel reference](https://css.csail.mit.edu/6.5660/2019/readings/i386/CMPS.htm) |
| `cs401-p5-web-35`–`cs401-p5-web-36` | Keys agree with background green at bit 5 and `0720h` as a space with ordinary light-grey text on black, PDF pages 81 and 93–94. |

These are targeted checks of the item keys and explanations. They do not establish past-paper frequency or verify the student's campus paper.

### Corrections and added coverage

- Corrected `cs401-p4-12` so an unmatched PUSH makes RET use the saved word as its target without claiming a crash is inevitable. The stack behavior follows the handout's subroutine discussion.
- Reworded `cs401-p5-10` around the comparison flags. The VU handout and Intel documentation describe opposite CMPS subtraction orders, so the practice item now tests the shared, relevant behavior.
- Added four handout-grounded practice items for far-pointer loading with LES/LDS, decimal number printing, and MOVSW versus CMPSW. The source register records the archived midterm subjective prompts that exposed these gaps. These are original practice items, not transcriptions of a named paper.

## CS601

- [x] Official course calendar checked for the first part of the syllabus. Shannon capacity is module 50. Line coding starts at 54, modulation at 76, multiplexing at 89, media at 101, switching at 114, and data-link topics after that. [VU calendar](https://ocw.vu.edu.pk/CourseOverview.aspx?course=CS601)
- [x] The bank contains 125 MCQs and 30 written questions. The first Nyquist and Shannon lesson has local handout citations and arithmetic checks. [Course data](../../data/courses/cs601) · [Pilot evidence](course-pilot-test-evidence.md)
- [ ] Confirm the actual midterm cutoff against a current VU schedule or dated paper before treating the site's 1–115 versus 116–220 split as authoritative. The current source notes assign module ranges to terms but link only to the course landing page. [Sources](../../data/courses/cs601/sources.json)
- [ ] Resolve the three documents in the CS601 handout folder by cover and content. The catalog audit found CS602 and requirements-engineering material filed there. [Data audit](../audits/course-data.md)
- [ ] Deduplicate the 33 catalog midterm files against the separate CS601 archive before counting topic recurrence. Separate revision notes, quizzes, student compilations, and recalled papers.
- [ ] Audit all 125 MCQ keys and 30 written answers. The course has 46 numerical MCQs, so recalculate each formula and inspect whether the correct option is distinguishable by wording or length. Existing CRC and PPP corrections have passed a targeted check, but the full bank has not. [Data audit](../audits/course-data.md)
- [ ] Resolve glossary abbreviations by topic or term. `STP` has different midterm and final expansions. [Glossary](../../data/courses/cs601/glossary.json)

## Remaining course queue

For every row, run the seven review steps above for both midterm and final. The existing package validator and first sourced lesson are complete. Full item-level editorial review is open. [Rollout queue](course-rollout-queue.md) · [Data audit](../audits/course-data.md)

| Course | Source intake | Topic map | Question review | Independent review |
| --- | --- | --- | --- | --- |
| CS101 | [ ] | [ ] | [ ] | [ ] |
| CS201 | [ ] | [ ] | [ ] | [ ] |
| CS301 | [ ] | [ ] | [ ] | [ ] |
| CS302 | [ ] | [ ] | [ ] | [ ] |
| CS304 | [ ] | [ ] | [ ] | [ ] |
| CS403 | [ ] | [ ] | [ ] | [ ] |
| CS411 | [ ] | [ ] | [ ] | [ ] |
| CS501 | [ ] | [ ] | [ ] | [ ] |
| CS604 | [ ] | [ ] | [ ] | [ ] |
| CS610 | [ ] | [ ] | [ ] | [ ] |
| ENG101 | [ ] | [ ] | [ ] | [ ] |
| ENG201 | [ ] | [ ] | [ ] | [ ] |
| ISL202 | [ ] | [ ] | [ ] | [ ] |
| MGT101 | [ ] | [ ] | [ ] | [ ] |
| MTH101 | [ ] | [ ] | [ ] | [ ] |
| PAK301 | [ ] | [ ] | [ ] | [ ] |

Known intake priorities are the thin MTH101 and PAK301 final collections, both ISL202 terms, the ENG201 cutoff dispute, and duplicate-heavy CS302, CS403, and CS610 finals. [Rollout queue](course-rollout-queue.md)
