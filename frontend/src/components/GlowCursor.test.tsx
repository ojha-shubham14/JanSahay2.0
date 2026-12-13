import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { GlowCursor } from './GlowCursor'

interface MediaOptions {
  coarse?: boolean
  reducedMotion?: boolean
}

/** Stubs matchMedia so one call answers both queries the cursor asks about. */
function stubMedia({ coarse = false, reducedMotion = false }: MediaOptions = {}) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches:
      (query.includes('pointer: coarse') && coarse) ||
      (query.includes('hover: none') && coarse) ||
      (query.includes('prefers-reduced-motion') && reducedMotion),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

beforeEach(() => {
  document.body.className = ''
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.className = ''
})

describe('GlowCursor', () => {
  it('draws a decorative canvas and marks the body while the glow is live', () => {
    stubMedia()

    const { container } = render(<GlowCursor />)

    const canvas = container.querySelector('canvas')
    expect(canvas).not.toBeNull()
    expect(canvas).toHaveAttribute('aria-hidden', 'true')
    expect(document.body).toHaveClass('glow-cursor-active')
  })

  it('stays out of the way on coarse pointers', () => {
    stubMedia({ coarse: true })

    const { container } = render(<GlowCursor />)

    expect(container.querySelector('canvas')).toBeNull()
    expect(document.body).not.toHaveClass('glow-cursor-active')
  })

  it('stays out of the way when reduced motion is requested', () => {
    stubMedia({ reducedMotion: true })

    const { container } = render(<GlowCursor />)

    expect(container.querySelector('canvas')).toBeNull()
    expect(document.body).not.toHaveClass('glow-cursor-active')
  })

  it('hides its pointer only while it is mounted', () => {
    stubMedia()

    const { unmount } = render(<GlowCursor />)
    expect(document.body).toHaveClass('glow-cursor-active')

    unmount()

    expect(document.body).not.toHaveClass('glow-cursor-active')
  })

  it('survives a browser without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined)

    const { container } = render(<GlowCursor />)

    expect(container.querySelector('canvas')).not.toBeNull()
  })

  it('keeps working when the canvas has no 2d context', () => {
    stubMedia()

    render(<GlowCursor />)

    expect(() => {
      window.dispatchEvent(
        new PointerEvent('pointermove', { clientX: 40, clientY: 60 }),
      )
    }).not.toThrow()
  })
})
