# Course reader navigation

Planning spec. Use the local CS401 reader to test the interaction model, then validate it inside the authenticated workspace before rolling it out to the other courses.

## What the repository shows today

| Current behavior | What a student needs next |
| --- | --- |
| The local CS401 reader shows one topic at a time, with chapter and topic links, previous and next, in-place glossary definitions, and shareable chapter hashes. The menu starts collapsed on narrow screens. | Keep the focused reading experience. Add a way to jump straight to a known term or topic and a way to pick up where the student left off. |
| Topic numbering and available chapters are tied to the CS401 HTML. A missing topic falls back to the first topic in the chapter. | Generate chapter and lesson links from each course’s outline. Provide a clear recovery page when a saved link no longer maps to a lesson. |
| The workspace has Overview, Lessons, Practice, Mind Map, and Glossary & Sources. The term is tracked separately for lessons and exams. The URL only sets the course, and planner links use a phase ID and section position. | Make the current course and term visible once. Use stable topic IDs so a planner, glossary, search result, quiz explanation, or bookmark opens the exact lesson. |
| The workspace can search glossary entries and highlight mind map concepts. Neither reaches all course lessons. | Provide one course search with typed results and a clear next action. |
| The local reader fetches static CS401 fragments. The hosting configuration excludes those fragments. The hosted workspace uses callable APIs with course-access checks. | Reuse the reader interaction in the authenticated workspace and use the existing entitlement boundary for the outline, search, lesson body, media, and practice. |

Repository references are [the CS401 reader](../../web/cs401-guide/guide.js), [the workspace](../../web/js/workspace-app.js), [the hosting configuration](../../firebase.json), and [the course access guard](../../functions/auth-guard.js).

## Student experience

### Three destinations

Show the selected **course and term** once, above **Plan**, **Learn**, and **Practice**. Add a labeled **Search course** action accessible in all three. Keep the selected course and term visible as the student moves between these destinations.

- **Plan** opens the next task and the current day’s estimate. A returning student sees **Continue studying** first. A new student can select a goal and available time or open the course outline directly. A one-day sprint links to the prioritized topics and a short drill. A guided plan links to the next exact chapter and lesson and offers an overdue-task reschedule when that feature ships.
- **Learn** presents one lesson and a compact outline. Show the course, term, chapter, and lesson location. Retain Beginner, In depth, Exam sprint, and Recall check as choices inside the same lesson. Put the mind map, glossary, and cited sources under **Reference** in the outline. On a phone, use the existing collapsed Contents pattern and show the current chapter and lesson in its label. Give the pager named previous and next links, including across chapter boundaries.
- **Practice** opens topic drills or a term-wide timed mock. From a lesson, preselect that topic. After grading, provide **Review lesson** on each explanation so mistakes lead back to the exact concept. If a timed attempt is active, keep its course, term, and timer fixed when the learner checks the outline. Require an explicit **End attempt** action before replacing it with another attempt.

Use descriptive labels such as **Next · Relative jumps**, **Open lesson**, and **Practise these 8 questions** wherever the target is known. Keep the single best next action visually prominent. Keep the remaining controls available through the same small set of destinations.

### Search and deep links

- Start with current-course and current-term search over approved outline titles, reviewed aliases, glossary terms, and practice topic metadata. Group results under **Lessons**, **Glossary**, and **Practice**. Use a regular search field and keyboard-reachable links. Show the chapter and term under each result. Omit answer text from the search index and results.
- Prioritize exact acronym or mnemonic matches, then exact titles and aliases, then prefix matches. Search is case-insensitive while displayed mnemonics retain their original spelling. Fixture examples include `CS` returning Code Segment, `JMP` returning jump topics, and `physical address` finding segmented addressing. Match short acronyms at token boundaries.
- For zero results, offer **Browse contents** and a clearly labeled **Search both terms** action. Show the term beside each cross-term result. Selecting one updates the term visibly before opening the destination.
- Adopt durable IDs from the reviewed content plan. A proposed link is `/workspace?course=CS401&term=midterm&view=learn&lesson=segmented-addressing`. Validate identifiers against the authorized outline. Store aliases for reviewed legacy links and renamed IDs. Use the same route model for planner steps, search, the pager, and practice feedback. An explicit link takes precedence over a remembered location in the same course.
- Browser back and forward restore course, term, view, and lesson and focus the destination heading for full navigation. Back from a search result restores the query and results where possible. Opening a glossary hint or changing explanation depth keeps the lesson in place.

### Resume, accessibility, and recovery

- Save the last successfully opened lesson and study depth per account, course, and term. Keep first return simple with **Continue studying**, its lesson title, and a route to the outline. Store identifiers and preferences only. If preferences are device-local initially, label that behavior. Update completion progress when a student marks a lesson complete or passes a checkpoint.
- Keep glossary hints beside their words and within the viewport. Hover, keyboard focus, and tap show the same short definition. Escape or tapping away dismisses it. Provide an accessible description and a glossary reference. Opening a definition keeps the current URL, scroll position, and keyboard focus. Check repeated mnemonics, code samples, and narrow screens.
- Provide a Skip to lesson link, visible focus, semantic headings and landmarks, and aria-current on the active navigation link. Reset a collapsed mobile outline to its current chapter when reopened. Horizontal scrolling is confined to wide code or tables, and diagrams have text equivalents.
- A slow or failed fetch preserves the current navigation context and offers **Retry**. A deleted or unmapped lesson offers the authorized course outline with a brief message. An unauthorized link offers sign-in or enrollment without course content or detailed search results. On sign-in return, revalidate public route parameters and current entitlement. Clear authorized view and transient search data on sign-out or access loss. Rapid changes use the latest route and discard stale responses.

## Deliver in order

1. Prototype course and term controls, the three destinations, named pager, and mobile outline using the existing CS401 local guide. Agree on immutable lesson IDs and map existing CS401 example links.
2. Adapt the authenticated workspace for CS401. Load its approved outline and lesson bodies through the protected content path. Add scoped search, resume, and drill back-links while keeping existing practice and planner inputs functional.
3. Pilot the data-driven reader with CS601. A second course must work through a validated outline, lesson package, and glossary without copying the CS401 application or adding course-specific branches to the renderer. Repeat the same accepted experience across the queue.
4. Stage approved content locally or in a protected test environment. Retain the existing local CS401 link as a reference. Release only after the course and access checks in the [security review](../security-review.md) pass.

## Browser acceptance checklist

- [ ] From the course home, a first-time student opens the first CS401 lesson in two selections or fewer and can find the next lesson. A returning student reaches their saved lesson from **Continue studying** in one selection.
- [ ] A learner with a paper tomorrow can reach the correct term’s sprint, open its first review lesson, and start its suggested practice without switching terms. A practice-first learner can go directly to a drill without setting up a plan.
- [ ] A guided-plan link, a search result, and a graded-question explanation open the same intended lesson ID. Confirm deep-link reload, back and forward, term isolation, course switching, and legacy link recovery.
- [ ] At desktop and phone widths, verify Contents, named pager, search results, keyboard focus, screen reader navigation, and terms including CS and JMP. Opening and dismissing a glossary hint leaves the scroll position and route unchanged.
- [ ] Check zero results, malformed or unavailable links, slow or failed content, rapid course or term switching, and sign-out on a shared device. No stale lesson appears under a new course or term.
- [ ] Check signed-out, wrong-course, and expired access for outline, search, lesson bodies, diagrams, resume records, and attempt data. Confirm protected content and answers are absent from publicly served assets.
- [ ] Repeat the same browser checks for CS601 using the shared reader and a distinct content package. Record build, browser and device, tester, and pass or failure for each check.
