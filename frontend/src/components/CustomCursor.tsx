import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'

/**
 * Precision cursor: an exact dot plus a ring that trails it with a short rAF
 * lerp. The native pointer is hidden only after the first real move and only
 * for hovering fine pointers. Reduced motion snaps the ring instead of
 * lerping. AppShell mounts this once for the life of every route.
 */

const HOVER_QUERY = '(hover: hover)'
const FINE_QUERY = '(pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const HOVER_TARGET = 'a, button, input, select, textarea, [role="button"]'
const ACTIVE_CLASS = 'custom-cursor-active'

/** 95% of the ring gap closes in about 3x this value (about 0.36 s). */
const RING_LAG = 0.12
/** A longer gap is a stall (hidden tab, breakpoint), not a real 50 ms move. */
const MAX_STEP = 0.05
/** Close enough to the pointer to snap the ring and stop the frame loop. */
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
  return mediaMatches(HOVER_QUERY) && mediaMatches(FINE_QUERY)
}

function prefersReducedMotion(): boolean {
  return mediaMatches(REDUCED_MOTION_QUERY)
}

function isDisabled(element: Element): boolean {
  return (
    element.getAttribute('aria-disabled') === 'true' ||
    element.matches(':disabled')
  )
}

function hoverTargetFrom(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) {
    return null
  }
  const candidate = target.closest(HOVER_TARGET)
  if (candidate === null || isDisabled(candidate)) {
    return null
  }
  return candidate
}

export function CustomCursor(): ReactElement | null {
  const [enabled] = useState(canUseCustomCursor)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) {
      return
    }
    const wrapper = wrapperRef.current
    const ring = ringRef.current
    const dot = dotRef.current
    if (wrapper === null || ring === null || dot === null) {
      return
    }
    // Typed aliases: the null checks above do not narrow inside closures.
    const root: HTMLDivElement = wrapper
    const ringElement: HTMLDivElement = ring
    const dotElement: HTMLDivElement = dot

    const target: Point = { x: PARKED, y: PARKED }
    const ringAt: Point = { x: PARKED, y: PARKED }
    let frame = 0
    let last = 0
    let running = false
    let started = false
    let hovering = false
    let pointerInside = false

    // Independent translate only: no layout reads, no React state per frame.
    // The hover scale stays on its own property so it never scales this offset.
    function paint(element: HTMLDivElement, point: Point) {
      element.style.translate = `${point.x.toFixed(2)}px ${point.y.toFixed(2)}px`
    }

    function ringSettled(): boolean {
      return (
        Math.abs(target.x - ringAt.x) < SETTLE &&
        Math.abs(target.y - ringAt.y) < SETTLE
      )
    }

    function snapRing() {
      ringAt.x = target.x
      ringAt.y = target.y
      paint(ringElement, ringAt)
    }

    function setVisible() {
      const visible = started && pointerInside && !document.hidden
      root.dataset.visible = visible ? 'true' : 'false'
    }

    function setHover(next: boolean) {
      if (hovering === next) {
        return
      }
      hovering = next
      root.dataset.hover = next ? 'true' : 'false'
    }

    function stop() {
      running = false
      if (frame !== 0) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }

    function tick(now: number) {
      frame = 0
      if (!running) {
        return
      }
      if (document.hidden || !pointerInside) {
        running = false
        return
      }
      if (prefersReducedMotion()) {
        running = false
        snapRing()
        return
      }

      const step = last === 0 ? 1 / 60 : Math.min((now - last) / 1000, MAX_STEP)
      last = now
      const factor = 1 - Math.exp(-step / RING_LAG)
      ringAt.x += (target.x - ringAt.x) * factor
      ringAt.y += (target.y - ringAt.y) * factor
      paint(ringElement, ringAt)

      if (ringSettled()) {
        snapRing()
        running = false
        return
      }
      frame = window.requestAnimationFrame(tick)
    }

    function start() {
      if (
        running ||
        document.hidden ||
        !started ||
        !pointerInside ||
        prefersReducedMotion()
      ) {
        return
      }
      running = true
      last = 0
      frame = window.requestAnimationFrame(tick)
    }

    function handleMove(event: PointerEvent) {
      pointerInside = true
      target.x = event.clientX
      target.y = event.clientY
      paint(dotElement, target)

      if (!started) {
        // The first move must not glide in from the parked corner.
        started = true
        snapRing()
        document.body.classList.add(ACTIVE_CLASS)
        setVisible()
        return
      }

      if (prefersReducedMotion()) {
        snapRing()
        setVisible()
        return
      }

      setVisible()
      start()
    }

    function handleHover(event: PointerEvent) {
      setHover(hoverTargetFrom(event.target) !== null)
    }

    function handleLeave() {
      pointerInside = false
      setHover(false)
      stop()
      setVisible()
    }

    function handleEnter() {
      pointerInside = true
      if (!started) {
        setVisible()
        return
      }
      setVisible()
      if (prefersReducedMotion()) {
        return
      }
      start()
    }

    function handleVisibility() {
      if (document.hidden) {
        stop()
        setHover(false)
        setVisible()
        return
      }
      setVisible()
      if (started && pointerInside) {
        if (prefersReducedMotion()) {
          snapRing()
        } else {
          start()
        }
      }
    }

    function handleReducedChange() {
      if (prefersReducedMotion()) {
        stop()
        snapRing()
      } else if (started && pointerInside && !document.hidden) {
        start()
      }
    }

    const reducedQuery = window.matchMedia(REDUCED_MOTION_QUERY)
    if (typeof reducedQuery.addEventListener === 'function') {
      reducedQuery.addEventListener('change', handleReducedChange)
    } else {
      reducedQuery.addListener(handleReducedChange)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.addEventListener('pointerover', handleHover, { passive: true })
    document.addEventListener('mouseleave', handleLeave)
    document.addEventListener('pointerleave', handleLeave)
    document.addEventListener('mouseenter', handleEnter)
    document.addEventListener('pointerenter', handleEnter)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stop()
      window.removeEventListener('pointermove', handleMove)
      document.removeEventListener('pointerover', handleHover)
      document.removeEventListener('mouseleave', handleLeave)
      document.removeEventListener('pointerleave', handleLeave)
      document.removeEventListener('mouseenter', handleEnter)
      document.removeEventListener('pointerenter', handleEnter)
      document.removeEventListener('visibilitychange', handleVisibility)
      if (typeof reducedQuery.removeEventListener === 'function') {
        reducedQuery.removeEventListener('change', handleReducedChange)
      } else {
        reducedQuery.removeListener(handleReducedChange)
      }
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
      data-visible="false"
    >
      <div ref={ringRef} className="custom-cursor__ring" />
      <div ref={dotRef} className="custom-cursor__dot" />
    </div>
  )
}
