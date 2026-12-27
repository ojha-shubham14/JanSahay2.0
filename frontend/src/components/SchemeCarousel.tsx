import { useEffect, useId, useState, type ReactElement } from 'react'

import { Link } from './Link'
import { SpotlightHeading } from './SpotlightHeading'

export interface CarouselCard {
  /** Stable slug, used as the React key. */
  id: string
  image: string
  alt: string
  /** Scheme name. Rendered as the card's accessible name. */
  label: string
  /**
   * True when the artwork already shows the scheme name. Absent or false
   * renders the visible overlay label; true suppresses it.
   */
  hasBurnedInName?: boolean
  onSelect?: () => void
  /** Internal scheme route for the card's Explore more link. */
  to?: string
  /** Localized Explore more label. Required with `to` to show the CTA. */
  ctaLabel?: string
}

export interface SchemeCarouselProps {
  /** Resting section heading; the eyebrow and heading reveal on spotlight. */
  restingHeading: string
  eyebrow: string
  heading: string
  cards: readonly CarouselCard[]
}

/** The nine scheme images are all 480x640 until higher-res files land. */
const SCHEME_IMAGE_WIDTH = 480
const SCHEME_IMAGE_HEIGHT = 640
/** The row shows three cards at desktop; the rest load on demand. */
const EAGER_IMAGE_COUNT = 3
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function readReducedMotion(): boolean {
  // jsdom and very old browsers may not provide matchMedia. Treat that as
  // full motion so the component never crashes on mount.
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** True when the user asked the OS to reduce motion, kept live via a listener. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(readReducedMotion)

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }

    const media = window.matchMedia(REDUCED_MOTION_QUERY)
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    }

    // Safari < 14 only offers the deprecated listener API.
    media.addListener(onChange)
    return () => media.removeListener(onChange)
  }, [])

  return reduced
}

/**
 * Presentational, prop-driven scheme marquee. It knows nothing about the API
 * or routing, so the landing page can reuse it.
 *
 * The track is animated in CSS; this component only decides how many card
 * sets to render. A single card stays static because a one-card set can be
 * narrower than the viewport.
 */
export function SchemeCarousel({
  restingHeading,
  eyebrow,
  heading,
  cards,
}: SchemeCarouselProps): ReactElement {
  const reducedMotion = useReducedMotion()
  // Seam requirement: one card set (cards x card width, including the card
  // padding) must be wider than the viewport. The keyframes reset at -50%,
  // which is exactly one full set; a narrower set would expose a gap at the
  // loop point. With one card the set cannot fill the viewport, so it stays
  // a static row.
  const shouldLoop = !reducedMotion && cards.length > 1
  const captionPrefix = useId()

  const renderCard = (
    card: CarouselCard,
    index: number,
    duplicate: boolean,
  ): ReactElement => {
    const interactive = Boolean(card.onSelect) && !duplicate
    const showVisibleLabel = !card.hasBurnedInName
    const captionId = `${captionPrefix}-${duplicate ? 'copy' : 'set'}-${card.id}`

    const media = (
      <img
        className="scheme-slide__image"
        src={card.image}
        alt={card.alt}
        width={SCHEME_IMAGE_WIDTH}
        height={SCHEME_IMAGE_HEIGHT}
        loading={
          !duplicate && index < EAGER_IMAGE_COUNT ? 'eager' : 'lazy'
        }
        draggable={false}
      />
    )

    return (
      <figure
        key={duplicate ? `${card.id}--duplicate` : card.id}
        className="scheme-slide"
        data-duplicate={duplicate ? 'true' : 'false'}
        // The duplicate set is decorative: hidden from assistive tech and
        // inert, so no tab stop lands on a copy and each scheme is exposed
        // exactly once.
        aria-hidden={duplicate || undefined}
        inert={duplicate || undefined}
        // Interactive cards are named by their button, never labelled twice.
        aria-labelledby={interactive ? undefined : captionId}
      >
        <div className="scheme-slide__frame">
          {interactive ? (
            <button
              type="button"
              className="scheme-slide__action"
              aria-label={card.label}
              onClick={card.onSelect}
            >
              {media}
            </button>
          ) : (
            media
          )}
          {showVisibleLabel ? (
            // Decoration only: the figure or button owns the accessible name,
            // so the scheme is never announced twice.
            <span
              className="scheme-slide__label scheme-slide__label--overlay"
              aria-hidden="true"
            >
              {card.label}
            </span>
          ) : null}
        </div>
        {card.to !== undefined &&
        card.ctaLabel !== undefined &&
        card.ctaLabel !== '' ? (
          duplicate ? (
            <span
              className="scheme-slide__cta scheme-slide__cta--static"
              aria-hidden="true"
            >
              {card.ctaLabel}
            </span>
          ) : (
            <Link to={card.to} className="scheme-slide__cta">
              {card.ctaLabel}
            </Link>
          )
        ) : null}
        {interactive ? null : (
          <figcaption
            id={captionId}
            className="scheme-slide__label sr-only"
          >
            {card.label}
          </figcaption>
        )}
      </figure>
    )
  }

  return (
    <div
      className="scheme-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={heading}
      data-motion={reducedMotion ? 'reduced' : 'full'}
      data-loop={shouldLoop ? 'true' : 'false'}
    >
      <div className="scheme-carousel__inner">
        <SpotlightHeading
          restingHeading={restingHeading}
          eyebrow={eyebrow}
          heading={heading}
        />

        <div className="scheme-carousel__stage">
          <div className="scheme-carousel__viewport">
            <div className="scheme-carousel__track">
              {cards.map((card, index) => renderCard(card, index, false))}
              {shouldLoop
                ? cards.map((card, index) => renderCard(card, index, true))
                : null}
            </div>
          </div>

          <div
            className="scheme-carousel__wave scheme-carousel__wave--top"
            aria-hidden="true"
          >
            <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
              <path d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z" />
            </svg>
          </div>

          <div
            className="scheme-carousel__wave scheme-carousel__wave--bottom"
            aria-hidden="true"
          >
            <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
              <path d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
