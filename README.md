# JanSahay

### Tell us what you need. We'll show you your options.

JanSahay is a need-first platform that helps people discover government
financial assistance without knowing a scheme's name. It groups recorded
programs by category, asks a short set of questions, and shows which programs
match the recorded rules, which do not, and which need more information.

> **Status:** MVP in development. All 11 recorded programs are drafts; nothing
> is published.

> **Disclaimer:** JanSahay is an information and decision-support tool. It does
> not approve or guarantee anything. Final decisions rest with the implementing
> authority.

## What it does now

- **Category-group listing:** the home page shows recorded programs grouped by
  the three category groups.
- **Questionnaire:** `/match` asks the recorded questions. Every question is
  optional.
- **Deterministic matching:** the backend compares answers with recorded rules
  and returns `matches`, `does_not_match` or `unknown` for each program.
- **Rule-level detail:** each result lists the rules checked and their status.
- **Program detail:** `/schemes/:id` shows the recorded details, benefit
  variants, sources and rule descriptions.
- **No storage:** answers sent to `/match` are not stored or logged.

## Implemented vs planned

Everything below describes this repository only. All 11 recorded programs are
drafts and none is published; no official source is treated as confirmed here.
Matches come only from the deterministic rules in `backend/app/matching`.

| Area | Status | Evidence (file path) |
|---|---|---|
| Category-group listing (home page) | Implemented | `frontend/src/pages/SchemesPage.tsx` |
| Category-group API | Implemented | `backend/app/routers/category_groups.py` |
| Questionnaire at `/match` | Implemented | `frontend/src/pages/MatchPage.tsx` |
| Deterministic rule engine | Implemented | `backend/app/matching/engine.py` |
| Match API (`POST /api/v1/match`) | Implemented | `backend/app/routers/match.py` |
| Rule-by-rule result cards | Implemented | `frontend/src/components/MatchResultCard.tsx` |
| Program detail page | Implemented | `frontend/src/pages/SchemeDetailPage.tsx` |
| Read-only program API | Implemented | `backend/app/routers/programs.py` |
| Draft badge "Draft · not verified" | Implemented | `frontend/src/components/StatusBadge.tsx` |
| Database schema (13 tables, 4 migrations) | Implemented | `backend/migrations/versions/` |
| Seed data per `seed.py`: 7 categories, 3 groups, 9 questions, 11 programs, 17 sources, 25 variants, 15 rules | Implemented | `backend/scripts/seed.py` |
| Backend tests | Implemented | `backend/tests/` |
| Frontend tests | Implemented | `frontend/src/pages/` (`*.test.ts(x)` files) |
| No database writes found on the match path (code read; no dedicated test named) | Implemented | `backend/app/routers/match.py`, `backend/app/services/match_service.py` |
| Need selector (frontend) | Planned | — |
| Admin panel | Planned | — |
| Source notes column (quote/page/caveat) | Planned | — |
| More state schemes (Vidyasiri, Karnataka SC Post-Matric) | Planned | — |
| Rule-level unverified handling | Planned | — |

## Hard rules

- Matches are decided only by deterministic rules; no AI or language model is
  involved. A missing or unclear answer is shown as needs verification and
  never counts as a match.
- The rule engine lives in `backend/app/matching` and imports no web or
  database code.
- All 11 recorded programs are drafts. Nothing is published.
- Program data is curated by hand; unknown values are `null`, not guesses.
- Answers sent to `/match` are not stored or logged.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript 6, Tailwind CSS 4, Vite 8 (`frontend/package.json`) |
| Backend | Python 3.11, FastAPI 0.143, Pydantic 2.14, SQLAlchemy 2.1, Alembic 1.20 (`backend/requirements.txt`) |
| Database | PostgreSQL 16 |
| Tests | pytest 9.1, Vitest 5 (`frontend/package.json`) |

Python 3.11 and PostgreSQL 16 are the project targets in `AGENTS.md`. Node must
satisfy Vite 8: `^20.19.0 || >=22.12.0` (installed `vite/package.json`).

## Project structure

```
backend/
  app/          FastAPI app, rule engine, models, schemas, routers
  migrations/   Alembic revisions
  scripts/      seed.py
  tests/        pytest suite
frontend/
  src/          React app: pages, components, api, hooks
docs/           STATUS.md, er-diagram.dbml, F3-plan.md
Decisions.md    Decision log
AGENTS.md       Rules for agents working on the repo
```

## Getting started

### Prerequisites

- Python 3.11
- Node.js matching Vite 8: `^20.19.0 || >=22.12.0`
- PostgreSQL 16

### 1. Databases

Create a login role `jansahay_app` and two databases owned by it:
`jansahay_dev` for the app and seed data, and `jansahay_test` for the test
suite. From PowerShell, using a PostgreSQL superuser (use the full path if
`psql` is not on PATH):

```powershell
$psql = "C:\Program Files\PostgreSQL\16\bin\psql.exe"

& $psql -U postgres -h localhost -p 5432 -d postgres -c "CREATE ROLE jansahay_app LOGIN PASSWORD 'PASSWORD';"
& $psql -U postgres -h localhost -p 5432 -d postgres -c "CREATE DATABASE jansahay_dev OWNER jansahay_app;"
& $psql -U postgres -h localhost -p 5432 -d postgres -c "CREATE DATABASE jansahay_test OWNER jansahay_app;"
```

CREATE ROLE and CREATE DATABASE fail if the role or database already exists. These three commands were not run exactly as written; the steps after them (alembic upgrade head, seed, test-database schema command, pytest) were checked on a fresh database on 6 Dec 2026.

If `psql` is on PATH, run the same three `psql` commands without `& $psql`.
Use the same password in both URLs in `backend/.env`:

```text
postgresql+psycopg://jansahay_app:PASSWORD@localhost:5432/jansahay_dev
postgresql+psycopg://jansahay_app:PASSWORD@localhost:5432/jansahay_test
```

The seed script refuses any database other than `jansahay_dev` (guard
`assert_dev_database` in `backend/scripts/seed.py`).

### 2. Backend

From the `backend` directory in PowerShell:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Fill `backend/.env` with your database URLs. Then:

```powershell
alembic upgrade head
.\venv\Scripts\python.exe -m scripts.seed
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The API runs at http://localhost:8000, with interactive docs at
http://localhost:8000/docs.

> Note: `alembic upgrade head` and the test-database schema command in the
> Tests section were checked on a fresh database on 6 Dec 2026.

The seed prints one line per table plus `user_visible_wording: updated N`. It is
idempotent; a second run updates 0 wording rows.

### 3. Frontend

From the `frontend` directory in PowerShell:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev -- --port 5173 --strictPort
```

The app runs at http://localhost:5173. `--strictPort` makes the command fail
instead of silently choosing another port if 5173 is already in use.

## Environment variables

| Variable | Where | Example |
|---|---|---|
| `APP_ENV` | backend | `development` |
| `DATABASE_URL` | backend | `postgresql+psycopg://USER:PASSWORD@localhost:5432/jansahay_dev` |
| `TEST_DATABASE_URL` | backend | `postgresql+psycopg://USER:PASSWORD@localhost:5432/jansahay_test` |
| `FRONTEND_ORIGIN` | backend | `http://localhost:5173` |
| `VITE_API_BASE_URL` | frontend | `http://localhost:8000/api/v1` |

Never commit `.env`.

## Tests

Backend, from `backend`:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

Frontend, from `frontend`:

```powershell
npm test
```

The backend suite needs the `jansahay_test` database and its schema. If that
database has no tables, create the schema with this command from `backend`
(checked on a fresh database on 6 Dec 2026):

```powershell
.\venv\Scripts\python.exe -c "from app.config import settings; settings.DATABASE_URL = settings.TEST_DATABASE_URL; from alembic import command; from alembic.config import Config; command.upgrade(Config('alembic.ini'), 'head')"
```

## API

All routes use the `/api/v1` prefix.

- `GET /api/v1/health`
- `GET /api/v1/categories`
- `GET /api/v1/category-groups`
- `GET /api/v1/category-groups/unassigned`
- `GET /api/v1/category-groups/by-code/{code}`
- `GET /api/v1/category-groups/{group_id}`
- `GET /api/v1/questions?category_id=`
- `GET /api/v1/programs` (`group`, `category_id`, `category_code`,
  `government_level`, `status`, `limit`, `offset`)
- `GET /api/v1/programs/{program_id}`
- `POST /api/v1/match`

Errors use the body `{"error": {"code", "message", "fields"}}`; validation
failures use `code: "validation_error"`.

## Frontend routes

- `/` — programs grouped by category group
- `/schemes/:id` — program detail
- `/match` — questionnaire and results on one route
- any other path — not found

## Current scope vs not built

Built:

- Read-only API and the three frontend routes above.
- Matching over 11 draft programs with rule-level detail, including PM
  Vishwakarma.

Not built:

- No admin login and no write APIs.
- No publish flow: all 11 programs remain drafts.
- `documents`, `application_steps`, `application_channels` and
  `benefit_components` are empty.
- The home page renders the 3 category groups only; categories without a group
  are not shown.
- Accounts, saved profiles, alerts, recycling and civic-issue routing are not
  built.
- No government integrations and no submission or status tracking.

## Data and sources

Program records are curated by hand from recorded government sources. Each
program stores its implementing authority; each source row stores a title, URL,
section and access date. The program detail page lists the recorded sources.
The dataset is small on purpose and does not claim to list every scheme.

PM Vishwakarma is recorded as a draft with two rules: a minimum age of 18 years
(FAQ Q5) and the initial loan cap of Rs 1,00,000 (FAQ Q9). Its 18 named trades,
the prior-loan restriction (PMEGP, PM SVANidhi or Mudra in the past 5 years),
one member per family, and the government-service exclusion are not modelled.

## Documentation

- [Status](docs/STATUS.md)
- [Data model](docs/er-diagram.dbml)
- [Decision log](Decisions.md)
- [Rules for agents](AGENTS.md)
- Running API reference: http://localhost:8000/docs

## Contributing

This is a college project. Feedback through issues is welcome. Follow the
conventions in `AGENTS.md` and the decision log in `Decisions.md`.
