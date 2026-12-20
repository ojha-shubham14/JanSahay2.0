import { beforeEach, describe, expect, it, vi } from 'vitest'

import { navigate, navigateBack, shouldNavigateBack } from './useRoute'

beforeEach(() => {
  window.history.replaceState({}, '', '/start')
  vi.restoreAllMocks()
})

describe('shouldNavigateBack', () => {
  it('goes back when the current entry belongs to this page-load session', () => {
    expect(shouldNavigateBack({ sessionId: 'session-a', index: 1 }, 'session-a'))
      .toBe(true)
  })

  it('does not go back from the first entry of the session', () => {
    expect(shouldNavigateBack({ sessionId: 'session-a', index: 0 }, 'session-a'))
      .toBe(false)
  })

  it('does not go back into an entry from before a reload', () => {
    expect(shouldNavigateBack({ sessionId: 'older', index: 3 }, 'session-a'))
      .toBe(false)
  })

  it('does not go back without valid route metadata', () => {
    expect(shouldNavigateBack(null, 'session-a')).toBe(false)
    expect(shouldNavigateBack({}, 'session-a')).toBe(false)
    expect(shouldNavigateBack({ sessionId: 'session-a' }, 'session-a')).toBe(false)
    expect(
      shouldNavigateBack({ sessionId: 'session-a', index: '2' }, 'session-a'),
    ).toBe(false)
  })
})

describe('navigate', () => {
  it('records only the session id and index in history.state', () => {
    navigate('/schemes')

    const state = window.history.state as Record<string, unknown>

    expect(Object.keys(state).sort()).toEqual(['index', 'sessionId'])
    expect(typeof state.sessionId).toBe('string')
    expect(state.index).toBe(1)
  })

  it('increments the index for every entry this page load pushes', () => {
    navigate('/schemes')
    navigate('/match')

    expect(window.history.state).toMatchObject({ index: 2 })
  })

  it('marks the first entry of a page load with index 0', async () => {
    window.history.replaceState({}, '', '/fresh')
    vi.resetModules()

    await import('./useRoute')

    expect(window.history.state).toEqual({
      sessionId: expect.any(String),
      index: 0,
    })
  })
})

describe('navigateBack', () => {
  it('uses history back when this page load pushed the current entry', () => {
    navigate('/schemes')
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})

    navigateBack('/start')

    expect(back).toHaveBeenCalledTimes(1)
  })

  it('navigates to the fallback on a direct load', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})

    navigateBack('/fallback')

    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/fallback')
  })

  it('navigates to the fallback when the entry predates this page load', () => {
    window.history.replaceState(
      { sessionId: 'older-session', index: 3 },
      '',
      '/schemes/10',
    )
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})

    navigateBack('/schemes')

    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/schemes')
  })

  it('treats a same-path fallback as a safe no-op', () => {
    const push = vi.spyOn(window.history, 'pushState')

    navigateBack('/start')

    expect(push).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/start')
  })
})
