# VU PrepHub site experience audit

Reviewed the public entry points, the protected workspace, and the local CS401 reader. Local HTTP and simulated page tests form the verification record. The browser surface was unavailable during this audit.

## Fixed in the checkout

- Phase selection now travels with the workspace URL. Reload and history navigation can restore the selected phase and term. The sign-in return target is limited to same-origin workspace routes. [Workspace](../../web/js/workspace-app.js) · [Sign-in](../../web/login.html)
- Glossary terms can resolve by phase. CS601 uses STP for Shielded Twisted Pair in midterm and Spanning Tree Protocol in final. [Workspace glossary](../../web/js/workspace-app.js) · [Course glossary](../../data/courses/cs601/glossary.json)
- Search and practice rerenders preserve the relevant focus. Delayed grading and phase responses are checked against the active workspace before changing the displayed state. Public navigation can be dismissed with Escape. [Workspace](../../web/js/workspace-app.js) · [Public navigation](../../web/js/public-chrome.js)
- The account deletion and privacy pages describe the application’s observed sign-in and device-tracking behavior more accurately. Backend record and browser preference deletion remain separate work. [Account deletion](../../web/account-deletion.html) · [Privacy](../../web/privacy.html)

## Checks and open items

- Source route checks covered 19 HTML files and 99 internal references, including local CS401 chapter fragments. Local HTTP checks passed for 11 page routes. Protected lesson checks passed for 19 lessons and 36 mapped questions across 18 courses.
- Simulated checks covered phase history, sign-in return, and the two CS601 STP definitions. All 23 web JavaScript files or script blocks passed syntax checks. Rendered desktop and mobile layout, keyboard order, screen-reader behavior, and end-to-end sign-in and payment still need a real browser or staging verification.
- The full local CS401 reader and its chapter assets are intentionally excluded from production Hosting. Confirm the staged build contains the intended public routes and that course material remains accessible through the authorized workspace. [Hosting config](../../firebase.json) · [Security audit](site-security.md)
