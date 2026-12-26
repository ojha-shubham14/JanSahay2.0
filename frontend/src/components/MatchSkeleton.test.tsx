import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MATCH_COPY } from '../pages/matchCopy'

import { MatchSkeleton, SKELETON_CARD_COUNT } from './MatchSkeleton'

describe('MatchSkeleton', () => {
  it('announces the searching message in a polite status', () => {
    render(<MatchSkeleton copy={MATCH_COPY} />)

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(MATCH_COPY.searchingMessage)
    expect(status).toHaveAttribute('aria-live', 'polite')
  })

  it('keeps the loading heading out of the accessibility tree', () => {
    render(<MatchSkeleton copy={MATCH_COPY} />)

    const heading = screen.getByText(MATCH_COPY.resultsHeading)
    expect(heading).toHaveAttribute('aria-hidden', 'true')
    expect(
      screen.queryByRole('heading', { name: MATCH_COPY.resultsHeading }),
    ).toBeNull()
  })

  it('renders scheme-shaped placeholder cards in the results grid', () => {
    const { container } = render(<MatchSkeleton copy={MATCH_COPY} />)

    expect(container.querySelector('.match-results--loading')).not.toBeNull()
    const section = container.querySelector('.match-group--matches')
    expect(section).not.toBeNull()
    const list = section?.querySelector('.match-group__list')
    expect(list).not.toBeNull()
    expect(list).toHaveAttribute('aria-hidden', 'true')

    const cards =
      section?.querySelectorAll<HTMLElement>('.match-skeleton__card') ?? []
    expect(cards).toHaveLength(SKELETON_CARD_COUNT)
    for (const card of cards) {
      expect(card.querySelector('.match-skeleton__image')).not.toBeNull()
      expect(card.querySelector('.match-skeleton__line--title')).not.toBeNull()
      expect(card.querySelector('.match-skeleton__line--status')).not.toBeNull()
      expect(card.querySelector('.match-skeleton__pill')).not.toBeNull()
    }
  })
})
