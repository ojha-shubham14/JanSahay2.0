import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'

import type {
  MatchOutcome,
  MatchResponse,
  MatchResult,
  Question,
} from '../api/types'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'
import { isProgrammaticScroll } from '../hooks/scrollPolicy'
import type { MatchCopy } from '../pages/matchCopy'

import { MatchResultCard } from './MatchResultCard'

/** How many matched cards may sit on the intro ring at once. */
const RING_MAX = 6
/** How long the ring turns before it starts easing into the list. */
const RING_MS = 5000
/** How long the stage takes to fade out before the list is restored. */
const FADE_MS = 200
/** How long the restored list takes to fade in. */
const LIST_RESTORE_MS = 300
/** Last-resort fallback if no transition or animation event arrives. */
const SETTLE_FALLBACK_MS = FADE_MS + LIST_RESTORE_MS + 400
/** How far the page may scroll before the ring settles early. */
const SCROLL_SETTLE_PX = 40

type RingPhase = 'ring' | 'settle' | 'restoring' | 'done'

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface MatchResultsProps {
  response: MatchResponse
  questions: Question[]
  /** Question codes that still need an answer for a clearer result. */
  unansweredCodes: string[]
  headingRef: RefObject<HTMLHeadingElement | null>
  copy: MatchCopy
  language: LanguageCode
  /**
   * True when these results were restored after a route change. They render
   * settled: no ring replay, no stagger and no entrance animation.
   */
  settled?: boolean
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
  unansweredCodes,
  headingRef,
  copy,
  language,
  settled = false,
}: MatchResultsProps) {
  const [openFor, setOpenFor] = useState<typeof response | null>(null)
  const nonMatchingOpen = openFor === response

  const matches = outcomesFor(response.results, 'matches')
  const unknown = outcomesFor(response.results, 'unknown')
  const nonMatching = outcomesFor(response.results, 'does_not_match')

  const reducedMotion = prefersReducedMotion()
  const staticPresentation = reducedMotion || settled
  const [phase, setPhase] = useState<RingPhase>(() =>
    matches.length === 0 || staticPresentation ? 'done' : 'ring',
  )

  const stageRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLUListElement | null>(null)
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
    let startScroll = window.scrollY
    const onScroll = () => {
      if (isProgrammaticScroll()) {
        // Follow the restored position so a later user scroll still needs
        // the same 40px of movement to settle the ring.
        startScroll = window.scrollY
        return
      }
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

  /* Step 2: the paused ring fades out while the cards hold their angle. */
  useEffect(() => {
    if (phase !== 'settle') {
      return
    }
    const stage = stageRef.current
    const onTransitionEnd = (event: TransitionEvent) => {
      if (stage !== null && event.target === stage) {
        setPhase('restoring')
      }
    }
    stage?.addEventListener('transitionend', onTransitionEnd)
    const timer = window.setTimeout(
      () => setPhase('restoring'),
      FADE_MS,
    )
    const fallback = window.setTimeout(finish, SETTLE_FALLBACK_MS)

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(fallback)
      stage?.removeEventListener('transitionend', onTransitionEnd)
    }
  }, [phase, finish])

  /* Step 3: the cards fall back into the normal list and fade in. */
  useEffect(() => {
    if (phase !== 'restoring') {
      return
    }
    const list = listRef.current
    const onAnimationEnd = (event: AnimationEvent) => {
      if (list !== null && event.target === list) {
        finish()
      }
    }
    list?.addEventListener('animationend', onAnimationEnd)
    const timer = window.setTimeout(finish, LIST_RESTORE_MS)

    return () => {
      window.clearTimeout(timer)
      list?.removeEventListener('animationend', onAnimationEnd)
    }
  }, [phase, finish])

  function renderGroup(
    outcome: MatchOutcome,
    group: MatchResult[],
    startIndex = 0,
  ) {
    if (group.length === 0) {
      return null
    }
    return (
      <section
        key={outcome}
        className="match-group"
        aria-label={copy.outcomeGroups[outcome]}
      >
        <ul className="match-group__list">
          {group.map((result, index) => (
            <li key={result.program_id} className="match-group__item">
              <MatchResultCard
                result={result}
                copy={copy}
                enterIndex={
                  staticPresentation ? undefined : startIndex + index
                }
              />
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
    const ringCards = matches.slice(0, RING_MAX)
    const extraCards = matches.slice(RING_MAX)
    const ringTotal = ringCards.length
    const stageActive = phase === 'ring' || phase === 'settle'
    return (
      <section
        className="match-group match-group--matches"
        aria-label={copy.outcomeGroups.matches}
      >
        <div
          className={`match-group__stage${
            stageActive ? ' match-group__stage--active' : ''
          }${phase === 'settle' ? ' match-group__stage--settling' : ''}`}
          ref={stageRef}
        >
          <div
            className={`match-group__ring${
              stageActive ? ' match-group__ring--active' : ''
            }${phase === 'settle' ? ' match-group__ring--paused' : ''}`}
            style={
              {
                '--ring-radius': 'var(--match-ring-radius, 260px)',
              } as CSSProperties
            }
          >
            <ul
              className={`match-group__list${
                phase === 'restoring'
                  ? ' match-group__list--restoring'
                  : ''
              }`}
              ref={listRef}
            >
              {ringCards.map((result, index) => (
                <li
                  key={result.program_id}
                  className="match-group__item"
                >
                  <MatchResultCard
                    result={result}
                    copy={copy}
                    enterIndex={
                      staticPresentation ? undefined : index
                    }
                    ring={
                      settled
                        ? undefined
                        : {
                            index,
                            total: ringTotal,
                            phase,
                            extra: false,
                            reducedMotion,
                          }
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
        {extraCards.length > 0 && (
          <ul
            className={`match-group__list${
              phase === 'restoring'
                ? ' match-group__list--restoring'
                : ''
            }`}
          >
            {extraCards.map((result, offset) => (
              <li
                key={result.program_id}
                className="match-group__item"
              >
                <MatchResultCard
                  result={result}
                  copy={copy}
                  enterIndex={
                    staticPresentation ? undefined : RING_MAX + offset
                  }
                  ring={
                    settled
                      ? undefined
                      : {
                          index: RING_MAX + offset,
                          total: ringTotal,
                          phase,
                          extra: true,
                          reducedMotion,
                        }
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }

  const rootClassName = [
    'match-results',
    reducedMotion ? 'match-results--reduced' : '',
    phase === 'ring' ? 'match-results--ring' : '',
    phase === 'settle' || phase === 'restoring'
      ? 'match-results--settling'
      : '',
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
        </section>
      )}

      {response.results.length === 0 && (
        <p className="match-results__note">{copy.noResults}</p>
      )}

      {renderMatches()}
      {renderGroup('unknown', unknown, matches.length)}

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
          aria-label={copy.outcomeGroups.does_not_match}
          hidden={!nonMatchingOpen}
        >
          <ul
            id="match-nonmatching-list"
            className="match-group__list match-results__reveal"
          >
            {nonMatching.map((result, index) => (
              <li key={result.program_id} className="match-group__item">
                <MatchResultCard
                  result={result}
                  copy={copy}
                  enterIndex={
                    staticPresentation || !nonMatchingOpen
                      ? undefined
                      : index
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
