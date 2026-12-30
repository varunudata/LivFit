# LivFit

## 1. Project Overview

LivFit is a transplant-focused health and lifestyle management platform comprising three independent JavaScript applications inside a single repository (no npm workspaces, no TypeScript):

- **Mobile App (`client_app/`):** Used by **Donors** and **Recipients** for onboarding role selection, diet logging and recall, guided workout library and tracking, progress/journal notes, profile management, Recipient-only MELD lab input storage, and Help & Support messaging with the care team.
- **Web Dashboard (`client_web/` — LIVfit Care):** Used by **Staff** and **Admins** to monitor Donor and Recipient summaries, diet/workout histories, help requests and messages, food library, workout videos, and settings.
- **Backend API (`server/`):** Express 5 REST API backed by PostgreSQL (NeonDB) via Prisma 7, Argon2id password hashing, JWT access/refresh tokens with rotation and reuse detection, role-based access control, care-assignment scoping, and Zod request validation.

---

## 2. Repository Structure

```text
LivFit/
├── client_web/   # Next.js 16 (App Router, JS/JSX, Tailwind CSS, Axios, Zod, Context)
├── client_app/   # React Native / Expo 58 (JS/JSX, React Navigation, NativeWind, SecureStore)
├── server/       # Node.js / Express 5 (ESM, Prisma 7, PostgreSQL / NeonDB, Argon2, JWT, Zod)
├── .gitignore
└── README.md
```

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Web (`client_web/`) | Next.js 16.5, React 19, JavaScript/JSX, Tailwind CSS 4, Axios, Zod 4, React Context + `useState` |
| Mobile (`client_app/`) | Expo SDK 58, React Native 0.88, JavaScript/JSX, React Navigation 7, NativeWind 4, `expo-secure-store`, Axios, Zod 4 |
| Backend (`server/`) | Node.js (ESM), Express 5, PostgreSQL (NeonDB), Prisma 7 (`@prisma/adapter-pg`), Argon2id, JWT (`HS256`), Zod 4, Helmet, CORS, Morgan |

---

## 4. Prerequisites

- Node.js 22+
- npm 10+
- PostgreSQL database (NeonDB recommended)
- Optional: **separate isolated PostgreSQL database** (`TEST_DATABASE_URL`) for live integration tests
- Expo Go app on a physical device, or iOS Simulator / Android Emulator for `client_app/`

---

## 5. Local Installation

Install dependencies independently inside each application:

```bash
cd server && npm install
cd ../client_web && npm install
cd ../client_app && npm install
```

---

## 6. Environment Configuration

Copy each example file to `.env` and fill in your local values. **Never commit `.env` files or real credentials.**

```bash
cp server/.env.example server/.env
cp client_web/.env.example client_web/.env
cp client_app/.env.example client_app/.env
```

### `server/.env`
- `NODE_ENV` — `development` | `test` | `production`
- `PORT` — defaults to `4000` (port `5000` is commonly occupied by macOS AirPlay Receiver)
- `DATABASE_URL` — PostgreSQL / NeonDB connection string
- `CORS_ORIGIN` — comma-separated allowed browser origins (no trailing slashes), e.g. `http://localhost:3000,http://localhost:8081`
- `JWT_SECRET` — strong random secret for access tokens (32+ chars recommended)
- `JWT_REFRESH_SECRET` — a **different** strong random secret for refresh tokens
- `JWT_ACCESS_EXPIRES_IN` — default `15m`
- `JWT_REFRESH_EXPIRES_IN` — default `7d`
- `COOKIE_SECURE` — `false` for local HTTP, **`true` in production over HTTPS**
- `TEST_DATABASE_URL` — optional isolated PostgreSQL database for live tests (never point at production)

Generate independent production secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### `client_web/.env`
- `NEXT_PUBLIC_API_BASE_URL` — e.g. `http://localhost:4000/api` (public browser value; never place server secrets here)

### `client_app/.env`
- `EXPO_PUBLIC_API_BASE_URL` (also supports fallback `EXPO_PUBLIC_API_URL`):
  - iOS Simulator: `http://localhost:4000/api`
  - Android Emulator: `http://10.0.2.2:4000/api`
  - Physical device on same Wi-Fi: `http://<YOUR_MAC_LAN_IP>:4000/api` (find on macOS via `ipconfig getifaddr en0`)

---

## 7. Database Setup & Migrations

Three additive migrations are committed under `server/prisma/migrations/`:
1. `20261229044105_init` — initial schema (users, profiles, tokens, care assignments, foods, diet, videos, workouts, progress, reports, help requests, settings).
2. `20261229151015_add_phase4_integration_fields` — snack meal types, salt/fluid nutrition fields, workout metadata, `staff_read_at`, `surgery_week`, `meld_at_setup`.
3. `20261229180000_add_role_selected_at_and_role_audit` — `users.role_selected_at` (backfilled from `created_at` for existing rows) and `role_change_audits`.

Apply migrations and generate the Prisma client:

```bash
cd server
npm run prisma:validate
npm run prisma:generate
npx prisma migrate deploy
```

Optional development-only seed (idempotent):
```bash
cd server
npm run db:seed
```

---

## 8. Backend Startup (`server/`)

```bash
cd server
npm run dev     # Development with nodemon on http://localhost:4000
npm start       # Production with node src/server.js
```

Health check: `GET http://localhost:4000/api/health`

---

## 9. Web Dashboard Startup (`client_web/`)

```bash
cd client_web
npm run dev     # http://localhost:3000
```

Production build:
```bash
cd client_web
npm run build
npm start
```

---

## 10. Mobile App Startup (`client_app/`)

```bash
cd client_app
npx expo start --clear   # Metro bundler on port 8081
```

Scan the QR code in Expo Go (ensure `EXPO_PUBLIC_API_BASE_URL` uses your LAN IP for physical devices), or press `i` / `a` for Simulator / Emulator.

---

## 11. Test & Validation Commands

```bash
# Backend (unit + live isolated TEST_DATABASE_URL integration/security suites)
cd server && npm run prisma:validate && npm test

# Web dashboard
cd client_web && npm test && npm run lint && npm run build

# Mobile app
cd client_app && npm test && npx expo-doctor
npx expo export --platform ios --output-dir /tmp/livfit-ios-export && rm -rf /tmp/livfit-ios-export
npx expo export --platform android --output-dir /tmp/livfit-android-export && rm -rf /tmp/livfit-android-export
```

---

## 12. API Reference Summary (`http://localhost:4000/api`)

- **Health:** `GET /health` (public)
- **Auth:** `POST /auth/register` (`DONOR`/`RECIPIENT`), `POST /auth/register-staff` (invite code), `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all`, `PATCH /auth/password` (revokes other active sessions), `GET /auth/me`
  - Web receives refresh tokens strictly via `HttpOnly`, `SameSite=Lax`, `Path=/api/auth` cookie (`livfit_refresh_token`).
  - Native mobile passes `x-client-platform: mobile` and stores refresh tokens in `expo-secure-store`.
  - Auth endpoints are rate-limited (`429` + `Retry-After`) and non-safe requests with disallowed browser `Origin` headers return `403`.
- **Users:** `GET /users/me`, `PATCH /users/me` (one-time onboarding role selection locked atomically via `role_selected_at`; mixed updates rejected with `403` and zero partial writes), `GET /users` (`STAFF`/`ADMIN`), `GET /users/:userId`, `PATCH /users/:userId` (`STAFF`/`ADMIN`, no role field), `PATCH /users/:userId/role` (`ADMIN` only, `DONOR`/`RECIPIENT` only, writes `role_change_audits`), `POST /users/staff` (`ADMIN`), `DELETE /users/staff/:userId` (`ADMIN`).
- **Overview:** `GET /overview` (`STAFF`/`ADMIN`, scoped by care assignments for `STAFF`).
- **Foods:** `GET /foods`, `POST /foods` (`STAFF`/`ADMIN`), `PATCH /foods/:foodId` (`STAFF`/`ADMIN`), `DELETE /foods/:foodId` (`STAFF`/`ADMIN`; soft-deletes if referenced by diet logs).
- **Diet:** `GET /diet/logs`, `PUT /diet/logs/:date` (strict calendar dates + authoritative server-side macro calculation), `GET /diet/summary` (`daily`/`weekly`/`monthly`).
- **Videos:** `GET /videos`, `POST /videos` (`STAFF`/`ADMIN`), `PATCH /videos/:videoId` (`STAFF`/`ADMIN`), `DELETE /videos/:videoId` (`STAFF`/`ADMIN`). External `http(s)` URLs only.
- **Workouts:** `GET /workouts/sessions`, `POST /workouts/sessions`, `GET /workouts/summary` (`daily`/`weekly`/`monthly`).
- **Progress / Journal:** `GET /progress`, `POST /progress`, `DELETE /progress/:entryId` (owner or `ADMIN`).
- **Help Requests & Messages:** `GET /help-requests`, `POST /help-requests`, `POST /help-requests/:requestId/messages`, `PATCH /help-requests/:requestId/status` (`STAFF`/`ADMIN`), `PATCH /help-requests/:requestId/read` (`STAFF`/`ADMIN`).
- **Settings:** `GET /settings`, `PATCH /settings/me` (`preferences.savedMeldInputs` strictly restricted to `RECIPIENT`), `PATCH /settings/targets` (`STAFF`/`ADMIN`).

---

## 13. Development Seed Accounts (DEVELOPMENT ONLY)

> **Security Warning:** Seeded credentials and invite codes created by `server/prisma/seed.js` are strictly for **local development and testing**. Do **not** run `db:seed` against production or reuse these passwords/invite codes in any deployed environment.

| Role | Email | Development Password |
|---|---|---|
| `ADMIN` | `admin@livfitcare.org` | `Admin1234` |
| `STAFF` | `staff@livfitcare.org` | `Staff1234` |
| `RECIPIENT` | `arun.k@livfit.app`, `ravi.p@livfit.app`, `suresh.m@livfit.app` | `Patient123` |
| `DONOR` | `meena.s@livfit.app`, `divya.r@livfit.app` | `Patient123` |

Development staff self-registration invite codes: `CARE2026`, `LIVFIT-STAFF` (stored in `app_settings` under `staff_invite_codes`).

---

## 14. Known Limitations

| Area | Status | Details |
|---|---|---|
| Email/SMS OTP verification | **Blocked by missing external service** | Staff invite-code registration and email account registration activate immediately; UI states OTP delivery is not configured yet. |
| Google OAuth | **Blocked by missing external service** | Buttons display an honest unavailable notice; no simulated login occurs. |
| Password-reset email delivery | **Blocked by missing external service** | Modals instruct users to contact an administrator. |
| Direct workout video file uploads | **Not implemented** | Videos use external `http(s)` URLs (YouTube/Vimeo); local file upload radio option explicitly informs staff that direct storage is not enabled. |
| MELD clinical calculation | **Blocked by approved clinical specification** | Recipient lab inputs are validated and stored (`preferences.savedMeldInputs`), strictly blocked for Donors on backend and UI; calculated score stays `Pending`. |
| Mobile Meal Plans, Recipes, Find a Buddy | **Partially implemented (static/placeholder)** | Screens render sample reference templates / peer-matching placeholder copy and are clearly labeled; no backend sync exists for them. |
| Admin role-correction Web UI | **Implemented and verified** | Admin-only `Correct role` action and audited modal on `client_web` user detail page (`/users/[id]`) backed by `PATCH /api/users/:userId/role`; strictly hidden from `STAFF`. |
| Dedicated `role_change_audits` viewer endpoint/UI | **Partially implemented** | Audit rows are persisted in PostgreSQL (`role_change_audits`) and summary messages appear in Admin Settings → Activity log. |
| Help Requests live updates & patient unread count | **Partially implemented** | Mobile refreshes on open, pull-to-refresh, and refresh button (no push/WebSockets). Home `Help` badge shows **open** request count; backend tracks `staffReadAt` only. |
| Rate limiter backing store | **Partially implemented** | In-memory IP sliding-window limiter protects a single server instance; swap for a shared store (e.g. Redis) if scaling horizontally. |
| Dependency audit (transitive) | **Documented limitation** | `client_web`: 0 vulnerabilities. `server`: 4 high transitive findings inside `prisma@7` CLI deps (`effect`, `mysql2` — MySQL driver unused on PostgreSQL); fix requires breaking upgrade to `prisma@8`. `client_app`: 3 moderate transitive findings inside `expo@58` (`@expo/fingerprint` → `minimatch`); fix requires downgrading Expo major version. |

---

## 15. Production-Readiness Checklist & Troubleshooting

### Before Deployment (separate stage)
1. Provision separate production NeonDB database and run `npx prisma migrate deploy` (do **not** run `db:seed`).
2. Generate unique 32+ char `JWT_SECRET` and `JWT_REFRESH_SECRET` values.
3. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, and exact HTTPS origins in `CORS_ORIGIN`.
4. Set `NEXT_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_API_BASE_URL` to the production HTTPS API URL.
5. Create initial Admin account and rotate/remove any development `staff_invite_codes`.
6. Review `trust proxy` configuration behind your hosting reverse proxy/load balancer.
7. Obtain clinically approved MELD formula specification and integrate real email/SMS/OAuth providers if required for launch.

### Common Local Troubleshooting
- **Mobile shows "Cannot reach the LivFit server":** Physical phones cannot reach `localhost`. Set `EXPO_PUBLIC_API_BASE_URL="http://<YOUR_LAN_IP>:4000/api"` in `client_app/.env` and restart Expo (`npx expo start --clear`).
- **Browser blocked by CORS:** Add the exact frontend origin (scheme + host + port, no trailing slash) to `CORS_ORIGIN` in `server/.env` and restart the server.
- **Port 4000 already in use:** Stop the existing Node process (`lsof -i :4000`) or change `PORT` in `server/.env`.
- **Database test skipped during `npm test`:** Set `TEST_DATABASE_URL` in `server/.env` pointing to an isolated test database (never the main DB).
