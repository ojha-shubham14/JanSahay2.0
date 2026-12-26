import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, Question } from '../api/types'
import { navigate, useRoute } from '../hooks/useRoute'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { useLanguage } from '../i18n/languageContext'
import { MatchFlowProvider } from '../state/MatchFlowProvider'
import {
  SearchFlowContext,
  type SelectedCategory,
} from '../state/searchFlowContext'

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

const stateQuestion: Question = {
  id: 2,
  category_id: null,
  field_key: 'state',
  label: 'Which state do you live in?',
  why_we_ask: null,
  answer_type: 'single_choice',
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
  ],
  display_order: 2,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const categoryQuestion: Question = {
  id: 3,
  category_id: 1,
  field_key: 'social_category',
  label: 'Which social category applies?',
  why_we_ask: null,
  answer_type: 'single_choice',
  options_json: [{ value: 'general', label: 'General' }],
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const questions: Question[] = [ageQuestion, stateQuestion, categoryQuestion]

const education: SelectedCategory = {
  code: 'education',
  id: 1,
  name: 'Education',
}

const health: SelectedCategory = { code: 'health', id: 2, name: 'Health' }

function matchResponse(): MatchResponse {
  return {
    disclaimer: 'Draft comparison only.',
    results: [
      {
        program_id: 10,
        program_name: 'Test Scheme',
        program_status: 'draft',
        outcome: 'matches',
        outcome_label: 'Match with recorded draft rules',
        category: { id: 1, code: 'education', name: 'Education' },
        reason: 'Checked 1 recorded draft rule(s).',
        rules_checked: 1,
        rule_results: [],
        unanswered_question_codes: [],
      },
    ],
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

interface FetchOptions {
  programs?: () => Promise<Response>
}

function installFetch(options: FetchOptions = {}) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse(questions))
    }
    if (url.includes('/match')) {
      return Promise.resolve(jsonResponse(matchResponse()))
    }
    if (url.includes('/programs')) {
      return options.programs
        ? options.programs()
        : Promise.resolve(
            jsonResponse({ items: [{ id: 10 }], total: 1, limit: 100, offset: 0 }),
          )
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function matchCalls(fetchMock: ReturnType<typeof installFetch>): number {
  return fetchMock.mock.calls.filter(([input]) =>
    String(input).includes('/match'),
  ).length
}

function stubReducedMotion(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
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

function FlowHarness({ initial }: { initial: SelectedCategory | null }) {
  const [category, setCategory] = useState<SelectedCategory | null>(initial)
  const path = useRoute()
  const { setLanguage } = useLanguage()

  return (
    <SearchFlowContext.Provider value={{ category, setCategory }}>
      <MatchFlowProvider>
        <button
          type="button"
          onClick={() => {
            navigate('/schemes')
          }}
        >
          go schemes
        </button>
        <button
          type="button"
          onClick={() => {
            navigate('/match')
          }}
        >
          go match
        </button>
        <button
          type="button"
          onClick={() => {
            setCategory(health)
          }}
        >
          switch category
        </button>
        <button
          type="button"
          onClick={() => {
            setLanguage('hi')
          }}
        >
          hindi
        </button>
        {path === '/schemes' ? <p>Schemes placeholder</p> : <MatchPage />}
      </MatchFlowProvider>
    </SearchFlowContext.Provider>
  )
}

function renderFlow(initial: SelectedCategory | null = education) {
  return render(
    <LanguageProvider>
      <FlowHarness initial={initial} />
    </LanguageProvider>,
  )
}

type User = ReturnType<typeof userEvent.setup>

async function submitWizard(user: User): Promise<void> {
  const age = await screen.findByLabelText(ageQuestion.label)
  await user.type(age, '42')
  await user.selectOptions(screen.getByLabelText(stateQuestion.label), 'KA')
  await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
  await screen.findByText(MATCH_COPY.progress(2, 3))
  await user.selectOptions(
    screen.getByLabelText(categoryQuestion.label),
    'general',
  )
  await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
  await user.click(
    await screen.findByRole('button', { name: MATCH_COPY.seeResults }),
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/match')
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState({}, '', '/')
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchPage retained flow', () => {
  it('keeps answers and the wizard step across /match → /schemes → /match', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    renderFlow()

    const age = await screen.findByLabelText(ageQuestion.label)
    await user.type(age, '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    expect(screen.getByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'go schemes' }))
    expect(screen.getByText('Schemes placeholder')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'go match' }))

    expect(await screen.findByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: MATCH_COPY.back }))
    expect(screen.getByLabelText(ageQuestion.label)).toHaveValue('42')
    expect(matchCalls(fetchMock)).toBe(0)
  })

  it('restores settled results without submitting again', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    renderFlow()

    await submitWizard(user)

    expect(
      await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading }),
    ).toBeInTheDocument()
    expect(document.querySelector('.match-skeleton')).toBeNull()
    const freshCard = document.querySelector('.match-card')
    expect(freshCard).not.toBeNull()
    expect(freshCard).toHaveClass('match-card--enter')

    await user.click(screen.getByRole('button', { name: 'go schemes' }))
    await user.click(screen.getByRole('button', { name: 'go match' }))

    expect(
      await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading }),
    ).toBeInTheDocument()
    expect(document.querySelector('.match-skeleton')).toBeNull()
    expect(document.querySelector('.match-card--enter')).toBeNull()
    expect(screen.queryByText(MATCH_COPY.searchingMessage)).toBeNull()
    expect(matchCalls(fetchMock)).toBe(1)
  })

  it('starts clean after a simulated refresh', async () => {
    installFetch()
    const user = userEvent.setup()
    const first = renderFlow()

    await user.type(await screen.findByLabelText(ageQuestion.label), '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    expect(screen.getByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()

    first.unmount()
    renderFlow()

    expect(
      await screen.findByText(MATCH_COPY.progress(1, 3)),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(ageQuestion.label)).toHaveValue('')
  })

  it('resets the retained flow when the selected category changes', async () => {
    installFetch()
    const user = userEvent.setup()
    renderFlow()

    await user.type(await screen.findByLabelText(ageQuestion.label), '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    expect(screen.getByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'go schemes' }))
    await user.click(screen.getByRole('button', { name: 'switch category' }))
    await user.click(screen.getByRole('button', { name: 'go match' }))

    expect(
      await screen.findByText(MATCH_COPY.progress(1, 3)),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(ageQuestion.label)).toHaveValue('')
  })

  it('renders the filter note from the current language', async () => {
    stubReducedMotion()
    installFetch({
      programs: () =>
        Promise.resolve(
          jsonResponse(
            {
              error: {
                code: 'server_error',
                message: 'Programs are unavailable.',
                fields: {},
              },
            },
            500,
          ),
        ),
    })
    const user = userEvent.setup()
    renderFlow()

    await submitWizard(user)

    expect(
      await screen.findByText(MATCH_COPY.filterUnavailable),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'hindi' }))

    expect(
      await screen.findByText(DICTIONARIES.hi.match.filterUnavailable),
    ).toBeInTheDocument()
    expect(screen.queryByText(MATCH_COPY.filterUnavailable)).toBeNull()
  })

  it('keeps the round-trip out of the URL, storage and history state', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'en')
    stubReducedMotion()
    const fetchMock = installFetch()
    const user = userEvent.setup()
    renderFlow()

    await submitWizard(user)
    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })

    await user.click(screen.getByRole('button', { name: 'go schemes' }))
    await user.click(screen.getByRole('button', { name: 'go match' }))
    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })

    expect(matchCalls(fetchMock)).toBe(1)
    expect(window.location.search).toBe('')
    expect(window.localStorage.length).toBe(0)
    expect(Object.keys(window.sessionStorage)).toEqual(['jansahay.lang'])
    await waitFor(() =>
      expect(
        Object.keys(window.history.state as Record<string, unknown>).sort(),
      ).toEqual(['index', 'sessionId']),
    )
    expect(JSON.stringify(window.history.state)).not.toContain('KA')
    expect(JSON.stringify(window.history.state)).not.toContain('general')
  })
})
