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

import { MatchPage } from './MatchPage'
import { MATCH_COPY, findForbiddenWords } from './matchCopy'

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

async function submit(): Promise<void> {
  const user = userEvent.setup()
  const button = await screen.findByRole('button', {
    name: MATCH_COPY.submit,
  })
  await user.click(button)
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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

    await waitFor(() =>
      expect(posted).toEqual({ answers: { age: 42, state: 'KA' } }),
    )
  })

  it('keeps inline validation errors from client-side checks', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.type(await readyForm(), '12abc')
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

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
    render(<MatchPage />)

    const submitButton = await screen.findByRole('button', {
      name: MATCH_COPY.submit,
    })
    const form = submitButton.closest('form')
    expect(form).not.toBeNull()

    fireEvent.submit(form as HTMLFormElement)
    fireEvent.submit(form as HTMLFormElement)

    expect(matchCalls(fetchMock)).toBe(1)
    expect(
      screen.getByRole('button', { name: MATCH_COPY.submitting }),
    ).toBeDisabled()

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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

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
    const user = userEvent.setup()
    const { unmount } = render(<MatchPage />)

    await user.click(
      await screen.findByRole('button', { name: MATCH_COPY.submit }),
    )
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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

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

    const groupHeadings = await screen.findAllByRole('heading', {
      level: 3,
    })
    expect(groupHeadings.map((heading) => heading.textContent)).toEqual([
      MATCH_COPY.outcomeGroups.matches,
      MATCH_COPY.outcomeGroups.unknown,
      MATCH_COPY.outcomeGroups.does_not_match,
    ])

    const card = screen
      .getByRole('heading', { level: 4, name: 'Match Program' })
      .closest('article')
    expect(card).not.toBeNull()
    const cardWithin = within(card as HTMLElement)

    expect(cardWithin.getByText('Match with recorded draft rules'))
      .toBeInTheDocument()
    expect(cardWithin.getByText('Checked 1 recorded draft rule(s).'))
      .toBeInTheDocument()
    expect(cardWithin.getByText('Draft · not verified')).toBeInTheDocument()
    expect(cardWithin.getAllByText(MATCH_COPY.tags.mandatory)).toHaveLength(2)
    expect(
      cardWithin.getByRole('link', { name: 'Match Program' }),
    ).toHaveAttribute('href', '/schemes/1')

    const ruleItems = cardWithin.getAllByRole('listitem')
    expect(ruleItems[0]).toHaveTextContent(MATCH_COPY.ruleStatus.satisfied)
    expect(ruleItems[1]).toHaveTextContent(
      MATCH_COPY.ruleStatus.not_applicable,
    )
    expect(ruleItems[1]).toHaveClass('match-rule--muted')
  })

  it('shows the API disclaimer before the groups', async () => {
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

    const note = await screen.findByText(disclaimer)
    expect(note).toBeInTheDocument()

    const firstGroup = screen.getByRole('heading', {
      name: MATCH_COPY.outcomeGroups.matches,
    })
    expect(
      note.compareDocumentPosition(firstGroup) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('lists unanswered questions and keeps answers on Change answers', async () => {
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
                unanswered_question_codes: ['age'],
              }),
            ],
          }),
        ),
    })
    const user = userEvent.setup()
    render(<MatchPage />)

    await user.selectOptions(
      await screen.findByLabelText(stateQuestion.label),
      'KA',
    )
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

    expect(
      await screen.findByRole('heading', {
        name: MATCH_COPY.unansweredHeading,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(ageQuestion.label)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.changeAnswers }),
    )

    expect(screen.getByLabelText(stateQuestion.label)).toHaveValue('KA')
    expect(screen.getByLabelText(ageQuestion.label)).toHaveFocus()
  })

  it('shows rules whose DB description contains a forbidden word verbatim', async () => {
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
      await screen.findByText(
        'The applicant is eligible under this recorded condition.',
      ),
    ).toBeInTheDocument()
  })

  it('shows a note when an answered question affects no rule', async () => {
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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

    expect(
      await screen.findByText(
        `${MATCH_COPY.unaffectedHeading} ${ageQuestion.label}`,
      ),
    ).toBeInTheDocument()
  })

  it('hides the note when every answered question affects a rule', async () => {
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
    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.submit }),
    )

    await screen.findByRole('heading', { name: MATCH_COPY.resultsHeading })
    expect(
      screen.queryByText(/These answers did not affect any result:/),
    ).not.toBeInTheDocument()
  })
})

describe('MatchPage authored text', () => {
  it('uses no forbidden words on the rendered form', async () => {
    installFetch()
    render(<MatchPage />)

    await readyForm()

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
    expect(pageText).toContain('Draft · not verified')
    expect(findForbiddenWords(pageText)).toEqual([])
  })
})
