import { createContext } from 'react'
import type { Dispatch, SetStateAction } from 'react'

import type { MatchResponse } from '../api/types'
import type { WizardStep } from '../pages/matchWizard'

/**
 * The durable slice of the matching flow. It lives in memory only: no
 * storage, no URL and no history.state ever hold answers or results.
 *
 * Transient state (field errors, submit problems, the searching overlay and
 * focus requests) stays in MatchPage and resets on every mount.
 */
export interface MatchFlowContextValue {
  draft: Record<string, string>
  setDraft: Dispatch<SetStateAction<Record<string, string>>>
  step: WizardStep
  setStep: Dispatch<SetStateAction<WizardStep>>
  view: 'wizard' | 'results'
  setView: Dispatch<SetStateAction<'wizard' | 'results'>>
  results: MatchResponse | null
  setResults: Dispatch<SetStateAction<MatchResponse | null>>
  answeredCodes: string[]
  setAnsweredCodes: Dispatch<SetStateAction<string[]>>
  /** True when the category filter could not be applied to the results. */
  filterUnavailable: boolean
  setFilterUnavailable: Dispatch<SetStateAction<boolean>>
}

export const MatchFlowContext =
  createContext<MatchFlowContextValue | null>(null)
