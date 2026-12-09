import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { Question } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'
import { findForbiddenWordsInLanguage } from '../pages/matchCopy'
import { formatQuestionOfTotal } from '../pages/matchWizard'

import { QuestionField } from './QuestionField'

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

const incomeQuestion: Question = {
  id: 2,
  category_id: null,
  field_key: 'annual_family_income',
  label: 'What is your yearly family income?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 2,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const translatedLanguages: Array<Exclude<LanguageCode, 'en'>> = ['hi', 'kn', 'ta', 'te']

afterEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe.each(translatedLanguages)('QuestionField in %s', (code) => {
  function renderFields() {
    window.sessionStorage.setItem('jansahay.lang', code)
    return render(
      <LanguageProvider>
        <QuestionField
          question={ageQuestion}
          value=""
          error={null}
          shouldFocus={false}
          position={{ current: 2, total: 5 }}
          onChange={() => undefined}
        />
        <QuestionField
          question={incomeQuestion}
          value=""
          error={null}
          shouldFocus={false}
          position={{ current: 3, total: 5 }}
          onChange={() => undefined}
        />
      </LanguageProvider>,
    )
  }

  it('renders the translated question number and input hints', () => {
    const dict = DICTIONARIES[code]
    renderFields()

    expect(
      screen.getByText(
        formatQuestionOfTotal(dict.match.questionOfTotal, {
          current: 2,
          total: 5,
        }),
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(localizeQuestion(ageQuestion, code).label),
    ).toHaveAttribute('placeholder', dict.match.placeholderNumber)
    expect(
      screen.getByLabelText(localizeQuestion(incomeQuestion, code).label),
    ).toHaveAttribute('placeholder', dict.match.placeholderMoney)
  })

  it('keeps every rendered string free of forbidden words', () => {
    renderFields()

    const text = document.body.textContent ?? ''
    expect(findForbiddenWordsInLanguage(text, code)).toEqual([])
    // Answers never reach storage; only the chosen language is stored.
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe(code)
  })
})
