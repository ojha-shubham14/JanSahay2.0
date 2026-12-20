/**
 * Theme preference helper. Pure logic only: no JSX, no side effects on import.
 *
 * The preference is the only thing stored, and only under
 * "jansahay.theme" in localStorage, and only when the user picks a mode.
 * Answers and every other value stay out of browser storage.
 */

export type ThemePreference = 'light' | 'evening' | 'dark' | 'auto'

export type ResolvedTheme = 'light' | 'evening' | 'dark'

export const THEME_STORAGE_KEY = 'jansahay.theme'

/** Auto re-checks the local clock once a minute, so boundaries are on time. */
export const THEME_RECHECK_MS = 60_000

const THEME_PREFERENCES: readonly ThemePreference[] = [
  'light',
  'evening',
  'dark',
  'auto',
]

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'auto'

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

/** Blocked or unreadable storage falls back to "auto", never to an error. */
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

/**
 * Auto follows local time: 06:00-16:59 light, 17:00-19:59 evening,
 * 20:00-05:59 dark. Explicit choices ignore the clock.
 */
export function resolveTheme(
  preference: ThemePreference,
  now: Date = new Date(),
): ResolvedTheme {
  if (preference !== 'auto') {
    return preference
  }
  const hour = now.getHours()
  if (hour >= 6 && hour < 17) {
    return 'light'
  }
  if (hour >= 17 && hour < 20) {
    return 'evening'
  }
  return 'dark'
}

/**
 * Browsers only know light and dark for form controls and scrollbars, so the
 * evening palette declares itself dark while keeping data-theme="evening".
 */
export function colorSchemeFor(theme: ResolvedTheme): 'light' | 'dark' {
  return theme === 'light' ? 'light' : 'dark'
}
