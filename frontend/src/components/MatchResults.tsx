import { useRef, useState } from 'react'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  PointerEvent as ReactPointerEvent,
  RefObject,
} from 'react'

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
   * static: no stagger and no entrance animation.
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

function closestCard(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) {
    return null
  }
  return target.closest<HTMLElement>('.match-card')
}

interface SpotlightState {
  active: boolean
  x: number
  y: number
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

  const rootRef = useRef<HTMLDivElement>(null)
  const hoveredCardRef = useRef<HTMLElement | null>(null)
  const focusedCardRef = useRef<HTMLElement | null>(null)
  const [spotlight, setSpotlight] = useState<SpotlightState>({
    active: false,
    x: 0,
    y: 0,
  })

  const matches = outcomesFor(response.results, 'matches')
  const unknown = outcomesFor(response.results, 'unknown')
  const nonMatching = outcomesFor(response.results, 'does_not_match')

  const reducedMotion = prefersReducedMotion()
  const staticPresentation = reducedMotion || settled
  const showSpotlight = response.results.length > 0 && !reducedMotion

  function moveSpotlightTo(card: HTMLElement) {
    const root = rootRef.current
    if (root === null) {
      return
    }
    const cardRect = card.getBoundingClientRect()
    const rootRect = root.getBoundingClientRect()
    setSpotlight({
      active: true,
      x: Math.round(cardRect.left + cardRect.width / 2 - rootRect.left),
      y: Math.round(cardRect.top + cardRect.height / 2 - rootRect.top),
    })
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType === 'touch') {
      return
    }
    const card = closestCard(event.target)
    if (card === null) {
      return
    }
    hoveredCardRef.current = card
    moveSpotlightTo(card)
  }

  function handlePointerOut(event: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType === 'touch') {
      return
    }
    const card = closestCard(event.target)
    if (card === null) {
      return
    }
    const next = event.relatedTarget
    if (next instanceof Node && card.contains(next)) {
      return
    }
    hoveredCardRef.current = null
    const focused = focusedCardRef.current
    if (focused !== null && focused.contains(document.activeElement)) {
      moveSpotlightTo(focused)
      return
    }
    focusedCardRef.current = null
    setSpotlight((current) => ({ ...current, active: false }))
  }

  function handleFocus(event: ReactFocusEvent<HTMLDivElement>) {
    if (reducedMotion) {
      return
    }
    const card = closestCard(event.target)
    if (card === null) {
      return
    }
    focusedCardRef.current = card
    moveSpotlightTo(card)
  }

  function handleBlur(event: ReactFocusEvent<HTMLDivElement>) {
    if (reducedMotion) {
      return
    }
    const card = closestCard(event.target)
    if (card === null) {
      return
    }
    const next = event.relatedTarget
    if (next instanceof Node && card.contains(next)) {
      return
    }
    if (focusedCardRef.current === card) {
      focusedCardRef.current = null
    }
    const hovered = hoveredCardRef.current
    if (hovered !== null) {
      moveSpotlightTo(hovered)
      return
    }
    setSpotlight((current) => ({ ...current, active: false }))
  }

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
    return (
      <section
        className="match-group match-group--matches"
        aria-label={copy.outcomeGroups.matches}
      >
        <ul className="match-group__list">
          {matches.map((result, index) => (
            <li key={result.program_id} className="match-group__item">
              <MatchResultCard
                result={result}
                copy={copy}
                enterIndex={staticPresentation ? undefined : index}
              />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const rootClassName = reducedMotion
    ? 'match-results match-results--reduced'
    : 'match-results'

  const rootStyle = reducedMotion
    ? undefined
    : ({
        '--spotlight-x': `${spotlight.x}px`,
        '--spotlight-y': `${spotlight.y}px`,
      } as CSSProperties)

  return (
    <div
      ref={rootRef}
      className={rootClassName}
      style={rootStyle}
      data-spotlight={spotlight.active ? 'active' : undefined}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {showSpotlight && (
        <div className="match-results__spotlight" aria-hidden="true">
          <span className="match-results__spotlight-glow" />
        </div>
      )}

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
