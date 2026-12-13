# T.RICKS "Menu + Slider" — measured build specification

Reference: <https://tricks-menu-slider.webflow.io/>
Captured: 2026-12-12/13, Chromium 131 headless (Playwright 1.49.1), viewports 1440×900, 768×1024, 375×812.
Scope: this page only (top bar, menu panel, hero, drag slider, two round controls). No pricing, testimonials, FAQ or footer exist on the page.

**How to read the values**

- `M` = measured this session from `getComputedStyle`, `getBoundingClientRect`, the network panel, or the delivered CSS/JS bundle.
- `C` = read verbatim from the shipped CSS or JS (also a measurement, but of source rather than a live box).
- `NF` = NOT FOUND. The value could not be measured or does not exist.
- All pixel values are CSS px at the stated viewport. `em` values are the authored unit; the page computes `1em` from `body { font-size: 1vw }`.
- Slash triples are **1440 / 768 / 375** unless labelled otherwise.

---

## 1. Architecture & tech stack

### 1.1 What it is

A single-screen static marketing page exported from Webflow. There is no app framework, no router, no API, no CMS query at runtime and no backend. All 7 slides are hard-coded `<div class="splide__slide">` nodes with `<img>` children.

- `<title>`: `T.RICKS Menu + Slider` [M]
- `og:title` / `twitter:title`: `T.RICKS Menu + Slider` [M]
- `html[lang]`: absent [M]
- `<meta name="description">`: absent [M]
- Viewport meta: `width=device-width, initial-scale=1` [M]
- Page height: `988.27 / 1024 / 812` px [M]. At 1440 the page is 88 px taller than the 900 px viewport (the slider's 5em bottom margin); at 768 and 375 it is exactly viewport height because `.overflow { min-height: 100vh }` applies ≤991.
- Scroll: one 88 px scroll at 1440; none at 768/375 [M].

### 1.2 Runtime stack

| Layer | What is loaded | Version / size | Source |
|---|---|---|---|
| Markup | static HTML export | — | `page.html` (measured) |
| CSS | Webflow site stylesheet | 50,045 bytes | `tricks-menu-slider.24cda8f53.css` [M] |
| JS runtime | jQuery | 3.5.1 | `d3e54v103j8qbb.cloudfront.net` [M] |
| JS runtime | Webflow bundle incl. IX2 + Lottie renderer | `tricks-menu-slider.00af47acc.js` | [M] |
| Carousel | Splide | **4.0.6** | jsDelivr [M] |
| Animation | anime.js | **2.0.2** | cdnjs [M] |
| Fonts | Google Fonts loader (`WebFont.load`) + Webflow `@font-face` | Poppins 300/400, Fahkwang 700 | [M] |
| Initial network requests | 20 | — | `requests.json` [M] |

There are **5 external scripts** and **4 inline `<script>` blocks** (see 1.5). The inline Webflow IX2 configuration JSON starts at byte 476,206 of `site.js` and is 30,671 bytes long [M].

### 1.3 Full DOM tree

Only the structure is reproduced; repeated clone slides are collapsed. Attributes shown are the ones that matter for styling/behaviour.

```
body
└─ div.overflow                                  overflow:hidden; width:100%
   └─ div.global                                  position:static; height:0
      ├─ div.cursor                               fixed 100vw×100vh; z:1000; flex center
      │  ├─ div.cursor__dot1                      6×6, #0d0628, radius 50%
      │  └─ div.cursor__dot2                      absolute 52×52, 2px #0d0628 border
      │     └─ p.cursor__text                     "DRAG" (becomes "OPEN" over trigger)
      ├─ div#top.html.w-embed                     0×0 anchor target for href="#top"
      │  └─ style                                page-level embed CSS
      ├─ nav.section.is--nav                      absolute top:0; z:900; height 99 / 53 / 73
      │  ├─ div.menu                              absolute; z:1; display:none; 100vh
      │  │  ├─ div.background                     absolute; 100%×101%; translateY(-100%); z:1
      │  │  │  ├─ div.background__fill            #0d0628 block
      │  │  │  └─ div.background__lottie          width:100%; margin-top:-1%; z:2
      │  │  │     └─ svg (menu wave, 813×165, autoplay:0, loop:0)
      │  │  └─ div.container.is--menu             100%×100vh; padding:4.06em; flex center
      │  │     │                                  color:#e9c6dd; opacity:0
      │  │     └─ div.menu__contain               flex; space-between; width:100%
      │  │        ├─ div.menu__left               flex column; padding-left:4.06em
      │  │        │  ├─ a.nav-link.is--1          → wizardry-technique.webflow.io
      │  │        │  │  ├─ img.nav-link__img      wizardry GIF (hidden until hover)
      │  │        │  │  ├─ div.nav-link__line     width:0 → 5em on hover
      │  │        │  │  └─ div.nav-link__contain
      │  │        │  │     ├─ p.nav-link__text    "Wizardry"
      │  │        │  │     └─ p.nav-link__num     "01"
      │  │        │  ├─ a.nav-link               → patreon.com/timothyricks
      │  │        │  │     … "Patreon" / "02"
      │  │        │  └─ a.nav-link.is--3         → youtube.com/c/timothy-ricks
      │  │        │        … "YouTube" / "03"
      │  │        └─ div.menu__right              flex column; padding:1em 10.99em 1.7em 0
      │  │           ├─ img.menu__icon            58×58 star SVG, 3.02em wide
      │  │           └─ div.sublinks               flex column
      │  │              ├─ a.sublink               → timothyricks.com   "Consulting"
      │  │              │  └─ div.sublink__contain
      │  │              │     ├─ p.sublink__text
      │  │              │     └─ div.sublink__line  translateX(-100%)
      │  │              ├─ a.sublink               → notion.so/…       "Custom Code"
      │  │              └─ a.sublink               → webflow.com/tricks "Cloneables"
      │  └─ div.container.is--nav                 flex; space-between; align center
      │     │                                     padding:1.65em 4.06em
      │     ├─ a.nav__logo                        width:5.52em
      │     │  └─ div.nav__svg.w-embed
      │     │     └─ svg viewBox="0 0 107 24"     six currentColor paths spelling TRICKS
      │     └─ a.trigger[href="#top"]             flex column center; padding:1em 0
      │        ├─ div.trigger__circle             absolute 14.58em circle, 0.2em border
      │        ├─ div.trigger__line.is--1         3em × 0.2em
      │        └─ div.trigger__line.is--2         3em × 0.2em
      ├─ section.section.is--hero                 relative; z:3; height 313 / 178 / 238
      │  └─ div.container.is--hero                padding:11.26em 4.06em 0
      │     └─ div.hero__wrap                     width:49%; margin auto; text-align:center
      │        ├─ h1                              "Becoming a webflow wizard" (uppercased by CSS)
      │        └─ p.hero__p                       "Interactions, Layout, & Custom Code"
      └─ section.section.is--slider               relative; z:2; margin-bottom:5em
         ├─ div.slider__wave.w-embed              absolute top:0; margin-top:-0.6vw; z:2
         │  └─ svg viewBox="0 0 804 50.167"       path fill #E9C6DD
         ├─ div.slider__wave.is--bottom.w-embed   absolute bottom:0; rotate(180deg); z:2
         │  └─ svg (same path)
         └─ div.container.is--slider              padding:0 4.06em
            └─ section.splide.splide--loop       role="region" aria-roledescription="carousel"
               ├─ div.splide__arrows                present, 0px tall (buttons hidden)
               │  ├─ button.splide__arrow--prev     display:none
               │  └─ button.splide__arrow--next     display:none
               ├─ div.splide__track                 overflow:visible !important
               │  └─ div.splide__list               flex; translated by Splide
               │     ├─ div.splide__slide--clone ×6 (clones, aria-hidden)
               │     ├─ div.splide__slide ×7        role="tabpanel" aria-label="N of 7"
               │     │  └─ img.splide__img          object-fit:cover
               │     ├─ div.splide__slide--clone ×6
               │     └─ …clones of slides 2–7
               ├─ ul.splide__pagination             display:flex (7 white dots)
               │  └─ li > button.splide__pagination__page
               └─ div.controls                      absolute bottom:0; z:4; width:13em
                  ├─ a.control.prev-splide[href="#"] flex; 3.33em circle
                  │  ├─ div.control__fill           #0d0628, margin -100% -100%
                  │  └─ div.control__arrow.is--flipped.w-embed
                  │     └─ svg viewBox="0 0 24 18"  currentColor arrow, rotate(-180deg)
                  └─ a.control.next-splide[href="#"]
                     ├─ div.control__fill
                     └─ div.control__arrow.w-embed
                        └─ svg (same arrow, unrotated)
```

DOM counts measured at 1440 after Splide mounts: **19** `.splide__slide` nodes = 7 real + 12 clones (6 before, 6 after), **7** pagination buttons, 2 custom controls [M].

### 1.4 Layout rules

1. **One global scale unit.** `body { font-size: 1vw }` [C]. Everything sizes in `em`, so the whole page scales with viewport width. `1em` = `14.4 / 7.68 / 3.75` px [M].
2. **Scale cap.** `@media (min-width: 2000px) { body { font-size: 20px } }` [C]. Above 2000 px the page stops scaling.
3. **Container.** `.container { width:100%; max-width:2000px; margin:auto; padding:4.06em }` [C]. At ≤991 side padding becomes `3em`, at ≤767 `4.9em`. `.container.is--menu` keeps `4.06em` because its shorthand has higher specificity [M].
4. **Header overlays content.** `.section.is--nav` is `position:absolute; top:0; left/right:0; z-index:900`; the hero starts at y=0 and its container adds 11.26em top padding [M].
5. **Slider is full-bleed.** `.splide__track { overflow: visible !important }` (inline embed) lets slides paint outside the container; `.overflow` on the root clips them at the viewport [C/M].
6. **Curved edges are overlays, not masks.** Two identical `#E9C6DD` SVGs sit above the track (top and rotated 180° bottom), with `pointer-events:none` on the wrapper and `auto` on the path [C].
7. **Menu is an absolute overlay inside the nav**, `display:none` when closed, toggled by IX2. It is not a `<dialog>` and is not portalled [M].
8. **Z-order** (measured): cursor 1000 → nav section 900 → controls 4 → hero 3 → slider 2 / waves 2 / menu container 2 → menu background 1 / menu 1 → splide track 0 → nav-link image −2.

### 1.5 Scripts and pasted embed code

**External, in document order** [M]:

1. `https://ajax.googleapis.com/ajax/libs/webfont/1.6.26/webfont.js`
2. `https://d3e54v103j8qbb.cloudfront.net/js/jquery-3.5.1.min.dc5e7f18c8.js?site=6067559c86540cc17e19c4d5`
3. `https://assets.website-files.com/6067559c86540cc17e19c4d5/js/tricks-menu-slider.00af47acc.js`
4. `https://cdn.jsdelivr.net/npm/@splidejs/splide@4.0.6/dist/js/splide.min.js`
5. `https://cdnjs.cloudflare.com/ajax/libs/animejs/2.0.2/anime.min.js`

**Head embed CSS** [M]:

```css
::selection {background: #000000; color: #FFFFFF; text-shadow: none;}

.nav-link__contain, .sublink__contain {
	opacity: 0;
}
.splide__track {
	overflow: visible !important;
}
```

**Body embed CSS** (inside `#top.html`) [M]:

```css
@media only screen and (min-width: 2000px) {
     body {font-size: 20px;}
}

.trigger__circle, .cursor, .slider__wave {
	pointer-events: none;
}

a {
	color: inherit;
}

.slider__wave svg path {
	pointer-events: auto;
}

body:hover .cursor {
	opacity: 1.0;
}

.control {
	-webkit-mask-image: -webkit-radial-gradient(white, black);
}
```

**Embed CSS injected after the Webflow script** [M]:

```css
.splide__arrow.splide__arrow--next, .splide__arrow.splide__arrow--prev, .splide__pagination {
	display: none;
}

.splide *:focus { outline: none; }
```

> Measured caveat: the arrows really are `display:none`, but the pagination rule is **overridden** by `splide.min.css` (loaded after this `<style>`), whose `.splide__pagination { display:flex }` wins. Seven white 8 px dots remain in the DOM and are focusable (see §6).

**Slider + control proxies** [M]:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.0.6/dist/css/splide.min.css">
<script src="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.0.6/dist/js/splide.min.js"></script>
<script>
new Splide( '.splide', {
	perPage: 3,
	perMove: 1,
  type   : 'loop',
	focus  : 'center',
  breakpoints: {
		767: {
			perPage: 1,
		}
	}
} ).mount();

$('.next-splide').click(function() {
	$('.splide__arrow.splide__arrow--next').click();
});

$('.prev-splide').click(function() {
	$('.splide__arrow.splide__arrow--prev').click();
});

</script>
```

**Cursor / menu side-effects** [M]:

```html
<script>
$('.splide__list, .trigger').hover(function() {
  $('.cursor__dot1').toggleClass('is--larger');
  $('.cursor__dot2').toggleClass('is--larger');
});

$('.trigger').mouseenter(function() {
  $('.cursor__text').text('OPEN');
});

$('.trigger').mouseleave(function() {
	$('.cursor__text').text('DRAG');
});

$('.control').hover(function() {
  $('.cursor__dot1').toggleClass('opacity-0');
  $('.cursor__dot2').toggleClass('light-ring');
});

$('.trigger').click(function() {
	$('.cursor').toggleClass('hide-cursor');
});

$('.trigger').click(function() {
	$('body').toggleClass('overflow-hidden');
});
</script>
```

**Menu link stagger (anime.js)** [M]:

```html
<script> 
// Fade Up Animation
var fadeUp = anime.timeline({
  loop: false,
  autoplay: false,
});

fadeUp 
  .add({
    targets: '.nav-link__contain, .sublink__contain',
    translateY: [300,0],
    translateZ: 0,
    opacity: [0,1],
    easing: "easeOutExpo",
    duration: 1400,
    delay: (el, i) => 0 + 150 * i
  });
// Play animaton when something is clicked
$( ".trigger" ).click(function() {
	setTimeout(() => {  
		fadeUp.restart();
	}, 300);
});

</script>
```

**Webflow IX2 (declarative, inside the bundle)** — 10 events, 10 action lists [M]:

| ID | Event | Target | Action list | Media |
|---|---|---|---|---|
| e | MOUSE_OVER | `.control` | Control Hover In | main |
| e-2 | MOUSE_OUT | `.control` | Control Hover Out | main |
| e-3 | MOUSE_MOVE (page) | site | Cursor 1 (`.cursor__dot1`) | all |
| e-4 | MOUSE_MOVE (page) | site | Cursor 2 (`.cursor__dot2`) | all |
| e-5 | MOUSE_CLICK | `.trigger` | Open Nav | all |
| e-6 | MOUSE_SECOND_CLICK | `.trigger` | Close Nav | all |
| e-7 | MOUSE_OVER | `.nav-link` | Nav Link Hover In | main |
| e-8 | MOUSE_OUT | `.nav-link` | Nav Link Hover Out | main |
| e-9 | MOUSE_OVER | `.sublink` | Sub Hover In | main |
| e-10 | MOUSE_OUT | `.sublink` | Sub Hover Out | main |

Action lists and their authored timings are transcribed in §4.

### 1.6 Asset inventory

**Fonts**

| Asset | URL | Notes |
|---|---|---|
| Fahkwang Bold | `https://assets.website-files.com/6067559c86540cc17e19c4d5/60675740440b568d626bae11_Fahkwang-Bold.ttf` | `@font-face` weight 700, `font-display:swap`, TTF [M] |
| Poppins 300 + regular | `https://fonts.googleapis.com/css?family=Poppins:300,regular` | loaded via Google Fonts + `WebFont.load` [M] |
| Poppins woff2 (latin) | `https://fonts.gstatic.com/s/poppins/v24/pxiEyp8kv8JHgFVrJJfecg.woff2` | [M] |
| Poppins woff2 (latin-ext) | `https://fonts.gstatic.com/s/poppins/v24/pxiByp8kv8JHgFVrLDz8Z1xlFQ.woff2` | [M] |

**Images**

| Asset | URL | Intrinsic | Notes |
|---|---|---|---|
| photo1 | `…/606867de25efbebb66c27220_photo1.jpg` | 1500×2000, 1,867,811 B [M] | slide 1 |
| photo2 | `…/606867f21e205c04eda17081_photo2.jpg` | 1333×2000, 1,317,240 B [M] | slide 2 |
| photo3 | `…/606867fb25efbe5b91c272b6_photo3.jpg` | 1333×2000, 1,206,098 B [M] | slide 3 |
| photo4 | `…/6068680904d7b92afa7ba883_photo4.jpg` | 1600×2000, 1,902,590 B [M] | slide 4 |
| photo5 | `…/6068681573e52211e9e86b5f_photo5.jpg` | 1333×2000, 1,432,741 B [M] | slide 5 |
| photo6 | `…/606868d3b9a1850ee2de4ff6_photo6.jpg` | 1333×2000, 1,314,086 B [M] | slide 6 |
| photo7 | `…/606868dc16f37465c307811e_photo7.jpg` | 1600×2000, 3,285,370 B [M] | slide 7 |
| menu star | `…/60687c1ff45cd37c936af69c_menu-graphic.svg` | 58×58 viewBox, 3,093 B [M] | `menu__icon` |
| wizardry hover | `…/6068d433f45cd359816c56d9_new-wizardry.gif` | 800×510, 1,068,156 B [M] | `nav-link__img` |
| patreon hover | `…/6068d432c984667f71bf90b9_new-patreon.gif` | 800×769, 1,220,343 B [M] | `nav-link__img` |
| youtube hover | `…/6068d432934dc41264f4089e_new-youtube.gif` | 800×577, 796,180 B [M] | `nav-link__img` |
| menu wave | `…/6068cf09c306d407f16fb153_menu-wave.json` | Lottie 813×165, 30 fps, 47 frames, 2 layers, 2,774 B [M] | `background__lottie` |
| favicon | `…/6067566a673c6f97af73f940_favicon.png` | NF (dimensions not measured) | `<link rel="shortcut icon">` |
| app icon | `…/6067566d007a388ab94a6627_appicon.png` | NF | `apple-touch-icon` |
| social image | `…/6067567909caee35fc982255_social-share.jpeg` | NF | `og:image` / `twitter:image` |

**Photo srcset** (per slide) [M]: `-p-500.jpeg 500w`, `-p-800.jpeg 800w`, `-p-1080.jpeg 1080w`, original. Verified dimensions for photo1 variants: `500×667`, `800×1067`, `1080×1440`, `1500×2000`; `sizes="(max-width: 767px) 88vw, 30vw"`.
At 1440/DPR1 the browser requested `-p-500.jpeg`; at DPR2 it selected `-p-800.jpeg` [M].

**Page-level SVGs** [M]:

- Logo: `viewBox="0 0 107 24"`, six `currentColor` paths (T.RICKS wordmark).
- Top/bottom curve: `viewBox="0 0 804 50.167"`, one path, `fill="#E9C6DD"`.
- Control arrow: `viewBox="0 0 24 18"`, one `currentColor` path.
- Menu star: 58×58 path set (a four-point star/asterisk).
- Arrow icons inside the hidden Splide buttons: `viewBox="0 0 40 40"`.

### 1.7 Libraries: recommendation vs no-library feasibility

**What the reference actually needs**

- Carousel engine: loop, 3-up, centre focus, drag, snap, clone generation, a11y attributes. Splide 4.0.6 provides all of it.
- Menu: one declarative timeline (background slide, container fade, icon scale, line morph) plus a 6-element stagger. IX2 is Webflow-only; anime.js covers the stagger.
- Cursor: two elements tracking pointer position with easing and class-based size changes.
- Wave: a 2-layer Lottie morph driven only between two values (0→50 open, 0→99 close).

**Option A — closest clone, minimal surface**

- Splide 4.0.6 + anime.js 2.0.2, no jQuery (the three proxy handlers are ~10 lines of vanilla); replace IX2 with a small CSS/WAAPI timeline using the exact values in §4.
- Pros: drag physics, loop/clones and mobile behaviour come for free; visual parity is high.
- Cons: two new runtime dependencies; Splide's generated markup is opinionated; 4.0.6 has no React wrapper, so React would mount it in an effect and clean up on unmount.

**Option B — no new libraries**

- Carousel: one flex track, `transform: translate3d()`, pointer capture, velocity + nearest-index snap, index re-centre for loop. Feasible, but this is the expensive part (~150–250 lines) and the drag feel will differ until tuned.
- Menu: CSS transitions/WAAPI with the measured durations; trivial.
- Cursor: `requestAnimationFrame` lerp; trivial.
- Wave: the Lottie only morphs between two shapes — a static SVG plus a CSS/`d` transition is enough; no Lottie runtime needed.
- Pros: zero dependencies, full control, smaller bundle.
- Cons: no free clone/loop edge cases, no battle-tested touch handling, more test surface.

**Recommendation:** for a faithful look with the least risk, Option A in this order — Splide first, then CSS-only menu/cursor, and add anime.js only if the 6-item stagger is kept. If the project rule "no new libraries without asking" stands, Option B is viable; the visual result is the same, the risk is in drag physics. This is an approval question, not a unilateral choice.

---

## 2. Design system & tokens

### 2.1 Colour

| Token | Value | Used by | Contrast |
|---|---|---|---|
| Pink / page | `#E9C6DD` (`rgb(233,198,221)`) | body background, menu text, wave fill, control hover text | 12.65:1 on ink [M] |
| Ink / dark | `#0D0628` (`rgb(13,6,40)`) | body text, borders, menu panel, control fill | 12.65:1 on pink [M] |
| Light pink | `#EED9E7` (`rgb(238,217,231)`) | cursor dot1 when large, sublink underline, control ring | 14.63:1 on ink [M] |
| White | `#FFFFFF` | pagination dots (Splide default) | 1.55:1 on pink [M] |
| Selection | black bg / white text | `::selection` | — [C] |

No gradients, shadows, blur or blend modes are used (`box-shadow:none`, `filter:none`, `mix-blend-mode:normal` on every measured node) [M].

### 2.2 Typography

| Role | Family | Weight | Size | Line-height | Letter-spacing | Transform |
|---|---|---|---|---|---|---|
| Body / base | Fahkwang, sans-serif | 700 | `1vw` (14.4/7.68/3.75) | 1.6 | normal | none [M] |
| Hero h1 | Fahkwang | 700 | `4.11em` → **59.184 / 31.5648 / 30** px | 0.96 → 56.8166 / 30.3022 / 28.8 | −0.05em → −2.9592 / −1.57824 / −1.5 | uppercase [M] |
| Hero subtitle | Poppins | 400 | 14.4 / 12 / 12 px | 1.6 / 19.2 | normal | none [M] |
| Menu link | Fahkwang | 700 | `7.03em` → 101.232 / 53.9904 / 52.725 | 1.2 → 121.478 / 64.7885 / 63.27 | −0.05em → −5.0616 / −2.69952 / −2.63625 | none [M] |
| Menu index | Fahkwang | 700 | `1.25em` → 18 / 9.6 / 9.375 | 1 | −0.04em → −0.72 / −0.384 / −0.375 | none [M] |
| Sub-link | Fahkwang | 700 | `1.77em` → 25.488 / 13.5936 / 17.7 | 1.2 → 30.5856 / 16.3123 / 21.24 | −0.04em → −1.01952 / −0.543744 / −0.708 | none [M] |
| Cursor label | Fahkwang | 700 | 14.4 / hidden / hidden | 1.6 | normal | none [M] |

`h1` has breakpoint overrides: `7em` at ≤767 and `8em` at ≤479 [C], which is why 375 px renders exactly 30 px.

Hover on `.nav-link` sets `font-style: italic`, but only the 700 upright Fahkwang face is loaded, so the browser synthesises the slant [M/C].

### 2.3 Scale and spacing

`1em` is the width unit. Authored spacing:

| Property | Value | 1440 | 768 | 375 |
|---|---|---|---|---|
| `.container` padding | 4.06em (3em ≤991, 4.9em ≤767) | 58.46 | 23.04 | 18.375 [M] |
| `.container.is--nav` padding-y | 1.65em (22px ≤767) | 23.76 | 12.672 | 22 [M] |
| `.container.is--hero` padding-top | 11.26em (136px ≤767) | 162.144 | 86.477 | 136 [M] |
| `.section.is--slider` margin-bottom | 5em (9.9em ≤767) | 72 | 38.4 | 37.125 [M] |
| `.menu__left` padding-left | 4.06em (0 ≤479) | 58.464 | 31.181 | 0 [M] |
| `.menu__right` padding | 1em 10.99em 1.7em 0 (5.3em 0 0 ≤479) | 14.4 / 158.256 / 24.48 | 7.68 / 84.403 / 13.056 | 26.5 / 0 / 0 [M] |
| `.nav-link` margin-y | 0.7em | 10.08 | 5.376 | 5.25 [M] |
| `.nav-link.is--1` margin-left | 12.4em | 178.56 | 95.232 | 93 [M] |
| `.nav-link.is--3` margin-left | 6.2em | 89.28 | 47.616 | 46.5 (C) |
| `.sublink` margin-top | 1.5em | 21.6 | 11.52 | 15 [M] |

### 2.4 Radii, borders, motion

| Token | Value |
|---|---|
| Circle radius | `50%` on trigger circle, controls, control fill, cursor dots [M] |
| Control border | `2px solid #0D0628` at every viewport (not em-based) [M] |
| Trigger circle border | `0.2em` = 2.88 / 1.536 / 1.6 px [M] |
| Trigger line | `3em × 0.2em`, margin `0.3em 0` [M] |
| Underline heights | nav link `0.2em`; sublink `0.2em`; both `#E9C6DD` / `#EED9E7` [M] |
| Control transition | `transform 200ms ease` [C] |
| Cursor dot transition | `350ms ease` on size/colour/opacity [C] |
| Cursor container | `opacity 200ms ease` [C] |
| Menu eases | IX2 `outSine`, `outQuart`; anime `easeOutExpo` [M] |
| Splide easing | `cubic-bezier(0.25, 1, 0.5, 1)`, speed 400 ms [C] |

No CSS custom properties exist on the page: `--pink`, `--dark`, `--black` all resolve to `NOT FOUND` (declared nowhere) [M].

---

## 3. Element-by-element breakdown

### 3.1 Top bar (`nav.section.is--nav` > `.container.is--nav`)

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| Section box | 0,0 1440×99.28 | 0,0 768×52.94 | 0,0 375×72.75 [M] |
| Position / z | absolute / 900 | same | same [M] |
| Display | flex, space-between, align center | same | same [M] |
| Padding | 23.76 58.464 | 12.672 23.04 | 22 18.375 [M] |
| Logo box | 58,38 79.49×24 | 23,20 42.4×12.96 | 18,28 55.2×16.8 [M] |
| Logo width | `5.52em` | same | `5.52em` of 10px [M] |
| Trigger box | 1338,24 43.19×51.78 | 722,13 23.03×27.59 | 333,22 24×28.75 [M] |
| Trigger padding-y | 14.4 | 7.68 | 8 [M] |
| Circle (absolute) | 1276,−34 209.94×209.94 | 689,−18 111.97 | 298,−10 116.63 [M] |
| Line 1 | 1338,42 43.19×2.875 | 722,23 23.03×1.53 | 333,32 24×1.594 [M] |
| Line 2 | 1338,54 43.19×2.875 | 722,29 23.03×1.53 | 333,39 24×1.594 [M] |
| Text colour | `#0D0628` (open: `#E9C6DD`) | same | same [M] |

The `1.65em` vertical padding is what makes the bar 99 px tall at 1440. The logo's SVG is `currentColor`, so the whole bar changes colour by animating the container's `color`.

The 210 px circle is **not centred** on the 43 px trigger: its box is `1276,−34`, centre `(1381,71)`, while the line centre is `(1359.5,50)`. It is an absolutely positioned circle whose static position is the trigger's inline start, then clipped by the page's `overflow:hidden`, so only the top-right arc is visible [M]. No transform/inset rule centring it was found [C].

### 3.2 Menu panel

Closed state: `display:none`, background `translate3d(0,-100%,0)`, container `opacity:0` [M].

Open state, measured after 1.4 s:

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| `.menu` | 0,0 1440×900 | 0,0 768×1024 | 0,0 375×812 [M] |
| `.background` | 1440×909 (101%) | 768×1034 | 375×820 [M] |
| `.background__fill` | 1440×625.09 | 768×882.75 | 375×745.77 [M] |
| `.background__lottie` | 0,611 1440×298.3 | 0,875 768×159.16 | 0,742 375×78.09 [M] |
| `.container.is--menu` | 1440×900, padding 58.464 | 768×1024, 31.181 | 375×812, 15.225 18.375 [M] |
| `.menu__contain` | 58,238 1323.09×424.88 | 23,399 721.94×226.59 | 18,209 338.25×393.14 [M] |
| Layout | flex row, space-between | flex row, space-between | block (≤479) [M] |
| `.menu__left` | 58,238 706.34×424.88 | 23,399 376.7×226.59 | 18,209 338.25×221.25 [M] |
| `.menu__right` | 1044,238 337.58×424.88 | 565,399 180.05×226.59 | 18,431 338.25×171.89 [M] |
| Star icon | 1044,252 43.48×43.48 | 565,406 23.19 | 172,457 30.19 [M] |
| Sublinks block | 1044,473 179.33×165.14 | 565,524 95.66×88.08 | 125,487 124.58×115.2 [M] |
| Sublink box | 1044,494 140.45×33.45 | 565,536 74.92×17.84 | 139,509 97.56×21.23 [M] |
| Panel colour | `#0D0628` | same | same [M] |
| Menu text | `#E9C6DD` | same | same [M] |

Menu link geometry (open, 1440): first link `295,248 541.34×121.47` when hovered (the hover line adds width); unhovered `.nav-link` box `295,248 469.34×121.47`; text `438.44×121.47`; index at `739,260 25.52×18` [M]. The three links step inward with `margin-left` 12.4em / 0 / 6.2em, producing the staircase.

`.nav-link__img` is `46em × 30em` (662.4×432 at 1440), absolute, `right:0`, `z-index:-2`, `margin-right:-35em` (−504 px), `object-fit:contain`, `display:none` until hover [M/C]. It bleeds past the right edge of the menu.

At 375 the panel becomes a single centred column: `.menu__contain{display:block}`, `.menu__left{font-size:2em}`, `.menu__right{text-align:center; align-items:center; font-size:5px; padding-top:5.3em}`, `.sublinks{padding-top:1.3em; align-items:center}`, `.sublink{font-size:2em}` [C/M].

### 3.3 Hero

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| Section box | 0,0 1440×313 | 0,0 768×178 | 0,0 375×238 [M] |
| Container padding | 162.144 58.464 0 | 86.477 23.04 0 | 136 18.375 12.75 [M] |
| Wrap width | 648.31 (49%) | 353.84 (49%) | 338.25 (100%) [M] |
| h1 box | 396,162 648.31×113.63 | 207,86 353.84×60.6 | 18,136 338.25×57.6 [M] |
| h1 font | 59.184 / 0.96 / −2.9592 | 31.5648 / 30.3022 / −1.57824 | 30 / 28.8 / −1.5 [M] |
| h1 lines | 2 | 2 | 2 [M] |
| Subtitle box | 396,290 648.31×23.04 | 207,159 353.84×19.2 | 18,206 338.25×19.2 [M] |
| Subtitle font | 14.4 Poppins 400 | 12 Poppins 400 | 12 Poppins 400 [M] |
| Subtitle margin-top | 14.4 | 12 | 12 [M] |

The rendered text is `BECOMING A / WEBFLOW WIZARD` because `text-transform:uppercase`; the source string is `Becoming a webflow wizard` [M]. Subtitle source: `Interactions, Layout, & Custom Code` [M].

### 3.4 Slider

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| Section box | 0,313 1440×603.06 | 0,178 768×321.63 | 0,238 375×333.75 [M] |
| Section margin-bottom | 72 | 38.4 | 37.125 [M] |
| Top wave box | 0,304.58 1440×95.89 | 0,174 768×51.16 | 0,235 375×25 [M] |
| Top wave SVG | 1440×89.84 | 768×47.91 | 375×23.39 [M] |
| Bottom wave box | 0,829 1440×95.89 | 0,448 768×51.16 | 0,572 375×25 [M] |
| Container padding-x | 58.464 | 23.04 | 18.375 [M] |
| `.splide` box | 58,313 1323.09×603.06 | 23,178 721.94×321.63 | 18,238 338.25×333.75 [M] |
| Track overflow | `visible` | same | same [M] |
| Slide width | 441.03 (33.3333%) | 240.64 | 338.25 (100%) [M] |
| Slide height | 603.06 (`40vw` = 576, `min-height:41.88em` = 603.07) | 321.63 (`41.88em` = 321.64) | 333.75 (`min-height:89em`) [M] |
| Slide padding-x | 7.488 (0.52em) | 3.994 (0.52em) | 3.45 (0.92em) [M] |
| Image box | 426.06×603.06 | 233.19×321.63 | 331.35×333.75 [M] |
| Image fit | `object-fit:cover` | same | same [M] |
| List translateX at rest | −2205.16 | −1203.2 | −676.5 [M] |

Slide reveal: slides 1–3 are visible, 2 is `is-next`, 3 partially bleeds, neighbours bleed through the container on both sides because the track is not clipped; the root `.overflow` clips at the viewport [M].

The wave overlay is what makes the top/bottom edges look curved. The SVG is 1440×89.84 (aspect 804:50.167), offset up by `0.6vw`; the wrapper measures 95.89 because the inline SVG leaves ~6 px of line-box descender space [M].

Hidden Splide arrows: both `display:none`, 28.8×28.8 if displayed, opacity 0.7, bg `#ccc` [M].

Pagination (the embed intended to hide it): `display:flex`, 1323.09×15, padding-x 14.4, 7 buttons, 8×8 px, `background:#fff`, opacity 0.7, gap ~6 px, centred; box y = 894.08 at 1440 (i.e. 5 px from the bottom of the 900 px viewport, effectively cut off) and y = 482 at 768, sitting *behind* the custom controls [M].

### 3.5 Previous control (`a.control.prev-splide`)

| Property | 1440 | 768 | 375 |
|---|---|---|---|
| `.controls` | 626.41,868.33 187.19×47.94 | 334,474 99.83×25.56 | 123,585 130×33.3 [M] |
| `.control` | 664.88,868.33 47.94×47.94 | 355,474 25.56×25.56 | 149,585 33.3×33.3 [M] |
| Size | `3.33em` | same | same [M] |
| Border | 2 px `#0D0628` | 2 px | 2 px [M] |
| Radius | 50% | 50% | 50% [M] |
| Overflow | hidden | hidden | hidden [M] |
| Margin-x | 7.2 (0.5em) | 3.84 | 5 [M] |
| Transition | `transform 200ms ease` | same | same [M] |
| Active (measured 120 ms into press) | `scale(0.9198)` en route to 0.9 | — | — [M] |
| Arrow box | 678,883 22×19 | 362,482 11.52×9.97 | 158,595 15×13 [M] |
| Arrow size | `1.5em × 1.3em` | same | same [M] |
| Arrow transform | `rotate(-180deg)` | same | same [M] |
| Fill | 44×44, `#0D0628`, radius 50%, absolute top/right, margin −100% −100% | 22×22 | 29×29 [M] |
| Hover end state | fill `translate3d(-100%,100%,0)`; bg `#0D0628`; text `#E9C6DD` | same | same [M] |

`.controls` is `position:absolute; left:0; right:0; bottom:0; width:13em; margin:auto; z-index:4`, and at ≤767 it carries `margin-bottom:-3em; font-size:2em`; at ≤479 `margin-bottom:-47px; font-size:10px` [C/M]. That is why the controls sit half-over the bottom wave.

### 3.6 Next control (`a.control.next-splide`)

Identical box, border, fill and transition. Only difference: `.control__arrow` has no `.is--flipped`, so it points right [M].

Measured hover on next: fill `translate3d(-100%,100%,0)`, bg `#0D0628`, text `#E9C6DD` [M].

Both controls: `href="#"`, no `aria-label`, no `role`, no `href` target, and they work by jQuery-proxying a click to Splide's hidden arrow. Keyboard activation therefore both fires `#` navigation and advances the slide [M].

### 3.7 Custom cursor (supporting element)

| Property | Value |
|---|---|
| Container | `position:fixed; inset:0; width:100%; height:100vh; z-index:1000; display:flex; center; opacity:0` [M] |
| Reveal | `body:hover .cursor { opacity:1 }` + `transition: opacity 200ms ease` [C] |
| Dot 1 | 6×6, `#0D0628`, radius 50%; `.is--larger` → `8.23em` (118.5 px) `#EED9E7`; `.opacity-0` [M/C] |
| Dot 2 | absolute 52×52, 2 px `#0D0628`, radius 50%, `overflow:hidden`, `color:transparent`; `.is--larger` → `8.23em`, bg `#0D0628`, colour `#E9C6DD`; `.light-ring` → `6em`, border `#EED9E7` [M/C] |
| Label | `.cursor__text` Fahkwang 700 14.4 px, line-height 1.6 [M] |
| State on slider | both dots `is--larger` → 118.5×118.5; text `DRAG` [M] |
| State on trigger | both `is--larger`; text `OPEN` [M] |
| State on control | dot1 `opacity-0`; dot2 `light-ring` → 86.39×86.39, transparent bg, border `#EED9E7` [M] |
| Tracking | IX2 maps pointer X to `translateX(-50vw … +50vw)` and Y to `translateY(-50vh … +50vh)`, duration 500 ms, on both dots [M] |
| Native cursor | **not hidden**: no `cursor:none` rule exists in the CSS, so the native pointer remains visible alongside the follower [M] |
| Mobile/tablet | `display:none` ≤991 [C/M] |

---

## 4. Interactions & animations

### 4.1 Menu open — authored values vs measured timeline

IX2 "Open Nav" (`useFirstGroupAsInitialState: true`):

| Element | From | To | Duration | Easing | Delay |
|---|---|---|---|---|---|
| `.menu` | display none | block | 0 | — | 0 |
| `.background` | `translateY(-100%)` | `translateY(0)` | 700 | outSine | 0 |
| `.container.is--menu` | opacity 0 | opacity 1 | 300 | linear | 400 |
| `.menu__icon` | scale 0 | scale 1 | 500 | outQuart | 300 |
| `.trigger__circle` | scale 1 | scale 0.8 | 500 | outSine | 0 |
| `.trigger__line.is--1` | 0° / 0em | +45° / +0.4em | 500 | outSine | 0 |
| `.trigger__line.is--2` | 0° / 0em | −45° / −0.4em | 500 | outSine | 0 |
| `.trigger__line` colours | `#0D0628` | `#E9C6DD` | 500 | outSine | 0 |
| `.trigger__circle` border | `#0D0628` | `#E9C6DD` | 500 | outSine | 0 |
| `.container.is--nav` colour | `#0D0628` | `#E9C6DD` | 500 | outSine | 0 |
| `.background__lottie` | frame 0 | frame 50 | 800 | outSine | 0 |

Measured at 1440 after one click (background Y, container opacity, icon scale, link container Y):

| t (ms) | background Y | container opacity | icon scale | nav-link Y | sublink Y |
|---|---|---|---|---|---|
| 0 | −841.14 | 0 | 0 | — | — |
| 100 | −576.84 | 0 | 0 | — | — |
| 250 | −290.78 | 0 | 0.241 | 281.24 | 300 |
| 400 | −105.37 | 0.2777 | 0.839 | 134.50 | 300 |
| 600 | 0 | 0.9997 | 0.998 | 38.98 | 300 |
| 900 | 0 | 1 | 1 | 6.02 | 75.49 |
| 1400 | 0 | 1 | 1 | 0.05 | 4.00 |

Open total: ~600 ms for the panel, ~1.8 s for the last sublink to land (stagger + 1400 ms) [M].

The trigger lines finish as an X: measured open transforms `matrix(0.707,0.707,−0.707,0.707,0,5.76)` and `matrix(0.707,−0.707,0.707,0.707,0,−5.76)`, i.e. ±45° with ±0.4em Y offset; both 33 px wide at 1440 because the rotated boxes are square 33×33 [M].

### 4.2 Menu close — IX2 "Close Nav"

| Element | To | Duration | Easing | Delay |
|---|---|---|---|---|
| `.container.is--menu` opacity | 0 | 200 | linear | 0 |
| `.menu__icon` | scale 0 | 500 | outQuart | 200 |
| `.background` | `translateY(-100%)` | 700 | outSine | 200 |
| `.background__lottie` | frame 99 | 800 | outSine | 200 |
| `.menu__bg` (no element in DOM) | `translateY(-100%)` | 700 | outSine | 200 |
| `.trigger__line` / circle / nav colour | reverse to ink / 0° / scale 1 | 500 | outSine | 200 |
| `.menu` display | none | 0 | — | after the group |

Measured end state after 1.6 s: `.menu` display none, body class empty, cursor class `cursor` [M]. Total close ≈ 900 ms.

### 4.3 Link stagger (anime.js)

`.nav-link__contain, .sublink__contain`: `translateY 300 → 0`, `opacity 0 → 1`, `easeOutExpo`, `1400 ms`, `delay = 150 × index`, restarted **300 ms after every `.trigger` click** (both open and close). The inline `<style>` sets their initial `opacity:0`, so they are invisible until JS runs [M/C].

Measured: at 250 ms nav-link Y = 281.24 (of 300), sublink still 300; at 900 ms nav-link 6.02, sublink 75.49; at 1400 ms nav-link 0.05, sublink 4.0. The sublink index is 3–5, so its 450–750 ms delay explains the lag [M].

### 4.4 Nav link hover — IX2

- In: `.nav-link__line` width `0 → 5em` (72 px at 1440), 500 ms outQuart; `.nav-link__img` display none → block, opacity 0 → 1, scale 0.7 → 1, 500 ms outQuart.
- Out: line width → 0, image opacity → 0 / scale 0.7 over 500 ms outQuart, then display none at the end.
- CSS also applies `font-style: italic` on hover (synthetic oblique) [M].

Measured hovered first link: box `295,248 541.34×121.47` (grew by 72 px), line `295,307 72×2.875`, image `678,238 662×432` at scale 1/opacity 1, `font-style: italic` [M].

### 4.5 Sub-link hover — IX2

- In: `.sublink__line` `translateX(-101%) → 0`, 500 ms outQuart.
- Out: `translateX(101%)` over 500 ms outQuart, then instantly reset to −101%.
- Line is `100%` wide × `0.2em` tall, `#EED9E7` [M/C].

### 4.6 Control hover / press — IX2 + CSS

- Hover in: `.control__fill` `translate(0,0) → translate(-100%,100%)` 500 ms outQuart; text `#0D0628 → #E9C6DD` 500 ms outQuart; container background transparent → `#0D0628` with **400 ms delay**, 200 ms outQuart.
- Hover out: background → transparent 200 ms; text → ink after 100 ms over 500 ms; fill back to 0,0 after 100 ms over 500 ms.
- Press: CSS `:active { transform: scale(0.9) }` (200 ms ease), measured 0.9198 at 120 ms [M].
- Measured fill at hover end: `matrix(1,0,0,1,−43.94,43.94)` = exactly −100%/+100% of the 44 px fill [M].

### 4.7 Slider motion

Initial config [M]: `perPage:3, perMove:1, type:'loop', focus:'center', breakpoints:{767:{perPage:1}}`, arrows and pagination left at their defaults inside Splide, then visually replaced.

Splide defaults in the loaded 4.0.6 build [C]: `speed:400`, `easing:cubic-bezier(0.25,1,0.5,1)`, `drag:true`, `dragMinThreshold:10` (mouse) / 10 (touch), `flickPower:600`, `flickMaxPages:1`, `rewind:false`, `keyboard:false`, `waitForTransition:true`.

Measured `Next` click (list translateX):

| t (ms) | translateX | Δ from start |
|---|---|---|
| 0 | −2205.16 | 0 |
| 50 | −2389.68 | 184.52 |
| 100 | −2536.78 | 331.62 |
| 200 | −2631.07 | 425.91 |
| 300 | −2645.90 | 440.74 |
| 400 | −2646.19 | 441.03 |
| 1000 | −2646.19 | 441.03 |

So one click advances exactly one slide width (441.03) in ~300–400 ms, consistent with `speed:400` [M].

`Prev` twice from slide 1: −2205.16 → −2205.16 → −4851.34, i.e. the loop wraps backwards across clone space [M].

**Drag** (pointer, 10 × 40 px left over ~160 ms, then release): translateX went from −4851.34 to −2164.12 mid-drag and settled at −2646.19, i.e. it advanced one slide and snapped. No bounce or rubber-band beyond the loop clones was observed [M].

**Reduced motion**: with `prefers-reduced-motion: reduce`, the same Next click jumped straight to −2646.19 at t=0 — Splide's built-in reduced-motion handling [M]. Menu/cursor reduced-motion behaviour was **NOT FOUND** (not tested; IX2 and anime.js have no visible media-query branch).

**Keyboard**: ArrowLeft/ArrowRight do nothing, with or without focus on `.splide`; `keyboard` is not enabled in the config and Splide's default is `false` [M/C]. Pagination buttons are still keyboard-activatable but visually hidden behind/under the controls.

**Touch**: at 375, `hasTouch` + mobile context: no horizontal document overflow (`scrollWidth 375 = clientWidth 375`), custom cursor `display:none`, drag handled by Splide's touch path [M].

### 4.8 Cursor

- Both dots follow the pointer through IX2 MOUSE_MOVE continuous groups; measured dot1/dot2 sizes transition over 350 ms when classes change [M].
- Over `.splide__list` or `.trigger`: both dots get `is--larger` (118.5 px at 1440).
- Over `.trigger`: label changes to `OPEN`.
- Over `.control`: dot1 fades to 0, dot2 becomes a 86.39 px transparent ring with `#EED9E7` border.
- On `.trigger` click: `.cursor` gets `hide-cursor` → `display:none`, so the follower disappears while the menu is open; it returns on the next click [M].
- Exact IX2 interpolation function between mouse samples: **NOT FOUND** (Webflow runtime internal). Only the endpoints (−50vw…+50vw / −50vh…+50vh) and the 500 ms duration are exposed in the config.

---

## 5. Responsive behaviour

### 5.1 Breakpoints present in the shipped CSS

| Query | Source | What changes |
|---|---|---|
| base | site CSS | desktop layout, 1vw scale |
| `@media only screen and (min-width: 2000px)` | embed | `body{font-size:20px}` cap |
| `@media screen and (max-width: 991px)` | site CSS | container side padding 3em; `.overflow{min-height:100vh}`; `.cursor{display:none}`; `.menu{height:100vh}`; `.hero__p{font-size:12px}`; lottie/fill become `position:relative` z2/z1 |
| `@media screen and (max-width: 767px)` | site CSS | container side padding 4.9em; hero top 136px; nav padding 22px; h1 7em; hero wrap 90%; slider mb 9.9em; controls −3em/2em; logo 10px; trigger 8px; slide 100% / 89em / 0.92em; menu icon 10px; sublink 7px; sublink line hidden |
| `@media screen and (max-width: 479px)` | site CSS | h1 8em; hero wrap 100%; controls −47px/10px; menu-left padding 0, font 2em; menu-contain block; menu-right centred, 5.3em top, font 5px; menu icon 2em; sublinks 1.3em top, centred; sublink 2em |
| `@media (min-width: 768px)` | Webflow lightbox CSS | no page effect (lightbox only) |

Splide has its own breakpoint at `767` for `perPage:1`; Webflow IX2 media keys are main ≥992, medium 768–991, small 480–767, tiny ≤479. Cursor, nav-link and sublink hover actions are `main`-only. Menu open/close and cursor tracking are enabled on all four keys [M].

There is **no** breakpoint at 1440 and no `prefers-reduced-motion` rule in the page CSS [M].

### 5.2 Measured layout matrix

| Element | 1440 | 768 | 375 |
|---|---|---|---|
| `1em` | 14.4 | 7.68 | 3.75 [M] |
| Body font | 14.4 | 7.68 | 3.75 [M] |
| Nav height | 99.28 | 52.94 | 72.75 [M] |
| Hero height | 313 | 178 | 238 [M] |
| h1 | 59.184 | 31.5648 | 30 [M] |
| Subtitle | 14.4 | 12 | 12 [M] |
| Slider height | 603.06 | 321.63 | 333.75 [M] |
| Slide | 441.03×603.06 | 240.64×321.63 | 338.25×333.75 [M] |
| Slides per view | 3 | 3 | 1 [M] |
| Controls | 47.94 circle | 25.56 | 33.3 [M] |
| Controls offset | y 868.33 | y 474 | y 585 [M] |
| Cursor | visible | `display:none` | `display:none` [M] |
| Menu layout | row, split | row, split | single centred column [M] |
| Menu link font | 101.23 | 53.99 | 52.73 [M] |
| Sub-link font | 25.49 | 13.59 | 17.7 [M] |
| Doc height | 988.27 | 1024 | 812 [M] |

### 5.3 Notes on the breakpoint jumps

- At exactly 768 the page is in the **medium** band; at 767 the small band applies. h1 jumps from 31.56 px at 768 to 53.69 px at 767 (`7em`), then to 30 px at 479 and below (`8em` of a 3.75 px base). This non-monotonic jump is intentional in the source but easy to miss [M/C].
- At 375, `.nav__logo` and `.trigger` stop scaling with `em` because they get fixed `font-size:10px`/`8px`; their children then scale from that fixed base [M].
- The menu at 375 is vertically centred as a 393 px block, with the star at 30 px and sublinks at 17.7 px; the 338 px width leaves 18.375 px side gutters [M].
- At 1440 the controls are 48 px and sit at y=868 with the bottom wave behind them; at 375 the controls are 33.3 px and the `.controls` element has `margin-bottom:-47px`, lifting it over the wave [M].

---

## 6. Accessibility & gaps

Measured, not inferred:

1. **`<html lang>` is missing** [M]. Screen readers fall back to the user's default voice.
2. **The menu trigger has no accessible name** (`.trigger` contains only two empty `<div>`s) and no `aria-expanded`, `aria-controls` or `aria-haspopup` [M].
3. **The menu is not a dialog**: no `role="dialog"`, no `aria-modal`, no `aria-hidden` toggling, no focus trap, no Esc handler, no outside-click close. Closing requires clicking the trigger again; the only other close path is navigation (all links open new tabs) [M].
4. **Focus order while open** (measured, 1440): `nav-link 1 → 2 → 3 → sublink 1 → 2 → 3 → .nav__logo → .trigger → .splide__pagination__page`. Focus can leave the menu and land on the page behind it. The hero has no focusable elements, so the practical leak is the logo/trigger/pagination [M].
5. **Default focus outline is the only indicator** for menu links (1 px auto). `.splide *:focus { outline:none }` removes it from all Splide descendants. The trigger measured `outline: none 0px` while the menu was open [M].
6. **The visible prev/next controls are unlabelled `<a href="#">`** and contain only an SVG with no `<title>`. Their accessible name is empty; activating them by keyboard navigates to `#` in addition to moving the slide [M].
7. **Pagination survives the "hide" rule** and adds 7 focusable, visually meaningless white dots to the tab order. White on pink is 1.55:1 [M].
8. **Images have `alt=""`.** Correct for decorative photos, wrong if these were scheme cards. JanSahay already carries `label`/`alt`, so keep them [M].
9. **The carousel is drag-only for pointer users**; there is no keyboard navigation (Splide `keyboard:false`) and no visible instruction other than the cursor label "DRAG" (which never renders on touch, because the cursor is hidden ≤991) [M].
10. **The custom cursor does not replace the native cursor** — both are visible on desktop [M].
11. **No reduced-motion handling for the menu or cursor**; only Splide respects it [M].
12. **No `prefers-contrast` or forced-colours support**, no skip link, no landmarks beyond `<nav>` (hero and slider are `<section>` without labels) [M].
13. `hover`-only affordances: nav-link images, sublink underlines, control fill and cursor states never appear on touch/pen [M].
14. Contrast is strong for text (12.65:1) and menu text (12.65:1); the only failing pair is the pagination dot (1.55:1) [M].

---

## 7. JanSahay content mapping — all nine scheme images

The reference has 7 landscape-ish portrait photos. JanSahay has **nine** scheme WebP files on disk, all `480×640` (ratio 0.75) [M]:

| # | File (`frontend/src/assets/schemes/`) | Dimensions | Size | Status in `schemeImages.ts` |
|---|---|---|---|---|
| 1 | `pm-kisan.webp` | 480×640 | 202,758 B (198 KB) | approved, featured 1 |
| 2 | `pm-mudra-yojana.webp` | 480×640 | 150,780 B (147 KB) | approved, featured 2 |
| 3 | `pm-vidyalaxmi.webp` | 480×640 | 172,228 B (168 KB) | approved, featured 3 |
| 4 | `pm-svanidhi.webp` | 480×640 | 179,650 B (175 KB) | approved, featured 4 |
| 5 | `pm-vishwakarma.webp` | 480×640 | 178,560 B (174 KB) | approved, featured 5 |
| 6 | `central-sector-scholarship.webp` | 480×640 | 207,910 B (203 KB) | present, **not registered** |
| 7 | `kisan-credit-card.webp` | 480×640 | 160,824 B (157 KB) | present, **not registered** |
| 8 | `krishi-bhagya.webp` | 480×640 | 164,584 B (161 KB) | present, **not registered** |
| 9 | `pm-yasasvi.webp` | 480×640 | 178,508 B (174 KB) | present, **not registered** |

All nine are measured present and decodable. The reason only five are registered is written in `frontend/src/data/schemeImages.ts`: the other four "stay out until their artwork is verified free of claims and burned-in text". That is a content-safety decision, not a technical limit.

Fit against the reference geometry:

- Slide image box at 1440 = 426.06×603.06 (ratio 0.7066); the reference source ratio is 0.75–0.8, cropped by `object-fit:cover`.
- A 480×640 source at 0.75 ratio covers a 0.7066 box with a small vertical crop (~3%). It is adequate at DPR1 (441 CSS px wide vs 480 source px, ~1.09×) but **soft at DPR2** (0.54×). The reference ships up to 1080 px wide variants for exactly this reason.
- If higher-resolution originals exist, export at 1080×1440 to match the reference's `-p-1080` tier; otherwise keep 480×640 and accept retina softness.
- Nine slides with `perPage:3` produce exactly 3 pages of 3; with `perPage:1` at ≤767, nine 1-up pages. No empty trailing slide.

Suggested display order (keeps the five approved first, then the four pending verification): PM-KISAN → MUDRA → Vidyalaxmi → SVANidhi → Vishwakarma → Central Sector Scholarship → Kisan Credit Card → Krishi Bhagya → PM YASASVI.

---

## 8. Build-order checklist

1. **Lock the tokens** — pink `#E9C6DD`, ink `#0D0628`, light `#EED9E7`; Fahkwang 700 + Poppins 400; the `1vw` base and the `2000px` cap.
2. **Decide the dependency question** — Splide + (optionally) anime.js, or the no-library track. Record the decision before coding.
3. **Build the static shell at 1440** — header overlay, hero, full-bleed slider band with two wave SVGs, controls. No motion yet.
4. **Add the 3-up / 1-up responsive track** — 33.3333% slides, `height:40vw`, `min-height:41.88em`, `.52em` gutters; `100%`, `89em`, `.92em` at ≤767; `overflow:visible` on the track and `overflow:hidden` on the page root.
5. **Wire drag + loop + snap** — one slide per move, centre focus, 300–400 ms settle, 441 px step at 1440.
6. **Wire the two round controls** — 3.33em circles, 2 px ink border, dark fill sweep from bottom-right, 500 ms outQuart, 400 ms background delay, `:active scale(0.9)`, real accessible names and real buttons.
7. **Align the wave overlays** — top `-0.6vw`, bottom rotated 180° with `-0.6vw`, `pointer-events:none`, `#E9C6DD` fill, and confirm they cap the images at both ends.
8. **Build the menu panel** — 100vh dark panel, 101% background, wave Lottie replaced by an equivalent morph or static curve, split left/right at ≥480, centred column ≤479.
9. **Add the menu timeline** — 700 ms panel, 300 ms fade at +400 ms, 500 ms icon at +300 ms, ±45° line morph, 800 ms wave, colour cross-fade; close reverses at +200 ms.
10. **Add the six-item stagger** — 1400 ms easeOutExpo, 150 ms × index, restart 300 ms after trigger click.
11. **Add hover states** — nav link line 0→5em and GIF reveal, sublink underline sweep, control fill/bg/text, all at the measured timings.
12. **Add the desktop cursor follower** — two dots, 350 ms size/colour transitions, `DRAG`/`OPEN`, control ring state; hide ≤991; either hide the native cursor or intentionally keep both.
13. **Add the 9 scheme WebPs** — approved five first; gate the four unregistered images behind the content check in `schemeImages.ts`; keep `label` + `alt` from the existing card model.
14. **Fix the accessibility gaps** — real `<button>` controls with labels, `aria-expanded`/`aria-controls` on the trigger, Esc + outside-click close, focus trap or `inert` on the page behind, visible focus rings, `lang`, and remove/repair the hidden pagination dots.
15. **Verify at 1440 / 768 / 375** — record the same table as §5.2 and diff every value; test keyboard-only, touch-only, reduced-motion and 200% zoom.
16. **Add tests** — Vitest for card ordering/labels, interaction tests for open/close, drag threshold and control activation, plus a visual check of the wave alignment.
17. **Only then** compare side-by-side with the reference at all three widths and tune the drag feel.

---

## 9. Approvals needed before implementation

1. **Carousel engine:** add Splide 4.0.6 (plus anime.js if the stagger is kept), or build the no-library track? The project rule says no new libraries without asking.
2. **Images:** register all nine WebPs now, or keep the five approved ones until the other four pass the "no burned-in claims/text" check?
3. **Cursor:** reproduce the custom follower as-is (native cursor still visible), hide the native cursor, or skip the follower on the JanSahay landing page?
