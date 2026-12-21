/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the matched-card rules are read at source. */
const matchCss = readFileSync(
  resolve(process.cwd(), 'src/styles/match.css'),
  'utf8',
).replace(/\r\n/g, '\n')

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function ruleBody(selector: string): string {
  const cleaned = matchCss.replace(/\/\*[\s\S]*?\*\//g, '')
  const pattern = /([^{}]+)\{([^{}]*)\}/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(cleaned)) !== null) {
    const selectors = (match[1] ?? '')
      .split(',')
      .map((entry) => entry.trim())
    if (selectors.includes(selector)) {
      return match[2] ?? ''
    }
  }
  throw new Error(`CSS rule not found: ${selector}`)
}

function mediaBodies(query: string): string[] {
  return [
    ...matchCss.matchAll(
      new RegExp(
        `@media\\s*\\(${escapePattern(query)}\\)\\s*\\{([\\s\\S]*?)\\n\\}`,
        'g',
      ),
    ),
  ].map((match) => match[1] ?? '')
}

function token(body: string, name: string): string {
  const match = new RegExp(`${escapePattern(name)}:\\s*([^;]+);`).exec(body)
  if (match === null) {
    throw new Error(`CSS token not found: ${name}`)
  }
  return (match[1] ?? '').trim()
}

const ACCENT_TOKENS: ReadonlyArray<readonly [string, string]> = [
  ['--match-accent-card', '--color-accent-pastel'],
  ['--match-accent-card-tint', '--color-surface-tint'],
  ['--match-accent-line', '--color-line-strong'],
  ['--match-accent-line-strong', '--color-accent'],
  ['--match-accent-ink', '--color-accent-pastel-ink'],
  ['--match-accent-muted', '--color-muted'],
  ['--match-accent-status', '--color-accent-text'],
  ['--match-accent-hover', '--color-accent-strong'],
  ['--match-accent-active', '--color-accent-active'],
  ['--match-accent-pill', '--color-surface'],
  ['--match-accent-pill-hover', '--color-accent-soft-hover'],
  ['--match-accent-pill-active', '--color-accent-soft-active'],
  ['--match-accent-pill-disabled', '--color-neutral-soft'],
  ['--match-accent-shadow', '--shadow-card'],
]

describe('matched result card styles', () => {
  it('scopes the rose accent palette to the results container', () => {
    const results = ruleBody('.match-results')

    expect(token(results, '--match-card-width')).toBe('352px')
    expect(token(results, '--match-card-image-max-height')).toBe('360px')
    for (const [name, themeToken] of ACCENT_TOKENS) {
      expect(token(results, name), name).toBe(`var(${themeToken})`)
    }

    // The palette must not leak into a global token block or hard-code colours.
    expect(matchCss).not.toMatch(/:root\s*\{[^}]*--match-accent-/)
    expect(matchCss).not.toMatch(/(^|\n)html\s*\{[^}]*--match-accent-/)
    expect(matchCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(matchCss).not.toMatch(/--match-green-/i)
  })

  it('inherits evening and dark palettes from theme tokens without component overrides', () => {
    expect(matchCss).not.toMatch(
      /html\[data-theme='(?:evening|dark)'\]\s*\.match-results/,
    )
    const results = ruleBody('.match-results')
    for (const [name] of ACCENT_TOKENS) {
      expect(token(results, name), name).toMatch(/^var\(--/)
    }
  })

  it('styles matched cards and Explore with the accent tint and strong border', () => {
    const matched = ruleBody('.match-card--matched')
    expect(matched).toMatch(/background:\s*var\(--match-accent-card\)/)
    expect(matched).toMatch(/border-color:\s*var\(--match-accent-line\)/)
    expect(matched).toMatch(/box-shadow:\s*var\(--match-accent-shadow\)/)
    expect(matched).toMatch(/color:\s*var\(--match-accent-ink\)/)

    const explore = ruleBody('.match-card--matched .match-card__explore')
    expect(explore).toMatch(/background:\s*var\(--match-accent-pill\)/)
    expect(explore).toMatch(
      /border-color:\s*var\(--match-accent-line-strong\)/,
    )
    expect(explore).toMatch(/color:\s*var\(--match-accent-ink\)/)
  })

  it('stretches all result cards to equal heights and pins buttons to the bottom', () => {
    const list = ruleBody('.match-group__list')
    const matchedList = ruleBody('.match-group--matches .match-group__list')
    const matchedCard = ruleBody('.match-card--matched')
    const footer = ruleBody('.match-card__footer')

    expect(list).toMatch(/display:\s*grid/)
    expect(list).toMatch(/grid-auto-rows:\s*1fr/)
    expect(matchedList).toMatch(/display:\s*grid/)
    expect(matchedList).toMatch(
      /grid-template-columns:\s*repeat\(auto-fill,\s*var\(--match-card-width\)\)/,
    )
    expect(matchedList).toMatch(/grid-auto-rows:\s*1fr/)
    expect(matchedList).toMatch(/align-items:\s*stretch/)
    expect(matchedCard).toMatch(/max-width:\s*var\(--match-card-width\)/)
    expect(matchedCard).toMatch(/height:\s*100%/)
    expect(footer).toMatch(/margin-top:\s*auto/)
  })

  it('reserves label space and styles each outcome label for contrast', () => {
    const status = ruleBody('.match-card__status')
    expect(status).toMatch(/min-height:\s*[\d.]+rem/)
    expect(status).toMatch(/line-height:\s*[\d.]+(rem|px)/)

    expect(ruleBody('.match-card__status--potentially-eligible'))
      .toMatch(/color:\s*var\(--match-accent-status\)/)
    expect(ruleBody('.match-card__status--not-eligible'))
      .toMatch(/color:\s*var\(--color-muted\)/)
    expect(ruleBody('.match-card__status--more-information-needed'))
      .toMatch(/color:\s*var\(--color-draft-text\)/)
  })

  it('uses one full-width column, a capped image and a 44px Explore at 480px', () => {
    const mobile = mediaBodies('max-width: 480px').find((body) =>
      body.includes('.match-group--matches'),
    )
    expect(mobile).toBeDefined()
    const body = mobile ?? ''

    expect(body).toMatch(
      /\.match-group--matches \.match-group__list\s*\{[^}]*grid-template-columns:\s*1fr/,
    )
    expect(body).toMatch(
      /\.match-card--matched\s*\{[^}]*max-width:\s*none/,
    )
    // Settled matched images bleed to the card edges, stay 3:4 and cap at 360px.
    expect(body).toMatch(
      /\.match-group--matches \.match-card--matched:not\(\.match-card--ring\) \.match-card__image\s*\{[^}]*width:\s*calc\(100% \+ var\(--card-pad\) \+ var\(--card-pad\)\)/,
    )
    expect(body).toMatch(
      /\.match-group--matches \.match-card--matched:not\(\.match-card--ring\) \.match-card__image\s*\{[^}]*margin:\s*calc\(-1 \* var\(--card-pad\)\) calc\(-1 \* var\(--card-pad\)\) 0/,
    )
    expect(body).toMatch(
      /\.match-group--matches \.match-card--matched:not\(\.match-card--ring\) \.match-card__image\s*\{[^}]*max-height:\s*var\(--match-card-image-max-height\)/,
    )
    const cta = ruleBody('.match-card__explore')
    expect(cta).toMatch(/min-height:\s*44px/)
  })

  it('removes the old result detail, rule and expander styles', () => {
    expect(matchCss).not.toMatch(
      /\.match-card__(details|outcome|reason|note|rules|rules-title)\b/,
    )
    expect(matchCss).not.toMatch(/\.match-rule\b/)
    expect(matchCss).not.toMatch(
      /match-card__read-more|match-card__view-scheme/,
    )
  })

  it('leaves disabled Explore without hover feedback or lift', () => {
    const disabled = ruleBody(
      ".match-card--matched .match-card__explore[aria-disabled='true']",
    )
    const disabledHover = ruleBody(
      ".match-card--matched .match-card__explore[aria-disabled='true']:hover",
    )

    expect(disabled).toMatch(/box-shadow:\s*none/)
    expect(disabled).toMatch(/transform:\s*none/)
    expect(disabledHover).toMatch(/transform:\s*none/)
    expect(disabledHover).toMatch(/box-shadow:\s*none/)
    expect(matchCss).not.toMatch(
      /\.match-card--matched \.match-card__explore:hover\s*\{/,
    )
  })

  it('turns off matched-card motion when reduced motion is requested', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce').find((body) =>
      body.includes('.match-card--matched'),
    )
    expect(reduced).toBeDefined()
    expect(reduced ?? '').toMatch(/transition:\s*none/)
    expect(reduced ?? '').toMatch(/animation:\s*none/)
  })

  it('staggers the entrance with --enter-index without changing layout or ring transform', () => {
    const enter = ruleBody('.match-card--enter')
    expect(enter).toMatch(/animation:\s*match-card-enter\s+220ms/)
    expect(enter).toMatch(
      /animation-delay:\s*calc\(var\(--enter-index,\s*0\)\s*\*\s*50ms\)/,
    )
    expect(enter).not.toMatch(/transform:/)

    const keyframes =
      /@keyframes match-card-enter\s*\{([\s\S]*?)\n\}/.exec(matchCss)?.[1] ??
      ''
    expect(keyframes).toMatch(/opacity:\s*0/)
    expect(keyframes).toMatch(/translate:\s*0 10px/)
    expect(keyframes).toMatch(/opacity:\s*1/)
    expect(keyframes).toMatch(/translate:\s*0 0/)
    expect(keyframes).not.toMatch(
      /transform|width|height|margin|padding|top:|left:|right:|bottom:/,
    )
  })

  it('disables the staggered entrance under reduced motion', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce')
    expect(
      reduced.some((body) =>
        /\.match-card--enter\s*\{[^}]*animation:\s*none/.test(body),
      ),
    ).toBe(true)
    expect(
      reduced.some((body) =>
        /\.match-card--enter\s*\{[^}]*translate:\s*none/.test(body),
      ),
    ).toBe(true)
  })

  it('fades the searching overlay out over the revealed results', () => {
    const overlay = ruleBody('.search-overlay')
    const leaving = ruleBody('.search-overlay--leaving')
    expect(overlay).toMatch(/animation:\s*search-overlay-in\s+180ms/)
    expect(leaving).toMatch(/animation:\s*search-overlay-out\s+180ms/)
    expect(leaving).toMatch(/pointer-events:\s*none/)

    const keyframes =
      /@keyframes search-overlay-out\s*\{([\s\S]*?)\n\}/.exec(matchCss)?.[1] ??
      ''
    expect(keyframes).toMatch(/from\s*\{[^}]*opacity:\s*1/)
    expect(keyframes).toMatch(/to\s*\{[^}]*opacity:\s*0/)
  })

  it('disables the overlay exit animation under reduced motion', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce')
    expect(
      reduced.some((body) =>
        /\.search-overlay--leaving\s*\{[^}]*animation:\s*none/.test(body),
      ),
    ).toBe(true)
  })
})
