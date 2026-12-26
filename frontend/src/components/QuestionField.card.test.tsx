import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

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
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const genderQuestion: Question = {
  id: 2,
  category_id: null,
  field_key: 'gender',
  label: 'What is your gender?',
  why_we_ask: null,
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

function renderField(
  question: Question,
  position: { current: number; total: number },
) {
  return render(
    <QuestionField
      question={question}
      value=""
      error={null}
      shouldFocus={false}
      position={position}
      onChange={() => undefined}
    />,
  )
}

describe('QuestionField numbered card', () => {
  it('renders the card with a numbered badge before the numeric label', () => {
    const { container } = renderField(ageQuestion, { current: 2, total: 5 })

    const card = container.querySelector('.match-field')
    expect(card).toHaveClass('card-3d')

    const badge = screen.getByText('2')
    expect(badge).toHaveClass('match-field__number')
    expect(badge).toHaveAttribute('aria-hidden', 'true')

    const position = screen.getByText('Question 2 of 5')
    const label = screen.getByText(ageQuestion.label)
    expect(
      badge.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      position.compareDocumentPosition(label) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('keeps the pill group accessible name and badges its legend', () => {
    renderField(genderQuestion, { current: 1, total: 4 })

    const group = screen.getByRole('group', { name: genderQuestion.label })
    const badge = within(group).getByText('1')
    expect(badge).toHaveClass('match-field__number')
    expect(badge).toHaveAttribute('aria-hidden', 'true')
    expect(within(group).getByText(genderQuestion.label)).toBeInTheDocument()
  })

  it('omits the numbered badge and position line outside the flow', () => {
    const { container } = renderField(ageQuestion, { current: 0, total: 4 })

    expect(container.querySelector('.match-field__number')).toBeNull()
    expect(screen.queryByText(/Question/)).not.toBeInTheDocument()
    expect(screen.getByText(ageQuestion.label)).toBeInTheDocument()
  })
})
