# JanSahay frontend

React 19 + TypeScript 6 + Tailwind CSS 4 + Vite 8 app for JanSahay. It talks to
the FastAPI backend under `/api/v1`.

## Requirements

- Node.js 24.x (`engines.node` in `package.json`, used locally, on Vercel and
  in GitHub Actions). Vite 8 itself supports `^20.19.0 || >=22.12.0`.
- npm (a `package-lock.json` is committed for `npm ci`).
- Running backend API (local default `http://localhost:8000/api/v1`).

## Setup and commands

Run from `frontend/` in PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run dev -- --port 5173 --strictPort
npm run lint
npm test
npm run build
npm run preview
```

- `npm run dev` serves on `/` (default `http://localhost:5173`) and calls the
  backend URL in `VITE_API_BASE_URL`.
- `npm test` runs the full Vitest suite in jsdom; tests stub network calls and
  do not need a backend.
- `npm run lint` runs ESLint across the project.
- `npm run build` runs `tsc -b && vite build`. It requires `VITE_API_BASE_URL`
  to be set to a non-empty value (the build fails with a clear error otherwise)
  and produces `dist/` with base `/` for Vercel. Set
  `VITE_BASE_PATH=/JanSahay2.0/` to build the GitHub Pages variant, which adds
  a `404.html` copy of `index.html` for its SPA fallback.

`VITE_API_BASE_URL` is the deployed API base URL ending in `/api/v1`. It is
never hardcoded for production; the development fallback in
`src/api/client.ts` is `http://localhost:8000/api/v1`. Never commit `.env`.

## Routes

- `/` — intro, then language gate, then landing page (hero carousel, category
  groups, nine-question FAQ at `/#faqs`, retry on category load failure)
- `/schemes` — category groups listing
- `/schemes/:id` — recorded program detail
- `/schemes/:slug` — guide pages for known slugs (the `pm-vidyalaxmi` guide
  includes the optional nearby bank finder)
- `/match` — questionnaire and deterministic results
- `/contact`, `/privacy`, `/terms`, `/about` — static info pages with English
  body text and the shared disclaimer
- any other path — not found

Routing is base-aware. `src/hooks/basePath.ts` adds/strips the Vite base so
links, history navigation and asset URLs work under `/JanSahay2.0/` on GitHub
Pages while staying at `/` in development, tests and Vercel. Header is hidden
on the intro/gate; the footer renders on every screen, including intro and
gate.

## Features and behaviour

- **Languages:** `en`, `hi`, `kn`, `ta`, `te`; the chosen code is stored in
  `sessionStorage` under `jansahay.lang`. Scheme names, rules and sources stay
  in English. Newly added non-English copy is marked as draft translation
  pending native review.
- **Themes:** `light`, `evening`, `dark`; stored in `localStorage` under
  `jansahay.theme` and applied before first paint. Header has a compact cycle
  toggle (Light -> Evening -> Dark -> Light) and an icon-only Settings button;
  Settings has the three theme options and language select.
- **Privacy:** match answers stay in page memory and are not stored or
  logged. The only browser storage is `jansahay.theme` and `jansahay.lang`.
  The nearby bank finder sends coordinates only after the user presses its
  button, and says JanSahay does not save or log them.
- **Network failures:** requests time out after 20 seconds with a message that
  the server may be waking up; network failures show a retryable message.
- **Contact:** `src/data/contact.ts` is the single contact source
  (`mailto:janSahay@gmail.com`, placeholder phone `+91 xxxxx xxxxx` rendered as
  plain text, warning "Do not send Aadhaar, PAN, bank details or OTPs."). No
  `tel:` link until a real number exists. No contact form.

## Deployment

### Vercel (primary)

- Root directory: `frontend`; framework preset: Vite; build command:
  `npm run build`; output directory: `dist`; Node.js 24.x
  (`engines.node` in `package.json`).
- Environment variable: `VITE_API_BASE_URL` = deployed Render API base URL
  ending in `/api/v1` (Vite embeds it at build time; redeploy after changes).
- `vercel.json` rewrites all paths to `/index.html` so direct loads of routes
  such as `/schemes` or `/contact` work.
- `vite.config.ts` uses base `/` by default for Vercel. The GitHub Pages
  workflow sets `VITE_BASE_PATH=/JanSahay2.0/` to keep its sub-path build.
- Set the Render backend's `FRONTEND_ORIGIN` to the Vercel production origin so
  CORS allows API calls.

### GitHub Pages (alternative)

The repository workflow `.github/workflows/deploy.yml` builds and deploys this
folder on pushes to `main` and on manual `workflow_dispatch`.

One-time repository setup (owner action):

1. **Settings -> Pages -> Build and deployment -> Source:** GitHub Actions.
2. **Settings -> Secrets and variables -> Actions -> Variables:** add
   `VITE_API_BASE_URL` with the deployed HTTPS backend base URL ending in
   `/api/v1` (for example `https://<your-backend-host>/api/v1`).
3. Deploy the backend first; its CORS default allows
   `https://ojha-shubham14.github.io`.

The workflow runs `npm ci`, `npm run lint`, `npm test`, fails if the variable
is empty, runs `npm run build` with that value, uploads `frontend/dist` via the
official Pages artifact action, and deploys via the official Pages deploy
action. The expected URL is
`https://ojha-shubham14.github.io/JanSahay2.0/`; the workflow has not been run
against GitHub from this checkout.

## Source layout

```
src/
  api/          fetch client (with timeout/abort handling) and API types
  components/   header, menu, theme controls, footer, cards, match results,
                bank finder, cursor, intro, language gate
  data/         contact details and static guide data
  hooks/        useRoute, basePath, scroll policy
  i18n/         five-language dictionaries and LanguageProvider
  pages/        landing, schemes, match, info pages, not found
  state/        match/search flow providers (in-memory)
  styles/       per-area CSS (header, footer, info, etc.)
  theme/        ThemeProvider, storage and ink transition
```
