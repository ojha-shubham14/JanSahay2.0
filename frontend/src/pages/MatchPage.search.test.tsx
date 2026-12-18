import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, Question } from '../api/types'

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

describe('MatchPage searching overlay', () => {
  it('shows the overlay and holds a fast result for 2500 ms', async () => {
    installFetch(() => Promise.resolve(jsonResponse(emptyResponse())))
    await openReview()
    vi.useFakeTimers()
    const hrefBefore = window.location.href

    await clickSeeResults()

    const status = searchingStatus()
    expect(status).not.toBeNull()
    expect(status).toHaveAttribute('role', 'status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveFocus()
    expect(document.querySelector('.match__content')).toHaveAttribute('inert')
    expect(document.querySelector('.match__content')).toHaveAttribute(
      'aria-hidden',
      'true',
    )

    advance(2499)
    await flush()
    expect(searchingStatus()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()

    advance(1)
    await flush()
    expect(resultsHeading()).toBeInTheDocument()
    // The results are already mounted and interactive while the overlay fades.
    const leaving = document.querySelector('.search-overlay--leaving')
    expect(leaving).not.toBeNull()
    expect(leaving).toHaveTextContent(MATCH_COPY.searchingMessage)
    expect(document.querySelector('.match__content')).not.toHaveAttribute('inert')
    expect(document.querySelector('.match__content')).not.toHaveAttribute(
      'aria-hidden',
    )

    advance(179)
    await flush()
    expect(searchingStatus()).not.toBeNull()

    advance(1)
    await flush()
    expect(searchingStatus()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(window.location.href).toBe(hrefBefore)
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('shows results immediately when the API takes longer than 2500 ms', async () => {
    let resolveMatch: (response: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveMatch = resolve
    })
    installFetch(() => pending)
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    expect(searchingStatus()).not.toBeNull()

    advance(3000)
    await flush()
    expect(searchingStatus()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()

    await act(async () => {
      resolveMatch(jsonResponse(emptyResponse()))
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(searchingStatus()).not.toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(document.querySelector('.search-overlay--leaving')).not.toBeNull()

    advance(180)
    await flush()
    expect(searchingStatus()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
  })

  it('removes the overlay immediately when the request fails', async () => {
    installFetch(() => Promise.reject(new TypeError('Failed to fetch')))
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()

    expect(searchingStatus()).toBeNull()
    expect(document.querySelector('.search-overlay--leaving')).toBeNull()
    expect(
      screen.getByText(
        'Could not reach the server. Check that the backend is running.',
      ),
    ).toBeInTheDocument()
  })

  it('uses a 600 ms minimum when reduced motion is requested', async () => {
    stubReducedMotion(true)
    installFetch(() => Promise.resolve(jsonResponse(emptyResponse())))
    await openReview()
    vi.useFakeTimers()

    await clickSeeResults()

    advance(599)
    await flush()
    expect(searchingStatus()).not.toBeNull()
    expect(resultsHeading()).not.toBeInTheDocument()

    advance(1)
    await flush()
    expect(searchingStatus()).toBeNull()
    expect(resultsHeading()).toBeInTheDocument()
    expect(document.querySelector('.search-overlay--leaving')).toBeNull()
  })

  it('ignores repeat submits while the overlay is showing', async () => {
    let resolveMatch: (response: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveMatch = resolve
    })
    const fetchMock = installFetch(() => pending)
    const { container } = await openReview()
    vi.useFakeTimers()

    await clickSeeResults()
    const form = container.querySelector('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form as HTMLFormElement)
    await flush()

    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes('/match'),
      ),
    ).toHaveLength(1)

    await act(async () => {
      resolveMatch(jsonResponse(emptyResponse()))
      await Promise.resolve()
      await Promise.resolve()
    })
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
