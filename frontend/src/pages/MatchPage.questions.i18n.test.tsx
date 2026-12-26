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
import { findForbiddenWordsInLanguage } from './matchCopy'

function makeQuestion(
  overrides: Partial<Question> & Pick<Question, 'field_key'>,
): Question {
  const { field_key: fieldKey, ...rest } = overrides
  return {
    id: 1,
    category_id: null,
    field_key: fieldKey,
    label: 'English question text from the API',
    why_we_ask: 'English why text from the API',
    answer_type: 'number',
    options_json: null,
    display_order: 1,
    help_text: null,
    depends_on_key: null,
    depends_on_value: null,
    ...rest,
  }
}

const ageQuestion = makeQuestion({
  id: 1,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: 'Many schemes have a minimum and maximum age.',
  display_order: 1,
})

const incomeQuestion = makeQuestion({
  id: 2,
  field_key: 'annual_family_income',
  label: 'What is your total annual family income (in rupees)?',
  why_we_ask: 'Many schemes are only for families below an income limit.',
  display_order: 2,
})

const stateQuestion = makeQuestion({
  id: 3,
  field_key: 'state',
  label: 'Which state or union territory do you live in?',
  why_we_ask: 'Some schemes are only available in certain states.',
  answer_type: 'single_choice',
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
  ],
  display_order: 3,
})

const futureQuestion = makeQuestion({
  id: 4,
  field_key: 'future_question_not_in_map',
  label: 'Future English question',
  why_we_ask: 'Future English why',
  display_order: 4,
})

const socialQuestion = makeQuestion({
  id: 5,
  category_id: 1,
  field_key: 'social_category',
  label: 'Which social category do you belong to?',
  why_we_ask: 'Optional. Used only to match schemes meant for specific communities.',
  answer_type: 'single_choice',
  options_json: [
    { value: 'sc', label: 'Scheduled Caste (SC)' },
    { value: 'general', label: 'General' },
  ],
  display_order: 1,
})

const admittedQuestion = makeQuestion({
  id: 6,
  category_id: 1,
  field_key: 'admitted_to_quality_institution',
  label:
    'Have you got admission to a course at an institution on the PM-Vidyalaxmi list of quality higher education institutions?',
  why_we_ask:
    'The PM-Vidyalaxmi education loan is for students admitted to listed quality institutions.',
  answer_type: 'single_choice',
  options_json: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ],
  display_order: 2,
})

const allQuestions = [
  ageQuestion,
  incomeQuestion,
  stateQuestion,
  futureQuestion,
  socialQuestion,
  admittedQuestion,
]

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
  const matchBodies: unknown[] = []
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse(allQuestions))
    }
    if (url.includes('/match')) {
      matchBodies.push(
        typeof init?.body === 'string' ? JSON.parse(init.body) : null,
      )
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
  return matchBodies
}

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

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const TRANSLATED_CODES: LanguageCode[] = ['hi', 'kn', 'ta', 'te']

describe.each(TRANSLATED_CODES)(
  'MatchPage translated question content (%s)',
  (code) => {
    const dict = DICTIONARIES[code]

    it('translates question labels, why text, option text and category heading', async () => {
      const matchBodies = installFetch()
      const user = userEvent.setup()
      renderMatch(code)

      const age = localizeQuestion(ageQuestion, code)
      const income = localizeQuestion(incomeQuestion, code)
      const state = localizeQuestion(stateQuestion, code)
      const social = localizeQuestion(socialQuestion, code)
      const admitted = localizeQuestion(admittedQuestion, code)
      const stateKa =
        state.options_json?.find((option) => option.value === 'KA')?.label ??
        'Karnataka'
      const general =
        social.options_json?.find((option) => option.value === 'general')
          ?.label ?? 'General'
      const admittedYes =
        admitted.options_json?.find((option) => option.value === 'yes')
          ?.label ?? 'Yes'

      // Page 1: translated labels/why while an unmapped field stays English.
      expect(await screen.findByLabelText(age.label)).toBeInTheDocument()
      expect(screen.getByText(age.why_we_ask ?? '')).toBeInTheDocument()
      expect(screen.getByLabelText(income.label)).toBeInTheDocument()
      expect(screen.getByLabelText(state.label)).toBeInTheDocument()
      expect(screen.getByRole('option', { name: stateKa }))
        .toBeInTheDocument()
      expect(
        screen.getByLabelText('Future English question'),
      ).toBeInTheDocument()
      expect(screen.getByText('Future English why')).toBeInTheDocument()
      expect(age.label).not.toBe(ageQuestion.label)
      expect(income.label).not.toBe(incomeQuestion.label)
      expect(state.label).not.toBe(stateQuestion.label)
      expect(social.label).not.toBe(socialQuestion.label)
      expect(admitted.label).not.toBe(admittedQuestion.label)
      expect(stateKa).not.toBe('Karnataka')
      expect(general).not.toBe('General')
      expect(admittedYes).not.toBe('Yes')
      expect(findForbiddenWordsInLanguage(document.body.textContent ?? '', code))
        .toEqual([])

      await user.type(screen.getByLabelText(age.label), '42')
      await user.type(screen.getByLabelText(income.label), '200000')
      await user.selectOptions(screen.getByLabelText(state.label), 'KA')

      await user.click(screen.getByRole('button', { name: dict.match.next }))

      // Page 2: translated category heading and question labels/options.
      expect(
        await screen.findByRole('heading', {
          name: dict.landing.categories.education,
        }),
      ).toBeInTheDocument()
      expect(screen.getByLabelText(social.label)).toBeInTheDocument()
      expect(screen.getByText(social.why_we_ask ?? '')).toBeInTheDocument()
      expect(screen.getByRole('option', { name: general }))
        .toBeInTheDocument()
      const admittedGroup = screen.getByRole('group', {
        name: admitted.label,
      })
      expect(admittedGroup).toBeInTheDocument()
      expect(screen.getByText(admitted.why_we_ask ?? '')).toBeInTheDocument()
      expect(
        within(admittedGroup).getByRole('radio', { name: admittedYes }),
      ).toBeInTheDocument()

      await user.selectOptions(screen.getByLabelText(social.label), 'general')
      await user.click(screen.getByRole('radio', { name: admittedYes }))
      await user.click(screen.getByRole('button', { name: dict.match.next }))

      // Review: translated labels and translated option text, raw values kept.
      expect(
        await screen.findByRole('heading', { name: dict.match.reviewHeading }),
      ).toBeInTheDocument()
      expect(screen.getByText(age.label)).toBeInTheDocument()
      expect(screen.getByText(income.label)).toBeInTheDocument()
      expect(screen.getByText(state.label)).toBeInTheDocument()
      expect(screen.getByText(social.label)).toBeInTheDocument()
      expect(screen.getByText(admitted.label)).toBeInTheDocument()
      expect(screen.getByText(general)).toBeInTheDocument()
      expect(screen.getByText(admittedYes)).toBeInTheDocument()
      expect(screen.getByText('Future English question')).toBeInTheDocument()

      await user.click(
        screen.getByRole('button', { name: dict.match.seeResults }),
      )

      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: dict.match.resultsHeading,
        }),
      ).toBeInTheDocument()

      // POST body keeps raw field keys and values; no translated text leaks.
      expect(matchBodies).toHaveLength(1)
      expect(matchBodies[0]).toEqual({
        answers: {
          age: 42,
          annual_family_income: 200000,
          state: 'KA',
          social_category: 'general',
          admitted_to_quality_institution: 'yes',
        },
      })

      expect(window.location.search).toBe('')
      expect(window.localStorage.length).toBe(0)
      expect(Object.keys(window.sessionStorage)).toEqual(['jansahay.lang'])
      expect(window.sessionStorage.getItem('jansahay.lang')).toBe(code)
      expect(findForbiddenWordsInLanguage(document.body.textContent ?? '', code))
        .toEqual([])
    })
  },
)
