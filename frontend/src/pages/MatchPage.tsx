import { useContext, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  ApiRequestError,
  getProgramIdsByCategory,
  getQuestions,
  isAbortError,
  postMatch,
  toErrorMessage,
} from '../api/client'
import type { MatchResult, Question } from '../api/types'
import { BackButton } from '../components/BackButton'
import { MatchResults } from '../components/MatchResults'
import { QuestionField } from '../components/QuestionField'
import { SearchingOverlay } from '../components/SearchingOverlay'
import { useLanguageOrDefault } from '../i18n/languageContext'
import { MatchFlowContext } from '../state/matchFlowContext'
import type { MatchFlowContextValue } from '../state/matchFlowContext'
import { useMatchFlowStore } from '../state/useMatchFlowStore'
import { SearchFlowContext } from '../state/searchFlowContext'

import { buildAnswers } from './matchAnswers'
import { MATCH_COPY } from './matchCopy'
import type { MatchCopy } from './matchCopy'
import { categoryLabel } from './landingCategories'
import {
  allWizardQuestions,
  isSupportedQuestion,
  pageOfQuestion,
  pageQuestions,
  questionPosition,
  splitQuestions,
  stepAfter,
  stepBefore,
  WIZARD_PAGE_COUNT,
} from './matchWizard'
import { WizardReview } from './WizardReview'

type QuestionsState =
  | { status: 'loading' }
  | { status: 'ready'; questions: Question[] }
  | { status: 'error'; message: string }

interface SubmitProblem {
  message: string
  canRetry: boolean
}

interface MappedValidation {
  fieldErrors: Record<string, string>
  formMessage: string | null
}

const SEARCH_MIN_MS = 2500
const SEARCH_MIN_REDUCED_MS = 600
/** Must match the search-overlay-out animation in match.css. */
const OVERLAY_EXIT_MS = 180

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/* Clock reads live outside the component so render stays pure. */
function searchStartTime(): number {
  return Date.now()
}

function remainingSearchTime(startedAt: number, minimum: number): number {
  return minimum - (Date.now() - startedAt)
}

/**
 * Map the API's field-keyed errors onto rendered fields. Anything else
 * (unknown keys, "answers", "unexpected", or a missing fields object) becomes
 * one form-level message.
 */
function mapValidationErrors(
  fields: Record<string, unknown> | null,
  questions: Question[],
  copy: MatchCopy = MATCH_COPY,
): MappedValidation {
  const renderedKeys = new Set(
    questions.filter(isSupportedQuestion).map((question) => question.field_key),
  )
  const fieldErrors: Record<string, string> = {}
  const formParts: string[] = []

  if (fields !== null) {
    for (const [key, value] of Object.entries(fields)) {
      const message =
        typeof value === 'string' && value.trim() !== ''
          ? value
          : copy.errors.genericField
      if (renderedKeys.has(key)) {
        fieldErrors[key] = message
      } else {
        formParts.push(message)
      }
    }
  }

  if (Object.keys(fieldErrors).length === 0 && formParts.length === 0) {
    formParts.push(copy.errors.submitForm)
  }

  return {
    fieldErrors,
    formMessage: formParts.length > 0 ? formParts.join(' ') : null,
  }
}

/**
 * Clarification codes shown on Results: unanswered codes from `unknown`
 * results where a mandatory or exclusion rule needs verification and the
 * question was not actually answered. Kept in encounter order without
 * duplicates.
 */
function collectClarificationCodes(
  results: MatchResult[],
  answeredCodes: string[],
): string[] {
  const answered = new Set(answeredCodes)
  const seen = new Set<string>()
  const codes: string[] = []
  for (const result of results) {
    if (result.outcome !== 'unknown') {
      continue
    }
    const blockingCodes = new Set(
      result.rule_results
        .filter(
          (rule) =>
            (rule.is_mandatory || rule.is_exclusion) &&
            rule.status === 'needs_verification',
        )
        .map((rule) => rule.question_code),
    )
    for (const code of result.unanswered_question_codes) {
      if (answered.has(code) || seen.has(code) || !blockingCodes.has(code)) {
        continue
      }
      seen.add(code)
      codes.push(code)
    }
  }
  return codes
}

export function MatchPage() {
  const flow = useContext(MatchFlowContext)
  if (flow === null) {
    return <StandaloneMatchPage />
  }
  return <MatchPageBody flow={flow} />
}

/**
 * The app always renders MatchPage inside MatchFlowProvider. This fallback
 * keeps the page renderable on its own with the same in-memory state, so
 * isolated renders never need storage.
 */
function StandaloneMatchPage() {
  const flow = useMatchFlowStore()
  return <MatchPageBody flow={flow} />
}

function MatchPageBody({ flow }: { flow: MatchFlowContextValue }) {
  // MatchPage is always rendered inside SearchFlowProvider in the app. Reading
  // the context directly keeps the page renderable on its own (no category).
  const searchFlow = useContext(SearchFlowContext)
  const category = searchFlow?.category ?? null
  const { dict, language } = useLanguageOrDefault()
  const copy = dict.match
  const categoryName =
    category === null
      ? null
      : categoryLabel(category.code, category.name, dict.landing.categories)
  const {
    draft,
    setDraft,
    step,
    setStep,
    view,
    setView,
    results,
    setResults,
    answeredCodes,
    setAnsweredCodes,
    filterUnavailable,
    setFilterUnavailable,
  } = flow

  const [questionsState, setQuestionsState] = useState<QuestionsState>({
    status: 'loading',
  })
  const [reloadToken, setReloadToken] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitProblem, setSubmitProblem] = useState<SubmitProblem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [searching, setSearching] = useState(false)
  const [overlayLeaving, setOverlayLeaving] = useState(false)
  const [focusFieldKey, setFocusFieldKey] = useState<string | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  // True only when this mount opened on results retained from earlier. A fresh
  // submit in this mount plays the normal entrance again.
  const [restoredResults, setRestoredResults] = useState(
    () => view === 'results' && results !== null,
  )

  const inFlightRef = useRef(false)
  const requestIdRef = useRef(0)
  const submitControllerRef = useRef<AbortController | null>(null)
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)
  const searchTimerRef = useRef<number | null>(null)
  const searchResolveRef = useRef<(() => void) | null>(null)
  const overlayExitTimerRef = useRef<number | null>(null)

  const split = splitQuestions(
    questionsState.status === 'ready' ? questionsState.questions : [],
    category?.id ?? null,
  )
  const wizardQuestions = allWizardQuestions(split)
  const currentQuestions = pageQuestions(split, step)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    getQuestions(controller.signal)
      .then((questions) => {
        if (isCurrent) {
          setQuestionsState({ status: 'ready', questions })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent || controller.signal.aborted) {
          return
        }
        setQuestionsState({
          status: 'error',
          message: toErrorMessage(error),
        })
      })

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [reloadToken])

  useEffect(() => {
    if (view === 'results') {
      resultsHeadingRef.current?.focus()
    }
  }, [view])

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current)
        searchTimerRef.current = null
      }
      if (overlayExitTimerRef.current !== null) {
        window.clearTimeout(overlayExitTimerRef.current)
        overlayExitTimerRef.current = null
      }
      searchResolveRef.current?.()
      searchResolveRef.current = null
      requestIdRef.current += 1
      submitControllerRef.current?.abort()
    }
  }, [])

  function handleRetryQuestions() {
    setQuestionsState({ status: 'loading' })
    setReloadToken((token) => token + 1)
  }

  function handleAnswerChange(fieldKey: string, value: string) {
    setDraft((current) => ({ ...current, [fieldKey]: value }))
    setFieldErrors((current) => {
      if (!(fieldKey in current)) {
        return current
      }
      const next = { ...current }
      delete next[fieldKey]
      return next
    })
    setSubmitProblem(null)
  }

  function validateQuestions(questions: Question[]): boolean {
    const { errors } = buildAnswers(questions, draft, copy)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitProblem(null)
      return false
    }
    setFieldErrors({})
    return true
  }

  function goNext() {
    const ageOnPage = currentQuestions.some(
      (question) => question.field_key === 'age',
    )
    if (step === 1 && ageOnPage && (draft.age ?? '').trim() === '') {
      setFieldErrors({ age: copy.errors.ageRequired })
      setSubmitProblem(null)
      setFocusFieldKey('age')
      setFocusRequest((request) => request + 1)
      return
    }

    if (!validateQuestions(currentQuestions)) {
      return
    }
    setFocusFieldKey(null)
    setStep(stepAfter(step))
  }

  function goBack() {
    setFocusFieldKey(null)
    setStep(stepBefore(step))
  }

  function waitForRemaining(remaining: number): Promise<void> {
    return new Promise((resolve) => {
      searchResolveRef.current = resolve
      searchTimerRef.current = window.setTimeout(() => {
        searchTimerRef.current = null
        searchResolveRef.current = null
        resolve()
      }, remaining)
    })
  }

  async function submitAnswers() {
    if (inFlightRef.current || questionsState.status !== 'ready') {
      return
    }

    const startedAt = searchStartTime()
    const minimum = prefersReducedMotion()
      ? SEARCH_MIN_REDUCED_MS
      : SEARCH_MIN_MS
    const { answers, errors } = buildAnswers(wizardQuestions, draft, copy)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitProblem(null)
      const keys = Object.keys(errors)
      const firstKey = keys.length > 0 ? (keys[0] as string) : null
      const errorPage =
        firstKey === null ? null : pageOfQuestion(split, firstKey)
      if (errorPage !== null) {
        setFocusFieldKey(firstKey)
        setStep(errorPage)
      }
      return
    }

    inFlightRef.current = true
    setSubmitting(true)
    if (overlayExitTimerRef.current !== null) {
      window.clearTimeout(overlayExitTimerRef.current)
      overlayExitTimerRef.current = null
    }
    setOverlayLeaving(false)
    setSearching(true)
    setFieldErrors({})
    setSubmitProblem(null)

    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId
    const controller = new AbortController()
    submitControllerRef.current = controller

    try {
      const response = await postMatch(answers, controller.signal)
      if (requestId !== requestIdRef.current) {
        return
      }

      let finalResponse = response
      let filterFailed = false

      if (category !== null) {
        try {
          const programIds = await getProgramIdsByCategory(
            category.code,
            controller.signal,
          )
          if (requestId !== requestIdRef.current) {
            return
          }
          finalResponse = {
            ...response,
            results: response.results.filter((result) =>
              programIds.has(result.program_id),
            ),
          }
        } catch (error) {
          if (requestId !== requestIdRef.current || controller.signal.aborted) {
            return
          }
          if (!isAbortError(error)) {
            filterFailed = true
          } else {
            setSearching(false)
            setOverlayLeaving(false)
            return
          }
        }
      }

      const remaining = remainingSearchTime(startedAt, minimum)
      if (remaining > 0) {
        await waitForRemaining(remaining)
      }
      if (requestId !== requestIdRef.current) {
        return
      }

      setAnsweredCodes(Object.keys(answers))
      setFilterUnavailable(filterFailed)
      setSearching(false)
      setResults(finalResponse)
      setView('results')
      setRestoredResults(false)
      if (prefersReducedMotion()) {
        setOverlayLeaving(false)
      } else {
        setOverlayLeaving(true)
        overlayExitTimerRef.current = window.setTimeout(() => {
          overlayExitTimerRef.current = null
          setOverlayLeaving(false)
        }, OVERLAY_EXIT_MS)
      }
    } catch (error) {
      if (requestId !== requestIdRef.current || controller.signal.aborted) {
        return
      }
      setSearching(false)
      setOverlayLeaving(false)
      if (error instanceof ApiRequestError && error.status === 422) {
        const mapped = mapValidationErrors(error.fields, wizardQuestions, copy)
        setFieldErrors(mapped.fieldErrors)
        setSubmitProblem(
          mapped.formMessage === null
            ? null
            : { message: mapped.formMessage, canRetry: false },
        )
        const keys = Object.keys(mapped.fieldErrors)
        const firstKey = keys.length > 0 ? (keys[0] as string) : null
        const errorPage =
          firstKey === null ? null : pageOfQuestion(split, firstKey)
        if (errorPage !== null) {
          setFocusFieldKey(firstKey)
          setStep(errorPage)
        }
        return
      }
      setSubmitProblem({
        message: toErrorMessage(error),
        canRetry: true,
      })
    } finally {
      if (requestId === requestIdRef.current) {
        inFlightRef.current = false
        submitControllerRef.current = null
        setSubmitting(false)
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 3) {
      void submitAnswers()
      return
    }
    goNext()
  }

  const unansweredCodes =
    results === null
      ? []
      : collectClarificationCodes(results.results, answeredCodes)

  function renderFields(questions: Question[]) {
    if (questions.length === 0) {
      return (
        <p className="wizard-step__empty">{copy.noQuestionsHere}</p>
      )
    }
    return (
      <div className="match-form__fields wizard-step__fields">
        {questions.map((question) => (
          <QuestionField
            key={question.field_key}
            question={question}
            value={draft[question.field_key] ?? ''}
            error={fieldErrors[question.field_key] ?? null}
            shouldFocus={focusFieldKey === question.field_key}
            position={questionPosition(split, question.field_key)}
            isRequired={step === 1 && question.field_key === 'age'}
            focusRequest={focusRequest}
            onChange={handleAnswerChange}
          />
        ))}
      </div>
    )
  }

  function renderWizard() {
    return (
      <form className="match-form wizard" onSubmit={handleSubmit} noValidate>
        <p className="wizard__progress" role="status">
          {MATCH_COPY.progress(step, WIZARD_PAGE_COUNT)}
        </p>

        {step === 1 &&
          currentQuestions.some((question) => question.field_key === 'age') && (
            <p className="wizard__required-hint">{copy.requiredHint}</p>
          )}

        {submitProblem !== null && (
          <div className="match__error">
            <p role="alert">{submitProblem.message}</p>
            {submitProblem.canRetry && (
              <button
                type="button"
                className="button"
                onClick={() => void submitAnswers()}
              >
                {copy.retry}
              </button>
            )}
          </div>
        )}

        <div className="wizard-step" key={step}>
          {step === 1 && (
            <>
              <h2 className="wizard-step__title">
                {copy.commonQuestions}
              </h2>
              {renderFields(split.common)}
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="wizard-step__title">
                {categoryName ?? copy.categoryQuestions}
              </h2>
              {renderFields(split.category)}
            </>
          )}

          {step === 3 && (
            <WizardReview
              common={split.common}
              category={split.category}
              draft={draft}
              categoryName={categoryName}
              submitting={submitting}
              onChangePage={(target) => {
                setFocusFieldKey(null)
                setStep(target)
              }}
              onBack={goBack}
            />
          )}

          {step !== 3 && (
            <div className="wizard-step__actions">
              {step > 1 && (
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={goBack}
                >
                  {copy.back}
                </button>
              )}
              <button type="submit" className="button" disabled={submitting}>
                {copy.next}
              </button>
            </div>
          )}
        </div>
      </form>
    )
  }

  return (
    <div className="match">
      <div
        className="match__content"
        inert={searching ? true : undefined}
        aria-hidden={searching ? true : undefined}
      >
        <BackButton to="/schemes" label={copy.backToSchemes} />

        <h1 className="match__title">{copy.title}</h1>

        {view === 'wizard' && (
          <p className="match__note">{dict.landing.englishNote}</p>
        )}

        {questionsState.status === 'loading' && (
          <p className="match__note" role="status">
            {copy.loadingQuestions}
          </p>
        )}

        {questionsState.status === 'error' && (
          <div className="match__error">
            <p role="alert">
              {copy.questionsErrorHeading} {questionsState.message}
            </p>
            <button
              type="button"
              className="button"
              onClick={handleRetryQuestions}
            >
              {copy.retry}
            </button>
          </div>
        )}

        {questionsState.status === 'ready' &&
          (view === 'results' && results !== null ? (
            <>
              {filterUnavailable && (
                <p className="match__note" role="status">
                  {copy.filterUnavailable}
                </p>
              )}
              <MatchResults
                response={results}
                questions={questionsState.questions}
                unansweredCodes={unansweredCodes}
                headingRef={resultsHeadingRef}
                copy={copy}
                language={language}
                settled={restoredResults}
              />
            </>
          ) : (
            renderWizard()
          ))}
      </div>

      {(searching || overlayLeaving) && (
        <SearchingOverlay
          message={copy.searchingMessage}
          leaving={overlayLeaving && !searching}
        />
      )}
    </div>
  )
}
