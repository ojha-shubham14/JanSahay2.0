import type { MatchCopy } from '../pages/matchCopy'

/** Placeholder cards shown while the match request is in flight. */
export const SKELETON_CARD_COUNT = 3

interface MatchSkeletonProps {
  copy: MatchCopy
}

/**
 * In-place loading state for results. The placeholder cards use the same
 * grid and card geometry as the real scheme cards, so the handoff never
 * shifts the layout. Only the loading message is announced to assistive
 * technology; the heading and placeholders stay out of the accessibility
 * tree until the real results replace them.
 */
export function MatchSkeleton({ copy }: MatchSkeletonProps) {
  return (
    <div className="match-results match-results--loading match-skeleton">
      <p className="match-skeleton__status" role="status" aria-live="polite">
        {copy.searchingMessage}
      </p>
      <h2
        className="match-results__heading match-skeleton__heading"
        aria-hidden="true"
      >
        {copy.resultsHeading}
      </h2>
      <section
        className="match-group match-group--matches match-skeleton__group"
        aria-hidden="true"
      >
        <ul className="match-group__list" aria-hidden="true">
          {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
            <li key={index} className="match-group__item">
              <div className="match-skeleton__card">
                <span className="match-skeleton__image" />
                <span className="match-skeleton__line match-skeleton__line--title" />
                <span className="match-skeleton__line match-skeleton__line--status" />
                <span className="match-skeleton__pill" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
