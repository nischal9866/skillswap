# SkillSwap — Peer-to-Peer Skill Exchange Platform

## 1. Project Overview

**SkillSwap** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) peer-to-peer skill exchange platform that connects individuals who want to learn new skills with peers who possess those skills and want to learn something in return.

---

## 2. Problem Statement

Many people want to acquire practical technical, creative, language, or lifestyle skills but face financial barriers to expensive bootcamps, courses, or private tutors. At the same time, millions of people already have valuable skills they are willing to teach—if they can receive meaningful learning in return.

---

## 3. Proposed Solution

SkillSwap replaces monetary course fees with **structured, reciprocal skill exchanges**. Using a canonical skill catalogue and a deterministic, explainable 100-point compatibility engine, the platform identifies two-way matches (User A teaches what User B wants, and User B teaches what User A wants), coordinates exchange requests, schedules timezone-aware learning sessions, and tracks accountability through post-session peer reviews.

---

## 4. Main Features

- **Secure Cookie-Based Authentication:** Registration, login, logout, and persistent session hydration using `bcryptjs` password hashing and JWTs stored in `httpOnly`, `SameSite=Lax` cookies with Origin/CSRF checks.
- **Profile & Guided Onboarding:** Multi-step onboarding covering biography, city/country location, languages, preferred learning mode (`Online`, `In-Person`, `Hybrid`), IANA timezone, weekly availability grid, and discovery privacy controls.
- **Canonical Skill Management:** Separate `Skills Offered` and `Skills Wanted` lists backed by a seeded canonical `Skill` catalogue with alias resolution (e.g., `python` → `Python Programming`) and duplicate entry prevention.
- **Deterministic Explainable Matching Engine:** Strict reciprocal matching with a transparent 100-point breakdown, search/category/mode/language/minimum-score filters, sorting, and pagination.
- **Exchange Request Workflow:** Send, inspect, accept, decline, and cancel requests with strict participant authorization, validated state transitions, and duplicate pending request prevention.
- **Learning Session Scheduling:** Propose, confirm, reschedule, complete, and cancel sessions linked to accepted exchanges with UTC storage and timezone-aware formatting.
- **Verified Peer Reviews & Reputation:** 1–5 star ratings and written feedback restricted to completed sessions, participants only, one review per user per session, automatically recalculating user reputation.

---

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM, Tailwind CSS, Axios, React Context API, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, Express Rate Limit |
| **Database** | MongoDB (compatible with MongoDB Atlas and local MongoDB) |
| **Testing** | Vitest, React Testing Library, `@testing-library/user-event`, Supertest, `mongodb-memory-server` |

---

## 6. Architecture

```mermaid
flowchart LR
    Browser["React SPA (Vite + Tailwind + Axios)"] -->|"HTTP-only Cookie + JSON (/api/v1)"| API["Express REST API"]
    API -->|"Auth, CSRF Origin, Zod Validation"| Middleware["Middleware Layer"]
    Middleware --> Controllers["Thin Controllers"]
    Controllers --> Services["Business Logic & Matching Service"]
    Services --> Models["Mongoose Schemas & Indexes"]
    Models --> MongoDB[("MongoDB / Atlas")]
```

### Key Architectural Decisions

- **HTTP-Only Cookies vs. Bearer Tokens:** Authentication tokens are issued in `httpOnly`, `SameSite=Lax` cookies (`Secure` in production) instead of `localStorage`, eliminating token theft via XSS while keeping `withCredentials: true` clean in Axios. State-changing endpoints are protected by CORS and Origin validation.
- **Canonical Skill Resolution:** Subdocuments on `User` store canonical slugs and `Skill` ObjectId references, allowing MongoDB to pre-filter true reciprocal candidates in a single indexed query before heuristic scoring runs.

---

## 7. Folder Structure

```text
skillswap/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Alert, Avatar, Badge, Button, EmptyState, Modal, Spinner
│   │   │   ├── forms/           # AvailabilityGrid
│   │   │   ├── layout/          # PublicLayout, AppLayout, ProtectedRoute
│   │   │   ├── matches/         # MatchCard, PartnerDetailsModal
│   │   │   ├── requests/        # RequestModal
│   │   │   ├── sessions/        # SessionModal, ReviewModal
│   │   │   └── skills/          # SkillFormModal
│   │   ├── constants/           # Categories, proficiency levels, timezones
│   │   ├── context/             # AuthContext
│   │   ├── pages/
│   │   │   ├── auth/            # LoginPage, RegisterPage, OnboardingPage
│   │   │   ├── dashboard/       # DashboardPage, DiscoverPartnersPage, MySkillsPage, ExchangeRequestsPage, SessionsPage, SettingsPage
│   │   │   └── public/          # LandingPage
│   │   ├── services/            # Centralized Axios instance & API wrappers
│   │   ├── tests/               # Vitest + React Testing Library suites
│   │   └── utils/               # Date/timezone & UI formatting helpers
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/              # Environment & Mongoose connection management
│   │   ├── constants/           # Weights, enums, canonical skills seed data
│   │   ├── controllers/         # HTTP handlers
│   │   ├── middleware/          # Auth, CSRF Origin check, Zod validation, centralized error handler
│   │   ├── models/              # User, Skill, ExchangeRequest, Session, Review
│   │   ├── routes/              # Modular /api/v1 routers
│   │   ├── services/            # Auth, Skills, Matching, Exchange, Session, Review services
│   │   ├── utils/               # AppError, asyncHandler, JWT, skillNormalizer, seeders
│   │   ├── validators/          # Zod request validation schemas
│   │   ├── app.js               # Exported Express app
│   │   └── server.js            # DB bootstrap & HTTP listener
│   ├── tests/                   # Vitest unit tests & Supertest integration tests
│   ├── .env.example
│   └── package.json
├── docs/
│   └── API.md
├── .gitignore
├── package.json
└── README.md
```

---

## 8. Database Design Overview

| Collection | Purpose | Key Indexes |
| :--- | :--- | :--- |
| **User** | Account credentials (`passwordHash` `select: false`), profile metadata, `skillsOffered[]`, `skillsWanted[]`, `availability[]`, `reputation` | `email` (unique), `{ discoverable, accountStatus }`, `skillsOffered.canonicalSlug`, `skillsWanted.canonicalSlug` |
| **Skill** | Canonical skill catalogue across 11 categories with aliases | `slug` (unique), `{ category, name }`, `aliases` |
| **ExchangeRequest** | Two-way skill swap proposals (`Pending`, `Accepted`, `Declined`, `Cancelled`, `Expired`) | `{ recipient, status, createdAt }`, `{ sender, status, createdAt }`, partial unique index on active `Pending` skill pairs |
| **Session** | Scheduled learning sessions (`Proposed`, `Confirmed`, `Completed`, `Cancelled`) | `{ participants, scheduledStart }`, `exchangeRequest`, `status` |
| **Review** | Post-completion peer ratings (`1–5`) and comments | `{ session, reviewer }` (unique), `{ reviewee, createdAt }` |

---

## 9. Matching Algorithm Explanation

Implemented in `server/src/services/matchingService.js` without external AI dependencies:

1. **Reciprocal Eligibility Gate:** A candidate is only considered if `CurrentUser.wanted ∩ Candidate.offered ≠ ∅` **and** `CurrentUser.offered ∩ Candidate.wanted ≠ ∅`. Self, inactive, and non-discoverable accounts are excluded.
2. **Weighted Compatibility Score (0–100 Heuristic):**
   - **Reciprocal Skill Compatibility (40 pts):** Rewards bidirectional overlap and coverage of each user's skill goals.
   - **Skill Proficiency Suitability (20 pts):** Evaluates teacher proficiency level relative to the learner's current level in both directions.
   - **Availability Compatibility (15 pts):** Normalizes weekly day/time-slot availability against each user's IANA timezone to find overlapping windows.
   - **Learning Format Compatibility (10 pts):** Matches `Online`, `In-Person`, and `Hybrid` preferences.
   - **Language Compatibility (10 pts):** Checks for shared spoken languages.
   - **Reputation / Reliability (5 pts):** Scales from verified completed-session reviews (neutral baseline of 3 pts for new users).
3. **Explainability:** Each match returns matched skills in both directions, the 6-part breakdown, and human-readable `matchReasons`.

---

## 10. API Endpoint Summary

All endpoints are prefixed with `/api/v1`. Full request/response details are documented in [docs/API.md](docs/API.md).

- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Users:** `GET /users/me`, `PATCH /users/me`, `GET /users/:id`
- **Skills:** `GET /skills`, `GET /skills/highlights`, `POST /users/me/skills/offered`, `POST /users/me/skills/wanted`, `PATCH /users/me/skills/:id`, `DELETE /users/me/skills/:id`
- **Matching:** `GET /matches`, `GET /matches/:userId`
- **Exchange Requests:** `POST /exchange-requests`, `GET /exchange-requests`, `GET /exchange-requests/:id`, `PATCH /exchange-requests/:id`
- **Sessions & Reviews:** `POST /sessions`, `GET /sessions`, `PATCH /sessions/:id`, `POST /sessions/:id/reviews`, `GET /users/:id/reviews`

---

## 11. Installation & Environment Configuration

### Prerequisites
- Node.js v18+ (tested on Node.js `v22.17.0`)
- npm v9+
- MongoDB (either local MongoDB Server or a MongoDB Atlas cluster)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy the example files and supply your values:

**Backend (`server/.env`):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/skillswap
JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

*For MongoDB Atlas*, replace `MONGODB_URI` with your Atlas SRV string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/skillswap?retryWrites=true&w=majority`).  
*For local Windows MongoDB*, ensure the `MongoDB Server (MongoDB)` service is started (e.g., from an elevated PowerShell: `Start-Service MongoDB`).

**Frontend (`client/.env`):**
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### 3. (Optional) Seed Canonical Skills & Demo Data
The server automatically seeds canonical skills upon database connection, or you can run:
```bash
npm --prefix server run seed
```
To populate the local database with 60+ demo users, skills, exchange requests, sessions, and reviews for testing:
```bash
npm run seed:demo
```

---

## 12. Running Frontend and Backend

Start both Express API (`:5000`) and Vite React app (`:5173`) concurrently from the root directory:

```bash
npm run dev
```

Individual scripts:
- `npm run dev:server` — Start Express backend with `nodemon`
- `npm run dev:client` — Start Vite React frontend
- `npm run build` — Build production frontend bundle (`client/dist`)

---

## 13. Testing Instructions

Run all backend and frontend tests:
```bash
npm test
```

Run individually:
- `npm run test:server` — Runs Vitest unit tests (matching engine) and Supertest API integration tests against `mongodb-memory-server`.
- `npm run test:client` — Runs Vitest + React Testing Library component and route tests.

---

## 14. Screenshots

### Landing, Login & Registration
![SkillSwap Landing Page](image-1.png)
![SkillSwap Login Page](image-2.png)
![SkillSwap Registration Page](image-3.png)

### Authenticated Dashboard & Core Workflows
![User Dashboard](image.png)
![Discover Learning Partners](image-4.png)
![My Skills Management](image-5.png)
![Exchange Requests](image-6.png)
![Learning Sessions](image-7.png)
---

## 15. AI Development Experience (Code0 VS Code Extension)

I used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) selectively as an engineering review and refactoring assistant which focuses on targeted edge-case checks, security audits, and test validation rather than relying on AI to generate the entire project blindly. Every suggestion was independently verified against the codebase, API responses, and automated tests.

1. **Task 1 — Matching Engine Edge-Case Review ([server/src/services/matchingService.js](server/src/services/matchingService.js)):**
   - **How Code0 helped:** Reviewed `evaluatePartnerCompatibility`, `toUtcWeeklyHours`, and `circularHourDiff` for timezone wrap-around edge cases (such as Sunday-to-Monday midnight boundaries across 168 weekly hours) and verified how empty availability arrays fall back to a neutral 5-point baseline.
   - **Independent verification:** Executed `npm run test:server` to confirm all unit tests in `server/tests/matching.unit.test.js` pass, and manually traced a live partner pair (`91%` match: `36 + 20 + 10 + 10 + 10 + 5`) against the deterministic scoring weights.
   - **Outcome:** Confirmed accurate, explainable reciprocal matching without non-deterministic heuristics or external AI APIs.

2. **Task 2 — Authentication & Data-Exposure Audit ([server/src/controllers/authController.js](server/src/controllers/authController.js) & [server/src/middleware/auth.js](server/src/middleware/auth.js)):**
   - **How Code0 helped:** Audited how `httpOnly` JWT cookies (`skillswap_token`), `csrfOriginCheck`, and the `protect` middleware interact, and checked Mongoose `toJSON` transforms and `select('-email')` projections to ensure `passwordHash` and private emails are never leaked on public/matching endpoints.
   - **Independent verification:** Tested `POST /api/v1/auth/login` and `GET /api/v1/auth/me` directly in Postman, inspecting the `Set-Cookie` header, confirming automatic cookie authentication, and verifying that `passwordHash` is absent from all JSON payloads.
   - **Outcome:** Verified secure session persistence across reloads and strict ownership isolation across protected endpoints.

3. **Task 3 — Responsive Layout & Accessibility Refactoring ([client/src/components/layout/AppLayout.jsx](client/src/components/layout/AppLayout.jsx) & [client/src/pages/dashboard/DiscoverPartnersPage.jsx](client/src/pages/dashboard/DiscoverPartnersPage.jsx)):**
   - **How Code0 helped:** Reviewed the authenticated shell layout, fixed a duplicate nested sidebar route issue, made the desktop sidebar sticky (`lg:sticky lg:top-0 lg:h-screen`), moved the Logout action to the top header bar, and checked `aria-label` attributes on filter controls and modal dialogs.
   - **Independent verification:** Ran `npm run build` (`vite build`), tested desktop and mobile drawer breakpoints in browser DevTools, and ran `npm run test:client`.
   - **Outcome:** Delivered a clean, responsive UI without visual clutter or broken navigation.

4. **Task 4 — Integration Test Coverage Review ([server/tests/api.integration.test.js](server/tests/api.integration.test.js)):**
   - **How Code0 helped:** Reviewed end-to-end Supertest coverage across registration, duplicate prevention, skill alias canonicalization, exchange request state transitions, session completion gating, and post-session reviews against `mongodb-memory-server`.
   - **Independent verification:** Executed the full monorepo test suite via `npm test` (all 6 backend tests and 8 frontend tests passing) and confirmed data persistence in MongoDB Compass across 62 users, 46 canonical skills, 75 requests, 69 sessions, and 68 reviews.
   - **Outcome:** Verified end-to-end reliability across frontend, REST API, and MongoDB before submission.

---

## 16. Known Limitations

- Real-time private messaging (Socket.IO) is not included in v1 so the core exchange, scheduling, and review workflows remain focused and thoroughly tested.
- Availability windows use coarse weekly blocks (`Morning`, `Afternoon`, `Evening`) rather than minute-level recurring calendars.
- Email verification and password-reset emails are not connected to an external SMTP provider in v1.

---

## 17. Future Improvements

- Real-time messaging with Socket.IO for accepted exchange partners.
- Email notifications for incoming requests and upcoming session reminders.
- Calendar `.ics` export for confirmed learning sessions.
- Moderation and reporting tools for community safety.
