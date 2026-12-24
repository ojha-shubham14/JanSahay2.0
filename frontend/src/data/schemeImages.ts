/**
 * Artwork registry for scheme images.
 *
 * All nine cleaned artwork files are listed. They carry no burned-in scheme
 * name, so every entry declares `hasBurnedInName: false` and gets the visible
 * on-page label. PMFBY has a guide slug but no approved artwork yet, and
 * `Top Class Education Scheme for SC Students` has neither. Both fall back to
 * the placeholder image.
 *
 * The five featured entries keep their 1-5 landing order; the other four are
 * registered for lookup only and stay out of the landing marquee.
 *
 * Programs are seeded by name, so the map below is the bridge between an API
 * `program_name` and a slug or image file.
 */

import fallbackImage from '../assets/schemes/fallback.svg'
import centralSectorScholarshipImage from '../assets/schemes/central-sector-scholarship.webp'
import kisanCreditCardImage from '../assets/schemes/kisan-credit-card.webp'
import krishiBhagyaImage from '../assets/schemes/krishi-bhagya.webp'
import pmKisanImage from '../assets/schemes/pm-kisan.webp'
import pmMudraYojanaImage from '../assets/schemes/pm-mudra-yojana.webp'
import pmSvanidhiImage from '../assets/schemes/pm-svanidhi.webp'
import pmVidyalaxmiImage from '../assets/schemes/pm-vidyalaxmi.webp'
import pmVishwakarmaImage from '../assets/schemes/pm-vishwakarma.webp'
import pmYasasviImage from '../assets/schemes/pm-yasasvi.webp'

export interface SchemeImageEntry {
  image: string
  /** 1-based display order on the landing page. */
  featured?: number
  /**
   * True when the image already shows the scheme name. Required so every new
   * artwork file states this explicitly instead of silently doubling a label.
   */
  hasBurnedInName: boolean
}

export interface FeaturedSchemeImage {
  slug: string
  image: string
  featured: number
  hasBurnedInName: boolean
}

/** Exact seeded program name -> slug. */
export const SCHEME_SLUG_BY_NAME: Record<string, string> = {
  'PM-KISAN': 'pm-kisan',
  'Pradhan Mantri MUDRA Yojana': 'pm-mudra-yojana',
  'PM-Vidyalaxmi': 'pm-vidyalaxmi',
  'PM SVANidhi': 'pm-svanidhi',
  'PM Vishwakarma': 'pm-vishwakarma',
  'Krishi Bhagya Yojane': 'krishi-bhagya',
  'Kisan Credit Card (KCC)': 'kisan-credit-card',
  'Central Sector Scheme of Scholarship for College and University Students':
    'central-sector-scholarship',
  'PM YASASVI Central Sector Scheme of Top Class Education in College for OBC, EBC and DNT Students':
    'pm-yasasvi',
  'PMFBY': 'pmfby',
}

export const SCHEME_IMAGES: Record<string, SchemeImageEntry> = {
  'pm-kisan': { image: pmKisanImage, featured: 1, hasBurnedInName: false },
  'pm-mudra-yojana': {
    image: pmMudraYojanaImage,
    featured: 2,
    hasBurnedInName: false,
  },
  'pm-vidyalaxmi': {
    image: pmVidyalaxmiImage,
    featured: 3,
    hasBurnedInName: false,
  },
  'pm-svanidhi': {
    image: pmSvanidhiImage,
    featured: 4,
    hasBurnedInName: false,
  },
  'pm-vishwakarma': {
    image: pmVishwakarmaImage,
    featured: 5,
    hasBurnedInName: false,
  },
  'krishi-bhagya': {
    image: krishiBhagyaImage,
    hasBurnedInName: false,
  },
  'kisan-credit-card': {
    image: kisanCreditCardImage,
    hasBurnedInName: false,
  },
  'central-sector-scholarship': {
    image: centralSectorScholarshipImage,
    hasBurnedInName: false,
  },
  'pm-yasasvi': {
    image: pmYasasviImage,
    hasBurnedInName: false,
  },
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
        : [
            {
              slug,
              image: entry.image,
              featured: entry.featured,
              hasBurnedInName: entry.hasBurnedInName,
            },
          ],
    )
    .sort((a, b) => a.featured - b.featured)
}
