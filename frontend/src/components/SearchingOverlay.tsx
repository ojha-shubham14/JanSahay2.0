import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'

interface SearchingOverlayProps {
  message: string
  /** Fade the layer out while the results underneath take over. */
  leaving?: boolean
}

/**
 * Full-viewport progress layer for the match request. It owns focus while it
 * is visible and keeps Tab inside itself; the page behind it is marked inert
 * by the caller. The animation is CSS-only.
 */
export function SearchingOverlay({
  message,
  leaving = false,
}: SearchingOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement
    overlayRef.current?.focus()

    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus()
      }
    }
  }, [])

  function keepFocusInside(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Tab') {
      event.preventDefault()
    }
  }

  return (
    <div
      className={`search-overlay${
        leaving ? ' search-overlay--leaving' : ''
      }`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      tabIndex={-1}
      ref={overlayRef}
      onKeyDown={keepFocusInside}
    >
      <div className="search-overlay__visual" aria-hidden="true">
        <span className="search-overlay__ring search-overlay__ring--one" />
        <span className="search-overlay__ring search-overlay__ring--two" />
        <span className="search-overlay__icon" />
      </div>
      <p className="search-overlay__message">{message}</p>
    </div>
  )
}
