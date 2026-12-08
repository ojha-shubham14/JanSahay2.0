import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'

import { readStoredTheme, resolveTheme, writeStoredTheme } from './theme'
import type { ThemePreference } from './theme'
import { ThemeContext } from './themeContext'
import type { ThemeContextValue } from './themeContext'

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)'

interface SystemThemeStore {
  subscribe: (onChange: () => void) => () => void
  getSnapshot: () => boolean
  getServerSnapshot: () => boolean
}

/** One cached MediaQueryList per provider instance; matchMedia may be absent. */
function createSystemThemeStore(): SystemThemeStore {
  let media: MediaQueryList | null = null

  function getMedia(): MediaQueryList | null {
    if (typeof window === 'undefined') {
      return null
    }
    if (typeof window.matchMedia !== 'function') {
      return null
    }
    if (media === null) {
      media = window.matchMedia(SYSTEM_DARK_QUERY)
    }
    return media
  }

  return {
    subscribe(onChange) {
      const query = getMedia()
      if (query === null) {
        return () => {}
      }
      query.addEventListener('change', onChange)
      return () => {
        query.removeEventListener('change', onChange)
      }
    },
    getSnapshot() {
      const query = getMedia()
      return query === null ? false : query.matches
    },
    getServerSnapshot() {
      return false
    },
  }
}

/**
 * Applies the theme to <html data-theme="..."> and keeps "system" live.
 * Reading storage here is fine; writing happens only inside setPreference,
 * which only a click reaches.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    readStoredTheme(),
  )
  const [systemTheme] = useState(createSystemThemeStore)
  const systemDark = useSyncExternalStore(
    systemTheme.subscribe,
    systemTheme.getSnapshot,
    systemTheme.getServerSnapshot,
  )

  const resolved = resolveTheme(preference, systemDark)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolved
    root.style.colorScheme = resolved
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
