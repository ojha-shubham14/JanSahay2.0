/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
  vi.useRealTimers()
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
    [5, 30, 'dark', 'dark'],
    [6, 0, 'light', 'light'],
    [16, 59, 'light', 'light'],
    [17, 0, 'evening', 'dark'],
    [19, 59, 'evening', 'dark'],
    [20, 0, 'dark', 'dark'],
  ] as const)(
    'resolves auto at %i:%i before first paint',
    (hour, minute, expectedTheme, expectedColorScheme) => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 0, 1, hour, minute))

      runPrepaintScript()

      expect(document.documentElement.dataset.theme).toBe(expectedTheme)
      expect(document.documentElement.style.colorScheme).toBe(
        expectedColorScheme,
      )
    },
  )

  it('honours a stored manual choice at any hour', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 1, 12, 0))
    window.localStorage.setItem(THEME_STORAGE_KEY, 'evening')

    runPrepaintScript()

    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('treats a legacy or unknown stored value as auto', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 1, 21, 0))
    window.localStorage.setItem(THEME_STORAGE_KEY, 'system')

    runPrepaintScript()

    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
