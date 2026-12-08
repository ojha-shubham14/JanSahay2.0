import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_THEME_PREFERENCE,
  THEME_STORAGE_KEY,
  isThemePreference,
  readStoredTheme,
  resolveTheme,
  systemPrefersDark,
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
  it('accepts only light, dark and system', () => {
    expect(isThemePreference('light')).toBe(true)
    expect(isThemePreference('dark')).toBe(true)
    expect(isThemePreference('system')).toBe(true)
    expect(isThemePreference('auto')).toBe(false)
    expect(isThemePreference('')).toBe(false)
    expect(isThemePreference(null)).toBe(false)
  })

  it('uses system as the default when nothing is stored', () => {
    expect(DEFAULT_THEME_PREFERENCE).toBe('system')
    expect(readStoredTheme()).toBe('system')
  })

  it('reads a valid stored preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')

    expect(readStoredTheme()).toBe('dark')
  })

  it('falls back to system for an unknown stored value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia')

    expect(readStoredTheme()).toBe('system')
  })

  it('writes only the theme preference key', () => {
    writeStoredTheme('light')

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('resolves system against the OS preference', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('light', true)).toBe('light')
  })

  it('treats a missing matchMedia as light', () => {
    vi.stubGlobal('matchMedia', undefined)

    expect(systemPrefersDark()).toBe(false)
  })

  it('follows matchMedia when it exists', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    )

    expect(systemPrefersDark()).toBe(true)
  })

  it('never throws when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    expect(readStoredTheme()).toBe('system')
    expect(() => {
      writeStoredTheme('dark')
    }).not.toThrow()
  })
})
