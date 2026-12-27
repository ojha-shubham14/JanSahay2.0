/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { THEME_STORAGE_KEY } from './theme'

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? ''

function runPrepaintScript() {
  // The inline script only touches window/document, which jsdom provides.
  new Function(inlineScript)()
}

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
})

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
})

describe('index.html theme pre-paint script', () => {
  it('exists inline so it runs before the module bundle', () => {
    expect(inlineScript).toContain('data-theme')
    expect(inlineScript).toContain('colorScheme')
  })

  it.each([
    ['light', 'light', 'light'],
    ['evening', 'evening', 'dark'],
    ['dark', 'dark', 'dark'],
  ] as const)(
    'honours the stored %s choice before first paint',
    (stored, expectedTheme, expectedColorScheme) => {
      window.localStorage.setItem(THEME_STORAGE_KEY, stored)

      runPrepaintScript()

      expect(document.documentElement.dataset.theme).toBe(expectedTheme)
      expect(document.documentElement.style.colorScheme).toBe(
        expectedColorScheme,
      )
    },
  )

  it('uses dark when nothing is stored', () => {
    runPrepaintScript()

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('treats a legacy, unknown or removed auto value as dark', () => {
    for (const stored of ['system', 'sepia', 'auto']) {
      window.localStorage.setItem(THEME_STORAGE_KEY, stored)

      runPrepaintScript()

      expect(document.documentElement.dataset.theme).toBe('dark')
      expect(document.documentElement.style.colorScheme).toBe('dark')
    }
  })
})
