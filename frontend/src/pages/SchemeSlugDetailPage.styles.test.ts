/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the slug-guide print rules are read at source. */
const schemesCss = readFileSync(
  resolve(process.cwd(), 'src/styles/schemes.css'),
  'utf8',
).replace(/\r\n/g, '\n')

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function mediaBlock(query: string): string {
  const start = schemesCss.indexOf(`@media ${query}`)
  if (start === -1) {
    throw new Error(`Media block not found: ${query}`)
  }
  const open = schemesCss.indexOf('{', start)
  let depth = 0
  for (let index = open; index < schemesCss.length; index += 1) {
    if (schemesCss[index] === '{') {
      depth += 1
    } else if (schemesCss[index] === '}') {
      depth -= 1
      if (depth === 0) {
        return schemesCss.slice(open + 1, index)
      }
    }
  }
  throw new Error(`Media block is not closed: ${query}`)
}

function declarationFor(css: string, selector: string): string {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let index = 0
  while (index < cleaned.length) {
    const open = cleaned.indexOf('{', index)
    if (open === -1) {
      break
    }
    const prelude = cleaned.slice(index, open).trim()
    let depth = 1
    let close = open + 1
    while (close < cleaned.length && depth > 0) {
      if (cleaned[close] === '{') {
        depth += 1
      } else if (cleaned[close] === '}') {
        depth -= 1
      }
      close += 1
    }
    const body = cleaned.slice(open + 1, close - 1)
    if (prelude.startsWith('@')) {
      try {
        return declarationFor(body, selector)
      } catch {
        // The selector is not inside this nested block.
      }
    } else {
      const selectors = prelude.split(',').map((entry) => entry.trim())
      if (selectors.includes(selector)) {
        return body
      }
    }
    index = close
  }
  throw new Error(`CSS rule not found: ${selector}`)
}

const printCss = mediaBlock('print')
const screenCss = schemesCss.slice(0, schemesCss.indexOf('@media print'))

describe('/schemes/{slug} print styles', () => {
  it('hides the print-only block on screen', () => {
    expect(declarationFor(screenCss, '.scheme-print')).toMatch(
      /display:\s*none/,
    )
  })

  it('hides the accordion, header and Download PDF button in print', () => {
    for (const selector of [
      '.scheme-guide',
      '.scheme-guide__header',
      '.scheme-guide__sections',
      '.scheme-guide__download',
    ]) {
      expect(declarationFor(printCss, selector), selector).toMatch(
        /display:\s*none\s*!important/,
      )
    }
  })

  it('shows the print-only block in print', () => {
    expect(declarationFor(printCss, '.scheme-print')).toMatch(
      /display:\s*block/,
    )
  })

  it('keeps steps and groups from splitting across printed pages', () => {
    expect(declarationFor(printCss, '.scheme-print__group')).toMatch(
      /break-inside:\s*avoid/,
    )
    expect(declarationFor(printCss, '.scheme-print__step')).toMatch(
      /break-inside:\s*avoid/,
    )
  })

  it('scopes the source-URL suffix rule so printed URLs are not duplicated', () => {
    expect(schemesCss).not.toMatch(/\.scheme-detail a\[href\]::after/)
    expect(printCss).toMatch(
      /\.scheme-detail__content a\[href\]::after\s*\{[^}]*content:\s*' \(' attr\(href\) '\)'/,
    )
  })

  it('styles the Download PDF button with the theme accent and keeps disabled hover still', () => {
    const guide = declarationFor(screenCss, '.scheme-guide')
    const accentTokens: Array<[string, string]> = [
      ['--scheme-accent-pill', '--color-accent-soft'],
      ['--scheme-accent-pill-hover', '--color-accent-soft-hover'],
      ['--scheme-accent-pill-active', '--color-accent-soft-active'],
      ['--scheme-accent-pill-disabled', '--color-neutral-soft'],
      ['--scheme-accent-line', '--color-line-strong'],
      ['--scheme-accent-line-strong', '--color-accent'],
      ['--scheme-accent-hover', '--color-accent-strong'],
      ['--scheme-accent-active', '--color-accent-active'],
      ['--scheme-accent-ink', '--color-accent-pastel-ink'],
      ['--scheme-accent-muted', '--color-muted'],
    ]

    for (const [name, themeToken] of accentTokens) {
      expect(guide, name).toMatch(
        new RegExp(`${escapePattern(name)}:\\s*var\\(${themeToken}\\)`),
      )
    }
    expect(schemesCss).not.toMatch(/--scheme-green-/i)
    expect(schemesCss).not.toMatch(
      /html\[data-theme='(?:evening|dark)'\]\s*\.scheme-guide/,
    )

    expect(declarationFor(screenCss, '.scheme-guide__download')).toMatch(
      /background:\s*var\(--scheme-accent-pill\)/,
    )
    expect(
      declarationFor(
        screenCss,
        '.scheme-guide__download:hover:not(:disabled)',
      ),
    ).toMatch(/background:\s*var\(--scheme-accent-pill-hover\)/)
    expect(
      declarationFor(
        screenCss,
        '.scheme-guide__download:active:not(:disabled)',
      ),
    ).toMatch(/background:\s*var\(--scheme-accent-pill-active\)/)
    expect(
      declarationFor(screenCss, '.scheme-guide__download:disabled'),
    ).toMatch(/transform:\s*none/)
    expect(
      declarationFor(screenCss, '.scheme-guide__download:disabled:hover'),
    ).toMatch(/transform:\s*none/)
  })
})
