# LivFit

LivFit is organised as three independent JavaScript applications inside a single repository (no npm workspaces):

```text
LivFit/
├── client_web/   # Next.js (App Router, Tailwind CSS, Axios, Zod, React Context)
├── client_app/   # React Native / Expo (React Navigation, NativeWind, Axios, Zod, React Context)
├── server/       # Node.js / Express (ESM, PostgreSQL / NeonDB, Prisma, JWT, Argon2, Zod)
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 22+
- npm 10+
- A PostgreSQL database (NeonDB recommended) for future database schema migrations
- Expo Go app (or iOS Simulator / Android Emulator) for running `client_app`

## Environment Setup

Each application manages its own `.env` file. Never commit `.env` files.

```bash
cp server/.env.example server/.env
cp client_web/.env.example client_web/.env
cp client_app/.env.example client_app/.env
```

Update `server/.env` with your NeonDB connection string (`DATABASE_URL`) and a strong `JWT_SECRET` before implementing database models and authentication. On physical mobile devices, update `EXPO_PUBLIC_API_BASE_URL` in `client_app/.env` to use your computer's LAN IP (or `http://10.0.2.2:4000/api` for the Android Emulator).

> **Note:** The backend defaults to port `4000` (port `5000` is commonly used by macOS AirPlay Receiver).

## Running Each Application

### Backend (`server/`)

```bash
cd server
npm install
npm run prisma:generate
npm run dev          # Starts dev server with nodemon on http://localhost:4000
```

Health check: `GET http://localhost:4000/api/health`

Production start:

```bash
npm start            # Runs node src/server.js
```

### Web Application (`client_web/`)

```bash
cd client_web
npm install
npm run dev          # Starts Next.js on http://localhost:3000
```

Checks & build:

```bash
npm run lint
npm run build
npm start
```

### Mobile Application (`client_app/`)

```bash
cd client_app
npm install
npx expo start --clear   # Starts Expo / Metro on port 8081
```
