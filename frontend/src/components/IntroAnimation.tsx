import { useCallback, useEffect, useRef } from 'react'

import { useLanguage } from '../i18n/languageContext'

/**
 * Safety net for browsers that do not fire animation events. The CSS intro runs
 * for about 3.5s (1s fade-in, 1.5s hold, 1s fade-out); the timer fires later so
 * it only takes over when the event never arrives.
 */
const INTRO_SAFETY_MS = 4500

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface IntroAnimationProps {
  onDone: () => void
}

export function IntroAnimation({ onDone }: IntroAnimationProps) {
  const { dict } = useLanguage()
  const reducedMotion = prefersReducedMotion()
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  const elementRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  const finish = useCallback(() => {
    if (doneRef.current) {
      return
    }
    doneRef.current = true
    onDoneRef.current()
  }, [])

  useEffect(() => {
    if (reducedMotion) {
      finish()
      return
    }
    const element = elementRef.current
    const timer = window.setTimeout(finish, INTRO_SAFETY_MS)
    // Listen natively so this works regardless of how the environment maps
    // React's synthetic animation events. Child lines animate too, so only the
    // intro's own animation end should finish it.
    const handleAnimationEnd = (event: Event) => {
      if (event.target === element) {
        finish()
      }
    }
    element?.addEventListener('animationend', handleAnimationEnd)
    return () => {
      window.clearTimeout(timer)
      element?.removeEventListener('animationend', handleAnimationEnd)
    }
  }, [finish, reducedMotion])

  return (
    <div
      ref={elementRef}
      className={`intro${reducedMotion ? ' intro--static' : ''}`}
      role="presentation"
    >
      <p className="intro__line intro__line--title">{dict.intro.line1}</p>
      <p className="intro__line intro__line--subtitle">{dict.intro.line2}</p>
    </div>
  )
}
