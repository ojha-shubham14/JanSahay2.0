import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Question } from '../api/types'

import { QuestionField } from './QuestionField'

function makeQuestion(
  overrides: Partial<Question> & Pick<Question, 'field_key'>,
): Question {
  const { field_key: fieldKey, ...rest } = overrides
  return {
    id: 1,
    category_id: null,
    field_key: fieldKey,
    label: 'Question label',
    why_we_ask: null,
    answer_type: 'single_choice',
    options_json: null,
    display_order: 1,
    help_text: null,
    depends_on_key: null,
    depends_on_value: null,
    ...rest,
  }
}

const genderQuestion = makeQuestion({
  field_key: 'gender',
  label: 'What is your gender?',
  why_we_ask: 'We compare this with any recorded rule about gender.',
  options_json: [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ],
})

const landQuestion = makeQuestion({
  field_key: 'owns_agricultural_land',
  label: 'Does your family own cultivable agricultural land?',
  options_json: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ],
})

const stateQuestion = makeQuestion({
  field_key: 'state',
  label: 'Which state do you live in?',
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
    { value: 'TN', label: 'Tamil Nadu' },
  ],
})

function renderQuestion(
  question: Question,
  props: Partial<{
    value: string
    error: string | null
    shouldFocus: boolean
    isRequired: boolean
    onChange: (fieldKey: string, value: string) => void
  }> = {},
) {
  return render(
    <QuestionField
      question={question}
      value={props.value ?? ''}
      error={props.error ?? null}
      shouldFocus={props.shouldFocus ?? false}
      position={{ current: 1, total: 4 }}
      isRequired={props.isRequired ?? false}
      onChange={props.onChange ?? (() => undefined)}
    />,
  )
}

describe('QuestionField pill choices', () => {
  it('renders gender as a required radio group of pills, not a select', () => {
    renderQuestion(genderQuestion, { isRequired: true })

    const group = screen.getByRole('group', { name: genderQuestion.label })
    expect(group).toHaveAttribute('aria-required', 'true')
    expect(within(group).queryByRole('combobox')).not.toBeInTheDocument()
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['male', 'female', 'other'])
    expect(within(group).getByText('*')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  })

  it('renders yes/no questions as pills instead of a select', () => {
    renderQuestion(landQuestion)

    const group = screen.getByRole('group', { name: landQuestion.label })
    expect(within(group).queryByRole('combobox')).not.toBeInTheDocument()
    expect(within(group).getByRole('radio', { name: 'Yes' })).toBeInTheDocument()
    expect(within(group).getByRole('radio', { name: 'No' })).toBeInTheDocument()
  })

  it('keeps the state question as a select', () => {
    renderQuestion(stateQuestion)

    const select = screen.getByRole('combobox', { name: stateQuestion.label })
    expect(select.tagName).toBe('SELECT')
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })

  it('reports the chosen option value and marks the selected pill', () => {
    const onChange = vi.fn()
    const { rerender } = renderQuestion(genderQuestion, { onChange })

    fireEvent.click(screen.getByRole('radio', { name: 'Female' }))
    expect(onChange).toHaveBeenCalledWith('gender', 'female')
    expect(onChange).toHaveBeenCalledTimes(1)

    rerender(
      <QuestionField
        question={genderQuestion}
        value="female"
        error={null}
        shouldFocus={false}
        position={{ current: 1, total: 4 }}
        onChange={onChange}
      />,
    )
    const female = screen.getByRole('radio', { name: 'Female' })
    expect(female).toBeChecked()
    expect(female.closest('label')).toHaveClass('match-option--selected')
    expect(screen.getByRole('radio', { name: 'Male' }).closest('label'))
      .not.toHaveClass('match-option--selected')
  })

  it('focuses the first pill when blank and the chosen pill when answered', () => {
    const { rerender } = renderQuestion(genderQuestion, { shouldFocus: true })
    expect(screen.getByRole('radio', { name: 'Male' })).toHaveFocus()

    rerender(
      <QuestionField
        question={genderQuestion}
        value="other"
        error={null}
        shouldFocus
        focusRequest={1}
        position={{ current: 1, total: 4 }}
        onChange={() => undefined}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Other' })).toHaveFocus()
  })

  it('wires the error text to the radio group', () => {
    renderQuestion(genderQuestion, {
      error: 'Please choose your gender.',
      isRequired: true,
    })

    const group = screen.getByRole('group', { name: genderQuestion.label })
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(group).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('question-gender-error'),
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please choose your gender.',
    )
    expect(screen.getByRole('alert')).toHaveAttribute(
      'id',
      'question-gender-error',
    )
  })
})
