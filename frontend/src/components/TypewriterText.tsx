import { useEffect, useState } from 'react'

export interface TypewriterTextProps {
  phrases: readonly string[]
  /** Full sentence shown when reduced motion is on. Defaults to phrases[0]. */
  staticText?: string
  className?: string
  typeSpeed?: number
  deleteSpeed?: number
  holdMs?: number
}

type Phase = 'typing' | 'holding' | 'deleting'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * jsdom and some embedded browsers do not implement matchMedia, so this must
 * never assume the function exists.
 */
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/**
 * Types each phrase one character at a time, holds it, deletes it and moves
 * to the next phrase. The wrapper is decorative: the heading that owns it
 * carries the full static text as its accessible name.
 */
export function TypewriterText({
  phrases,
  staticText,
  className,
  typeSpeed = 70,
  deleteSpeed = 40,
  holdMs = 1500,
}: TypewriterTextProps) {
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [phase, setPhase] = useState<Phase>('typing')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    if (typeof window.matchMedia !== 'function') {
      return
    }
    const query = window.matchMedia(REDUCED_MOTION_QUERY)
    const update = () => {
      setReducedMotion(query.matches)
    }
    update()
    query.addEventListener('change', update)
    return () => {
      query.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    setPhraseIndex(0)
    setCharCount(0)
    setPhase('typing')
  }, [phrases])

  const safeIndex = phrases.length === 0 ? 0 : phraseIndex % phrases.length
  const currentPhrase = phrases[safeIndex] ?? ''

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) {
      return
    }

    if (phase === 'typing') {
      if (charCount < currentPhrase.length) {
        const timer = setTimeout(() => {
          setCharCount((count) => count + 1)
        }, typeSpeed)
        return () => {
          clearTimeout(timer)
        }
      }
      setPhase('holding')
      return
    }

    if (phase === 'holding') {
      const timer = setTimeout(() => {
        setPhase('deleting')
      }, holdMs)
      return () => {
        clearTimeout(timer)
      }
    }

    if (charCount > 0) {
      const timer = setTimeout(() => {
        setCharCount((count) => count - 1)
      }, deleteSpeed)
      return () => {
        clearTimeout(timer)
      }
    }

    setPhraseIndex((index) => (index + 1) % phrases.length)
    setPhase('typing')
    return
  }, [
    charCount,
    currentPhrase,
    deleteSpeed,
    holdMs,
    phase,
    phrases.length,
    reducedMotion,
    typeSpeed,
  ])

  if (reducedMotion) {
    return (
      <span className={['typewriter', className].filter(Boolean).join(' ')} aria-hidden="true">
        <span className="typewriter__text">
          {staticText ?? phrases[0] ?? ''}
        </span>
        <span className="typewriter__cursor" aria-hidden="true">
          |
        </span>
      </span>
    )
  }

  return (
    <span
      className={['typewriter', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <span className="typewriter__text">
        {currentPhrase.slice(0, charCount)}
      </span>
      <span className="typewriter__cursor" aria-hidden="true">
        |
      </span>
    </span>
  )
}
