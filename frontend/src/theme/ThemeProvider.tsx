import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import {
  THEME_RECHECK_MS,
  colorSchemeFor,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
} from './theme'
import type { ThemePreference } from './theme'
import { ThemeContext } from './themeContext'
import type { ThemeContextValue } from './themeContext'

/**
 * Applies the theme to <html data-theme="..."> and re-checks the clock while
 * "auto" is selected. Reading storage here is fine; writing happens only
 * inside setPreference, which only a click reaches.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    readStoredTheme(),
  )
  // A counter is enough: each tick re-renders and resolveTheme reads a fresh
  // Date. No clock value is stored, so a stale time can never be reused.
  const [, setClockTick] = useState(0)

  useEffect(() => {
    if (preference !== 'auto') {
      return
    }
    const timer = window.setInterval(() => {
      setClockTick((tick) => tick + 1)
    }, THEME_RECHECK_MS)
    return () => {
      window.clearInterval(timer)
    }
  }, [preference])

  const resolved = resolveTheme(preference)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolved
    root.style.colorScheme = colorSchemeFor(resolved)
  }, [resolved])

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    writeStoredTheme(next)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}
