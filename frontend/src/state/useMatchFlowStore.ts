import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import type { MatchResponse } from '../api/types'
import type { WizardStep } from '../pages/matchWizard'

import type { MatchFlowContextValue } from './matchFlowContext'
import {
  SearchFlowContext,
  type SelectedCategory,
} from './searchFlowContext'

function categoryKey(category: SelectedCategory | null): string | null {
  return category === null ? null : `${category.id}:${category.code}`
}

/**
 * The in-memory retained slice of the matching flow.
 *
 * It observes the selected category so a different category clears the old
 * answers, step and results instead of carrying them into a new search.
 * Nothing is written to storage, the URL, history.state or logs.
 */
export function useMatchFlowStore(): MatchFlowContextValue {
  const searchFlow = useContext(SearchFlowContext)
  const selected = searchFlow?.category ?? null
  const selectedKey = categoryKey(selected)

  const [draft, setDraft] = useState<Record<string, string>>({})
  const [step, setStep] = useState<WizardStep>(1)
  const [view, setView] = useState<'wizard' | 'results'>('wizard')
  const [results, setResults] = useState<MatchResponse | null>(null)
  const [answeredCodes, setAnsweredCodes] = useState<string[]>([])
  const [filterUnavailable, setFilterUnavailable] = useState(false)

  const reset = useCallback(() => {
    setDraft({})
    setStep(1)
    setView('wizard')
    setResults(null)
    setAnsweredCodes([])
    setFilterUnavailable(false)
  }, [])

  const previousKey = useRef(selectedKey)
  useEffect(() => {
    if (previousKey.current === selectedKey) {
      return
    }
    previousKey.current = selectedKey
    reset()
  }, [selectedKey, reset])

  return useMemo(
    () => ({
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
    }),
    [
      draft,
      step,
      view,
      results,
      answeredCodes,
      filterUnavailable,
    ],
  )
}