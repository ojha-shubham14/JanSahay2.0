/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the skeleton rules are read at source. */
const matchCss = readFileSync(
  resolve(process.cwd(), 'src/styles/match.css'),
  'utf8',
).replace(/\r\n/g, '\n')

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function cleanedCss(): string {
  return matchCss.replace(/\/\*[\s\S]*?\*\//g, '')
}

function ruleBody(selector: string): string {
  const cleaned = cleanedCss()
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

describe('skeleton handoff styles', () => {
  it('shapes placeholder cards like the final result cards', () => {
    const card = ruleBody('.match-skeleton__card')
    expect(card).toMatch(/display:\s*flex/)
    expect(card).toMatch(/flex-direction:\s*column/)
    expect(card).toMatch(/box-sizing:\s*border-box/)
    expect(card).toMatch(/width:\s*100%/)
    expect(card).toMatch(/height:\s*100%/)
    expect(card).toMatch(/max-width:\s*var\(--match-card-width\)/)
    expect(card).toMatch(/padding:\s*var\(--card-pad\)/)
    expect(card).toMatch(/border:\s*1px solid var\(--color-line\)/)
    expect(card).toMatch(/border-radius:\s*var\(--radius-card\)/)
    expect(card).toMatch(/background:\s*var\(--color-question-card\)/)
    expect(card).toMatch(/box-shadow:\s*var\(--shadow-card\)/)

    const image = ruleBody('.match-skeleton__image')
    expect(image).toMatch(/width:\s*100%/)
    expect(image).toMatch(/aspect-ratio:\s*3 \/ 4/)
    expect(image).toMatch(/border-radius:\s*var\(--radius-inner\)/)
    expect(image).toMatch(/background:\s*var\(--color-neutral-soft\)/)

    const status = ruleBody('.match-skeleton__status')
    expect(status).toMatch(/color:\s*var\(--color-muted\)/)
  })

  it('pulses the image and text bars with an opacity keyframe', () => {
    const image = ruleBody('.match-skeleton__image')
    const line = ruleBody('.match-skeleton__line')
    const pill = ruleBody('.match-skeleton__pill')
    expect(image).toMatch(/animation:\s*match-skeleton-pulse\s+1\.4s/)
    expect(line).toMatch(/background:\s*var\(--color-neutral-soft\)/)
    expect(line).toMatch(/animation:\s*match-skeleton-pulse\s+1\.4s/)
    expect(pill).toMatch(/min-height:\s*44px/)

    const keyframes =
      /@keyframes match-skeleton-pulse\s*\{([\s\S]*?)\n\}/.exec(matchCss)?.[1] ??
      ''
    expect(keyframes).toMatch(/opacity:\s*1/)
    expect(keyframes).toMatch(/opacity:\s*0\.45/)
  })

  it('lets placeholder cards span the phone column like matched cards', () => {
    const mobile = mediaBodies('max-width: 480px').find((body) =>
      body.includes('.match-skeleton__card'),
    )
    expect(mobile).toBeDefined()
    expect(mobile ?? '').toMatch(
      /\.match-skeleton__card\s*\{[^}]*max-width:\s*none/,
    )
  })

  it('turns off the pulse under reduced motion', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce')
    expect(
      reduced.some(
        (body) =>
          /\.match-skeleton__image,\s*\.match-skeleton__line\s*\{[^}]*animation:\s*none/.test(
            body,
          ) &&
          /\.match-skeleton__image,\s*\.match-skeleton__line\s*\{[^}]*opacity:\s*1/.test(
            body,
          ),
      ),
    ).toBe(true)
  })
})
