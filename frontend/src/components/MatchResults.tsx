import { useCallback, useEffect, useRef, useState } from 'react'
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

/** How many matched cards may sit on the intro ring at once. */
const RING_MAX = 6
/** How long the ring turns before it starts easing into the list. */
const RING_MS = 5000
/** How long the ease-out lasts. */
const SETTLE_MS = 600
/** Fallback if the settle animation event never arrives. */
const SETTLE_FALLBACK_MS = SETTLE_MS + 300
/** How far the page may scroll before the ring settles early. */
const SCROLL_SETTLE_PX = 40

type RingPhase = 'ring' | 'settle' | 'done'

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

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

  const reducedMotion = prefersReducedMotion()
  const [phase, setPhase] = useState<RingPhase>(() =>
    matches.length === 0 || reducedMotion ? 'done' : 'ring',
  )

  const listRef = useRef<HTMLUListElement | null>(null)
  const lastCardRef = useRef<HTMLLIElement | null>(null)
  const finishedRef = useRef(false)

  const finish = useCallback(() => {
    if (finishedRef.current) {
      return
    }
    finishedRef.current = true
    setPhase('done')
  }, [])

  /* One settle function serves every path: scroll, pointer, key, focus, timer. */
  const settle = useCallback(() => {
    setPhase((current) => (current === 'ring' ? 'settle' : current))
  }, [])

  useEffect(() => {
    if (phase !== 'ring') {
      return
    }
    const list = listRef.current
    const startScroll = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - startScroll) > SCROLL_SETTLE_PX) {
        settle()
      }
    }
    const onPointerDown = () => settle()
    const onKeyDown = () => settle()
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      const card = target.closest('.match-card')
      if (card !== null && list?.contains(card)) {
        settle()
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('focusin', onFocusIn)
    const timer = window.setTimeout(settle, RING_MS)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll, false)
      window.removeEventListener('pointerdown', onPointerDown, false)
      window.removeEventListener('keydown', onKeyDown, false)
      window.removeEventListener('focusin', onFocusIn, false)
    }
  }, [phase, settle])

  useEffect(() => {
    if (phase !== 'settle') {
      return
    }
    const lastCard = lastCardRef.current
    const onAnimationEnd = () => finish()
    lastCard?.addEventListener('animationend', onAnimationEnd)
    const timer = window.setTimeout(finish, SETTLE_FALLBACK_MS)

    return () => {
      window.clearTimeout(timer)
      lastCard?.removeEventListener('animationend', onAnimationEnd)
    }
  }, [phase, finish])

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

  function renderMatches() {
    if (matches.length === 0) {
      return null
    }
    const ringTotal = Math.min(matches.length, RING_MAX)
    const lastRingIndex = ringTotal - 1
    return (
      <section
        className="match-group"
        aria-labelledby="match-group-matches"
      >
        <h3 id="match-group-matches" className="match-group__title">
          {copy.outcomeGroups.matches}
        </h3>
        <ul
          className={`match-group__list${
            phase === 'done' ? '' : ' match-group__list--ring'
          }`}
          ref={listRef}
        >
          {matches.map((result, index) => (
            <li
              key={result.program_id}
              className="match-group__item"
              ref={index === lastRingIndex ? lastCardRef : undefined}
            >
              <MatchResultCard
                result={result}
                copy={copy}
                ring={{
                  index,
                  total: ringTotal,
                  phase,
                  extra: index >= RING_MAX,
                  reducedMotion,
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const rootClassName = [
    'match-results',
    reducedMotion ? 'match-results--reduced' : '',
    phase === 'ring' ? 'match-results--ring' : '',
    phase === 'settle' ? 'match-results--settling' : '',
    phase === 'done' ? 'match-results--done' : '',
  ]
    .filter((name) => name !== '')
    .join(' ')

  return (
    <div className={rootClassName}>
      <h2
        className="match-results__heading"
        ref={headingRef}
        tabIndex={-1}
      >
        {copy.resultsHeading}
      </h2>

      <p className="match-results__live" role="status" aria-live="polite">
        {phase === 'done' ? copy.resultsReady : ''}
      </p>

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
        <p className="match-results__note match-results__note--fade">
          {copy.noMatches}
        </p>
      )}

      {renderMatches()}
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
