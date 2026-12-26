import { createRef } from 'react'

import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult } from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'

import { MatchResults } from './MatchResults'

function makeResult(
  overrides: Partial<MatchResult> &
    Pick<MatchResult, 'program_id' | 'program_name' | 'outcome'>,
): MatchResult {
  return {
    program_status: 'draft',
    outcome_label: 'Match with recorded draft rules',
    category: { id: 1, code: 'education', name: 'Education' },
    reason: 'Checked 1 recorded draft rule(s).',
    rules_checked: 1,
    rule_results: [],
    unanswered_question_codes: [],
    ...overrides,
  }
}

function matchResult(id: number): MatchResult {
  return makeResult({
    program_id: id,
    program_name: `Matched Program ${id}`,
    outcome: 'matches',
  })
}

function responseWithMatches(count: number): MatchResponse {
  return {
    disclaimer: 'Draft comparison only.',
    results: Array.from({ length: count }, (_, index) =>
      matchResult(index + 1),
    ),
  }
}

function responseWithoutMatches(): MatchResponse {
  return {
    disclaimer: 'Draft comparison only.',
    results: [
      makeResult({
        program_id: 99,
        program_name: 'Unknown Program',
        outcome: 'unknown',
      }),
    ],
  }
}

function stubReducedMotion(reduced: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

function renderResults(
  response: MatchResponse,
  options: { settled?: boolean } = {},
) {
  return render(
    <MatchResults
      response={response}
      questions={[]}
      unansweredCodes={[]}
      headingRef={createRef<HTMLHeadingElement>()}
      copy={MATCH_COPY}
      language="en"
      settled={options.settled}
    />,
  )
}

function cardsOf(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('.match-card'),
  )
}

beforeEach(() => {
  stubReducedMotion(false)
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchResults in-place cards', () => {
  it('renders matched cards directly in the results grid with no ring wrappers', () => {
    const { container } = renderResults(responseWithMatches(3))

    const matches = screen.getByRole('region', {
      name: MATCH_COPY.outcomeGroups.matches,
    })
    expect(matches).toHaveClass('match-group--matches')
    expect(container.querySelector('.match-group__stage')).toBeNull()
    expect(container.querySelector('.match-group__ring')).toBeNull()
    expect(within(matches).getAllByRole('article')).toHaveLength(3)

    const cards = cardsOf(container)
    expect(cards).toHaveLength(3)
    for (const card of cards) {
      expect(card).not.toHaveClass('match-card--ring')
      expect(card).not.toHaveClass('match-card--extra')
      expect(card).not.toHaveClass('match-card--fade')
      expect(card.style.getPropertyValue('--i')).toBe('')
      expect(card.style.getPropertyValue('--n')).toBe('')
    }
    expect(container.querySelector('.match-results')).not.toHaveClass(
      'match-results--ring',
    )
  })

  it('keeps the unknown card and builds no ring when there are no matches', () => {
    const { container } = renderResults(responseWithoutMatches())

    expect(container.querySelector('.match-group__stage')).toBeNull()
    expect(container.querySelector('.match-group__ring')).toBeNull()
    expect(
      screen.getByRole('region', { name: MATCH_COPY.outcomeGroups.unknown }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).not.toBeInTheDocument()
  })

  it('staggers every result card in order with a capped --enter-index', () => {
    const mixed: MatchResponse = {
      disclaimer: 'Draft comparison only.',
      results: [
        matchResult(1),
        matchResult(2),
        matchResult(3),
        makeResult({
          program_id: 4,
          program_name: 'Unknown Program',
          outcome: 'unknown',
        }),
        makeResult({
          program_id: 5,
          program_name: 'No Match Program',
          outcome: 'does_not_match',
        }),
      ],
    }
    const { container } = renderResults(mixed)
    const cards = cardsOf(container)

    expect(cards).toHaveLength(5)
    cards.slice(0, 4).forEach((card, index) => {
      expect(card).toHaveClass('match-card--enter')
      expect(card.style.getPropertyValue('--enter-index')).toBe(String(index))
    })
    // The hidden non-matching list waits to stagger until it is revealed.
    expect(cards[4]).not.toHaveClass('match-card--enter')
    expect(cards[4]?.style.getPropertyValue('--enter-index')).toBe('')

    fireEvent.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )
    expect(cards[4]).toHaveClass('match-card--enter')
    expect(cards[4]?.style.getPropertyValue('--enter-index')).toBe('0')
  })

  it('caps the whole stagger at about 600ms (8 steps plus the 220ms animation)', () => {
    const { container } = renderResults(responseWithMatches(14))
    const cards = cardsOf(container)

    expect(cards).toHaveLength(14)
    expect(cards[7]?.style.getPropertyValue('--enter-index')).toBe('7')
    expect(cards[8]?.style.getPropertyValue('--enter-index')).toBe('8')
    expect(cards[13]?.style.getPropertyValue('--enter-index')).toBe('8')
  })

  it('skips the entrance stagger when restored results are settled', () => {
    const { container } = renderResults(responseWithMatches(3), {
      settled: true,
    })

    const cards = cardsOf(container)
    expect(cards).toHaveLength(3)
    for (const card of cards) {
      expect(card).not.toHaveClass('match-card--enter')
      expect(card.style.getPropertyValue('--enter-index')).toBe('')
    }
  })

  it('skips the entrance stagger under reduced motion', () => {
    stubReducedMotion(true)
    const { container } = renderResults(responseWithMatches(3))

    expect(container.querySelector('.match-results')).toHaveClass(
      'match-results--reduced',
    )
    const cards = cardsOf(container)
    expect(cards).toHaveLength(3)
    for (const card of cards) {
      expect(card).not.toHaveClass('match-card--enter')
      expect(card.style.getPropertyValue('--enter-index')).toBe('')
    }
  })
})
