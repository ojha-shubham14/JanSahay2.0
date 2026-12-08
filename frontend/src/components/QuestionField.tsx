import { useEffect, useRef } from 'react'

import type { Question } from '../api/types'
import { useLanguageOrDefault } from '../i18n/languageContext'

interface QuestionFieldProps {
  question: Question
  value: string
  error: string | null
  /** True when "Change answers" asked this field to take focus. */
  shouldFocus: boolean
  onChange: (fieldKey: string, value: string) => void
}

/**
 * One supported question. Unsupported answer types render nothing: the page
 * filters them out too, and this guard keeps the component safe on its own.
 */
export function QuestionField({
  question,
  value,
  error,
  shouldFocus,
  onChange,
}: QuestionFieldProps) {
  const controlRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null)
  const copy = useLanguageOrDefault().dict.match

  useEffect(() => {
    if (shouldFocus) {
      controlRef.current?.focus()
    }
  }, [shouldFocus])

  const supported =
    question.answer_type === 'number' ||
    question.answer_type === 'single_choice'
  if (!supported) {
    return null
  }

  const inputId = `question-${question.field_key}`
  const whyId = `${inputId}-why`
  const helpId = `${inputId}-help`
  const errorId = `${inputId}-error`

  const describedBy = [
    question.why_we_ask !== null && question.why_we_ask !== '' ? whyId : null,
    question.help_text !== null && question.help_text !== '' ? helpId : null,
    error !== null ? errorId : null,
  ].filter((id): id is string => id !== null)

  function setControl(node: HTMLInputElement | HTMLSelectElement | null) {
    controlRef.current = node
  }

  function handleChange(nextValue: string) {
    onChange(question.field_key, nextValue)
  }

  return (
    <div className="match-field">
      <label className="match-field__label" htmlFor={inputId}>
        {question.label}
      </label>

      {question.why_we_ask !== null && question.why_we_ask !== '' && (
        <p className="match-field__help" id={whyId}>
          {question.why_we_ask}
        </p>
      )}

      {question.help_text !== null && question.help_text !== '' && (
        <p className="match-field__help" id={helpId}>
          {question.help_text}
        </p>
      )}

      {question.answer_type === 'number' ? (
        <input
          className="match-field__input"
          id={inputId}
          type="text"
          inputMode="decimal"
          value={value}
          ref={setControl}
          aria-invalid={error !== null ? true : undefined}
          aria-describedby={
            describedBy.length > 0 ? describedBy.join(' ') : undefined
          }
          onChange={(event) => handleChange(event.target.value)}
        />
      ) : (
        <select
          className="match-field__input"
          id={inputId}
          value={value}
          ref={setControl}
          aria-invalid={error !== null ? true : undefined}
          aria-describedby={
            describedBy.length > 0 ? describedBy.join(' ') : undefined
          }
          onChange={(event) => handleChange(event.target.value)}
        >
          <option value="">{copy.notAnsweredOption}</option>
          {(question.options_json ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}

      {error !== null && (
        <p className="match-field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
