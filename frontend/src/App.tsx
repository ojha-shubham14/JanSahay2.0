import { useEffect, useState } from 'react'

import { SchemesPage } from './pages/SchemesPage'

function App() {
  const [backendStatus, setBackendStatus] = useState<'ok' | 'not reachable' | null>(null)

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

      <SchemesPage />
    </main>
  )
}

export default App
