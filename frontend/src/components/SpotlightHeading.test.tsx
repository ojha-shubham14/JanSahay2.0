import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SpotlightHeading } from './SpotlightHeading'

function renderHeading() {
  return render(
    <SpotlightHeading
      restingHeading="What you are looking for"
      eyebrow="Popular schemes"
      heading="Featured schemes"
    />,
  )
}

function spotlight(container: HTMLElement): HTMLElement {
  const element = container.querySelector('.spotlight')
  if (!(element instanceof HTMLElement)) {
    throw new Error('spotlight is not mounted')
  }
  return element
}

function layer(container: HTMLElement): HTMLElement {
  const element = container.querySelector('.spotlight__layer')
  if (!(element instanceof HTMLElement)) {
    throw new Error('spotlight layer is missing')
  }
  return element
}

function enter(element: HTMLElement, init: PointerEventInit = {}) {
  fireEvent.pointerEnter(element, {
    pointerType: 'mouse',
    clientX: 190,
    clientY: 90,
    ...init,
  })
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function stubReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion') && reduced,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('SpotlightHeading', () => {
  it('keeps the resting heading as the only heading and hides the reveal from assistive tech', () => {
    const { container } = renderHeading()

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'What you are looking for',
    })
    expect(heading).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Featured schemes' })).toBeNull()

    const overlay = layer(container)
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    expect(overlay).toHaveAttribute('data-phase', 'idle')
    expect(overlay).toHaveTextContent('Popular schemes')
    expect(overlay).toHaveTextContent('Featured schemes')
    // No extra tab stop or interactive role.
    expect(container.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
  })

  it('plays one shot on hover: fade in, hold, fade out, then stays hidden until re-entry', () => {
    const { container } = renderHeading()
    const target = spotlight(container)
    const overlay = layer(container)

    enter(target)
    expect(overlay).toHaveAttribute('data-phase', 'in')

    advance(399)
    expect(overlay).toHaveAttribute('data-phase', 'in')
    advance(1)
    expect(overlay).toHaveAttribute('data-phase', 'hold')

    advance(1499)
    expect(overlay).toHaveAttribute('data-phase', 'hold')
    advance(1)
    expect(overlay).toHaveAttribute('data-phase', 'out')

    advance(599)
    expect(overlay).toHaveAttribute('data-phase', 'out')
    advance(1)
    expect(overlay).toHaveAttribute('data-phase', 'idle')

    // Still under the cursor: no replay.
    advance(5000)
    expect(overlay).toHaveAttribute('data-phase', 'idle')

    // Only leaving and re-entering starts a new cycle.
    fireEvent.pointerLeave(target)
    enter(target)
    expect(overlay).toHaveAttribute('data-phase', 'in')
  })

  it('starts at the pointer and tracks it while active', () => {
    const { container } = renderHeading()
    const target = spotlight(container)
    const overlay = layer(container)
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 50,
      top: 20,
      width: 600,
      height: 100,
      right: 650,
      bottom: 120,
      x: 50,
      y: 20,
      toJSON: () => ({}),
    })

    enter(target, { clientX: 190, clientY: 90 })
    expect(overlay.style.getPropertyValue('--spotlight-x')).toBe('140px')
    expect(overlay.style.getPropertyValue('--spotlight-y')).toBe('70px')

    fireEvent.pointerMove(target, {
      pointerType: 'mouse',
      clientX: 420,
      clientY: 60,
    })
    expect(overlay.style.getPropertyValue('--spotlight-x')).toBe('370px')
    expect(overlay.style.getPropertyValue('--spotlight-y')).toBe('40px')

    // After the one-shot finishes the light is hidden even if moved.
    advance(2500)
    expect(overlay).toHaveAttribute('data-phase', 'idle')
  })

  it('fades out immediately when the pointer leaves early and restarts on re-entry', () => {
    const { container } = renderHeading()
    const target = spotlight(container)
    const overlay = layer(container)

    enter(target)
    advance(200)
    expect(overlay).toHaveAttribute('data-phase', 'in')

    fireEvent.pointerLeave(target)
    expect(overlay).toHaveAttribute('data-phase', 'out')

    // Re-entering mid fade-out restarts the full sequence.
    advance(200)
    enter(target)
    expect(overlay).toHaveAttribute('data-phase', 'in')

    advance(400)
    expect(overlay).toHaveAttribute('data-phase', 'hold')
    advance(1500)
    expect(overlay).toHaveAttribute('data-phase', 'out')
    advance(600)
    expect(overlay).toHaveAttribute('data-phase', 'idle')
  })

  it('settles back to idle after leaving during hold', () => {
    const { container } = renderHeading()
    const target = spotlight(container)
    const overlay = layer(container)

    enter(target)
    advance(600)
    expect(overlay).toHaveAttribute('data-phase', 'hold')

    fireEvent.pointerLeave(target)
    expect(overlay).toHaveAttribute('data-phase', 'out')
    advance(600)
    expect(overlay).toHaveAttribute('data-phase', 'idle')
  })

  it('never lights up for reduced motion', () => {
    stubReducedMotion(true)
    const { container } = renderHeading()

    enter(spotlight(container))
    advance(5000)
    expect(layer(container)).toHaveAttribute('data-phase', 'idle')
  })

  it('ignores touch pointers', () => {
    const { container } = renderHeading()

    enter(spotlight(container), { pointerType: 'touch' })
    advance(5000)
    expect(layer(container)).toHaveAttribute('data-phase', 'idle')
  })

  it('clears pending timers when unmounted mid-sequence', () => {
    const clearSpy = vi.spyOn(window, 'clearTimeout')
    const { container, unmount } = renderHeading()

    enter(spotlight(container))
    expect(layer(container)).toHaveAttribute('data-phase', 'in')
    unmount()

    expect(clearSpy).toHaveBeenCalled()
    expect(() => advance(5000)).not.toThrow()
  })
})
