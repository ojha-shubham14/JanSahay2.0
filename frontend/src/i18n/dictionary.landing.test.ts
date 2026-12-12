import { describe, expect, it } from 'vitest'

import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES } from './types'

const FEATURED_SLUGS = [
  'pm-kisan',
  'pm-mudra-yojana',
  'pm-vidyalaxmi',
  'pm-svanidhi',
  'pm-vishwakarma',
]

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

  it.each(LANGUAGE_CODES.filter((code) => code !== 'en'))(
    '%s translates the rotating words, carousel copy and alt text',
    (code) => {
      const landing = DICTIONARIES[code].landing

      expect(landing.typewriterPhrases).not.toEqual(ENGLISH.typewriterPhrases)
      for (const key of Object.keys(ENGLISH.carousel) as Array<
        keyof typeof ENGLISH.carousel
      >) {
        expect(landing.carousel[key]).not.toBe(ENGLISH.carousel[key])
      }
      for (const slug of FEATURED_SLUGS) {
        expect(landing.featured[slug]?.alt).not.toBe(
          ENGLISH.featured[slug]?.alt,
        )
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
