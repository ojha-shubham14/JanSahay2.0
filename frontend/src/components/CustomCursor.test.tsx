/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CustomCursor } from './CustomCursor'

/** Vitest stubs CSS imports, so the cursor stylesheet is read from source. */
const cursorCss = readFileSync(
  resolve(process.cwd(), 'src/styles/custom-cursor.css'),
  'utf8',
)
const cursorSource = readFileSync(
  resolve(process.cwd(), 'src/components/CustomCursor.tsx'),
  'utf8',
)

interface MediaOptions {
  hover?: boolean
  fine?: boolean
  reduced?: boolean
}

/**
 * jsdom has no media queries. One mutable stub answers the queries the cursor
 * asks, and `setReduced` flips the answer before notifying listeners.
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
  pending: () => boolean
}

/** Deterministic rAF: frames run only when the test asks for one. */
function stubFrames(): Frames {
  let scheduled: FrameRequestCallback | null = null
  let nextId = 1

  const request = vi.fn((callback: FrameRequestCallback) => {
    scheduled = callback
    const id = nextId
    nextId += 1
    return id
  })
  const cancel = vi.fn(() => {
    scheduled = null
  })

  vi.stubGlobal('requestAnimationFrame', request)
  vi.stubGlobal('cancelAnimationFrame', cancel)

  return {
    request,
    cancel,
    runFrame(now: number) {
      const callback = scheduled
      if (callback === null) {
        throw new Error('no animation frame is scheduled')
      }
      scheduled = null
      callback(now)
    },
    pending() {
      return scheduled !== null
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

function part(
  container: HTMLElement,
  kind: 'ring' | 'dot',
): HTMLElement {
  const element = container.querySelector(`.custom-cursor__${kind}`)
  if (!(element instanceof HTMLElement)) {
    throw new Error(`the ${kind} is missing`)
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

function leaveWindow(type: 'mouseleave' | 'pointerleave') {
  if (type === 'mouseleave') {
    document.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }))
    return
  }
  document.dispatchEvent(new PointerEvent('pointerleave', { bubbles: false }))
}

function enterWindow(type: 'mouseenter' | 'pointerenter') {
  if (type === 'mouseenter') {
    document.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }))
    return
  }
  document.dispatchEvent(new PointerEvent('pointerenter', { bubbles: false }))
}

beforeEach(() => {
  document.body.className = ''
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.className = ''
})

describe('CustomCursor structure and gating', () => {
  it('renders a decorative wrapper with one ring and one dot', () => {
    stubMedia()

    const { container } = render(<CustomCursor />)

    const wrapper = cursor(container)
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveAttribute('data-hover', 'false')
    expect(wrapper).toHaveAttribute('data-visible', 'false')
    expect(container.querySelectorAll('.custom-cursor__ring')).toHaveLength(1)
    expect(container.querySelectorAll('.custom-cursor__dot')).toHaveLength(1)
    expect(container.querySelectorAll('.custom-cursor__ball')).toHaveLength(0)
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

  it('still mounts when reduced motion is requested', () => {
    stubMedia({ reduced: true })

    const { container } = render(<CustomCursor />)

    expect(container.querySelector('.custom-cursor')).not.toBeNull()
    expect(document.body).not.toHaveClass('custom-cursor-active')
  })
})

describe('CustomCursor pointer tracking', () => {
  it('keeps the native cursor until the first pointermove', () => {
    stubMedia()

    const { container } = render(<CustomCursor />)

    expect(document.body).not.toHaveClass('custom-cursor-active')
    expect(cursor(container)).toHaveAttribute('data-visible', 'false')
  })

  it('hides the native cursor on the first move and snaps both parts to the pointer', () => {
    stubMedia()
    stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(120, 80)

    expect(document.body).toHaveClass('custom-cursor-active')
    expect(cursor(container)).toHaveAttribute('data-visible', 'true')
    expect(positionOf(part(container, 'dot'))).toEqual({ x: 120, y: 80 })
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 120, y: 80 })
  })

  it('moves the dot exactly and lerps the ring through rAF until it settles', () => {
    stubMedia()
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(0, 0)
    moveTo(100, 100)

    expect(positionOf(part(container, 'dot'))).toEqual({ x: 100, y: 100 })
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 0, y: 0 })
    expect(frames.request).toHaveBeenCalledTimes(1)

    frames.runFrame(16)
    const first = positionOf(part(container, 'ring'))
    expect(first.x).toBeGreaterThan(0)
    expect(first.x).toBeLessThan(100)
    expect(first.y).toBeGreaterThan(0)
    expect(first.y).toBeLessThan(100)

    frames.runFrame(32)
    const second = positionOf(part(container, 'ring'))
    expect(second.x).toBeGreaterThan(first.x)
    expect(second.x).toBeLessThan(100)

    let now = 48
    while (frames.pending() && now <= 3000) {
      frames.runFrame(now)
      now += 16
    }

    expect(frames.pending()).toBe(false)
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 100, y: 100 })
    expect(positionOf(part(container, 'dot'))).toEqual({ x: 100, y: 100 })
  })

  it('snaps the ring immediately with no lerp loop under reduced motion', () => {
    stubMedia({ reduced: true })
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(0, 0)
    moveTo(140, 60)

    expect(document.body).toHaveClass('custom-cursor-active')
    expect(positionOf(part(container, 'dot'))).toEqual({ x: 140, y: 60 })
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 140, y: 60 })
    expect(frames.request).not.toHaveBeenCalled()
  })

  it('stops lerping and snaps the ring when reduced motion turns on mid-session', () => {
    const media = stubMedia()
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    moveTo(0, 0)
    moveTo(100, 0)
    expect(frames.pending()).toBe(true)

    act(() => {
      media.setReduced(true)
    })

    expect(frames.cancel).toHaveBeenCalled()
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 100, y: 0 })

    moveTo(220, 40)
    expect(positionOf(part(container, 'ring'))).toEqual({ x: 220, y: 40 })
    expect(frames.request).toHaveBeenCalledTimes(1)
  })
})

describe('CustomCursor pause, hide and cleanup', () => {
  it('pauses frames and hides when the tab becomes hidden, then resumes', () => {
    stubMedia()
    const frames = stubFrames()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)

    const { container } = render(<CustomCursor />)
    const wrapper = cursor(container)
    moveTo(0, 0)
    moveTo(100, 0)
    expect(frames.pending()).toBe(true)

    hidden.mockReturnValue(true)
    fireEvent(document, new Event('visibilitychange'))

    expect(frames.cancel).toHaveBeenCalled()
    expect(wrapper).toHaveAttribute('data-visible', 'false')
    const requestsAtHide = frames.request.mock.calls.length
    moveTo(150, 10)
    expect(frames.request).toHaveBeenCalledTimes(requestsAtHide)

    hidden.mockReturnValue(false)
    fireEvent(document, new Event('visibilitychange'))

    expect(wrapper).toHaveAttribute('data-visible', 'true')
    expect(frames.request).toHaveBeenCalledTimes(requestsAtHide + 1)
  })

  it('does not start a frame loop when a move arrives while the tab is hidden', () => {
    stubMedia()
    const frames = stubFrames()
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)

    const { container } = render(<CustomCursor />)
    moveTo(10, 20)

    expect(document.body).toHaveClass('custom-cursor-active')
    expect(cursor(container)).toHaveAttribute('data-visible', 'false')
    expect(frames.request).not.toHaveBeenCalled()
  })

  it('hides and pauses on mouseleave, then resumes on mouseenter', () => {
    stubMedia()
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    const wrapper = cursor(container)
    moveTo(0, 0)
    moveTo(100, 0)
    expect(frames.pending()).toBe(true)

    leaveWindow('mouseleave')

    expect(frames.cancel).toHaveBeenCalled()
    expect(wrapper).toHaveAttribute('data-visible', 'false')
    const requestsAtLeave = frames.request.mock.calls.length

    enterWindow('mouseenter')

    expect(wrapper).toHaveAttribute('data-visible', 'true')
    expect(frames.request).toHaveBeenCalledTimes(requestsAtLeave + 1)
    expect(frames.pending()).toBe(true)
  })

  it('hides and pauses on pointerleave, then resumes on pointerenter', () => {
    stubMedia()
    const frames = stubFrames()

    const { container } = render(<CustomCursor />)
    const wrapper = cursor(container)
    moveTo(0, 0)
    moveTo(100, 0)
    expect(frames.pending()).toBe(true)

    leaveWindow('pointerleave')

    expect(frames.cancel).toHaveBeenCalled()
    expect(wrapper).toHaveAttribute('data-visible', 'false')
    const requestsAtLeave = frames.request.mock.calls.length

    enterWindow('pointerenter')

    expect(wrapper).toHaveAttribute('data-visible', 'true')
    expect(frames.request).toHaveBeenCalledTimes(requestsAtLeave + 1)
    expect(frames.pending()).toBe(true)
  })

  it('does not show the cursor on re-entry before the first pointermove', () => {
    stubMedia()

    const { container } = render(<CustomCursor />)
    const wrapper = cursor(container)

    enterWindow('pointerenter')
    expect(wrapper).toHaveAttribute('data-visible', 'false')
    expect(document.body).not.toHaveClass('custom-cursor-active')

    enterWindow('mouseenter')
    expect(wrapper).toHaveAttribute('data-visible', 'false')
  })

  it('cancels its frame, removes listeners and restores the native cursor on unmount', () => {
    stubMedia()
    const frames = stubFrames()
    const documentAdd = vi.spyOn(document, 'addEventListener')
    const documentRemove = vi.spyOn(document, 'removeEventListener')
    const windowAdd = vi.spyOn(window, 'addEventListener')
    const windowRemove = vi.spyOn(window, 'removeEventListener')

    const { unmount } = render(<CustomCursor />)
    moveTo(10, 20)
    moveTo(100, 20)
    expect(document.body).toHaveClass('custom-cursor-active')
    expect(frames.pending()).toBe(true)

    unmount()

    expect(frames.cancel).toHaveBeenCalled()
    expect(document.body).not.toHaveClass('custom-cursor-active')

    for (const [type, listener] of documentAdd.mock.calls) {
      expect(
        documentRemove.mock.calls.some(
          ([removedType, removedListener]) =>
            removedType === type && removedListener === listener,
        ),
      ).toBe(true)
    }
    for (const [type, listener] of windowAdd.mock.calls) {
      expect(
        windowRemove.mock.calls.some(
          ([removedType, removedListener]) =>
            removedType === type && removedListener === listener,
        ),
      ).toBe(true)
    }

    moveTo(200, 200)
    expect(document.body).not.toHaveClass('custom-cursor-active')
  })
})

describe('CustomCursor delegated hover', () => {
  it('scales over every supported target through one delegated pointerover listener', () => {
    stubMedia()
    const documentAdd = vi.spyOn(document, 'addEventListener')
    const anchorAdd = vi.spyOn(HTMLAnchorElement.prototype, 'addEventListener')
    const buttonAdd = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const inputAdd = vi.spyOn(HTMLInputElement.prototype, 'addEventListener')
    const selectAdd = vi.spyOn(HTMLSelectElement.prototype, 'addEventListener')
    const textareaAdd = vi.spyOn(
      HTMLTextAreaElement.prototype,
      'addEventListener',
    )

    const { container } = render(
      <>
        <CustomCursor />
        <a href="/schemes">Link target</a>
        <button type="button">
          <span>Button target</span>
        </button>
        <input aria-label="Input target" />
        <select aria-label="Select target">
          <option>One</option>
        </select>
        <textarea aria-label="Textarea target" />
        <div role="button" tabIndex={0}>
          Role target
        </div>
        <p>Plain text</p>
      </>,
    )
    const wrapper = cursor(container)

    expect(
      documentAdd.mock.calls.filter(([type]) => type === 'pointerover'),
    ).toHaveLength(1)
    for (const add of [anchorAdd, buttonAdd, inputAdd, selectAdd, textareaAdd]) {
      expect(
        add.mock.calls.filter(([type]) => type === 'pointerover'),
      ).toHaveLength(0)
    }

    const plain = screen.getByText('Plain text')
    const targets: HTMLElement[] = [
      screen.getByRole('link', { name: 'Link target' }),
      screen.getByRole('button', { name: 'Button target' }),
      screen.getByRole('button', { name: 'Button target' }).firstElementChild as HTMLElement,
      screen.getByLabelText('Input target'),
      screen.getByLabelText('Select target'),
      screen.getByLabelText('Textarea target'),
      screen.getByRole('button', { name: 'Role target' }),
    ]

    for (const target of targets) {
      fireEvent.pointerOver(target)
      expect(wrapper).toHaveAttribute('data-hover', 'true')

      fireEvent.pointerOver(plain)
      expect(wrapper).toHaveAttribute('data-hover', 'false')
    }
  })

  it('does not scale over disabled controls or aria-disabled targets', () => {
    stubMedia()

    const { container } = render(
      <>
        <CustomCursor />
        <button type="button">Enabled button</button>
        <button type="button" disabled>
          Disabled button
        </button>
        <button type="button" aria-disabled="true">
          Aria disabled button
        </button>
        <a href="/blocked" aria-disabled="true">
          Disabled link
        </a>
        <input aria-label="Disabled input" disabled />
        <select aria-label="Disabled select" disabled>
          <option>One</option>
        </select>
        <textarea aria-label="Disabled textarea" disabled />
        <div role="button" aria-disabled="true" tabIndex={-1}>
          Disabled role button
        </div>
      </>,
    )
    const wrapper = cursor(container)
    const enabled = screen.getByRole('button', { name: 'Enabled button' })
    const disabledTargets = [
      screen.getByRole('button', { name: 'Disabled button' }),
      screen.getByRole('button', { name: 'Aria disabled button' }),
      screen.getByRole('link', { name: 'Disabled link' }),
      screen.getByLabelText('Disabled input'),
      screen.getByLabelText('Disabled select'),
      screen.getByLabelText('Disabled textarea'),
      screen.getByRole('button', { name: 'Disabled role button' }),
    ]

    for (const target of disabledTargets) {
      fireEvent.pointerOver(enabled)
      expect(wrapper).toHaveAttribute('data-hover', 'true')

      fireEvent.pointerOver(target)
      expect(wrapper).toHaveAttribute('data-hover', 'false')
    }
  })

  it('clears hover when the pointer leaves the window', () => {
    stubMedia()

    const { container } = render(
      <>
        <CustomCursor />
        <button type="button">Enabled button</button>
      </>,
    )
    const wrapper = cursor(container)

    fireEvent.pointerOver(
      screen.getByRole('button', { name: 'Enabled button' }),
    )
    expect(wrapper).toHaveAttribute('data-hover', 'true')

    leaveWindow('mouseleave')
    expect(wrapper).toHaveAttribute('data-hover', 'false')

    fireEvent.pointerOver(
      screen.getByRole('button', { name: 'Enabled button' }),
    )
    expect(wrapper).toHaveAttribute('data-hover', 'true')

    leaveWindow('pointerleave')
    expect(wrapper).toHaveAttribute('data-hover', 'false')
  })
})

/** Read one raw CSS leaf rule body by exact selector. */
function ruleBody(selector: string, css = cursorCss): string {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const pattern = /([^{}]+)\{([^{}]*)\}/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(cleaned)) !== null) {
    const selectors = (match[1] ?? '')
      .split(',')
      .map((entry) => entry.trim())
    if (selectors.includes(selector)) {
      return match[2] ?? ''
    }
  }
  throw new Error(`CSS rule not found: ${selector}`)
}

function mediaBlock(query: string): string {
  const cleaned = cursorCss.replace(/\/\*[\s\S]*?\*\//g, '')
  const header = `@media ${query}`
  const start = cleaned.indexOf(header)
  if (start === -1) {
    throw new Error(`media block not found: ${header}`)
  }
  const open = cleaned.indexOf('{', start + header.length)
  let depth = 0
  for (let index = open; index < cleaned.length; index += 1) {
    const character = cleaned[index]
    if (character === '{') {
      depth += 1
    } else if (character === '}') {
      depth -= 1
      if (depth === 0) {
        return cleaned.slice(open + 1, index)
      }
    }
  }
  throw new Error(`media block not closed: ${header}`)
}

describe('CustomCursor stylesheet contract', () => {
  it('removes the old two-ball cursor, blend modes and dark overrides', () => {
    expect(cursorCss).not.toMatch(/custom-cursor__ball/)
    expect(cursorCss).not.toMatch(/--cursor-ink/)
    expect(cursorCss).not.toMatch(/mix-blend-mode/)
    expect(cursorCss).not.toMatch(/html\[data-theme=/)
    expect(cursorSource).not.toMatch(/BIG_LAG|SMALL_LAG|custom-cursor__ball/)
  })

  it('uses pointer-events none on both cursor elements and scales the ring on hover', () => {
    const dot = ruleBody('.custom-cursor__dot')
    const ring = ruleBody('.custom-cursor__ring')
    const hover = ruleBody(
      ".custom-cursor[data-hover='true'] .custom-cursor__ring",
    )

    expect(dot).toMatch(/pointer-events:\s*none/)
    expect(ring).toMatch(/pointer-events:\s*none/)
    expect(hover).toMatch(/scale:\s*1\.5\b/)
    expect(ring).toMatch(/transition:[^;]*scale/)
  })

  it('paints the cursor only from the three theme cursor tokens', () => {
    const dot = ruleBody('.custom-cursor__dot')
    const ring = ruleBody('.custom-cursor__ring')
    const outsideFallback = cursorCss.replace(
      /url\("data:image\/svg\+xml,[^"]+"\)/g,
      '',
    )

    expect(dot).toMatch(/background:\s*var\(--cursor-main\)/)
    expect(ring).toMatch(/border:[^;]*var\(--cursor-hover\)/)
    expect(ring).toMatch(/background:\s*var\(--cursor-trail\)/)
    expect(outsideFallback).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(outsideFallback).not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\(/i)
    expect(outsideFallback).not.toMatch(/var\(--cursor-(?!main\b|hover\b|trail\b)/)
  })

  it('hides the cursor layers while invisible', () => {
    const hidden = ruleBody(".custom-cursor[data-visible='false']")

    expect(hidden).toMatch(/opacity:\s*0\b/)
    expect(hidden).toMatch(/visibility:\s*hidden\b/)
  })

  it('gates cursor none and the fallback behind the fine hover media query and body class', () => {
    const fineHover = mediaBlock('(hover: hover) and (pointer: fine)')

    expect(fineHover).toMatch(
      /body\.custom-cursor-active[^{}]*\{[^}]*cursor:\s*none/,
    )
    expect(fineHover).toMatch(/cursor:\s*url\("data:image\/svg\+xml,/)

    const noneInFile = cursorCss.match(/cursor:\s*none/g) ?? []
    const noneInMedia = fineHover.match(/cursor:\s*none/g) ?? []
    expect(noneInFile.length).toBeGreaterThan(0)
    expect(noneInFile).toHaveLength(noneInMedia.length)

    const urlInFile = cursorCss.match(/cursor:\s*url\(/g) ?? []
    const urlInMedia = fineHover.match(/cursor:\s*url\(/g) ?? []
    expect(urlInFile.length).toBeGreaterThan(0)
    expect(urlInFile).toHaveLength(urlInMedia.length)
  })

  it('provides the static inline SVG fallback with a 24px image and 12 12 hotspot', () => {
    const fineHover = mediaBlock('(hover: hover) and (pointer: fine)')
    const fallback =
      /cursor:\s*url\("(data:image\/svg\+xml,[^"]+)"\)\s+(\d+)\s+(\d+)/.exec(
        fineHover,
      )
    expect(fallback).not.toBeNull()

    const svg = decodeURIComponent(fallback?.[1] ?? '')
    expect(fallback?.[2]).toBe('12')
    expect(fallback?.[3]).toBe('12')

    const width = /width=['"](\d+)['"]/.exec(svg)
    const height = /height=['"](\d+)['"]/.exec(svg)
    expect(Number(width?.[1])).toBeGreaterThan(0)
    expect(Number(width?.[1])).toBeLessThanOrEqual(32)
    expect(Number(height?.[1])).toBeGreaterThan(0)
    expect(Number(height?.[1])).toBeLessThanOrEqual(32)
    expect(svg).toMatch(/<circle\b/)
    expect(svg).toMatch(/fill=['"]#C2185B['"]/)
    expect(svg).toMatch(/stroke=['"]#FFF0F5['"]/)
    expect(svg).toMatch(/stroke-width=['"]1\.5['"]/)
  })

  it('keeps the ring hover scale under reduced motion while removing its transition', () => {
    const reduced = mediaBlock('(prefers-reduced-motion: reduce)')
    const ring = ruleBody('.custom-cursor__ring', reduced)
    const hover = ruleBody(
      ".custom-cursor[data-hover='true'] .custom-cursor__ring",
    )

    expect(ring).toMatch(/transition:\s*none/)
    expect(reduced).not.toMatch(/scale\s*:/)
    expect(hover).toMatch(/scale:\s*1\.5\b/)
  })
})
