import { createContext, useContext } from 'react'

import { DICTIONARIES } from './dictionary'
import type { Dictionary } from './dictionary'
import { DEFAULT_LANGUAGE } from './types'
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

const FALLBACK_LANGUAGE: LanguageContextValue = {
  language: DEFAULT_LANGUAGE,
  hasLanguage: false,
  setLanguage: () => {},
  dict: DICTIONARIES[DEFAULT_LANGUAGE],
}

/**
 * Same value as useLanguage, but falls back to the default language when no
 * provider is above the component. The matching pages use this so they stay
 * renderable on their own; the app always renders them inside
 * LanguageProvider, so the fallback is only for isolated rendering.
 */
export function useLanguageOrDefault(): LanguageContextValue {
  return useContext(LanguageContext) ?? FALLBACK_LANGUAGE
}
