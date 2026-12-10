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

describe('MatchResultCard read more', () => {
  it('shows the first rule and hides the rest behind Read more', () => {
    const { container } = renderCard()

    expect(screen.getByText('First recorded rule.')).toBeInTheDocument()
    expect(
      screen.queryByText('Second recorded rule.'),
    ).not.toBeInTheDocument()

    const toggle = within(cardOf(container)).getByRole('button', {
      name: DICTIONARIES.en.match.readMore,
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'match-card-rules-1')
    expect(
      container.querySelector('#match-card-rules-1'),
    ).toBeInTheDocument()
  })

  it('shows the hidden rules and changes the label when expanded', async () => {
    const user = userEvent.setup()
    const { container } = renderCard()

    await user.click(
      within(cardOf(container)).getByRole('button', {
        name: DICTIONARIES.en.match.readMore,
      }),
    )

    expect(screen.getByText('Second recorded rule.')).toBeInTheDocument()
    const toggle = within(cardOf(container)).getByRole('button', {
      name: DICTIONARIES.en.match.showLess,
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('hides the extra rules again when Show less is pressed', async () => {
    const user = userEvent.setup()
    const { container } = renderCard()
    const card = cardOf(container)

    await user.click(
      within(card).getByRole('button', {
        name: DICTIONARIES.en.match.readMore,
      }),
    )
    await user.click(
      within(card).getByRole('button', {
        name: DICTIONARIES.en.match.showLess,
      }),
    )

    expect(
      screen.queryByText('Second recorded rule.'),
    ).not.toBeInTheDocument()
    expect(
      within(card).getByRole('button', {
        name: DICTIONARIES.en.match.readMore,
      }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows no toggle when there is exactly one rule', () => {
    const { container } = renderCard(
      makeResult({
        rule_results: [rule({ rule_id: 1, description: 'Only rule.' })],
      }),
    )

    expect(screen.getByText('Only rule.')).toBeInTheDocument()
    expect(
      within(cardOf(container)).queryByRole('button', {
        name: DICTIONARIES.en.match.readMore,
      }),
    ).not.toBeInTheDocument()
  })

  it('shows no toggle when there are no rules', () => {
    const { container } = renderCard(
      makeResult({ rule_results: [], rules_checked: 0 }),
    )

    expect(
      within(cardOf(container)).queryByRole('button', {
        name: DICTIONARIES.en.match.readMore,
      }),
    ).not.toBeInTheDocument()
  })

  it('keeps the name, draft notice and note visible while collapsed', () => {
    const { container } = renderCard()

    const card = cardOf(container)
    expect(
      within(card).getByRole('heading', { level: 4, name: 'Test Scheme' }),
    ).toBeInTheDocument()
    expect(within(card).getByText('Draft · not verified')).toBeInTheDocument()
    expect(
      within(card).getByText(DICTIONARIES.en.match.cardNote),
    ).toBeInTheDocument()
  })

  const API_REASON_WITH_CAVEAT =
    'Checked 2 recorded draft rules. All applicable mandatory rules were satisfied. Other official conditions are not checked here.'

  it('shows the not-checked note exactly once when the API reason repeats it', () => {
    const { container } = renderCard(
      makeResult({ reason: API_REASON_WITH_CAVEAT }),
    )

    const text = cardOf(container).textContent ?? ''
    const note = DICTIONARIES.en.match.cardNote
    const occurrences = text.split(note).length - 1
    expect(occurrences).toBe(1)
  })

  it.each(LANGUAGE_CODES)(
    'keeps exactly one always-visible note in %s',
    (code) => {
      const { container } = renderCard(
        makeResult({ reason: API_REASON_WITH_CAVEAT }),
        code,
      )

      const text = cardOf(container).textContent ?? ''
      const note = DICTIONARIES[code].match.cardNote
      const occurrences = text.split(note).length - 1
      expect(occurrences).toBe(1)

      // The untranslated API caveat must not linger beside the translated note.
      if (code !== 'en') {
        expect(text).not.toContain(DICTIONARIES.en.match.cardNote)
      }
    },
  )

  it('toggles each card independently', async () => {
    const user = userEvent.setup()
    render(
      <>
        <MatchResultCard
          result={makeResult({ program_id: 1 })}
          copy={DICTIONARIES.en.match}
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
          copy={DICTIONARIES.en.match}
        />
      </>,
    )

    const cards = screen.getAllByRole('article')
    await user.click(
      within(cards[0]).getByRole('button', {
        name: DICTIONARIES.en.match.readMore,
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
        name: DICTIONARIES.en.match.readMore,
      }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the toggle available on a ring card', () => {
    render(
      <MatchResultCard
        result={makeResult()}
        copy={DICTIONARIES.en.match}
        ring={{
          index: 0,
          total: 1,
          phase: 'ring',
          extra: false,
          reducedMotion: false,
        }}
      />,
    )

    expect(
      screen.getByRole('button', { name: DICTIONARIES.en.match.readMore }),
    ).toBeInTheDocument()
  })

  it.each(LANGUAGE_CODES)(
    'uses %s copy for the note and the toggle',
    async (code) => {
      const user = userEvent.setup()
      const copy = DICTIONARIES[code].match
      const { container } = renderCard(makeResult(), code)

      expect(screen.getByText(copy.cardNote)).toBeInTheDocument()
      await user.click(
        within(cardOf(container)).getByRole('button', {
          name: copy.readMore,
        }),
      )
      expect(
        within(cardOf(container)).getByRole('button', {
          name: copy.showLess,
        }),
      ).toBeInTheDocument()
    },
  )
})
