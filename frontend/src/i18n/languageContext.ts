import { createContext, useContext } from 'react'

import type { Dictionary } from './dictionary'
import type { LanguageCode } from './types'

export interface LanguageContextValue {
  language: LanguageCode
  /** True once a valid language code exists for this browser session. */
  hasLanguage: boolean
  setLanguage: (code: LanguageCode) => void
  dict: Dictionary
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext)
  if (value === null) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }
  return value
}
