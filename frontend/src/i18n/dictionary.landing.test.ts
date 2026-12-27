import { describe, expect, it } from 'vitest'

import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES, type LanguageCode } from './types'

const FEATURED_SLUGS = [
  'pm-kisan',
  'pm-mudra-yojana',
  'pm-vidyalaxmi',
  'pm-svanidhi',
  'pm-vishwakarma',
]

const GREEN_WORD_PATTERNS: Record<LanguageCode, RegExp> = {
  en: /\bgreen\b/i,
  hi: /हरी|हरा|हरे/,
  kn: /ಹಸಿರು/,
  ta: /பச்சை/,
  te: /పచ్చని|పచ్చ/,
}

const ENGLISH = DICTIONARIES.en.landing

describe('landing carousel copy', () => {
  it.each(LANGUAGE_CODES)('%s has non-empty carousel and typewriter copy', (code) => {
    const landing = DICTIONARIES[code].landing

    expect(landing.typewriterPhrases.length).toBeGreaterThan(0)
    for (const phrase of landing.typewriterPhrases) {
      expect(phrase.trim()).not.toBe('')
    }

    for (const value of Object.values(landing.carousel)) {
      expect(value.trim()).not.toBe('')
    }
  })

  it('uses the new resting heading copy and keeps the spotlight copy separate', () => {
    expect(ENGLISH.carousel.restingHeading).toBe('What you are looking for')
    expect(ENGLISH.carousel.eyebrow).toBe('Popular schemes')
    expect(ENGLISH.carousel.heading).toBe('Featured schemes')

    for (const code of LANGUAGE_CODES) {
      const copy = DICTIONARIES[code].landing.carousel
      expect(copy.restingHeading, code).not.toBe(copy.eyebrow)
      expect(copy.restingHeading, code).not.toBe(copy.heading)
    }
    for (const code of ['hi', 'kn', 'ta', 'te'] as const) {
      expect(
        DICTIONARIES[code].landing.carousel.restingHeading,
        `${code} resting heading should be localized`,
      ).not.toBe(ENGLISH.carousel.restingHeading)
    }
  })

  it.each(LANGUAGE_CODES)('%s has a label and alt text for every featured scheme', (code) => {
    const landing = DICTIONARIES[code].landing

    for (const slug of FEATURED_SLUGS) {
      const entry = landing.featured[slug]
      expect(entry, `${code} is missing ${slug}`).toBeDefined()
      if (entry === undefined) {
        continue
      }
      expect(entry.label.trim()).not.toBe('')
      expect(entry.alt.trim()).not.toBe('')
    }
  })

  it.each(LANGUAGE_CODES)(
    '%s featured alt text avoids colour references to green',
    (code) => {
      const featured = DICTIONARIES[code].landing.featured

      for (const slug of FEATURED_SLUGS) {
        expect(
          featured[slug]?.alt ?? '',
          `${code} ${slug} alt text`,
        ).not.toMatch(GREEN_WORD_PATTERNS[code])
      }
    },
  )

  it('keeps scheme names in English in every language', () => {
    // Scheme names are recorded data, so they are never translated.
    for (const code of LANGUAGE_CODES) {
      for (const slug of FEATURED_SLUGS) {
        expect(DICTIONARIES[code].landing.featured[slug]?.label).toBe(
          ENGLISH.featured[slug]?.label,
        )
      }
    }
  })
})
