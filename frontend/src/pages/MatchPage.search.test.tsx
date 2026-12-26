import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult, Question } from '../api/types'

import { MatchPage } from './MatchPage'
import { MATCH_COPY } from './matchCopy'

const ageQuestion: Question = {
  id: 1,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

function matchResult(): MatchResult {
  return {
    program_id: 1,
    program_name: 'Scheme One',
    program_status: 'draft',
    outcome: 'matches',
    outcome_label: 'Match with recorded draft rules',
    category: { id: 1, code: 'education', name: 'Education' },
    reason: 'Checked 1 recorded draft rule(s).',
    rules_checked: 1,
    rule_results: [],
    unanswered_question_codes: [],
  }
}

function responseWithMatch(): MatchResponse {
  return { disclaimer: 'Draft comparison only.', results: [matchResult()] }
}

function emptyResponse(): MatchResponse {
  return { disclaimer: 'Draft comparison only.', results: [] }
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function installFetch(match: () => Promise<Response>) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse([ageQuestion]))
    }
    if (url.includes('/match')) {
      return match()
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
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

async function openReview() {
  const view = render(<MatchPage />)
  const ageInput = await screen.findByLabelText(ageQuestion.label)
  fireEvent.change(ageInput, { target: { value: '42' } })
  fireEvent.click(screen.getByRole('button', { name: MATCH_COPY.next }))
  fireEvent.click(
    await screen.findByRole('button', { name: MATCH_COPY.next }),
  )
  await screen.findByRole('button', { name: MATCH_COPY.seeResults })
  return view
}

function skeleton(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.match-results--loading')
}

function searchingStatus(): HTMLElement | null {
  return (
    screen
      .queryByText(MATCH_COPY.searchingMessage)
      ?.closest('[role="status"]') ?? null
  )
}

function resultsHeading(): HTMLElement | null {
  return screen.queryByRole('heading', { name: MATCH_COPY.resultsHeading })
}

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

async function clickSeeResults(): Promise<void> {
  fireEvent.click(
    screen.getByRole('button', { name: MATCH_COPY.seeResults }),
  )
  await flush()
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  stubReducedMotion(false)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchPage skeleton handoff', () => {
  it('shows skeleton cards in place and holds a fast result for 600 ms', async () => {
    installFetch(() => Promise.resolve(jsonResponse(responseWithMatch())))
    await openReview()
    vi.useFakeTimers()
    const hrefBefore = window.location.href

    await clickSeeResults()

    const loading = skeleton()
    expect(loading).not.toBeNull()
    expect(loading?.querySelectorAll('.match-skeleton__card')).toHaveLength(3)
    expect(searchingStatus()).not.toBeNull()
    expect(searchingStatus()).toHaveTextContent(MATCH_COPY.searchingMessage)
    expect(document.querySelector('.search-overlay')).toBeNull()
    expect(document.querySelector('.match-form')).toBeNull()
    const content = document.querySelector('.match__content')
    expect(content).not.toHaveAttribute('inert')
    expect(content).not.toHaveAttribute('aria-hidden')

    advance(599)
    await flush()
    expect(skeleton()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 4, name: 'Scheme One' }),
    ).not.toBeInTheDocument()

    advance(1)
    await flush()
    expect(skeleton()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(resultsHeading()).toHaveFocus()
    expect(
      screen.getByRole('heading', { level: 4, name: 'Scheme One' }),
    ).toBeInTheDocument()
    expect(window.location.href).toBe(hrefBefore)
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('keeps the skeleton until a slow response arrives, then hands off without extra wait', async () => {
    let resolveMatch: (response: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveMatch = resolve
    })
    installFetch(() => pending)
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    expect(skeleton()).not.toBeNull()

    advance(3000)
    await flush()
    expect(skeleton()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()

    await act(async () => {
      resolveMatch(jsonResponse(responseWithMatch()))
      await Promise.resolve()
      await Promise.resolve()
    })
    await flush()

    expect(skeleton()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 4, name: 'Scheme One' }),
    ).toBeInTheDocument()
  })

  it('replaces the skeleton with an error and Retry when the request fails', async () => {
    let calls = 0
    installFetch(() => {
      calls += 1
      return calls === 1
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.resolve(jsonResponse(emptyResponse()))
    })
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()

    expect(skeleton()).toBeNull()
    expect(document.querySelector('.match-results--error')).not.toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not reach the server. Check that the backend is running.',
    )
    expect(resultsHeading()).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: MATCH_COPY.retry }),
    )
    await flush()
    expect(skeleton()).not.toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()

    advance(600)
    await flush()
    expect(skeleton()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.noResults)).toBeInTheDocument()
  })

  it('shows the empty state after the skeleton when no programs are returned', async () => {
    installFetch(() => Promise.resolve(jsonResponse(emptyResponse())))
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    expect(skeleton()).not.toBeNull()

    advance(600)
    await flush()
    expect(skeleton()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.noResults)).toBeInTheDocument()
  })

  it('swaps simply under reduced motion with no stagger or entrance class', async () => {
    stubReducedMotion(true)
    installFetch(() => Promise.resolve(jsonResponse(responseWithMatch())))
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    expect(skeleton()).not.toBeNull()

    advance(599)
    await flush()
    expect(skeleton()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()

    advance(1)
    await flush()
    expect(skeleton()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    const card = document.querySelector('.match-card')
    expect(card).not.toBeNull()
    expect(card).not.toHaveClass('match-card--enter')
    expect(document.querySelector('.match-results--reduced')).not.toBeNull()
  })

  it('sends one request when the review form is submitted twice quickly', async () => {
    const pending = new Promise<Response>(() => {})
    const fetchMock = installFetch(() => pending)
    const { container } = await openReview()
    vi.useFakeTimers()

    const form = container.querySelector('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form as HTMLFormElement)
    fireEvent.submit(form as HTMLFormElement)
    await flush()

    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes('/match'),
      ),
    ).toHaveLength(1)
    expect(skeleton()).not.toBeNull()
    expect(container.querySelector('form')).toBeNull()
  })

  it('clears its timer when the page unmounts', async () => {
    installFetch(() => Promise.resolve(jsonResponse(emptyResponse())))
    const { unmount } = await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    const timersBeforeUnmount = vi.getTimerCount()
    expect(timersBeforeUnmount).toBeGreaterThan(0)

    unmount()

    expect(vi.getTimerCount()).toBe(timersBeforeUnmount - 1)
  })
})
