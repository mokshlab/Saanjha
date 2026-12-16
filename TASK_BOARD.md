# Saanjha Task Board

Public-safe project tracking for the evaluator demo. Do not add credentials, private academic notes, API keys, or personal contact information here.

## Statuses

- `BACKLOG` - understood but not started.
- `IN PROGRESS` - one teammate is actively working on it.
- `REVIEW` - implementation exists and needs another teammate to verify it.
- `HUMAN VERIFICATION PENDING` - automated checks pass, but the owning teammate must manually test the real workflow.
- `DONE` - tested and ready to demonstrate.
- `BLOCKED` - needs a decision or external dependency.

## Working Areas

| ID | Area | Owner | Current focus |
|---|---|---|---|
| UI-01 | Frontend and UX | N | Integrated frontend; support maintenance and final demonstration |
| API-01 | Backend and data | M | Integrated API and data flows; support the final demonstration |
| EXP-01 | Experiments and integration | H | Verification complete; prepare final demonstration |

## M Contribution Record

This record describes the work merged from **M**. Backend features remain subject to connected workflow verification where noted.

### Authentication and account safety

- Implemented campus-domain registration validation.
- Implemented password rules requiring at least eight characters, a letter, and a number.
- Implemented four-digit OTP generation, hashing, expiry, terminal development fallback, and OTP resend handling.
- Implemented JWT login, OTP verification, logout/session handling, invalid-payload handling, and duplicate-registration handling.
- Added login, registration, and OTP rate limiting.
- Added a five-attempt OTP verification limit.
- Added production checks for required JWT and administrator configuration.
- Removed the default production administrator password fallback.

### Listing and media backend

- Implemented authenticated listing creation and editing.
- Enforced at least two accepted images and non-negative prices, including free listings priced at zero.
- Added safe JSON validation for book details and tags.
- Integrated Multer image validation and local storage.
- Integrated optional Cloudinary image storage with local fallback.
- Implemented sensitive listing-edit approval rules.
- Implemented protected seller deletion and admin listing management.
- Added safe admin approval/rejection state transitions.

### Reservation and handover system

- Implemented Reservation and ItemJourney data models and active-reservation indexes.
- Implemented atomic reservation creation and one-active-reservation enforcement.
- Added MongoDB transaction protection for reservation creation, cancellation, expiry, and handover.
- Implemented expiry release, cancellation release, notifications, and item history events.
- Implemented hashed four-digit handover codes and seller-only handover confirmation.
- Added seller active-reservation retrieval for the My Listings handover flow.
- Added frontend reservation creation, cancellation, reservation status, expiry, notifications, and handover integration.
- Added participant-only pickup/contact privacy locally: public listing responses show only a general area; active participants receive exact pickup and the other participant's contact; historical access is redacted.
- Added a temporary five-minute reservation option for manual expiry testing.
- Seller handover cards now display the active buyer's contact email.

### Verification and evaluator support

- Added HTTP integration tests for reservation, cancellation, expiry, notification, duplicate protection, handover, and OTP limits.
- Added transaction rollback testing.
- Added privacy and reservation-activity integration tests.
- Repeatedly validated backend tests, backend syntax, frontend lint, frontend production builds, and diff checks.
- Updated the project README, task board, and project context with current status and verification evidence.

### Current contribution evidence

- Backend automated suite passes **30/30 tests**; focused frontend search tests pass **5/5**.
- Frontend lint and production build pass; the latest Vite build reports a non-blocking JavaScript chunk-size warning at about 666 kB.
- The complete manual evaluator workflow passed on **16 December 2026**, including authentication, listing creation and moderation, responsive layouts, reservations and handover, expiry and notifications, reports and admin review, Brevo OTP delivery, and Cloudinary video upload/playback.
- The isolated reservation concurrency experiment passed: competing buyers produced one active reservation and a consistent listing state.
- The connected disposable demo loaded six seeded listings; `bike` and `headset wireless` returned the expected items, and explicit low-price sorting was preserved.
- The report interface passed a mobile-width check without horizontal overflow.

## N Frontend Contribution — integrated

The following UI work is integrated in the current build:

- Student report form and personal report history (`frontend/src/pages/ReportCenter.jsx`).
- Listing and student reporting entry points from listing details.
- Admin report queue with open/resolved/rejected filters and resolve/reject actions (`frontend/src/pages/AdminReports.jsx`).
- Listing video upload UI with supported-format, 80 MB, and 90-second client checks, upload progress, and playback (`frontend/src/components/ListingVideoManager.jsx`).
- Listing detail video playback and navigation links for student/admin reports.

The report submission/review flow passed an isolated browser test and backend route tests. The full manual rehearsal and real Cloudinary video workflow passed on 16 December 2026.

## Current Backlog

| ID | Task | Area | Status | Acceptance check |
|---|---|---|---|---|
| AUTH-01 | Build student registration/login/OTP screens | UI/API | DONE | Registration, campus email validation, password policy, four-digit OTP, JWT session, and logout passed manual verification |
| LIST-01 | Build listing creation and edit form | UI | DONE | Authenticated submission accepts at least two images, categories, condition, and zero price; manual verification passed |
| LIST-03 | Add listing edit approval rules | API | DONE | Sensitive edits leave discovery until admin approval; manual verification passed |
| LIST-02 | Implement Cloudinary media handling | API | DONE | Local image fallback and Cloudinary media checks passed on 16 December 2026 |
| MOD-01 | Build admin moderation screen | UI/API | DONE | Admin approval and rejection behavior passed manual verification |
| RES-01 | Design Reservation and ItemJourney models | API | DONE | Schema supports one active reservation, expiry, and history |
| RES-02 | Implement atomic first-come-first-served reservation | API | DONE | Isolated concurrency experiment passed with one winner and a consistent final state |
| RES-03 | Add expiry and cancellation notifications | API/UI | DONE | Expiry/cancellation notifications are surfaced in My Reservations and refreshed automatically; manual verification passed |
| HAND-01 | Add buyer code and seller confirmation | API/UI | DONE | Seller enters the buyer's code through My Listings; successful entry marks listing sold and records handover |
| TEST-01 | Add core reservation tests | EXP | DONE | Core listing, reservation, handover, expiry, and transaction rollback invariants are covered |
| SEARCH-01 | Improve campus-aware listing search | UI | DONE | All query words must match in any order; curated synonyms work both ways; stronger title/category matches rank first unless the user selects another sort order |
| EXP-01 | Run reservation concurrency experiment | EXP | DONE | Isolated backend and distinct test buyers produced one winner and a consistent final state |
| EMAIL-01 | Verify Brevo OTP delivery | API | DONE | Real Brevo OTP delivery and verification passed on 16 December 2026 |
| MEDIA-01 | Verify real Cloudinary video workflow | API/UI | DONE | Cloudinary upload/playback and manual media checks passed on 16 December 2026 |
| EXP-02 | Evaluate campus-search relevance | EXP | BACKLOG | Compare the implemented curated synonyms with plain substring search on held-out queries; report transparent metrics |
| DEMO-01 | Prepare evaluator demo evidence | EXP | DONE | Complete manual evaluator rehearsal passed on 16 December 2026 |

## Final-Phase M Priority

The mid-term phase is complete. M should now focus on feature completion for the final working-project evaluation, not broad refactoring.

| Priority | M task | Status | Definition of done |
|---|---|---|---|
| P0 | Complete the real reservation evaluator workflow | DONE | Two student accounts and one admin completed registration, listing approval, reservation, cancellation, five-minute expiry, notification, handover, and sold-state checks |
| P0 | Verify private pickup and contact visibility | DONE | Public, buyer, seller, cancelled, and expired states passed in the completed evaluator workflow |
| P1 | Complete clean evaluator rehearsal | DONE | Complete manual workflow passed on 16 December 2026 |
| P1 | Complete reservation activity and notification visibility | DONE | Buyer and seller can see relevant reservation, cancellation, expiry, and handover history; expiry notification visibility passed manual verification |
| P1 | Run reservation concurrency experiment | DONE | Isolated requests from distinct buyers produced one winner and a consistent final listing state |
| P1 | Verify Brevo OTP delivery | DONE | A real configured Brevo message was received and the OTP verified |
| P1 | Verify Cloudinary video flow | DONE | Upload, playback, limits, and failure checks passed |
Reports/admin review, the complete manual evaluator rehearsal, and real Brevo/Cloudinary checks are **PASS**.

Search-quality experiments and broad refactoring remain deferred.

## Team Rules

- One active task per person at a time.
- Keep tasks small enough to finish in one working session where possible.
- Update status before starting and after verification.
- Every completed task must state the proving command or manual check in its pull request or issue.
- Multi-file and user-facing features must remain `HUMAN VERIFICATION PENDING` until the owning teammate confirms the real workflow.
- Do not mark a backend route `DONE` until the connected user workflow is verified.
- Keep the current demo path more important than optional scope.
- M, N, and H may work on any area when coordinated; the named owner remains responsible for final integration and verification.

## Demo and Release Rules

- Record changed files, proving commands, manual checks, and remaining gaps for each milestone.
- A feature stays `REVIEW` or `HUMAN VERIFICATION PENDING` until the owner confirms the connected workflow. Do not claim teammate sign-off without confirmation.
- Keep commits small and truthful. Push a verified milestone soon after it is complete instead of combining many days of work or inventing dates.
- Before a push, review the staged file list and exclude secrets, `.local/`, dependencies, builds, uploads, and unrelated pending work.
- Every feature demo must state the expected user result, run its narrowest automated check, run the real workflow where possible, and record pass/fail/blocker evidence.
- Use a short, clear commit message. Never infer or fabricate dates or test results.

## Current Evaluator Scope

The evaluator prototype includes campus authentication, listings and moderation, reservations and handover, reports and admin review, listing video, campus-aware search, contact messaging, and an isolated demonstration mode. The manual workflows, provider checks, and concurrency experiment are **PASS**.

No task in this scope is marked `DONE` without owner verification.

## Current Evaluator Boundary

Manual authentication, listing, reservation, handover, report, moderation, Brevo, Cloudinary, and concurrency checks are **PASS**.
