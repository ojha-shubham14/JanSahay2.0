import type { ReactElement } from 'react'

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
  /** Kept until the landing-page wiring commit removes the unused controls. */
  previousLabel: string
  nextLabel: string
  goToLabel: string
  dragLabel?: string
}

/** The nine scheme images are all 480x640 until higher-res files land. */
const SCHEME_IMAGE_WIDTH = 480
const SCHEME_IMAGE_HEIGHT = 640
/** The row shows three cards at desktop; the rest load on demand. */
const EAGER_IMAGE_COUNT = 3

/**
 * Presentational, prop-driven scheme row. It knows nothing about the API or
 * routing, so the landing page can reuse it. The marquee motion is added on
 * top of this static row; nothing here reads the page layout or runs a timer.
 */
export function SchemeCarousel({
  eyebrow,
  heading,
  cards,
}: SchemeCarouselProps): ReactElement {
  return (
    <div
      className="scheme-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={heading}
    >
      <div className="scheme-carousel__inner">
        <div className="scheme-carousel__header">
          <p className="scheme-carousel__eyebrow">{eyebrow}</p>
          <h2 className="scheme-carousel__heading">{heading}</h2>
        </div>

        <div className="scheme-carousel__stage">
          <div className="scheme-carousel__viewport">
            <div className="scheme-carousel__track">
              {cards.map((card, index) => {
                const media = (
                  <img
                    className="scheme-slide__image"
                    src={card.image}
                    alt={card.alt}
                    width={SCHEME_IMAGE_WIDTH}
                    height={SCHEME_IMAGE_HEIGHT}
                    loading={index < EAGER_IMAGE_COUNT ? 'eager' : 'lazy'}
                    draggable={false}
                  />
                )

                return (
                  <figure key={card.id} className="scheme-slide">
                    <div className="scheme-slide__frame">
                      {card.onSelect ? (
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
