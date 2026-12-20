import type { ReactNode } from 'react'

import { MatchFlowContext } from './matchFlowContext'
import { useMatchFlowStore } from './useMatchFlowStore'

export function MatchFlowProvider({ children }: { children: ReactNode }) {
  const value = useMatchFlowStore()

  return (
    <MatchFlowContext.Provider value={value}>
      {children}
    </MatchFlowContext.Provider>
  )
}
