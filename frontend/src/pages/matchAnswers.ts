/**
 * Turn raw form input into the POST /match request body.
 *
 * This module is pure: it reads questions and draft strings, and returns the
 * answers to send plus per-question errors. It never touches the network,
 * storage or the URL.
 */

import type { Question } from '../api/types'

import { MATCH_COPY } from './matchCopy'
import type { MatchCopy } from './matchCopy'

export type AnswerDraft = Record<string, string>

export interface BuildAnswersResult {
  /** Only answered, valid questions, keyed by field_key. */
  answers: Record<string, unknown>
  /** Question field_key -> inline message. Invalid values are never sent. */
  errors: Record<string, string>
}

/** Digits, optionally one decimal part. No sign, exponent or separators. */
const NUMBER_PATTERN = /^\d+(\.\d+)?$/

/**
 * Build the request body and inline errors.
 *
 * - Empty or whitespace-only values are omitted (every question is optional).
 * - Numbers must match NUMBER_PATTERN and convert to a finite number.
 * - Single choices must be one of the values listed by the API.
 * - Unsupported answer types are not rendered by the UI and are skipped here.
 */
export function buildAnswers(
  questions: Question[],
  draft: AnswerDraft,
  copy: MatchCopy = MATCH_COPY,
): BuildAnswersResult {
  const answers: Record<string, unknown> = {}
  const errors: Record<string, string> = {}

  for (const question of questions) {
    const raw = draft[question.field_key]
    if (typeof raw !== 'string') {
      continue
    }

    const value = raw.trim()
    if (value === '') {
      continue
    }

    if (question.answer_type === 'number') {
      if (!NUMBER_PATTERN.test(value)) {
        errors[question.field_key] = copy.errors.numberFormat
        continue
      }
      const parsed = Number(value)
      if (!Number.isFinite(parsed)) {
        errors[question.field_key] = copy.errors.numberTooLarge
        continue
      }
      answers[question.field_key] = parsed
      continue
    }

    if (question.answer_type === 'single_choice') {
      const options = question.options_json ?? []
      const allowed = options.some((option) => option.value === value)
      if (!allowed) {
        errors[question.field_key] = copy.errors.optionRequired
        continue
      }
      answers[question.field_key] = value
    }
  }

  return { answers, errors }
}
