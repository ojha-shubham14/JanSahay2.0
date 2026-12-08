import { describe, expect, it } from 'vitest'

import type { Question } from '../api/types'

import { MATCH_COPY } from './matchCopy'
import {
  allWizardQuestions,
  answerText,
  isMoneyField,
  isSupportedQuestion,
  isWizardStep,
  pageOfFirstUnanswered,
  pageOfQuestion,
  pageQuestions,
  splitQuestions,
  stepAfter,
  stepBefore,
  WIZARD_PAGE_COUNT,
} from './matchWizard'

let nextId = 1

function makeQuestion(
  overrides: Partial<Question> &
    Pick<Question, 'field_key' | 'answer_type' | 'category_id'>,
): Question {
  const { field_key, answer_type, category_id, ...rest } = overrides
  const id = nextId
  nextId += 1
  return {
    id,
    category_id,
    field_key,
    label: field_key,
    why_we_ask: null,
    answer_type,
    options_json: null,
    display_order: id,
    help_text: null,
    depends_on_key: null,
    depends_on_value: null,
    ...rest,
  } as Question
}

const age = makeQuestion({
  field_key: 'age',
  answer_type: 'number',
  category_id: null,
  display_order: 2,
})
const income = makeQuestion({
  field_key: 'annual_family_income',
  answer_type: 'number',
  category_id: null,
  display_order: 1,
})
const state = makeQuestion({
  field_key: 'state',
  answer_type: 'single_choice',
  category_id: null,
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
  ],
})
const socialCategory = makeQuestion({
  field_key: 'social_category',
  answer_type: 'single_choice',
  category_id: 1,
  options_json: [{ value: 'general', label: 'General' }],
})
const businessSector = makeQuestion({
  field_key: 'business_sector',
  answer_type: 'single_choice',
  category_id: 2,
})
const note = makeQuestion({
  field_key: 'note',
  answer_type: 'text',
  category_id: null,
})

const questions = [age, income, state, socialCategory, businessSector, note]

describe('splitQuestions', () => {
  it('puts category_id null questions on the common page in display order', () => {
    const split = splitQuestions(questions, 1)

    expect(split.common.map((question) => question.field_key)).toEqual([
      'annual_family_income',
      'age',
      'state',
    ])
  })

  it('keeps only the chosen category on page 2', () => {
    const split = splitQuestions(questions, 1)

    expect(split.category.map((question) => question.field_key)).toEqual([
      'social_category',
    ])
  })

  it('shows every category question when no category is chosen', () => {
    const split = splitQuestions(questions, null)

    expect(split.category.map((question) => question.field_key)).toEqual([
      'social_category',
      'business_sector',
    ])
  })

  it('skips answer types the wizard cannot render', () => {
    expect(isSupportedQuestion(note)).toBe(false)
    expect(allWizardQuestions(splitQuestions(questions, null))).not.toContain(note)
  })

  it('returns an empty category page when the chosen category has no questions', () => {
    const split = splitQuestions(questions, 99)

    expect(split.category).toEqual([])
    expect(pageQuestions(split, 2)).toEqual([])
  })
})

describe('pageQuestions', () => {
  const split = splitQuestions(questions, 1)

  it('returns common questions on page 1', () => {
    expect(pageQuestions(split, 1)).toEqual(split.common)
  })

  it('returns category questions on page 2', () => {
    expect(pageQuestions(split, 2)).toEqual(split.category)
  })

  it('returns nothing on the review page', () => {
    expect(pageQuestions(split, 3)).toEqual([])
  })
})

describe('pageOfQuestion', () => {
  const split = splitQuestions(questions, 1)

  it('finds common and category questions', () => {
    expect(pageOfQuestion(split, 'age')).toBe(1)
    expect(pageOfQuestion(split, 'social_category')).toBe(2)
  })

  it('returns null for a question the flow does not render', () => {
    expect(pageOfQuestion(split, 'business_sector')).toBeNull()
    expect(pageOfQuestion(split, 'note')).toBeNull()
  })
})

describe('pageOfFirstUnanswered', () => {
  const split = splitQuestions(questions, 1)

  it('returns the page of the first code the wizard can render', () => {
    expect(
      pageOfFirstUnanswered(split, ['unknown', 'social_category', 'age']),
    ).toBe(2)
  })

  it('returns the common page when the first rendered code is common', () => {
    expect(pageOfFirstUnanswered(split, ['age', 'social_category'])).toBe(1)
  })

  it('returns null when no code belongs to a rendered question', () => {
    expect(pageOfFirstUnanswered(split, ['unknown', 'note', 'business_sector']))
      .toBeNull()
  })
})

describe('step bounds', () => {
  it('has three pages', () => {
    expect(WIZARD_PAGE_COUNT).toBe(3)
  })

  it('accepts only whole page numbers', () => {
    expect(isWizardStep(1)).toBe(true)
    expect(isWizardStep(3)).toBe(true)
    expect(isWizardStep(0)).toBe(false)
    expect(isWizardStep(4)).toBe(false)
    expect(isWizardStep(1.5)).toBe(false)
  })

  it('moves forward and stops at the last page', () => {
    expect(stepAfter(1)).toBe(2)
    expect(stepAfter(2)).toBe(3)
    expect(stepAfter(3)).toBe(3)
  })

  it('moves back and stops at the first page', () => {
    expect(stepBefore(3)).toBe(2)
    expect(stepBefore(2)).toBe(1)
    expect(stepBefore(1)).toBe(1)
  })
})

describe('answerText', () => {
  it('shows the listed option label', () => {
    expect(answerText(state, { state: 'KA' })).toBe('Karnataka')
  })

  it('shows the existing not-answered copy for an empty answer', () => {
    expect(answerText(age, {})).toBe(MATCH_COPY.notAnsweredOption)
    expect(answerText(age, { age: '   ' })).toBe(MATCH_COPY.notAnsweredOption)
  })

  it('prefixes money fields with the rupee sign', () => {
    expect(isMoneyField('annual_family_income')).toBe(true)
    expect(isMoneyField('loan_amount_needed')).toBe(true)
    expect(isMoneyField('age')).toBe(false)
    expect(answerText(income, { annual_family_income: '500000' })).toBe(
      `${MATCH_COPY.moneyPrefix} 500000`,
    )
  })

  it('shows a plain number when the field is not money', () => {
    expect(answerText(age, { age: '42' })).toBe('42')
  })
})
