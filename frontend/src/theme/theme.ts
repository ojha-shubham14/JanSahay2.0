/**
 * Theme preference helper. Pure logic only: no JSX, no side effects on import.
 *
 * The preference is the only thing stored, and only under
 * "jansahay.theme" in localStorage, and only when the user picks a mode.
 * Answers and every other value stay out of browser storage.
 *
 * The three explicit choices match the DOMVYBE themes: light, evening
 * (dusk) and dark. Dark is the default, as in the DOMVYBE brand rules.
 */

export type ThemePreference = 'light' | 'evening' | 'dark'

export type ResolvedTheme = ThemePreference

export const THEME_STORAGE_KEY = 'jansahay.theme'

const THEME_PREFERENCES: readonly ThemePreference[] = [
  'light',
  'evening',
  'dark',
]

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'dark'

export function isThemePreference(value: unknown): value is ThemePreference {
  return (
    typeof value === 'string' &&
    (THEME_PREFERENCES as readonly string[]).includes(value)
  )
}

/** localStorage access itself can throw when storage is blocked. */
function localStorageOrNull(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** Blocked or unreadable storage falls back to the default, never to an error. */
export function readStoredTheme(): ThemePreference {
  const store = localStorageOrNull()
  if (store === null) {
    return DEFAULT_THEME_PREFERENCE
  }
  try {
    const value = store.getItem(THEME_STORAGE_KEY)
    return isThemePreference(value) ? value : DEFAULT_THEME_PREFERENCE
  } catch {
    return DEFAULT_THEME_PREFERENCE
  }
}

/** A failed write must not break the page; the choice still applies now. */
export function writeStoredTheme(preference: ThemePreference): void {
  const store = localStorageOrNull()
  if (store === null) {
    return
  }
  try {
    store.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    // Storage can be blocked; the UI keeps working for this page view.
  }
}

/** Every preference names its own palette; no clock-based switching. */
export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference
}

/**
 * Browsers only know light and dark for form controls and scrollbars, so the
 * evening palette declares itself dark while keeping data-theme="evening".
 */
export function colorSchemeFor(theme: ResolvedTheme): 'light' | 'dark' {
  return theme === 'light' ? 'light' : 'dark'
}
