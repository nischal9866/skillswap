# SkillSwap REST API Reference (`/api/v1`)

All responses follow a consistent JSON envelope:

- **Success:** `{ "success": true, "message": "...", "data": { ... } }`
- **Error:** `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`

Authentication uses an `httpOnly` cookie (`skillswap_token`) set on registration/login.

## Health
- `GET /api/v1/health` — Returns API status, environment, and database connection state.

## Authentication
- `POST /api/v1/auth/register` — Body: `{ fullName, email, password, confirmPassword }` → `201`
- `POST /api/v1/auth/login` — Body: `{ email, password }` → `200`
- `POST /api/v1/auth/logout` — Clears auth cookie → `200`
- `GET /api/v1/auth/me` *(Protected)* — Returns current authenticated user → `200`

## Users & Profiles
- `GET /api/v1/users/me` *(Protected)* — Returns current user's full profile → `200`
- `PATCH /api/v1/users/me` *(Protected)* — Updates profile fields (`fullName`, `avatarUrl`, `bio`, `location`, `languages`, `preferredMode`, `timezone`, `availability`, `discoverable`, `onboardingCompleted`) → `200`
- `GET /api/v1/users/:id` — Returns sanitized public profile (omits `email` and `passwordHash`) → `200`

## Skills
- `GET /api/v1/skills?search=&category=` — Lists canonical skill catalogue → `200`
- `GET /api/v1/skills/highlights?search=&category=` — Lists public discoverable mentors offering matching skills → `200`
- `POST /api/v1/users/me/skills/offered` *(Protected)* — Adds an offered skill with canonical alias resolution → `201`
- `POST /api/v1/users/me/skills/wanted` *(Protected)* — Adds a wanted skill with canonical alias resolution → `201`
- `PATCH /api/v1/users/me/skills/:id` *(Protected)* — Updates an offered or wanted skill entry → `200`
- `DELETE /api/v1/users/me/skills/:id` *(Protected)* — Removes an offered or wanted skill entry → `200`

## Matching
- `GET /api/v1/matches?search=&category=&mode=&language=&minScore=&page=&limit=` *(Protected)* — Returns sorted reciprocal matches with compatibility breakdown → `200`
- `GET /api/v1/matches/:userId` *(Protected)* — Evaluates compatibility with a specific partner → `200`

## Exchange Requests
- `POST /api/v1/exchange-requests` *(Protected)* — Body: `{ recipientId, offeredSkillSlug, wantedSkillSlug, message, proposedMode }` → `201`
- `GET /api/v1/exchange-requests?direction=incoming|outgoing|all&status=` *(Protected)* — Lists participant's requests → `200`
- `GET /api/v1/exchange-requests/:id` *(Protected)* — Retrieves single request (participants only) → `200`
- `PATCH /api/v1/exchange-requests/:id` *(Protected)* — Body: `{ status: "Accepted" | "Declined" | "Cancelled" }` → `200`

## Sessions & Reviews
- `POST /api/v1/sessions` *(Protected)* — Proposes a session for an `Accepted` exchange request → `201`
- `GET /api/v1/sessions?status=` *(Protected)* — Lists sessions where current user is a participant → `200`
- `PATCH /api/v1/sessions/:id` *(Protected)* — Confirms, reschedules, completes, or cancels a session → `200`
- `POST /api/v1/sessions/:id/reviews` *(Protected)* — Submits a 1–5 rating and optional comment for a `Completed` session → `201`
- `GET /api/v1/users/:id/reviews` — Lists public reviews and reputation summary for a user → `200`
