import { useEffect, useRef } from 'react'

import type { Question } from '../api/types'
import { useLanguageOrDefault } from '../i18n/languageContext'
import { localizeQuestion } from '../i18n/questionTranslations'
import {
  formatQuestionOfTotal,
  isMoneyField,
  type QuestionPosition,
} from '../pages/matchWizard'

interface QuestionFieldProps {
  question: Question
  value: string
  error: string | null
  /** True when "Change answers" asked this field to take focus. */
  shouldFocus: boolean
  /** Display-only position in the whole flow; current 0 renders no line. */
  position: QuestionPosition
  /** Marks this field with a visible asterisk and exposes it as required. */
  isRequired?: boolean
  /**
   * Bumped by the page when a blocked submit must focus the same field again.
   * Without it, a repeated request would not re-run the focus effect.
   */
  focusRequest?: number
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
  position,
  isRequired = false,
  focusRequest = 0,
  onChange,
}: QuestionFieldProps) {
  const controlRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null)
  const { dict, language } = useLanguageOrDefault()
  const copy = dict.match
  const display = localizeQuestion(question, language)

  useEffect(() => {
    if (shouldFocus) {
      controlRef.current?.focus()
    }
  }, [shouldFocus, focusRequest])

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
    display.why_we_ask !== null && display.why_we_ask !== '' ? whyId : null,
    display.help_text !== null && display.help_text !== '' ? helpId : null,
    error !== null ? errorId : null,
  ].filter((id): id is string => id !== null)

  function setControl(node: HTMLInputElement | HTMLSelectElement | null) {
    controlRef.current = node
  }

  function handleChange(nextValue: string) {
    onChange(question.field_key, nextValue)
  }

  return (
    <div className="match-field card-3d">
      {position.current > 0 && (
        <p className="match-field__position">
          {formatQuestionOfTotal(copy.questionOfTotal, position)}
        </p>
      )}

      <div className="match-field__label-row">
        <label className="match-field__label" htmlFor={inputId}>
          {display.label}
        </label>
        {isRequired && (
          <span className="match-field__required" aria-hidden="true">
            *
          </span>
        )}
      </div>

      {display.why_we_ask !== null && display.why_we_ask !== '' && (
        <p className="match-field__help" id={whyId}>
          {display.why_we_ask}
        </p>
      )}

      {display.help_text !== null && display.help_text !== '' && (
        <p className="match-field__help" id={helpId}>
          {display.help_text}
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
          placeholder={
            isMoneyField(question.field_key)
              ? copy.placeholderMoney
              : copy.placeholderNumber
          }
          autoComplete="off"
          spellCheck={false}
          aria-required={isRequired ? true : undefined}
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
          aria-required={isRequired ? true : undefined}
          aria-invalid={error !== null ? true : undefined}
          aria-describedby={
            describedBy.length > 0 ? describedBy.join(' ') : undefined
          }
          onChange={(event) => handleChange(event.target.value)}
        >
          <option value="">{copy.notAnsweredOption}</option>
          {(display.options_json ?? []).map((option) => (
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
