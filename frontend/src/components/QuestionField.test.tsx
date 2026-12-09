import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { Question } from '../api/types'

import { QuestionField } from './QuestionField'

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

function renderField(
  question: Question,
  position = { current: 2, total: 5 },
  error: string | null = null,
  isRequired = false,
) {
  return render(
    <QuestionField
      question={question}
      value=""
      error={error}
      shouldFocus={false}
      position={position}
      isRequired={isRequired}
      onChange={() => undefined}
    />,
  )
}

afterEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('QuestionField number line and hints', () => {
  it('shows the question number before the label without a provider', () => {
    renderField(ageQuestion)

    const numberLine = screen.getByText('Question 2 of 5')
    const label = screen.getByText('What is your age?')

    expect(numberLine).toBeInTheDocument()
    expect(numberLine).not.toHaveAttribute('aria-hidden')
    expect(
      numberLine.compareDocumentPosition(label) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('keeps the input a text field with the decimal keypad and no hints', () => {
    renderField(ageQuestion)

    const input = screen.getByLabelText('What is your age?')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    expect(input).toHaveAttribute('autocomplete', 'off')
    expect(input).toHaveAttribute('spellcheck', 'false')
  })

  it('uses the number-only hint on a non-money field', () => {
    renderField(ageQuestion)

    expect(screen.getByLabelText('What is your age?')).toHaveAttribute(
      'placeholder',
      'Numbers only',
    )
  })

  it('uses the money hint on a money field', () => {
    renderField(incomeQuestion)

    expect(
      screen.getByLabelText('What is your yearly family income?'),
    ).toHaveAttribute('placeholder', 'For example, 250000')
  })

  it('describes the input with why, help and error text only', () => {
    renderField(ageQuestion, { current: 2, total: 5 }, 'Please check this answer.')

    const input = screen.getByLabelText('What is your age?')
    const describedBy = input.getAttribute('aria-describedby')
    expect(describedBy).toBe('question-age-why question-age-help question-age-error')
  })

  it('renders no number line when the question is outside the flow', () => {
    renderField(ageQuestion, { current: 0, total: 4 })

    expect(screen.queryByText(/Question/)).not.toBeInTheDocument()
  })

  it('writes nothing to browser storage', () => {
    renderField(ageQuestion)

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })
})

describe('QuestionField required marker', () => {
  it('shows a hidden asterisk and exposes the input as required', () => {
    renderField(ageQuestion, { current: 1, total: 4 }, null, true)

    const marker = screen.getByText('*', { exact: true })
    expect(marker).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByLabelText('What is your age?')).toHaveAttribute(
      'aria-required',
      'true',
    )
  })

  it('leaves an optional field without a marker or required state', () => {
    renderField(incomeQuestion, { current: 2, total: 4 }, null, false)

    expect(
      screen.queryByText('*', { exact: true }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByLabelText('What is your yearly family income?'),
    ).not.toHaveAttribute('aria-required')
  })
})
