import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { DICTIONARIES } from './dictionary'
import { LanguageContext } from './languageContext'
import type { LanguageContextValue } from './languageContext'
import { DEFAULT_LANGUAGE, isLanguageCode } from './types'
import type { LanguageCode } from './types'

/**
 * The only storage this app uses. It holds the chosen language code and
 * nothing else: no answers, no questions, no results.
 */
const STORAGE_KEY = 'jansahay.lang'

function readStoredLanguage(): LanguageCode | null {
  try {
    const value = window.sessionStorage.getItem(STORAGE_KEY)
    return value !== null && isLanguageCode(value) ? value : null
  } catch {
    return null
  }
}

function writeStoredLanguage(code: LanguageCode): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, code)
  } catch {
    // Storage can be blocked; the UI still works for this page view.
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(
    () => readStoredLanguage() ?? DEFAULT_LANGUAGE,
  )
  const [hasLanguage, setHasLanguage] = useState<boolean>(
    () => readStoredLanguage() !== null,
  )

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code)
    setHasLanguage(true)
    writeStoredLanguage(code)
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      hasLanguage,
      setLanguage,
      dict: DICTIONARIES[language],
    }),
    [language, hasLanguage, setLanguage],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}
