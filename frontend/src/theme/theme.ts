/**
 * Theme preference helper. Pure logic only: no JSX, no side effects on import.
 *
 * The preference is the only thing stored, and only under
 * "jansahay.theme" in localStorage, and only when the user picks a mode.
 * Answers and every other value stay out of browser storage.
 */

export type ThemePreference = 'light' | 'dark' | 'system'

export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'jansahay.theme'

const THEME_PREFERENCES: readonly ThemePreference[] = [
  'light',
  'dark',
  'system',
]

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'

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

/** Blocked or unreadable storage falls back to "system", never to an error. */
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

/** "system" follows the live OS setting; the other two are explicit. */
export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'system') {
    return systemPrefersDark ? 'dark' : 'light'
  }
  return preference
}

/**
 * jsdom and some embedded browsers do not implement matchMedia, so this must
 * never assume the function exists.
 */
export function systemPrefersDark(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}
