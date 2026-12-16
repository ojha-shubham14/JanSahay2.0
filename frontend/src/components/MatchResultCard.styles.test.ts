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
  const match = new RegExp(`${escapePattern(selector)}\\s*\\{([^}]*)\\}`).exec(
    matchCss,
  )
  if (match === null) {
    throw new Error(`CSS rule not found: ${selector}`)
  }
  return match[1] ?? ''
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

const GREEN_TOKENS = [
  '--match-green-card',
  '--match-green-line',
  '--match-green-ink',
  '--match-green-muted',
  '--match-green-pill',
] as const

describe('matched result card styles', () => {
  it('scopes the soft green palette to the results container', () => {
    const results = ruleBody('.match-results')

    expect(token(results, '--match-card-width')).toBe('352px')
    expect(token(results, '--match-card-image-max-height')).toBe('360px')
    for (const name of GREEN_TOKENS) {
      expect(token(results, name)).not.toBe('')
    }

    // The palette must not leak into a global token block.
    expect(matchCss).not.toMatch(/:root\s*\{[^}]*--match-green-/)
    expect(matchCss).not.toMatch(/(^|\n)html\s*\{[^}]*--match-green-/)
  })

  it('re-declares every green token for dark mode on a stronger selector', () => {
    const light = ruleBody('.match-results')
    const dark = ruleBody("html[data-theme='dark'] .match-results")

    for (const name of GREEN_TOKENS) {
      expect(token(dark, name)).not.toBe('')
      expect(token(dark, name)).not.toBe(token(light, name))
    }
  })

  it('wraps fixed-width matched cards and aligns each row to the top', () => {
    const list = ruleBody('.match-group--matches .match-group__list')
    const item = ruleBody('.match-group--matches .match-group__item')
    const card = ruleBody('.match-card--matched')

    expect(list).toMatch(/display:\s*flex/)
    expect(list).toMatch(/flex-wrap:\s*wrap/)
    expect(list).toMatch(/align-items:\s*flex-start/)
    expect(item).toMatch(/flex:\s*0 1 var\(--match-card-width\)/)
    expect(item).toMatch(/max-width:\s*var\(--match-card-width\)/)
    expect(card).toMatch(/max-width:\s*var\(--match-card-width\)/)
    expect(card).toMatch(/height:\s*auto/)
  })

  it('uses one full-width column, a capped image and a 44px Explore at 480px', () => {
    const mobile = mediaBodies('max-width: 480px').find((body) =>
      body.includes('.match-group--matches'),
    )
    expect(mobile).toBeDefined()
    const body = mobile ?? ''

    expect(body).toMatch(
      /\.match-group--matches \.match-group__item\s*\{[^}]*flex-basis:\s*100%/,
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
    expect(body).toMatch(
      /\.match-group--matches \.match-card__explore--centered\s*\{[^}]*min-height:\s*44px/,
    )
  })

  it('keeps the closed details panel hidden', () => {
    expect(ruleBody('.match-card__details[hidden]')).toMatch(/display:\s*none/)
  })

  it('leaves disabled Explore without hover feedback or lift', () => {
    const disabledHover = ruleBody(
      '.match-card--matched .match-card__explore:disabled:hover',
    )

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
})
