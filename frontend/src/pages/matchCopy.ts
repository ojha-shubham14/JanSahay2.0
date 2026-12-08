/**
 * Every string the matching UI writes itself.
 *
 * The API also sends text (reason, outcome_label, rule descriptions); that
 * text is shown verbatim and is not part of this module. Keeping our own copy
 * here makes the forbidden-word check small and reliable.
 */

/**
 * The exact badge text reused from StatusBadge. It is the only place the word
 * "verified" may appear, and only as part of this negative statement.
 */
export const DRAFT_BADGE_TEXT = 'Draft · not verified'

export const FORBIDDEN_WORDS = [
  'eligible',
  'approved',
  'apply',
  'applications open',
  'deadline',
  'verified',
] as const

/**
 * Return the forbidden words found in one string, ignoring the exact badge
 * text. Used by the copy tests; not part of the UI.
 */
export function findForbiddenWords(text: string): string[] {
  const withoutBadge = text.split(DRAFT_BADGE_TEXT).join('')
  const lower = withoutBadge.toLowerCase()
  return FORBIDDEN_WORDS.filter((word) => lower.includes(word))
}

export const MATCH_COPY = {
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
  submit: 'See recorded draft rules',
  submitting: 'Checking…',
  next: 'Next',
  back: 'Back',
  changePage: 'Change',
  seeResults: 'See results',
  progress: (step: number, total: number) => `${step}/${total}`,
  commonQuestions: 'Common questions',
  categoryQuestions: 'Category questions',
  reviewHeading: 'Review your answers',
  reviewNote: 'Check your answers before seeing results. Nothing is saved.',
  noQuestionsHere: 'No questions are recorded here.',
  filterUnavailable:
    'The category filter could not be applied, so all recorded draft programs are shown.',
  moneyPrefix: '₹',
  resultsHeading: 'Results',
  changeAnswers: 'Change answers',
  unansweredHeading: 'Answer these to get a clearer result',
  unaffectedHeading: 'These answers did not affect any result:',
  noResults: 'No programs are recorded yet.',
  rulesHeading: 'Recorded draft rules checked',
  outcomeGroups: {
    matches: 'Matches with recorded draft rules',
    unknown: 'Not enough information',
    does_not_match: 'Does not match recorded draft rules',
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
    numberFormat: 'Enter a number using digits only.',
    numberTooLarge: 'Enter a smaller number.',
    optionRequired: 'Choose one of the listed options.',
    genericField: 'Please check this answer.',
    submitForm: 'Please check your answers.',
  },
} as const
