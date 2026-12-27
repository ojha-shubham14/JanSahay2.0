import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_THEME_PREFERENCE,
  THEME_STORAGE_KEY,
  colorSchemeFor,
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
  it('accepts light, evening and dark only', () => {
    expect(isThemePreference('light')).toBe(true)
    expect(isThemePreference('evening')).toBe(true)
    expect(isThemePreference('dark')).toBe(true)
    expect(isThemePreference('auto')).toBe(false)
    expect(isThemePreference('system')).toBe(false)
    expect(isThemePreference('')).toBe(false)
    expect(isThemePreference(null)).toBe(false)
  })

  it('uses dark as the default when nothing is stored', () => {
    expect(DEFAULT_THEME_PREFERENCE).toBe('dark')
    expect(readStoredTheme()).toBe('dark')
  })

  it('reads a valid stored preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'evening')

    expect(readStoredTheme()).toBe('evening')
  })

  it('falls back to dark for an unknown, legacy or removed auto value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    expect(readStoredTheme()).toBe('dark')

    window.localStorage.setItem(THEME_STORAGE_KEY, 'system')
    expect(readStoredTheme()).toBe('dark')

    window.localStorage.setItem(THEME_STORAGE_KEY, 'auto')
    expect(readStoredTheme()).toBe('dark')
  })

  it('writes only the theme preference key', () => {
    writeStoredTheme('light')

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('resolves each explicit preference to its own palette', () => {
    expect(resolveTheme('light')).toBe('light')
    expect(resolveTheme('evening')).toBe('evening')
    expect(resolveTheme('dark')).toBe('dark')
  })

  it('declares evening as a dark color-scheme and light as light', () => {
    expect(colorSchemeFor('light')).toBe('light')
    expect(colorSchemeFor('evening')).toBe('dark')
    expect(colorSchemeFor('dark')).toBe('dark')
  })

  it('never throws when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    expect(readStoredTheme()).toBe('dark')
    expect(() => {
      writeStoredTheme('light')
    }).not.toThrow()
  })
})
