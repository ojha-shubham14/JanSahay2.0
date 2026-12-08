/**
 * The languages the UI can be shown in. English is the default.
 *
 * Only the chosen code is stored, and only in sessionStorage. No answers,
 * questions or results are ever stored.
 */
export const LANGUAGE_CODES = ['en', 'hi', 'kn', 'ta', 'te'] as const

export type LanguageCode = (typeof LANGUAGE_CODES)[number]

export const DEFAULT_LANGUAGE: LanguageCode = 'en'

export function isLanguageCode(value: string): value is LanguageCode {
  return (LANGUAGE_CODES as readonly string[]).includes(value)
}
