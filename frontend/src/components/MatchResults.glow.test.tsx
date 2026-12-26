import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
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

function responseWithMatches(count: number): MatchResponse {
  return {
    disclaimer: 'Draft comparison only.',
    results: Array.from({ length: count }, (_, index) =>
      makeResult({
        program_id: index + 1,
        program_name: `Matched Program ${index + 1}`,
        outcome: 'matches',
      }),
    ),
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
      headingRef={{ current: null }}
      copy={MATCH_COPY}
      language="en"
    />,
  )
}

function must<T>(value: T | null | undefined, label: string): T {
  if (value === null || value === undefined) {
    throw new Error(`Missing ${label}`)
  }
  return value
}

function mockRect(
  element: Element,
  left: number,
  top: number,
  width: number,
  height: number,
): void {
  const rect = {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect
  Object.defineProperty(element, 'getBoundingClientRect', {
    configurable: true,
    value: () => rect,
  })
}

function dispatchPointer(
  target: Element,
  type: 'pointermove' | 'pointerout',
  pointerType: string,
  relatedTarget?: EventTarget,
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    relatedTarget: relatedTarget ?? null,
  })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  fireEvent(target, event)
}

function layoutResults(container: HTMLElement) {
  const root = must(
    container.querySelector<HTMLElement>('.match-results'),
    'results root',
  )
  const cards = Array.from(
    container.querySelectorAll<HTMLElement>('.match-card'),
  )
  mockRect(root, 100, 50, 800, 1200)
  mockRect(must(cards[0], 'first card'), 120, 200, 352, 480)
  mockRect(must(cards[1], 'second card'), 480, 200, 352, 480)
  return { root, cards }
}

beforeEach(() => {
  stubReducedMotion(false)
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchResults spotlight glow', () => {
  it('moves the background spotlight to the hovered card and fades on leave', () => {
    const { container } = renderResults(responseWithMatches(2))
    const { root, cards } = layoutResults(container)
    const spotlight = must(
      root.querySelector<HTMLElement>('.match-results__spotlight'),
      'spotlight layer',
    )

    expect(spotlight).toHaveAttribute('aria-hidden', 'true')
    expect(root).not.toHaveAttribute('data-spotlight')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('0px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('0px')

    dispatchPointer(must(cards[0], 'first card'), 'pointermove', 'mouse')
    expect(root).toHaveAttribute('data-spotlight', 'active')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('196px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('390px')

    dispatchPointer(must(cards[1], 'second card'), 'pointermove', 'mouse')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('556px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('390px')

    dispatchPointer(
      must(cards[1], 'second card'),
      'pointerout',
      'mouse',
      document.body,
    )
    expect(root).not.toHaveAttribute('data-spotlight')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('556px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('390px')
  })

  it('follows keyboard focus between cards and clears when focus leaves', () => {
    const { container } = renderResults(responseWithMatches(2))
    const { root, cards } = layoutResults(container)
    const firstCard = must(cards[0], 'first card')
    const secondCard = must(cards[1], 'second card')
    const firstLink = within(firstCard).getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    const secondLink = within(secondCard).getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })

    act(() => {
      firstLink.focus()
    })
    expect(root).toHaveAttribute('data-spotlight', 'active')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('196px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('390px')

    act(() => {
      secondLink.focus()
    })
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('556px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('390px')

    // A passing pointer must not override the keyboard-focused card.
    dispatchPointer(firstCard, 'pointermove', 'mouse')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('196px')
    dispatchPointer(secondCard, 'pointerout', 'mouse', document.body)
    expect(root).toHaveAttribute('data-spotlight', 'active')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('556px')

    act(() => {
      secondLink.blur()
    })
    expect(root).not.toHaveAttribute('data-spotlight')
  })

  it('ignores touch pointers so a tap never sticks the glow on', () => {
    const { container } = renderResults(responseWithMatches(2))
    const { root, cards } = layoutResults(container)

    dispatchPointer(must(cards[0], 'first card'), 'pointermove', 'touch')

    expect(root).not.toHaveAttribute('data-spotlight')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('0px')
    expect(root.style.getPropertyValue('--spotlight-y')).toBe('0px')
  })

  it('skips the spotlight layer and tracking under reduced motion', () => {
    stubReducedMotion(true)
    const { container } = renderResults(responseWithMatches(2))
    const { root, cards } = layoutResults(container)

    expect(root).toHaveClass('match-results--reduced')
    expect(container.querySelector('.match-results__spotlight')).toBeNull()

    dispatchPointer(must(cards[0], 'first card'), 'pointermove', 'mouse')
    expect(root).not.toHaveAttribute('data-spotlight')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('')

    const link = within(must(cards[0], 'first card')).getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    act(() => {
      link.focus()
    })
    expect(root).not.toHaveAttribute('data-spotlight')
    expect(root.style.getPropertyValue('--spotlight-x')).toBe('')
  })

  it('renders no spotlight layer when there are no results', () => {
    const { container } = renderResults({
      disclaimer: 'Draft comparison only.',
      results: [],
    })

    expect(container.querySelector('.match-results__spotlight')).toBeNull()
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).toBeNull()
  })
})
