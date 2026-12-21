import { createRef } from 'react'

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult } from '../api/types'
import { MATCH_COPY } from '../pages/matchCopy'

import { MatchResults } from './MatchResults'

const MATCH_NAME = 'Match Program'
const UNKNOWN_NAME = 'Unknown Program'
const NO_MATCH_NAME = 'No Match Program'

function makeResult(
  overrides: Partial<MatchResult> &
    Pick<MatchResult, 'program_id' | 'program_name' | 'outcome'>,
): MatchResult {
  return {
    program_status: 'draft',
    outcome_label: 'Match with recorded draft rules',
    category: { id: 1, code: 'education', name: 'Education' },
    reason: 'Checked 1 recorded draft rule(s).',
    rules_checked: 1,
    rule_results: [],
    unanswered_question_codes: [],
    ...overrides,
  }
}

const defaultResults: MatchResult[] = [
  makeResult({
    program_id: 3,
    program_name: NO_MATCH_NAME,
    outcome: 'does_not_match',
    outcome_label: 'Does not match recorded draft rules',
  }),
  makeResult({
    program_id: 2,
    program_name: UNKNOWN_NAME,
    outcome: 'unknown',
    outcome_label: 'Not enough information',
  }),
  makeResult({
    program_id: 1,
    program_name: MATCH_NAME,
    outcome: 'matches',
  }),
]

const defaultResponse: MatchResponse = {
  disclaimer: 'Draft comparison only.',
  results: defaultResults,
}

function renderResults(
  response: MatchResponse = defaultResponse,
  onChangeAnswers: () => void = () => undefined,
) {
  return render(
    <MatchResults
      response={response}
      questions={[]}
      answeredCodes={[]}
      unansweredCodes={[]}
      headingRef={createRef<HTMLHeadingElement>()}
      onChangeAnswers={onChangeAnswers}
      copy={MATCH_COPY}
      language="en"
    />,
  )
}

function nonMatchingSection(): HTMLElement {
  const name = screen.getByText(NO_MATCH_NAME)
  const section = name.closest('section')
  if (section === null) {
    throw new Error('non-matching section not found')
  }
  return section
}

function stubReducedMotion(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
}

beforeEach(() => {
  stubReducedMotion()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchResults disclosure', () => {
  it('keeps matches first with the unknown group visible and non-matches collapsed', () => {
    renderResults()

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)

    expect(headings).toEqual([
      MATCH_COPY.outcomeGroups.matches,
      MATCH_COPY.outcomeGroups.unknown,
    ])
    expect(
      screen.queryByRole('heading', {
        name: MATCH_COPY.outcomeGroups.does_not_match,
      }),
    ).not.toBeInTheDocument()
    expect(nonMatchingSection()).toHaveAttribute('hidden')
  })

  it('toggles aria-expanded, the label and the hidden section', async () => {
    const user = userEvent.setup()
    renderResults()

    const toggle = screen.getByRole('button', {
      name: `${MATCH_COPY.showNonMatching} (1)`,
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'match-nonmatching-list')

    await user.click(toggle)

    expect(
      screen.getByRole('button', {
        name: `${MATCH_COPY.hideNonMatching} (1)`,
      }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('heading', {
        name: MATCH_COPY.outcomeGroups.does_not_match,
      }),
    ).toBeInTheDocument()
    expect(nonMatchingSection()).not.toHaveAttribute('hidden')

    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.hideNonMatching} (1)`,
      }),
    )

    expect(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    ).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('heading', {
        name: MATCH_COPY.outcomeGroups.does_not_match,
      }),
    ).not.toBeInTheDocument()
    expect(nonMatchingSection()).toHaveAttribute('hidden')
  })

  it('activates with Enter and Space keys', async () => {
    const user = userEvent.setup()
    renderResults()

    const toggle = screen.getByRole('button', {
      name: `${MATCH_COPY.showNonMatching} (1)`,
    })
    toggle.focus()

    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('collapses again when a new response object arrives', async () => {
    const user = userEvent.setup()
    const { rerender } = renderResults()

    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )
    expect(
      screen.getByRole('button', {
        name: `${MATCH_COPY.hideNonMatching} (1)`,
      }),
    ).toHaveAttribute('aria-expanded', 'true')

    const nextResponse: MatchResponse = {
      ...defaultResponse,
      results: [...defaultResults],
    }
    rerender(
      <MatchResults
        response={nextResponse}
        questions={[]}
        answeredCodes={[]}
        unansweredCodes={[]}
        headingRef={createRef<HTMLHeadingElement>()}
        onChangeAnswers={() => undefined}
        copy={MATCH_COPY}
        language="en"
      />,
    )

    expect(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    ).toHaveAttribute('aria-expanded', 'false')
    expect(nonMatchingSection()).toHaveAttribute('hidden')
  })

  it('marks only the matches group for the matched card layout', () => {
    renderResults()

    const matches = screen.getByRole('region', {
      name: MATCH_COPY.outcomeGroups.matches,
    })
    const unknown = screen.getByRole('region', {
      name: MATCH_COPY.outcomeGroups.unknown,
    })

    expect(matches).toHaveClass('match-group--matches')
    expect(unknown).not.toHaveClass('match-group--matches')
    expect(nonMatchingSection()).not.toHaveClass('match-group--matches')
  })

  it('shows the results note under the heading', () => {
    renderResults()

    const heading = screen.getByRole('heading', {
      level: 2,
      name: MATCH_COPY.resultsHeading,
    })
    const note = screen.getByText(MATCH_COPY.resultsNote)
    expect(note).toBeVisible()
    expect(
      heading.compareDocumentPosition(note) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('shows only image, name, status label and Explore more on matched cards', () => {
    renderResults()

    const matchesCard = screen
      .getByRole('heading', { level: 4, name: MATCH_NAME })
      .closest('article')
    expect(matchesCard).not.toBeNull()
    const card = matchesCard as HTMLElement
    const cardWithin = within(card)

    expect(card.querySelector('img')).not.toBeNull()
    expect(cardWithin.getAllByText(MATCH_COPY.status.potentiallyEligible))
      .toHaveLength(1)
    const explore = cardWithin.getByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    expect(explore).toHaveAttribute('href', '/schemes/1')
    expect(cardWithin.queryAllByRole('button')).toHaveLength(0)
    expect(
      cardWithin.queryByRole('link', { name: MATCH_COPY.exploreScheme }),
    ).not.toBeInTheDocument()
    expect(
      cardWithin.queryByRole('link', { name: MATCH_COPY.viewSchemePage }),
    ).not.toBeInTheDocument()
    expect(cardWithin.queryByText('Match with recorded draft rules'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Checked 1 recorded draft rule(s).'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Draft · not verified'))
      .not.toBeInTheDocument()
  })

  it('shows the right status label and one Explore more link for every outcome', async () => {
    const user = userEvent.setup()
    renderResults()

    const matchesCard = screen
      .getByRole('heading', { level: 4, name: MATCH_NAME })
      .closest('article')
    expect(matchesCard).not.toBeNull()
    const matches = matchesCard as HTMLElement
    expect(
      within(matches).getByRole('link', { name: MATCH_COPY.exploreMore }),
    ).toHaveAttribute('href', '/schemes/1')
    expect(
      within(matches).getByText(MATCH_COPY.status.potentiallyEligible),
    ).toBeVisible()
    expect(within(matches).queryAllByRole('button')).toHaveLength(0)
    expect(within(matches).queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()

    const unknownCard = screen
      .getByRole('heading', { level: 4, name: UNKNOWN_NAME })
      .closest('article')
    expect(unknownCard).not.toBeNull()
    const unknown = within(unknownCard as HTMLElement)
    expect(unknown.getByRole('link', { name: UNKNOWN_NAME }))
      .toHaveAttribute('href', '/schemes/2')
    expect(unknown.getByRole('link', { name: MATCH_COPY.exploreMore }))
      .toHaveAttribute('href', '/schemes/2')
    expect(unknown.getByText(MATCH_COPY.status.moreInformationNeeded))
      .toBeVisible()
    expect(unknownCard?.querySelector('img')).not.toBeNull()
    expect(unknown.queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()
    expect(unknown.queryByRole('button', { name: MATCH_COPY.explore }))
      .not.toBeInTheDocument()
    expect(
      unknown.queryByRole('link', { name: MATCH_COPY.viewSchemePage }),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )

    const noMatchCard = screen
      .getByRole('heading', { level: 4, name: NO_MATCH_NAME })
      .closest('article')
    expect(noMatchCard).not.toBeNull()
    const noMatch = within(noMatchCard as HTMLElement)
    expect(noMatch.getByRole('link', { name: NO_MATCH_NAME }))
      .toHaveAttribute('href', '/schemes/3')
    expect(noMatch.getByRole('link', { name: MATCH_COPY.exploreMore }))
      .toHaveAttribute('href', '/schemes/3')
    expect(noMatch.getByText(MATCH_COPY.status.notEligible)).toBeVisible()
    expect(noMatchCard?.querySelector('img')).not.toBeNull()
    expect(noMatch.queryByText(MATCH_COPY.cardNote))
      .not.toBeInTheDocument()
    expect(noMatch.queryByRole('button', { name: MATCH_COPY.explore }))
      .not.toBeInTheDocument()
    expect(
      noMatch.queryByRole('link', { name: MATCH_COPY.viewSchemePage }),
    ).not.toBeInTheDocument()
  })

  it('shows the empty message and keeps Change answers when there are no matches', async () => {
    const onChangeAnswers = vi.fn()
    const user = userEvent.setup()
    renderResults(
      {
        disclaimer: 'Draft comparison only.',
        results: [
          makeResult({
            program_id: 2,
            program_name: UNKNOWN_NAME,
            outcome: 'unknown',
          }),
        ],
      },
      onChangeAnswers,
    )

    expect(screen.getByText(MATCH_COPY.noMatches)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: MATCH_COPY.changeAnswers }),
    )
    expect(onChangeAnswers).toHaveBeenCalledTimes(1)
  })

  it('writes nothing to browser storage', async () => {
    const user = userEvent.setup()
    renderResults()

    await user.click(
      screen.getByRole('button', {
        name: `${MATCH_COPY.showNonMatching} (1)`,
      }),
    )

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })
})
