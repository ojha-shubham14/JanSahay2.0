# JanSahay — Status

Last updated: 28 Dec 2026

- Deployment stack: **Vercel** (frontend), **Render** (backend), **Neon**
  (PostgreSQL database). Live URLs and credentials stay in those dashboards and
  are not committed; setup is documented in `README.md`.
- Tests: 346 backend passed (1 pre-existing Starlette/httpx deprecation warning
  from site-packages), 74 frontend test files / 724 tests passed, ESLint clean,
  production build verified with `dist/404.html` generated.
- Schema truth: `docs/er-diagram.dbml` — 13 tables. Alembic head: `e7c2b9a4d1f3`
  (4 revisions: `1f3d0efd0caa -> b7c41d9e2f30 -> d3a8f5c1e7b2 -> e7c2b9a4d1f3`).
- Disclaimers: the footer and all four info pages display
  "Independent student project. Not a government website."; the About and
  Terms pages state that JanSahay does not approve or guarantee any benefit.

## Done

- **Backend:** FastAPI app with `/api/v1` prefix and error body
  `{"error": {"code", "message", "fields"}}`. Validation failures use 422
  `validation_error`; oversized bodies on the public POST routes return 413
  `payload_too_large`; rate limits return 429 `rate_limited` with
  `Retry-After`; database failures return 503 `database_unavailable`;
  unexpected failures return 500 `internal_error`. Failure logs contain only
  method, route path and exception class (no bodies, answers, coordinates,
  query strings or raw exception messages).
- **Production safeguards:** explicit CORS origins without credentials
  (`https://ojha-shubham14.github.io` plus local Vite dev origins, with
  `FRONTEND_ORIGIN` for extra allowed origins such as the Vercel production
  origin; wildcards ignored); in-memory per-client/per-route fixed-window rate
  limits and body-size cap on `POST /api/v1/match` and
  `POST /api/v1/banks/nearby`; `/api/v1/health` runs `SELECT 1` and returns
  `{"status": "ok"}` or 503.
- **Data model:** 13 tables in `backend/app/models/`, all exported from
  `__init__.py`. Migrations are in `backend/migrations/versions/`; CHECK
  constraints are written in the migrations.
- **Test harness:** `backend/tests/conftest.py` checks the live database name,
  exits with `pytest.exit` on a mismatch, and rolls back each test.
- **Seed (`backend/scripts/seed.py`, idempotent, refuses any database except
  `jansahay_dev` via `assert_dev_database`):** 7 categories, 3 category groups,
  10 questions, 11 programs (all `status = 'draft'`, including PM Vishwakarma),
  27 source rows, 47 documents, 17 application steps, 25 benefit variants and
  15 eligibility rules. It also runs `update_user_visible_wording(session)`,
  which rewrites recorded user-visible strings by natural key.
- **Matching:** pure-Python engine in `backend/app/matching/engine.py` (no web
  or database imports). Outcomes: `matches`, `does_not_match`, `unknown`. A
  missing or unclear answer becomes `needs_verification` and never counts as a
  match. `POST /api/v1/match` returns one result per program with rule-level
  detail and a fixed disclaimer; answers are not stored or logged, and the
  match path runs a constant three SQL read queries.
- **Nearby banks:** `POST /api/v1/banks/nearby` validates the scheme slug,
  coordinates, radius and limit, checks recorded participating-bank data, and
  queries OpenStreetMap Overpass endpoints in order with a timeout. It returns
  recorded 404/503 errors when data is absent or Overpass is unavailable;
  coordinates and answers are not logged or echoed.
- **Frontend:** landing page with intro, language gate, hero carousel, category
  selector and nine-question FAQ (`/#faqs`); header with Menu, brand, FAQs,
  Contact, compact theme cycle toggle and icon-only Settings; menu Help steps
  and links; footer on every screen including intro/gate with Privacy, Terms,
  About and Contact links and the exact disclaimer; `/contact`, `/privacy`,
  `/terms`, `/about` pages; `/schemes`, `/schemes/:id`, `/schemes/:slug`
  program pages; `/match` questionnaire and results; not-found fallback.
- **UI/accessibility:** five interface languages (`en`, `hi`, `kn`, `ta`,
  `te`), three themes (`light`, `evening`, `dark`) with ink transition and
  `jansahay.theme` persistence, language in `jansahay.lang` sessionStorage,
  44px minimum targets, visible focus, reduced-motion handling, loading/empty/
  error/retry states, 20-second client timeout with a slow-server/wake-up
  message, and no horizontal overflow at 320px.
- **Contact/legal content:** `frontend/src/data/contact.ts` is the single
  source: working `mailto:janSahay@gmail.com`, non-clickable placeholder phone
  `+91 xxxxx xxxxx`, and warning "Do not send Aadhaar, PAN, bank details or
  OTPs." No contact form or backend endpoint.
- **Deployment stack (Vercel + Render + Neon):** documented in `README.md`.
  Vercel builds the `frontend/` Vite app with `VITE_API_BASE_URL`; Render runs
  the `backend/` FastAPI service with `DATABASE_URL` from Neon, health check
  `/api/v1/health`, and `FRONTEND_ORIGIN` set to the Vercel origin; Neon hosts
  the production PostgreSQL database and receives `alembic upgrade head` (never
  the seed script). Live deployment URLs are not committed.
- **GitHub Pages workflow (alternative):** Vite base `/JanSahay2.0/` for
  production builds (dev/test `/`), base-aware routing/links, `dist/404.html`
  SPA fallback, build guard requiring `VITE_API_BASE_URL`, and
  `.github/workflows/deploy.yml` (push to `main` + `workflow_dispatch`; Node 24,
  `npm ci`, lint, test, build with repository variable `VITE_API_BASE_URL`,
  official Pages artifact/deploy actions). Not used for the Vercel deployment.

## Not done / limitations

- No admin login, write APIs or publish flow. All 11 programs remain drafts.
- `admin_users`, `audit_log`, `application_channels` and `benefit_components`
  are empty; the listing renders the 3 category groups only (the
  `/category-groups/unassigned` endpoint exists but the UI does not call it).
- Gaps from v1.1+ in `Decisions.md` (accounts, saved profiles, alerts,
  recycling, civic router) are not built.
- Coverage target in `Decisions.md` (20+ programs) is not met: 11 programs
  exist.
- Stand-Up India was considered and left out because the scheme is closed
  (25 Mar 2025).
- PM Vishwakarma is only partly modelled: the 18 named trades, the prior-loan
  restriction (PMEGP, PM SVANidhi or Mudra in the past 5 years), one member per
  family, and the government-service exclusion are not modelled.
- One recorded seed `source_section` keeps the quoted portal heading
  "Scheme Key Details, Eligible Institute/College" (kept on purpose because it
  may be a quoted portal heading).
- Contact phone is a placeholder until a real number exists; there is no
  `tel:` link. Info-page body text is English; newly added non-English strings
  carry draft-translation comments and need native review.
- Backend rate limiting is in-memory per process and resets on restart; on
  Render, use a single process or add limiting at the proxy/gateway if scaling
  out. Forwarded IP headers are not trusted.
- Live Vercel/Render/Neon deployment URLs and the production health check are
  not verified in this repository; accounts, environment variables, the Vercel
  `FRONTEND_ORIGIN` on Render, the Vercel SPA rewrite and deployment are owner
  actions.
- `frontend/vite.config.ts` still uses Vite base `/JanSahay2.0/` for production
  builds (required for GitHub Pages). Vercel serves the app at `/`, so the
  production base must be changed to `/` (or built with base `/`) for the
  Vercel deployment; `dist/404.html` is only the Pages fallback.
- The GitHub Pages workflow is prepared but has not run against GitHub; Pages
  enablement, the repository variable `VITE_API_BASE_URL` and deployment are
  optional/alternative owner actions.

## Decisions in force

- Rules decide matches; no AI or language model is used. Missing answer =
  `needs_verification`. Unknown data is `null`.
- Match answers are not stored or logged; profiles would need consent (v1.1,
  not built). No accounts, analytics, ads or tracking cookies.
- `relationship()` is used only for the category <-> category-group pair
  (`CategoryGroup.categories`, `Category.group`). Every other link is a plain
  FK column.
- `eligibility_rules.value_json`, `eligibility_rules.applies_when_json` and
  `audit_log.details_json` use `JSONB(none_as_null=True)`.
- CHECK constraints live in the Alembic migrations, not in the models.
- DB tests never touch `jansahay_dev`; the guard compares the live name with
  `==`. The seed script also refuses any database except `jansahay_dev`.
- Secrets live only in `.env` or platform dashboards; live production URLs and
  credentials are not committed. Deployment platforms are Vercel (frontend),
  Render (backend) and Neon (database).

## Next actions

1. In Neon, create/confirm the production database; on Render, set
   `DATABASE_URL`, `APP_ENV=production`, `FRONTEND_ORIGIN` (Vercel origin) and
   health check `/api/v1/health`; run `alembic upgrade head` against Neon (never
   the seed script); then verify the Render health endpoint.
2. In Vercel, deploy `frontend/` with `VITE_API_BASE_URL` set to the Render API
   base ending in `/api/v1`, production Vite base `/` and an SPA rewrite to
   `/index.html`; verify the live site and cross-origin API calls.
3. Optional alternative: enable GitHub Pages (source GitHub Actions, repository
   variable `VITE_API_BASE_URL`) and run `.github/workflows/deploy.yml`.
4. Decide how a program moves from `draft` to `published`; no publishing tool
   exists.
5. Fill `application_channels` and `benefit_components` from official sources,
   or record them as intentionally empty.
6. Decide whether the admin panel and write APIs are in scope for the
   mini-project submission.
7. Replace the placeholder contact phone only when a real number is available,
   and have a native speaker review draft translations.
