# Interview Game

A full-stack web application for practising IT job interviews through
multiple-choice quizzes, with an AI tutor (Google Gemini) that explains answers
and a category-based leaderboard.

## Tech stack

- **Frontend:** React (Create React App), Tailwind CSS, Firebase Authentication
- **Backend:** Node.js + Express (ESM), PostgreSQL, Firebase Admin SDK,
  Google Gemini (`@google/genai`)
- **Auth:** Firebase (client) + JWT issued by the backend after email verification

## Repository layout

```
backend/    Express REST API (src/), .env.example
frontend/   React app (src/), .env.example
database/   schema.sql, migrations/, test_data.sql, README.md
```

## Prerequisites

- Node.js **18+** (backend declares `engines.node >= 18`)
- PostgreSQL **13+**
- A Firebase project (for Authentication) and its **service account** JSON
- A **Google Gemini API key** (only needed for the AI features)

## 1. Database setup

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

## 2. Backend setup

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
- `FRONTEND_URL` — the frontend origin, used for CORS. Required in production.
- `FIREBASE_SERVICE_ACCOUNT_BASE64` — the full Firebase service account JSON,
  base64-encoded on a single line. Required in production. In development you can
  instead place `firebase-service-account.json` in the `backend/` folder.
- `GEMINI_API_KEY` — enables the AI endpoints; without it they return 503.

To produce the base64 service account value (PowerShell, from `backend/`):

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("firebase-service-account.json"))
```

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

## Available scripts

**Backend** (`backend/`): `npm run dev` (nodemon), `npm start`.
**Frontend** (`frontend/`): `npm start`, `npm run build` (production bundle).

## Production notes

- Set `NODE_ENV=production` and provide every required variable (the server will
  refuse to start otherwise).
- Use a **managed PostgreSQL** instance and run the schema + migrations against it.
- Provide secrets (`JWT_SECRET`, `FIREBASE_SERVICE_ACCOUNT_BASE64`, `GEMINI_API_KEY`,
  DB credentials) through the hosting platform's secret manager — never commit them.
- Build the frontend with `npm run build` and serve the static output; set
  `REACT_APP_API_URL` to the real backend URL at build time.