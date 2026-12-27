import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactElement,
} from 'react'

export interface SpotlightHeadingProps {
  /** Resting section title, shown whenever the spotlight is off. */
  restingHeading: string
  /** Small label revealed inside the light. */
  eyebrow: string
  /** Display heading revealed inside the light. */
  heading: string
}

type SpotlightPhase = 'idle' | 'in' | 'hold' | 'out'

interface Point {
  x: number
  y: number
}

export const SPOTLIGHT_FADE_IN_MS = 400
export const SPOTLIGHT_HOLD_MS = 1500
export const SPOTLIGHT_FADE_OUT_MS = 600
export const SPOTLIGHT_TOTAL_MS =
  SPOTLIGHT_FADE_IN_MS + SPOTLIGHT_HOLD_MS + SPOTLIGHT_FADE_OUT_MS

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  )
}

/**
 * Carousel section heading with a hover spotlight.
 *
 * At rest it shows one quiet heading. Hovering a mouse over the heading
 * area plays a single 2.5 second spotlight: a warm pool of light follows the
 * pointer and, inside that circle only, the lit text swaps to the localized
 * "Popular schemes / Featured schemes" stack. After fading out it stays
 * hidden until the pointer leaves and re-enters. Touch, keyboard and reduced
 * motion users keep the resting heading; the reveal layer is decorative.
 */
export function SpotlightHeading({
  restingHeading,
  eyebrow,
  heading,
}: SpotlightHeadingProps): ReactElement {
  const [phase, setPhase] = useState<SpotlightPhase>('idle')
  const [point, setPoint] = useState<Point>({ x: 0, y: 0 })
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer)
    }
    timersRef.current = []
  }, [])

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay)
    timersRef.current.push(timer)
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || prefersReducedMotion()) {
      return
    }
    clearTimers()
    const rect = event.currentTarget.getBoundingClientRect()
    setPoint({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
    setPhase('in')
    schedule(() => {
      setPhase('hold')
    }, SPOTLIGHT_FADE_IN_MS)
    schedule(() => {
      setPhase('out')
    }, SPOTLIGHT_FADE_IN_MS + SPOTLIGHT_HOLD_MS)
    schedule(() => {
      setPhase('idle')
      timersRef.current = []
    }, SPOTLIGHT_TOTAL_MS)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || phase === 'idle') {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    setPoint({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
  }

  const handlePointerLeave = () => {
    clearTimers()
    setPhase((current) => (current === 'idle' ? 'idle' : 'out'))
    schedule(() => {
      setPhase('idle')
    }, SPOTLIGHT_FADE_OUT_MS)
  }

  const layerStyle = {
    '--spotlight-x': `${point.x}px`,
    '--spotlight-y': `${point.y}px`,
  } as CSSProperties

  return (
    <div
      className="spotlight"
      data-phase={phase}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="spotlight__base">
        <h2 className="spotlight__resting">{restingHeading}</h2>
      </div>

      <div
        className="spotlight__layer"
        data-phase={phase}
        aria-hidden="true"
        style={layerStyle}
      >
        <div className="spotlight__content">
          <p className="spotlight__eyebrow">{eyebrow}</p>
          <span className="spotlight__heading">{heading}</span>
        </div>
      </div>
    </div>
  )
}
