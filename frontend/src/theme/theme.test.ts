import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_THEME_PREFERENCE,
  THEME_RECHECK_MS,
  THEME_STORAGE_KEY,
  isThemePreference,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
} from './theme'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('theme preference helpers', () => {
  it('accepts light, evening, dark and auto only', () => {
    expect(isThemePreference('light')).toBe(true)
    expect(isThemePreference('evening')).toBe(true)
    expect(isThemePreference('dark')).toBe(true)
    expect(isThemePreference('auto')).toBe(true)
    expect(isThemePreference('system')).toBe(false)
    expect(isThemePreference('')).toBe(false)
    expect(isThemePreference(null)).toBe(false)
  })

  it('uses auto as the default when nothing is stored', () => {
    expect(DEFAULT_THEME_PREFERENCE).toBe('auto')
    expect(readStoredTheme()).toBe('auto')
  })

  it('reads a valid stored preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'evening')

    expect(readStoredTheme()).toBe('evening')
  })

  it('falls back to auto for an unknown or legacy stored value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    expect(readStoredTheme()).toBe('auto')

    window.localStorage.setItem(THEME_STORAGE_KEY, 'system')
    expect(readStoredTheme()).toBe('auto')
  })

  it('writes only the theme preference key', () => {
    writeStoredTheme('light')

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('re-checks the clock every minute', () => {
    expect(THEME_RECHECK_MS).toBe(60_000)
  })

  it('keeps explicit themes regardless of the clock', () => {
    const noon = new Date(2026, 0, 1, 12, 0)
    const night = new Date(2026, 0, 1, 23, 0)

    expect(resolveTheme('light', night)).toBe('light')
    expect(resolveTheme('evening', noon)).toBe('evening')
    expect(resolveTheme('dark', noon)).toBe('dark')
  })

  it.each([
    [5, 59, 'dark'],
    [6, 0, 'light'],
    [16, 59, 'light'],
    [17, 0, 'evening'],
    [19, 59, 'evening'],
    [20, 0, 'dark'],
    [23, 59, 'dark'],
    [0, 0, 'dark'],
  ] as const)(
    'resolves auto at local %i:%i to %s',
    (hour, minute, expected) => {
      expect(resolveTheme('auto', new Date(2026, 0, 1, hour, minute))).toBe(
        expected,
      )
    },
  )

  it('never throws when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    expect(readStoredTheme()).toBe('auto')
    expect(() => {
      writeStoredTheme('dark')
    }).not.toThrow()
  })
})
