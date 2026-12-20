import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  SCROLL_RESTORE_TIMEOUT_MS,
  buildScrollKey,
  isScrollIntentKey,
  restoreScroll,
  restoreScrollDecision,
  saveScrollPosition,
  truncateScrollPositions,
} from './scrollPolicy'

describe('buildScrollKey', () => {
  it('namespaces the entry index by session id', () => {
    expect(buildScrollKey('session-a', 0)).toBe('session-a:0')
    expect(buildScrollKey('session-a', 12)).toBe('session-a:12')
    expect(buildScrollKey('session:b', 2)).toBe('session:b:2')
  })
})

describe('saveScrollPosition', () => {
  it('returns a new map with the position stored under the key', () => {
    const before = new Map([['session-a:0', 100]])
    const after = saveScrollPosition(before, 'session-a:1', 240)

    expect(after.get('session-a:1')).toBe(240)
    expect(after.get('session-a:0')).toBe(100)
    expect(before.has('session-a:1')).toBe(false)
  })

  it('clamps a negative position to zero', () => {
    expect(
      saveScrollPosition(new Map(), 'session-a:0', -20).get('session-a:0'),
    ).toBe(0)
  })
})

describe('truncateScrollPositions', () => {
  it('drops entries at or above the new index for this session only', () => {
    const before = new Map([
      ['session-a:0', 100],
      ['session-a:1', 200],
      ['session-a:2', 300],
      ['session-a:3', 400],
      ['session-b:2', 500],
    ])

    const after = truncateScrollPositions(before, 'session-a', 2)

    expect(Array.from(after.keys()).sort()).toEqual([
      'session-a:0',
      'session-a:1',
      'session-b:2',
    ])
    expect(before.has('session-a:2')).toBe(true)
    expect(before.has('session-a:3')).toBe(true)
  })

  it('does not confuse a session id that shares a prefix', () => {
    const before = new Map([
      ['session-a:0', 100],
      ['session-a-extra:2', 300],
    ])

    const after = truncateScrollPositions(before, 'session-a', 1)

    // Index 0 is below the truncation point, and the longer session id is a
    // different session even though it shares a prefix.
    expect(new Set(after.keys())).toEqual(
      new Set(['session-a:0', 'session-a-extra:2']),
    )
  })
})

describe('restoreScrollDecision', () => {
  const positions = new Map([
    ['session-a:0', 0],
    ['session-a:1', 640],
  ])

  it('restores a saved position for the entry', () => {
    expect(restoreScrollDecision(positions, 'session-a', 1)).toEqual({
      type: 'restore',
      y: 640,
    })
    expect(restoreScrollDecision(positions, 'session-a', 0)).toEqual({
      type: 'restore',
      y: 0,
    })
  })

  it('goes to the top when the entry has no saved position', () => {
    expect(restoreScrollDecision(positions, 'session-a', 2)).toEqual({
      type: 'top',
    })
    expect(restoreScrollDecision(positions, 'session-b', 1)).toEqual({
      type: 'top',
    })
  })
})

describe('isScrollIntentKey', () => {
  it('recognises keys that scroll the page and ignores the rest', () => {
    for (const key of [
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' ',
    ]) {
      expect(isScrollIntentKey(key)).toBe(true)
    }
    expect(isScrollIntentKey('a')).toBe(false)
    expect(isScrollIntentKey('Tab')).toBe(false)
  })
})

describe('restoreScroll', () => {
  let documentHeight = 0

  beforeEach(() => {
    vi.useFakeTimers()
    documentHeight = 0
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      get: () => documentHeight,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('scrolls once the document is tall enough', () => {
    documentHeight = 2000
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    expect(scrollTo).not.toHaveBeenCalled()
    vi.advanceTimersToNextFrame()
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith(600)
  })

  it('retries on animation frames while async content is short', () => {
    documentHeight = 900
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    vi.advanceTimersToNextFrame()
    expect(scrollTo).not.toHaveBeenCalled()
    vi.advanceTimersToNextFrame()
    expect(scrollTo).not.toHaveBeenCalled()

    documentHeight = 2000
    vi.advanceTimersToNextFrame()
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith(600)
  })

  it('clamps to the maximum scroll after the timeout', () => {
    documentHeight = 900
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    vi.advanceTimersByTime(SCROLL_RESTORE_TIMEOUT_MS - 16)
    expect(scrollTo).not.toHaveBeenCalled()
    vi.advanceTimersByTime(32)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith(100)
  })

  it('cancels on a user wheel event', () => {
    documentHeight = 2000
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    window.dispatchEvent(new Event('wheel'))
    vi.advanceTimersByTime(2000)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it.each(['touchstart', 'pointerdown'])(
    'cancels on a user %s event',
    (eventName) => {
      documentHeight = 2000
      const scrollTo = vi.fn()
      restoreScroll({ y: 600, scrollTo })

      window.dispatchEvent(new Event(eventName))
      vi.advanceTimersByTime(2000)
      expect(scrollTo).not.toHaveBeenCalled()
    },
  )

  it('cancels on scroll keys and ignores other keys', () => {
    documentHeight = 2000
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    vi.advanceTimersToNextFrame()
    expect(scrollTo).toHaveBeenCalledWith(600)

    scrollTo.mockClear()
    restoreScroll({ y: 600, scrollTo })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }))
    vi.advanceTimersByTime(2000)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('does not cancel on a programmatic scroll event', () => {
    documentHeight = 900
    const scrollTo = vi.fn()
    restoreScroll({ y: 600, scrollTo })

    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersToNextFrame()
    expect(scrollTo).not.toHaveBeenCalled()

    documentHeight = 2000
    vi.advanceTimersToNextFrame()
    expect(scrollTo).toHaveBeenCalledWith(600)
  })

  it('does not scroll after the route cancels it', () => {
    documentHeight = 2000
    const scrollTo = vi.fn()
    const handle = restoreScroll({ y: 600, scrollTo })

    handle.cancel()
    vi.advanceTimersByTime(2000)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('reports the outcome once', () => {
    documentHeight = 2000
    const onEnd = vi.fn()
    const handle = restoreScroll({
      y: 600,
      scrollTo: vi.fn(),
      onEnd,
    })

    vi.advanceTimersToNextFrame()
    handle.cancel()

    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(onEnd).toHaveBeenCalledWith('restored')
  })
})
