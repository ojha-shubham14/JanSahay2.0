import { useEffect, useState } from 'react'

import { getCategoryGroups, toErrorMessage } from '../api/client'
import type { CategoryGroup } from '../api/types'
import { BackButton } from '../components/BackButton'
import { Link } from '../components/Link'
import { SchemeSection } from '../components/SchemeSection'
import { MATCH_COPY } from './matchCopy'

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
      <BackButton />

      <div className="schemes__intro card-3d">
        <p className="schemes__intro-text">{MATCH_COPY.listingIntro}</p>
        <Link to="/match" className="button schemes__intro-link">
          {MATCH_COPY.title}
        </Link>
      </div>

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
