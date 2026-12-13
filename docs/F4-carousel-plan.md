# F4 — Carousel band, glow cursor, back buttons (plan)

Status: **awaiting approval**. No code written yet.
Source of truth for measurements: `docs/tricks-menu-slider-spec.md`.

## 0. Your asks, mapped to work

| # | What you asked | Workstream |
|---|---|---|
| 1 | Make the landing carousel match the reference page | **A** |
| 2 | Add libraries if needed | **A** (decision in §2.6) |
| 3 | Blueish glow cursor that leaves a trail | **B** |
| 4 | Back button on each page | **C** |
| 5 | Logo returns to the landing page | **D** (already works — see §5) |
| 6 | Small arrow buttons at the left and right to go next / back | **A** (§2.4 — differs from the reference) |
| 7 | Show all nine scheme images, easy to switch later | **E** |

## 1. Current state of the repo (verified this session)

- Router is a 60-line History-API hook (`hooks/useRoute.ts`); pages are chosen by a string match in `App.tsx`. No react-router.
- `.page` is `width: min(1100px, 100% - 2rem); margin: 0 auto; padding: 32px 0`. A full-bleed band has to escape that box.
- `SchemeCarousel.tsx` is a pure state machine: `activeIndex` + `slotFor()` → four slots (`active`, `prev`, `next`, `far`), keyboard arrows, real `<button>` per slide, dots, counter. Covered by `SchemeCarousel.test.tsx` (5.6 KB).
- `.scheme-carousel*` / `.scheme-slide*` live in `styles/flow.css` L331–~505.
- `.back-link` already exists in `schemes.css` L199 and is used on `MatchPage.tsx` L541 and `SchemeDetailPage.tsx` L328. **`SchemesPage.tsx` has none.**
- `Header.tsx` L~155: `<Link to="/" className="app-header__wordmark">JanSahay</Link>` — the logo already returns to the landing page on every page. Nothing to build (see §5).
- `index.css` defines the whole design system as `@theme` tokens (green brand, `--color-ink`, `--color-page`); `theme.css` overrides them for `html[data-theme='dark']`. Any new colour must exist in both files or dark mode breaks.
- Fonts today: Mulish (UI) + JetBrains Mono, loaded from Google Fonts in `index.html` L8–10.
- `schemeImages.ts` registers 5 of the 9 WebPs; `dictionary.landing.test.ts` asserts that **every** language has `label` + `alt` for every featured slug.

## 2. Workstream A — the slider band

### 2.1 Geometry (from spec §3.4 / §5.2, all measured)

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| Band height | 603.06 px | 321.63 | 333.75 |
| Slide width | 33.3333% (441.03) | 33.3333% (240.64) | 100% (338.25) |
| Slide height rule | `40vw` floor `41.88em` | `41.88em` | `min-height:89em` |
| Slide gutter | `.52em` each side | `.52em` | `.92em` |
| Image fit | `object-fit: cover` | same | same |
| Slides per view | 3 | 3 | 1 |
| Wave height | 89.84 | 47.91 | 23.39 |
| Wave offset | `-0.6vw` outward | same | same |

The reference derives every length from `body{font-size:1vw}`. **I will not copy that** — it would rescale the whole app. Instead the band gets a scoped `--band-unit: 1vw` used only inside `.scheme-carousel`, so the same em ratios produce the same pixels without touching global typography.

### 2.2 Full-bleed escape

`.scheme-carousel` becomes `width: 100vw; margin-left: calc(50% - 50vw); margin-right: calc(50% - 50vw)` inside `.page`. `html { overflow-x: clip }` (already in `index.css` L80) keeps it from scrolling sideways. The track inside gets the container padding (`4.06em` → 58.46 px at 1440) so the outer slides bleed past it exactly like the reference.

### 2.3 Waves

The exact path, copied from the live DOM (not redrawn):

```
viewBox="0 0 804 50.167"
d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z"
fill="#E9C6DD"
```

Two instances: top (`margin-top:-0.6vw`) and bottom (`rotate(180deg)`, `margin-bottom:-0.6vw`). Both `pointer-events:none`, `aria-hidden`, `z-index:2`, above the track.

### 2.4 Side controls — this differs from the reference on purpose

The reference groups both 48 px circles in the centre at the bottom (`y 868`), half over the bottom wave, at 1440.

You asked for them **at the left and right of the website**. Plan: keep the reference styling (3.33em circle = 47.94 px, `2px solid #0D0628`, `overflow:hidden`, fill sweeping in from bottom-right, `:active scale(0.9)`) but anchor one to the left edge and one to the right edge of the band, vertically centred on the images. At ≤767 they shrink to 25.56 px and stay pinned to the edges; at ≤479 they become 33.3 px.

Kept from the current component: real `<button type="button">`, `aria-label` from `dict.landing.carousel.previous/next`, visible focus ring.

### 2.5 Drag and snap

One flex track, `translate3d()`, pointer capture, `setPointerCapture`, measure `dx`; on release pick the nearest slide index; settle over 400 ms with `cubic-bezier(0.25, 1, 0.5, 1)` (the reference's Splide easing). Loop is achieved by re-centring the index, not by cloning nodes — no duplicate DOM, so `aria-hidden` stays correct and nothing double-focuses.

Keyboard arrows and the existing dots stay working (the reference *lacks* both; this is a deliberate improvement).

### 2.6 Library decision — recommendation: add nothing

You said libraries are fine "if needed". Here is the honest account:

- **Splide 4.0.6** would give drag physics and clone-based looping for free, but it generates its own DOM, which would discard the per-slide `<button>` + `aria-label` structure that `SchemeCarousel.test.tsx` currently pins down, and it needs `matchMedia`/`ResizeObserver` shims under jsdom. Net: more code churn and a weaker a11y tree.
- **anime.js / jQuery** are only needed for the reference's menu stagger and its jQuery proxies. We are not building that menu, so they buy nothing.
- The drag/snap kernel is ~120 lines and fully testable.

So: **no new runtime dependency.** If you would rather have Splide anyway, say so and I will restructure around it — but I do not think it is the better trade here.

### 2.7 Palette for the band (needs your call)

Two options, listed as open question Q1.

- **Option 1 (recommended):** scope the reference pink/ink to the band only — `#E9C6DD` band background, `#0D0628` controls and text — plus a dark-theme pair. Reads exactly like the reference; the rest of the site stays green.
- **Option 2:** keep JanSahay green — band background `--color-accent-pastel`, waves and controls in `--color-accent` / `--color-ink`. Same shapes, brand colours.

Either way the two colours are added to `index.css` `@theme` and to `theme.css` dark, never hard-coded inside components.

## 3. Workstream B — blue glow cursor with a trail

New `components/GlowCursor.tsx` + `styles/cursor.css`. Mounted once in `App.tsx` so it appears on every page.

- One `<canvas>` fixed at `inset:0; z-index:9999; pointer-events:none`, `aria-hidden`.
- Two layers drawn per frame: a soft radial core (~180 px, blue `#38bdf8` → transparent) that eases toward the pointer, and a trail of fading points sampled every ~2 frames that shrink and fade over ~450 ms.
- `requestAnimationFrame` loop that **stops** when the pointer is idle and the trail is empty (no idle CPU burn).
- Hidden on `(hover: none)` / `(pointer: coarse)` and ≤991 px (same rule the reference uses), and completely disabled under `prefers-reduced-motion: reduce`.
- Re-uses no library: ~90 lines of canvas.
- Native cursor: the reference keeps it. I propose **hiding it** (`body { cursor: none }` only while the glow is active) so the glow *is* the cursor — but that is Q2.

## 4. Workstream C — back button on each page

- New `components/BackButton.tsx`: a real `<a>` via the existing `Link`, arrow glyph + label, `.back-button` in `styles/schemes.css`, focus-visible ring, 44 px minimum target.
- **Add** it to `SchemesPage.tsx` (currently missing) → `/`.
- `MatchPage.tsx` and `SchemeDetailPage.tsx` already have a `.back-link` to `/`; I will **not** rewrite them (rule: do not refactor files you did not mention). If you want them visually identical to the new one, say so and I will unify all three.
- Landing page gets none — it is home.
- Label reuses the existing `dict.match.back` key ("Back" in all five languages) so no new translation is invented.

## 5. Workstream D — the JanSahay logo

`Header.tsx` already renders `<Link to="/" className="app-header__wordmark">JanSahay</Link>`, and `Header` renders on every page once the intro and language gate are done. Measured: the anchor's `href` is `/`, and `Link` intercepts plain left clicks to `navigate('/')`.

So this already works. Two possible gaps I would like to confirm rather than guess:
- on the landing page itself it is a no-op (expected);
- during the intro animation and the language gate the header is not rendered at all (`showHeader = hasLanguage && introDone`), so no logo exists to click.

Nothing to build unless Q3 says otherwise.

## 6. Workstream E — all nine scheme images

`schemeImages.ts`: add imports + `featured: 6…9` for `central-sector-scholarship`, `kisan-credit-card`, `krishi-bhagya`, `pm-yasasvi`. Display order: the five approved first, then the four new ones.

**One blocker, and it is yours to unblock** (Q4). `LandingPage.tsx` L84 reads `dict.landing.featured[entry.slug]` and dereferences `.label` / `.alt`. Registering a slug that has no dictionary entry throws. So the four new slugs need

- `label` — English scheme name, same in all five dictionaries (the file already documents that recorded names are never translated);
- `alt` — a scene description, needed in **en, hi, kn, ta, te**, and `dictionary.landing.test.ts` fails if any language is missing one.

You said replacing the artwork "takes no time", so the images are fine. The gap is 20 short `alt` sentences: 4 schemes × 5 languages. I can write the English and Hindi ones. I will not machine-invent Kannada, Tamil and Telugu — per the project rule, unknown content stays out. Options in Q4.

## 7. Files this touches

| File | Change |
|---|---|
| `frontend/src/components/SchemeCarousel.tsx` | track + waves + side controls + drag |
| `frontend/src/styles/flow.css` | rewrite `.scheme-carousel*` / `.scheme-slide*` block |
| `frontend/src/index.css` | add band tokens to `@theme` |
| `frontend/src/styles/theme.css` | dark-theme values for those tokens |
| `frontend/src/components/GlowCursor.tsx` | **new** |
| `frontend/src/styles/cursor.css` | **new** |
| `frontend/src/App.tsx` | mount `<GlowCursor />` |
| `frontend/src/components/BackButton.tsx` | **new** |
| `frontend/src/pages/SchemesPage.tsx` | add back button |
| `frontend/src/styles/schemes.css` | `.back-button` |
| `frontend/src/data/schemeImages.ts` | register 4 more (blocked on Q4) |
| `frontend/src/i18n/dictionary.ts` | 4 entries × 5 languages (blocked on Q4) |

Untouched: `MatchPage.tsx`, `SchemeDetailPage.tsx`, `MatchResults*`, the rule engine, any backend file.

## 8. Test plan

- `SchemeCarousel.test.tsx` — keep the existing assertions green; add: drag past half a slide advances one, drag under threshold snaps back, side controls call the same `goTo`, wave SVGs are `aria-hidden`, one slide is focusable at a time.
- `GlowCursor.test.tsx` — does not render on coarse pointers or reduced motion; cleans up its `rAF` and listeners on unmount; survives jsdom returning a null 2d context.
- `BackButton.test.tsx` — renders a link with the right `href` and label.
- `SchemesPage.test.tsx` — back button present and points at `/`.
- `schemeImages.test.ts` — nine entries, dense `featured` numbering 1…9.
- `dictionary.landing.test.ts` — slug list grows to nine once Q4 is settled.

Run: `cd frontend; npm test`, then `npm run build` (tsc strict), then a manual pass at 1440/768/375 in light and dark.

## 9. Order of work — one small step at a time

1. **Back button on `/schemes`** (C). Smallest, independent, no design risk. ← start here
2. **Glow cursor** (B). Self-contained component + tests.
3. **Band geometry, waves, palette** (A §2.1–2.3, 2.7). Static, no motion.
4. **Drag, snap, side controls** (A §2.4–2.5). Adds behaviour to the static band.
5. **All nine images** (E). Blocked on Q4.

I will stop after each step with a diff and a short plain-language explanation, and wait for your go-ahead before the next one.

## 10. Open questions

- **Q1 — palette:** reference pink/ink scoped to the band, or JanSahay green in the same shapes?
- **Q2 — native cursor:** hide it while the blue glow is active (glow *is* the cursor), or keep both visible like the reference does?
- **Q3 — logo:** the wordmark already links home on every page. Do you also want it inside the intro animation and the language gate, where the header is currently absent?
- **Q4 — alt text for the four new schemes:** you supply Kannada/Tamil/Telugu, or ship English `alt` for those three languages until your translator has them?
