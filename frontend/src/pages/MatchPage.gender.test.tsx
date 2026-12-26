import { render, screen, within } from '@testing-library/react'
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

const genderQuestion: Question = {
  id: 1,
  category_id: null,
  field_key: 'gender',
  label: 'What is your gender?',
  why_we_ask: 'We compare this with any recorded rule about gender.',
  answer_type: 'single_choice',
  options_json: [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ],
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const ageQuestion: Question = {
  id: 2,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: 'Many schemes have age limits.',
  answer_type: 'number',
  options_json: null,
  display_order: 2,
  help_text: 'Use whole years.',
  depends_on_key: null,
  depends_on_value: null,
}

const incomeQuestion: Question = {
  id: 3,
  category_id: null,
  field_key: 'annual_family_income',
  label: 'What is your yearly family income?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 3,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const stateQuestion: Question = {
  id: 4,
  category_id: null,
  field_key: 'state',
  label: 'Which state do you live in?',
  why_we_ask: null,
  answer_type: 'single_choice',
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
  ],
  display_order: 4,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const allQuestions: Question[] = [
  genderQuestion,
  ageQuestion,
  incomeQuestion,
  stateQuestion,
]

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

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchPage gender question on page 1', () => {
  it('renders Gender first as required pills, then Age and the other common questions', async () => {
    installFetch()
    renderPage()

    const group = await screen.findByRole('group', {
      name: genderQuestion.label,
    })
    expect(group).toHaveAttribute('aria-required', 'true')
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['male', 'female', 'other'])
    for (const label of ['Male', 'Female', 'Other']) {
      expect(within(group).getByRole('radio', { name: label })).toBeInTheDocument()
    }
    expect(within(group).queryByRole('textbox')).not.toBeInTheDocument()

    const ageInput = screen.getByLabelText(ageQuestion.label)
    const incomeInput = screen.getByLabelText(incomeQuestion.label)
    const stateSelect = screen.getByLabelText(stateQuestion.label)
    expect(ageInput).toHaveAttribute('aria-required', 'true')
    expect(incomeInput).not.toHaveAttribute('aria-required')
    expect(stateSelect).not.toHaveAttribute('aria-required')
    expect(screen.getAllByText('*', { exact: true })).toHaveLength(2)

    expect(
      group.compareDocumentPosition(ageInput) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      ageInput.compareDocumentPosition(incomeInput) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      incomeInput.compareDocumentPosition(stateSelect) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('blocks Next with blank gender and age, marks both and focuses the first gender option', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const group = await screen.findByRole('group', {
      name: genderQuestion.label,
    })
    const ageInput = screen.getByLabelText(ageQuestion.label)
    await user.click(nextButton())

    const alerts = screen.getAllByRole('alert')
    expect(alerts.map((alert) => alert.textContent)).toEqual([
      MATCH_COPY.errors.genderRequired,
      MATCH_COPY.errors.ageRequired,
    ])
    expect(progressText()).toBe(MATCH_COPY.progress(1, 3))
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-gender-error'),
    )
    expect(ageInput).toHaveAttribute('aria-invalid', 'true')
    expect(
      within(group).getByRole('radio', { name: 'Male' }),
    ).toHaveFocus()
  })

  it('blocks Next when gender is blank even if age is filled', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const group = await screen.findByRole('group', {
      name: genderQuestion.label,
    })
    const ageInput = screen.getByLabelText(ageQuestion.label)
    const stateSelect = screen.getByLabelText(stateQuestion.label)
    await user.type(ageInput, '42')
    await user.click(nextButton())

    expect(screen.getByRole('alert')).toHaveTextContent(
      MATCH_COPY.errors.genderRequired,
    )
    expect(screen.queryByText(MATCH_COPY.errors.ageRequired)).not.toBeInTheDocument()
    expect(progressText()).toBe(MATCH_COPY.progress(1, 3))
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(ageInput).not.toHaveAttribute('aria-invalid')
    expect(stateSelect).not.toHaveAttribute('aria-invalid')
    expect(
      within(group).getByRole('radio', { name: 'Male' }),
    ).toHaveFocus()
  })

  it('clears the gender error as soon as an option is chosen', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const group = await screen.findByRole('group', {
      name: genderQuestion.label,
    })
    await user.click(nextButton())
    expect(screen.getAllByRole('alert')).toHaveLength(2)

    await user.click(within(group).getByRole('radio', { name: 'Female' }))

    expect(screen.queryByText(MATCH_COPY.errors.genderRequired)).not.toBeInTheDocument()
    expect(screen.getByText(MATCH_COPY.errors.ageRequired)).toBeInTheDocument()
    expect(group).not.toHaveAttribute('aria-invalid')
    expect(group).not.toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-gender-error'),
    )
  })

  it('advances once gender and age are filled and shows gender on review', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage()

    const group = await screen.findByRole('group', {
      name: genderQuestion.label,
    })
    await user.click(within(group).getByRole('radio', { name: 'Female' }))
    await user.type(screen.getByLabelText(ageQuestion.label), '42')
    await user.click(nextButton())

    expect(progressText()).toBe(MATCH_COPY.progress(2, 3))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await user.click(nextButton())

    expect(progressText()).toBe(MATCH_COPY.progress(3, 3))
    expect(screen.getByText(genderQuestion.label)).toBeInTheDocument()
    expect(screen.getByText('Female')).toBeInTheDocument()
  })

  it('shows the translated gender label, options and error in Hindi', async () => {
    installFetch()
    const user = userEvent.setup()
    renderPage('hi')

    const display = localizeQuestion(genderQuestion, 'hi')
    const group = await screen.findByRole('group', { name: display.label })
    expect(
      within(group).getByRole('radio', { name: display.options_json?.[1]?.label }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: DICTIONARIES.hi.match.next }),
    )

    expect(
      screen.getAllByRole('alert').map((alert) => alert.textContent),
    ).toContain(DICTIONARIES.hi.match.errors.genderRequired)
    expect(DICTIONARIES.hi.match.errors.genderRequired).not.toBe(
      MATCH_COPY.errors.genderRequired,
    )
    expect(
      within(group).getByRole('radio', {
        name: display.options_json?.[0]?.label,
      }),
    ).toHaveFocus()
  })
})
