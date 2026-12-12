# VU PrepHub learning product board

See the [course rollout plan](plans/course-rollout-plan.md) for the production team, navigation specification, source findings, and active ordering of the course jobs.

Start with CS401 midterm. Prove that a student can choose a study path, start a useful session, and return to the right place. Then finish both terms of the pilot course and use what students learned from it to sequence the other courses.

## Learning paths

| Path | Student need | First session | Follow-through |
| --- | --- | --- | --- |
| Exam Sprint | My paper is tomorrow and I need to decide what to do first. | Choose the term and available minutes. Begin with prerequisites and assessed topics, then solve a worked example and recall the rule without looking. | Review missed topics and take a short mixed drill. Show the topics deferred by the time limit. |
| Exam Practice | I know the material and want to find gaps or rehearse the paper. | Choose timed or untimed practice, topic-specific or mixed, with the selected term visible. | Show scored attempts, explain distractors and written-answer marking points, and link to the exact lesson behind each mistake. |
| Guided Study | I have several weeks and want to learn the subject properly. | Choose an exam date or time horizon, days per week, and minutes per day. Start with the first prerequisite lesson. | Schedule short recall sessions, worked exercises, weekly checkpoints, and a mock exam. Rebalance future sessions when days are missed. |

The study planner recommends a path using structured inputs and explains the recommendation in one sentence. It can suggest Guided Study for a student with more than one month and Exam Sprint for a student with one day. Let students choose another path, keep completed work when they switch, and make Practice directly accessible. Account for the selected term and available minutes before showing any schedule. Label a default when the student skips an input.

## Feature boards

| Status | Owner | Work item | Evidence to close |
| --- | --- | --- | --- |
| In progress | Product and design | Design the workspace around course, term, current path, and one clear next action. Keep Study, Mind Map, Practice, and Sources easy to reach. | Pilot users can choose a path, find the correct term, and resume a lesson without guidance. Check keyboard focus, visible labels, and layout at mobile and desktop widths. |
| In progress | Frontend | Build the question-based planner and path switcher. | One-day and six-week inputs yield different sessions. Changing course or term displays its own plan. Refresh restores saved preferences. A student can jump directly to practice. |
| Backlog | Frontend | Add calendar-aware schedules and rescheduling for Guided Study. | The final planned session fits before the exam, days and minutes match the student’s availability, and skipped sessions can be moved without erasing progress. |
| Pilot checked | Frontend and content | Add Beginner, In depth, Exam sprint, and Recall check to one sourced CS401 objective. | All four views render from the same lesson. The CS401 midterm schedule opens the intended topic. Check the template with additional lesson types before expanding it. |
| Pilot checked | Course content | Build one CS401 pilot lesson from a specific official handout passage, with an independent worked example and recall prompt. | The worked address, alias, and wraparound calculations were reproduced. The lesson cites sections 1.8 and 2.7 of the official handout. |
| Backlog | Assessment | Link official objectives to practice, worked marking guides, and review of weak topics. | Questions have term and objective tags. Answer explanations, numerical steps, and marking points are reviewed. Recall attempts and timed exams both have a useful completion state. |
| In progress | Visual production | Build a CS401 diagram that explains a process or state change. | Labels, numeric values, and arrows match the worked example. Check legibility on a phone and include an equivalent text explanation. |
| Backlog | Visual production | Build a per-course visual queue and reusable diagram templates. | Each asset records its lesson, purpose, source references, and review status. Use original SVG for technical diagrams and images when photography or a historical primary source helps understanding. Verify factual labels and record attribution or image provenance. |
| In progress | Security | Review production versus local access, protected course content, exam answers, enrollment, and payment handling. | Record code and configuration evidence for each finding. Prioritize material exposure and authorization issues before publishing additional protected lessons. |
| Backlog | Security and QA | Close verified gating findings and verify production build contents. | Signed-out, unverified, expired, and wrong-course requests are denied. Public assets exclude protected course materials. Exam answers appear only in the applicable grading or review flow. Payment and entitlement tests pass. |
| Backlog | QA and product | Complete the CS401 three-path review before scaling. | Record test data, tasks, what students actually did, and any remaining issue. Recheck accessibility, mobile reading, navigation, and loading/error states after fixes. |

## Course-by-course board

Check a column only when its evidence is linked in the relevant course directory or this board. **Sources** means the term and topic map reconciles the official syllabus and handout editions. **Midterm** and **Final** mean the term’s coverage, worked answers, and practice are reviewed. **Adaptation** means Beginner, Full Explanation, and Exam Recap exist for the mapped objectives. **Visuals** means the required diagrams and images have passed content and accessibility review. **Review** means someone independent of the author verified a complete student journey and recorded the results.

| Order | Course | Sources | Midterm | Final | Adaptation | Visuals | Review | First visual or worked example |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | CS401 · Computer Architecture and Assembly Language Programming | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Segment-and-offset address trace |
| 02 | CS601 · Data Communication | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Signal sampling and line-coding waveforms |
| 03 | CS101 · Introduction to Computing | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Input, processing, memory, and output flow |
| 04 | CS201 · Introduction to Programming | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Step through a loop and trace variable changes |
| 05 | CS301 · Data Structures | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Binary search tree insertion and deletion |
| 06 | CS302 · Digital Logic Design | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Logic circuit, truth table, and timing trace |
| 07 | CS304 · Object Oriented Programming | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Class relationship with a polymorphic call trace |
| 08 | CS403 · Database Management Systems | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Entity-relationship diagram and matching query |
| 09 | CS411 · Visual Programming | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Routed event moving through a visual tree |
| 10 | CS501 · Advanced Computer Architecture | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Pipeline timing with a data hazard |
| 11 | CS604 · Operating Systems | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Scheduling timeline with calculated wait times |
| 12 | CS610 · Computer Networks | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Packet path between two subnets |
| 13 | ENG101 · English Comprehension | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Annotated passage with evidence for an inference |
| 14 | ENG201 · Business and Technical English Writing | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Annotated revision of a technical memo |
| 15 | ISL202 · Islamic Studies | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Concept map with handout citations and translated terms |
| 16 | MGT101 · Financial Accounting | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Journal-to-ledger-to-trial-balance walkthrough |
| 17 | MTH101 · Calculus and Analytical Geometry | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Derivative graph and worked extrema problem |
| 18 | PAK301 · Pakistan Studies | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | Sourced timeline of constitutional milestones |

The order after CS401 is provisional. CS601 is the second candidate because it has a separate revision pack and source PDFs to compare. MTH101 and PAK301 have no files under their local final-paper folders. Check the official final syllabus and handouts first, then flag any missing paper sources. Some local PDFs are misfiled or duplicated. Verify the title page and the actual term coverage before treating a paper as evidence.

## Course publishing checklist

- [ ] Record the official document title and edition, lecture or chapter, printed page and PDF page where they differ, and the source link where available. Resolve discrepancies between the handout, syllabus, local guide, and term metadata before publishing.
- [ ] Map every confirmed objective to a lesson and record its prerequisites. Label exam emphasis only where the evidence supports it. Use concise quotations where permitted and write original explanations, examples, and diagrams. Link longer official material at the source.
- [ ] Write a clear beginner entry, a complete explanation, one reproducible worked example, an exam recap, and a recall prompt with an answer. Expand unfamiliar abbreviations when they first appear.
- [ ] Make Guided Study cover the full map over time. Provide a scoped Exam Sprint and make its excluded topics visible. Link both to term-correct practice and written-answer marking guidance.
- [ ] Check paper provenance, correct answers, mathematical notation, code traces, and diagram labels. Log unreadable scans or missing sources. Record reviewer, date, and result beside the reviewed objective.
- [ ] Test the course from the workspace on mobile and desktop, with authorized and unauthorized accounts where applicable. Confirm the public build exposure matches the intended access of each lesson.

## Student review and delivery

The initial local browser walkthrough generated a one-day sprint and a 35-day guided plan, marked a study day complete, opened the CS401 segmented-addressing lesson from the schedule, and entered timed practice both directly and from the sprint. The 45-minute sprint assigned seven minutes to the timed drill. These are simulated journeys. Student sessions and mobile review are open.

The pilot uses the course’s existing weekly syllabus map and saves a single active plan per account and course on the current device. Calendar scheduling, retaining parallel term plans, and rescheduling around missed days are backlog work.

Run the same CS401 tasks with three student profiles or record when a task was simulated:

1. **Exam tomorrow.** Find the correct term, start a timed revision block, and identify what the sprint leaves out.
2. **Practice first.** Start a drill without setting up a schedule, explain why a missed answer was wrong, and reopen the relevant lesson.
3. **Six weeks to learn.** Generate a plan from a realistic weekly schedule, explain the first concept after studying it, and recover after skipping a session.

Record time to the first useful action, wrong turns, obstacles, ability to resume, and the student’s answer to one recall question. Review whether the planner adds unnecessary steps, whether the beginner view oversimplifies the syllabus, and whether the sprint gives a misleading sense of coverage. Prioritize changes that remove a reproducible blocker to studying.

Ship in stages. First verify one end-to-end CS401 midterm lesson and the three entry paths. Then complete CS401’s syllabus and bank reviews for both terms. Use the same checklist on CS601 to test that the approach transfers before expanding to the remaining courses.
