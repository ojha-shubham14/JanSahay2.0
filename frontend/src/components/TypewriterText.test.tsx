import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { TypewriterText } from './TypewriterText'

function setReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

function textOf(container: HTMLElement): string | null | undefined {
  return container.querySelector('.typewriter__text')?.textContent
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('TypewriterText', () => {
  it('types one character per interval', () => {
    vi.useFakeTimers()
    setReducedMotion(false)

    const { container } = render(<TypewriterText phrases={['schemes']} />)

    expect(textOf(container)).toBe('')
    act(() => {
      vi.advanceTimersByTime(70)
    })
    expect(textOf(container)).toBe('s')
    act(() => {
      vi.advanceTimersByTime(70)
    })
    expect(textOf(container)).toBe('sc')
  })

  it('holds, deletes, then types the next phrase', () => {
    vi.useFakeTimers()
    setReducedMotion(false)

    const { container } = render(<TypewriterText phrases={['ab', 'cd']} />)

    act(() => {
      vi.advanceTimersByTime(70)
    })
    act(() => {
      vi.advanceTimersByTime(70)
    })
    expect(textOf(container)).toBe('ab')

    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(textOf(container)).toBe('ab')

    act(() => {
      vi.advanceTimersByTime(40)
    })
    expect(textOf(container)).toBe('a')

    act(() => {
      vi.advanceTimersByTime(40)
    })
    expect(textOf(container)).toBe('')

    act(() => {
      vi.advanceTimersByTime(70)
    })
    expect(textOf(container)).toBe('c')
  })

  it('shows the full static text at once with reduced motion', () => {
    vi.useFakeTimers()
    setReducedMotion(true)

    const { container } = render(
      <TypewriterText
        phrases={['schemes']}
        staticText="What do you want to search for?"
      />,
    )

    expect(textOf(container)).toBe('What do you want to search for?')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders a decorative cursor and survives an empty list', () => {
    setReducedMotion(false)

    const { container } = render(<TypewriterText phrases={['a']} />)
    expect(container.querySelector('.typewriter')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(container.querySelector('.typewriter__cursor')).toHaveAttribute(
      'aria-hidden',
      'true',
    )

    const empty = render(<TypewriterText phrases={[]} />)
    expect(textOf(empty.container)).toBe('')
  })
})
