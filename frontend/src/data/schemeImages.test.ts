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

const NEW_SLUGS = [
  'krishi-bhagya',
  'kisan-credit-card',
  'central-sector-scholarship',
  'pm-yasasvi',
]

const ALL_SLUGS = [...FEATURED_SLUGS, ...NEW_SLUGS]

/** Exact seeded program names from backend/scripts/seed.py. */
const SEEDED_NAME_BY_SLUG: Record<string, string> = {
  'pm-kisan': 'PM-KISAN',
  'pm-mudra-yojana': 'Pradhan Mantri MUDRA Yojana',
  'pm-vidyalaxmi': 'PM-Vidyalaxmi',
  'pm-svanidhi': 'PM SVANidhi',
  'pm-vishwakarma': 'PM Vishwakarma',
  'krishi-bhagya': 'Krishi Bhagya Yojane',
  'kisan-credit-card': 'Kisan Credit Card (KCC)',
  'central-sector-scholarship':
    'Central Sector Scheme of Scholarship for College and University Students',
  'pm-yasasvi':
    'PM YASASVI Central Sector Scheme of Top Class Education in College for OBC, EBC and DNT Students',
}

describe('schemeImages', () => {
  it('resolves every registered seeded name to its image', () => {
    for (const slug of ALL_SLUGS) {
      const name = SEEDED_NAME_BY_SLUG[slug] as string
      expect(SCHEME_SLUG_BY_NAME[name]).toBe(slug)
      expect(getSchemeImage(name)).not.toBe(FALLBACK_SCHEME_IMAGE)
      expect(getSchemeImage(name)).toContain(slug)
    }
  })

  it('registers a concrete image for every slug', () => {
    for (const slug of ALL_SLUGS) {
      const entry = SCHEME_IMAGES[slug]
      expect(entry).toBeDefined()
      expect(entry?.image.trim()).not.toBe('')
      expect(entry?.image).toContain(slug)
    }
  })

  it('returns the fallback for unknown and unregistered schemes', () => {
    expect(getSchemeImage('Not a real scheme')).toBe(FALLBACK_SCHEME_IMAGE)
    expect(getSchemeImage('')).toBe(FALLBACK_SCHEME_IMAGE)

    // PMFBY has a guide slug but no approved artwork yet.
    expect(SCHEME_SLUG_BY_NAME['PMFBY']).toBe('pmfby')
    expect(SCHEME_IMAGES['pmfby']).toBeUndefined()
    expect(getSchemeImage('PMFBY')).toBe(FALLBACK_SCHEME_IMAGE)

    // This seeded scheme has no slug or approved artwork yet.
    expect(getSchemeImage('Top Class Education Scheme for SC Students')).toBe(
      FALLBACK_SCHEME_IMAGE,
    )
    expect(
      SCHEME_SLUG_BY_NAME['Top Class Education Scheme for SC Students'],
    ).toBeUndefined()
  })

  it('lists featured images in order 1 to 5', () => {
    const featured = getFeaturedSchemeImages()

    expect(featured.map((entry) => entry.featured)).toEqual([1, 2, 3, 4, 5])
    expect(featured.map((entry) => entry.slug)).toEqual(FEATURED_SLUGS)
    for (const entry of featured) {
      expect(entry.image.trim()).not.toBe('')
    }
  })

  it('keeps the new cleaned artwork out of the landing marquee', () => {
    for (const slug of NEW_SLUGS) {
      expect(SCHEME_IMAGES[slug]?.featured).toBeUndefined()
    }
    expect(
      getFeaturedSchemeImages().some((entry) =>
        NEW_SLUGS.includes(entry.slug),
      ),
    ).toBe(false)
  })

  it('keeps the image registry limited to the nine cleaned artwork files', () => {
    expect(Object.keys(SCHEME_IMAGES).sort()).toEqual([...ALL_SLUGS].sort())
    expect(Object.values(SCHEME_SLUG_BY_NAME).sort()).toEqual(
      [...ALL_SLUGS, 'pmfby'].sort(),
    )
  })

  it('declares that no cleaned image has the scheme name burned in', () => {
    for (const entry of Object.values(SCHEME_IMAGES)) {
      expect(entry.hasBurnedInName).toBe(false)
    }
    for (const entry of getFeaturedSchemeImages()) {
      expect(entry.hasBurnedInName).toBe(false)
    }
  })

  it('has a concrete fallback image', () => {
    expect(FALLBACK_SCHEME_IMAGE.trim()).not.toBe('')
  })
})
