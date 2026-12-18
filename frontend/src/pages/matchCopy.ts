/**
 * Every string the matching UI writes itself.
 *
 * The API also sends text (reason, outcome_label, rule descriptions); that
 * text is shown verbatim and is not part of this module. Keeping our own copy
 * here makes the forbidden-word check small and reliable.
 *
 * The text-only part is exported as `matchStrings` so the translation
 * dictionary can reuse this English copy as its `en.match` section instead of
 * duplicating it. `MATCH_COPY` keeps the old shape (text + progress + money
 * prefix) for the pages that still render English in this change.
 */

import type { LanguageCode } from '../i18n/types'

/**
 * The exact badge text reused from StatusBadge. It is the only place the word
 * "verified" may appear, and only as part of this negative statement.
 */
export const DRAFT_BADGE_TEXT = 'Draft · not verified'

/**
 * The English caveat the API appends to every result reason. The card already
 * shows this statement once as a translated, always-visible note, so the copy
 * inside the reason is removed before display to avoid repeating it.
 */
export const API_REASON_CAVEAT =
  'Other official conditions are not checked here.'

export function withoutApiReasonCaveat(reason: string): string {
  return reason.split(API_REASON_CAVEAT).join('').trim()
}

export const FORBIDDEN_WORDS = [
  'eligible',
  'approved',
  'apply',
  'applications open',
  'deadline',
  'verified',
] as const

/**
 * Root forms of the same forbidden meanings in each translated language.
 * Checked with the same substring rule as the English list. These are root
 * stems, not full words, so a compound such as "not eligible" is caught too.
 * Draft list: review with a native speaker before relying on it.
 */
export const FORBIDDEN_WORDS_BY_LANGUAGE: Record<
  Exclude<LanguageCode, 'en'>,
  readonly string[]
> = {
  hi: ['पात्र', 'स्वीकृत', 'मंजूर', 'आवेदन', 'तिथि', 'तारीख', 'सत्यापित'],
  kn: ['ಅರ್ಹ', 'ಅನುಮೋದ', 'ಅರ್ಜಿ', 'ದಿನಾಂಕ', 'ಗಡುವು', 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ'],
  ta: ['தகுதி', 'ஒப்புதல்', 'அங்கீகரி', 'விண்ணப்ப', 'தேதி', 'காலக்கெடு', 'சரிபார்க்கப்பட்ட'],
  te: ['అర్హ', 'ఆమోద', 'దరఖాస్తు', 'తేదీ', 'గడువు', 'ధృవీకరించబడిన'],
}

/**
 * Exact dictionary keys allowed to contain forbidden roots, and the roots
 * allowed under each key. Only the two status labels with a hedge or
 * negation qualify. A different key, a near-miss key, or a label without its
 * hedge/negation marker still fails.
 */
export const FORBIDDEN_WORDS_ALLOWLIST: Record<string, readonly string[]> = {
  'match.status.potentiallyEligible': [
    'eligible',
    'पात्र',
    'ಅರ್ಹ',
    'தகுதி',
    'అర్హ',
  ],
  'match.status.notEligible': [
    'eligible',
    'पात्र',
    'ಅರ್ಹ',
    'தகுதி',
    'అర్హ',
  ],
}

/**
 * Per-language words that mark a label as hedged ("possibly") or negated
 * ("not"). An allowlisted label must contain at least one of these.
 */
export const HEDGE_OR_NEGATION_WORDS: Record<LanguageCode, readonly string[]> =
  {
    en: ['potentially', 'possibly', 'may', 'might', 'not'],
    hi: ['संभावित', 'हो सकता', 'हो सकती', 'नहीं'],
    kn: ['ಸಂಭಾವ್ಯವಾಗಿ', 'ಇರಬಹುದು', 'ಅಲ್ಲ', 'ರಲ್ಲ', 'ಇಲ್ಲ'],
    ta: ['இருக்கலாம்', 'வாய்ப்பு', 'இல்லை', 'அல்ல'],
    te: ['ఉండవచ్చు', 'అవకాశం', 'లేదు', 'కాదు'],
  }

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Return the forbidden words found in one string, ignoring the exact badge
 * text. Used by the copy tests; not part of the UI.
 */
export function findForbiddenWords(text: string): string[] {
  const withoutBadge = text.split(DRAFT_BADGE_TEXT).join('')
  const lower = withoutBadge.toLowerCase()
  return FORBIDDEN_WORDS.filter((word) => lower.includes(word))
}

/**
 * The same check for one language: the English list always applies, and a
 * translated language also checks its own root forms. When an exact
 * allowlisted dictionary key is passed and the text carries a hedge or
 * negation marker for that language, only that key's allowed roots are
 * removed before checking. Used by the copy and dictionary tests; not part of
 * the UI.
 */
export function findForbiddenWordsInLanguage(
  text: string,
  code: LanguageCode,
  key?: string,
): string[] {
  let working = text.split(DRAFT_BADGE_TEXT).join('')
  const lower = working.toLowerCase()
  const allowed =
    key !== undefined &&
    Object.prototype.hasOwnProperty.call(FORBIDDEN_WORDS_ALLOWLIST, key) &&
    HEDGE_OR_NEGATION_WORDS[code].some((marker) =>
      lower.includes(marker.toLowerCase()),
    )
      ? (FORBIDDEN_WORDS_ALLOWLIST[key] ?? [])
      : []

  for (const word of allowed) {
    working = working.replace(new RegExp(escapeRegExp(word), 'gi'), '')
  }

  const workingLower = working.toLowerCase()
  const english = FORBIDDEN_WORDS.filter((word) =>
    workingLower.includes(word),
  )
  if (code === 'en') {
    return english
  }

  const local = FORBIDDEN_WORDS_BY_LANGUAGE[code].filter((word) =>
    workingLower.includes(word.toLowerCase()),
  )
  return [...english, ...local]
}

/**
 * Check all rendered text under one element. Elements marked with
 * `data-copy-key` are checked under that exact dictionary key (so the two
 * hedged or negated status labels are allowed only in their own slot); all
 * other text is checked without a key. Used by page tests; not part of the
 * UI.
 */
export function findForbiddenWordsInElement(
  root: HTMLElement,
  code: LanguageCode,
): string[] {
  const found = new Set<string>()
  const keyed = [
    ...(root.hasAttribute('data-copy-key') ? [root] : []),
    ...Array.from(root.querySelectorAll<HTMLElement>('[data-copy-key]')),
  ]
  const clone = root.cloneNode(true) as HTMLElement
  const cloneKeyed = clone.hasAttribute('data-copy-key')
    ? [
        clone,
        ...Array.from(clone.querySelectorAll<HTMLElement>('[data-copy-key]')),
      ]
    : Array.from(clone.querySelectorAll<HTMLElement>('[data-copy-key]'))

  keyed.forEach((element, index) => {
    const text = element.textContent ?? ''
    const key = element.getAttribute('data-copy-key') ?? undefined
    for (const word of findForbiddenWordsInLanguage(text, code, key)) {
      found.add(word)
    }
    const target = cloneKeyed[index]
    if (target !== undefined) {
      target.textContent = ''
    }
  })

  for (const word of findForbiddenWordsInLanguage(
    clone.textContent ?? '',
    code,
  )) {
    found.add(word)
  }
  return [...found]
}

/**
 * Text-only copy. This is the part that is translated per language; the
 * progress counter and the rupee prefix stay outside it because numerals and
 * the currency symbol read the same in every supported language.
 */
export interface MatchCopy {
  title: string
  listingIntro: string
  backToSchemes: string
  loadingQuestions: string
  questionsErrorHeading: string
  retry: string
  formIntro: string
  formNote: string
  notAnsweredOption: string
  questionOfTotal: string
  requiredHint: string
  placeholderMoney: string
  placeholderNumber: string
  submit: string
  submitting: string
  searchingMessage: string
  next: string
  back: string
  changePage: string
  seeResults: string
  commonQuestions: string
  categoryQuestions: string
  reviewHeading: string
  reviewNote: string
  noQuestionsHere: string
  filterUnavailable: string
  resultsHeading: string
  resultsNote: string
  resultsReady: string
  changeAnswers: string
  unansweredHeading: string
  unaffectedHeading: string
  noResults: string
  noMatches: string
  exploreScheme: string
  explore: string
  exploreMore: string
  viewSchemePage: string
  showNonMatching: string
  hideNonMatching: string
  rulesHeading: string
  readMore: string
  showLess: string
  cardNote: string
  outcomeGroups: {
    matches: string
    unknown: string
    does_not_match: string
  }
  status: {
    potentiallyEligible: string
    notEligible: string
    moreInformationNeeded: string
  }
  ruleStatus: {
    satisfied: string
    not_satisfied: string
    needs_verification: string
    not_applicable: string
    excluded: string
    clear: string
  }
  tags: {
    mandatory: string
    exclusion: string
  }
  errors: {
    ageRequired: string
    numberFormat: string
    numberTooLarge: string
    optionRequired: string
    genericField: string
    submitForm: string
  }
}

export const matchStrings: MatchCopy = {
  title: 'Find schemes for me',
  listingIntro:
    'Answer a few optional questions to compare your answers with the recorded draft rules.',
  backToSchemes: '← Back to schemes',
  loadingQuestions: 'Loading questions…',
  questionsErrorHeading: 'Questions could not be loaded.',
  retry: 'Retry',
  formIntro: 'Answer any questions you can. Every question is optional.',
  formNote: 'Your answers are not saved.',
  notAnsweredOption: 'Not answered',
  questionOfTotal: 'Question {current} of {total}',
  requiredHint: '* required',
  placeholderMoney: 'For example, 250000',
  placeholderNumber: 'Numbers only',
  submit: 'See recorded draft rules',
  submitting: 'Checking…',
  searchingMessage: 'Finding schemes for you…',
  next: 'Next',
  back: 'Back',
  changePage: 'Change',
  seeResults: 'See results',
  commonQuestions: 'Common questions',
  categoryQuestions: 'Category questions',
  reviewHeading: 'Review your answers',
  reviewNote: 'Check your answers before seeing results. Nothing is saved.',
  noQuestionsHere: 'No questions are recorded here.',
  filterUnavailable:
    'The category filter could not be applied, so all recorded draft programs are shown.',
  resultsHeading: 'Results',
  resultsNote:
    "Based on your answers. Check each scheme's page for the full conditions.",
  resultsReady: 'Results are ready.',
  changeAnswers: 'Change answers',
  unansweredHeading: 'Answer these to get a clearer result',
  unaffectedHeading: 'These answers did not affect any result:',
  noResults: 'No programs are recorded yet.',
  noMatches: 'No schemes match the recorded draft rules yet.',
  exploreScheme: 'Explore Scheme',
  explore: 'Explore',
  exploreMore: 'Explore more',
  viewSchemePage: 'View full scheme page',
  showNonMatching: "See schemes that don't match",
  hideNonMatching: "Hide schemes that don't match",
  rulesHeading: 'Recorded draft rules checked',
  readMore: 'Read more',
  showLess: 'Show less',
  cardNote: 'Other official conditions are not checked here.',
  outcomeGroups: {
    matches: 'Matches with recorded draft rules',
    unknown: 'Not enough information',
    does_not_match: 'Does not match recorded draft rules',
  },
  status: {
    potentiallyEligible: 'Potentially eligible',
    notEligible: 'Not eligible',
    moreInformationNeeded: 'More information needed',
  },
  ruleStatus: {
    satisfied: 'Satisfied',
    not_satisfied: 'Not satisfied',
    needs_verification: 'Needs verification',
    not_applicable: 'Not relevant to your answers',
    excluded: 'Excluded by this condition',
    clear: 'Condition passed',
  },
  tags: {
    mandatory: 'Mandatory',
    exclusion: 'Exclusion',
  },
  errors: {
    ageRequired: 'Please enter your age.',
    numberFormat: 'Enter a number using digits only.',
    numberTooLarge: 'Enter a smaller number.',
    optionRequired: 'Choose one of the listed options.',
    genericField: 'Please check this answer.',
    submitForm: 'Please check your answers.',
  },
}

/** Text copy plus the two non-translated display values. */
export const MATCH_COPY = {
  ...matchStrings,
  progress: (step: number, total: number) => `${step}/${total}`,
  moneyPrefix: '₹',
} as const
