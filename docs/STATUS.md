# JanSahay — Status

Last updated: 6 Dec 2026 (docs only)

- Tests: 243 backend, 90 frontend (both suites run on 6 Dec 2026).
- Known warning: pytest prints one pre-existing Starlette/httpx deprecation
  warning; it is not from project code.
- Schema truth: `docs/er-diagram.dbml` — 13 tables. Alembic head: `e7c2b9a4d1f3`.

## Done

- Backend: FastAPI app with `/api/v1` prefix and error body
  `{"error": {"code", "message", "fields"}}`; 422 uses `code: "validation_error"`.
- Data model: 13 tables in `backend/app/models/`, all exported from `__init__.py`.
- Migrations: `backend/alembic.ini` plus 4 revisions
  `1f3d0efd0caa -> b7c41d9e2f30 -> d3a8f5c1e7b2 -> e7c2b9a4d1f3`.
  CHECK constraints are written by hand in the migrations.
- Test harness: `backend/tests/conftest.py` checks the live database name, exits
  with `pytest.exit` on a mismatch, and rolls back each test.
- Seed (`backend/scripts/seed.py`, idempotent, refuses any database except
  `jansahay_dev`): 7 categories, 3 category groups, 9 questions, 8 programs
  (all `status = 'draft'`, including PM Vishwakarma), 11 eligibility rules,
  11 source rows, 25 benefit variants.
  It also runs `update_user_visible_wording(session)`, which rewrites four
  user-visible strings by natural key; a second run updates 0 rows.
- PM Vishwakarma rules: `age` gte 18 (FAQ Q5) and `loan_amount_needed` lte
  100000 (FAQ Q9).
- Read-only APIs:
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
- Matching: pure-Python engine in `backend/app/matching/engine.py` (no web or DB
  imports). Outcomes: `matches`, `does_not_match`, `unknown`. A missing or unclear
  answer becomes `needs_verification`; it never counts as a match.
  `POST /api/v1/match` returns one result per program with rule-level detail and
  a fixed disclaimer. Answers are not stored or logged.
- Frontend routes: `/` (programs grouped by category group), `/schemes/:id`
  (variants, sources, recorded rule descriptions), `/match` (questionnaire and
  results on one route), any other path (not found). The detail page sets
  `document.title` to the program name.
- UI polish: Tailwind v4 `@theme static` design tokens in
  `frontend/src/index.css` (colours, radii, shadows, spacing).

## Not done

- No admin login and no write APIs. Every route is read-only except
  `POST /api/v1/match`, which only computes a response.
- Nothing is published: all 8 programs have `status = 'draft'`.
- Empty tables in the seed: `admin_users`, `audit_log`, `documents`,
  `application_steps`, `application_channels`, `benefit_components`.
- The listing renders the 3 category groups only. Categories without a group
  (housing, skills, self_employment, other) are not shown; the
  `/category-groups/unassigned` endpoint exists but the UI does not call it.
- v1.1+ scope in `Decisions.md` (accounts, saved profiles, alerts, recycling,
  civic router) is not built.
- Coverage target in `Decisions.md` (20+ programs) is not met: 8 programs exist.
- Stand-Up India was considered and left out because the scheme is closed
  (25 Mar 2025).
- PM Vishwakarma is only partly modelled: the 18 named trades, the prior-loan
  restriction (PMEGP, PM SVANidhi or Mudra in the past 5 years), one member per
  family, and the government-service exclusion are not modelled.
- 1 user-visible seed string still contains a word forbidden by the wording
  rule: `source_section` "Scheme Key Details, Eligible Institute/College"
  (`seed.py` line 848). It is kept on purpose because it may be a quoted portal
  heading.

## Decisions in force

- Rules decide matches; no AI or language model is used. Missing answer = `needs_verification`.
- `relationship()` is used only for the category <-> category-group pair
  (`CategoryGroup.categories`, `Category.group`). Every other link is a plain FK column.
- `eligibility_rules.value_json`, `eligibility_rules.applies_when_json` and
  `audit_log.details_json` use `JSONB(none_as_null=True)`.
- CHECK constraints live in the Alembic migrations, not in the models.
- DB tests never touch `jansahay_dev`; the guard compares the live name with `==`.
- Secrets live only in `.env`.

## Next actions


1. Decide how a program moves from `draft` to `published`; no publishing tool exists.
2. Fill `documents`, `application_steps`, `application_channels` and
   `benefit_components` for the 8 programs from official sources, or record that
   they are intentionally empty.
3. Decide whether the admin panel and write APIs are in scope for the
   mini-project submission; if not, move them to Later.
