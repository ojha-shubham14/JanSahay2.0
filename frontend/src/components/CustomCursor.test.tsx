/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CustomCursor } from './CustomCursor'

/** Vitest stubs CSS imports, so the theme tokens are read from the source. */
const cursorCss = readFileSync(
  resolve(process.cwd(), 'src/styles/custom-cursor.css'),
  'utf8',
)

interface MediaOptions {
  hover?: boolean
  fine?: boolean
  reduced?: boolean
}

/**
 * jsdom has no media queries. One mutable stub answers the three queries the
 * cursor asks, and `setReduced` flips the answer before firing the change
 * listener, so a live preference change can be simulated.
 */
function stubMedia(options: MediaOptions = {}) {
  const state = { hover: true, fine: true, reduced: false, ...options }
  const listeners = new Set<() => void>()

  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches:
        (query.includes('hover: hover') && state.hover) ||
        (query.includes('pointer: fine') && state.fine) ||
        (query.includes('prefers-reduced-motion') && state.reduced),
      media: query,
      onchange: null,
      addEventListener: vi.fn((_type: string, listener: () => void) => {
        listeners.add(listener)
      }),
      removeEventListener: vi.fn((_type: string, listener: () => void) => {
        listeners.delete(listener)
      }),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )

  return {
    setReduced(reduced: boolean) {
      state.reduced = reduced
      for (const listener of listeners) {
        listener()
      }
    },
  }
}

interface Frames {
  request: ReturnType<typeof vi.fn>
  cancel: ReturnType<typeof vi.fn>
  runFrame: (now: number) => void
}

/** Deterministic rAF: frames run only when the test asks for one. */
function stubFrames(): Frames {
  let scheduled: FrameRequestCallback | null = null

  const request = vi.fn((callback: FrameRequestCallback) => {
    scheduled = callback
    return 1
  })
  const cancel = vi.fn()

  vi.stubGlobal('requestAnimationFrame', request)
  vi.stubGlobal('cancelAnimationFrame', cancel)

  return {
    request,
    cancel,
    runFrame(now: number) {
      const callback = scheduled
      scheduled = null
      callback?.(now)
    },
  }
}

function cursor(container: HTMLElement): HTMLElement {
  const element = container.querySelector('.custom-cursor')
  if (!(element instanceof HTMLElement)) {
    throw new Error('cursor is not mounted')
  }
  return element
}

function ball(container: HTMLElement, kind: 'big' | 'small'): HTMLElement {
  const element = container.querySelector(`.custom-cursor__ball--${kind}`)
  if (!(element instanceof HTMLElement)) {
    throw new Error(`the ${kind} ball is missing`)
  }
  return element
}

function positionOf(element: HTMLElement): { x: number; y: number } {
  const match = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(
    element.style.transform,
  )
  if (match === null) {
    throw new Error(`no translate3d in "${element.style.transform}"`)
  }
  return { x: Number(match[1]), y: Number(match[2]) }
}

function moveTo(x: number, y: number) {
  window.dispatchEvent(
    new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true }),
  )
}

beforeEach(() => {
  document.body.className = ''
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.className = ''
})

describe('CustomCursor', () => {
  it('renders a decorative wrapper and two balls', () => {
    stubMedia()

    const { container } = render(<CustomCursor />)

    const wrapper = cursor(container)
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveAttribute('data-hover', 'false')
    expect(container.querySelectorAll('.custom-cursor__ball')).toHaveLength(2)
  })

  it('stays off when the browser has no matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined)

    const { container } = render(<CustomCursor />)

    expect(container.querySelector('.custom-cursor')).toBeNull()
  })

  it('stays off when the pointer is coarse or cannot hover', () => {
    stubMedia({ hover: false })
    const hoverless = render(<CustomCursor />)
    expect(hoverless.container.querySelector('.custom-cursor')).toBeNull()
    hoverless.unmount()

    stubMedia({ fine: false })
    const coarse = render(<CustomCursor />)
    expect(coarse.container.querySelector('.custom-cursor')).toBeNull()
  })

  it('stays off when reduced motion was requested', () => {
    stubMedia({ reduced: true })

    const { container } = render(<CustomCursor />)

    expect(container.querySelector('.custom-cursor')).toBeNull()
    expect(document.body).not.toHaveClass('custom-cursor-active')
  })

  it('keeps the native cursor until the first pointermove', () => {
    stubMedia()

    render(<CustomCursor />)

    expect(document.body).not.toHaveClass('custom-cursor-active')
    expect(cursor(document.body)).toHaveAttribute('data-hover', 'false')
  })

  it('hides the native cursor on the first move and snaps both balls to it', () => {
    stubMedia()
    stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(120, 80)

    expect(document.body).toHaveClass('custom-cursor-active')
    expect(positionOf(ball(container, 'big'))).toEqual({ x: 120, y: 80 })
    expect(positionOf(ball(container, 'small'))).toEqual({ x: 120, y: 80 })
  })

  it('lags the big ball more than the small one', () => {
    stubMedia()
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(0, 0)
    moveTo(100, 100)
    frames.runFrame(16)

    const big = positionOf(ball(container, 'big'))
    const small = positionOf(ball(container, 'small'))
    expect(big.x).toBeGreaterThan(0)
    expect(small.x).toBeGreaterThan(big.x)
    expect(big.x).toBeLessThan(100)
  })

  it('scales over links, buttons and role buttons', () => {
    stubMedia()

    const { container } = render(
      <>
        <CustomCursor />
        <a href="/schemes">Schemes</a>
        <button type="button">Continue</button>
        <div role="button" tabIndex={0}>
          Card
        </div>
      </>,
    )
    const wrapper = cursor(container)

    for (const name of ['Schemes', 'Continue', 'Card']) {
      const target = screen.getByText(name)
      fireEvent.pointerOver(target)
      expect(wrapper).toHaveAttribute('data-hover', 'true')

      fireEvent.pointerOut(target, { relatedTarget: document.body })
      expect(wrapper).toHaveAttribute('data-hover', 'false')
    }
  })

  it('does not scale over disabled controls or text fields', () => {
    stubMedia()

    const { container } = render(
      <>
        <CustomCursor />
        <button type="button" disabled>
          Off
        </button>
        <input aria-label="Name" />
        <textarea aria-label="Notes" />
        <select aria-label="Pick">
          <option>One</option>
        </select>
      </>,
    )
    const wrapper = cursor(container)
    const targets = [
      screen.getByRole('button', { name: 'Off' }),
      screen.getByLabelText('Name'),
      screen.getByLabelText('Notes'),
      screen.getByLabelText('Pick'),
    ]

    for (const target of targets) {
      fireEvent.pointerOver(target)
      expect(wrapper).toHaveAttribute('data-hover', 'false')
    }
  })

  it('scales an interactive scheme card but not a plain figure', () => {
    stubMedia()

    const { container } = render(
      <>
        <CustomCursor />
        <figure className="scheme-slide">
          <figcaption>Plain card</figcaption>
        </figure>
        <figure className="scheme-slide">
          <button type="button" className="scheme-slide__action">
            Interactive card
          </button>
        </figure>
      </>,
    )
    const wrapper = cursor(container)

    fireEvent.pointerOver(container.querySelector('figure.scheme-slide')!)
    expect(wrapper).toHaveAttribute('data-hover', 'false')

    fireEvent.pointerOver(
      screen.getByRole('button', { name: 'Interactive card' }),
    )
    expect(wrapper).toHaveAttribute('data-hover', 'true')
  })

  it('cancels its frame and restores the native cursor on unmount', () => {
    stubMedia()
    const frames = stubFrames()

    const { unmount } = render(<CustomCursor />)
    moveTo(10, 20)
    expect(document.body).toHaveClass('custom-cursor-active')

    unmount()

    expect(frames.cancel).toHaveBeenCalled()
    expect(document.body).not.toHaveClass('custom-cursor-active')
  })

  it('pauses while the tab is hidden and resumes when it is visible', () => {
    stubMedia()
    const frames = stubFrames()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)

    render(<CustomCursor />)
    moveTo(10, 20)
    expect(frames.request).not.toHaveBeenCalled()
    expect(document.body).toHaveClass('custom-cursor-active')

    hidden.mockReturnValue(false)
    fireEvent(document, new Event('visibilitychange'))
    expect(frames.request).toHaveBeenCalled()

    hidden.mockReturnValue(true)
    fireEvent(document, new Event('visibilitychange'))
    expect(frames.cancel).toHaveBeenCalled()
  })

  it('turns itself off when reduced motion is switched on', () => {
    const media = stubMedia()

    const { container } = render(<CustomCursor />)
    expect(container.querySelector('.custom-cursor')).not.toBeNull()

    act(() => media.setReduced(true))

    expect(container.querySelector('.custom-cursor')).toBeNull()
    expect(document.body).not.toHaveClass('custom-cursor-active')
  })
})

/** Read one raw CSS rule body, so the theme tokens are asserted at the source. */
function cssRuleBody(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(cursorCss)
  if (match === null) {
    throw new Error(`CSS rule not found: ${selector}`)
  }
  return match[1]
}

describe('CustomCursor theme styles', () => {
  it('paints the light-mode cursor in solid deep rose', () => {
    const wrapperRule = cssRuleBody("html[data-theme='light'] .custom-cursor")

    expect(wrapperRule).toMatch(/--cursor-ink:\s*#a83272\b/i)
  })

  it('keeps the light-mode lead disc solid rather than difference-blended', () => {
    const leadRule = cssRuleBody(
      "html[data-theme='light'] .custom-cursor__ball--big",
    )

    expect(leadRule).toMatch(/mix-blend-mode:\s*normal\b/i)
    expect(leadRule).not.toMatch(/mix-blend-mode:\s*difference\b/i)
  })

  it('multiplies the light-mode dot into a darker rose centre', () => {
    const dotRule = cssRuleBody(
      "html[data-theme='light'] .custom-cursor__ball--small",
    )

    expect(dotRule).toMatch(/mix-blend-mode:\s*multiply\b/i)
    expect(dotRule).not.toMatch(/mix-blend-mode:\s*difference\b/i)
  })

  it('keeps the dark-mode ink and difference blending unchanged', () => {
    const wrapperRule = cssRuleBody('.custom-cursor')
    const ballRule = cssRuleBody('.custom-cursor__ball')

    expect(wrapperRule).toMatch(/--cursor-ink:\s*#dcffe8\b/i)
    expect(ballRule).toMatch(/mix-blend-mode:\s*difference\b/i)
  })

  it('uses one scale token: 2.5 for light hover, 4 for dark', () => {
    const lightRule = cssRuleBody("html[data-theme='light'] .custom-cursor")
    const baseRule = cssRuleBody('.custom-cursor')
    const hoverRule = cssRuleBody(
      ".custom-cursor[data-hover='true'] .custom-cursor__ball--big .custom-cursor__dot",
    )

    expect(lightRule).toMatch(/--cursor-hover-scale:\s*2\.5\b/)
    expect(baseRule).toMatch(/--cursor-hover-scale:\s*4\b/)
    expect(hoverRule).toMatch(
      /transform:\s*scale\(var\(--cursor-hover-scale\)\)/,
    )
  })

  it('keeps the light-mode non-hover disc solid and full size', () => {
    const dotRule = cssRuleBody('.custom-cursor__dot')

    expect(dotRule).toMatch(/background:\s*var\(--cursor-ink\)/)
    expect(dotRule).toMatch(/outline:\s*2px solid transparent\b/)
    expect(dotRule).not.toMatch(/\bborder:/)
    expect(dotRule).not.toMatch(/background-color:\s*rgb\(/)
  })

  it('turns the light-mode hover disc into a translucent rose ring', () => {
    const hoverRule = cssRuleBody(
      "html[data-theme='light'] .custom-cursor[data-hover='true'] .custom-cursor__ball--big .custom-cursor__dot",
    )
    const dotRule = cssRuleBody('.custom-cursor__dot')

    expect(hoverRule).toMatch(/background-color:\s*rgb\(168 50 114 \/ 18%\)/)
    expect(hoverRule).toMatch(/outline-color:\s*#a83272\b/i)
    expect(dotRule).toMatch(/transition:[^;]*background-color/)
    expect(dotRule).toMatch(/transition:[^;]*outline-color/)
  })
})
