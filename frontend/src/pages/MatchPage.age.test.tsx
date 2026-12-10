import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Question } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'
import { SearchFlowContext } from '../state/searchFlowContext'

import { MatchPage } from './MatchPage'
import { MATCH_COPY } from './matchCopy'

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

const allQuestions: Question[] = [ageQuestion, stateQuestion]

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function installFetch() {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse(allQuestions))
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderPage(code: LanguageCode | null = null) {
  if (code === null) {
    return render(<MatchPage />)
  }
  window.sessionStorage.setItem('jansahay.lang', code)
  return render(
    <LanguageProvider>
      <SearchFlowContext.Provider
        value={{ category: null, setCategory: () => {} }}
      >
        <MatchPage />
      </SearchFlowContext.Provider>
    </LanguageProvider>,
  )
}

function progressText(): string {
  for (const node of screen.queryAllByRole('status')) {
    const text = (node.textContent ?? '').trim()
    if (/^[123]\/3$/.test(text)) {
      return text
    }
  }
  return ''
}

function nextButton(): HTMLElement {
  return screen.getByRole('button', { name: MATCH_COPY.next })
}

async function showBlankAgeError() {
  const user = userEvent.setup()
  await user.click(nextButton())
  return user
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchPage age requirement on page 1', () => {
  it('blocks Next with blank age, stays on page 1, marks and focuses the field', async () => {
    installFetch()
    renderPage()

    const ageInput = await screen.findByLabelText(ageQuestion.label)
    await showBlankAgeError()

    const error = screen.getByRole('alert')
    expect(error).toHaveTextContent(MATCH_COPY.errors.ageRequired)
    expect(error).toHaveAttribute('id', 'question-age-error')
    expect(progressText()).toBe(MATCH_COPY.progress(1, 3))
    expect(
      screen.getByRole('heading', { name: MATCH_COPY.commonQuestions }),
    ).toBeInTheDocument()

    expect(ageInput).toHaveAttribute('aria-invalid', 'true')
    expect(ageInput).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-age-error'),
    )
    expect(ageInput).toHaveFocus()
  })

  it('treats a whitespace-only age as blank', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const ageInput = await screen.findByLabelText(ageQuestion.label)
    await user.type(ageInput, '   ')
    await user.click(nextButton())

    expect(screen.getByRole('alert')).toHaveTextContent(
      MATCH_COPY.errors.ageRequired,
    )
    expect(progressText()).toBe(MATCH_COPY.progress(1, 3))
    expect(ageInput).toHaveAttribute('aria-invalid', 'true')
    expect(ageInput).toHaveFocus()
  })

  it('clears the error as soon as the user types a value', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const ageInput = await screen.findByLabelText(ageQuestion.label)
    await user.click(nextButton())
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(ageInput, '3')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(ageInput).not.toHaveAttribute('aria-invalid')
    expect(ageInput).not.toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-age-error'),
    )
  })

  it('advances to page 2 when age is filled', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const ageInput = await screen.findByLabelText(ageQuestion.label)
    await user.type(ageInput, '42')
    await user.click(nextButton())

    expect(progressText()).toBe(MATCH_COPY.progress(2, 3))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the translated error and focus in Hindi', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage('hi')

    const ageInput = await screen.findByLabelText(
      localizeQuestion(ageQuestion, 'hi').label,
    )
    await user.click(
      screen.getByRole('button', { name: DICTIONARIES.hi.match.next }),
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(DICTIONARIES.hi.match.errors.ageRequired)
    expect(DICTIONARIES.hi.match.errors.ageRequired).not.toBe(
      MATCH_COPY.errors.ageRequired,
    )
    expect(ageInput).toHaveFocus()
  })

  it('adds no error or invalid state to other questions', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const ageInput = await screen.findByLabelText(ageQuestion.label)
    const stateSelect = screen.getByLabelText(stateQuestion.label)
    await user.click(nextButton())

    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(ageInput).toHaveAttribute('aria-invalid', 'true')
    expect(stateSelect).not.toHaveAttribute('aria-invalid')
    expect(stateSelect).not.toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-state-error'),
    )

    await user.type(ageInput, '42')
    expect(stateSelect).not.toHaveAttribute('aria-invalid')
  })
})
