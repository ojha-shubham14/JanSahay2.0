import { useEffect, useState } from 'react'

/**
 * Minimal History-API router: no dependency, no server configuration beyond
 * the SPA fallback Vite already provides.
 */
export function useRoute(): string {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  return pathname
}

export function navigate(to: string): void {
  if (window.location.pathname === to) {
    return
  }
  window.history.pushState({}, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
