import { useState } from 'react'
import type { RefObject } from 'react'

import type {
  MatchOutcome,
  MatchResponse,
  MatchResult,
  Question,
} from '../api/types'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'
import type { MatchCopy } from '../pages/matchCopy'

import { MatchResultCard } from './MatchResultCard'

interface MatchResultsProps {
  response: MatchResponse
  questions: Question[]
  /** Question codes that were actually sent in the request. */
  answeredCodes: string[]
  /** Deduplicated unanswered codes from the response. */
  unansweredCodes: string[]
  headingRef: RefObject<HTMLHeadingElement | null>
  onChangeAnswers: () => void
  copy: MatchCopy
  language: LanguageCode
}

function labelForCode(
  code: string,
  questions: Question[],
  language: LanguageCode,
): string {
  const question = questions.find((entry) => entry.field_key === code)
  return question === undefined
    ? code
    : localizeQuestion(question, language).label
}

function labelsForCodes(
  codes: string[],
  questions: Question[],
  language: LanguageCode,
): string[] {
  return codes.map((code) => labelForCode(code, questions, language))
}

function outcomesFor(
  results: MatchResult[],
  outcome: MatchOutcome,
): MatchResult[] {
  return results.filter((result) => result.outcome === outcome)
}

export function MatchResults({
  response,
  questions,
  answeredCodes,
  unansweredCodes,
  headingRef,
  onChangeAnswers,
  copy,
  language,
}: MatchResultsProps) {
  const [openFor, setOpenFor] = useState<typeof response | null>(null)
  const nonMatchingOpen = openFor === response

  const ruleCodes = new Set(
    response.results.flatMap((result) =>
      result.rule_results.map((rule) => rule.question_code),
    ),
  )
  const unaffectedCodes = answeredCodes.filter(
    (code) => !ruleCodes.has(code),
  )

  const matches = outcomesFor(response.results, 'matches')
  const unknown = outcomesFor(response.results, 'unknown')
  const nonMatching = outcomesFor(response.results, 'does_not_match')

  function renderGroup(outcome: MatchOutcome, group: MatchResult[]) {
    if (group.length === 0) {
      return null
    }
    const headingId = `match-group-${outcome}`
    return (
      <section
        key={outcome}
        className="match-group"
        aria-labelledby={headingId}
      >
        <h3 id={headingId} className="match-group__title">
          {copy.outcomeGroups[outcome]}
        </h3>
        <ul className="match-group__list">
          {group.map((result) => (
            <li key={result.program_id} className="match-group__item">
              <MatchResultCard result={result} copy={copy} />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <div className="match-results">
      <h2
        className="match-results__heading"
        ref={headingRef}
        tabIndex={-1}
      >
        {copy.resultsHeading}
      </h2>

      <p className="match-results__disclaimer" role="note">
        {response.disclaimer}
      </p>

      {unansweredCodes.length > 0 && (
        <section
          className="match-results__unanswered"
          aria-labelledby="match-unanswered-heading"
        >
          <h3 id="match-unanswered-heading">
            {copy.unansweredHeading}
          </h3>
          <p>
            {labelsForCodes(unansweredCodes, questions, language).join(', ')}
          </p>
          <button
            type="button"
            className="button"
            onClick={onChangeAnswers}
          >
            {copy.changeAnswers}
          </button>
        </section>
      )}

      {unaffectedCodes.length > 0 && (
        <p className="match-results__note">
          {copy.unaffectedHeading}{' '}
          {labelsForCodes(unaffectedCodes, questions, language).join(', ')}
        </p>
      )}

      {response.results.length === 0 && (
        <p className="match-results__note">{copy.noResults}</p>
      )}

      {matches.length === 0 && (
        <p className="match-results__note">{copy.noMatches}</p>
      )}

      {renderGroup('matches', matches)}
      {renderGroup('unknown', unknown)}

      {nonMatching.length > 0 && (
        <button
          type="button"
          className="button button--secondary match-results__toggle"
          aria-expanded={nonMatchingOpen}
          aria-controls="match-nonmatching-list"
          onClick={() => setOpenFor(nonMatchingOpen ? null : response)}
        >
          {nonMatchingOpen ? copy.hideNonMatching : copy.showNonMatching}{' '}
          ({nonMatching.length})
        </button>
      )}

      {nonMatching.length > 0 && (
        <section
          className="match-group match-results__nonmatching"
          aria-labelledby="match-group-does_not_match"
          hidden={!nonMatchingOpen}
        >
          <h3 id="match-group-does_not_match" className="match-group__title">
            {copy.outcomeGroups.does_not_match}
          </h3>
          <ul
            id="match-nonmatching-list"
            className="match-group__list match-results__reveal"
          >
            {nonMatching.map((result) => (
              <li key={result.program_id} className="match-group__item">
                <MatchResultCard result={result} copy={copy} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {unansweredCodes.length === 0 && (
        <button
          type="button"
          className="button button--secondary"
          onClick={onChangeAnswers}
        >
          {copy.changeAnswers}
        </button>
      )}
    </div>
  )
}
