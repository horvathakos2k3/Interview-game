# Interview Game

A full-stack web application for practising IT job interviews through
multiple-choice quizzes, with an AI tutor (Google Gemini) that explains answers
and a category-based leaderboard.

## Tech stack

- **Frontend:** React (Create React App), Tailwind CSS, Firebase Authentication
- **Backend:** Node.js + Express (ESM), PostgreSQL, Firebase Admin SDK,
  Google Gemini (`@google/genai`)
- **Auth:** Firebase (client) + JWT issued by the backend after email verification
- **Deployment:** Dockerised backend + Postgres via `docker compose`

## Repository layout

```
backend/    Express REST API (src/), Dockerfile, .env.example
frontend/   React app (src/), .env.example
database/   schema.sql, migrations/, docker-init.sh, test_data.sql
docker-compose.yml   Full local stack (backend + Postgres)
```

## Quick start with Docker (recommended)

The fastest way to get the backend running is via Docker Compose — it starts
Postgres, applies the schema and migrations automatically on first run, and
launches the API in a container.

**Prerequisites:** Docker Desktop (Windows/macOS) or Docker Engine + Compose plugin.

1. Create a `.env` file in the repository root with at least:

   ```env
   JWT_SECRET=<a strong random value, e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`>
   FIREBASE_SERVICE_ACCOUNT_BASE64=<base64 of your firebase-service-account.json>
   # optional — without it, AI endpoints return 503:
   # GEMINI_API_KEY=...
   ```

   To produce the base64 service account value (PowerShell, from `backend/`):
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("firebase-service-account.json"))
   ```

2. Start the stack:

   ```bash
   docker compose up --build
   ```

   The API is available at `http://localhost:5000` (health: `/api/health`).
   On the first start, the Postgres container applies `schema.sql` and all
   migrations in numeric order. To re-initialise the database from scratch:

   ```bash
   docker compose down -v   # -v drops the DB volume
   docker compose up --build
   ```

The frontend is not containerised (it is served locally via CRA in development
and built as static assets in production); see section 3 below to run it.

## Prerequisites (native / non-Docker mode)

- Node.js **18+** (backend declares `engines.node >= 18`)
- PostgreSQL **13+**
- A Firebase project (for Authentication) and its **service account** JSON
- A **Google Gemini API key** (only needed for the AI features)

## 1. Database setup (native mode)

From the `database/` folder, run the schema and **all** migrations in order:

```bash
# Create the database
createdb interview_game

# Initial schema
psql -d interview_game -f schema.sql

# Migrations — must run in numeric order
psql -d interview_game -f migrations/001_add_users.sql
psql -d interview_game -f migrations/002_add_pending_questions.sql
psql -d interview_game -f migrations/003_add_feedback.sql
psql -d interview_game -f migrations/004_add_feedback_votes.sql
psql -d interview_game -f migrations/005_add_feedback_comments.sql
psql -d interview_game -f migrations/006_add_quiz_attempts.sql

# (Optional) seed test data — do NOT run this in production
psql -d interview_game -f test_data.sql
```

> Always run schema changes on a development database first. See
> `database/README.md` for the migration conventions.

## 2. Backend setup (native mode)

```bash
cd backend
npm install

# Create your env file and fill it in (see backend/.env.example for all vars)
cp .env.example .env
```

Key environment variables (full list and comments in `backend/.env.example`):

- `NODE_ENV` — `development` or `production`. In `production` the server uses
  **fail-fast** validation: it refuses to start if a required variable is missing.
- `JWT_SECRET` — **required in every environment**. Generate a strong value, e.g.
  `openssl rand -base64 48`.
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — PostgreSQL connection.
  Required in production.
- `DB_SSL` — set to `true` when connecting to a managed Postgres (Render, Railway,
  Neon, Supabase, ...) that requires TLS. Defaults to `false` for local Postgres.
- `FRONTEND_URL` — the frontend origin, used for CORS. Required in production.
- `FIREBASE_SERVICE_ACCOUNT_BASE64` — the full Firebase service account JSON,
  base64-encoded on a single line. Required in production. In development you can
  instead place `firebase-service-account.json` in the `backend/` folder.
- `GEMINI_API_KEY` — enables the AI endpoints; without it they return 503.

Run the backend:

```bash
npm run dev     # development, with auto-reload (nodemon)
npm start       # production-style start
```

The API listens on `http://localhost:5000` by default. Health check: `GET /api/health`.

## 3. Frontend setup

```bash
cd frontend
npm install

cp .env.example .env   # set REACT_APP_API_URL if your backend is not on localhost:5000
npm start
```

The app runs on `http://localhost:3000`.

> The Firebase **client** config currently lives in `frontend/src/firebase.js`.
> The web API key there is not a secret (it identifies the Firebase project);
> real protection comes from Firebase security rules and the backend's
> `verifyIdToken`.

## Quiz integrity (server-authoritative scoring)

Scoring is fully server-side and cannot be tampered with from the client:

1. `POST /quiz/start` — the **server** picks the questions, stores them as a
   `quiz_attempts` record, and returns them **without the answer key**.
2. `POST /quiz/answer` — records one answer. The first answer to a question is
   **locked** (it cannot be overwritten), and only then is the correct option and
   explanation revealed — so the answer key never leaks ahead of time.
3. `POST /quiz/submit` — finalises the attempt and computes the score from the
   answers stored on the server. Double submission is prevented.

Question order and answer options are shuffled per attempt, so quizzes cannot be
solved by position. The full answer key (`is_correct`) is only available to admins.

## Deployment

The backend ships with a production-ready, multi-stage `Dockerfile`:

- Runs as a **non-root** user inside the container.
- Includes a container-level `HEALTHCHECK` that pings `/api/health`.
- Handles `SIGTERM` with a **graceful shutdown** — the HTTP server stops
  accepting new connections and the Postgres pool is drained before exit, so
  in-flight requests are not dropped during redeploys.
- Reads all configuration from environment variables, with fail-fast validation
  in production (no insecure defaults).

To deploy to any container platform (Fly.io, Render, Railway, a VPS, ...):

1. Build and push the image from `backend/`.
2. Provision a managed Postgres, set `DB_SSL=true`, and run the schema +
   migrations against it (see section 1 for the SQL files).
3. Provide every secret (`JWT_SECRET`, `FIREBASE_SERVICE_ACCOUNT_BASE64`,
   `GEMINI_API_KEY`, DB credentials) through the platform's secret manager.
4. Build the frontend with `npm run build` and serve the static output; set
   `REACT_APP_API_URL` to the deployed backend URL at build time.

## Available scripts

**Backend** (`backend/`): `npm run dev` (nodemon), `npm start`.
**Frontend** (`frontend/`): `npm start`, `npm run build` (production bundle).