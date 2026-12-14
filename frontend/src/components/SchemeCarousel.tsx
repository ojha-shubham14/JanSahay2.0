import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  RefObject,
} from 'react'

export interface CarouselCard {
  /** Stable slug, used as the React key. */
  id: string
  image: string
  alt: string
  /** Scheme name. Rendered for assistive tech, never inside the image. */
  label: string
  onSelect?: () => void
}

export interface SchemeCarouselProps {
  eyebrow: string
  heading: string
  cards: readonly CarouselCard[]
  previousLabel: string
  nextLabel: string
  /** Dot aria-label prefix, e.g. "Go to scheme" + " 3". */
  goToLabel: string
  /** Decorative label inside the pointer chip over the slides. */
  dragLabel?: string
}

type CardSlot = 'active' | 'prev' | 'next' | 'far'

/** The nine scheme images are all 480x640 until higher-res files land. */
const SCHEME_IMAGE_WIDTH = 480
const SCHEME_IMAGE_HEIGHT = 640

const MAX_DOTS = 6
/** How many cards stay mounted around the active one: two on each side. */
const MAX_WINDOW = 5
/** Mouse movement below this is treated as a click, not a drag. */
const DRAG_THRESHOLD_PX = 8
/**
 * Used only when the browser cannot measure a slide (jsdom, display:none).
 * Real browsers always take the measured width.
 */
const FALLBACK_SLIDE_WIDTH = 320
const SNAP_DURATION = '400ms'
const SNAP_EASING = 'cubic-bezier(0.25, 1, 0.5, 1)'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const COARSE_POINTER_QUERY = '(pointer: coarse)'
const NO_HOVER_QUERY = '(hover: none)'
const SINGLE_SLIDE_QUERY = '(max-width: 767px)'

function mediaMatches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(query).matches
}

/** jsdom and old browsers lack matchMedia, so it is never assumed. */
function canShowDragLabel(): boolean {
  if (mediaMatches(REDUCED_MOTION_QUERY)) {
    return false
  }
  return !mediaMatches(COARSE_POINTER_QUERY) && !mediaMatches(NO_HOVER_QUERY)
}

function slotFor(index: number, active: number, total: number): CardSlot {
  if (total <= 1) {
    return 'active'
  }
  const offset = (index - active + total) % total
  if (offset === 0) {
    return 'active'
  }
  if (offset === 1) {
    return 'next'
  }
  if (offset === total - 1) {
    return 'prev'
  }
  return 'far'
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function normalize(index: number, total: number): number {
  if (total === 0) {
    return 0
  }
  return ((index % total) + total) % total
}

interface WindowSlot {
  offset: number
  /** Active + the two adjacent cards load eagerly; the outer peeks do not. */
  near: boolean
}

interface CarouselWindow {
  slots: Map<number, WindowSlot>
  /** Flex position of the active card inside the rendered window. */
  activePosition: number
}

/**
 * Cards are always rendered in source order (so the existing keyboard,
 * loading and aria structure stays intact); CSS `order` arranges the visible
 * window as far-left, prev, active, next, far-right.
 */
function buildWindow(total: number, active: number): CarouselWindow {
  const size = Math.min(total, MAX_WINDOW)
  let offsets: number[]
  if (size <= 1) {
    offsets = [0]
  } else if (size === 2) {
    offsets = [0, 1]
  } else if (size === 3) {
    offsets = [-1, 0, 1]
  } else if (size === 4) {
    offsets = [-2, -1, 0, 1]
  } else {
    offsets = [-2, -1, 0, 1, 2]
  }

  const slots = new Map<number, WindowSlot>()
  for (const offset of offsets) {
    const index = normalize(active + offset, total)
    if (!slots.has(index)) {
      slots.set(index, { offset, near: Math.abs(offset) <= 1 })
    }
  }

  return {
    slots,
    activePosition: offsets.filter((offset) => offset < 0).length,
  }
}

function dragSteps(dx: number, slideWidth: number): number {
  const width = slideWidth > 0 ? slideWidth : FALLBACK_SLIDE_WIDTH
  return Math.round(-dx / width)
}

interface DragCursorProps {
  label: string
  targetRef: RefObject<HTMLDivElement | null>
  boundsRef: RefObject<HTMLDivElement | null>
}

/**
 * The dark DRAG circle from the reference. It is DOM, not canvas: only the
 * pointer tracking and media-query gating are shared with GlowCursor.
 */
function DragCursor({
  label,
  targetRef,
  boundsRef,
}: DragCursorProps): ReactElement | null {
  const [enabled] = useState(canShowDragLabel)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null,
  )

  useEffect(() => {
    if (!enabled) {
      return
    }
    const target = targetRef.current
    if (target === null) {
      return
    }
    // Typed alias: the null check above does not narrow inside the closures.
    const node: HTMLDivElement = target

    function handlePointerMove(event: PointerEvent) {
      // Measure the visible window, not the track: the track is translated
      // sideways, so its own box sits off-screen on narrow viewports.
      const boundsNode = boundsRef.current ?? node
      const bounds = boundsNode.getBoundingClientRect()
      // jsdom reports a 0×0 box, so only apply the in-box gate when the
      // browser actually laid the window out.
      const laidOut = bounds.width > 0 && bounds.height > 0
      const overSlides =
        !laidOut ||
        (event.clientX >= bounds.left &&
          event.clientX <= bounds.right &&
          event.clientY >= bounds.top &&
          event.clientY <= bounds.bottom)
      setPosition(overSlides ? { x: event.clientX, y: event.clientY } : null)
    }

    function handlePointerLeave() {
      setPosition(null)
    }

    node.addEventListener('pointermove', handlePointerMove)
    node.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      node.removeEventListener('pointermove', handlePointerMove)
      node.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [enabled, targetRef, boundsRef])

  if (!enabled || position === null) {
    return null
  }

  return (
    <div
      className="scheme-carousel__drag-cursor"
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      aria-hidden="true"
    >
      <span className="scheme-carousel__drag-cursor-circle">{label}</span>
    </div>
  )
}

/**
 * Presentational, prop-driven card carousel. It knows nothing about the API or
 * routing, so the landing page and the results page can both reuse it.
 */
export function SchemeCarousel({
  eyebrow,
  heading,
  cards,
  previousLabel,
  nextLabel,
  goToLabel,
  dragLabel = 'DRAG',
}: SchemeCarouselProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideWidth, setSlideWidth] = useState(0)
  const [slidesInView, setSlidesInView] = useState(3)
  const [dragOffset, setDragOffset] = useState(0)
  const [animateTrack, setAnimateTrack] = useState(true)
  const [trackMeasured, setTrackMeasured] = useState(false)
  const [reducedMotion] = useState(() => mediaMatches(REDUCED_MOTION_QUERY))

  const trackRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    dragging: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)
  const snapTokenRef = useRef(0)
  const lastSlideWidthRef = useRef(0)

  const total = cards.length
  const active = total === 0 ? 0 : activeIndex % total
  const carouselWindow = buildWindow(total, active)
  const centerSlot = slidesInView === 1 ? 0 : 1
  const baseShift = Math.min(0, centerSlot - carouselWindow.activePosition)
  const trackShift = baseShift * slideWidth + dragOffset
  const showControls = total > 1
  const showDots = total >= 2 && total <= MAX_DOTS

  // Measure the active slide so drag math uses the real rendered width. The
  // resize listener and ResizeObserver are both optional for old browsers.
  useLayoutEffect(() => {
    const track = trackRef.current
    if (track === null) {
      return
    }

    function measure() {
      if (track === null) {
        return
      }
      const activeSlide = track.querySelector<HTMLElement>(
        '.scheme-slide[data-slot="active"]',
      )
      const width = activeSlide?.getBoundingClientRect().width ?? 0
      if (width > 0 && width !== lastSlideWidthRef.current) {
        // A resize must re-centre instantly; only index changes glide.
        lastSlideWidthRef.current = width
        setAnimateTrack(false)
      }
      setSlideWidth(width)
      if (width > 0) {
        setTrackMeasured(true)
      }
      setSlidesInView(mediaMatches(SINGLE_SLIDE_QUERY) ? 1 : 3)
    }

    measure()
    window.addEventListener('resize', measure)
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure)
      observer.observe(track)
    }

    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [total])

  useEffect(() => {
    return () => {
      snapTokenRef.current += 1
    }
  }, [])

  /** Two frames give the browser a chance to paint the off-screen start. */
  function settleAfter(offset: number) {
    snapTokenRef.current += 1
    const token = snapTokenRef.current
    setAnimateTrack(false)

    // Reduced motion: no glide, and no second paint to prepare. The new row
    // simply appears in its settled position.
    if (reducedMotion) {
      setDragOffset(0)
      return
    }

    setDragOffset(offset)

    const snap = () => {
      if (snapTokenRef.current !== token) {
        return
      }
      setAnimateTrack(true)
      setDragOffset(0)
    }

    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(snap)
      })
    } else {
      snap()
    }
  }

  const goTo = (index: number) => {
    if (total === 0) {
      return
    }
    const target = normalize(index, total)
    const forward = normalize(target - active, total)
    const backward = normalize(active - target, total)
    const steps = forward <= backward ? forward : -backward
    setActiveIndex(target)
    settleAfter(steps * slideWidth)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(active - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(active + 1)
    }
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }
    // A new gesture invalidates any snap that is still in flight and clears
    // the click guard left by the previous drag.
    snapTokenRef.current += 1
    suppressClickRef.current = false
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
    }
    setAnimateTrack(false)
    setDragOffset(0)

    const track = event.currentTarget
    if (typeof track.setPointerCapture === 'function') {
      try {
        track.setPointerCapture(event.pointerId)
      } catch {
        // Pointer capture is unavailable for this synthetic pointer (jsdom).
      }
    }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    if (!drag.dragging) {
      if (
        Math.abs(dx) < DRAG_THRESHOLD_PX ||
        Math.abs(dx) <= Math.abs(dy)
      ) {
        return
      }
      drag.dragging = true
    }

    event.preventDefault()
    setAnimateTrack(false)
    setDragOffset(dx)
  }

  const releasePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget
    if (typeof track.releasePointerCapture === 'function') {
      try {
        track.releasePointerCapture(event.pointerId)
      } catch {
        // The pointer was already released (or capture never started).
      }
    }
  }

  const finishDrag = (
    event: ReactPointerEvent<HTMLDivElement>,
    canceled: boolean,
  ) => {
    const drag = dragRef.current
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }
    dragRef.current = null
    releasePointer(event)

    if (!drag.dragging) {
      setAnimateTrack(true)
      setDragOffset(0)
      return
    }

    const dx = event.clientX - drag.startX
    const steps = canceled ? 0 : dragSteps(dx, slideWidth)
    const pixelStep = slideWidth > 0 ? slideWidth : 0
    // The new row starts where the old row visually was, then settles to its
    // own base position. That is also what makes the loop wrap look endless.
    const offset = canceled ? 0 : dx + steps * pixelStep

    suppressClickRef.current = !canceled
    setActiveIndex(normalize(active + steps, total))
    settleAfter(offset)
  }

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) {
      return
    }
    suppressClickRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  const trackTransition =
    trackMeasured && animateTrack && !reducedMotion
      ? `transform ${SNAP_DURATION} ${SNAP_EASING}`
      : 'none'

  return (
    <div
      className="scheme-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={heading}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="scheme-carousel__inner">
        <div className="scheme-carousel__header">
          <p className="scheme-carousel__eyebrow">{eyebrow}</p>
          <h2 className="scheme-carousel__heading">{heading}</h2>
        </div>

        <div className="scheme-carousel__stage">
          <div className="scheme-carousel__viewport" ref={viewportRef}>
            <div
              className="scheme-carousel__track"
              ref={trackRef}
              style={{
                transform: `translate3d(${trackShift}px, 0, 0)`,
                transition: trackTransition,
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(event) => {
                finishDrag(event, false)
              }}
              onPointerCancel={(event) => {
                finishDrag(event, true)
              }}
              onClickCapture={handleClickCapture}
            >
              {cards.map((card, index) => {
                const slot = slotFor(index, active, total)
                const isActive = slot === 'active'
                const windowSlot = carouselWindow.slots.get(index)
                const isVisible = windowSlot !== undefined
                const isNear = windowSlot?.near === true
                const media = (
                  <img
                    className="scheme-slide__image"
                    src={card.image}
                    alt={card.alt}
                    width={SCHEME_IMAGE_WIDTH}
                    height={SCHEME_IMAGE_HEIGHT}
                    loading={isNear ? 'eager' : 'lazy'}
                    draggable={false}
                  />
                )

                return (
                  <figure
                    key={card.id}
                    className="scheme-slide"
                    data-slot={slot}
                    style={{
                      order:
                        windowSlot === undefined
                          ? undefined
                          : windowSlot.offset + 2,
                    }}
                    aria-hidden={isActive ? undefined : true}
                    hidden={isVisible ? undefined : true}
                  >
                    <div className="scheme-slide__frame">
                      {isActive && card.onSelect ? (
                        <button
                          type="button"
                          className="scheme-slide__action"
                          aria-label={card.label}
                          onClick={card.onSelect}
                        >
                          {media}
                        </button>
                      ) : (
                        media
                      )}
                    </div>
                    <figcaption className="scheme-slide__label sr-only">
                      {card.label}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>

          <div
            className="scheme-carousel__wave scheme-carousel__wave--top"
            aria-hidden="true"
          >
            <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
              <path d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z" />
            </svg>
          </div>

          <div
            className="scheme-carousel__wave scheme-carousel__wave--bottom"
            aria-hidden="true"
          >
            <svg viewBox="0 0 804 50.167" xmlns="http://www.w3.org/2000/svg">
              <path d="M804,0v16.671c0,0-204.974,33.496-401.995,33.496C204.974,50.167,0,16.671,0,16.671V0H804z" />
            </svg>
          </div>
        </div>

        {showControls && (
          <div className="scheme-carousel__controls">
            <button
              type="button"
              className="scheme-carousel__arrow"
              aria-label={previousLabel}
              onClick={() => {
                goTo(active - 1)
              }}
            >
              <span aria-hidden="true">←</span>
            </button>
            <p className="scheme-carousel__counter" aria-live="polite">
              {`${pad(active + 1)} / ${pad(total)}`}
            </p>
            <button
              type="button"
              className="scheme-carousel__arrow"
              aria-label={nextLabel}
              onClick={() => {
                goTo(active + 1)
              }}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}

        {showDots && (
          <div className="scheme-carousel__dots">
            {cards.map((card, index) => (
              <button
                key={card.id}
                type="button"
                className="scheme-carousel__dot"
                aria-label={`${goToLabel} ${index + 1}`}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => {
                  goTo(index)
                }}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      <DragCursor
        label={dragLabel}
        targetRef={trackRef}
        boundsRef={viewportRef}
      />
    </div>
  )
}
