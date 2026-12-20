import { useEffect, useState } from 'react'

interface RouteHistoryState {
  sessionId: string
  index: number
}

/**
 * Identifies this page load. A reload creates a new id, so entries pushed
 * before the reload are treated as foreign history and are never walked back
 * into by the in-app Back controls.
 */
const SESSION_ID = createSessionId()

function createSessionId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function isRouteHistoryState(value: unknown): value is RouteHistoryState {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const record = value as Record<string, unknown>
  return (
    typeof record.sessionId === 'string' &&
    typeof record.index === 'number' &&
    Number.isInteger(record.index) &&
    record.index >= 0
  )
}

/**
 * True only when the current entry was pushed by this page load and has an
 * earlier entry of the same page load behind it. Anything else (a direct
 * load, a reloaded entry, malformed metadata) must use the route fallback.
 */
export function shouldNavigateBack(
  state: unknown,
  sessionId: string,
): boolean {
  return (
    isRouteHistoryState(state) &&
    state.sessionId === sessionId &&
    state.index > 0
  )
}

function currentIndex(): number {
  const state = window.history.state
  return isRouteHistoryState(state) && state.sessionId === SESSION_ID
    ? state.index
    : 0
}

/**
 * Mark the entry the page loaded on as the start of this page-load session.
 * The index is kept in history.state only; it never holds answers or results.
 */
function markFirstEntry(): void {
  window.history.replaceState({ sessionId: SESSION_ID, index: 0 }, '')
}

markFirstEntry()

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
  window.history.pushState(
    { sessionId: SESSION_ID, index: currentIndex() + 1 },
    '',
    to,
  )
  // pushState does not fire popstate; this synthetic event keeps useRoute in
  // step. History traversal fires the real event, so the two never overlap.
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/**
 * Back for route-level controls: walk the browser history only when this page
 * load owns the current entry. Otherwise go to the route's own fallback.
 */
export function navigateBack(fallback: string): void {
  if (shouldNavigateBack(window.history.state, SESSION_ID)) {
    window.history.back()
    return
  }
  navigate(fallback)
}
