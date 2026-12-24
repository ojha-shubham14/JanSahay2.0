import { createRef } from 'react'

import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult } from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'
import {
  resetProgrammaticScroll,
  scrollToInstant,
} from '../hooks/scrollPolicy'

import { MatchResults } from './MatchResults'

const RING_MS = 5000
const FADE_MS = 200
const SETTLE_FALLBACK_MS = 900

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

function renderResults(response: MatchResponse) {
  return render(
    <MatchResults
      response={response}
      questions={[]}
      unansweredCodes={[]}
      headingRef={createRef<HTMLHeadingElement>()}
      copy={MATCH_COPY}
      language="en"
    />,
  )
}

function root(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>('.match-results')
  if (element === null) {
    throw new Error('results container not found')
  }
  return element
}

function stage(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>('.match-group__stage')
  if (element === null) {
    throw new Error('stage not found')
  }
  return element
}

function ring(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>('.match-group__ring')
  if (element === null) {
    throw new Error('ring not found')
  }
  return element
}

function matchesSection(): HTMLElement {
  return screen.getByRole('region', {
    name: MATCH_COPY.outcomeGroups.matches,
  })
}

function matchCards(): HTMLElement[] {
  return within(matchesSection()).getAllByRole('article')
}

function matchesList(container: HTMLElement): HTMLElement {
  const element = ring(container).querySelector<HTMLElement>(
    '.match-group__list',
  )
  if (element === null) {
    throw new Error('matches list not found')
  }
  return element
}

function settleByTimer(): void {
  act(() => {
    vi.advanceTimersByTime(RING_MS)
  })
}

function finishByFallback(): void {
  act(() => {
    vi.advanceTimersByTime(SETTLE_FALLBACK_MS)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  resetProgrammaticScroll()
  stubReducedMotion(false)
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    writable: true,
    value: 0,
  })
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchResults ring intro', () => {
  it('places matched cards on a ring with --i, --n and --ring-radius', () => {
    const { container } = renderResults(responseWithMatches(3))

    const cards = matchCards()
    expect(cards).toHaveLength(3)
    expect(root(container)).toHaveClass('match-results--ring')
    expect(stage(container)).toHaveClass('match-group__stage--active')
    expect(ring(container)).toHaveClass('match-group__ring--active')
    expect(ring(container).style.getPropertyValue('--ring-radius')).not.toBe(
      '',
    )

    cards.forEach((card, index) => {
      expect(card).toHaveClass('match-card--ring')
      expect(card.style.getPropertyValue('--i')).toBe(String(index))
      expect(card.style.getPropertyValue('--n')).toBe('3')
    })
  })

  it('settles on a scroll of more than 40px', () => {
    const { container } = renderResults(responseWithMatches(3))

    act(() => {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        writable: true,
        value: 120,
      })
      fireEvent.scroll(window)
    })

    expect(root(container)).toHaveClass('match-results--settling')
    matchCards().forEach((card) => {
      expect(card).toHaveClass('match-card--ring')
    })
  })

  it('does not settle the ring for a programmatic scroll', () => {
    const scrollTo = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => {})
    const { container } = renderResults(responseWithMatches(3))

    act(() => {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        writable: true,
        value: 120,
      })
      scrollToInstant(120)
      fireEvent.scroll(window)
    })

    expect(scrollTo).toHaveBeenCalledWith(0, 120)
    expect(root(container)).toHaveClass('match-results--ring')
    expect(root(container)).not.toHaveClass('match-results--settling')

    // A real user scroll to a different position still settles the ring.
    act(() => {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        writable: true,
        value: 200,
      })
      fireEvent.scroll(window)
    })

    expect(root(container)).toHaveClass('match-results--settling')
  })

  it('settles on pointerdown', () => {
    const { container } = renderResults(responseWithMatches(3))

    act(() => {
      fireEvent.pointerDown(document.body)
    })

    expect(root(container)).toHaveClass('match-results--settling')
  })

  it('settles on keydown', () => {
    const { container } = renderResults(responseWithMatches(3))

    act(() => {
      fireEvent.keyDown(document.body, { key: 'ArrowDown' })
    })

    expect(root(container)).toHaveClass('match-results--settling')
  })

  it('keeps Explore more disabled and out of the tab order until the ring intro finishes', () => {
    const { container } = renderResults(responseWithMatches(3))

    const explores = matchCards().map((card) =>
      within(card).getByRole('link', { name: MATCH_COPY.exploreMore }),
    )
    for (const explore of explores) {
      expect(explore).toHaveAttribute('aria-disabled', 'true')
      expect(explore).toHaveAttribute('tabindex', '-1')
    }

    settleByTimer()
    for (const explore of explores) {
      expect(explore).toHaveAttribute('aria-disabled', 'true')
      expect(explore).toHaveAttribute('tabindex', '-1')
    }

    act(() => {
      fireEvent.transitionEnd(stage(container))
    })
    for (const explore of explores) {
      expect(explore).toHaveAttribute('aria-disabled', 'true')
      expect(explore).toHaveAttribute('tabindex', '-1')
    }

    act(() => {
      fireEvent.animationEnd(matchesList(container))
    })
    expect(root(container)).toHaveClass('match-results--done')
    for (const explore of explores) {
      expect(explore).not.toHaveAttribute('aria-disabled')
      expect(explore).not.toHaveAttribute('tabindex')
    }
  })

  it('settles the restored card and shows its status label without reactivating the ring', () => {
    const { container } = renderResults(responseWithMatches(2))

    settleByTimer()
    act(() => {
      fireEvent.transitionEnd(stage(container))
    })
    act(() => {
      fireEvent.animationEnd(matchesList(container))
    })

    const card = matchCards()[0]
    const explore = within(card).getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    expect(explore).not.toHaveAttribute('aria-disabled')
    expect(explore).toHaveAttribute('href', '/schemes/1')

    expect(card.querySelector('img')).not.toBeNull()
    expect(
      within(card).getByText(MATCH_COPY.status.potentiallyEligible),
    ).toBeVisible()
    expect(
      within(card).queryByText('Match with recorded draft rules'),
    ).not.toBeInTheDocument()
    expect(
      within(card).queryByText('Checked 1 recorded draft rule(s).'),
    ).not.toBeInTheDocument()
    expect(within(card).queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()
    expect(root(container)).toHaveClass('match-results--done')
    expect(root(container)).not.toHaveClass('match-results--ring')
    expect(stage(container)).not.toHaveClass('match-group__stage--active')
    expect(card).not.toHaveClass('match-card--ring')
  })

  it('pauses the ring at its current angle when settling', () => {
    const { container } = renderResults(responseWithMatches(3))

    settleByTimer()

    expect(root(container)).toHaveClass('match-results--settling')
    expect(ring(container)).toHaveClass('match-group__ring--paused')
  })

  it('removes the stage and ring classes after the stage fades out', () => {
    const { container } = renderResults(responseWithMatches(3))

    settleByTimer()
    act(() => {
      vi.advanceTimersByTime(FADE_MS)
    })

    expect(stage(container)).not.toHaveClass('match-group__stage--active')
    expect(ring(container)).not.toHaveClass('match-group__ring--active')
    expect(ring(container)).not.toHaveClass('match-group__ring--paused')
    expect(matchesList(container)).toHaveClass(
      'match-group__list--restoring',
    )
  })

  it('settles after 5000ms and finishes when the list fade ends', () => {
    const { container } = renderResults(responseWithMatches(3))

    settleByTimer()
    expect(root(container)).toHaveClass('match-results--settling')

    act(() => {
      fireEvent.transitionEnd(stage(container))
    })
    expect(root(container)).toHaveClass('match-results--settling')

    act(() => {
      fireEvent.animationEnd(matchesList(container))
    })
    expect(root(container)).toHaveClass('match-results--done')
    matchCards().forEach((card) => {
      expect(card).not.toHaveClass('match-card--ring')
      expect(card).not.toHaveClass('match-card--settling')
      expect(card).not.toHaveClass('match-card--extra')
    })
  })

  it('removes its listeners after settling', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    renderResults(responseWithMatches(3))

    settleByTimer()

    for (const eventName of ['scroll', 'pointerdown', 'keydown', 'focusin']) {
      expect(removeSpy).toHaveBeenCalledWith(
        eventName,
        expect.any(Function),
        expect.anything(),
      )
    }
  })

  it('removes its listeners and timers on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const clearSpy = vi.spyOn(window, 'clearTimeout')
    const { unmount } = renderResults(responseWithMatches(3))

    unmount()

    for (const eventName of ['scroll', 'pointerdown', 'keydown', 'focusin']) {
      expect(removeSpy).toHaveBeenCalledWith(
        eventName,
        expect.any(Function),
        expect.anything(),
      )
    }
    expect(clearSpy).toHaveBeenCalled()
  })

  it('finishes when the list reports animationend before the fallback', () => {
    const { container } = renderResults(responseWithMatches(2))

    settleByTimer()
    act(() => {
      fireEvent.transitionEnd(stage(container))
    })
    act(() => {
      fireEvent.animationEnd(matchesList(container))
    })

    expect(root(container)).toHaveClass('match-results--done')
  })

  it('falls back to finishing when no animation event arrives', () => {
    const { container } = renderResults(responseWithMatches(2))

    settleByTimer()
    expect(root(container)).toHaveClass('match-results--settling')

    finishByFallback()
    expect(root(container)).toHaveClass('match-results--done')
  })

  it('settles without a ring when there are no matched schemes', () => {
    const { container } = renderResults(responseWithoutMatches())

    expect(root(container)).toHaveClass('match-results--done')
    expect(root(container)).not.toHaveClass('match-results--ring')
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).not.toBeInTheDocument()
  })

  it('builds no stage or ring and keeps the unknown card when there are no matches', () => {
    const { container } = renderResults(responseWithoutMatches())

    expect(container.querySelector('.match-group__stage')).toBeNull()
    expect(container.querySelector('.match-group__ring')).toBeNull()
    expect(root(container)).toHaveClass('match-results--done')
    expect(
      screen.getByRole('region', { name: MATCH_COPY.outcomeGroups.unknown }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).not.toBeInTheDocument()
  })

  it('caps the ring at six cards and fades the rest in after settling', () => {
    const { container } = renderResults(responseWithMatches(8))

    const cards = matchCards()
    expect(cards).toHaveLength(8)

    const onRing = cards.filter((card) =>
      card.classList.contains('match-card--ring'),
    )
    const extra = cards.filter((card) =>
      card.classList.contains('match-card--extra'),
    )

    expect(onRing).toHaveLength(6)
    expect(extra).toHaveLength(2)
    onRing.forEach((card) => {
      expect(card.style.getPropertyValue('--n')).toBe('6')
    })
    extra.forEach((card) => {
      expect(card.style.getPropertyValue('--i')).toBe('')
      expect(card.style.getPropertyValue('--n')).toBe('')
    })
    extra.forEach((card) => {
      expect(stage(container).contains(card)).toBe(false)
    })

    settleByTimer()
    finishByFallback()

    expect(root(container)).toHaveClass('match-results--done')
    cards.slice(6).forEach((card) => {
      expect(card).toHaveClass('match-card--extra-in')
    })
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
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('.match-card'),
    )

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
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('.match-card'),
    )

    expect(cards).toHaveLength(14)
    expect(cards[7]?.style.getPropertyValue('--enter-index')).toBe('7')
    expect(cards[8]?.style.getPropertyValue('--enter-index')).toBe('8')
    expect(cards[13]?.style.getPropertyValue('--enter-index')).toBe('8')
  })

  it('does not build a ring when reduced motion is requested', () => {
    stubReducedMotion(true)
    const { container } = renderResults(responseWithMatches(3))

    expect(root(container)).toHaveClass('match-results--reduced')
    expect(root(container)).toHaveClass('match-results--done')
    expect(root(container)).not.toHaveClass('match-results--ring')
    expect(stage(container)).not.toHaveClass('match-group__stage--active')

    matchCards().forEach((card) => {
      expect(card).not.toHaveClass('match-card--ring')
      expect(card).toHaveClass('match-card--fade')
    })

    Array.from(
      container.querySelectorAll<HTMLElement>('.match-card'),
    ).forEach((card) => {
      expect(card).not.toHaveClass('match-card--enter')
      expect(card.style.getPropertyValue('--enter-index')).toBe('')
    })
  })
})
