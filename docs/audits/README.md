# VU PrepHub audit

The audit covers the current repository and the local preview. Keep the [rollout queue](../plans/course-rollout-queue.md) as the record of course coverage.

| Area | What was audited | Report |
| --- | --- | --- |
| Course material | 18 course packages, 19 reader lessons and citation records, 2,810 assessment records, and a hash inventory of 786 local PDFs | [Course data](course-data.md) |
| Student experience | Public navigation, workspace routing and state, sign-in return, practice interaction, and the local CS401 guide | [Site experience](site-experience.md) |
| Site security | Firebase access checks and rules, exam payloads, JazzCash order-state handling, Hosting exclusions, and the local preview boundary | [Site security](site-security.md) |

The course audit corrected independently checked examples and answers, including two cyclic redundancy check calculations. It retained the source PDFs and recorded duplicates and files whose contents identify a different course. The site audit fixed navigation and interaction defects, and the security pass tightened owner access, denied foreign origins on the local preview, neutralized outgoing quiz option formatting, and prevented late payment updates from undoing a paid order.

## Verification

- All 18 course packages, 19 citation records, 9 data-integrity tests, and 20 backend checks passed. Firestore ingestion was dry-run for all 18 course packages.
- Local HTTP checks confirmed 11 page routes, 19 protected lesson routes, 36 linked questions, and guest denials across all 18 courses.
- All 2,270 outbound multiple-choice option sets and 18 public samples were checked for answer-revealing Markdown emphasis. The original choice wording remains available for editorial review.
- The site review used source checks, simulated page interactions, and local HTTP tests. The browser surface was unavailable during this audit. The audit did not use a live merchant account, deploy Firebase changes, or test deployed access rules.

## Open release work

Timed exam results still need to bind to the exact set of questions issued to the student. Verify the deployed Hosting exclusions and updated rules in staging, then confirm the merchant inquiry evidence and state transitions with JazzCash sandbox fixtures. Complete the desktop and mobile interaction checks in a browser.

Content work still includes item-by-item factual review of the full question banks, the ENG201 term split, unduplicated term evidence, and expansion beyond the first sourced lessons. The audit distinguishes automated coverage from the subset of examples and answers checked manually.
