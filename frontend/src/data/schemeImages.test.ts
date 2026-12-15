import { describe, expect, it } from 'vitest'

import {
  FALLBACK_SCHEME_IMAGE,
  SCHEME_IMAGES,
  SCHEME_SLUG_BY_NAME,
  getFeaturedSchemeImages,
  getSchemeImage,
} from './schemeImages'

const FEATURED_SLUGS = [
  'pm-kisan',
  'pm-mudra-yojana',
  'pm-vidyalaxmi',
  'pm-svanidhi',
  'pm-vishwakarma',
]

describe('schemeImages', () => {
  it('resolves every featured seeded name to an image', () => {
    for (const name of [
      'PM-KISAN',
      'Pradhan Mantri MUDRA Yojana',
      'PM-Vidyalaxmi',
      'PM SVANidhi',
      'PM Vishwakarma',
    ]) {
      expect(getSchemeImage(name)).not.toBe(FALLBACK_SCHEME_IMAGE)
      expect(getSchemeImage(name)).toContain(
        SCHEME_SLUG_BY_NAME[name] as string,
      )
    }
  })

  it('returns the fallback for unknown and unverified schemes', () => {
    expect(getSchemeImage('Not a real scheme')).toBe(FALLBACK_SCHEME_IMAGE)
    expect(getSchemeImage('PMFBY')).toBe(FALLBACK_SCHEME_IMAGE)

    // Unverified artwork stays out of the registry.
    expect(getSchemeImage('Krishi Bhagya Yojane')).toBe(FALLBACK_SCHEME_IMAGE)
    expect(getSchemeImage('Kisan Credit Card (KCC)')).toBe(
      FALLBACK_SCHEME_IMAGE,
    )
  })

  it('lists featured images in order 1 to 5', () => {
    const featured = getFeaturedSchemeImages()

    expect(featured.map((entry) => entry.featured)).toEqual([1, 2, 3, 4, 5])
    expect(featured.map((entry) => entry.slug)).toEqual(FEATURED_SLUGS)
    for (const entry of featured) {
      expect(entry.image.trim()).not.toBe('')
    }
  })

  it('keeps the registry limited to the five approved artwork files', () => {
    expect(Object.keys(SCHEME_IMAGES).sort()).toEqual([...FEATURED_SLUGS].sort())
    expect(Object.values(SCHEME_SLUG_BY_NAME).sort()).toEqual(
      [...FEATURED_SLUGS].sort(),
    )
  })

  it('records whether each approved image has the scheme name burned in', () => {
    const featured = getFeaturedSchemeImages()

    for (const entry of featured) {
      expect(entry.hasBurnedInName).toBe(true)
    }
    for (const entry of Object.values(SCHEME_IMAGES)) {
      expect(typeof entry.hasBurnedInName).toBe('boolean')
    }
  })

  it('has a concrete fallback image', () => {
    expect(FALLBACK_SCHEME_IMAGE.trim()).not.toBe('')
  })
})
