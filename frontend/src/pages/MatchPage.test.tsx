import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type {
  MatchResponse,
  MatchResult,
  Question,
} from '../api/types'
import { SearchFlowContext } from '../state/searchFlowContext'

import { MatchPage } from './MatchPage'
import {
  MATCH_COPY,
  findForbiddenWords,
  findForbiddenWordsInElement,
} from './matchCopy'

const ageQuestion: Question = {
  id: 1,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: 'Many schemes have age limits.',
  answer_type: 'number',
  options_json: null,
  display_order: 1,
  help_text: 'Use whole years.',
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

const textQuestion: Question = {
  id: 3,
  category_id: null,
  field_key: 'note',
  label: 'Anything else?',
  why_we_ask: null,
  answer_type: 'text',
  options_json: null,
  display_order: 3,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const questions: Question[] = [ageQuestion, stateQuestion, textQuestion]

const categoryQuestion: Question = {
  id: 4,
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

const educationCategory = {
  code: 'education',
  id: 1,
  name: 'Education',
} as const

function renderWithCategory(
  category: { code: string; id: number; name: string } | null,
) {
  return render(
    <SearchFlowContext.Provider
      value={{ category, setCategory: () => {} }}
    >
      <MatchPage />
    </SearchFlowContext.Provider>,
  )
}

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

interface FetchOptions {
  questions?: (signal?: AbortSignal) => Promise<Response>
  match?: (body: unknown, signal?: AbortSignal) => Promise<Response>
  programs?: (url: string, signal?: AbortSignal) => Promise<Response>
}

function installFetch(options: FetchOptions = {}) {
  const fetchMock = vi.fn(
    (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/questions')) {
        return options.questions
          ? options.questions(init?.signal ?? undefined)
          : Promise.resolve(jsonResponse(questions))
      }
      if (url.includes('/match')) {
        const body =
          typeof init?.body === 'string' ? JSON.parse(init.body) : null
        return options.match
          ? options.match(body, init?.signal ?? undefined)
          : Promise.resolve(jsonResponse(emptyResponse()))
      }
      if (url.includes('/programs')) {
        return options.programs
          ? options.programs(url, init?.signal ?? undefined)
          : Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
      }
      return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
    },
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function matchCalls(fetchMock: ReturnType<typeof installFetch>): number {
  return fetchMock.mock.calls.filter(([input]) =>
    String(input).includes('/match'),
  ).length
}

async function readyForm(): Promise<HTMLElement> {
  return screen.findByLabelText(ageQuestion.label)
}

function currentProgress(): string {
  for (const node of screen.queryAllByRole('status')) {
    const text = (node.textContent ?? '').trim()
    if (/^[123]\/3$/.test(text)) {
      return text
    }
  }
  return ''
}

/**
 * Walk the wizard to the review page and submit. If a page blocks on
 * validation, stop where the wizard stopped; the caller's assertions still
 * see the same error state as before the wizard existed.
 */
async function submit(): Promise<void> {
  const user = userEvent.setup()

  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: MATCH_COPY.next }) ??
        screen.queryByRole('button', { name: MATCH_COPY.seeResults }),
    ).not.toBeNull(),
  )

  // Page 1 now requires an age. Tests that do not type their own value get a
  // valid default so this shared walk still reaches review and submit.
  if (currentProgress() === MATCH_COPY.progress(1, 3)) {
    const ageInput = screen.queryByLabelText(ageQuestion.label)
    if (ageInput instanceof HTMLInputElement && ageInput.value.trim() === '') {
      await user.type(ageInput, '42')
    }
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const before = currentProgress()
    const next = screen.queryByRole('button', { name: MATCH_COPY.next })
    if (next === null) {
      break
    }
    await user.click(next)
    await waitFor(() => {
      const progressChanged = currentProgress() !== before
      const errorShown = screen.queryAllByRole('alert').length > 0
      expect(progressChanged || errorShown).toBe(true)
    })
    if (
      currentProgress() === before &&
      screen.queryAllByRole('alert').length > 0
    ) {
      return
    }
  }

  const seeResults = screen.queryByRole('button', {
    name: MATCH_COPY.seeResults,
  })
  if (seeResults !== null) {
    await user.click(seeResults)
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('MatchPage questions loading', () => {
  it('shows a loading state', () => {
    installFetch({ questions: () => new Promise<Response>(() => {}) })
    render(<MatchPage />)

    expect(screen.getByRole('status')).toHaveTextContent(
      MATCH_COPY.loadingQuestions,
    )
  })

  it('shows an error and refetches questions on Retry', async () => {
    let questionCalls = 0
    const fetchMock = installFetch({
      questions: () => {
        questionCalls += 1
        return questionCalls === 1
          ? Promise.resolve(
              jsonResponse(
                {
                  error: {
                    code: 'server_error',
                    message: 'Questions are unavailable.',
                    fields: {},
                  },
                },
                500,
              ),
            )
          : Promise.resolve(jsonResponse(questions))
      },
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Questions are unavailable.',
    )

    await user.click(screen.getByRole('button', { name: MATCH_COPY.retry }))

    expect(await screen.findByLabelText(ageQuestion.label)).toBeInTheDocument()
    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes('/questions'),
      ),
    ).toHaveLength(2)
  })

  it('aborts the questions request when unmounted', async () => {
    let signal: AbortSignal | undefined
    installFetch({
      questions: (nextSignal) => {
        signal = nextSignal
        return new Promise<Response>(() => {})
      },
    })
    const { unmount } = render(<MatchPage />)

    await waitFor(() => expect(signal).toBeDefined())
    unmount()

    expect(signal?.aborted).toBe(true)
  })
})

describe('MatchPage form', () => {
  it('renders supported answer types only, with labels and helper text', async () => {
    installFetch()
    render(<MatchPage />)

    const ageInput = await readyForm()
    expect(ageInput).toHaveAttribute('type', 'text')
    expect(ageInput.getAttribute('inputmode')).toBe('decimal')
    expect(screen.getByText(ageQuestion.why_we_ask ?? '')).toBeInTheDocument()
    expect(screen.getByText(ageQuestion.help_text ?? '')).toBeInTheDocument()

    const stateSelect = screen.getByLabelText(stateQuestion.label)
    expect(stateSelect.tagName).toBe('SELECT')
    expect(screen.getByRole('option', { name: MATCH_COPY.notAnsweredOption }))
      .toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Karnataka' }))
      .toBeInTheDocument()

    expect(screen.queryByLabelText(textQuestion.label)).not.toBeInTheDocument()
  })

  it('sends only answered fields, with numbers as numbers', async () => {
    let posted: unknown = null
    installFetch({
      match: (body) => {
        posted = body
        return Promise.resolve(jsonResponse(emptyResponse()))
      },
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await user.selectOptions(
      screen.getByLabelText(stateQuestion.label),
      'KA',
    )
    await submit()

    await waitFor(() =>
      expect(posted).toEqual({ answers: { age: 42, state: 'KA' } }),
    )
  })

  it('keeps inline validation errors from client-side checks', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '12abc')
    await submit()

    expect(
      screen.getByText(MATCH_COPY.errors.numberFormat),
    ).toBeInTheDocument()
    expect(matchCalls(fetchMock)).toBe(0)
  })

  it('submits once when the form is submitted twice quickly', async () => {
    let resolveMatch: (response: Response) => void = () => {}
    const pending = new Promise<Response>((resolve) => {
      resolveMatch = resolve
    })
    const fetchMock = installFetch({ match: () => pending })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await user.click(
      await screen.findByRole('button', { name: MATCH_COPY.next }),
    )
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.next }),
    )

    const submitButton = await screen.findByRole('button', {
      name: MATCH_COPY.seeResults,
    })
    const form = submitButton.closest('form')
    expect(form).not.toBeNull()

    fireEvent.submit(form as HTMLFormElement)
    fireEvent.submit(form as HTMLFormElement)

    expect(matchCalls(fetchMock)).toBe(1)
    const busyButton = form?.querySelector('button[type="submit"]')
    expect(busyButton).not.toBeNull()
    expect(busyButton).toBeDisabled()
    expect(busyButton).toHaveTextContent(MATCH_COPY.submitting)

    await act(async () => {
      resolveMatch(jsonResponse(emptyResponse()))
    })

    expect(
      await screen.findByRole('heading', {
        name: MATCH_COPY.resultsHeading,
      }),
    ).toBeInTheDocument()
  })

  it('shows a network error with Retry and keeps the answers', async () => {
    let matchCallsCount = 0
    let secondBody: unknown = null
    installFetch({
      match: (body) => {
        matchCallsCount += 1
        if (matchCallsCount === 1) {
          return Promise.reject(new TypeError('Failed to fetch'))
        }
        secondBody = body
        return Promise.resolve(jsonResponse(emptyResponse()))
      },
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '33')
    await submit()

    expect(
      await screen.findByText(
        'Could not reach the server. Check that the backend is running.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: MATCH_COPY.retry }))

    await waitFor(() =>
      expect(secondBody).toEqual({ answers: { age: 33 } }),
    )
  })

  it('aborts an in-flight match request when unmounted', async () => {
    let signal: AbortSignal | undefined
    installFetch({
      match: (_body, nextSignal) => {
        signal = nextSignal
        return new Promise<Response>(() => {})
      },
    })
    const { unmount } = render(<MatchPage />)

    await submit()
    await waitFor(() => expect(signal).toBeDefined())

    unmount()

    expect(signal?.aborted).toBe(true)
  })

  it('maps 422 field errors to their questions and keeps the form', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse(
            {
              error: {
                code: 'validation_error',
                message: 'Request validation failed',
                fields: {
                  age: 'Must be a finite number.',
                  unexpected: 'Top-level problem.',
                },
              },
            },
            422,
          ),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await submit()

    expect(
      await screen.findByText('Must be a finite number.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Top-level problem.')).toBeInTheDocument()
    expect(screen.getByLabelText(ageQuestion.label)).toHaveValue('42')
    expect(
      screen.queryByRole('button', { name: MATCH_COPY.retry }),
    ).not.toBeInTheDocument()
  })

  it('uses a generic message for non-string 422 field values', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse(
            {
              error: {
                code: 'validation_error',
                message: 'Request validation failed',
                fields: { age: 42, answers: { detail: 'bad' } },
              },
            },
            422,
          ),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await submit()

    const messages = await screen.findAllByText(
      MATCH_COPY.errors.genericField,
    )
    expect(messages).toHaveLength(2)
  })
})

describe('MatchPage results', () => {
  it('groups results in fixed order and shows card details', async () => {
    const results: MatchResult[] = [
      makeResult({
        program_id: 3,
        program_name: 'Unknown Program',
        outcome: 'unknown',
        outcome_label: 'Not enough information',
      }),
      makeResult({
        program_id: 2,
        program_name: 'No Match Program',
        outcome: 'does_not_match',
        outcome_label: 'Does not match recorded draft rules',
      }),
      makeResult({
        program_id: 1,
        program_name: 'Match Program',
        outcome: 'matches',
        rule_results: [
          {
            rule_id: 10,
            question_code: 'age',
            description: 'Recorded not-relevant condition.',
            status: 'not_applicable',
            is_mandatory: true,
            is_exclusion: false,
          },
          {
            rule_id: 11,
            question_code: 'age',
            description: 'Recorded satisfied condition.',
            status: 'satisfied',
            is_mandatory: true,
            is_exclusion: false,
          },
        ],
      }),
    ]
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'This is not an official decision.',
            results,
          }),
        ),
    })
    render(<MatchPage />)

    await submit()

    expect(
      await screen.findByRole('heading', {
        name: MATCH_COPY.resultsHeading,
      }),
    ).toHaveFocus()

    const user = userEvent.setup()
    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )

    const groupHeadings = screen.queryAllByRole('heading', {
      level: 3,
    })
    expect(groupHeadings).toEqual([])
    expect(
      screen.getByRole('region', { name: MATCH_COPY.outcomeGroups.matches }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: MATCH_COPY.outcomeGroups.unknown }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', {
        name: MATCH_COPY.outcomeGroups.does_not_match,
      }),
    ).toBeInTheDocument()

    const card = screen
      .getByRole('heading', { level: 4, name: 'Match Program' })
      .closest('article')
    expect(card).not.toBeNull()
    const cardWithin = within(card as HTMLElement)
    const explore = cardWithin.getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    await waitFor(() => expect(explore).not.toHaveAttribute('aria-disabled'))
    expect(explore).toHaveAttribute('href', '/schemes/1')
    expect(explore).not.toHaveAttribute('aria-expanded')

    expect(card?.querySelector('img')).not.toBeNull()
    expect(
      cardWithin.getAllByText(MATCH_COPY.status.potentiallyEligible),
    ).toHaveLength(1)
    expect(cardWithin.queryByText('Match with recorded draft rules'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Checked 1 recorded draft rule(s).'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Draft · not verified'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText(MATCH_COPY.rulesHeading))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Recorded satisfied condition.'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Recorded not-relevant condition.'))
      .not.toBeInTheDocument()
    expect(
      cardWithin.queryByRole('link', { name: 'Match Program' }),
    ).not.toBeInTheDocument()
    expect(cardWithin.getAllByRole('link', { name: MATCH_COPY.exploreMore }))
      .toHaveLength(1)
    expect(cardWithin.queryAllByRole('button')).toHaveLength(0)
    expect(cardWithin.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('does not render the API disclaimer or the removed results copy', async () => {
    const disclaimer = 'This is not an official decision.'
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer,
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Match Program',
                outcome: 'matches',
              }),
            ],
          }),
        ),
    })
    render(<MatchPage />)

    await submit()

    expect(
      await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading }),
    ).toBeInTheDocument()
    expect(screen.queryByText(disclaimer)).not.toBeInTheDocument()
    expect(
      screen.queryByText(
        "Based on your answers. Check each scheme's page for the full conditions.",
      ),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Results are ready.')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /change answers/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: MATCH_COPY.outcomeGroups.matches }),
    ).toBeInTheDocument()
  })

  it('shows only blocking clarifications for unknown results', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Unknown Program',
                outcome: 'unknown',
                outcome_label: 'Not enough information',
                unanswered_question_codes: [
                  'state',
                  'note',
                  'age',
                  'minority',
                ],
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'state',
                    description: 'Recorded state rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                  {
                    rule_id: 2,
                    question_code: 'note',
                    description: 'Recorded note rule.',
                    status: 'needs_verification',
                    is_mandatory: false,
                    is_exclusion: true,
                  },
                  {
                    rule_id: 3,
                    question_code: 'age',
                    description: 'Recorded age rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                  {
                    rule_id: 4,
                    question_code: 'minority',
                    description: 'Recorded optional rule.',
                    status: 'needs_verification',
                    is_mandatory: false,
                    is_exclusion: false,
                  },
                  {
                    rule_id: 5,
                    question_code: 'not_unanswered',
                    description: 'Recorded non-unanswered rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                  {
                    rule_id: 6,
                    question_code: 'state',
                    description: 'Recorded satisfied rule.',
                    status: 'satisfied',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
              makeResult({
                program_id: 2,
                program_name: 'Match Program',
                outcome: 'matches',
                unanswered_question_codes: ['social_category'],
                rule_results: [
                  {
                    rule_id: 7,
                    question_code: 'social_category',
                    description: 'Recorded match rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
              makeResult({
                program_id: 3,
                program_name: 'No Match Program',
                outcome: 'does_not_match',
                outcome_label: 'Does not match recorded draft rules',
                unanswered_question_codes: ['something_else'],
                rule_results: [
                  {
                    rule_id: 8,
                    question_code: 'something_else',
                    description: 'Recorded non-match rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
              makeResult({
                program_id: 4,
                program_name: 'Second Unknown Program',
                outcome: 'unknown',
                outcome_label: 'Not enough information',
                unanswered_question_codes: ['note', 'state'],
                rule_results: [
                  {
                    rule_id: 9,
                    question_code: 'note',
                    description: 'Recorded duplicate note rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                  {
                    rule_id: 10,
                    question_code: 'state',
                    description: 'Recorded duplicate state rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await submit()

    expect(
      await screen.findByRole('heading', {
        name: MATCH_COPY.unansweredHeading,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(`${stateQuestion.label}, ${textQuestion.label}`),
    ).toBeInTheDocument()
    for (const hiddenText of [
      ageQuestion.label,
      'minority',
      'not_unanswered',
      'social_category',
      'something_else',
    ]) {
      expect(screen.queryByText(hiddenText), hiddenText)
        .not.toBeInTheDocument()
    }
    expect(
      screen.queryByRole('button', { name: /change answers/i }),
    ).not.toBeInTheDocument()
  })

  it('hides the clarification section when no blocking rule needs an answer', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Unknown Program',
                outcome: 'unknown',
                outcome_label: 'Not enough information',
                unanswered_question_codes: ['state'],
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'state',
                    description: 'Recorded optional rule.',
                    status: 'needs_verification',
                    is_mandatory: false,
                    is_exclusion: false,
                  },
                ],
              }),
              makeResult({
                program_id: 2,
                program_name: 'Match Program',
                outcome: 'matches',
                unanswered_question_codes: ['social_category'],
                rule_results: [
                  {
                    rule_id: 2,
                    question_code: 'social_category',
                    description: 'Recorded match rule.',
                    status: 'needs_verification',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    render(<MatchPage />)

    await submit()
    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })

    expect(
      screen.queryByRole('heading', { name: MATCH_COPY.unansweredHeading }),
    ).not.toBeInTheDocument()
  })

  it('does not show recorded rule descriptions on result cards', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Match Program',
                outcome: 'matches',
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'age',
                    description:
                      'The applicant is eligible under this recorded condition.',
                    status: 'satisfied',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    render(<MatchPage />)

    await submit()

    expect(
      await screen.findByText(MATCH_COPY.status.potentiallyEligible),
    ).toBeVisible()
    expect(
      screen.queryByText(
        'The applicant is eligible under this recorded condition.',
      ),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(MATCH_COPY.rulesHeading))
      .not.toBeInTheDocument()
  })

  it('shows no unaffected-answers note when an answered question affects no rule', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Match Program',
                outcome: 'matches',
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'state',
                    description: 'Recorded condition.',
                    status: 'satisfied',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await submit()

    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })
    expect(
      screen.queryByText(/These answers did not affect any result:/),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(ageQuestion.label)).not.toBeInTheDocument()
  })

  it('shows no unaffected-answers note when every answered question affects a rule', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Match Program',
                outcome: 'matches',
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'age',
                    description: 'Recorded condition.',
                    status: 'satisfied',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await submit()

    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })
    expect(
      screen.queryByText(/These answers did not affect any result:/),
    ).not.toBeInTheDocument()
  })

  it('shows the right status label and Explore more for matched, unknown and non-matching cards', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Match Program',
                outcome: 'matches',
              }),
              makeResult({
                program_id: 2,
                program_name: 'Unknown Program',
                outcome: 'unknown',
                outcome_label: 'Not enough information',
              }),
              makeResult({
                program_id: 3,
                program_name: 'No Match Program',
                outcome: 'does_not_match',
                outcome_label: 'Does not match recorded draft rules',
              }),
            ],
          }),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await submit()

    const matchesCard = (
      await screen.findByRole('heading', {
        level: 4,
        name: 'Match Program',
      })
    ).closest('article')
    expect(matchesCard).not.toBeNull()
    const matches = matchesCard as HTMLElement
    expect(
      within(matches).queryByRole('link', {
        name: MATCH_COPY.exploreScheme,
      }),
    ).not.toBeInTheDocument()
    expect(
      within(matches).queryByRole('button', { name: MATCH_COPY.explore }),
    ).not.toBeInTheDocument()
    const explore = within(matches).getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    fireEvent.pointerDown(document.body)
    await waitFor(
      () => expect(explore).not.toHaveAttribute('aria-disabled'),
      { timeout: 2000 },
    )
    expect(explore).toHaveAttribute('href', '/schemes/1')
    expect(matches.querySelector('img')).not.toBeNull()
    expect(
      within(matches).getByText(MATCH_COPY.status.potentiallyEligible),
    ).toBeVisible()
    expect(within(matches).queryByText('Match with recorded draft rules'))
      .not.toBeInTheDocument()

    const unknownCard = screen
      .getByRole('heading', { level: 4, name: 'Unknown Program' })
      .closest('article')
    expect(unknownCard).not.toBeNull()
    const unknown = within(unknownCard as HTMLElement)
    expect(
      unknown.getByRole('link', { name: 'Unknown Program' }),
    ).toHaveAttribute('href', '/schemes/2')
    expect(
      unknown.getByRole('link', { name: MATCH_COPY.exploreMore }),
    ).toHaveAttribute('href', '/schemes/2')
    expect(
      unknown.getByText(MATCH_COPY.status.moreInformationNeeded),
    ).toBeVisible()
    expect(unknownCard?.querySelector('img')).not.toBeNull()
    expect(unknown.queryByText('Not enough information'))
      .not.toBeInTheDocument()
    expect(
      unknown.queryByRole('button', { name: MATCH_COPY.explore }),
    ).not.toBeInTheDocument()
    expect(
      unknown.queryByRole('link', { name: MATCH_COPY.viewSchemePage }),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )
    const noMatchCard = screen
      .getByRole('heading', { level: 4, name: 'No Match Program' })
      .closest('article')
    expect(noMatchCard).not.toBeNull()
    const noMatch = within(noMatchCard as HTMLElement)
    expect(
      noMatch.getByRole('link', { name: 'No Match Program' }),
    ).toHaveAttribute('href', '/schemes/3')
    expect(
      noMatch.getByRole('link', { name: MATCH_COPY.exploreMore }),
    ).toHaveAttribute('href', '/schemes/3')
    expect(noMatch.getByText(MATCH_COPY.status.notEligible)).toBeVisible()
    expect(noMatchCard?.querySelector('img')).not.toBeNull()
    expect(
      noMatch.queryByText('Does not match recorded draft rules'),
    ).not.toBeInTheDocument()
    expect(
      noMatch.queryByRole('button', { name: MATCH_COPY.explore }),
    ).not.toBeInTheDocument()
    expect(
      noMatch.queryByRole('link', { name: MATCH_COPY.viewSchemePage }),
    ).not.toBeInTheDocument()
  })

  it('shows the empty-results message when the API returns no results', async () => {
    installFetch({
      match: () => Promise.resolve(jsonResponse(emptyResponse())),
    })
    render(<MatchPage />)

    await submit()

    expect(await screen.findByText(MATCH_COPY.noResults)).toBeInTheDocument()
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /change answers/i }),
    ).not.toBeInTheDocument()
  })

  it('omits the no-match sentence when results exist without matches', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 2,
                program_name: 'Unknown Program',
                outcome: 'unknown',
              }),
            ],
          }),
        ),
    })
    render(<MatchPage />)

    await submit()

    expect(
      await screen.findByRole('heading', { level: 4, name: 'Unknown Program' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('No schemes match the recorded draft rules yet.'),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(MATCH_COPY.noResults)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /change answers/i }),
    ).not.toBeInTheDocument()
  })
})

describe('MatchPage authored text', () => {
  it('uses no forbidden words on the rendered form', async () => {
    installFetch()
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    expect(findForbiddenWords(document.body.textContent ?? '')).toEqual([])

    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(await screen.findByText(MATCH_COPY.noQuestionsHere))
      .toBeInTheDocument()
    expect(findForbiddenWords(document.body.textContent ?? '')).toEqual([])

    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(
      await screen.findByRole('heading', { name: MATCH_COPY.reviewHeading }),
    ).toBeInTheDocument()
    expect(findForbiddenWords(document.body.textContent ?? '')).toEqual([])
  })

  it('uses no forbidden words on rendered results', async () => {
    installFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Test Program',
                outcome: 'matches',
                rule_results: [
                  {
                    rule_id: 1,
                    question_code: 'age',
                    description: 'Recorded condition.',
                    status: 'satisfied',
                    is_mandatory: true,
                    is_exclusion: false,
                  },
                ],
              }),
            ],
          }),
        ),
    })
    render(<MatchPage />)

    await submit()
    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })

    const pageText = document.body.textContent ?? ''
    expect(pageText).toContain(MATCH_COPY.status.potentiallyEligible)
    expect(findForbiddenWordsInElement(document.body, 'en')).toEqual([])
  })
})

describe('MatchPage wizard', () => {
  function installWizardFetch(options: FetchOptions = {}) {
    return installFetch({
      ...options,
      questions:
        options.questions ??
        (() => Promise.resolve(jsonResponse([...questions, categoryQuestion]))),
    })
  }

  it('walks three pages with progress and the right questions on each', async () => {
    installWizardFetch()
    const user = userEvent.setup()
    renderWithCategory(educationCategory)

    expect(await screen.findByText(MATCH_COPY.progress(1, 3)))
      .toBeInTheDocument()
    expect(screen.getByLabelText(ageQuestion.label)).toBeInTheDocument()
    expect(
      screen.queryByLabelText(categoryQuestion.label),
    ).not.toBeInTheDocument()

    await user.type(screen.getByLabelText(ageQuestion.label), '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(screen.getByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()
    expect(screen.getByLabelText(categoryQuestion.label)).toBeInTheDocument()
    expect(screen.queryByLabelText(ageQuestion.label)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(screen.getByText(MATCH_COPY.progress(3, 3))).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: MATCH_COPY.reviewHeading }),
    ).toBeInTheDocument()
  })

  it('marks only age as required on page 1 and shows the hint', async () => {
    installWizardFetch()
    renderWithCategory(null)

    const ageInput = await readyForm()
    expect(ageInput).toHaveAttribute('aria-required', 'true')
    expect(screen.getByLabelText(stateQuestion.label)).not.toHaveAttribute(
      'aria-required',
    )
    expect(screen.getAllByText('*', { exact: true })).toHaveLength(1)
    expect(screen.getByText(MATCH_COPY.requiredHint)).toBeInTheDocument()
  })

  it('shows answers on review, changes one page, then submits once', async () => {
    let posted: unknown = null
    installWizardFetch({
      match: (body) => {
        posted = body
        return Promise.resolve(jsonResponse(emptyResponse()))
      },
    })
    const user = userEvent.setup()
    renderWithCategory(educationCategory)

    await user.type(await readyForm(), '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    await user.selectOptions(
      screen.getByLabelText(categoryQuestion.label),
      'general',
    )
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('General')).toBeInTheDocument()

    const changeButtons = screen.getAllByRole('button', {
      name: MATCH_COPY.changePage,
    })
    await user.click(changeButtons[0] as HTMLElement)

    expect(screen.getByText(MATCH_COPY.progress(1, 3))).toBeInTheDocument()
    expect(screen.getByLabelText(ageQuestion.label)).toHaveValue('42')

    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.seeResults }),
    )

    await waitFor(() =>
      expect(posted).toEqual({
        answers: { age: 42, social_category: 'general' },
      }),
    )
  })

  it('shows every category question and filters nothing without a category', async () => {
    const fetchMock = installWizardFetch()
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '42')
    await user.click(
      await screen.findByRole('button', { name: MATCH_COPY.next }),
    )
    expect(screen.getByLabelText(categoryQuestion.label)).toBeInTheDocument()

    await submit()
    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })

    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes('/programs'),
      ),
    ).toHaveLength(0)
  })

  it('filters results by program id for the chosen category', async () => {
    const programUrls: string[] = []
    const results: MatchResult[] = [
      makeResult({
        program_id: 1,
        program_name: 'Outside Category',
        outcome: 'matches',
      }),
      makeResult({
        program_id: 2,
        program_name: 'Inside Category',
        outcome: 'matches',
      }),
    ]
    installWizardFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({ disclaimer: 'Draft comparison only.', results }),
        ),
      programs: (url) => {
        programUrls.push(url)
        return Promise.resolve(
          jsonResponse({ items: [{ id: 2 }], total: 1, limit: 100, offset: 0 }),
        )
      },
    })
    renderWithCategory(educationCategory)

    await submit()

    expect(
      await screen.findByRole('heading', { name: 'Inside Category' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Outside Category' }),
    ).not.toBeInTheDocument()
    expect(programUrls).toHaveLength(1)
    expect(programUrls[0]).toContain('category_code=education')
    expect(programUrls[0]).toContain('limit=100')
  })

  it('shows all results with a note when the category filter fails', async () => {
    installWizardFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Kept Result',
                outcome: 'matches',
              }),
            ],
          }),
        ),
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
    renderWithCategory(educationCategory)

    await submit()

    expect(
      await screen.findByRole('heading', { name: 'Kept Result' }),
    ).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.filterUnavailable)).toBeInTheDocument()
  })

  it('keeps the page stable when the category filter aborts', async () => {
    const holder: { reject: ((reason?: unknown) => void) | null } = { reject: null }
    installWizardFetch({
      match: () =>
        Promise.resolve(
          jsonResponse({
            disclaimer: 'Draft comparison only.',
            results: [
              makeResult({
                program_id: 1,
                program_name: 'Kept Result',
                outcome: 'matches',
              }),
            ],
          }),
        ),
      programs: () =>
        new Promise<Response>((_resolve, reject) => {
          holder.reject = reject
        }),
    })
    renderWithCategory(educationCategory)

    await submit()
    await waitFor(() => expect(holder.reject).not.toBeNull())

    const reject = holder.reject
    await act(async () => {
      reject?.(new DOMException('aborted', 'AbortError'))
    })

    expect(
      screen.queryByText(MATCH_COPY.filterUnavailable),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: MATCH_COPY.reviewHeading }),
    ).toBeInTheDocument()
  })

  it('keeps answers out of the URL and browser storage', async () => {
    const fetchMock = installWizardFetch()
    const user = userEvent.setup()
    renderWithCategory(educationCategory)

    await user.type(await readyForm(), '42')
    await submit()

    await waitFor(() => expect(matchCalls(fetchMock)).toBe(1))

    expect(window.location.search).toBe('')
    expect(window.localStorage.length).toBe(0)
    expect(
      Object.keys(window.sessionStorage).every(
        (key) => key === 'janshay.lang' || key === 'jansahay.lang',
      ),
    ).toBe(true)
  })

  it('numbers questions across the whole flow and keeps them on each page', async () => {
    installWizardFetch()
    const user = userEvent.setup()
    renderWithCategory(educationCategory)

    expect(await screen.findByText('Question 1 of 3')).toBeInTheDocument()
    expect(screen.getByText('Question 2 of 3')).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.progress(1, 3))).toBeInTheDocument()

    await user.type(screen.getByLabelText(ageQuestion.label), '42')
    await user.click(screen.getByRole('button', { name: MATCH_COPY.next }))

    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.progress(2, 3))).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: MATCH_COPY.back }))

    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.progress(1, 3))).toBeInTheDocument()
    expect(window.localStorage.length).toBe(0)
  })

  it('shows the number-only hint on a number field', async () => {
    installWizardFetch()
    renderWithCategory(educationCategory)

    expect(await readyForm()).toHaveAttribute('placeholder', 'Numbers only')
  })
})
