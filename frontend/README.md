# Saanjha Frontend

Saanjha is a campus reuse platform that helps students list useful belongings and find items offered by other students. This React frontend connects to the project API for browsing, accounts, listings, reservations, reports, and administration.

## Features Implemented

### User Interface
- Responsive layout for desktop and mobile screens.
- Navigation across the main application pages.
- Listing browsing, search, filtering, and sorting.
- Individual listing details.

### Authentication UI
- Registration and login pages connected to `/api/auth`.
- Campus email validation and backend OTP verification.
- Registration password guidance with an 8-character minimum, a letter, and a number.
- Four-digit OTP input with numeric-only validation and development terminal fallback.
- JWT session storage and protected route checks.
- Logged-in user name in the navigation bar.
- Logout functionality.

### Listings and Reservations
- Browse approved listings from the backend with search, filtering, and sorting. Search matches all query words in any order, recognizes curated synonyms for bikes/cycles, books/textbooks, and headphones/headsets, and ranks title/category matches above description/pickup matches. Explicit price/newest sorting remains in effect.
- Show clearly labeled, read-only sample listings when the public listings API is unavailable.
- Authenticated listing submission with at least two images, condition, categories, and zero price support.
- Backend-backed My Listings retrieval and seller edits.
- Seller listing deletion with protection for reserved and sold items.
- Contact page connected to the backend contact-message route.
- Listing detail, reservation, confirmation, My Reservations, and My Listings handover views are connected to the reservation APIs.
- Reservation cancellation, expiry refresh, notifications, seller handover controls, seller-side buyer contact display, and structured buyer meet-up details are implemented and manually verified.
- Student report submission and personal report history are connected to the report API.
- Admin report review supports open/resolved/rejected filters and resolve/reject actions.
- Listing owners can upload one optional video; listing details and My Listings support video playback and management.

### Admin Moderation
- Admin moderation UI loads pending listings from the backend.
- Admin approve/reject actions use the moderation API.
- Admin listing management and user-status controls are available through the protected admin routes.
- Approval and rejection behavior has been manually verified.

### Route Protection
- Client-side route guards guide access to profile, listings, reservations, report submission, admin reports, and reservation confirmation; the backend remains responsible for authorization.

## Technology Stack

- React
- Vite
- JavaScript
- CSS
- React Router
- Browser localStorage for JWT session and profile display data
- Axios for connected API calls

## Project Structure

```text
frontend/
├── src/
│   ├── pages/
│   │   ├── AuthPage.jsx
│   │   ├── AdminModeration.jsx
│   │   ├── AdminReports.jsx
│   │   ├── ListingDetails.jsx
│   │   ├── MyListings.jsx
│   │   ├── MyReservations.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── ReportCenter.jsx
│   │   └── ReservationConfirmation.jsx
│   ├── components/
│   │   ├── ListingForm.jsx
│   │   └── ListingVideoManager.jsx
│   ├── App.jsx
│   ├── HomePage.jsx
│   ├── search.js
│   ├── index.css
│   └── main.jsx
├── public/
│   └── demo-images/
├── test/
│   └── search.test.js
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites
- Node.js
- npm

### Installation

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

Run the focused search behavior tests with `npm test`.

For a disposable backend with sample approved listings and temporary demo accounts, start `npm run demo:start` from `backend/` instead of `npm run dev`. Start the frontend separately as above. The backend prints the one-run password and OTP codes; its data is held in memory and discarded on exit.

The demo database is isolated, but media uploads may use configured local storage or Cloudinary. Confirm the destination and use disposable, non-private files.

### Environment Configuration

The Vite development server and API proxy read configuration from the root `.local/.env` file.

Configure the following variables there before starting the development server:

- `VITE_FRONTEND_PORT`
- `VITE_BACKEND_URL`
- `VITE_API_BASE_URL`

Use the values supplied by the project team. Do not commit secrets or private credentials.

## Verification and Release Notes

The complete manual evaluator workflow passed on **16 December 2026**, including authentication, listing moderation, reservations and handover, reports and admin review, Brevo OTP delivery, and Cloudinary video upload/playback. The connected disposable demo also verified the curated search examples and preserved explicit sorting.

Frontend search tests pass **5/5**; lint and production build pass. The build currently reports a non-blocking JavaScript chunk-size warning of about 666 kB.

If the listings API is unavailable, the homepage displays clearly marked sample previews. These are not live listings and cannot be reserved or reported. Client-side route guards improve navigation but do not replace API authorization.

The disposable demo uses an in-memory database that is discarded on exit. Media uploads may still use configured local storage or Cloudinary. Confirm the destination and use disposable, non-private files.

---

**Project:** Saanjha  
**Repository:** https://github.com/mokshlab/Saanjha  
**Contribution Area:** Frontend Development