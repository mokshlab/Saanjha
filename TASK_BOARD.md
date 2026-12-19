# Saanjha Task Board

Public-safe project tracking for the evaluator demo. Do not add credentials, private academic notes, API keys, or personal contact information here.

## Project Status

The evaluator prototype is complete. Core student, administrator, media, reservation, reporting, and search workflows have been verified.

## Working Areas

| ID | Area | Owner | Contribution |
|---|---|---|---|
| UI-01 | Frontend and UX | N | Integrated frontend; support maintenance and final demonstration |
| API-01 | Backend and data | M | Integrated API and data flows; support the final demonstration |
| EXP-01 | Experiments and integration | H | Verification complete; prepare final demonstration |

## M Contribution Record

This record summarizes the backend and data work completed by **M**.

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

## Completed Feature and Verification Record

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
| DEMO-01 | Prepare evaluator demo evidence | EXP | DONE | Complete manual evaluator rehearsal passed on 16 December 2026 |

## Current Evaluator Scope

The evaluator prototype includes campus authentication, listings and moderation, reservations and handover, reports and admin review, listing video, campus-aware search, contact messaging, and an isolated demonstration mode. The manual workflows, provider checks, and concurrency experiment are **PASS**.
