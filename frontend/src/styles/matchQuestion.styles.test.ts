/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the question-card rules are read at source. */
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

describe('question card styles', () => {
  it('stacks question cards in one column', () => {
    const fields = ruleBody('.match-form__fields')
    expect(fields).toMatch(/display:\s*flex/)
    expect(fields).toMatch(/flex-direction:\s*column/)
    expect(fields).not.toMatch(/grid-template-columns/)
    expect(ruleBody('.wizard')).toMatch(/max-width:\s*44rem/)
  })

  it('gives question cards the raised surface token, border and padding', () => {
    const field = ruleBody('.match-field')
    expect(field).toMatch(/background:\s*var\(--color-question-card\)/)
    expect(field).toMatch(/border-radius:\s*var\(--radius-card\)/)
    expect(field).toMatch(/padding:\s*var\(--card-pad\)/)
    expect(field).toMatch(/box-shadow:\s*var\(--shadow-card\)/)
    expect(field).toMatch(/display:\s*flex/)
    expect(field).toMatch(/flex-direction:\s*column/)
  })

  it('styles the numbered label badge with the selected-pill pair', () => {
    const badge = ruleBody('.match-field__number')
    expect(badge).toMatch(/background:\s*var\(--color-pill-selected\)/)
    expect(badge).toMatch(/color:\s*var\(--color-pill-selected-ink\)/)
    expect(badge).toMatch(/border-radius:\s*50%/)
    expect(badge).toMatch(/align-items:\s*center/)
    expect(badge).toMatch(/justify-content:\s*center/)
  })

  it('styles option pills with a 44px target and token colours', () => {
    const option = ruleBody('.match-option')
    expect(option).toMatch(/min-height:\s*44px/)
    expect(option).toMatch(/border-radius:\s*var\(--radius-pill\)/)
    expect(option).toMatch(/background:\s*var\(--color-question-card\)/)
    expect(option).toMatch(/color:\s*var\(--color-ink\)/)
    expect(option).toMatch(/border:\s*1px solid var\(--color-field-border\)/)

    const hover = ruleBody('.match-option:hover')
    expect(hover).toMatch(/background:\s*var\(--color-accent-soft-hover\)/)
    expect(hover).toMatch(/border-color:\s*var\(--color-field-border-hover\)/)

    const selected = ruleBody('.match-option--selected')
    expect(selected).toMatch(/background:\s*var\(--color-pill-selected\)/)
    expect(selected).toMatch(/border-color:\s*var\(--color-pill-selected\)/)
    expect(selected).toMatch(/color:\s*var\(--color-pill-selected-ink\)/)
  })

  it('hides the radio input visually while keeping it focusable', () => {
    const input = ruleBody('.match-option__input')
    expect(input).toMatch(/position:\s*absolute/)
    expect(input).toMatch(/clip-path:\s*inset\(50%\)/)
    expect(input).not.toMatch(/display:\s*none/)
    expect(input).not.toMatch(/visibility:\s*hidden/)

    const focus = ruleBody('.match-option:has(.match-option__input:focus-visible)')
    expect(focus).toMatch(/outline:\s*3px solid var\(--color-focus\)/)
  })

  it('makes the numeric input and select larger inside the card', () => {
    const input = ruleBody('.match-field__input')
    expect(input).toMatch(/font-size:\s*1\.375rem/)
    expect(input).toMatch(/padding:\s*14px 16px/)
    expect(input).toMatch(/border:\s*1px solid var\(--color-field-border\)/)
    expect(input).toMatch(/background:\s*var\(--color-field-bg\)/)
    expect(input).toMatch(/color:\s*var\(--color-ink\)/)
  })

  it('styles review groups and rows like the stacked question cards', () => {
    const group = ruleBody('.wizard-review__group')
    expect(group).toMatch(/background:\s*var\(--color-question-card\)/)
    expect(group).toMatch(/border-radius:\s*var\(--radius-card\)/)

    const row = ruleBody('.wizard-review__row')
    expect(row).toMatch(/background:\s*var\(--color-neutral-soft\)/)
    expect(row).toMatch(/border:\s*1px solid var\(--color-line\)/)
    expect(row).toMatch(/border-radius:\s*var\(--radius-inner\)/)
  })

  it('turns off pill transitions under reduced motion', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce')
    expect(
      reduced.some((body) =>
        /\.match-option\s*\{[^}]*transition:\s*none/.test(body),
      ),
    ).toBe(true)
  })
})
