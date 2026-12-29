# LivFit

LivFit is organised as three independent JavaScript applications inside a single repository (no npm workspaces):

```text
LivFit/
├── client_web/   # Next.js (App Router, Tailwind CSS, Axios, Zod, React Context)
├── client_app/   # React Native / Expo (React Navigation, NativeWind, Axios, Zod, React Context)
├── server/       # Node.js / Express (ESM, PostgreSQL / NeonDB, Prisma 7, JWT, Argon2, Zod)
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 22+
- npm 10+
- A PostgreSQL database (NeonDB recommended) for database migrations and live DB testing
- Expo Go app (or iOS Simulator / Android Emulator) for running `client_app`

## Environment Setup

Each application manages its own `.env` file. Never commit `.env` files.

```bash
cp server/.env.example server/.env
cp client_web/.env.example client_web/.env
cp client_app/.env.example client_app/.env
```

Update `server/.env` with:
- `DATABASE_URL` — your NeonDB PostgreSQL connection string
- `JWT_SECRET` — strong random secret for access tokens (min 16 chars, 32+ recommended)
- `JWT_REFRESH_SECRET` — a **different** strong random secret for refresh tokens
- `JWT_ACCESS_EXPIRES_IN` — access token TTL (default `15m`)
- `JWT_REFRESH_EXPIRES_IN` — refresh token TTL (default `7d`)
- `COOKIE_SECURE` — set to `true` in production over HTTPS (`false` for local HTTP)
- `TEST_DATABASE_URL` — optional isolated PostgreSQL database for live DB integration tests

On physical mobile devices, update `EXPO_PUBLIC_API_BASE_URL` in `client_app/.env` to use your computer's LAN IP (or `http://10.0.2.2:4000/api` for the Android Emulator).

> **Note:** The backend defaults to port `4000` (port `5000` is commonly used by macOS AirPlay Receiver).

## Running Each Application

### Backend (`server/`)

```bash
cd server
npm install
npm run prisma:validate
npm run prisma:generate
npm run dev          # Starts dev server with nodemon on http://localhost:4000
npm start            # Starts production server with node src/server.js
npm test             # Runs automated tests with Node's test runner
```

To push the schema or create migrations once `DATABASE_URL` points to NeonDB:

```bash
cd server
npx prisma migrate dev --name init
```

To also execute the live PostgreSQL CRUD/constraint test against an **isolated test database**:

```bash
cd server
TEST_DATABASE_URL="postgresql://USER:PASSWORD@HOST/livfit_test?sslmode=require" npm test
```

### Web Application (`client_web/`)

```bash
cd client_web
npm install
npm run dev          # Starts Next.js on http://localhost:3000
npm run lint
npm run build
```

### Mobile Application (`client_app/`)

```bash
cd client_app
npm install
npx expo start --clear   # Starts Expo / Metro on port 8081
```

## Phase 1 Backend API Reference

Base URL: `http://localhost:4000/api`

### Response Format

- Success: `{ "status": "success", "message"?: "...", "data"?: { ... } }`
- Error: `{ "status": "error", "message": "...", "errors"?: { ... } }`
- Health (`GET /api/health`): `{ "status": "ok", "service": "livfit-server", "environment": "...", "timestamp": "..." }`

### Authentication & Authorisation Model

- **Roles:** `DONOR`, `RECIPIENT`, `STAFF`, `ADMIN`
- **Public self-registration:** strictly limited to `DONOR` and `RECIPIENT` (`STAFF`/`ADMIN` rejected with `400`).
- **Passwords:** hashed with **Argon2id**; `passwordHash` is never returned in API responses.
- **Access tokens:** short-lived HS256 JWT (`15m` default) returned in JSON response and sent via `Authorization: Bearer <token>`.
- **Refresh tokens:** long-lived HS256 JWT (`7d` default), stored in PostgreSQL as a **SHA-256 hash**, rotated on every refresh with family-based reuse detection, and transmitted **only** via an `HttpOnly`, `SameSite=Lax`, `Path=/api/auth` cookie (`livfit_refresh_token`) — never exposed in JSON responses.

### Endpoints

| Method | Endpoint | Auth | Allowed Roles | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | Any | Service liveness check |
| `POST` | `/api/auth/register` | Public | `DONOR`, `RECIPIENT` | Register account, profile & default settings; returns access token + safe user, sets `HttpOnly` refresh cookie |
| `POST` | `/api/auth/login` | Public | Any active user | Authenticate with email/password; returns access token + safe user, sets `HttpOnly` refresh cookie |
| `POST` | `/api/auth/refresh` | Refresh cookie | Any active user | Rotate refresh token and issue new access token; revokes entire token family on replay |
| `POST` | `/api/auth/logout` | Optional cookie | Any | Revoke current refresh token and clear cookie (idempotent) |
| `POST` | `/api/auth/logout-all` | Bearer JWT | Any authenticated | Revoke all active refresh tokens for current user and clear cookie |
| `GET` | `/api/auth/me` | Bearer JWT | Any authenticated | Get current authenticated user, profile & settings |
| `GET` | `/api/users/me` | Bearer JWT | Any authenticated | Get current authenticated user, profile & settings |
| `PATCH` | `/api/users/me` | Bearer JWT | Any authenticated | Update own profile fields (`firstName`, `lastName`, `displayName`, `phone`, `dateOfBirth`, `preferredLanguage`) |
| `GET` | `/api/users` | Bearer JWT | `STAFF`, `ADMIN` | List users with pagination (`page`, `limit`, `role`, `status`); `STAFF` can only list `DONOR`/`RECIPIENT` |
| `GET` | `/api/users/:userId` | Bearer JWT | Owner, `STAFF`, `ADMIN` | Fetch user record (`STAFF` restricted to self, `DONOR`, `RECIPIENT`) |

### Database Entities (`server/prisma/schema.prisma`)

- **Identity & Auth:** `User`, `UserProfile`, `RefreshToken`, `CareAssignment`
- **Diet & Food Library:** `FoodItem`, `DietLog`, `DietLogItem`
- **Workouts:** `WorkoutVideo`, `WorkoutSession`
- **Progress & Reports:** `ProgressEntry`, `Report` *(clinical calculator formulas such as MELD are intentionally deferred until exact requirements are supplied)*
- **Support & Messaging:** `HelpRequest`, `HelpRequestMessage`
- **Settings:** `UserSetting`, `AppSetting`
