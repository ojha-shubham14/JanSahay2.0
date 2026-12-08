import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import {
  SearchFlowContext,
  type SearchFlowContextValue,
  type SelectedCategory,
} from './searchFlowContext'

export function SearchFlowProvider({ children }: { children: ReactNode }) {
  const [category, setCategoryState] = useState<SelectedCategory | null>(null)

  const value = useMemo<SearchFlowContextValue>(
    () => ({
      category,
      setCategory: setCategoryState,
    }),
    [category],
  )

  return (
    <SearchFlowContext.Provider value={value}>
      {children}
    </SearchFlowContext.Provider>
  )
}
