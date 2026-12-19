# Saanjha

### Give useful things a second life on campus.

Saanjha is a campus-only reuse platform where students can pass on books, cycles, electronics, furniture, and sports equipment to other students who need them.

It replaces scattered chat-group posts with a clearer journey:

```text
Register with a campus email
	-> list an item
	-> admin approval
	-> discover and reserve
	-> meet on campus
	-> confirm the handover
```

## Why It Matters

Campus resale is often difficult to search, difficult to trust, and easy to lose in a busy chat group. Saanjha brings the useful parts into one focused flow:

- Searchable campus listings
- Campus email and OTP identity checks
- Admin approval before public discovery
- Seller ownership and listing history
- One active reservation per buyer
- Expiry, cancellation, and handover records
- In-person pickup with no online payment or delivery dependency

## Evaluator Build

The current build includes:

- React/Vite frontend with responsive Saanjha design
- Express/Mongoose backend with MongoDB persistence and a development-only in-memory fallback
- Student and admin authentication with JWT, bcrypt, and four-digit OTP
- New registrations require passwords with at least 8 characters, one letter, and one number
- Backend-connected listing submission with at least two images and free-item support
- Seller-owned My Listings retrieval and editing
- Listing approval rules for sensitive edits
- API-connected admin moderation for pending listings and approve/reject actions
- Admin listing management, including viewing all listings and deleting listings
- Protected seller listing deletion for reserved or sold items
- Contact page and backend contact-message route
- Atomic reservation and one-active-reservation enforcement
- Reservation duration presets, expiry, cancellation, notifications, and handover confirmation
- Item journey history, focused backend tests, and a concurrency experiment runner
- Student report submission/history and admin report review
- Optional listing video upload and playback, with Cloudinary required for video storage
- Optional Cloudinary image storage with local development fallback
- Clearly marked, read-only sample listings when the public listings API is unavailable
- Campus-aware multi-word search matches curated synonyms, requires every query word, and ranks title/category matches above description and pickup matches

## System Design at a Glance

The React and Vite frontend communicates with an Express REST API. The backend applies authentication, role checks, validation, and reservation rules before reading or updating data through Mongoose. MongoDB is the persistent database target; a disposable in-memory database is available for development and demonstrations. SMTP handles OTP email, while Cloudinary is used for optional listing media.

Reservation safety is supported by conditional listing updates, database transactions, and unique indexes for active reservations. The frontend improves navigation and access control, but backend authorization remains the security boundary.

## Final Evaluation Guide

### Verification summary

The complete manual evaluator workflow passed on **16 December 2026**. Checks covered campus registration and OTP login/logout; listing submission, editing, approval, and discovery; responsive layouts; reservation, cancellation, expiry, notifications, privacy, and handover; and student reports with admin review. Real Brevo OTP delivery and Cloudinary video upload/playback were also verified.

- Reservation concurrency experiment: **PASS**; concurrent attempts produced one active reservation and a consistent listing state.
- Backend automated tests: **30/30 passed**.
- Frontend search tests: **5/5 passed**; lint and production build passed.
- Connected-demo search check: six seeded listings loaded; `bike` found the bicycle, `headset wireless` found the headphones, and explicit price sorting remained effective.
- The production build reports a non-blocking JavaScript chunk-size warning of about 666 kB.

### Evaluator walkthrough

The following demonstration follows the main student and administrator journey. Each workflow has been manually verified.

1. Start the isolated backend demo with `cd backend` and `npm run demo:start`.
2. In a second terminal, start the frontend with `cd frontend` and `npm run dev`.
3. Search for `bike`, `headset wireless`, and `book`; confirm synonym matching and sorting.
4. Register with a campus email and verify the four-digit OTP, or use one of the temporary demo accounts.
5. Submit a listing with two images and price `0`; confirm it appears in **My Listings**.
6. Edit a sensitive field, approve the listing as admin, and confirm it returns to public browsing.
7. Reserve the listing from a second student account; check the duration and participant-only pickup/contact details.
8. Cancel a reservation and confirm the listing is released.
9. Use the temporary five-minute duration on a separate item; confirm expiry, listing release, and notification.
10. Reserve again and complete the handover with the code; confirm the listing becomes sold.
11. Submit a student report, then review it as an admin.
12. Upload a disposable video through Cloudinary and check playback.
13. Run backend tests with `cd backend` and `npm test`; run frontend checks with `cd frontend`, `npm test`, `npm run lint`, and `npm run build`.
14. Outside the SMTP-disabled demo, verify OTP delivery through the configured Brevo account.

## Scope

Saanjha is intentionally resale-only. It does not include food ordering, vendors, shopping carts, online payments, refunds, or delivery workflows.

## Run Locally

Install dependencies:

```bash
cd backend
npm install

cd ../frontend
npm install
```

Copy `.env.example` to `.local/.env`, then set the campus configuration, a unique `JWT_SECRET`, database settings, and optional SMTP or Cloudinary values. Keep real credentials in `.local/.env`; never commit them.

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5174`. The frontend proxies API requests to `http://127.0.0.1:3101`.

When SMTP is unavailable in development, the backend prints the four-digit OTP in the backend terminal. Do not rely on terminal OTP logging in production.
If the listings API is unavailable, the homepage displays sample preview listings. These are not stored data; reservation and reporting actions are intentionally unavailable for them.

## Isolated Prototype Demo

For a repeatable demonstration without touching the configured database, start the backend with `cd backend` and `npm run demo:start`. This creates an in-memory database with sample approved listings and temporary student/admin accounts, then starts the API on port `3101`. The database is discarded when the process stops; the command refuses to run outside development mode and will not use `MONGODB_URI`.

The backend terminal prints the temporary account emails, a random password for this run, and student OTP codes when requested. SMTP is disabled for this demo process, so no email is sent. Start the frontend separately with `cd frontend` and `npm run dev`. Use the printed student accounts to show OTP login, reservation, cancellation, and handover; use the printed admin account to show moderation and report review.

The demo isolates the database, but uploaded media may still use the configured local storage or Cloudinary credentials. Use only disposable, non-private test files, and confirm the media destination before uploading.

Do not use these temporary accounts as real campus accounts. Restarting the demo resets its database and generates a new password.

## Documentation

- [TASK_BOARD.md](TASK_BOARD.md) - public-safe project status and evaluator scope.
- [PROJECT_MASTER_CONTEXT_v2.txt](PROJECT_MASTER_CONTEXT_v2.txt) - product, implementation, academic report, and risk context.
- [frontend/README.md](frontend/README.md) - frontend setup and implementation notes.
