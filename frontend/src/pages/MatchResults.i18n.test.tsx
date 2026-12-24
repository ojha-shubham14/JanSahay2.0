import { createRef } from 'react'

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MatchResponse, MatchResult, Question } from '../api/types'
import { MatchResults } from '../components/MatchResults'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { localizeQuestion } from '../i18n/questionTranslations'
import type { LanguageCode } from '../i18n/types'
import { SearchFlowContext } from '../state/searchFlowContext'

import { MatchPage } from './MatchPage'
import { DRAFT_BADGE_TEXT, findForbiddenWordsInElement } from './matchCopy'

const ageQuestion: Question = {
  id: 1,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const stateQuestion: Question = {
  id: 2,
  category_id: null,
  field_key: 'state',
  label: 'Which state do you live in?',
  why_we_ask: null,
  answer_type: 'single_choice',
  options_json: [
    { value: 'KA', label: 'Karnataka' },
    { value: 'MH', label: 'Maharashtra' },
  ],
  display_order: 2,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const categoryQuestion: Question = {
  id: 3,
  category_id: 1,
  field_key: 'social_category',
  label: 'Which social category applies?',
  why_we_ask: null,
  answer_type: 'single_choice',
  options_json: [{ value: 'general', label: 'General' }],
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const allQuestions: Question[] = [ageQuestion, stateQuestion, categoryQuestion]

const educationCategory = {
  code: 'education',
  id: 1,
  name: 'Education',
} as const

const DISCLAIMER = 'Draft comparison only.'
const REASON = 'Checked 1 recorded draft rule(s).'
const MATCHES_NAME = 'Recorded Program Alpha'
const UNKNOWN_NAME = 'Recorded Program Beta'
const NO_MATCH_NAME = 'Recorded Program Gamma'
const MATCHES_OUTCOME = 'Match with recorded draft rules'
const UNKNOWN_OUTCOME = 'Not enough information'
const NO_MATCH_OUTCOME = 'Does not match recorded draft rules'
const DESCRIPTION_ONE = 'Recorded condition one.'
const DESCRIPTION_TWO = 'Recorded condition two.'
const DESCRIPTION_THREE = 'Recorded condition three.'
const DESCRIPTION_FOUR = 'Recorded condition four.'

const results: MatchResult[] = [
  {
    program_id: 1,
    program_name: MATCHES_NAME,
    program_status: 'draft',
    outcome: 'matches',
    outcome_label: MATCHES_OUTCOME,
    category: educationCategory,
    reason: REASON,
    rules_checked: 4,
    rule_results: [
      {
        rule_id: 1,
        question_code: 'state',
        description: DESCRIPTION_ONE,
        status: 'satisfied',
        is_mandatory: true,
        is_exclusion: false,
      },
      {
        rule_id: 2,
        question_code: 'state',
        description: DESCRIPTION_TWO,
        status: 'not_satisfied',
        is_mandatory: true,
        is_exclusion: true,
      },
      {
        rule_id: 3,
        question_code: 'state',
        description: DESCRIPTION_THREE,
        status: 'needs_verification',
        is_mandatory: false,
        is_exclusion: false,
      },
      {
        rule_id: 4,
        question_code: 'state',
        description: DESCRIPTION_FOUR,
        status: 'not_applicable',
        is_mandatory: false,
        is_exclusion: false,
      },
    ],
    unanswered_question_codes: ['age'],
  },
  {
    program_id: 2,
    program_name: UNKNOWN_NAME,
    program_status: 'draft',
    outcome: 'unknown',
    outcome_label: UNKNOWN_OUTCOME,
    category: educationCategory,
    reason: REASON,
    rules_checked: 1,
    rule_results: [
      {
        rule_id: 20,
        question_code: 'social_category',
        description: DESCRIPTION_TWO,
        status: 'needs_verification',
        is_mandatory: true,
        is_exclusion: false,
      },
    ],
    unanswered_question_codes: ['social_category'],
  },
  {
    program_id: 3,
    program_name: NO_MATCH_NAME,
    program_status: 'draft',
    outcome: 'does_not_match',
    outcome_label: NO_MATCH_OUTCOME,
    category: educationCategory,
    reason: REASON,
    rules_checked: 0,
    rule_results: [],
    unanswered_question_codes: [],
  },
]

const matchResponse: MatchResponse = {
  disclaimer: DISCLAIMER,
  results,
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function installFetch() {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse(allQuestions))
    }
    if (url.includes('/match')) {
      return Promise.resolve(jsonResponse(matchResponse))
    }
    if (url.includes('/programs')) {
      return Promise.reject(new Error('category lookup unavailable'))
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Seed like the app does: the chosen code in sessionStorage, then the provider. */
function renderMatch(code: LanguageCode) {
  window.sessionStorage.setItem('jansahay.lang', code)
  return render(
    <LanguageProvider>
      <SearchFlowContext.Provider
        value={{ category: educationCategory, setCategory: () => {} }}
      >
        <MatchPage />
      </SearchFlowContext.Provider>
    </LanguageProvider>,
  )
}

async function submit(code: LanguageCode): Promise<void> {
  const dict = DICTIONARIES[code]
  const age = localizeQuestion(ageQuestion, code)
  const state = localizeQuestion(stateQuestion, code)
  const category = localizeQuestion(categoryQuestion, code)
  const user = userEvent.setup()

  await user.type(await screen.findByLabelText(age.label), '42')
  await user.selectOptions(screen.getByLabelText(state.label), 'KA')

  await user.click(screen.getByRole('button', { name: dict.match.next }))
  await screen.findByLabelText(category.label)
  await user.click(screen.getByRole('button', { name: dict.match.next }))
  await user.click(
    await screen.findByRole('button', { name: dict.match.seeResults }),
  )
}

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const TRANSLATED_CODES: LanguageCode[] = ['hi', 'kn', 'ta', 'te']

describe.each(TRANSLATED_CODES)(
  'MatchPage translated results (%s)',
  (code) => {
    const dict = DICTIONARIES[code]
    const english = DICTIONARIES.en

    it('translates the fixed results copy while API text stays English', async () => {
      installFetch()
      renderMatch(code)

      // Use this language's button names to walk the wizard: this test is
      // about the results view, so the wizard copy is not asserted here.
      const age = localizeQuestion(ageQuestion, code)
      const state = localizeQuestion(stateQuestion, code)
      const category = localizeQuestion(categoryQuestion, code)
      const user = userEvent.setup()
      await user.type(await screen.findByLabelText(age.label), '42')
      await user.selectOptions(screen.getByLabelText(state.label), 'KA')
      await user.click(screen.getByRole('button', { name: dict.match.next }))
      await screen.findByLabelText(category.label)
      await user.click(screen.getByRole('button', { name: dict.match.next }))
      await user.click(
        await screen.findByRole('button', { name: dict.match.seeResults }),
      )

      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: dict.match.resultsHeading,
        }),
      ).toBeInTheDocument()
      expect(dict.match.resultsHeading).not.toBe(english.match.resultsHeading)

      fireEvent.pointerDown(document.body)

      await user.click(
        screen.getByRole('button', {
          name: `${dict.match.showNonMatching} (1)`,
        }),
      )

      expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(1)
      expect(
        screen.getByRole('heading', { name: dict.match.unansweredHeading }),
      ).toBeInTheDocument()
      for (const outcome of [
        'matches',
        'unknown',
        'does_not_match',
      ] as const) {
        expect(
          screen.getByRole('region', {
            name: dict.match.outcomeGroups[outcome],
          }),
        ).toBeInTheDocument()
        expect(
          screen.queryByRole('heading', {
            name: dict.match.outcomeGroups[outcome],
          }),
        ).not.toBeInTheDocument()
      }
      expect(dict.match.outcomeGroups.matches).not.toBe(
        english.match.outcomeGroups.matches,
      )
      expect(dict.match.outcomeGroups.unknown).not.toBe(
        english.match.outcomeGroups.unknown,
      )
      expect(dict.match.outcomeGroups.does_not_match).not.toBe(
        english.match.outcomeGroups.does_not_match,
      )

      expect(dict.match.unansweredHeading).not.toBe(
        english.match.unansweredHeading,
      )
      const clarification = screen.getByRole('region', {
        name: dict.match.unansweredHeading,
      })
      expect(
        within(clarification).getByText(
          localizeQuestion(categoryQuestion, code).label,
        ),
      ).toBeInTheDocument()

      expect(
        screen.queryByText(
          "Based on your answers. Check each scheme's page for the full conditions.",
        ),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('Results are ready.'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText(
          'These answers did not affect any result:',
        ),
      ).not.toBeInTheDocument()
      expect(screen.getAllByRole('button')).toHaveLength(1)

      expect(screen.getByText(dict.match.filterUnavailable))
        .toBeInTheDocument()
      expect(dict.match.filterUnavailable).not.toBe(
        english.match.filterUnavailable,
      )

      expect(
        screen.queryByText(dict.landing.englishNote),
      ).not.toBeInTheDocument()

      const card = screen
        .getByRole('heading', { level: 4, name: MATCHES_NAME })
        .closest('article')
      expect(card).not.toBeNull()
      const cardWithin = within(card as HTMLElement)
      const explore = cardWithin.getByRole('link', {
        name: dict.match.exploreMore,
      })
      await waitFor(() => expect(explore).not.toHaveAttribute('aria-disabled'))
      expect(dict.match.exploreMore).not.toBe(english.match.exploreMore)
      expect(explore).toHaveAttribute('href', '/schemes/1')
      expect(card?.querySelector('img')).not.toBeNull()
      expect(
        cardWithin.getByText(dict.match.status.potentiallyEligible),
      ).toBeVisible()
      expect(dict.match.status.potentiallyEligible).not.toBe(
        english.match.status.potentiallyEligible,
      )

      const unknownCard = screen
        .getByRole('heading', { level: 4, name: UNKNOWN_NAME })
        .closest('article')
      expect(unknownCard).not.toBeNull()
      expect(
        within(unknownCard as HTMLElement).getByText(
          dict.match.status.moreInformationNeeded,
        ),
      ).toBeVisible()
      expect(dict.match.status.moreInformationNeeded).not.toBe(
        english.match.status.moreInformationNeeded,
      )

      const noMatchCard = screen
        .getByRole('heading', { level: 4, name: NO_MATCH_NAME })
        .closest('article')
      expect(noMatchCard).not.toBeNull()
      expect(
        within(noMatchCard as HTMLElement).getByText(
          dict.match.status.notEligible,
        ),
      ).toBeVisible()
      expect(dict.match.status.notEligible).not.toBe(
        english.match.status.notEligible,
      )

      // API text and the draft badge stay English, but are no longer shown
      // on the minimal result cards or as the API disclaimer.
      expect(screen.getByText(MATCHES_NAME)).toBeInTheDocument()
      expect(screen.getByText(UNKNOWN_NAME)).toBeInTheDocument()
      expect(screen.getByText(NO_MATCH_NAME)).toBeInTheDocument()
      expect(screen.queryByText(DISCLAIMER)).not.toBeInTheDocument()
      for (const text of [
        MATCHES_OUTCOME,
        UNKNOWN_OUTCOME,
        NO_MATCH_OUTCOME,
        REASON,
        DESCRIPTION_ONE,
        DESCRIPTION_TWO,
        DESCRIPTION_THREE,
        DESCRIPTION_FOUR,
        dict.match.cardNote,
        dict.match.rulesHeading,
        DRAFT_BADGE_TEXT,
      ]) {
        expect(screen.queryByText(text), text).not.toBeInTheDocument()
      }

      expect(
        findForbiddenWordsInElement(document.body, code),
      ).toEqual([])
    })

    it('keeps answers out of the URL and browser storage', async () => {
      installFetch()
      renderMatch(code)
      await submit(code)

      await screen.findByRole('heading', {
        level: 2,
        name: dict.match.resultsHeading,
      })

      expect(window.location.search).toBe('')
      expect(window.localStorage.length).toBe(0)
      expect(Object.keys(window.sessionStorage)).toEqual(['jansahay.lang'])
      expect(window.sessionStorage.getItem('jansahay.lang')).toBe(code)
    })
  },
)

function renderResultsDirect(code: LanguageCode, response: MatchResponse) {
  return render(
    <MatchResults
      response={response}
      questions={allQuestions}
      unansweredCodes={[]}
      headingRef={createRef<HTMLHeadingElement>()}
      copy={DICTIONARIES[code].match}
      language={code}
    />,
  )
}

describe.each(TRANSLATED_CODES)(
  'MatchResults translated disclosure (%s)',
  (code) => {
    const dict = DICTIONARIES[code]

    it('translates the disclosure label and reveals the group', async () => {
      const user = userEvent.setup()
      window.sessionStorage.clear()
      renderResultsDirect(code, matchResponse)

      const show = screen.getByRole('button', {
        name: `${dict.match.showNonMatching} (1)`,
      })
      expect(show).toHaveAttribute('aria-expanded', 'false')

      await user.click(show)

      expect(
        screen.getByRole('button', {
          name: `${dict.match.hideNonMatching} (1)`,
        }),
      ).toHaveAttribute('aria-expanded', 'true')
      expect(
        screen.getByRole('region', {
          name: dict.match.outcomeGroups.does_not_match,
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByText(NO_MATCH_NAME).closest('section'),
      ).not.toHaveAttribute('hidden')
    })

    it('shows a clean translated empty message without storage writes', () => {
      window.sessionStorage.clear()
      renderResultsDirect(code, {
        disclaimer: 'Draft comparison only.',
        results: [],
      })

      expect(screen.getByText(dict.match.noResults)).toBeInTheDocument()
      expect(dict.match.noResults).not.toBe(
        DICTIONARIES.en.match.noResults,
      )
      expect(
        screen.queryByText('No schemes match the recorded draft rules yet.'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('Draft comparison only.'),
      ).not.toBeInTheDocument()
      expect(
        findForbiddenWordsInElement(document.body, code),
      ).toEqual([])
      expect(window.localStorage.length).toBe(0)
      expect(window.sessionStorage.length).toBe(0)
    })
  },
)
