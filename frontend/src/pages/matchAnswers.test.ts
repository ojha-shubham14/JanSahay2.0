import { describe, expect, it } from 'vitest'

import type { Question } from '../api/types'

import { buildAnswers } from './matchAnswers'
import { MATCH_COPY } from './matchCopy'

let nextId = 1

function makeQuestion(
  overrides: Partial<Question> &
    Pick<Question, 'field_key' | 'answer_type'>,
): Question {
  const { field_key, answer_type, ...rest } = overrides
  const id = nextId
  nextId += 1
  return {
    id,
    category_id: null,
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
  }
}

const age = makeQuestion({ field_key: 'age', answer_type: 'number' })
const income = makeQuestion({
  field_key: 'annual_family_income',
  answer_type: 'number',
})
const socialCategory = makeQuestion({
  field_key: 'social_category',
  answer_type: 'single_choice',
  options_json: [
    { value: 'sc', label: 'Scheduled Caste (SC)' },
    { value: 'general', label: 'General' },
    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
  ],
})
const businessSector = makeQuestion({
  field_key: 'business_sector',
  answer_type: 'single_choice',
  options_json: [
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'services', label: 'Services' },
  ],
})

describe('buildAnswers', () => {
  it('omits blank and whitespace-only answers', () => {
    const result = buildAnswers([age, income], {
      age: '',
      annual_family_income: '   ',
    })

    expect(result).toEqual({ answers: {}, errors: {} })
  })

  it('sends numbers as numbers', () => {
    const result = buildAnswers([age, income], {
      age: '30',
      annual_family_income: '12.5',
    })

    expect(result.errors).toEqual({})
    expect(result.answers).toEqual({
      age: 30,
      annual_family_income: 12.5,
    })
    expect(typeof result.answers.age).toBe('number')
  })

  it('accepts zero and leading zeros', () => {
    const result = buildAnswers([age], { age: '007' })

    expect(result.errors).toEqual({})
    expect(result.answers).toEqual({ age: 7 })
  })

  it.each([
    '-5',
    '+5',
    '12abc',
    '0x10',
    '1e3',
    'Infinity',
    'NaN',
    '.5',
    '5.',
    '1,000',
    '5 5',
  ])('rejects %s and never sends it', (raw) => {
    const result = buildAnswers([age], { age: raw })

    expect(result.answers).toEqual({})
    expect(result.errors).toEqual({
      age: MATCH_COPY.errors.numberFormat,
    })
  })

  it('rejects a digit string too large to be a finite number', () => {
    const result = buildAnswers([age], { age: '9'.repeat(400) })

    expect(result.answers).toEqual({})
    expect(result.errors).toEqual({
      age: MATCH_COPY.errors.numberTooLarge,
    })
  })

  it('keeps a listed single choice', () => {
    const result = buildAnswers([socialCategory], { social_category: 'sc' })

    expect(result.errors).toEqual({})
    expect(result.answers).toEqual({ social_category: 'sc' })
  })

  it('trims a choice value before comparing it with the options', () => {
    const result = buildAnswers([socialCategory], {
      social_category: ' general ',
    })

    expect(result.errors).toEqual({})
    expect(result.answers).toEqual({ social_category: 'general' })
  })

  it('rejects a choice that is not listed', () => {
    const result = buildAnswers([socialCategory], {
      social_category: 'not-a-real-option',
    })

    expect(result.answers).toEqual({})
    expect(result.errors).toEqual({
      social_category: MATCH_COPY.errors.optionRequired,
    })
  })

  it('accepts prefer_not_to_say only where the API lists it', () => {
    const allowed = buildAnswers([socialCategory], {
      social_category: 'prefer_not_to_say',
    })
    const rejected = buildAnswers([businessSector], {
      business_sector: 'prefer_not_to_say',
    })

    expect(allowed.errors).toEqual({})
    expect(allowed.answers).toEqual({
      social_category: 'prefer_not_to_say',
    })
    expect(rejected.answers).toEqual({})
    expect(rejected.errors).toEqual({
      business_sector: MATCH_COPY.errors.optionRequired,
    })
  })

  it('skips answer types the form does not render', () => {
    const text = makeQuestion({ field_key: 'note', answer_type: 'text' })
    const boolean = makeQuestion({
      field_key: 'owns_land',
      answer_type: 'boolean',
    })
    const multi = makeQuestion({
      field_key: 'topics',
      answer_type: 'multi_choice',
      options_json: [{ value: 'a', label: 'A' }],
    })

    const result = buildAnswers([text, boolean, multi], {
      note: 'hello',
      owns_land: 'true',
      topics: 'a',
    })

    expect(result).toEqual({ answers: {}, errors: {} })
  })

  it('ignores draft keys that do not belong to a question', () => {
    const result = buildAnswers([age], { unknown_key: '10', age: '20' })

    expect(result).toEqual({ answers: { age: 20 }, errors: {} })
  })

  it('returns an empty answers object when nothing was answered', () => {
    const result = buildAnswers([age, socialCategory], {})

    expect(result).toEqual({ answers: {}, errors: {} })
  })
})
