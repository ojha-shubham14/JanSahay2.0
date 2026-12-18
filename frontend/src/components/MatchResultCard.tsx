import type { CSSProperties } from 'react'

import type { MatchOutcome, MatchResult } from '../api/types'
import { getSchemeImage, SCHEME_SLUG_BY_NAME } from '../data/schemeImages'
import type { MatchCopy } from '../pages/matchCopy'

import { Link } from './Link'

export type RingCardPhase = 'ring' | 'settle' | 'restoring' | 'done'

export interface MatchResultRing {
  /** Position on the ring (0-based). */
  index: number
  /** How many cards are on the ring, used for the 360/n spacing. */
  total: number
  phase: RingCardPhase
  /** Cards past the ring cap fade in only after the intro settles. */
  extra: boolean
  reducedMotion: boolean
}

interface MatchResultCardProps {
  result: MatchResult
  copy: MatchCopy
  ring?: MatchResultRing
  /** Position in the staggered entrance; undefined when motion is off. */
  enterIndex?: number
}

interface OutcomeStatus {
  key: keyof MatchCopy['status']
  copyKey: string
  modifier: string
}

function schemeHref(result: MatchResult): string {
  const slug = SCHEME_SLUG_BY_NAME[result.program_name]
  if (typeof slug === 'string') {
    return `/schemes/${slug}`
  }
  return `/schemes/${result.program_id}`
}

/**
 * Map the API outcome to one of the three labels. Only `result.outcome` is
 * read; unknown or unrecognised values fall back to "More information
 * needed", never to an eligible label.
 */
function statusForOutcome(outcome: MatchOutcome): OutcomeStatus {
  switch (outcome) {
    case 'matches':
      return {
        key: 'potentiallyEligible',
        copyKey: 'match.status.potentiallyEligible',
        modifier: 'potentially-eligible',
      }
    case 'does_not_match':
      return {
        key: 'notEligible',
        copyKey: 'match.status.notEligible',
        modifier: 'not-eligible',
      }
    default:
      return {
        key: 'moreInformationNeeded',
        copyKey: 'match.status.moreInformationNeeded',
        modifier: 'more-information-needed',
      }
  }
}

function ringClassName(ring: MatchResultRing | undefined): string {
  if (ring === undefined) {
    return ''
  }
  if (ring.reducedMotion) {
    return ' match-card--fade'
  }
  if (ring.extra) {
    return ring.phase === 'done'
      ? ' match-card--extra-in'
      : ' match-card--extra'
  }
  if (ring.phase === 'ring' || ring.phase === 'settle') {
    return ' match-card--ring'
  }
  return ''
}

/**
 * Highest stagger step. 8 × 50ms delay plus the 220ms animation caps the
 * whole entrance at about 620ms.
 */
const MAX_ENTER_INDEX = 8

function cardStyle(
  ring: MatchResultRing | undefined,
  enterIndex: number | undefined,
): CSSProperties | undefined {
  const style: Record<string, string | number> = {}
  if (ring !== undefined && !ring.extra) {
    style['--i'] = ring.index
    style['--n'] = ring.total
  }
  if (enterIndex !== undefined) {
    style['--enter-index'] = Math.min(enterIndex, MAX_ENTER_INDEX)
  }
  return Object.keys(style).length > 0
    ? (style as CSSProperties)
    : undefined
}

export function MatchResultCard({
  result,
  copy,
  ring,
  enterIndex,
}: MatchResultCardProps) {
  const isMatched = result.outcome === 'matches'
  const href = schemeHref(result)
  const ctaDisabled = isMatched && ring !== undefined && ring.phase !== 'done'
  const status = statusForOutcome(result.outcome)
  const enterClass = enterIndex === undefined ? '' : ' match-card--enter'

  return (
    <article
      className={`match-card card-3d ${
        isMatched ? 'match-card--matched' : 'card-3d--interactive'
      }${ringClassName(ring)}${enterClass}`}
      style={cardStyle(ring, enterIndex)}
    >
      <img
        className="match-card__image"
        src={getSchemeImage(result.program_name)}
        alt=""
        width={300}
        height={400}
      />
      <header className="match-card__header">
        <h4 className="match-card__name">
          {isMatched ? (
            result.program_name
          ) : (
            <Link to={href} className="match-card__link">
              {result.program_name}
            </Link>
          )}
        </h4>
      </header>
      <p
        className={`match-card__status match-card__status--${status.modifier}`}
        data-copy-key={status.copyKey}
      >
        {copy.status[status.key]}
      </p>
      <div className="match-card__footer">
        <Link
          to={href}
          className="button match-card__explore"
          disabled={ctaDisabled}
        >
          {copy.exploreMore}
        </Link>
      </div>
    </article>
  )
}
