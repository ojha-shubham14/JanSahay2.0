import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'

/**
 * Two discs that trail the pointer: a 30 px lead with roughly 0.4 s of lag and
 * a 10 px dot with roughly 0.1 s. The lead grows to 4x over interactive
 * elements. It is decorative, so it only mounts for a hovering fine pointer
 * and never under reduced motion. AppShell renders it once for every route.
 */

const HOVER_TARGET =
  'a[href], button:not([disabled]), [role="button"]:not([aria-disabled="true"]), summary'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const ACTIVE_CLASS = 'custom-cursor-active'

/**
 * Exponential smoothing constants. 95% of the gap closes in about 3x these
 * values, so the lead settles near 0.4 s and the dot near 0.1 s.
 */
const BIG_LAG = 0.13
const SMALL_LAG = 0.033

/** A longer gap is a stall (hidden tab, breakpoint), not a real 50 ms move. */
const MAX_STEP = 0.05
/** Close enough to the pointer to stop the frame loop. */
const SETTLE = 0.1
/** Parked position before the first move, off the viewport. */
const PARKED = -100

interface Point {
  x: number
  y: number
}

function mediaMatches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(query).matches
}

function canUseCustomCursor(): boolean {
  // Without matchMedia (jsdom, old embedded browsers) we cannot prove the
  // pointer is a mouse, so the native cursor stays.
  return (
    mediaMatches('(hover: hover)') &&
    mediaMatches('(pointer: fine)') &&
    !mediaMatches(REDUCED_MOTION_QUERY)
  )
}

export function CustomCursor(): ReactElement | null {
  const [enabled, setEnabled] = useState(canUseCustomCursor)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const bigRef = useRef<HTMLDivElement>(null)
  const smallRef = useRef<HTMLDivElement>(null)

  // Reduced motion can be switched on mid-session; the native cursor returns.
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }

    const media = window.matchMedia(REDUCED_MOTION_QUERY)
    const onChange = () => setEnabled(canUseCustomCursor())

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    }

    // Safari < 14 only offers the deprecated listener API.
    media.addListener(onChange)
    return () => media.removeListener(onChange)
  }, [])

  useEffect(() => {
    if (!enabled) {
      return
    }
    const wrapper = wrapperRef.current
    const big = bigRef.current
    const small = smallRef.current
    if (wrapper === null || big === null || small === null) {
      return
    }
    // Typed aliases: the null checks above do not narrow inside the closures
    // below, because they are free to run after this scope ends.
    const root: HTMLDivElement = wrapper
    const lead: HTMLDivElement = big
    const dot: HTMLDivElement = small

    const target: Point = { x: PARKED, y: PARKED }
    const bigAt: Point = { x: PARKED, y: PARKED }
    const smallAt: Point = { x: PARKED, y: PARKED }
    let frame = 0
    let last = 0
    let running = false
    let started = false
    let hovering = false

    // Transform only: no layout reads, no React state per frame.
    function paint(element: HTMLDivElement, point: Point) {
      element.style.transform = `translate3d(${point.x.toFixed(2)}px, ${point.y.toFixed(2)}px, 0)`
    }

    function tick(now: number) {
      frame = 0
      if (!running) {
        return
      }
      if (document.hidden) {
        running = false
        return
      }

      const step = last === 0 ? 1 / 60 : Math.min((now - last) / 1000, MAX_STEP)
      last = now

      const bigStep = 1 - Math.exp(-step / BIG_LAG)
      const smallStep = 1 - Math.exp(-step / SMALL_LAG)
      bigAt.x += (target.x - bigAt.x) * bigStep
      bigAt.y += (target.y - bigAt.y) * bigStep
      smallAt.x += (target.x - smallAt.x) * smallStep
      smallAt.y += (target.y - smallAt.y) * smallStep

      paint(lead, bigAt)
      paint(dot, smallAt)

      const bigDone =
        Math.abs(target.x - bigAt.x) < SETTLE &&
        Math.abs(target.y - bigAt.y) < SETTLE
      const smallDone =
        Math.abs(target.x - smallAt.x) < SETTLE &&
        Math.abs(target.y - smallAt.y) < SETTLE

      if (bigDone && smallDone) {
        // An idle page should not keep a frame loop awake.
        running = false
        return
      }
      frame = window.requestAnimationFrame(tick)
    }

    function stop() {
      running = false
      if (frame !== 0) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }

    function start() {
      if (running || document.hidden) {
        return
      }
      running = true
      last = 0
      frame = window.requestAnimationFrame(tick)
    }

    function handleMove(event: PointerEvent) {
      target.x = event.clientX
      target.y = event.clientY

      if (!started) {
        // The first move must not glide in from the parked corner.
        started = true
        bigAt.x = target.x
        bigAt.y = target.y
        smallAt.x = target.x
        smallAt.y = target.y
        paint(lead, bigAt)
        paint(dot, smallAt)
        // A real pointer is demonstrably present, so the native arrow can go.
        document.body.classList.add(ACTIVE_CLASS)
      }

      start()
    }

    function handleHover(event: PointerEvent) {
      // pointerout tells us where the pointer is going; pointerover tells us
      // where it arrived.
      const node =
        event.type === 'pointerout' ? event.relatedTarget : event.target
      const next = node instanceof Element && node.closest(HOVER_TARGET) !== null
      if (next === hovering) {
        return
      }
      hovering = next
      root.dataset.hover = next ? 'true' : 'false'
    }

    function handleVisibility() {
      if (document.hidden) {
        stop()
      } else if (started) {
        start()
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerover', handleHover, { passive: true })
    window.addEventListener('pointerout', handleHover, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stop()
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerover', handleHover)
      window.removeEventListener('pointerout', handleHover)
      document.removeEventListener('visibilitychange', handleVisibility)
      document.body.classList.remove(ACTIVE_CLASS)
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  return (
    <div
      ref={wrapperRef}
      className="custom-cursor"
      aria-hidden="true"
      data-hover="false"
    >
      <div
        ref={bigRef}
        className="custom-cursor__ball custom-cursor__ball--big"
      >
        <span className="custom-cursor__dot" />
      </div>
      <div
        ref={smallRef}
        className="custom-cursor__ball custom-cursor__ball--small"
      >
        <span className="custom-cursor__dot" />
      </div>
    </div>
  )
}
