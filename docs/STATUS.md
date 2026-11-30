# JanSahay 2.0 — Status

Last updated: 30 Nov 2026

- Branch: `feature/f3-models` (clean, in sync with origin)
- Last commit: `376b73a test: add metadata tests for Category and AdminUser`
- Tests: 41 passed (metadata/unit only, no DB needed)
- Schema truth: `docs/er-diagram.dbml` (12 tables). `docs/F3-plan.md` is stale (8 tables) — ignore it.

## Done

- F1 FastAPI skeleton and F2 React/Vite/Tailwind scaffold merged; health test passes.
- Models in `backend/app/models/`, all exported in `__init__.py`:
  `base.py`, `category.py`, `admin_user.py`, `question.py`, `program.py`,
  `benefit_component.py`, `benefit_variant.py`, `eligibility_rule.py`.
- `server_default` corrections on admin_user, category, question, program.
- `backend/app/core/db.py`: `engine` (lazy, `pool_pre_ping`), `SessionLocal`, `get_db()`.
- Config: `DATABASE_URL` and `TEST_DATABASE_URL` (`postgresql+psycopg`); `.env.example` cleaned
  (duplicate removed, both URLs listed).
- `jansahay_test` database exists, reachable, 0 tables (verified 30 Nov).
- Per-model tests exist for category, admin_user, benefit_component, benefit_variant, eligibility_rule, plus `test_core_db.py`.

## Not done

- `models/document.py` — user writes this personally; do not create or edit it.
- Step C models: `application_step.py`, `application_channel.py`, `program_source.py`, `audit_log.py` (blocked).
- Alembic: no `backend/alembic.ini`, no `backend/migrations/`; CHECK constraints still hand-written TODO.
- Step 12 test harness: no `conftest.py`; no DB tests against `jansahay_test` yet.
- Per-model tests for question, program (category and admin_user done).
- Teaching track: Base taught; Category and AdminUser verified against handbook; Question, Program next. 3 Base questions unanswered.
- Frontend, API routes, schemas, services, rule engine, seed data: not started.

## Decisions in force

- Rule engine only in `backend/app/matching`; never an LLM; missing answer = NEEDS_VERIFICATION.
- No `relationship()` — FKs only. One index per index listed in the dbml, explicit `ix_<table>_<col>` names.
- `eligibility_rules.value_json` / `applies_when_json` use `JSONB(none_as_null=True)`.
- CHECK constraints go in the migration, hand-written (Alembic does not autogenerate them).
- DB tests must never touch `jansahay_dev`; guard uses `pytest.exit` (not skip), compares db name with `==`,
  isolation via `join_transaction_mode="create_savepoint"`, schema via `alembic upgrade head`.
- Secrets only in `.env`; never open or print `.env`.

## Next actions (in order)

1. Verify Question (handbook p. 49) and write my metadata test.
2. Verify Program (p. 46) and write my metadata test.
3. Remaining benefit/rule model checks, then Step 8 document.py (I write it myself).
4. Alembic config + first migration + CHECK constraints.
5. Step 12 conftest.py guard + first real DB test.
