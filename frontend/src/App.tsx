import { useEffect, useState } from 'react'

import { Link } from './components/Link'
import { useRoute } from './hooks/useRoute'
import { MatchPage } from './pages/MatchPage'
import { SchemeDetailPage } from './pages/SchemeDetailPage'
import { SchemesPage } from './pages/SchemesPage'

const MAX_PROGRAM_ID = 2147483647

function parseProgramId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > MAX_PROGRAM_ID) {
    return null
  }
  return value
}

function App() {
  const [backendStatus, setBackendStatus] = useState<'ok' | 'not reachable' | null>(null)
  const path = useRoute()

  useEffect(() => {
    let isMounted = true
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

    fetch(`${baseUrl}/health`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Health check failed')
        }
        return res.json()
      })
      .then((data: { status?: string }) => {
        if (isMounted) {
          setBackendStatus(data.status === 'ok' ? 'ok' : 'not reachable')
        }
      })
      .catch(() => {
        if (isMounted) {
          setBackendStatus('not reachable')
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const schemeMatch = /^\/schemes\/([^/]+)\/?$/.exec(path)
  let content
  if (schemeMatch !== null) {
    const rawId = schemeMatch[1]
    content = (
      <SchemeDetailPage key={rawId} programId={parseProgramId(rawId)} />
    )
  } else if (path === '/match' || path === '/match/') {
    content = <MatchPage />
  } else if (path === '/' || path === '') {
    content = <SchemesPage />
  } else {
    content = (
      <div className="not-found">
        <h1>Page not found</h1>
        <p>The page you asked for does not exist.</p>
        <Link to="/" className="back-link">
          ← All schemes
        </Link>
      </div>
    )
  }

  return (
    <main className="page">
      <header className="page__header">
        <h1 className="page__title">JanSahay</h1>
        {backendStatus === 'ok' && (
          <p className="page__health page__health--ok">Backend: ok</p>
        )}
        {backendStatus === 'not reachable' && (
          <p className="page__health page__health--down">Backend: not reachable</p>
        )}
      </header>

      {content}
    </main>
  )
}

export default App
