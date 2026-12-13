import { useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export interface CarouselCard {
  /** Stable slug, used as the React key. */
  id: string
  image: string
  alt: string
  /** Scheme name. Rendered for assistive tech, never inside the image. */
  label: string
  onSelect?: () => void
}

export interface SchemeCarouselProps {
  eyebrow: string
  heading: string
  cards: readonly CarouselCard[]
  previousLabel: string
  nextLabel: string
  /** Dot aria-label prefix, e.g. "Go to scheme" + " 3". */
  goToLabel: string
}

type CardSlot = 'active' | 'prev' | 'next' | 'far'

const MAX_DOTS = 6

function slotFor(index: number, active: number, total: number): CardSlot {
  if (total <= 1) {
    return 'active'
  }
  const offset = (index - active + total) % total
  if (offset === 0) {
    return 'active'
  }
  if (offset === 1) {
    return 'next'
  }
  if (offset === total - 1) {
    return 'prev'
  }
  return 'far'
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * Presentational, prop-driven card carousel. It knows nothing about the API or
 * routing, so the landing page and the results page can both reuse it.
 */
export function SchemeCarousel({
  eyebrow,
  heading,
  cards,
  previousLabel,
  nextLabel,
  goToLabel,
}: SchemeCarouselProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0)
  const total = cards.length
  const active = total === 0 ? 0 : activeIndex % total

  const goTo = (index: number) => {
    if (total === 0) {
      return
    }
    setActiveIndex(((index % total) + total) % total)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(active - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(active + 1)
    }
  }

  const showControls = total > 1
  const showDots = total >= 2 && total <= MAX_DOTS

  return (
    <div
      className="scheme-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={heading}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="scheme-carousel__header">
        <p className="scheme-carousel__eyebrow">{eyebrow}</p>
        <h2 className="scheme-carousel__heading">{heading}</h2>
      </div>

      <div className="scheme-carousel__wave scheme-carousel__wave--top" aria-hidden="true">
        <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z"
          />
        </svg>
      </div>

      <div className="scheme-carousel__stage">
        {cards.map((card, index) => {
          const slot = slotFor(index, active, total)
          const isActive = slot === 'active'
          const isNear = slot !== 'far'
          const media = (
            <img
              className="scheme-slide__image"
              src={card.image}
              alt={card.alt}
              loading={isNear ? 'eager' : 'lazy'}
              draggable={false}
            />
          )

          return (
            <figure
              key={card.id}
              className="scheme-slide"
              data-slot={slot}
              aria-hidden={isActive ? undefined : true}
              hidden={slot === 'far' ? true : undefined}
            >
              <div className="scheme-slide__frame">
                {isActive && card.onSelect ? (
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
              </div>
              <figcaption className="scheme-slide__label sr-only">
                {card.label}
              </figcaption>
            </figure>
          )
        })}
      </div>

      {showControls && (
        <div className="scheme-carousel__controls">
          <button
            type="button"
            className="scheme-carousel__arrow"
            aria-label={previousLabel}
            onClick={() => goTo(active - 1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <p className="scheme-carousel__counter" aria-live="polite">
            {`${pad(active + 1)} / ${pad(total)}`}
          </p>
          <button
            type="button"
            className="scheme-carousel__arrow"
            aria-label={nextLabel}
            onClick={() => goTo(active + 1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      {showDots && (
        <div className="scheme-carousel__dots">
          {cards.map((card, index) => (
            <button
              key={card.id}
              type="button"
              className="scheme-carousel__dot"
              aria-label={`${goToLabel} ${index + 1}`}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => goTo(index)}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      <div className="scheme-carousel__wave scheme-carousel__wave--bottom" aria-hidden="true">
        <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z"
          />
        </svg>
      </div>
    </div>
  )
}
