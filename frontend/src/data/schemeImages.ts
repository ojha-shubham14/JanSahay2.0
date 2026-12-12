/**
 * Artwork registry for the landing carousel.
 *
 * Only the five approved artwork files are listed. `Krishi Bhagya Yojane`,
 * `Kisan Credit Card (KCC)`, the central sector scholarship and `PM YASASVI`
 * stay out until their artwork is verified free of claims and burned-in text.
 *
 * There is no backend slug: programs are seeded by name, so the map below is
 * the bridge between an API `program_name` and an image file.
 */

import fallbackImage from '../assets/schemes/fallback.svg'
import pmKisanImage from '../assets/schemes/pm-kisan.webp'
import pmMudraYojanaImage from '../assets/schemes/pm-mudra-yojana.webp'
import pmSvanidhiImage from '../assets/schemes/pm-svanidhi.webp'
import pmVidyalaxmiImage from '../assets/schemes/pm-vidyalaxmi.webp'
import pmVishwakarmaImage from '../assets/schemes/pm-vishwakarma.webp'

export interface SchemeImageEntry {
  image: string
  /** 1-based display order on the landing page. */
  featured?: number
}

export interface FeaturedSchemeImage {
  slug: string
  image: string
  featured: number
}

/** Exact seeded program name -> slug. */
export const SCHEME_SLUG_BY_NAME: Record<string, string> = {
  'PM-KISAN': 'pm-kisan',
  'Pradhan Mantri MUDRA Yojana': 'pm-mudra-yojana',
  'PM-Vidyalaxmi': 'pm-vidyalaxmi',
  'PM SVANidhi': 'pm-svanidhi',
  'PM Vishwakarma': 'pm-vishwakarma',
}

export const SCHEME_IMAGES: Record<string, SchemeImageEntry> = {
  'pm-kisan': { image: pmKisanImage, featured: 1 },
  'pm-mudra-yojana': { image: pmMudraYojanaImage, featured: 2 },
  'pm-vidyalaxmi': { image: pmVidyalaxmiImage, featured: 3 },
  'pm-svanidhi': { image: pmSvanidhiImage, featured: 4 },
  'pm-vishwakarma': { image: pmVishwakarmaImage, featured: 5 },
}

export const FALLBACK_SCHEME_IMAGE = fallbackImage

/**
 * Returns the image for a seeded program name, or the placeholder when the
 * scheme has no approved artwork yet.
 */
export function getSchemeImage(programName: string): string {
  const slug = SCHEME_SLUG_BY_NAME[programName]
  if (slug === undefined) {
    return FALLBACK_SCHEME_IMAGE
  }
  return SCHEME_IMAGES[slug]?.image ?? FALLBACK_SCHEME_IMAGE
}

/** Featured entries in display order, for the landing carousel. */
export function getFeaturedSchemeImages(): FeaturedSchemeImage[] {
  return Object.entries(SCHEME_IMAGES)
    .flatMap(([slug, entry]) =>
      entry.featured === undefined
        ? []
        : [{ slug, image: entry.image, featured: entry.featured }],
    )
    .sort((a, b) => a.featured - b.featured)
}
