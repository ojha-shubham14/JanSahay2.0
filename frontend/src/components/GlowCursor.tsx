import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'

/**
 * A soft blue glow that follows the pointer and leaves a fading trail.
 *
 * It is decorative, so it is skipped outright when the device has no hovering
 * pointer or when reduced motion was requested. The component only mounts on
 * the landing page; the rest of the app keeps its normal pointer.
 */

const COARSE_POINTER_QUERY = '(pointer: coarse)'
const NO_HOVER_QUERY = '(hover: none)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** How much of the gap to the pointer the core closes each frame. */
const CORE_EASING = 0.18
/** Milliseconds a trail spark takes to fade away. */
const TRAIL_LIFETIME = 450
/** Movement below this many CSS pixels does not add a trail spark. */
const TRAIL_SPACING = 6
/** Cap so a fast flick cannot grow the trail without bound. */
const MAX_TRAIL = 40
/** Radius of the steady glow under the pointer, in CSS pixels. */
const CORE_RADIUS = 96
/** Radius of a fresh trail spark, in CSS pixels. */
const TRAIL_RADIUS = 26

interface Point {
  x: number
  y: number
}

interface TrailPoint extends Point {
  at: number
}

function mediaMatches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(query).matches
}

/** jsdom and some embedded browsers lack matchMedia, so it is never assumed. */
function shouldDrawGlow(): boolean {
  if (mediaMatches(REDUCED_MOTION_QUERY)) {
    return false
  }
  return !mediaMatches(COARSE_POINTER_QUERY) && !mediaMatches(NO_HOVER_QUERY)
}

export function GlowCursor(): ReactElement | null {
  const [enabled] = useState(shouldDrawGlow)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Hiding the pointer is a page-level side effect, so it is tied to the
  // component's lifetime rather than to a class in the markup.
  useEffect(() => {
    if (!enabled) {
      return
    }
    document.body.classList.add('glow-cursor-active')
    return () => {
      document.body.classList.remove('glow-cursor-active')
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      return
    }
    const canvas = canvasRef.current
    if (canvas === null) {
      return
    }
    const context = canvas.getContext('2d')
    if (context === null) {
      return
    }
    // Typed aliases: the null checks above do not narrow inside the closures
    // below, because they are free to run after this scope ends.
    const surface: HTMLCanvasElement = canvas
    const ctx: CanvasRenderingContext2D = context
    // Normal compositing, not 'lighter': on the light theme an additive glow
    // saturates straight to white and stops reading as blue.
    ctx.globalCompositeOperation = 'source-over'

    let width = 0
    let height = 0
    let frame = 0
    let running = false
    let hasPointer = false
    const target: Point = { x: 0, y: 0 }
    const core: Point = { x: 0, y: 0 }
    let trail: TrailPoint[] = []

    function resize() {
      // Retina screens get a sharper glow; past 2x the extra pixels cost more
      // than they show on a soft blur.
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      surface.width = Math.round(width * ratio)
      surface.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    function paintGlow(x: number, y: number, radius: number, alpha: number) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, `rgba(56, 189, 248, ${alpha})`)
      gradient.addColorStop(0.5, `rgba(56, 189, 248, ${alpha * 0.5})`)
      gradient.addColorStop(1, 'rgba(56, 189, 248, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    function tick(now: number) {
      frame = 0
      if (!running) {
        return
      }

      ctx.clearRect(0, 0, width, height)

      core.x += (target.x - core.x) * CORE_EASING
      core.y += (target.y - core.y) * CORE_EASING

      trail = trail.filter((point) => now - point.at < TRAIL_LIFETIME)
      for (const point of trail) {
        const life = 1 - (now - point.at) / TRAIL_LIFETIME
        paintGlow(point.x, point.y, TRAIL_RADIUS * life + 2, 0.28 * life)
      }
      paintGlow(core.x, core.y, CORE_RADIUS, 0.5)

      const moving =
        Math.abs(target.x - core.x) > 0.4 || Math.abs(target.y - core.y) > 0.4
      // Stop once the glow has caught up and the trail has faded: an idle page
      // should not keep a frame loop awake.
      if (moving || trail.length > 0) {
        frame = window.requestAnimationFrame(tick)
      } else {
        running = false
      }
    }

    function handlePointerMove(event: PointerEvent) {
      target.x = event.clientX
      target.y = event.clientY

      // The first move must not send the glow gliding in from the origin.
      if (!hasPointer) {
        core.x = target.x
        core.y = target.y
        hasPointer = true
      }

      const last = trail[trail.length - 1]
      if (
        last === undefined ||
        Math.hypot(target.x - last.x, target.y - last.y) > TRAIL_SPACING
      ) {
        trail.push({ x: target.x, y: target.y, at: performance.now() })
        if (trail.length > MAX_TRAIL) {
          trail.shift()
        }
      }

      if (!running) {
        running = true
        frame = window.requestAnimationFrame(tick)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      running = false
      if (frame !== 0) {
        window.cancelAnimationFrame(frame)
      }
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  return <canvas ref={canvasRef} className="glow-cursor" aria-hidden="true" />
}
