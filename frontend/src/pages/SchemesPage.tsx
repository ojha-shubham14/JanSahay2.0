import { useEffect, useState } from 'react'

import { getCategoryGroups, toErrorMessage } from '../api/client'
import type { CategoryGroup } from '../api/types'
import { SchemeSection } from '../components/SchemeSection'

type PageState =
  | { status: 'loading' }
  | { status: 'ready'; groups: CategoryGroup[] }
  | { status: 'error'; message: string }

export function SchemesPage() {
  const [state, setState] = useState<PageState>({ status: 'loading' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    getCategoryGroups(controller.signal)
      .then((groups) => {
        if (isCurrent) {
          setState({ status: 'ready', groups })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent || controller.signal.aborted) {
          return
        }
        setState({ status: 'error', message: toErrorMessage(error) })
      })

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [reloadToken])

  function handleRetry() {
    setState({ status: 'loading' })
    setReloadToken((token) => token + 1)
  }

  return (
    <div className="schemes">
      {state.status === 'loading' && (
        <p className="schemes__note" role="status">
          Loading groups…
        </p>
      )}

      {state.status === 'error' && (
        <div className="schemes__error">
          <p role="alert">{state.message}</p>
          <button
            type="button"
            className="button"
            onClick={handleRetry}
          >
            Retry
          </button>
        </div>
      )}

      {state.status === 'ready' && state.groups.length === 0 && (
        <p className="schemes__note">No groups found</p>
      )}

      {state.status === 'ready' &&
        state.groups.map((group) => (
          <SchemeSection key={group.id} group={group} />
        ))}
    </div>
  )
}
