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
  const [visibleCount, setVisibleCount] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const [knownPhrases, setKnownPhrases] = useState(phrases)

  // Restart from the first phrase when the copy changes (language switch).
  // Adjusting state during render is the supported way to react to a prop.
  if (knownPhrases !== phrases) {
    setKnownPhrases(phrases)
    setPhraseIndex(0)
    setVisibleCount(0)
    setDeleting(false)
  }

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

  const total = phrases.length
  const safeIndex = total === 0 ? 0 : phraseIndex % total
  const currentPhrase = phrases[safeIndex] ?? ''
  const shownCount = Math.min(visibleCount, currentPhrase.length)

  useEffect(() => {
    if (reducedMotion || total === 0) {
      return
    }

    let delay: number
    let tick: () => void

    if (!deleting && shownCount < currentPhrase.length) {
      delay = typeSpeed
      tick = () => {
        setVisibleCount(shownCount + 1)
      }
    } else if (!deleting) {
      delay = holdMs
      tick = () => {
        setDeleting(true)
      }
    } else if (shownCount > 0) {
      delay = deleteSpeed
      tick = () => {
        setVisibleCount(shownCount - 1)
      }
    } else {
      delay = deleteSpeed
      tick = () => {
        setDeleting(false)
        setPhraseIndex((index) => (index + 1) % total)
        setVisibleCount(1)
      }
    }

    const timer = setTimeout(tick, delay)
    return () => {
      clearTimeout(timer)
    }
  }, [
    currentPhrase,
    deleteSpeed,
    deleting,
    holdMs,
    reducedMotion,
    shownCount,
    total,
    typeSpeed,
  ])

  const classes = ['typewriter', className].filter(Boolean).join(' ')

  if (reducedMotion) {
    return (
      <span className={classes} aria-hidden="true">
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
    <span className={classes} aria-hidden="true">
      <span className="typewriter__text">
        {currentPhrase.slice(0, shownCount)}
      </span>
      <span className="typewriter__cursor" aria-hidden="true">
        |
      </span>
    </span>
  )
}
