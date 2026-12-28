/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { build } from 'vite'
import { describe, expect, it } from 'vitest'

function readTextFile(file: string): string {
  return readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
}

function readText(...parts: string[]): string {
  return readTextFile(resolve(process.cwd(), ...parts))
}

function readCss(...parts: string[]): string {
  return readText(...parts)
}

function listFiles(directory: string, extensions: readonly string[]): string[] {
  const files: string[] = []
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) {
        walk(fullPath)
      } else if (
        extensions.some((extension) => entry.name.endsWith(extension))
      ) {
        files.push(fullPath)
      }
    }
  }
  walk(resolve(process.cwd(), directory))
  return files.sort()
}

function displayPath(file: string): string {
  return relative(process.cwd(), file).replace(/\\/g, '/')
}

const GREEN_NAMED_COLOR_PATTERN = new RegExp(
  '\\b(?:aquamarine|chartreuse|darkgreen|darkolivegreen|darkseagreen|' +
    'forestgreen|green|greenyellow|lawngreen|lightgreen|lime|limegreen|' +
    'mediumaquamarine|mediumseagreen|mediumspringgreen|olivedrab|' +
    'palegreen|seagreen|springgreen|yellowgreen)\\b',
  'i',
)

function extractColours(text: string): string[] {
  const normalized = text.replace(/%23/gi, '#')
  return (
    normalized.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi) ?? []
  )
}

function assertNoGreenVisualValues(name: string, text: string): void {
  expect(
    text.match(/--(?:match|scheme)-green-/gi) ?? [],
    `${name} green token`,
  ).toEqual([])
  expect(text.match(/green/gi) ?? [], `${name} mentions green`).toEqual([])
  expect(
    text.match(GREEN_NAMED_COLOR_PATTERN) ?? [],
    `${name} named green colour`,
  ).toEqual([])
  const greenColours = extractColours(text).filter((value) =>
    isGreenColor(value),
  )
  expect(greenColours, `${name} green colours`).toEqual([])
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
  const match = new RegExp(
    `(?:^|[\\s;{])${escapePattern(name)}:\\s*([^;]+);`,
  ).exec(body)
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

function customProperties(body: string): Record<string, string> {
  const properties: Record<string, string> = {}
  const pattern = /(--[a-z0-9-]+):\s*([^;]+);/gi
  let match: RegExpExecArray | null
  while ((match = pattern.exec(body)) !== null) {
    properties[match[1] ?? ''] = (match[2] ?? '').trim()
  }
  return properties
}

interface Rgb {
  r: number
  g: number
  b: number
}

function parseRgb(value: string): Rgb | null {
  const trimmed = value.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(
    trimmed,
  )
  if (hex !== null) {
    let digits = hex[1] ?? ''
    if (digits.length === 3 || digits.length === 4) {
      digits = digits
        .slice(0, 3)
        .split('')
        .map((channel) => channel + channel)
        .join('')
    }
    return {
      r: Number.parseInt(digits.slice(0, 2), 16),
      g: Number.parseInt(digits.slice(2, 4), 16),
      b: Number.parseInt(digits.slice(4, 6), 16),
    }
  }
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(trimmed)
  if (rgb !== null) {
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) }
  }
  const hsl = /^hsla?\(\s*([\d.]+)(?:deg)?[,\s]+([\d.]+)%[,\s]+([\d.]+)%/i.exec(
    trimmed,
  )
  if (hsl !== null) {
    const hue = Number(hsl[1])
    const saturation = Number(hsl[2]) / 100
    const lightness = Number(hsl[3]) / 100
    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
    const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1))
    const offset = lightness - chroma / 2
    let red: number
    let green: number
    let blue: number
    if (hue < 60) {
      red = chroma
      green = x
      blue = 0
    } else if (hue < 120) {
      red = x
      green = chroma
      blue = 0
    } else if (hue < 180) {
      red = 0
      green = chroma
      blue = x
    } else if (hue < 240) {
      red = 0
      green = x
      blue = chroma
    } else if (hue < 300) {
      red = x
      green = 0
      blue = chroma
    } else {
      red = chroma
      green = 0
      blue = x
    }
    return {
      r: (red + offset) * 255,
      g: (green + offset) * 255,
      b: (blue + offset) * 255,
    }
  }
  return null
}

function isGreenColor(value: string): boolean {
  const color = parseRgb(value)
  if (color === null) {
    return false
  }
  const red = color.r / 255
  const green = color.g / 255
  const blue = color.b / 255
  const maximum = Math.max(red, green, blue)
  const minimum = Math.min(red, green, blue)
  const lightness = (maximum + minimum) / 2
  const delta = maximum - minimum
  if (delta === 0) {
    return false
  }
  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  if (saturation <= 0.05) {
    return false
  }
  let hue: number
  if (maximum === red) {
    hue = 60 * (((green - blue) / delta) % 6)
  } else if (maximum === green) {
    hue = 60 * ((blue - red) / delta + 2)
  } else {
    hue = 60 * ((red - green) / delta + 4)
  }
  if (hue < 0) {
    hue += 360
  }
  return hue >= 70 && hue <= 170
}

const lightTheme = customProperties(ruleBody(indexCss, '@theme static'))
const eveningTheme = {
  ...lightTheme,
  ...customProperties(ruleBody(themeCss, "html[data-theme='evening']")),
}
const darkTheme = {
  ...lightTheme,
  ...customProperties(ruleBody(themeCss, "html[data-theme='dark']")),
}
const palettes = { light: lightTheme, evening: eveningTheme, dark: darkTheme }
type ThemeName = keyof typeof palettes

const matchBody = ruleBody(matchCss, '.match-results')
const guideBody = ruleBody(schemesCss, '.scheme-guide')

function resolveColor(
  value: string,
  palette: Record<string, string>,
  depth = 0,
): string {
  if (depth > 10) {
    throw new Error(`Token reference cycle: ${value}`)
  }
  const trimmed = value.trim()
  const reference = /^var\((--[a-z0-9-]+)\)$/i.exec(trimmed)
  if (reference !== null) {
    const name = reference[1] ?? ''
    const next = palette[name]
    if (next === undefined) {
      throw new Error(`Unknown CSS token: ${name}`)
    }
    return resolveColor(next, palette, depth + 1)
  }
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    return trimmed
  }
  throw new Error(`Expected a hex colour or var() reference, got ${value}`)
}

function themeColor(name: string, theme: ThemeName): string {
  const value = palettes[theme][name]
  if (value === undefined) {
    throw new Error(`Unknown theme token: ${name}`)
  }
  return resolveColor(value, palettes[theme])
}

function scopedColor(body: string, name: string, theme: ThemeName): string {
  const scope = customProperties(body)
  const value = scope[name]
  if (value === undefined) {
    throw new Error(`Unknown scoped token: ${name}`)
  }
  return resolveColor(value, { ...palettes[theme], ...scope })
}

function scopedRuleColor(
  css: string,
  scopeBody: string,
  selector: string,
  property: string,
  theme: ThemeName,
): string {
  const scope = customProperties(scopeBody)
  const value = token(ruleBody(css, selector), property)
  return resolveColor(value, { ...palettes[theme], ...scope })
}

function scopedRuleBorderColor(
  css: string,
  scopeBody: string,
  selector: string,
  theme: ThemeName,
): string {
  const scope = customProperties(scopeBody)
  const value = token(ruleBody(css, selector), 'border')
  const color = value.split(/\s+/).pop() ?? ''
  return resolveColor(color, { ...palettes[theme], ...scope })
}

function expectContrast(
  label: string,
  foreground: string,
  background: string,
  minimum: number,
): void {
  expect(
    contrastRatio(foreground, background),
    `${label}: ${foreground} on ${background}`,
  ).toBeGreaterThanOrEqual(minimum)
}

describe('theme tokens', () => {
  it('defines the restored warm light palette in index.css', () => {
    const root = ruleBody(indexCss, '@theme static')
    const expected: Array<[string, string]> = [
      ['--bg-screen', '#E4D3BD'],
      ['--text-main', '#150C06'],
      ['--color-page', 'var(--bg-screen)'],
      ['--color-ink', 'var(--text-main)'],
      ['--color-surface', '#D7CBBD'],
      ['--color-surface-tint', '#D2B89A'],
      ['--color-line', '#BC9970'],
      ['--color-line-strong', '#61432E'],
      ['--color-muted', '#61432E'],
      ['--color-accent', '#61432E'],
      ['--color-accent-strong', '#61432E'],
      ['--color-accent-active', '#61432E'],
      ['--color-accent-text', '#150C06'],
      ['--color-accent-soft', '#BC9970'],
      ['--color-accent-soft-hover', '#E4D3BD'],
      ['--color-accent-soft-active', '#BC9970'],
      ['--color-accent-pastel', '#D2B89A'],
      ['--color-accent-pastel-ink', '#150C06'],
      ['--color-on-accent', '#150C06'],
      ['--color-danger', '#150C06'],
      ['--color-danger-soft', '#D2B89A'],
      ['--color-danger-line', '#61432E'],
      ['--color-draft-bg', '#BC9970'],
      ['--color-draft-text', '#150C06'],
      ['--color-draft-line', '#61432E'],
      ['--color-neutral-soft', '#E4D3BD'],
      ['--color-focus', '#61432E'],
      ['--color-field-border', '#61432E'],
      ['--color-field-border-hover', '#150C06'],
      ['--color-field-bg', '#D7CBBD'],
      ['--color-field-bg-disabled', '#D2B89A'],
    ]

    for (const [name, value] of expected) {
      expect(token(root, name), name).toBe(value)
    }
    expect(token(root, '--transition-ui')).toBe('250ms ease')
  })

  it('defines full evening and dark palettes scoped to html[data-theme]', () => {
    const light = ruleBody(themeCss, ':root')
    expect(token(light, '--cursor-main')).toBe('#BC9970')
    expect(token(light, '--cursor-hover')).toBe('#61432E')
    expect(token(light, '--cursor-trail')).toBe('rgba(188, 153, 112, 0.45)')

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
    expect(token(dark, '--bg-screen')).toBe('#050607')
    expect(token(dark, '--text-main')).toBe('#E9EBEE')
    expect(token(dark, '--color-surface')).toBe('#0F1013')
    expect(token(dark, '--color-line')).toBe('#2A2A30')
    expect(token(dark, '--color-muted')).toBe('#9CA4AC')
    expect(token(dark, '--color-accent')).toBe('#F2F2F2')
    expect(token(dark, '--color-accent-text')).toBe('#F2F2F2')
    expect(token(dark, '--color-on-accent')).toBe('#0A0B0D')
    expect(token(dark, '--color-field-border')).toBe('#7F7F83')
    expect(token(dark, '--color-field-bg')).toBe('#0F1013')
    expect(token(dark, '--color-focus')).toBe('#F2F2F2')
    expect(token(dark, '--cursor-main')).toBe('#F2F2F2')
    expect(token(dark, '--cursor-hover')).toBe('#FFFFFF')
    expect(token(dark, '--cursor-trail')).toBe('rgba(242, 242, 242, 0.35)')
  })

  it('defines a question card surface and selected-pill pair in every theme', () => {
    const root = ruleBody(indexCss, '@theme static')
    expect(token(root, '--color-question-card')).toBe('#FFFFFF')
    expect(token(root, '--color-pill-selected')).toBe('#61432E')
    expect(token(root, '--color-pill-selected-ink')).toBe('#FFFFFF')

    const evening = ruleBody(themeCss, "html[data-theme='evening']")
    expect(token(evening, '--color-question-card')).toBe('#3A243D')
    expect(token(evening, '--color-pill-selected')).toBe('#FF7597')
    expect(token(evening, '--color-pill-selected-ink')).toBe('#2B1B2E')

    const dark = ruleBody(themeCss, "html[data-theme='dark']")
    expect(token(dark, '--color-question-card')).toBe('#15161A')
    expect(token(dark, '--color-pill-selected')).toBe('#F2F2F2')
    expect(token(dark, '--color-pill-selected-ink')).toBe('#0A0B0D')

    const themes: ThemeName[] = ['light', 'evening', 'dark']
    for (const theme of themes) {
      const card = themeColor('--color-question-card', theme)
      const page = themeColor('--color-page', theme)
      expect(card, `${theme} question card vs page`).not.toBe(page)
      expectContrast(
        `${theme} ink on question card`,
        themeColor('--color-ink', theme),
        card,
        4.5,
      )
      expectContrast(
        `${theme} muted on question card`,
        themeColor('--color-muted', theme),
        card,
        4.5,
      )
      expectContrast(
        `${theme} unselected pill border on question card`,
        themeColor('--color-field-border', theme),
        card,
        3,
      )
      expectContrast(
        `${theme} unselected pill hover text`,
        themeColor('--color-ink', theme),
        themeColor('--color-accent-soft-hover', theme),
        4.5,
      )
      expectContrast(
        `${theme} unselected pill hover border`,
        themeColor('--color-field-border-hover', theme),
        themeColor('--color-accent-soft-hover', theme),
        3,
      )
      expectContrast(
        `${theme} selected pill text`,
        themeColor('--color-pill-selected-ink', theme),
        themeColor('--color-pill-selected', theme),
        4.5,
      )
      expectContrast(
        `${theme} selected pill vs question card`,
        themeColor('--color-pill-selected', theme),
        card,
        3,
      )
    }
  })

  it('removes the old dark theme palette and follows theme tokens in the carousel', () => {
    expect(themeCss).not.toMatch(/#0b0a12|#15121f|#a83272|#dcffe8/i)
    expect(flowCss).not.toMatch(/html\[data-theme='dark'\]\s*\.scheme-carousel/)

    const carousel = ruleBody(flowCss, '.scheme-carousel')
    expect(token(carousel, '--carousel-pink')).toBe('var(--color-page)')
    expect(token(carousel, '--carousel-ink')).toBe('var(--color-ink)')
    expect(token(carousel, '--carousel-light')).toBe('var(--color-surface-tint)')
  })

  it('removes every green token, hex and rgb/hsl value from the stylesheets', () => {
    const stylesheets = listFiles('src', ['.css'])
    expect(stylesheets.length).toBeGreaterThan(0)

    for (const file of stylesheets) {
      assertNoGreenVisualValues(displayPath(file), readTextFile(file))
    }
  })

  it('removes every green visual value from SVG assets and UI colour definitions', () => {
    const uiFiles = [
      ...listFiles('src', ['.css', '.svg', '.ts', '.tsx']).filter(
        (file) =>
          !/\.test\.tsx?$/.test(file) &&
          !displayPath(file).startsWith('src/test/'),
      ),
      ...listFiles('public', ['.svg']),
      resolve(process.cwd(), 'index.html'),
    ]
    expect(uiFiles.some((file) => file.endsWith('fallback.svg'))).toBe(true)
    expect(uiFiles.some((file) => file.endsWith('favicon.svg'))).toBe(true)

    for (const file of uiFiles) {
      assertNoGreenVisualValues(displayPath(file), readTextFile(file))
    }
  })

  it('removes every green visual value from production CSS and bundled assets', async () => {
    const result = await build({
      root: process.cwd(),
      logLevel: 'silent',
      build: { write: false },
    })
    const outputs = Array.isArray(result) ? result : [result]
    const files: Array<[string, string]> = []

    for (const output of outputs) {
      if (!('output' in output)) {
        continue
      }
      for (const item of output.output) {
        if (item.type === 'chunk') {
          files.push([item.fileName, item.code])
        } else if (
          typeof item.source === 'string' &&
          /\.(?:css|html|js|svg)$/.test(item.fileName)
        ) {
          files.push([item.fileName, item.source])
        }
      }
    }

    expect(files.some(([name]) => name.endsWith('.css'))).toBe(true)
    expect(files.some(([name]) => name.endsWith('.js'))).toBe(true)
    for (const [name, text] of files) {
      assertNoGreenVisualValues(name, text)
    }
  })

  it('keeps the matched-card Explore resting fill distinct from the card in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']
    const exploreSelector = '.match-card--matched .match-card__explore'
    const exploreHoverSelector =
      ".match-card--matched .match-card__explore:hover:not([aria-disabled='true'])"
    const exploreActiveSelector =
      ".match-card--matched .match-card__explore:active:not([aria-disabled='true'])"

    for (const theme of themes) {
      const card = scopedRuleColor(
        matchCss,
        matchBody,
        '.match-card--matched',
        'background',
        theme,
      )
      const resting = scopedRuleColor(
        matchCss,
        matchBody,
        exploreSelector,
        'background',
        theme,
      )
      const hover = scopedRuleColor(
        matchCss,
        matchBody,
        exploreHoverSelector,
        'background',
        theme,
      )
      const active = scopedRuleColor(
        matchCss,
        matchBody,
        exploreActiveSelector,
        'background',
        theme,
      )
      const surface = themeColor('--color-surface', theme)

      expect(
        resting,
        `${theme} Explore resting fill ${resting} vs card ${card}`,
      ).not.toBe(card)
      expect(
        resting,
        `${theme} Explore resting fill ${resting} vs surface ${surface}`,
      ).toBe(surface)
      expect(
        hover,
        `${theme} Explore hover fill ${hover} vs resting ${resting}`,
      ).not.toBe(resting)
      expect(
        active,
        `${theme} Explore active fill ${active} vs resting ${resting}`,
      ).not.toBe(resting)
      expect(
        hover,
        `${theme} Explore hover fill ${hover} vs active ${active}`,
      ).not.toBe(active)
      expect(
        hover,
        `${theme} Explore hover fill ${hover} vs card ${card}`,
      ).not.toBe(card)
      expect(
        active,
        `${theme} Explore active fill ${active} vs card ${card}`,
      ).not.toBe(card)
    }
  })

  it('keeps Explore and Download PDF pill text and outlines at accessible contrast in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']
    const pills = [
      {
        label: 'Explore',
        body: matchBody,
        fill: '--match-accent-pill',
        fillHover: '--match-accent-pill-hover',
        fillActive: '--match-accent-pill-active',
        fillDisabled: '--match-accent-pill-disabled',
        border: '--match-accent-line-strong',
        borderHover: '--match-accent-hover',
        borderActive: '--match-accent-active',
        borderDisabled: '--match-accent-line',
        text: '--match-accent-ink',
        textDisabled: '--match-accent-muted',
        surround: '--match-accent-card',
      },
      {
        label: 'Download PDF',
        body: guideBody,
        fill: '--scheme-accent-pill',
        fillHover: '--scheme-accent-pill-hover',
        fillActive: '--scheme-accent-pill-active',
        fillDisabled: '--scheme-accent-pill-disabled',
        border: '--scheme-accent-line-strong',
        borderHover: '--scheme-accent-hover',
        borderActive: '--scheme-accent-active',
        borderDisabled: '--scheme-accent-line',
        text: '--scheme-accent-ink',
        textDisabled: '--scheme-accent-muted',
      },
    ] as const

    for (const theme of themes) {
      for (const pill of pills) {
        const text = scopedColor(pill.body, pill.text, theme)
        const checks: Array<[string, string, string, number]> = [
          [
            `${pill.label} resting text`,
            text,
            scopedColor(pill.body, pill.fill, theme),
            4.5,
          ],
          [
            `${pill.label} hover text`,
            text,
            scopedColor(pill.body, pill.fillHover, theme),
            4.5,
          ],
          [
            `${pill.label} active text`,
            text,
            scopedColor(pill.body, pill.fillActive, theme),
            4.5,
          ],
          [
            `${pill.label} disabled text`,
            scopedColor(pill.body, pill.textDisabled, theme),
            scopedColor(pill.body, pill.fillDisabled, theme),
            4.5,
          ],
          [
            `${pill.label} resting outline`,
            scopedColor(pill.body, pill.border, theme),
            scopedColor(pill.body, pill.fill, theme),
            3,
          ],
          [
            `${pill.label} hover outline`,
            scopedColor(pill.body, pill.borderHover, theme),
            scopedColor(pill.body, pill.fillHover, theme),
            3,
          ],
          [
            `${pill.label} active outline`,
            scopedColor(pill.body, pill.borderActive, theme),
            scopedColor(pill.body, pill.fillActive, theme),
            3,
          ],
          [
            `${pill.label} disabled outline`,
            scopedColor(pill.body, pill.borderDisabled, theme),
            scopedColor(pill.body, pill.fillDisabled, theme),
            3,
          ],
        ]

        for (const [label, foreground, background, minimum] of checks) {
          expect(
            contrastRatio(foreground, background),
            `${theme} ${label}: ${foreground} on ${background}`,
          ).toBeGreaterThanOrEqual(minimum)
        }

        if ('surround' in pill) {
          const surround = scopedColor(pill.body, pill.surround, theme)
          const outlineStates: Array<[string, string]> = [
            ['resting', pill.border],
            ['hover', pill.borderHover],
            ['active', pill.borderActive],
            ['disabled', pill.borderDisabled],
          ]
          for (const [state, borderToken] of outlineStates) {
            const outline = scopedColor(pill.body, borderToken, theme)
            expect(
              contrastRatio(outline, surround),
              `${theme} ${pill.label} ${state} outline on card: ${outline} on ${surround}`,
            ).toBeGreaterThanOrEqual(3)
          }
        }
      }
    }
  })

  it('keeps matched card text readable and distinct from unmatched cards in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']

    for (const theme of themes) {
      const card = scopedColor(matchBody, '--match-accent-card', theme)
      const ink = scopedColor(matchBody, '--match-accent-ink', theme)
      const status = scopedColor(matchBody, '--match-accent-status', theme)
      const border = scopedColor(matchBody, '--match-accent-line', theme)
      const surface = themeColor('--color-surface', theme)
      const line = themeColor('--color-line', theme)

      expect(
        contrastRatio(ink, card),
        `${theme} matched card ink: ${ink} on ${card}`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrastRatio(status, card),
        `${theme} matched status: ${status} on ${card}`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(card, `${theme} matched card tint differs from surface`).not.toBe(
        surface,
      )
      expect(
        border,
        `${theme} matched card border differs from regular line`,
      ).not.toBe(line)
    }
  })

  it.each(['light', 'evening', 'dark'] as const)(
    'keeps matched card fill and border distinguishable in %s theme',
    (theme) => {
      const matchedFill = scopedColor(matchBody, '--match-accent-card', theme)
      const unmatchedFill = themeColor('--color-surface', theme)
      const matchedBorder = scopedColor(matchBody, '--match-accent-line', theme)
      const unmatchedBorder = themeColor('--color-line', theme)

      expect(
        contrastRatio(matchedFill, unmatchedFill),
        `${theme} matched fill ${matchedFill} vs unmatched fill ${unmatchedFill}`,
      ).toBeGreaterThanOrEqual(1.1)
      expect(
        contrastRatio(matchedBorder, unmatchedBorder),
        `${theme} matched border ${matchedBorder} vs unmatched border ${unmatchedBorder}`,
      ).toBeGreaterThanOrEqual(2)
    },
  )

  it('keeps focus rings at 3:1 against theme surfaces in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']
    const surfaces = [
      '--color-page',
      '--color-surface',
      '--color-accent-pastel',
      '--color-accent-soft',
      '--color-neutral-soft',
    ]

    for (const theme of themes) {
      const focus = themeColor('--color-focus', theme)
      for (const surfaceToken of surfaces) {
        const surface = themeColor(surfaceToken, theme)
        expect(
          contrastRatio(focus, surface),
          `${theme} focus ${focus} on ${surfaceToken} ${surface}`,
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('keeps primary, muted and accent text readable on every theme surface', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']
    const checks: Array<[string, string]> = [
      ['--color-ink', '--color-page'],
      ['--color-ink', '--color-surface'],
      ['--color-ink', '--color-field-bg'],
      ['--color-muted', '--color-page'],
      ['--color-muted', '--color-surface'],
      ['--color-muted', '--color-neutral-soft'],
      ['--color-muted', '--color-field-bg'],
      ['--color-muted', '--color-field-bg-disabled'],
      ['--color-accent-text', '--color-page'],
      ['--color-accent-text', '--color-surface'],
      ['--color-accent-text', '--color-accent-pastel'],
      ['--color-accent-text', '--color-accent-soft'],
      ['--color-accent-text', '--color-accent-soft-hover'],
      ['--color-accent-text', '--color-accent-soft-active'],
      ['--color-accent-pastel-ink', '--color-accent-pastel'],
      ['--color-accent-pastel-ink', '--color-accent-soft'],
      ['--color-accent-pastel-ink', '--color-accent-soft-hover'],
      ['--color-accent-pastel-ink', '--color-accent-soft-active'],
      ['--color-draft-text', '--color-draft-bg'],
      ['--color-danger', '--color-danger-soft'],
    ]

    for (const theme of themes) {
      for (const [foregroundToken, backgroundToken] of checks) {
        expectContrast(
          `${theme} ${foregroundToken} on ${backgroundToken}`,
          themeColor(foregroundToken, theme),
          themeColor(backgroundToken, theme),
          4.5,
        )
      }
    }
  })

  it('keeps buttons, header actions and gate options at accessible contrast in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']

    for (const theme of themes) {
      const buttonStates: Array<{
        label: string
        selector: string
        borderProperty: 'border' | 'border-color'
      }> = [
        {
          label: 'button resting',
          selector: '.button',
          borderProperty: 'border',
        },
        {
          label: 'button hover',
          selector: '.button:hover:not(:disabled)',
          borderProperty: 'border-color',
        },
        {
          label: 'button active',
          selector: '.button:active:not(:disabled)',
          borderProperty: 'border-color',
        },
      ]

      for (const { label, selector, borderProperty } of buttonStates) {
        const text = scopedRuleColor(
          schemesCss,
          '',
          '.button',
          'color',
          theme,
        )
        const background = scopedRuleColor(
          schemesCss,
          '',
          selector,
          'background',
          theme,
        )
        const border =
          borderProperty === 'border'
            ? scopedRuleBorderColor(schemesCss, '', selector, theme)
            : scopedRuleColor(
                schemesCss,
                '',
                selector,
                'border-color',
                theme,
              )

        expectContrast(
          `${theme} ${label} text`,
          text,
          background,
          4.5,
        )
        expectContrast(
          `${theme} ${label} border`,
          border,
          background,
          3,
        )
      }

      const gateStates: Array<{
        label: string
        selector: string
        borderProperty: 'border' | 'border-color'
      }> = [
        {
          label: 'gate option resting',
          selector: '.gate__option',
          borderProperty: 'border',
        },
        {
          label: 'gate option hover',
          selector: '.gate__option:hover:not(:disabled)',
          borderProperty: 'border-color',
        },
        {
          label: 'gate option active',
          selector: '.gate__option:active:not(:disabled)',
          borderProperty: 'border-color',
        },
      ]

      for (const { label, selector, borderProperty } of gateStates) {
        const text = scopedRuleColor(flowCss, '', selector, 'color', theme)
        const background = scopedRuleColor(
          flowCss,
          '',
          selector,
          'background',
          theme,
        )
        const border =
          borderProperty === 'border'
            ? scopedRuleBorderColor(flowCss, '', selector, theme)
            : scopedRuleColor(
                flowCss,
                '',
                selector,
                'border-color',
                theme,
              )

        expectContrast(
          `${theme} ${label} text`,
          text,
          background,
          4.5,
        )
        expectContrast(
          `${theme} ${label} border`,
          border,
          background,
          3,
        )
      }

      const headerRestText = scopedRuleColor(
        headerCss,
        '',
        '.header-button',
        'color',
        theme,
      )
      const headerRestBackground = scopedRuleColor(
        headerCss,
        '',
        '.header-button',
        'background',
        theme,
      )
      expectContrast(
        `${theme} header button text`,
        headerRestText,
        headerRestBackground,
        4.5,
      )

      const headerHoverBackground = scopedRuleColor(
        headerCss,
        '',
        '.header-button:hover:not(:disabled)',
        'background',
        theme,
      )
      expectContrast(
        `${theme} header button hover text`,
        themeColor('--color-ink', theme),
        headerHoverBackground,
        4.5,
      )

      const headerExpandedText = scopedRuleColor(
        headerCss,
        '',
        ".header-button[aria-expanded='true']",
        'color',
        theme,
      )
      const headerExpandedBackground = scopedRuleColor(
        headerCss,
        '',
        ".header-button[aria-expanded='true']",
        'background',
        theme,
      )
      const headerExpandedBorder = scopedRuleColor(
        headerCss,
        '',
        ".header-button[aria-expanded='true']",
        'border-color',
        theme,
      )
      expectContrast(
        `${theme} header button expanded text`,
        headerExpandedText,
        headerExpandedBackground,
        4.5,
      )
      expectContrast(
        `${theme} header button expanded border`,
        headerExpandedBorder,
        headerExpandedBackground,
        3,
      )
    }
  })

  it('keeps fields, placeholders and disabled controls at accessible contrast in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']

    for (const theme of themes) {
      const fields: Array<{
        css: string
        selector: string
        hoverSelector: string
        focusSelector: string
      }> = [
        {
          css: flowCss,
          selector: '.landing__select',
          hoverSelector: '.landing__select:hover:not(:disabled)',
          focusSelector: '.landing__select:focus-visible',
        },
        {
          css: matchCss,
          selector: '.match-field__input',
          hoverSelector: '.match-field__input:hover:not(:disabled)',
          focusSelector: '.match-field__input:focus-visible',
        },
        {
          css: headerCss,
          selector: '.header__select',
          hoverSelector: '.header__select:hover:not(:disabled)',
          focusSelector: '.header__select',
        },
      ]

      for (const field of fields) {
        const text = scopedRuleColor(
          field.css,
          '',
          field.selector,
          'color',
          theme,
        )
        const background = scopedRuleColor(
          field.css,
          '',
          field.selector,
          'background',
          theme,
        )
        const border = scopedRuleBorderColor(
          field.css,
          '',
          field.selector,
          theme,
        )
        expectContrast(
          `${theme} ${field.selector} text`,
          text,
          background,
          4.5,
        )
        expectContrast(
          `${theme} ${field.selector} border`,
          border,
          background,
          3,
        )

        const hoverBorder = scopedRuleColor(
          field.css,
          '',
          field.hoverSelector,
          'border-color',
          theme,
        )
        expectContrast(
          `${theme} ${field.selector} hover border`,
          hoverBorder,
          background,
          3,
        )

        if (field.focusSelector !== field.selector) {
          const focusBorder = scopedRuleColor(
            field.css,
            '',
            field.focusSelector,
            'border-color',
            theme,
          )
          expectContrast(
            `${theme} ${field.selector} focus border`,
            focusBorder,
            background,
            3,
          )
        }
      }

      const placeholder = scopedRuleColor(
        matchCss,
        '',
        '.match-field__input::placeholder',
        'color',
        theme,
      )
      const fieldBackground = themeColor('--color-field-bg', theme)
      expectContrast(
        `${theme} placeholder`,
        placeholder,
        fieldBackground,
        4.5,
      )

      const disabledControls: Array<{
        css: string
        selector: string
      }> = [
        { css: flowCss, selector: '.landing__select:disabled' },
        { css: matchCss, selector: '.match-field__input:disabled' },
        { css: flowCss, selector: '.choice-card--disabled' },
      ]
      for (const disabled of disabledControls) {
        const color = scopedRuleColor(
          disabled.css,
          '',
          disabled.selector,
          'color',
          theme,
        )
        const background = scopedRuleColor(
          disabled.css,
          '',
          disabled.selector,
          'background',
          theme,
        )
        expectContrast(
          `${theme} ${disabled.selector}`,
          color,
          background,
          4.5,
        )
      }
    }
  })

  it('keeps draft/status badges and theme switcher states at accessible contrast in every theme', () => {
    const themes: ThemeName[] = ['light', 'evening', 'dark']

    for (const theme of themes) {
      const badgeStates = [
        '.status-badge--draft',
        '.status-badge--status',
      ]
      for (const selector of badgeStates) {
        const color = scopedRuleColor(
          schemesCss,
          '',
          selector,
          'color',
          theme,
        )
        const background = scopedRuleColor(
          schemesCss,
          '',
          selector,
          'background',
          theme,
        )
        expectContrast(
          `${theme} ${selector} text`,
          color,
          background,
          4.5,
        )
      }

      const switcherBackground = scopedRuleColor(
        themeCss,
        '',
        '.theme-switcher',
        'background',
        theme,
      )
      const optionColor = scopedRuleColor(
        themeCss,
        '',
        '.theme-switcher__option',
        'color',
        theme,
      )
      expectContrast(
        `${theme} theme switcher option text`,
        optionColor,
        switcherBackground,
        4.5,
      )

      const optionStates: Array<{
        label: string
        selector: string
        hasBorder: boolean
      }> = [
        {
          label: 'theme switcher hover',
          selector:
            ".theme-switcher__option:hover:not(:disabled):not([aria-disabled='true'])",
          hasBorder: true,
        },
        {
          label: 'theme switcher active',
          selector:
            ".theme-switcher__option:active:not(:disabled):not([aria-disabled='true'])",
          hasBorder: false,
        },
        {
          label: 'theme switcher selected',
          selector: ".theme-switcher__option[aria-pressed='true']",
          hasBorder: true,
        },
        {
          label: 'theme switcher selected hover',
          selector:
            ".theme-switcher__option[aria-pressed='true']:hover:not(:disabled):not([aria-disabled='true'])",
          hasBorder: true,
        },
        {
          label: 'theme switcher selected active',
          selector:
            ".theme-switcher__option[aria-pressed='true']:active:not(:disabled):not([aria-disabled='true'])",
          hasBorder: true,
        },
      ]

      for (const { label, selector, hasBorder } of optionStates) {
        const color = scopedRuleColor(
          themeCss,
          '',
          selector,
          'color',
          theme,
        )
        const background = scopedRuleColor(
          themeCss,
          '',
          selector,
          'background',
          theme,
        )
        expectContrast(`${theme} ${label} text`, color, background, 4.5)

        if (hasBorder) {
          const border = scopedRuleColor(
            themeCss,
            '',
            selector,
            'border-color',
            theme,
          )
          expectContrast(
            `${theme} ${label} border`,
            border,
            background,
            3,
          )
        }
      }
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

  it('moves header links into the menu on small screens and sizes compact controls', () => {
    const mobile = mediaBlock(headerCss, '(max-width: 480px)')
    expect(mobile).toMatch(/\.header__links\s*\{[^}]*display:\s*none/)
    expect(ruleBody(headerCss, '.header__link')).toMatch(
      /min-height:\s*44px/,
    )
    expect(ruleBody(headerCss, '.header-button--icon')).toMatch(
      /min-width:\s*44px/,
    )
    expect(ruleBody(headerCss, '.theme-cycle')).toMatch(/padding:\s*8px/)
    expect(headerCss).toMatch(/\.header__link:focus-visible/)
    expect(headerCss).toContain(
      ".header__link:hover:not([aria-disabled='true'])",
    )
    expect(headerCss).not.toMatch(/theme-switcher/)
    const reduced = mediaBlock(headerCss, '(prefers-reduced-motion: reduce)')
    expect(reduced).toMatch(/\.header__link/)
    expect(reduced).toMatch(/\.header-button/)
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

describe('spotlight and theme switcher styles', () => {
  it('removes the old cloud/line/circle overlay and its CSS', () => {
    expect(themeCss).not.toMatch(/ink-wipe|--ink-/)
    expect(schemesCss).not.toMatch(/ink-wipe/)
    expect(ruleBody(schemesCss, '.page')).not.toMatch(/position:\s*relative/)
  })

  it('loads Fraunces as the display face with the DOMVYBE body and heading faces', () => {
    const root = ruleBody(indexCss, '@theme static')
    expect(token(root, '--font-display')).toBe(
      "'Fraunces', 'Rethink Sans', Mulish, system-ui, sans-serif",
    )
    expect(token(root, '--font-sans')).toBe(
      "'DM Sans', 'Rethink Sans', Mulish, system-ui, sans-serif",
    )
    expect(token(root, '--font-heading')).toBe(
      "'Space Grotesk', 'DM Sans', system-ui, sans-serif",
    )
    const html = readText('index.html')
    expect(html).toMatch(/family=Fraunces:opsz,wght@9\.\.144,500\.\.800/)
    expect(html).toContain('family=Rethink+Sans')
    expect(html).toContain('family=DM+Sans')
    expect(html).toContain('family=Space+Grotesk')
  })

  it('gives the spotlight headings the display face, weight and reserved height', () => {
    const spotlight = ruleBody(flowCss, '.spotlight')
    expect(spotlight).toMatch(/--spotlight-title-size:\s*clamp\(/)
    expect(spotlight).toMatch(/min-height:\s*calc\(/)

    const titleRule = /\.spotlight__resting,\s*\.spotlight__heading\s*\{([^}]*)\}/.exec(
      flowCss,
    )
    expect(titleRule).not.toBeNull()
    const title = titleRule?.[1] ?? ''
    expect(token(title, 'font-family')).toBe('var(--font-display)')
    expect(token(title, 'font-size')).toBe('var(--spotlight-title-size)')
    expect(Number(token(title, 'font-weight'))).toBeGreaterThanOrEqual(600)
    expect(token(title, 'line-height')).toBe('1.04')
  })

  it('moves a clipped pool of warm light and fades it in and out on the one-shot timeline', () => {
    const layer = ruleBody(flowCss, '.spotlight__layer')
    expect(layer).toMatch(/pointer-events:\s*none/)
    expect(layer).toMatch(/clip-path:\s*circle\(/)
    expect(layer).toMatch(/radial-gradient\(/)
    expect(layer).toMatch(/opacity:\s*0/)
    expect(flowCss).toMatch(
      /\.spotlight:not\(\[data-phase='idle'\]\)\s+\.spotlight__base\s*\{[^}]*opacity:\s*0/,
    )

    const fadeIn = ruleBody(flowCss, ".spotlight__layer[data-phase='in']")
    expect(fadeIn).toMatch(/opacity:\s*1/)
    expect(fadeIn).toMatch(/transition:\s*opacity 400ms/)

    const hold = ruleBody(flowCss, ".spotlight__layer[data-phase='hold']")
    expect(hold).toMatch(/opacity:\s*1/)

    const fadeOut = ruleBody(flowCss, ".spotlight__layer[data-phase='out']")
    expect(fadeOut).toMatch(/opacity:\s*0/)
    expect(fadeOut).toMatch(/transition:\s*opacity 600ms/)

    const reduced = mediaBlock(flowCss, '(prefers-reduced-motion: reduce)')
    expect(reduced).toMatch(/\.spotlight__layer\s*\{[^}]*display:\s*none/)
  })

  it('keeps the dark spotlight text readable on every stop of the warm light', () => {
    for (const background of ['#fff8ea', '#ffebcd', '#f4cb97']) {
      expectContrast('spotlight heading', '#1f1208', background, 4.5)
      expectContrast('spotlight eyebrow', '#3a2114', background, 4.5)
    }
  })

  it('lays out theme options as logo-plus-label rows at the 44px tap height', () => {
    const option = ruleBody(themeCss, '.theme-switcher__option')
    expect(option).toMatch(/display:\s*inline-flex/)
    expect(option).toMatch(/align-items:\s*center/)
    expect(option).toMatch(/min-height:\s*44px/)
    const logo = ruleBody(themeCss, '.theme-switcher__logo')
    expect(logo).toMatch(/flex:\s*none/)
    expect(logo).toMatch(/width:\s*16px/)
    expect(logo).toMatch(/height:\s*16px/)
    expect(themeCss).not.toContain('theme-switcher__emoji')
  })
})
