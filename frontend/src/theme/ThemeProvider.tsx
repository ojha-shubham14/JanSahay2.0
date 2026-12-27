import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'

import {
  colorSchemeFor,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
} from './theme'
import type { ResolvedTheme, ThemePreference } from './theme'
import { ThemeContext } from './themeContext'
import type { ThemeContextValue } from './themeContext'

function paintTheme(theme: ResolvedTheme): void {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = colorSchemeFor(theme)
}

/**
 * Owns the chosen theme. Reading storage here is fine; writing happens only
 * inside applyTheme, which only a click reaches.
 *
 * applyTheme commits React state and <html data-theme> in the same flushSync
 * call, so a View Transition update callback sees the new DOM before it
 * returns. The initial preference is painted in the state initializer to
 * mirror the prepaint script in index.html.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => {
    const stored = readStoredTheme()
    paintTheme(resolveTheme(stored))
    return stored
  })

  const resolved = resolveTheme(preference)

  const applyTheme = useCallback((next: ThemePreference) => {
    const nextResolved = resolveTheme(next)
    flushSync(() => {
      setPreferenceState(next)
      paintTheme(nextResolved)
    })
    writeStoredTheme(next)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolved, applyTheme }),
    [preference, resolved, applyTheme],
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}
