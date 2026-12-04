import { useEffect, useState } from 'react'

import { getPrograms, toErrorMessage } from '../api/client'
import type { CategoryGroup, ProgramListResponse } from '../api/types'
import { SchemeCard } from './SchemeCard'

type SectionState =
  | { status: 'loading' }
  | { status: 'ready'; data: ProgramListResponse }
  | { status: 'error'; message: string }

interface SchemeSectionProps {
  group: CategoryGroup
}

export function SchemeSection({ group }: SchemeSectionProps) {
  const [state, setState] = useState<SectionState>({ status: 'loading' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    getPrograms(group.code, { signal: controller.signal })
      .then((data) => {
        if (isCurrent) {
          setState({ status: 'ready', data })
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
  }, [group.code, reloadToken])

  function handleRetry() {
    setState({ status: 'loading' })
    setReloadToken((token) => token + 1)
  }

  const headingId = `group-heading-${group.id}`

  return (
    <section className="scheme-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="scheme-section__title">
        {group.name}
      </h2>

      {state.status === 'loading' && (
        <p className="scheme-section__note" role="status">
          Loading schemes…
        </p>
      )}

      {state.status === 'error' && (
        <div className="scheme-section__error">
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

      {state.status === 'ready' && state.data.items.length === 0 && (
        <p className="scheme-section__note">No schemes found</p>
      )}

      {state.status === 'ready' && state.data.items.length > 0 && (
        <>
          <ul className="scheme-list">
            {state.data.items.map((program) => (
              <li key={program.id} className="scheme-list__item">
                <SchemeCard program={program} />
              </li>
            ))}
          </ul>
          {state.data.total > state.data.items.length && (
            <p className="scheme-section__note">
              Showing {state.data.items.length} of {state.data.total}
            </p>
          )}
        </>
      )}
    </section>
  )
}
