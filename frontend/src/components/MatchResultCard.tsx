import type { MatchResult } from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'

import { Link } from './Link'
import { StatusBadge } from './StatusBadge'

interface MatchResultCardProps {
  result: MatchResult
}

function statusLabel(status: string): string {
  return (
    MATCH_COPY.ruleStatus[
      status as keyof typeof MATCH_COPY.ruleStatus
    ] ?? status
  )
}

/**
 * Applicable rules keep their API order first; not-applicable rules follow,
 * muted, so the meaningful comparisons stay easy to scan.
 */
function rulesForDisplay(result: MatchResult) {
  const applicable = result.rule_results.filter(
    (rule) => rule.status !== 'not_applicable',
  )
  const notRelevant = result.rule_results.filter(
    (rule) => rule.status === 'not_applicable',
  )
  return [...applicable, ...notRelevant]
}

export function MatchResultCard({ result }: MatchResultCardProps) {
  return (
    <article className="match-card">
      <header className="match-card__header">
        <h4 className="match-card__name">
          <Link
            to={`/schemes/${result.program_id}`}
            className="match-card__link"
          >
            {result.program_name}
          </Link>
        </h4>
        <StatusBadge status={result.program_status} />
      </header>

      <p className="match-card__outcome">{result.outcome_label}</p>
      <p className="match-card__reason">{result.reason}</p>

      {result.rule_results.length > 0 && (
        <section className="match-card__rules">
          <h5 className="match-card__rules-title">
            {MATCH_COPY.rulesHeading}
          </h5>
          <ul className="match-rule-list">
            {rulesForDisplay(result).map((rule) => {
              const notRelevant = rule.status === 'not_applicable'
              return (
                <li
                  key={rule.rule_id}
                  className={`match-rule${
                    notRelevant ? ' match-rule--muted' : ''
                  }`}
                >
                  <p className="match-rule__description">
                    {rule.description}
                  </p>
                  <p className="match-rule__status">
                    {statusLabel(rule.status)}
                  </p>
                  {(rule.is_mandatory || rule.is_exclusion) && (
                    <p className="match-rule__tags">
                      {rule.is_mandatory && (
                        <span className="tag">
                          {MATCH_COPY.tags.mandatory}
                        </span>
                      )}
                      {rule.is_exclusion && (
                        <span className="tag tag--exclusion">
                          {MATCH_COPY.tags.exclusion}
                        </span>
                      )}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </article>
  )
}
