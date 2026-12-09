import type { Question } from '../api/types'
import { useLanguageOrDefault } from '../i18n/languageContext'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'

import type { MatchCopy } from './matchCopy'
import { answerText } from './matchWizard'

interface WizardReviewProps {
  common: Question[]
  category: Question[]
  draft: Record<string, string>
  /** Null when /match was opened without a category. */
  categoryName: string | null
  submitting: boolean
  onChangePage: (step: 1 | 2) => void
  onBack: () => void
}

function ReviewGroup({
  title,
  questions,
  draft,
  copy,
  language,
  onChange,
}: {
  title: string
  questions: Question[]
  draft: Record<string, string>
  copy: MatchCopy
  language: LanguageCode
  onChange: () => void
}) {
  return (
    <section className="wizard-review__group card-3d">
      <div className="wizard-review__header">
        <h3 className="wizard-review__title">{title}</h3>
        <button type="button" className="button button--secondary" onClick={onChange}>
          {copy.changePage}
        </button>
      </div>

      {questions.length === 0 ? (
        <p className="wizard-review__empty">{copy.noQuestionsHere}</p>
      ) : (
        <div className="wizard-review__list">
          {questions.map((question) => {
            const display = localizeQuestion(question, language)
            const text = answerText(question, draft, copy, language)
            const empty = text === copy.notAnsweredOption
            return (
              <div className="wizard-review__row" key={question.field_key}>
                <p className="wizard-review__label">{display.label}</p>
                <p
                  className={
                    empty
                      ? 'wizard-review__value wizard-review__value--empty'
                      : 'wizard-review__value'
                  }
                >
                  {text}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

/**
 * Page 3. Shows only answers that already live in memory and links back to the
 * page that owns each group. It never invents a question.
 */
export function WizardReview({
  common,
  category,
  draft,
  categoryName,
  submitting,
  onChangePage,
  onBack,
}: WizardReviewProps) {
  const { dict, language } = useLanguageOrDefault()
  const copy = dict.match

  return (
    <div className="wizard-review">
      <h2 className="wizard-step__title">{copy.reviewHeading}</h2>
      <p className="match-form__note">{copy.reviewNote}</p>

      <ReviewGroup
        title={copy.commonQuestions}
        questions={common}
        draft={draft}
        copy={copy}
        language={language}
        onChange={() => onChangePage(1)}
      />

      <ReviewGroup
        title={categoryName ?? copy.categoryQuestions}
        questions={category}
        draft={draft}
        copy={copy}
        language={language}
        onChange={() => onChangePage(2)}
      />

      <div className="wizard-step__actions">
        <button
          type="button"
          className="button button--secondary"
          onClick={onBack}
        >
          {copy.back}
        </button>
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? copy.submitting : copy.seeResults}
        </button>
      </div>
    </div>
  )
}
