/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

function readCss(...parts: string[]): string {
  return readFileSync(resolve(process.cwd(), ...parts), 'utf8').replace(
    /\r\n/g,
    '\n',
  )
}

const indexCss = readCss('src/index.css')
const themeCss = readCss('src/styles/theme.css')
const flowCss = readCss('src/styles/flow.css')
const headerCss = readCss('src/styles/header.css')
const schemesCss = readCss('src/styles/schemes.css')
const matchCss = readCss('src/styles/match.css')

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function ruleBody(css: string, selector: string): string {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const pattern = new RegExp(`${escapePattern(selector)}\\s*\\{([^{}]*)\\}`, 'm')
  const match = pattern.exec(cleaned)
  if (match === null) {
    throw new Error(`CSS rule not found: ${selector}`)
  }
  return match[1] ?? ''
}

function token(body: string, name: string): string {
  const match = new RegExp(`${escapePattern(name)}:\\s*([^;]+);`).exec(body)
  if (match === null) {
    throw new Error(`CSS token not found: ${name}`)
  }
  return (match[1] ?? '').trim()
}

function relativeLuminance(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (match === null) {
    throw new Error(`Expected 6-digit hex colour, got ${hex}`)
  }
  const [red, green, blue] = [
    match[1] ?? '00',
    match[2] ?? '00',
    match[3] ?? '00',
  ].map((channel) => {
    const value = Number.parseInt(channel, 16) / 255
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0)
}

function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first)
  const secondLuminance = relativeLuminance(second)
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  )
}

function mediaBlock(css: string, query: string): string {
  const start = css.indexOf(`@media ${query}`)
  if (start === -1) {
    throw new Error(`Media block not found: ${query}`)
  }
  const open = css.indexOf('{', start)
  let depth = 0
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') {
      depth += 1
    } else if (css[index] === '}') {
      depth -= 1
      if (depth === 0) {
        return css.slice(open + 1, index)
      }
    }
  }
  throw new Error(`Media block is not closed: ${query}`)
}

describe('theme tokens', () => {
  it('defines the light palette in index.css', () => {
    const root = ruleBody(indexCss, '@theme static')

    expect(token(root, '--bg-screen')).toBe('#FFF0F5')
    expect(token(root, '--text-main')).toBe('#2D1420')
    expect(token(root, '--color-page')).toBe('var(--bg-screen)')
    expect(token(root, '--color-ink')).toBe('var(--text-main)')
    expect(token(root, '--color-surface')).toBe('#FFFFFF')
    expect(token(root, '--color-muted')).toBe('#6A3C51')
    expect(token(root, '--color-accent')).toBe('#C2185B')
    expect(token(root, '--color-accent-text')).toBe('#A3134B')
    expect(token(root, '--color-field-border')).toBe('#8A506A')
    expect(token(root, '--color-field-bg')).toBe('#FFFFFF')
    expect(token(root, '--transition-ui')).toBe('250ms ease')
  })

  it('defines full evening and dark palettes scoped to html[data-theme]', () => {
    const light = ruleBody(themeCss, ':root')
    expect(token(light, '--cursor-main')).toBe('#C2185B')
    expect(token(light, '--cursor-hover')).toBe('#D81B60')
    expect(token(light, '--cursor-trail')).toBe('rgba(244, 143, 177, 0.45)')

    const evening = ruleBody(themeCss, "html[data-theme='evening']")
    expect(token(evening, '--bg-screen')).toBe('#2B1B2E')
    expect(token(evening, '--text-main')).toBe('#FBE9F0')
    expect(token(evening, '--color-surface')).toBe('#3A243D')
    expect(token(evening, '--color-line')).toBe('#6E4A68')
    expect(token(evening, '--color-muted')).toBe('#D8B8C7')
    expect(token(evening, '--color-accent')).toBe('#FF7597')
    expect(token(evening, '--color-accent-text')).toBe('#FFA3BC')
    expect(token(evening, '--color-on-accent')).toBe('#2B1B2E')
    expect(token(evening, '--color-field-border')).toBe('#A67A9C')
    expect(token(evening, '--color-field-bg')).toBe('#352135')
    expect(token(evening, '--color-focus')).toBe('#FF94B2')
    expect(token(evening, '--cursor-main')).toBe('#FF7597')
    expect(token(evening, '--cursor-hover')).toBe('#FF94B2')
    expect(token(evening, '--cursor-trail')).toBe('rgba(255, 179, 198, 0.4)')

    const dark = ruleBody(themeCss, "html[data-theme='dark']")
    expect(token(dark, '--bg-screen')).toBe('#120D14')
    expect(token(dark, '--text-main')).toBe('#F5EDF2')
    expect(token(dark, '--color-surface')).toBe('#1D1521')
    expect(token(dark, '--color-line')).toBe('#4A3650')
    expect(token(dark, '--color-muted')).toBe('#CDB8CB')
    expect(token(dark, '--color-accent')).toBe('#FF4D8D')
    expect(token(dark, '--color-accent-text')).toBe('#FF80AE')
    expect(token(dark, '--color-on-accent')).toBe('#120D14')
    expect(token(dark, '--color-field-border')).toBe('#A886AF')
    expect(token(dark, '--color-field-bg')).toBe('#1D1521')
    expect(token(dark, '--color-focus')).toBe('#FF80AE')
    expect(token(dark, '--cursor-main')).toBe('#FF4D8D')
    expect(token(dark, '--cursor-hover')).toBe('#FF80AE')
    expect(token(dark, '--cursor-trail')).toBe('rgba(255, 153, 190, 0.35)')
  })

  it('removes the old dark theme palette and follows theme tokens in the carousel', () => {
    expect(themeCss).not.toMatch(/#0b0a12|#15121f|#a83272|#dcffe8/i)
    expect(flowCss).not.toMatch(/html\[data-theme='dark'\]\s*\.scheme-carousel/)

    const carousel = ruleBody(flowCss, '.scheme-carousel')
    expect(token(carousel, '--carousel-pink')).toBe('var(--color-page)')
    expect(token(carousel, '--carousel-ink')).toBe('var(--color-ink)')
    expect(token(carousel, '--carousel-light')).toBe('var(--color-surface-tint)')
  })

  it('keeps light-theme interactive green pill outlines at 3:1 against the fill', () => {
    const fill = '#d9f0e2'
    const outlines = [
      {
        name: '--scheme-green-line-strong',
        value: token(
          ruleBody(schemesCss, '.scheme-guide'),
          '--scheme-green-line-strong',
        ),
      },
      {
        name: '--match-green-line-strong',
        value: token(
          ruleBody(matchCss, '.match-results'),
          '--match-green-line-strong',
        ),
      },
    ] as const

    for (const { name, value } of outlines) {
      expect(
        contrastRatio(value, fill),
        `${name}: ${value} on ${fill}`,
      ).toBeGreaterThanOrEqual(3)
    }
  })

  it('uses 250ms theme transitions and disables them for reduced motion', () => {
    expect(indexCss).toMatch(
      /body\s*\{[^}]*transition:\s*background-color var\(--transition-ui\)[^}]*color var\(--transition-ui\)/,
    )
    expect(themeCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*body/,
    )
  })

  it('keeps the mobile switcher inside the panel and wraps if needed', () => {
    const mobile = mediaBlock(themeCss, '(max-width: 480px)')
    expect(mobile).toMatch(/flex-wrap:\s*wrap/)
    expect(mobile).not.toMatch(/margin-left:\s*auto/)
    expect(headerCss).not.toMatch(/\.theme-switcher/)
  })

  it('keeps the header wordmark and theme options at 44px tap height', () => {
    expect(ruleBody(headerCss, '.app-header__wordmark')).toMatch(
      /min-height:\s*44px/,
    )
    expect(ruleBody(themeCss, '.theme-switcher__option')).toMatch(
      /min-height:\s*44px/,
    )

    const mobile = mediaBlock(themeCss, '(max-width: 480px)')
    const optionRule = /\.theme-switcher__option\s*\{([^}]*)\}/.exec(mobile)
    expect(optionRule).not.toBeNull()
    const minHeight = /min-height:\s*([\d.]+)px/.exec(optionRule?.[1] ?? '')
    if (minHeight !== null) {
      expect(Number(minHeight[1])).toBeGreaterThanOrEqual(44)
    }
  })

  it('turns off transitions for the CTA and guide controls under reduced motion', () => {
    const reduced = mediaBlock(themeCss, '(prefers-reduced-motion: reduce)')
    expect(reduced).toMatch(/html,\s*body\s*\{[^}]*transition:\s*none/)
    for (const selector of [
      '.scheme-slide__cta',
      '.scheme-guide__toggle',
      '.scheme-guide__sources a',
    ]) {
      expect(reduced, selector).toMatch(
        new RegExp(`${escapePattern(selector)}\\s*[,{]`),
      )
    }
  })

  it('blocks hover feedback on disabled fields, buttons and theme options', () => {
    expect(headerCss).not.toMatch(/\.header-button:hover\s*\{/)
    expect(headerCss).toMatch(/\.header-button:hover:not\(:disabled\)/)
    expect(headerCss).not.toMatch(/\.header__select:hover\s*\{/)
    expect(headerCss).toMatch(/\.header__select:hover:not\(:disabled\)/)

    expect(flowCss).not.toMatch(/\.gate__option:hover\s*\{/)
    expect(flowCss).toMatch(/\.gate__option:hover:not\(:disabled\)/)
    expect(flowCss).not.toMatch(/\.gate__option:active\s*\{/)
    expect(flowCss).toMatch(/\.gate__option:active:not\(:disabled\)/)
    expect(flowCss).not.toMatch(/\.landing__select:hover\s*\{/)
    expect(flowCss).toMatch(/\.landing__select:hover:not\(:disabled\)/)

    expect(matchCss).not.toMatch(/\.match-field__input:hover\s*\{/)
    expect(matchCss).toMatch(/\.match-field__input:hover:not\(:disabled\)/)

    expect(schemesCss).not.toMatch(/\.scheme-guide__toggle:hover\s*\{/)
    expect(schemesCss).toMatch(/\.scheme-guide__toggle:hover:not\(:disabled\)/)

    for (const selector of [
      '.theme-switcher__option:hover',
      '.theme-switcher__option:active',
      ".theme-switcher__option[aria-pressed='true']:hover",
      ".theme-switcher__option[aria-pressed='true']:active",
    ]) {
      expect(themeCss, selector).not.toMatch(
        new RegExp(`${escapePattern(selector)}\\s*\\{`),
      )
      expect(themeCss, selector).toContain(
        `${selector}:not(:disabled):not([aria-disabled='true'])`,
      )
    }
    expect(themeCss).toMatch(/\.theme-switcher__option:disabled/)
    expect(themeCss).toMatch(/\.theme-switcher__option\[aria-disabled='true'\]/)
  })

  it('blocks hover feedback on links marked aria-disabled', () => {
    const cases: Array<[string, string, string]> = [
      ['header menu item', headerCss, '.header__menu-item'],
      ['back link', schemesCss, '.back-link'],
      ['back button', schemesCss, '.back-button'],
      ['source list link', schemesCss, '.source-list a'],
      ['guide source link', schemesCss, '.scheme-guide__sources a'],
      ['match card link', matchCss, '.match-card__link'],
      ['carousel CTA', flowCss, '.scheme-slide__cta'],
    ]
    for (const [label, css, selector] of cases) {
      const base = escapePattern(selector)
      expect(css, `${label} hover`).not.toMatch(
        new RegExp(`${base}:hover\\s*[,{]`),
      )
      expect(css, `${label} active`).not.toMatch(
        new RegExp(`${base}:active\\s*[,{]`),
      )
      expect(css, `${label} guarded hover`).toContain(
        `${selector}:hover:not([aria-disabled='true'])`,
      )
      expect(css, `${label} guarded active`).toContain(
        `${selector}:active:not([aria-disabled='true'])`,
      )
    }
  })
})
