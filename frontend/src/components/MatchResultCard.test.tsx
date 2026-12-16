import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import type { MatchResult, RuleResult } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LANGUAGE_CODES } from '../i18n/types'
import type { LanguageCode } from '../i18n/types'

import { MatchResultCard } from './MatchResultCard'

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

function makeResult(
  overrides: Partial<MatchResult> = {},
): MatchResult {
  return {
    program_id: 1,
    program_name: 'Test Scheme',
    program_status: 'draft',
    outcome: 'matches',
    outcome_label: 'Match with recorded draft rules',
    category: { id: 1, code: 'education', name: 'Education' },
    reason: 'Checked 2 recorded draft rules.',
    rules_checked: 2,
    rule_results: [
      rule({ rule_id: 1, description: 'First recorded rule.' }),
      rule({ rule_id: 2, description: 'Second recorded rule.' }),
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

function detailsFor(card: HTMLElement, explore: HTMLElement): HTMLElement {
  const id = explore.getAttribute('aria-controls')
  if (id === null) {
    throw new Error('Explore has no aria-controls')
  }
  const details = card.querySelector<HTMLElement>(`#${id}`)
  if (details === null) {
    throw new Error(`details panel ${id} not found`)
  }
  return details
}

describe('MatchResultCard matched cards', () => {
  it('shows the 3:4 image, plain name, badge and Explore toggle while closed', () => {
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({ program_name: 'PM-KISAN' }),
    )
    const card = cardOf(container)

    const image = card.querySelector('img')
    expect(image).not.toBeNull()
    expect(image?.getAttribute('src')).toContain('pm-kisan')
    expect(image).toHaveAttribute('alt', '')
    expect(image).toHaveClass('match-card__image')
    expect(
      Number(image?.getAttribute('width')) /
        Number(image?.getAttribute('height')),
    ).toBeCloseTo(3 / 4)

    const name = within(card).getByRole('heading', {
      level: 4,
      name: 'PM-KISAN',
    })
    expect(name.id).not.toBe('')
    expect(within(name).queryByRole('link')).not.toBeInTheDocument()
    expect(within(card).getAllByText('Draft · not verified')).toHaveLength(1)
    expect(within(card).getAllByRole('note')).toHaveLength(1)

    const explore = within(card).getByRole('button', {
      name: copy.explore,
    })
    expect(explore).toHaveAttribute('aria-expanded', 'false')
    expect(explore).toHaveAttribute('aria-describedby', name.id)
    expect(explore).toHaveAccessibleDescription('PM-KISAN')

    const details = detailsFor(card, explore)
    expect(details).toHaveAttribute('hidden')
    expect(within(card).getByText('Match with recorded draft rules'))
      .not.toBeVisible()
    expect(within(card).queryByRole('button', { name: copy.readMore }))
      .not.toBeInTheDocument()
    expect(
      within(card).queryByRole('link', { name: copy.exploreScheme }),
    ).not.toBeInTheDocument()
    expect(within(card).getAllByRole('button')).toHaveLength(1)
    expect(card).toHaveClass('card-3d')
    expect(card).not.toHaveClass('card-3d--interactive')
  })

  it('opens all details with every rule in display order and the full scheme link', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({
        rules_checked: 4,
        reason: 'Checked 4 recorded draft rules.',
        rule_results: [
          rule({
            rule_id: 1,
            description: 'Not relevant rule.',
            status: 'not_applicable',
            is_mandatory: true,
          }),
          rule({
            rule_id: 2,
            description: 'Satisfied rule.',
            status: 'satisfied',
            is_mandatory: true,
          }),
          rule({
            rule_id: 3,
            description: 'Unsatisfied exclusion rule.',
            status: 'not_satisfied',
            is_exclusion: true,
          }),
          rule({
            rule_id: 4,
            description: 'Needs checking rule.',
            status: 'needs_verification',
          }),
        ],
      }),
    )
    const card = cardOf(container)
    const explore = within(card).getByRole('button', { name: copy.explore })
    await user.click(explore)

    expect(explore).toHaveAttribute('aria-expanded', 'true')
    const details = detailsFor(card, explore)
    expect(details).not.toHaveAttribute('hidden')
    expect(within(details).getByText('Match with recorded draft rules'))
      .toBeVisible()
    expect(within(details).getByText('Checked 4 recorded draft rules.'))
      .toBeVisible()

    const items = within(details).getAllByRole('listitem')
    expect(
      items.map(
        (item) => item.querySelector('.match-rule__description')?.textContent,
      ),
    ).toEqual([
      'Satisfied rule.',
      'Unsatisfied exclusion rule.',
      'Needs checking rule.',
      'Not relevant rule.',
    ])
    expect(items[0]).toHaveTextContent(copy.ruleStatus.satisfied)
    expect(items[1]).toHaveTextContent(copy.ruleStatus.not_satisfied)
    expect(items[2]).toHaveTextContent(copy.ruleStatus.needs_verification)
    expect(items[3]).toHaveTextContent(copy.ruleStatus.not_applicable)
    expect(items[3]).toHaveClass('match-rule--muted')
    expect(within(details).getAllByText(copy.tags.mandatory)).toHaveLength(2)
    expect(within(details).getAllByText(copy.tags.exclusion)).toHaveLength(1)

    expect(within(details).getAllByText(copy.cardNote)).toHaveLength(1)
    const cardText = card.textContent ?? ''
    expect(cardText.split(copy.cardNote).length - 1).toBe(1)
    expect(within(details).getByRole('link', { name: copy.viewSchemePage }))
      .toHaveAttribute('href', '/schemes/1')
    expect(within(card).getAllByText('Draft · not verified')).toHaveLength(1)
    expect(within(card).getAllByRole('button')).toHaveLength(1)

    await user.click(explore)
    expect(explore).toHaveAttribute('aria-expanded', 'false')
    expect(details).toHaveAttribute('hidden')
  })

  const API_REASON_WITH_CAVEAT =
    'Checked 2 recorded draft rules. All applicable mandatory rules were satisfied. Other official conditions are not checked here.'

  it('shows the not-checked note exactly once when open and the API reason repeats it', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({ reason: API_REASON_WITH_CAVEAT }),
    )
    const card = cardOf(container)
    await user.click(
      within(card).getByRole('button', { name: copy.explore }),
    )

    const text = card.textContent ?? ''
    expect(text.split(copy.cardNote).length - 1).toBe(1)
  })

  it.each(LANGUAGE_CODES)(
    'uses %s copy for Explore and the open details',
    async (code) => {
      const user = userEvent.setup()
      const copy = DICTIONARIES[code].match
      const { container } = renderCard(
        makeResult({ reason: API_REASON_WITH_CAVEAT }),
        code,
      )
      const card = cardOf(container)
      const explore = within(card).getByRole('button', {
        name: copy.explore,
      })
      await user.click(explore)
      const details = detailsFor(card, explore)

      expect(within(details).getByText(copy.cardNote)).toBeVisible()
      expect(within(details).getByRole('link', { name: copy.viewSchemePage }))
        .toHaveAttribute('href', '/schemes/1')
      expect(within(details).getAllByText(copy.ruleStatus.satisfied))
        .toHaveLength(2)

      const text = card.textContent ?? ''
      expect(text.split(copy.cardNote).length - 1).toBe(1)
      if (code !== 'en') {
        expect(text).not.toContain(DICTIONARIES.en.match.cardNote)
        expect(copy.explore).not.toBe(DICTIONARIES.en.match.explore)
        expect(copy.viewSchemePage).not.toBe(
          DICTIONARIES.en.match.viewSchemePage,
        )
      }
    },
  )

  it('keeps each card open state independent', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    render(
      <>
        <MatchResultCard
          result={makeResult({ program_id: 1 })}
          copy={copy}
        />
        <MatchResultCard
          result={makeResult({
            program_id: 2,
            program_name: 'Other Scheme',
            rule_results: [
              rule({ rule_id: 3, description: 'Other first rule.' }),
              rule({ rule_id: 4, description: 'Other second rule.' }),
            ],
          })}
          copy={copy}
        />
      </>,
    )

    const cards = screen.getAllByRole('article')
    const firstExplore = within(cards[0]).getByRole('button', {
      name: copy.explore,
    })
    const secondExplore = within(cards[1]).getByRole('button', {
      name: copy.explore,
    })
    await user.click(firstExplore)

    expect(firstExplore).toHaveAttribute('aria-expanded', 'true')
    expect(detailsFor(cards[0], firstExplore)).not.toHaveAttribute('hidden')
    expect(secondExplore).toHaveAttribute('aria-expanded', 'false')
    expect(detailsFor(cards[1], secondExplore)).toHaveAttribute('hidden')
  })

  it('still offers Explore when a matched scheme has no recorded rules', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    const { container } = renderCard(
      makeResult({ rule_results: [], rules_checked: 0 }),
    )
    const card = cardOf(container)
    const explore = within(card).getByRole('button', { name: copy.explore })
    await user.click(explore)

    expect(explore).toHaveAttribute('aria-expanded', 'true')
    expect(within(detailsFor(card, explore)).getByText(copy.cardNote))
      .toBeVisible()
    expect(within(detailsFor(card, explore))
      .getByRole('link', { name: copy.viewSchemePage }))
      .toHaveAttribute('href', '/schemes/1')
  })

  it.each(['ring', 'settle', 'restoring'] as const)(
    'keeps Explore disabled and unfocusable during the %s phase',
    async (phase) => {
      const user = userEvent.setup()
      const copy = DICTIONARIES.en.match
      const { container } = render(
        <MatchResultCard
          result={makeResult()}
          copy={copy}
          ring={{
            index: 0,
            total: 3,
            phase,
            extra: false,
            reducedMotion: false,
          }}
        />,
      )
      const card = cardOf(container)
      const explore = within(card).getByRole('button', {
        name: copy.explore,
      })

      expect(explore).toBeDisabled()
      explore.focus()
      expect(explore).not.toHaveFocus()
      await user.click(explore)
      expect(explore).toHaveAttribute('aria-expanded', 'false')
      expect(detailsFor(card, explore)).toHaveAttribute('hidden')
    },
  )

  it('enables Explore once the ring is done and opens from the restored card', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    const { container } = render(
      <MatchResultCard
        result={makeResult()}
        copy={copy}
        ring={{
          index: 0,
          total: 3,
          phase: 'done',
          extra: false,
          reducedMotion: false,
        }}
      />,
    )
    const card = cardOf(container)
    const explore = within(card).getByRole('button', { name: copy.explore })

    expect(explore).toBeEnabled()
    await user.click(explore)
    expect(explore).toHaveAttribute('aria-expanded', 'true')
    const details = detailsFor(card, explore)
    expect(details).not.toHaveAttribute('hidden')
    expect(within(details).getByText('Match with recorded draft rules'))
      .toBeVisible()
  })
})

describe('MatchResultCard non-matching and unknown cards', () => {
  it.each(['unknown', 'does_not_match'] as const)(
    'keeps the linked name, always-visible note and Read more for %s cards',
    async (outcome) => {
      const user = userEvent.setup()
      const copy = DICTIONARIES.en.match
      const { container } = renderCard(makeResult({ outcome }))
      const card = cardOf(container)

      expect(card).toHaveClass('card-3d')
      expect(card).toHaveClass('card-3d--interactive')
      expect(within(card).getByRole('link', { name: 'Test Scheme' }))
        .toHaveAttribute('href', '/schemes/1')
      expect(within(card).getByText('Draft · not verified'))
        .toBeInTheDocument()
      expect(within(card).getByText(copy.cardNote)).toBeVisible()
      expect(within(card).getByText('First recorded rule.')).toBeVisible()
      expect(within(card).queryByText('Second recorded rule.'))
        .not.toBeInTheDocument()
      expect(within(card).queryByRole('button', { name: copy.explore }))
        .not.toBeInTheDocument()
      expect(
        within(card).queryByRole('link', { name: copy.viewSchemePage }),
      ).not.toBeInTheDocument()

      const toggle = within(card).getByRole('button', {
        name: copy.readMore,
      })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(toggle).toHaveAttribute('aria-controls', 'match-card-rules-1')
      expect(container.querySelector('#match-card-rules-1'))
        .toBeInTheDocument()

      await user.click(toggle)
      expect(within(card).getByText('Second recorded rule.'))
        .toBeInTheDocument()
      expect(
        within(card).getByRole('button', { name: copy.showLess }),
      ).toHaveAttribute('aria-expanded', 'true')

      await user.click(
        within(card).getByRole('button', { name: copy.showLess }),
      )
      expect(within(card).queryByText('Second recorded rule.'))
        .not.toBeInTheDocument()
      expect(
        within(card).getByRole('button', { name: copy.readMore }),
      ).toHaveAttribute('aria-expanded', 'false')
    },
  )

  it('keeps the outcome label and reason visible on non-matching cards', () => {
    const { container } = renderCard(
      makeResult({ outcome: 'does_not_match' }),
    )
    const card = cardOf(container)

    expect(within(card).getByText('Match with recorded draft rules'))
      .toBeVisible()
    expect(within(card).getByText('Checked 2 recorded draft rules.'))
      .toBeVisible()
  })

  it('shows no Read more toggle when an unknown card has one rule or none', () => {
    const copy = DICTIONARIES.en.match
    const oneRule = renderCard(
      makeResult({
        outcome: 'unknown',
        rule_results: [rule({ rule_id: 1, description: 'Only rule.' })],
      }),
    )

    expect(within(cardOf(oneRule.container)).getByText('Only rule.'))
      .toBeInTheDocument()
    expect(
      within(cardOf(oneRule.container)).queryByRole('button', {
        name: copy.readMore,
      }),
    ).not.toBeInTheDocument()
    oneRule.unmount()

    const noRules = renderCard(
      makeResult({
        outcome: 'unknown',
        rule_results: [],
        rules_checked: 0,
      }),
    )
    expect(
      within(cardOf(noRules.container)).queryByRole('button', {
        name: copy.readMore,
      }),
    ).not.toBeInTheDocument()
  })

  it('toggles Read more independently on unknown cards', async () => {
    const user = userEvent.setup()
    const copy = DICTIONARIES.en.match
    render(
      <>
        <MatchResultCard
          result={makeResult({ program_id: 1, outcome: 'unknown' })}
          copy={copy}
        />
        <MatchResultCard
          result={makeResult({
            program_id: 2,
            outcome: 'unknown',
            program_name: 'Other Scheme',
            rule_results: [
              rule({ rule_id: 3, description: 'Other first rule.' }),
              rule({ rule_id: 4, description: 'Other second rule.' }),
            ],
          })}
          copy={copy}
        />
      </>,
    )

    const cards = screen.getAllByRole('article')
    await user.click(
      within(cards[0]).getByRole('button', {
        name: copy.readMore,
      }),
    )

    expect(
      within(cards[0]).getByText('Second recorded rule.'),
    ).toBeInTheDocument()
    expect(
      within(cards[1]).queryByText('Other second rule.'),
    ).not.toBeInTheDocument()
    expect(
      within(cards[1]).getByRole('button', {
        name: copy.readMore,
      }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

})
