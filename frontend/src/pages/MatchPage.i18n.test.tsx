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
import { MATCH_COPY, findForbiddenWordsInLanguage } from './matchCopy'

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

const allQuestions: Question[] = [ageQuestion, stateQuestion, categoryQuestion]

const educationCategory = {
  code: 'education',
  id: 1,
  name: 'Education',
} as const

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
    if (url.includes('/match')) {
      return Promise.resolve(
        jsonResponse({ disclaimer: 'Draft comparison only.', results: [] }),
      )
    }
    if (url.includes('/programs')) {
      return Promise.resolve(
        jsonResponse({ items: [{ id: 1 }], total: 1, limit: 100, offset: 0 }),
      )
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Seed like the app does: the chosen code in sessionStorage, then the provider. */
function renderMatch(code: LanguageCode) {
  window.sessionStorage.setItem('jansahay.lang', code)
  return render(
    <LanguageProvider>
      <SearchFlowContext.Provider
        value={{ category: educationCategory, setCategory: () => {} }}
      >
        <MatchPage />
      </SearchFlowContext.Provider>
    </LanguageProvider>,
  )
}

function bodyText(): string {
  return document.body.textContent ?? ''
}

function answerInput(code: LanguageCode): Promise<HTMLElement> {
  return screen.findByLabelText(localizeQuestion(ageQuestion, code).label)
}

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const TRANSLATED_CODES: LanguageCode[] = ['hi', 'kn', 'ta', 'te']

describe.each(TRANSLATED_CODES)(
  'MatchPage translated wizard (%s)',
  (code) => {
    const dict = DICTIONARIES[code]
    const age = localizeQuestion(ageQuestion, code)
    const state = localizeQuestion(stateQuestion, code)
    const category = localizeQuestion(categoryQuestion, code)
    const stateKa =
      state.options_json?.find((option) => option.value === 'KA')?.label ??
      'Karnataka'

    it('shows translated question text on pages 1-2 and review', async () => {
      installFetch()
      const user = userEvent.setup()
      renderMatch(code)

      const ageInput = await answerInput(code)
      expect(ageInput).toBeInTheDocument()

      // Page 1: our copy and the API question text are both translated.
      expect(
        screen.getByRole('heading', { name: dict.match.commonQuestions }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: dict.match.title }),
      ).toBeInTheDocument()
      expect(dict.match.title).not.toBe(DICTIONARIES.en.match.title)
      expect(screen.getByText(dict.landing.englishNote)).toBeInTheDocument()
      expect(screen.getByLabelText(age.label)).toBeInTheDocument()
      expect(screen.getByText(age.why_we_ask ?? '')).toBeInTheDocument()
      expect(screen.getByText(age.help_text ?? '')).toBeInTheDocument()
      expect(screen.getByLabelText(state.label)).toBeInTheDocument()
      expect(
        screen.getByRole('option', { name: dict.match.notAnsweredOption }),
      ).toBeInTheDocument()
      expect(screen.getByRole('option', { name: stateKa }))
        .toBeInTheDocument()
      expect(findForbiddenWordsInLanguage(bodyText(), code)).toEqual([])

      await user.type(screen.getByLabelText(age.label), '42')
      await user.selectOptions(screen.getByLabelText(state.label), 'KA')

      // Page 2: category name and question text are translated.
      await user.click(
        screen.getByRole('button', { name: dict.match.next }),
      )
      expect(await screen.findByLabelText(category.label))
        .toBeInTheDocument()
      expect(
        screen.getByRole('heading', {
          name: dict.landing.categories.education,
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: dict.match.back }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: dict.match.next }),
      ).toBeInTheDocument()
      expect(dict.match.next).not.toBe(DICTIONARIES.en.match.next)
      expect(findForbiddenWordsInLanguage(bodyText(), code)).toEqual([])

      // Review: translated headings, labels and option text.
      await user.click(
        screen.getByRole('button', { name: dict.match.next }),
      )

      expect(
        await screen.findByRole('heading', { name: dict.match.reviewHeading }),
      ).toBeInTheDocument()
      expect(dict.match.reviewHeading).not.toBe(
        DICTIONARIES.en.match.reviewHeading,
      )
      expect(screen.getByText(dict.match.reviewNote)).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: dict.match.commonQuestions }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('heading', {
          name: dict.landing.categories.education,
        }),
      ).toBeInTheDocument()
      expect(screen.getByText(age.label)).toBeInTheDocument()
      expect(screen.getByText(category.label)).toBeInTheDocument()
      expect(screen.getByText('42')).toBeInTheDocument()
      expect(
        screen.getAllByRole('button', { name: dict.match.changePage }),
      ).toHaveLength(2)
      expect(
        screen.getByRole('button', { name: dict.match.back }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: dict.match.seeResults }),
      ).toBeInTheDocument()
      // The unanswered category question uses this language's "not answered".
      expect(screen.getByText(dict.match.notAnsweredOption))
        .toBeInTheDocument()
      expect(findForbiddenWordsInLanguage(bodyText(), code)).toEqual([])
    })

    it('keeps the English default copy out of the wizard', async () => {
      installFetch()
      renderMatch(code)

      await answerInput(code)
      expect(screen.queryByText(MATCH_COPY.title)).not.toBeInTheDocument()
      expect(
        screen.queryByText(MATCH_COPY.commonQuestions),
      ).not.toBeInTheDocument()
      expect(screen.queryByText(MATCH_COPY.next)).not.toBeInTheDocument()
    })
  },
)

describe('MatchPage translated wizard storage', () => {
  it('keeps answers out of the URL and browser storage (hi)', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    renderMatch('hi')

    await user.type(await answerInput('hi'), '42')
    await user.selectOptions(
      screen.getByLabelText(localizeQuestion(stateQuestion, 'hi').label),
      'KA',
    )

    await user.click(
      screen.getByRole('button', { name: DICTIONARIES.hi.match.next }),
    )
    await screen.findByLabelText(
      localizeQuestion(categoryQuestion, 'hi').label,
    )
    await user.click(
      screen.getByRole('button', { name: DICTIONARIES.hi.match.next }),
    )
    await screen.findByRole('heading', {
      name: DICTIONARIES.hi.match.reviewHeading,
    })

    expect(fetchMock).toHaveBeenCalled()
    expect(window.location.search).toBe('')
    expect(window.localStorage.length).toBe(0)
    expect(Object.keys(window.sessionStorage)).toEqual(['jansahay.lang'])
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
  })
})
