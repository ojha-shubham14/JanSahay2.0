import { createRef } from 'react'

import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult } from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'

import { MatchResults } from './MatchResults'

const RING_MS = 5000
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
      answeredCodes={[]}
      unansweredCodes={[]}
      headingRef={createRef<HTMLHeadingElement>()}
      onChangeAnswers={() => undefined}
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

function matchesSection(): HTMLElement {
  return screen.getByRole('region', {
    name: MATCH_COPY.outcomeGroups.matches,
  })
}

function matchCards(): HTMLElement[] {
  return within(matchesSection()).getAllByRole('article')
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
  it('puts matched cards on the ring with --i and --n custom properties', () => {
    const { container } = renderResults(responseWithMatches(3))

    const cards = matchCards()
    expect(cards).toHaveLength(3)
    expect(root(container)).toHaveClass('match-results--ring')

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
      expect(card).toHaveClass('match-card--settling')
    })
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

  it('settles when focus enters a card', () => {
    const { container } = renderResults(responseWithMatches(3))

    const link = within(matchCards()[0]).getByRole('link', {
      name: 'Matched Program 1',
    })
    act(() => {
      link.focus()
    })

    expect(root(container)).toHaveClass('match-results--settling')
  })

  it('settles after 5000ms and finishes when the settle animation ends', () => {
    const { container } = renderResults(responseWithMatches(3))

    settleByTimer()
    expect(root(container)).toHaveClass('match-results--settling')

    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(root(container)).toHaveClass('match-results--settling')

    act(() => {
      fireEvent.animationEnd(matchCards()[2])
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

  it('finishes when the last card reports animationend before the fallback', () => {
    const { container } = renderResults(responseWithMatches(2))

    settleByTimer()
    const lastCard = matchCards()[1]
    act(() => {
      fireEvent.animationEnd(lastCard)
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

  it('shows the no-match message immediately when there are no matches', () => {
    const { container } = renderResults(responseWithoutMatches())

    expect(screen.getByText(MATCH_COPY.noMatches)).toBeInTheDocument()
    expect(root(container)).toHaveClass('match-results--done')
    expect(root(container)).not.toHaveClass('match-results--ring')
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
    })

    settleByTimer()
    finishByFallback()

    expect(root(container)).toHaveClass('match-results--done')
    cards.slice(6).forEach((card) => {
      expect(card).toHaveClass('match-card--extra-in')
    })
  })

  it('does not build a ring when reduced motion is requested', () => {
    stubReducedMotion(true)
    const { container } = renderResults(responseWithMatches(3))

    expect(root(container)).toHaveClass('match-results--reduced')
    expect(root(container)).toHaveClass('match-results--done')
    expect(root(container)).not.toHaveClass('match-results--ring')

    matchCards().forEach((card) => {
      expect(card).not.toHaveClass('match-card--ring')
      expect(card).toHaveClass('match-card--fade')
    })
  })
})
