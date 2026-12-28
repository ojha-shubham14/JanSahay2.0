# JanSahay

### Tell us what you need. We'll show you your options.

JanSahay is a need-first platform that helps people discover government
financial assistance without knowing a scheme's name. It explains recorded
programs by category, asks a short set of questions, and shows which programs
match the recorded rules, which do not, and which need more information.

> **Status:** MVP. All 11 recorded programs are drafts; nothing is published.
>
> **Disclaimer:** Independent student mini-project. Not a government website.
> JanSahay is an information and decision-support tool. It does not approve or
> guarantee anything. Final decisions rest with the implementing authority.

## What it does now

- **Landing page:** introduces the service, shows featured scheme cards in a
  carousel, lets you pick a category group, and answers nine common questions
  in an FAQ section (`/#faqs`).
- **Language and theme:** five interface languages (English, Hindi, Kannada,
  Tamil, Telugu) and three themes (Light, Evening, Dark). Scheme names, rules
  and sources stay in English as recorded. The header has a menu, brand link,
  FAQs and Contact links, a compact theme toggle and an icon-only Settings
  button (at narrow widths FAQs and Contact move into the menu); the footer
  appears on every screen.
- **Questionnaire:** `/match` asks the recorded questions. Every question is
  optional.
- **Deterministic matching:** the backend compares answers with recorded rules
  and returns `matches`, `does_not_match` or `unknown` for each program. A
  missing answer is needs verification, never a match.
- **Rule-level detail:** each result lists the rules checked and their status.
- **Program detail guides:** `/schemes/:slug` and `/schemes/:id` show recorded
  program details, benefit variants, sources and rule descriptions. The
  PM-Vidyalaxmi guide also offers an optional nearby-bank lookup.
- **Nearby bank finder:** on explicit user request only, sends latitude and
  longitude to `POST /api/v1/banks/nearby`, which looks up OpenStreetMap
  Overpass data for participating bank branches. Coordinates and answers are
  not stored or logged by JanSahay.
- **Static information pages:** `/contact`, `/privacy`, `/terms` and `/about`.
  The contact page uses the shared details in `frontend/src/data/contact.ts`:
  a working `mailto:` email link and an intentionally non-clickable placeholder
  phone number (`+91 xxxxx xxxxx`). There is no contact form or contact API.
- **No accounts, no tracking cookies, no analytics:** the only browser storage
  is `jansahay.theme` in `localStorage` and `jansahay.lang` in
  `sessionStorage`. Match answers stay in page memory.

## Implemented vs planned

Everything below describes this repository only. All 11 recorded programs are
drafts and none is published; matching comes only from the deterministic rules
in `backend/app/matching`.

| Area | Status | Evidence (file path) |
|---|---|---|
| Landing page, carousel and FAQ | Implemented | `frontend/src/pages/LandingPage.tsx` |
| Header, menu, theme toggle, footer | Implemented | `frontend/src/components/Header.tsx`, `MainMenu.tsx`, `ThemeCycleButton.tsx`, `Footer.tsx` |
| Match questionnaire at `/match` | Implemented | `frontend/src/pages/MatchPage.tsx` |
| Deterministic rule engine | Implemented | `backend/app/matching/engine.py` |
| Match API (`POST /api/v1/match`) | Implemented | `backend/app/routers/match.py` |
| Rule-by-rule result cards | Implemented | `frontend/src/components/MatchResultCard.tsx` |
| Program listing and detail pages | Implemented | `frontend/src/pages/SchemesPage.tsx`, `SchemeDetailPage.tsx`, `SchemeSlugDetailPage.tsx` |
| Nearby bank finder and API | Implemented | `frontend/src/components/BankFinder.tsx`, `backend/app/routers/banks.py` |
| Contact, privacy, terms and about pages | Implemented | `frontend/src/pages/` (`ContactPage.tsx`, `PrivacyPage.tsx`, `TermsPage.tsx`, `AboutPage.tsx`) |
| Read-only catalog API | Implemented | `backend/app/routers/` |
| Database schema (13 tables, 4 migrations) | Implemented | `backend/migrations/versions/` |
| Seed data (`backend/scripts/seed.py`) | Implemented | 7 categories, 3 category groups, 10 questions, 11 programs, 27 sources, 47 documents, 17 application steps, 25 benefit variants, 15 eligibility rules |
| GitHub Pages deployment workflow | Prepared | `.github/workflows/deploy.yml` (must be enabled in repository settings) |
| Backend production hardening | Implemented | `backend/app/core/hardening.py`, `backend/app/core/errors.py`, `backend/app/main.py` |
| Admin panel, publishing, write APIs | Planned | — |
| Accounts, saved profiles, alerts, recycling, civic routing | Planned | — |
| More state schemes | Planned | — |

## Hard rules

- Matches are decided only by deterministic rules in `backend/app/matching`;
  no AI or language model is involved. A missing or unclear answer is shown as
  needs verification and never counts as a match.
- The rule engine is pure Python and imports no web or database code.
- All 11 recorded programs are drafts. Nothing is published.
- Program data is curated by hand; unknown values are `null`, not guesses.
  Scheme data, URLs, amounts, dates and document lists are never invented.
- Answers sent to `/match` are not stored or logged. From v1.1, profiles would
  be stored only with consent (not built).
- All SQL goes through SQLAlchemy, and input is validated on the server.
  Secrets live only in `.env`, never in source.
- Do not add libraries, rename `field_key`s or change the database schema
  without a migration.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript 6, Tailwind CSS 4, Vite 8 (`frontend/package.json`) |
| Backend | Python 3.11 target, FastAPI 0.143, Pydantic 2.14, SQLAlchemy 2.1, Alembic 1.20 (`backend/requirements.txt`) |
| Database | PostgreSQL 16 |
| Tests | pytest 9.1, Vitest 5 (`frontend/package.json`) |

Python 3.11 and PostgreSQL 16 are the project targets in `AGENTS.md`. Node must
satisfy Vite 8: `^20.19.0 || >=22.12.0`; the deployment workflow uses Node 24.

## Project structure

```
backend/
  app/          FastAPI app, rule engine, models, schemas, routers
  migrations/   Alembic revisions
  scripts/      seed.py
  tests/        pytest suite
frontend/
  src/          React app: pages, components, api, hooks, i18n, theme
  public/       favicon and icon sprite
  vite.config.ts  Dev base, Pages base, 404 fallback and build env guard
.github/
  workflows/    GitHub Pages deployment workflow
docs/           STATUS.md, er-diagram.dbml, F3-plan.md
Decisions.md    Decision log
AGENTS.md       Rules for agents working on the repo
```

## Getting started (local development)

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

Fill `backend/.env` with your database URLs, then apply migrations and seed the
development database:

```powershell
alembic upgrade head
.\venv\Scripts\python.exe -m scripts.seed
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The API runs at http://localhost:8000, with interactive docs at
http://localhost:8000/docs. `GET /api/v1/health` checks the database and
returns `{"status": "ok"}`.

The seed is idempotent: re-running it inserts only missing rows by natural key.
It seeds 7 categories, 3 category groups, 10 questions, 11 draft programs,
27 sources, 47 documents, 17 application steps, 25 benefit variants and
15 eligibility rules, then updates recorded user-visible wording.

### 3. Frontend

From the `frontend` directory in PowerShell:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev -- --port 5173 --strictPort
```

The app runs at http://localhost:5173. `--strictPort` makes the command fail
instead of choosing another port if 5173 is already in use. The local
`.env` should contain `VITE_API_BASE_URL=http://localhost:8000/api/v1`.

## Production deployment

Deployment accounts, hosting providers, databases and repository settings are
chosen and configured by the project owner. The repository contains the
settings and workflow needed for that setup; it does not contain real
production URLs, credentials or provider names.

### Backend production checklist

1. **Database:** provision PostgreSQL 16 (or a provider offering compatible
   PostgreSQL) and set `DATABASE_URL` using the psycopg driver:
   `postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`. SSL options depend
   on your database provider; check its documentation and append the required
   query parameters, for example `?sslmode=require` or
   `?sslmode=verify-full`. Do not commit the URL. Keep `DATABASE_URL` and
   `TEST_DATABASE_URL` separate.
2. **Schema:** from `backend/` with the production environment loaded, run
   `alembic upgrade head`. Do not run `scripts.seed` against production: the
   guard exits with code 2 unless the connected database is named
   `jansahay_dev`.
3. **Start the API:** from `backend/` run
   `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (on a Linux host, or in
   PowerShell `.\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port $env:PORT`).
   Most hosts inject `PORT`. The app does not terminate TLS itself: serve it
   behind HTTPS, because the GitHub Pages frontend is served over HTTPS and
   browsers block mixed-content API calls.
4. **CORS:** allowed origins are explicit, never wildcard, and credentials are
   disabled. By default the allowed origins are
   `https://ojha-shubham14.github.io` (the GitHub Pages origin),
   `http://localhost:5173` and `http://127.0.0.1:5173`. Set `FRONTEND_ORIGIN`
   to a comma-separated list only if you add another frontend host; `*` entries
   are ignored.
5. **Health check:** point the host's health check at
   `https://<your-backend-host>/api/v1/health`. It runs `SELECT 1` and returns
   HTTP 200 with `{"status": "ok"}`, or HTTP 503 with the structured
   `database_unavailable` error if the database is unreachable.
6. **Request safeguards on public write routes:** `POST /api/v1/match` and
   `POST /api/v1/banks/nearby` reject bodies over `MAX_REQUEST_BODY_BYTES`
   (default 16384 bytes) with `413 payload_too_large`, and apply in-memory
   per-client, per-route rate limits (defaults: 60 requests/minute for
   `/match`, 30/minute for `/banks/nearby`, window 60 s). Exceeding a limit
   returns `429 rate_limited` with a `Retry-After` header. These counters live
   in process memory and reset on restart; if you run multiple workers or
   instances, add rate limiting at your proxy/gateway or use a single process.
   Client identity is the ASGI peer address; the app does not trust forwarded
   IP headers.
7. **Errors and logs:** failures use `{"error": {"code", "message", "fields"}}`.
   Validation errors are `422 validation_error`; database failures return
   `503 database_unavailable`; unexpected errors return
   `500 internal_error`. The app logs only method, route path and exception
   class for these failures — never request bodies, match answers, coordinates,
   query strings or raw database/third-party messages. Hosting or proxy access
   logs are outside the app's control.
8. **External dependency:** `/api/v1/banks/nearby` calls public OpenStreetMap
   Overpass endpoints in order (configurable via `BANK_LOOKUP_OVERPASS_URLS`,
   timeout via `BANK_LOOKUP_TIMEOUT_SECONDS`, default 12 s). No API key is used;
   availability and upstream rate limits are outside this project's control.
   If every endpoint fails, the API returns `503 bank_lookup_unavailable`.

### Frontend production build and GitHub Pages

`frontend/vite.config.ts` uses base `/JanSahay2.0/` for production builds and
`/` for dev/test. Builds also copy `index.html` to `dist/404.html` so GitHub
Pages can serve direct loads and refreshes of client-side routes, and require
`VITE_API_BASE_URL` to be set (an empty or missing value fails the build).

`.github/workflows/deploy.yml` runs on pushes to `main` and on manual
`workflow_dispatch`. It installs with `npm ci`, runs lint and the Vitest suite,
fails if the repository variable `VITE_API_BASE_URL` is empty, builds with that
value, uploads `frontend/dist` with the official Pages artifact action, and
deploys with the official Pages deploy action (`pages: write`, `id-token:
write`, `github-pages` environment).

One-time GitHub setup (repository owner action):

1. Repository **Settings → Pages → Build and deployment → Source**:
   select **GitHub Actions**.
2. Repository **Settings → Secrets and variables → Actions → Variables**:
   add a repository variable named `VITE_API_BASE_URL` whose value is your
   deployed HTTPS backend API base URL ending in `/api/v1` (for example
   `https://<your-backend-host>/api/v1`). The value is never stored in the
   repository.
3. Deploy the backend first and confirm its health endpoint responds. Its CORS
   default already allows the Pages origin `https://ojha-shubham14.github.io`.
4. Push to `main` or run **Actions → Deploy frontend to GitHub Pages → Run
   workflow**. The expected site address for this repository is
   `https://ojha-shubham14.github.io/JanSahay2.0/`; this deployment has not
   been run from this repository checkout.

## Environment variables

| Variable | Where | Default / example | Notes |
|---|---|---|---|
| `APP_ENV` | backend | `development` | Deployment label. |
| `DATABASE_URL` | backend | `postgresql+psycopg://USER:PASSWORD@localhost:5432/jansahay_dev` | Production: add provider-required SSL query parameters. |
| `TEST_DATABASE_URL` | backend | `postgresql+psycopg://USER:PASSWORD@localhost:5432/jansahay_test` | Used by the test suite only. |
| `FRONTEND_ORIGIN` | backend | `http://localhost:5173` | Comma-separated extra CORS origins; `*` ignored. Pages origin and local dev origins are always included. |
| `BANK_LOOKUP_OVERPASS_URLS` | backend | three public Overpass endpoints | Comma-separated, tried in order. |
| `BANK_LOOKUP_TIMEOUT_SECONDS` | backend | `12` | Positive number. |
| `MATCH_RATE_LIMIT_REQUESTS` | backend | `60` | Per client per window for `/match`. |
| `BANK_RATE_LIMIT_REQUESTS` | backend | `30` | Per client per window for `/banks/nearby`. |
| `RATE_LIMIT_WINDOW_SECONDS` | backend | `60` | Rate-limit window. |
| `MAX_REQUEST_BODY_BYTES` | backend | `16384` | Body cap for the two public POST routes. |
| `VITE_API_BASE_URL` | frontend | `http://localhost:8000/api/v1` | Required for production builds; read from the GitHub Actions repository variable during Pages deployment. |

Never commit `.env`. See `backend/.env.example` and `frontend/.env.example`.

## Tests

Backend, from `backend` (needs the `jansahay_test` database and its schema):

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

If `jansahay_test` has no tables, create the schema from `backend`:

```powershell
.\venv\Scripts\python.exe -c "from app.config import settings; settings.DATABASE_URL = settings.TEST_DATABASE_URL; from alembic import command; from alembic.config import Config; command.upgrade(Config('alembic.ini'), 'head')"
```

Frontend, from `frontend`:

```powershell
npm run lint
npm test
```

Production build (PowerShell; supply your own deployed URL):

```powershell
$env:VITE_API_BASE_URL = "https://<your-backend-host>/api/v1"
npm run build
```

Last verified locally on 28 Dec 2026: backend `346 passed, 1 warning`
(the warning is the pre-existing Starlette/httpx test-client deprecation notice
from site-packages), frontend `74 test files, 724 tests passed`, `npm run lint`
clean, and production build + `dist/404.html` generation succeeded.

## API

All routes use the `/api/v1` prefix.

- `GET /api/v1/health` — database readiness check (`{"status": "ok"}` or 503)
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
- `POST /api/v1/banks/nearby`

Errors use the body `{"error": {"code", "message", "fields"}}`. Common codes:
`validation_error` (422), `payload_too_large` (413), `rate_limited` (429),
`scheme_bank_list_not_found` (404), `bank_lookup_unavailable` (503),
`database_unavailable` (503) and `internal_error` (500).

## Frontend routes

- `/` — intro, then language gate, then the landing page (featured carousel,
  category groups, FAQ at `/#faqs`)
- `/schemes` — all category groups
- `/schemes/:id` and `/schemes/:slug` — program detail; slug guides include
  recorded guide content, and `pm-vidyalaxmi` includes the nearby bank finder
- `/match` — questionnaire and results on one route
- `/contact` — contact email, placeholder phone and safety warning
- `/privacy`, `/terms`, `/about` — static information pages (English body)
- any other path — not found

A footer with links to Privacy, Terms, About and Contact and the disclaimer
`Independent student project. Not a government website.` appears on every
screen, including the intro and language gate. Requests time out after 20
seconds with a message noting the server may be waking up; failed loads offer
retry where applicable (including the landing page category groups).

## Current scope vs not built

Built:

- Landing page, questionnaire, deterministic matching over 11 draft programs
  with rule-level detail, program guides, optional nearby-bank lookup, and
  static info pages.
- Shared header/footer, five languages for UI copy, three themes, accessible
  focus/target states and reduced-motion support.

Not built:

- No admin login, write APIs or publishing flow: all 11 programs remain drafts.
- No contact form or backend contact endpoint.
- `admin_users`, `audit_log`, `application_channels` and `benefit_components`
  are empty.
- No accounts, saved profiles, alerts, recycling or civic-issue routing; no
  government integrations, application submission or status tracking.
- No analytics, ads or tracking cookies.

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
- [Frontend guide](frontend/README.md)
- [Data model](docs/er-diagram.dbml)
- [Decision log](Decisions.md)
- [Rules for agents](AGENTS.md)
- Running API reference: http://localhost:8000/docs

## Contributing

This is a college project. Feedback through issues is welcome. Follow the
conventions in `AGENTS.md` and the decision log in `Decisions.md`.
