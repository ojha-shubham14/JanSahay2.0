import type { RefObject } from 'react'

import type {
  MatchOutcome,
  MatchResponse,
  MatchResult,
  Question,
} from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'

import { MatchResultCard } from './MatchResultCard'

const GROUP_ORDER: MatchOutcome[] = [
  'matches',
  'unknown',
  'does_not_match',
]

interface MatchResultsProps {
  response: MatchResponse
  questions: Question[]
  /** Question codes that were actually sent in the request. */
  answeredCodes: string[]
  /** Deduplicated unanswered codes from the response. */
  unansweredCodes: string[]
  headingRef: RefObject<HTMLHeadingElement | null>
  onChangeAnswers: () => void
}

function labelForCode(code: string, questions: Question[]): string {
  return questions.find((question) => question.field_key === code)?.label ?? code
}

function labelsForCodes(codes: string[], questions: Question[]): string[] {
  return codes.map((code) => labelForCode(code, questions))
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
}: MatchResultsProps) {
  const ruleCodes = new Set(
    response.results.flatMap((result) =>
      result.rule_results.map((rule) => rule.question_code),
    ),
  )
  const unaffectedCodes = answeredCodes.filter(
    (code) => !ruleCodes.has(code),
  )

  return (
    <div className="match-results">
      <h2
        className="match-results__heading"
        ref={headingRef}
        tabIndex={-1}
      >
        {MATCH_COPY.resultsHeading}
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
            {MATCH_COPY.unansweredHeading}
          </h3>
          <p>
            {labelsForCodes(unansweredCodes, questions).join(', ')}
          </p>
          <button
            type="button"
            className="button"
            onClick={onChangeAnswers}
          >
            {MATCH_COPY.changeAnswers}
          </button>
        </section>
      )}

      {unaffectedCodes.length > 0 && (
        <p className="match-results__note">
          {MATCH_COPY.unaffectedHeading}{' '}
          {labelsForCodes(unaffectedCodes, questions).join(', ')}
        </p>
      )}

      {response.results.length === 0 && (
        <p className="match-results__note">{MATCH_COPY.noResults}</p>
      )}

      {GROUP_ORDER.map((outcome) => {
        const group = outcomesFor(response.results, outcome)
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
              {MATCH_COPY.outcomeGroups[outcome]}
            </h3>
            <ul className="match-group__list">
              {group.map((result) => (
                <li key={result.program_id} className="match-group__item">
                  <MatchResultCard result={result} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {unansweredCodes.length === 0 && (
        <button
          type="button"
          className="button button--secondary"
          onClick={onChangeAnswers}
        >
          {MATCH_COPY.changeAnswers}
        </button>
      )}
    </div>
  )
}
