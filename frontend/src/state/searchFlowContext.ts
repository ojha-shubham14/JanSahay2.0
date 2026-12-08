import { createContext, useContext } from 'react'

/**
 * In-memory only. The chosen category is never put in the URL, storage or
 * logs, so a page reload starts the flow again from the landing page.
 */
export interface SelectedCategory {
  code: string
  id: number
  name: string
}

export interface SearchFlowContextValue {
  category: SelectedCategory | null
  setCategory: (category: SelectedCategory) => void
}

export const SearchFlowContext =
  createContext<SearchFlowContextValue | null>(null)

export function useSearchFlow(): SearchFlowContextValue {
  const value = useContext(SearchFlowContext)
  if (value === null) {
    throw new Error('useSearchFlow must be used inside SearchFlowProvider')
  }
  return value
}
