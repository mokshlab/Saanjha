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
| UI-01 | Frontend and UX | N | Frontend flows are integrated; support final UI verification as needed |
| API-01 | Backend and data | M | Feature verification, media checks, and final evaluator readiness |
| EXP-01 | Experiments and integration | H | Concurrency evidence and demo preparation |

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

- Backend automated suite currently passes **27/27 tests**.
- Frontend lint and production build pass; Vite reports a non-blocking JavaScript chunk-size warning at about 665 kB.
- Manual verification on 14 November 2026 passed public privacy, reservation creation, buyer access, seller access, seller activity, cancellation privacy, five-minute expiry, expiry notification visibility, handover, unauthorized access, admin approval, admin rejection, the complete evaluator workflow, and the final backend security review.
- Student report submission and admin review were browser-tested end-to-end against a temporary in-memory backend.
- The report UI was checked at mobile width; the no-horizontal-overflow check passed.
- Cloudinary video upload/playback against real credentials remains unverified.

## N Frontend Contribution — integrated

The following UI work is integrated in the current build:

- Student report form and personal report history (`frontend/src/pages/ReportCenter.jsx`).
- Listing and student reporting entry points from listing details.
- Admin report queue with open/resolved/rejected filters and resolve/reject actions (`frontend/src/pages/AdminReports.jsx`).
- Listing video upload UI with supported-format, 80 MB, and 90-second client checks, upload progress, and playback (`frontend/src/components/ListingVideoManager.jsx`).
- Listing detail video playback and navigation links for student/admin reports.

The report submission/review flow has passed an isolated browser test and backend route tests. The owner should still rehearse it with clean accounts before the evaluation. The video UI and API are integrated, but real Cloudinary upload/playback and failed-upload cleanup have not been verified.

## Current Backlog

| ID | Task | Area | Status | Acceptance check |
|---|---|---|---|---|
| AUTH-01 | Build student registration/login/OTP screens | UI/API | DONE | Registration, campus email validation, password policy, four-digit OTP, JWT session, and logout passed manual verification |
| LIST-01 | Build listing creation and edit form | UI | DONE | Authenticated submission accepts at least two images, categories, condition, and zero price; manual verification passed |
| LIST-03 | Add listing edit approval rules | API | DONE | Sensitive edits leave discovery until admin approval; manual verification passed |
| LIST-02 | Implement Cloudinary media handling | API | REVIEW | Image local fallback is implemented; real Cloudinary video verification is tracked under MEDIA-01 |
| MOD-01 | Build admin moderation screen | UI/API | DONE | Admin approval and rejection behavior passed manual verification |
| RES-01 | Design Reservation and ItemJourney models | API | DONE | Schema supports one active reservation, expiry, and history |
| RES-02 | Implement atomic first-come-first-served reservation | API | REVIEW | Concurrent attempts produce at most one winner |
| RES-03 | Add expiry and cancellation notifications | API/UI | DONE | Expiry/cancellation notifications are surfaced in My Reservations and refreshed automatically; manual verification passed |
| HAND-01 | Add buyer code and seller confirmation | API/UI | DONE | Seller enters the buyer's code through My Listings; successful entry marks listing sold and records handover |
| TEST-01 | Add core reservation tests | EXP | DONE | Core listing, reservation, handover, expiry, and transaction rollback invariants are covered |
| EXP-01 | Run reservation concurrency experiment | EXP | REVIEW | Runner reports raw status counts and winner count for supplied tokens |
| MEDIA-01 | Verify real Cloudinary video workflow | API/UI | HUMAN VERIFICATION PENDING | Upload and play a valid video with real credentials; check size/duration rejection and failure cleanup |
| EXP-02 | Add campus-word search comparison | EXP | BACKLOG | Held-out queries produce transparent metrics |
| WANT-01 | Build Wanted Board | UI/API | BACKLOG | Only start after reservation flow is reliable |
| DEMO-01 | Prepare evaluator demo evidence | EXP | HUMAN VERIFICATION PENDING | Register/list/approve/search/reserve/handover path is rehearsed |

## Final-Phase M Priority

The mid-term phase is complete. M should now focus on feature completion for the final working-project evaluation, not broad refactoring or optimization.

| Priority | M task | Status | Definition of done |
|---|---|---|---|
| P0 | Complete the real reservation evaluator workflow | DONE | Two student accounts and one admin completed registration, listing approval, reservation, cancellation, five-minute expiry, notification, handover, and sold-state checks |
| P0 | Verify private pickup and contact visibility | DONE | Public, buyer, seller, cancelled, and expired account checks passed manually on 14 November 2026 |
| P1 | Rehearse reports and admin review | HUMAN VERIFICATION PENDING | API/UI are integrated; isolated browser and route tests pass; owner should rehearse with clean accounts |
| P1 | Complete reservation activity and notification visibility | DONE | Buyer and seller can see relevant reservation, cancellation, expiry, and handover history; expiry notification visibility passed manual verification |
| P1 | Verify Cloudinary video flow | HUMAN VERIFICATION PENDING | Backend/UI are integrated; test upload, playback, limits, and cleanup against real credentials |
| P1 | Run reservation concurrency evidence | REVIEW | Concurrent attempts produce one winner and a consistent final listing state, with raw results recorded |
| P2 | Final deployment and demo readiness | BACKLOG | Environment, Atlas persistence, admin access, media storage, clean demo data, and final evidence are ready |

## Remaining Important M Tasks

1. Rehearse student report submission and admin review with clean accounts.
2. Verify real Cloudinary video upload/playback, limits, and failed-upload cleanup.
3. Run the reservation concurrency experiment and save truthful raw results.
4. Prepare deployment readiness: Atlas persistence, production environment, admin setup, media, and clean demo data.

Reports/admin review are integrated and passed an isolated end-to-end check; final owner rehearsal remains. Video upload/playback is integrated, but real Cloudinary verification remains.

Wanted Board, search experiments, bundle optimization, and broad refactoring remain deferred.

## Team Rules

- One active task per person at a time.
- Keep tasks small enough to finish in one working session where possible.
- Update status before starting and after verification.
- Every completed task must state the proving command or manual check in its pull request or issue.
- Multi-file and user-facing features must remain `HUMAN VERIFICATION PENDING` until the owning teammate confirms the real workflow.
- Do not mark a backend route `DONE` until the connected user workflow is verified.
- Keep the current demo path more important than optional polish.
- M, N, and H may work on any area when coordinated; the named owner remains responsible for final integration and verification.

## Demo and Release Rules

- Record changed files, proving commands, manual checks, and remaining gaps for each milestone.
- A feature stays `REVIEW` or `HUMAN VERIFICATION PENDING` until the owner confirms the connected workflow. Do not claim teammate sign-off without confirmation.
- Keep commits small and truthful. Push a verified milestone soon after it is complete instead of combining many days of work or inventing dates.
- Before a push, review the staged file list and exclude secrets, `.local/`, dependencies, builds, uploads, and unrelated pending work.
- Every feature demo must state the expected user result, run its narrowest automated check, run the real workflow where possible, and record pass/fail/blocker evidence.
- Use a short, clear commit message. Never infer or fabricate dates or test results.

## Pushed Scope Check

The current GitHub `main` scope includes authentication, listings and moderation, reservations and handover, reports and admin review, listing video UI/API, focused tests, the concurrency runner, and contact messaging. Report review passed an isolated test; real Cloudinary video upload and concurrency experiment evidence remain outstanding.

No task in this scope is marked `DONE` without owner verification.

## Current Evaluator Boundary

The current build contains connected authentication, listing, reservation, handover, report, and admin moderation workflows, plus listing video upload/playback UI. Real Cloudinary video verification, reservation concurrency evidence, deployment readiness, and final owner-run rehearsal remain before delivery.
