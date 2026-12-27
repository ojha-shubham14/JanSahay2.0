import { createContext, useContext } from 'react'

import type { ResolvedTheme, ThemePreference } from './theme'

export interface ThemeContextValue {
  /** What the user picked: light, evening or dark. */
  preference: ThemePreference
  /** What is actually painted right now. */
  resolved: ResolvedTheme
  /**
   * Apply and remember a choice. Updates React state and the <html> theme
   * attributes synchronously, so it is safe to call inside the View
   * Transition update callback started by inkTransition.
   */
  applyTheme: (preference: ThemePreference) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (value === null) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return value
}
