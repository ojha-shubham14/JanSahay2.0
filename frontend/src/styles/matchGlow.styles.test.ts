/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the glow rules are read at source. */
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

describe('results spotlight glow styles', () => {
  it('anchors the spotlight layer behind the results content', () => {
    const results = ruleBody('.match-results')
    expect(results).toMatch(/position:\s*relative/)
    expect(results).toMatch(/isolation:\s*isolate/)

    const layer = ruleBody('.match-results__spotlight')
    expect(layer).toMatch(/position:\s*absolute/)
    expect(layer).toMatch(/inset:\s*0/)
    expect(layer).toMatch(/z-index:\s*-1/)
    expect(layer).toMatch(/overflow:\s*hidden/)
    expect(layer).toMatch(/pointer-events:\s*none/)
    expect(layer).toMatch(/opacity:\s*0/)
    expect(layer).toMatch(/transition:\s*opacity/)

    const active = ruleBody(
      ".match-results[data-spotlight='active'] .match-results__spotlight",
    )
    expect(active).toMatch(/opacity:\s*1/)
  })

  it('glides a soft theme-token glow to the active card position', () => {
    const glow = ruleBody('.match-results__spotlight-glow')
    expect(glow).toMatch(/width:\s*[\d.]+rem/)
    expect(glow).toMatch(/height:\s*[\d.]+rem/)
    expect(glow).toMatch(/border-radius:\s*50%/)
    expect(glow).toMatch(/background:\s*radial-gradient\(/)
    expect(glow).toMatch(/color-mix\(in srgb,\s*var\(--color-accent\)/)
    expect(glow).toMatch(/transparent/)
    expect(glow).toMatch(
      /transform:\s*translate\(var\(--spotlight-x,\s*0px\),\s*var\(--spotlight-y,\s*0px\)\)/,
    )
    expect(glow).toMatch(/transition:\s*transform/)
  })

  it('draws a subtle matching rim on hovered and keyboard-focused cards', () => {
    const hoverRim = ruleBody('.match-card:hover')
    const focusRim = ruleBody('.match-card:has(:focus-visible)')

    expect(hoverRim).toMatch(/border-color:\s*var\(--color-accent-strong\)/)
    expect(hoverRim).toMatch(
      /box-shadow:[^;]*color-mix\(in srgb,\s*var\(--color-accent-strong\)/,
    )
    expect(hoverRim).toMatch(
      /box-shadow:[^;]*color-mix\(in srgb,\s*var\(--color-accent\)/,
    )
    expect(focusRim).toBe(hoverRim)
    expect(ruleBody('.match-card')).toMatch(/transition:\s*box-shadow/)
  })

  it('falls back with no spotlight for touch-only pointers', () => {
    const hoverNone = mediaBodies('hover: none')
    expect(
      hoverNone.some((body) =>
        /\.match-results__spotlight\s*\{[^}]*display:\s*none/.test(body),
      ),
    ).toBe(true)
  })

  it('disables the spotlight and rim motion under reduced motion', () => {
    const reduced = mediaBodies('prefers-reduced-motion: reduce')
    expect(
      reduced.some((body) =>
        /\.match-results__spotlight\s*\{[^}]*display:\s*none/.test(body),
      ),
    ).toBe(true)
    expect(
      reduced.some((body) =>
        /\.match-results__spotlight-glow\s*\{[^}]*transition:\s*none/.test(
          body,
        ),
      ),
    ).toBe(true)
    expect(
      reduced.some((body) =>
        /\.match-card\s*\{[^}]*transition:\s*none/.test(body),
      ),
    ).toBe(true)
  })
})
