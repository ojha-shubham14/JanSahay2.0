import { useState } from 'react'
import type { CSSProperties } from 'react'

import type { MatchResult } from '../api/types'
import { getSchemeImage } from '../data/schemeImages'
import type { MatchCopy } from '../pages/matchCopy'
import { withoutApiReasonCaveat } from '../pages/matchCopy'

import { Link } from './Link'
import { StatusBadge } from './StatusBadge'

export type RingCardPhase = 'ring' | 'settle' | 'restoring' | 'done'

export interface MatchResultRing {
  /** Position on the ring (0-based). */
  index: number
  /** How many cards are on the ring, used for the 360/n spacing. */
  total: number
  phase: RingCardPhase
  /** Cards past the ring cap fade in only after the intro settles. */
  extra: boolean
  reducedMotion: boolean
}

interface MatchResultCardProps {
  result: MatchResult
  copy: MatchCopy
  ring?: MatchResultRing
}

function statusLabel(status: string, copy: MatchCopy): string {
  return (
    copy.ruleStatus[status as keyof MatchCopy['ruleStatus']] ?? status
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

function RuleItems({
  rules,
  copy,
}: {
  rules: MatchResult['rule_results']
  copy: MatchCopy
}) {
  return (
    <>
      {rules.map((rule) => {
        const notRelevant = rule.status === 'not_applicable'
        return (
          <li
            key={rule.rule_id}
            className={`match-rule${
              notRelevant ? ' match-rule--muted' : ''
            }`}
          >
            <p className="match-rule__description">{rule.description}</p>
            <p className="match-rule__status">
              {statusLabel(rule.status, copy)}
            </p>
            {(rule.is_mandatory || rule.is_exclusion) && (
              <p className="match-rule__tags">
                {rule.is_mandatory && (
                  <span className="tag">{copy.tags.mandatory}</span>
                )}
                {rule.is_exclusion && (
                  <span className="tag tag--exclusion">
                    {copy.tags.exclusion}
                  </span>
                )}
              </p>
            )}
          </li>
        )
      })}
    </>
  )
}

function ringClassName(ring: MatchResultRing | undefined): string {
  if (ring === undefined) {
    return ''
  }
  if (ring.reducedMotion) {
    return ' match-card--fade'
  }
  if (ring.extra) {
    return ring.phase === 'done'
      ? ' match-card--extra-in'
      : ' match-card--extra'
  }
  if (ring.phase === 'ring' || ring.phase === 'settle') {
    return ' match-card--ring'
  }
  return ''
}

function ringStyle(
  ring: MatchResultRing | undefined,
): CSSProperties | undefined {
  if (ring === undefined || ring.extra) {
    return undefined
  }
  return { '--i': ring.index, '--n': ring.total } as CSSProperties
}

export function MatchResultCard({ result, copy, ring }: MatchResultCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const rules = rulesForDisplay(result)
  const rulesId = `match-card-rules-${result.program_id}`
  const nameId = `match-card-name-${result.program_id}`
  const detailsId = `match-card-details-${result.program_id}`
  const hasHiddenRules = rules.length > 1
  const visibleRules = expanded ? rules : rules.slice(0, 1)
  const displayReason = withoutApiReasonCaveat(result.reason)
  const isMatched = result.outcome === 'matches'

  if (isMatched) {
    const exploreDisabled = ring !== undefined && ring.phase !== 'done'
    return (
      <article
        className={`match-card card-3d match-card--matched${ringClassName(
          ring,
        )}`}
        style={ringStyle(ring)}
      >
        <img
          className="match-card__image"
          src={getSchemeImage(result.program_name)}
          alt=""
          width={300}
          height={400}
        />
        <header className="match-card__header">
          <h4 id={nameId} className="match-card__name">
            {result.program_name}
          </h4>
          <StatusBadge status={result.program_status} />
        </header>
        <button
          type="button"
          className="button match-card__explore match-card__explore--centered"
          aria-expanded={exploreOpen}
          aria-controls={detailsId}
          aria-describedby={nameId}
          disabled={exploreDisabled}
          onClick={() => setExploreOpen((current) => !current)}
        >
          {copy.explore}
        </button>

        <div
          id={detailsId}
          className="match-card__details"
          hidden={!exploreOpen}
        >
          <p className="match-card__outcome">{result.outcome_label}</p>
          {displayReason !== '' && (
            <p className="match-card__reason">{displayReason}</p>
          )}
          <p className="match-card__note">{copy.cardNote}</p>

          {result.rule_results.length > 0 && (
            <section className="match-card__rules">
              <h5 className="match-card__rules-title">
                {copy.rulesHeading}
              </h5>
              <ul className="match-rule-list">
                <RuleItems rules={rules} copy={copy} />
              </ul>
            </section>
          )}

          <div className="match-card__details-footer">
            <Link
              to={`/schemes/${result.program_id}`}
              className="button match-card__view-scheme"
            >
              {copy.viewSchemePage}
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article
      className={`match-card card-3d card-3d--interactive${ringClassName(
        ring,
      )}`}
      style={ringStyle(ring)}
    >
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
      {displayReason !== '' && (
        <p className="match-card__reason">{displayReason}</p>
      )}
      <p className="match-card__note">{copy.cardNote}</p>

      {result.rule_results.length > 0 && (
        <section className="match-card__rules">
          <h5 className="match-card__rules-title">
            {copy.rulesHeading}
          </h5>
          <ul id={rulesId} className="match-rule-list">
            <RuleItems rules={visibleRules} copy={copy} />
          </ul>
        </section>
      )}

      <div className="match-card__footer">
        {hasHiddenRules && (
          <button
            type="button"
            className="button button--secondary match-card__read-more"
            aria-expanded={expanded}
            aria-controls={rulesId}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? copy.showLess : copy.readMore}
          </button>
        )}
      </div>
    </article>
  )
}
