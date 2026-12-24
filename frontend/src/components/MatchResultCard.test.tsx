import { render, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { MatchResult, RuleResult } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LANGUAGE_CODES } from '../i18n/types'
import type { LanguageCode } from '../i18n/types'

import { MatchResultCard } from './MatchResultCard'

const OUTCOME_LABEL_SENTINEL = 'SENTINEL outcome label'
const REASON_SENTINEL = 'SENTINEL recorded reason'
const RULE_SENTINEL = 'SENTINEL recorded rule description'

function rule(overrides: Partial<RuleResult> & Pick<RuleResult, 'rule_id'>) {
  return {
    question_code: `q${overrides.rule_id}`,
    description: `Rule ${overrides.rule_id}`,
    status: 'satisfied',
    is_mandatory: false,
    is_exclusion: false,
    ...overrides,
  } satisfies RuleResult
}

function makeResult(overrides: Partial<MatchResult> = {}): MatchResult {
  return {
    program_id: 1,
    program_name: 'Test Scheme',
    program_status: 'draft',
    outcome: 'matches',
    outcome_label: OUTCOME_LABEL_SENTINEL,
    category: { id: 1, code: 'education', name: 'Education' },
    reason: REASON_SENTINEL,
    rules_checked: 2,
    rule_results: [
      rule({ rule_id: 1, description: RULE_SENTINEL }),
      rule({ rule_id: 2, description: `${RULE_SENTINEL} two` }),
    ],
    unanswered_question_codes: [],
    ...overrides,
  }
}

function renderCard(
  result: MatchResult = makeResult(),
  code: LanguageCode = 'en',
) {
  return render(
    <MatchResultCard result={result} copy={DICTIONARIES[code].match} />,
  )
}

function cardOf(container: HTMLElement): HTMLElement {
  const card = container.querySelector<HTMLElement>('.match-card')
  if (card === null) {
    throw new Error('card not found')
  }
  return card
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
})

const OUTCOME_CASES = [
  ['matches', 'potentiallyEligible'],
  ['does_not_match', 'notEligible'],
  ['unknown', 'moreInformationNeeded'],
] as const

describe('MatchResultCard minimal result cards', () => {
  it.each(OUTCOME_CASES)(
    'shows only the image, name, one %s status label and Explore more',
    (outcome, statusKey) => {
      const copy = DICTIONARIES.en.match
      const { container } = renderCard(makeResult({ outcome }))
      const card = cardOf(container)
      const cardWithin = within(card)

      const image = card.querySelector('img')
      expect(image).not.toBeNull()
      expect(image).toHaveAttribute('alt', '')
      expect(image).toHaveClass('match-card__image')
      expect(
        Number(image?.getAttribute('width')) /
          Number(image?.getAttribute('height')),
      ).toBeCloseTo(3 / 4)

      expect(
        cardWithin.getByRole('heading', { level: 4, name: 'Test Scheme' }),
      ).toBeInTheDocument()

      const statusLabels = card.querySelectorAll<HTMLElement>(
        '.match-card__status',
      )
      expect(statusLabels).toHaveLength(1)
      expect(statusLabels[0]).toHaveTextContent(copy.status[statusKey])
      expect(statusLabels[0]).toHaveAttribute(
        'data-copy-key',
        `match.status.${statusKey}`,
      )

      for (const [otherKey, otherLabel] of Object.entries(copy.status)) {
        if (otherKey !== statusKey) {
          expect(cardWithin.queryByText(otherLabel), otherKey)
            .not.toBeInTheDocument()
        }
      }

      // Removed from result cards.
      expect(cardWithin.queryByText(OUTCOME_LABEL_SENTINEL))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(REASON_SENTINEL))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(RULE_SENTINEL))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.rulesHeading))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.cardNote)).not.toBeInTheDocument()
      expect(cardWithin.queryByText('Draft · not verified'))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.readMore)).not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.showLess)).not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.ruleStatus.satisfied))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.ruleStatus.needs_verification))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.tags.mandatory))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.tags.exclusion))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.viewSchemePage))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByText(copy.exploreScheme))
        .not.toBeInTheDocument()
      expect(cardWithin.queryByRole('list')).not.toBeInTheDocument()
      expect(cardWithin.queryAllByRole('listitem')).toHaveLength(0)
      expect(cardWithin.queryAllByRole('button')).toHaveLength(0)

      const explore = cardWithin.getAllByRole('link', {
        name: copy.exploreMore,
      })
      expect(explore).toHaveLength(1)
      expect(explore[0]).toHaveAttribute('href', '/schemes/1')
      expect(card).toHaveClass('card-3d')
    },
  )

  it('uses outcome only and never renders outcome_label', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        outcome: 'does_not_match',
        outcome_label: copy.status.potentiallyEligible,
      }),
    )
    const card = within(cardOf(container))

    expect(card.getByText(copy.status.notEligible)).toBeVisible()
    expect(card.queryByText(copy.status.potentiallyEligible))
      .not.toBeInTheDocument()

    const second = renderCard(
      makeResult({
        outcome: 'matches',
        outcome_label: copy.status.notEligible,
      }),
    )
    const secondCard = within(cardOf(second.container))
    expect(secondCard.getByText(copy.status.potentiallyEligible)).toBeVisible()
    expect(secondCard.queryByText(copy.status.notEligible))
      .not.toBeInTheDocument()
  })

  it('keeps Potentially eligible when a match also has an optional needs_verification rule', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        outcome: 'matches',
        rule_results: [
          rule({ rule_id: 1, status: 'satisfied', is_mandatory: true }),
          rule({
            rule_id: 2,
            status: 'needs_verification',
            is_mandatory: false,
          }),
        ],
      }),
    )
    const card = within(cardOf(container))

    expect(card.getByText(copy.status.potentiallyEligible)).toBeVisible()
    expect(card.queryByText(copy.status.moreInformationNeeded))
      .not.toBeInTheDocument()
    expect(card.queryByText(copy.ruleStatus.needs_verification))
      .not.toBeInTheDocument()
  })

  it('uses More information needed for unknown with no missing answers or rules', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        outcome: 'unknown',
        rule_results: [],
        rules_checked: 0,
        unanswered_question_codes: [],
      }),
    )
    const card = within(cardOf(container))

    expect(card.getByText(copy.status.moreInformationNeeded)).toBeVisible()
    expect(card.queryByText(copy.status.potentiallyEligible))
      .not.toBeInTheDocument()
  })

  it('falls back to More information needed for an unrecognized outcome', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        outcome: 'not_a_real_outcome' as MatchResult['outcome'],
      }),
    )
    const card = within(cardOf(container))

    expect(card.getByText(copy.status.moreInformationNeeded)).toBeVisible()
    expect(card.queryByText(copy.status.potentiallyEligible))
      .not.toBeInTheDocument()
    expect(card.queryByText(copy.status.notEligible)).not.toBeInTheDocument()
  })

  it.each(LANGUAGE_CODES)(
    'uses the %s dictionary for every status label and Explore more',
    (code) => {
      const copy = DICTIONARIES[code].match
      const english = DICTIONARIES.en.match

      for (const [outcome, statusKey] of OUTCOME_CASES) {
        const { container, unmount } = renderCard(
          makeResult({ outcome }),
          code,
        )
        const card = within(cardOf(container))

        const label = card.getByText(copy.status[statusKey])
        expect(label).toBeVisible()
        expect(label).toHaveAttribute(
          'data-copy-key',
          `match.status.${statusKey}`,
        )
        expect(card.getByRole('link', { name: copy.exploreMore }))
          .toBeVisible()

        if (code !== 'en') {
          expect(copy.status[statusKey]).not.toBe(english.status[statusKey])
          expect(copy.exploreMore).not.toBe(english.exploreMore)
          expect(card.queryByText(english.status[statusKey]))
            .not.toBeInTheDocument()
          expect(card.queryByText(english.exploreMore))
            .not.toBeInTheDocument()
        }

        unmount()
      }
    },
  )

  it.each(['matches', 'unknown', 'does_not_match'] as const)(
    'uses the slug route for %s cards when the scheme is mapped',
    (outcome) => {
      const copy = DICTIONARIES.en.match
      const { container } = renderCard(
        makeResult({
          program_id: 99,
          program_name: 'PM-Vidyalaxmi',
          outcome,
        }),
      )
      const card = within(cardOf(container))

      expect(card.getByRole('link', { name: copy.exploreMore }))
        .toHaveAttribute('href', '/schemes/pm-vidyalaxmi')
    },
  )

  it('falls back to the numeric route when no slug is mapped', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        program_id: 7,
        program_name: 'Top Class Education Scheme for SC Students',
        outcome: 'matches',
      }),
    )
    const card = within(cardOf(container))

    expect(card.getByRole('link', { name: copy.exploreMore }))
      .toHaveAttribute('href', '/schemes/7')
  })
})

describe('MatchResultCard card variants and ring state', () => {
  it('keeps matched cards non-interactive with one Explore more link and no name link', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({ program_name: 'PM-KISAN' }),
    )
    const card = cardOf(container)

    expect(card).toHaveClass('match-card--matched')
    expect(card).not.toHaveClass('card-3d--interactive')
    expect(within(card).getByRole('heading', { level: 4, name: 'PM-KISAN' }))
      .toBeInTheDocument()
    expect(within(card).getAllByRole('link')).toHaveLength(1)
    expect(within(card).getByRole('link', { name: copy.exploreMore }))
      .toHaveAttribute('href', '/schemes/pm-kisan')
  })

  it.each(['unknown', 'does_not_match'] as const)(
    'keeps the linked name and image on %s cards',
    (outcome) => {
      const copy = DICTIONARIES.en.match
      const { container } = renderCard(
        makeResult({
          program_id: 99,
          program_name: 'PM-Vidyalaxmi',
          outcome,
        }),
      )
      const card = cardOf(container)
      const cardWithin = within(card)

      expect(card).toHaveClass('card-3d--interactive')
      expect(card).not.toHaveClass('match-card--matched')
      expect(card.querySelector('img')).not.toBeNull()
      expect(cardWithin.getByRole('link', { name: 'PM-Vidyalaxmi' }))
        .toHaveAttribute('href', '/schemes/pm-vidyalaxmi')
      expect(cardWithin.getByRole('link', { name: copy.exploreMore }))
        .toHaveAttribute('href', '/schemes/pm-vidyalaxmi')
    },
  )

  it.each(['ring', 'settle', 'restoring'] as const)(
    'keeps Explore more disabled and out of the tab order during the %s phase',
    async (phase) => {
      const user = userEvent.setup()
      const copy = DICTIONARIES.en.match
      const { container } = render(
        <MatchResultCard
          result={makeResult({ program_name: 'PM-KISAN' })}
          copy={copy}
          ring={{
            index: 0,
            total: 1,
            phase,
            extra: false,
            reducedMotion: false,
          }}
        />,
      )
      const cta = within(cardOf(container)).getByRole('link', {
        name: copy.exploreMore,
      })

      expect(cta).toHaveAttribute('aria-disabled', 'true')
      expect(cta).toHaveAttribute('tabindex', '-1')
      await user.click(cta)
      expect(window.location.pathname).toBe('/')
    },
  )

  it('enables Explore more once the ring is done', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    const { container } = render(
      <MatchResultCard
        result={makeResult({ program_name: 'PM-KISAN' })}
        copy={copy}
        ring={{
          index: 0,
          total: 1,
          phase: 'done',
          extra: false,
          reducedMotion: false,
        }}
      />,
    )
    const cta = within(cardOf(container)).getByRole('link', {
      name: copy.exploreMore,
    })

    expect(cta).not.toHaveAttribute('aria-disabled')
    expect(cta).not.toHaveAttribute('tabindex')
    await user.click(cta)
    expect(window.location.pathname).toBe('/schemes/pm-kisan')
  })

  it('adds the stagger class and capped --enter-index only when given an index', () => {
    const copy = DICTIONARIES.en.match
    const plain = renderCard()
    expect(cardOf(plain.container)).not.toHaveClass('match-card--enter')
    expect(
      cardOf(plain.container).style.getPropertyValue('--enter-index'),
    ).toBe('')
    plain.unmount()

    const { container } = render(
      <MatchResultCard result={makeResult()} copy={copy} enterIndex={3} />,
    )
    const card = cardOf(container)
    expect(card).toHaveClass('match-card--enter')
    expect(card.style.getPropertyValue('--enter-index')).toBe('3')

    const capped = render(
      <MatchResultCard result={makeResult()} copy={copy} enterIndex={99} />,
    )
    expect(
      cardOf(capped.container).style.getPropertyValue('--enter-index'),
    ).toBe('8')
  })

  it('keeps the ring --i and --n variables alongside --enter-index', () => {
    const { container } = render(
      <MatchResultCard
        result={makeResult({ program_name: 'PM-KISAN' })}
        copy={DICTIONARIES.en.match}
        enterIndex={2}
        ring={{
          index: 1,
          total: 4,
          phase: 'ring',
          extra: false,
          reducedMotion: false,
        }}
      />,
    )
    const card = cardOf(container)

    expect(card.style.getPropertyValue('--i')).toBe('1')
    expect(card.style.getPropertyValue('--n')).toBe('4')
    expect(card.style.getPropertyValue('--enter-index')).toBe('2')
  })
})
