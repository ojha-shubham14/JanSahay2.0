/**
 * Pure helpers for the three-page matching wizard.
 *
 * This module only reads questions and draft strings. It never touches the
 * network, storage, the URL or logs, and it never invents a question.
 */

import type { Question } from '../api/types'
import type { LanguageCode } from '../i18n/types'
import { localizeQuestion } from '../i18n/questionTranslations'

import { MATCH_COPY } from './matchCopy'
import type { MatchCopy } from './matchCopy'

export const WIZARD_PAGE_COUNT = 3

export type WizardStep = 1 | 2 | 3

export interface WizardQuestionSplit {
  /** Questions with no category (shown on page 1). */
  common: Question[]
  /**
   * Page 2 questions. With a chosen category this is that category only.
   * Without a category it is every category question, so direct /match keeps
   * full coverage.
   */
  category: Question[]
}

/** Question types the wizard can render. The rest are skipped unchanged. */
export function isSupportedQuestion(question: Question): boolean {
  return (
    question.answer_type === 'number' ||
    question.answer_type === 'single_choice'
  )
}

function byDisplayOrder(left: Question, right: Question): number {
  return left.display_order - right.display_order
}

/**
 * Split supported questions into the common page and the category page.
 * `categoryId === null` means no category was chosen: page 2 shows all
 * category questions and no result filter is applied.
 */
export function splitQuestions(
  questions: Question[],
  categoryId: number | null,
): WizardQuestionSplit {
  const supported = questions.filter(isSupportedQuestion)
  const common = supported
    .filter((question) => question.category_id === null)
    .sort(byDisplayOrder)
  const category = supported
    .filter((question) =>
      categoryId === null
        ? question.category_id !== null
        : question.category_id === categoryId,
    )
    .sort(byDisplayOrder)

  return { common, category }
}

/** Questions shown on one wizard page. Page 3 is review and has none. */
export function pageQuestions(
  split: WizardQuestionSplit,
  step: WizardStep,
): Question[] {
  if (step === 1) {
    return split.common
  }
  if (step === 2) {
    return split.category
  }
  return []
}

/** Every supported question this wizard flow can render, in page order. */
export function allWizardQuestions(split: WizardQuestionSplit): Question[] {
  return [...split.common, ...split.category]
}

/** Display-only 1-based position of a question within the whole flow. */
export interface QuestionPosition {
  current: number
  total: number
}

/**
 * Position of a field in the exact ordered list the wizard submits.
 * `total` is every supported question in the active flow (page 1 + page 2),
 * so numbers stay stable when the page changes or a category filters page 2.
 * A key the flow does not render returns current 0; callers render only when
 * current > 0.
 */
export function questionPosition(
  split: WizardQuestionSplit,
  fieldKey: string,
): QuestionPosition {
  const questions = allWizardQuestions(split)
  const index = questions.findIndex(
    (question) => question.field_key === fieldKey,
  )
  return {
    current: index === -1 ? 0 : index + 1,
    total: questions.length,
  }
}

/** Fill a translated "Question {current} of {total}" template. */
export function formatQuestionOfTotal(
  template: string,
  position: QuestionPosition,
): string {
  return template
    .split('{current}')
    .join(String(position.current))
    .split('{total}')
    .join(String(position.total))
}

/** The page that holds a field key, or null when the wizard does not show it. */
export function pageOfQuestion(
  split: WizardQuestionSplit,
  fieldKey: string,
): 1 | 2 | null {
  if (split.common.some((question) => question.field_key === fieldKey)) {
    return 1
  }
  if (split.category.some((question) => question.field_key === fieldKey)) {
    return 2
  }
  return null
}

/**
 * The page holding the first unanswered code the wizard can render, or null
 * when none of the codes belongs to a rendered question.
 */
export function pageOfFirstUnanswered(
  split: WizardQuestionSplit,
  codes: string[],
): 1 | 2 | null {
  for (const code of codes) {
    const page = pageOfQuestion(split, code)
    if (page !== null) {
      return page
    }
  }
  return null
}

export function isWizardStep(value: number): value is WizardStep {
  return Number.isInteger(value) && value >= 1 && value <= WIZARD_PAGE_COUNT
}

/** Move forward, stopping at the last page. */
export function stepAfter(step: WizardStep): WizardStep {
  if (step === 1) {
    return 2
  }
  if (step === 2) {
    return 3
  }
  return 3
}

/** Move back, stopping at the first page. */
export function stepBefore(step: WizardStep): WizardStep {
  if (step === 3) {
    return 2
  }
  if (step === 2) {
    return 1
  }
  return 1
}

/** Field keys whose answer is an amount of money, used only for display. */
const MONEY_FIELD_KEYS = new Set(['annual_family_income', 'loan_amount_needed'])

export function isMoneyField(fieldKey: string): boolean {
  return MONEY_FIELD_KEYS.has(fieldKey)
}

/**
 * Display one answer without changing the API question text. Empty values use
 * the existing "Not answered" copy; money values get a rupee prefix.
 */
export function answerText(
  question: Question,
  draft: Record<string, string>,
  copy: MatchCopy = MATCH_COPY,
  language: LanguageCode = 'en',
): string {
  const raw = draft[question.field_key]
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (value === '') {
    return copy.notAnsweredOption
  }

  if (question.answer_type === 'single_choice') {
    const option = (localizeQuestion(question, language).options_json ?? []).find(
      (entry) => entry.value === value,
    )
    return option?.label ?? value
  }

  if (question.answer_type === 'number' && isMoneyField(question.field_key)) {
    return `${MATCH_COPY.moneyPrefix} ${value}`
  }

  return value
}
