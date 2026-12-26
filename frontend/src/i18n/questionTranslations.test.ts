import { describe, expect, it } from 'vitest'

import type { Question } from '../api/types'
import { buildAnswers } from '../pages/matchAnswers'
import { answerText } from '../pages/matchWizard'
import { findForbiddenWordsInLanguage } from '../pages/matchCopy'

import {
  QUESTION_TRANSLATIONS,
  TRANSLATED_STATE_VALUES,
  localizeQuestion,
} from './questionTranslations'
import type { TranslatedLanguage } from './questionTranslations'

const FIELD_KEYS = [
  'gender',
  'age',
  'annual_family_income',
  'state',
  'business_sector',
  'loan_amount_needed',
  'social_category',
  'owns_agricultural_land',
  'farming_status',
  'admitted_to_quality_institution',
] as const

const STATE_CODES = [
  'AN',
  'AP',
  'AR',
  'AS',
  'BR',
  'CH',
  'CG',
  'DH',
  'DL',
  'GA',
  'GJ',
  'HR',
  'HP',
  'JK',
  'JH',
  'KA',
  'KL',
  'LA',
  'LD',
  'MP',
  'MH',
  'MN',
  'ML',
  'MZ',
  'NL',
  'OD',
  'PY',
  'PB',
  'RJ',
  'SK',
  'TN',
  'TS',
  'TR',
  'UP',
  'UK',
  'WB',
] as const

const OPTION_VALUES: Record<string, string[]> = {
  gender: ['male', 'female', 'other'],
  state: [...STATE_CODES],
  business_sector: [
    'manufacturing',
    'trading',
    'services',
    'agri_allied',
    'street_vending',
  ],
  social_category: ['sc', 'st', 'obc', 'general', 'prefer_not_to_say'],
  owns_agricultural_land: ['yes', 'no'],
  farming_status: ['owner_cultivator', 'tenant_or_sharecropper', 'not_farming'],
  admitted_to_quality_institution: ['yes', 'no'],
}

const TRANSLATED_CODES: TranslatedLanguage[] = ['hi', 'kn', 'ta', 'te']

function makeQuestion(
  overrides: Partial<Question> & Pick<Question, 'field_key'>,
): Question {
  const { field_key: fieldKey, ...rest } = overrides
  return {
    id: 1,
    category_id: null,
    field_key: fieldKey,
    label: 'English label from the API',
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

function englishLabelFor(value: string): string {
  return `English label for ${value}`
}

const stateQuestion = makeQuestion({
  field_key: 'state',
  answer_type: 'single_choice',
  options_json: STATE_CODES.map((value) => ({
    value,
    label: englishLabelFor(value),
  })),
})

const socialQuestion = makeQuestion({
  field_key: 'social_category',
  answer_type: 'single_choice',
  options_json: OPTION_VALUES.social_category.map((value) => ({
    value,
    label: englishLabelFor(value),
  })),
})

const ageQuestion = makeQuestion({
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: 'Many schemes have a minimum and maximum age.',
})

function stringsOf(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value]
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(stringsOf)
  }
  return []
}

describe('question translation completeness', () => {
  it('defines all ten field keys in every translated language', () => {
    for (const code of TRANSLATED_CODES) {
      expect(Object.keys(QUESTION_TRANSLATIONS[code]).sort(), code).toEqual(
        [...FIELD_KEYS].sort(),
      )
    }
  })

  it('has a label and why_we_ask for every question', () => {
    for (const code of TRANSLATED_CODES) {
      for (const fieldKey of FIELD_KEYS) {
        const entry = QUESTION_TRANSLATIONS[code][fieldKey]
        expect(entry?.label?.trim(), `${code}.${fieldKey}.label`)
          .not.toBe('')
        expect(entry?.why_we_ask?.trim(), `${code}.${fieldKey}.why`)
          .not.toBe('')
      }
    }
  })

  it('covers every option value for every choice question', () => {
    for (const code of TRANSLATED_CODES) {
      for (const [fieldKey, values] of Object.entries(OPTION_VALUES)) {
        const options = QUESTION_TRANSLATIONS[code][fieldKey]?.options ?? {}
        expect(Object.keys(options).sort(), `${code}.${fieldKey}`).toEqual(
          [...values].sort(),
        )
      }
    }
  })

  it('hard-asserts all 35 state codes in every language', () => {
    expect([...TRANSLATED_STATE_VALUES].sort()).toEqual([...STATE_CODES].sort())

    for (const code of TRANSLATED_CODES) {
      const options = QUESTION_TRANSLATIONS[code].state?.options ?? {}
      expect(Object.keys(options).sort(), code).toEqual(
        [...STATE_CODES].sort(),
      )
      for (const stateCode of STATE_CODES) {
        expect(options[stateCode]?.trim(), `${code}.${stateCode}`)
          .not.toBe('')
      }
    }
  })

  it('keeps PM-Vidyalaxmi in English inside the admitted-institution label', () => {
    for (const code of TRANSLATED_CODES) {
      const entry =
        QUESTION_TRANSLATIONS[code].admitted_to_quality_institution
      expect(entry?.label, code).toContain('PM-Vidyalaxmi')
      expect(entry?.why_we_ask, code).toContain('PM-Vidyalaxmi')
    }
  })

  it('uses no forbidden words in any new string', () => {
    for (const code of TRANSLATED_CODES) {
      for (const text of stringsOf(QUESTION_TRANSLATIONS[code])) {
        expect(
          findForbiddenWordsInLanguage(text, code),
          `${code}: ${text}`,
        ).toEqual([])
      }
    }
  })
})

describe('localizeQuestion', () => {
  it('returns translated display text but keeps field_key and option values', () => {
    for (const code of TRANSLATED_CODES) {
      const original = JSON.parse(JSON.stringify(stateQuestion)) as Question
      const display = localizeQuestion(original, code)
      const translation = QUESTION_TRANSLATIONS[code].state

      expect(display.label).toBe(translation?.label)
      expect(display.why_we_ask).toBe(translation?.why_we_ask)
      expect(display.options_json?.map((option) => option.value)).toEqual([
        ...STATE_CODES,
      ])
      expect(display.options_json?.[0]?.label).toBe(
        translation?.options?.AN,
      )
      expect(original).toEqual(stateQuestion)
    }
  })

  it('falls back to English independently for unknown keys and missing options', () => {
    const unknown = makeQuestion({
      field_key: 'future_question',
      label: 'Future English label',
      why_we_ask: 'Future English why',
      answer_type: 'single_choice',
      options_json: [
        { value: 'one', label: 'English one' },
        { value: 'two', label: 'English two' },
      ],
      help_text: 'Future English help',
    })

    const display = localizeQuestion(unknown, 'hi')
    expect(display).toEqual({
      label: 'Future English label',
      why_we_ask: 'Future English why',
      help_text: 'Future English help',
      options_json: [
        { value: 'one', label: 'English one' },
        { value: 'two', label: 'English two' },
      ],
    })

    const extraOption = makeQuestion({
      field_key: 'state',
      answer_type: 'single_choice',
      options_json: [{ value: 'ZZ', label: 'Unknown state' }],
    })
    const stateDisplay = localizeQuestion(extraOption, 'hi')
    expect(stateDisplay.options_json?.[0]).toEqual({
      value: 'ZZ',
      label: 'Unknown state',
    })
  })

  it('keeps the API help text when the translation has no help_text yet', () => {
    const withHelp = makeQuestion({
      field_key: 'age',
      help_text: 'API help text',
    })
    const display = localizeQuestion(withHelp, 'kn')
    expect(display.help_text).toBe('API help text')
    expect(display.label).toBe(QUESTION_TRANSLATIONS.kn.age?.label)
  })

  it('returns the API text unchanged for English', () => {
    expect(localizeQuestion(stateQuestion, 'en')).toEqual({
      label: stateQuestion.label,
      why_we_ask: stateQuestion.why_we_ask,
      help_text: stateQuestion.help_text,
      options_json: stateQuestion.options_json,
    })
  })
})

describe('raw answers stay raw', () => {
  it('shows a translated option label on review while keeping the raw value', () => {
    const hi = localizeQuestion(socialQuestion, 'hi')
    const general = hi.options_json?.find(
      (option) => option.value === 'general',
    )
    expect(general?.label).toBe(
      QUESTION_TRANSLATIONS.hi.social_category?.options?.general,
    )

    const text = answerText(socialQuestion, { social_category: 'general' }, undefined, 'hi')
    expect(text).toBe(general?.label)
  })

  it('builds the same API answers regardless of display language', () => {
    const { answers } = buildAnswers([stateQuestion], { state: 'KA' })
    expect(answers).toEqual({ state: 'KA' })

    const localized = localizeQuestion(stateQuestion, 'ta')
    expect(localized.options_json?.find((option) => option.value === 'KA'))
      .toBeDefined()
  })

  it('keeps the English question text available as fallback', () => {
    const display = localizeQuestion(ageQuestion, 'en')
    expect(display.label).toBe('What is your age?')
    expect(display.why_we_ask).toBe(
      'Many schemes have a minimum and maximum age.',
    )
  })
})
