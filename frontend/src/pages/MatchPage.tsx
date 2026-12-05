import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  ApiRequestError,
  getQuestions,
  postMatch,
  toErrorMessage,
} from '../api/client'
import type { MatchResponse, MatchResult, Question } from '../api/types'
import { Link } from '../components/Link'
import { MatchResults } from '../components/MatchResults'
import { QuestionField } from '../components/QuestionField'

import { buildAnswers } from './matchAnswers'
import { MATCH_COPY } from './matchCopy'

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

function isSupportedQuestion(question: Question): boolean {
  return (
    question.answer_type === 'number' ||
    question.answer_type === 'single_choice'
  )
}

/**
 * Map the API's field-keyed errors onto rendered fields. Anything else
 * (unknown keys, "answers", "unexpected", or a missing fields object) becomes
 * one form-level message.
 */
function mapValidationErrors(
  fields: Record<string, unknown> | null,
  questions: Question[],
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
          : MATCH_COPY.errors.genericField
      if (renderedKeys.has(key)) {
        fieldErrors[key] = message
      } else {
        formParts.push(message)
      }
    }
  }

  if (Object.keys(fieldErrors).length === 0 && formParts.length === 0) {
    formParts.push(MATCH_COPY.errors.submitForm)
  }

  return {
    fieldErrors,
    formMessage: formParts.length > 0 ? formParts.join(' ') : null,
  }
}

function collectUnansweredCodes(results: MatchResult[]): string[] {
  const seen = new Set<string>()
  const codes: string[] = []
  for (const result of results) {
    for (const code of result.unanswered_question_codes) {
      if (!seen.has(code)) {
        seen.add(code)
        codes.push(code)
      }
    }
  }
  return codes
}

export function MatchPage() {
  const [questionsState, setQuestionsState] = useState<QuestionsState>({
    status: 'loading',
  })
  const [reloadToken, setReloadToken] = useState(0)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitProblem, setSubmitProblem] = useState<SubmitProblem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [view, setView] = useState<'form' | 'results'>('form')
  const [results, setResults] = useState<MatchResponse | null>(null)
  const [answeredCodes, setAnsweredCodes] = useState<string[]>([])
  const [focusFieldKey, setFocusFieldKey] = useState<string | null>(null)

  const inFlightRef = useRef(false)
  const requestIdRef = useRef(0)
  const submitControllerRef = useRef<AbortController | null>(null)
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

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

  async function submitAnswers() {
    if (inFlightRef.current || questionsState.status !== 'ready') {
      return
    }

    const questions = questionsState.questions
    const { answers, errors } = buildAnswers(questions, draft)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitProblem(null)
      return
    }

    inFlightRef.current = true
    setSubmitting(true)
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
      setAnsweredCodes(Object.keys(answers))
      setResults(response)
      setView('results')
    } catch (error) {
      if (requestId !== requestIdRef.current || controller.signal.aborted) {
        return
      }
      if (error instanceof ApiRequestError && error.status === 422) {
        const mapped = mapValidationErrors(error.fields, questions)
        setFieldErrors(mapped.fieldErrors)
        setSubmitProblem(
          mapped.formMessage === null
            ? null
            : { message: mapped.formMessage, canRetry: false },
        )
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
    void submitAnswers()
  }

  function handleChangeAnswers() {
    if (results === null) {
      return
    }
    const renderedKeys = new Set(
      questionsState.status === 'ready'
        ? questionsState.questions
            .filter(isSupportedQuestion)
            .map((question) => question.field_key)
        : [],
    )
    const firstUnanswered = collectUnansweredCodes(results.results).find(
      (code) => renderedKeys.has(code),
    )
    setFocusFieldKey(firstUnanswered ?? null)
    setView('form')
  }

  const supportedQuestions =
    questionsState.status === 'ready'
      ? questionsState.questions.filter(isSupportedQuestion)
      : []
  const unansweredCodes =
    results === null ? [] : collectUnansweredCodes(results.results)

  function renderForm() {
    return (
      <form className="match-form" onSubmit={handleSubmit} noValidate>
        <p className="match-form__intro">{MATCH_COPY.formIntro}</p>
        <p className="match-form__note">{MATCH_COPY.formNote}</p>

        {submitProblem !== null && (
          <div className="match__error">
            <p role="alert">{submitProblem.message}</p>
            {submitProblem.canRetry && (
              <button
                type="button"
                className="button"
                onClick={() => void submitAnswers()}
              >
                {MATCH_COPY.retry}
              </button>
            )}
          </div>
        )}

        <div className="match-form__fields">
          {supportedQuestions.map((question) => (
            <QuestionField
              key={question.field_key}
              question={question}
              value={draft[question.field_key] ?? ''}
              error={fieldErrors[question.field_key] ?? null}
              shouldFocus={focusFieldKey === question.field_key}
              onChange={handleAnswerChange}
            />
          ))}
        </div>

        <button type="submit" className="button" disabled={submitting}>
          {submitting ? MATCH_COPY.submitting : MATCH_COPY.submit}
        </button>
      </form>
    )
  }

  return (
    <div className="match">
      <Link to="/" className="back-link">
        {MATCH_COPY.backToSchemes}
      </Link>

      <h1 className="match__title">{MATCH_COPY.title}</h1>

      {questionsState.status === 'loading' && (
        <p className="match__note" role="status">
          {MATCH_COPY.loadingQuestions}
        </p>
      )}

      {questionsState.status === 'error' && (
        <div className="match__error">
          <p role="alert">
            {MATCH_COPY.questionsErrorHeading} {questionsState.message}
          </p>
          <button
            type="button"
            className="button"
            onClick={handleRetryQuestions}
          >
            {MATCH_COPY.retry}
          </button>
        </div>
      )}

      {questionsState.status === 'ready' &&
        (view === 'results' && results !== null ? (
          <MatchResults
            response={results}
            questions={questionsState.questions}
            answeredCodes={answeredCodes}
            unansweredCodes={unansweredCodes}
            headingRef={resultsHeadingRef}
            onChangeAnswers={handleChangeAnswers}
          />
        ) : (
          renderForm()
        ))}
    </div>
  )
}
