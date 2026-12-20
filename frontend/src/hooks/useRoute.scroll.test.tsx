import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type RouteModule = typeof import('./useRoute')

let scrollY = 0
let documentHeight = 4000
let scrollToMock: ReturnType<typeof vi.fn>

function installScrollEnvironment(): void {
  scrollY = 0
  documentHeight = 4000
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    get: () => scrollY,
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: 800,
  })
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    get: () => documentHeight,
  })
  scrollToMock = vi.fn((x: number, y: number) => {
    if (typeof x === 'number' && typeof y === 'number') {
      scrollY = y
    }
  })
  Object.defineProperty(window, 'scrollTo', {
    configurable: true,
    writable: true,
    value: scrollToMock,
  })
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve())
  })
}

async function renderRoute(path = '/'): Promise<{
  route: RouteModule
  unmount: () => void
}> {
  window.history.replaceState({}, '', path)
  vi.resetModules()
  const route = await import('./useRoute')
  function Probe() {
    const current = route.useRoute()
    return <div data-testid="path">{current}</div>
  }
  const view = render(<Probe />)
  return { route, unmount: view.unmount }
}

async function settle(action: () => void): Promise<void> {
  await act(async () => {
    action()
    await new Promise((resolve) => window.setTimeout(resolve, 80))
  })
}

async function saveScroll(next: number): Promise<void> {
  scrollY = next
  await act(async () => {
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
  })
}

beforeEach(() => {
  installScrollEnvironment()
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('route scroll policy', () => {
  it('scrolls to the top on a forward push', async () => {
    const { route } = await renderRoute('/start')
    scrollY = 420

    await settle(() => {
      route.navigate('/schemes')
    })

    expect(window.location.pathname).toBe('/schemes')
    expect(scrollToMock).toHaveBeenLastCalledWith(0, 0)
    expect(scrollY).toBe(0)
  })

  it('saves the current position before a push and restores it on browser Back', async () => {
    const { route } = await renderRoute('/start')
    scrollY = 640

    await settle(() => {
      route.navigate('/schemes')
    })
    expect(scrollY).toBe(0)

    await settle(() => {
      window.history.back()
    })

    expect(window.location.pathname).toBe('/start')
    await waitFor(() => expect(scrollY).toBe(640))
  })

  it('restores the saved position through navigateBack', async () => {
    const { route } = await renderRoute('/start')
    await saveScroll(510)

    await settle(() => {
      route.navigate('/a')
    })
    await saveScroll(90)

    await settle(() => {
      route.navigateBack('/fallback')
    })

    expect(window.location.pathname).toBe('/start')
    await waitFor(() => expect(scrollY).toBe(510))
  })

  it('restores the position saved by the scroll listener on browser Forward', async () => {
    const { route } = await renderRoute('/start')
    await saveScroll(100)

    await settle(() => {
      route.navigate('/a')
    })
    await saveScroll(250)

    await settle(() => {
      window.history.back()
    })
    expect(window.location.pathname).toBe('/start')
    await waitFor(() => expect(scrollY).toBe(100))

    await settle(() => {
      window.history.forward()
    })
    expect(window.location.pathname).toBe('/a')
    await waitFor(() => expect(scrollY).toBe(250))
  })

  it('starts at the top on a direct load', async () => {
    window.history.replaceState({}, '', '/direct')
    vi.resetModules()
    const route = await import('./useRoute')
    function Probe() {
      const current = route.useRoute()
      return <div data-testid="path">{current}</div>
    }
    scrollY = 500

    render(<Probe />)

    expect(screen.getByTestId('path')).toHaveTextContent('/direct')
    expect(scrollToMock).toHaveBeenCalledWith(0, 0)
    expect(scrollY).toBe(0)
  })

  it('goes to the top for a history entry with no saved position', async () => {
    await renderRoute('/start')
    scrollY = 350
    const state = window.history.state as { sessionId: string }

    await settle(() => {
      window.history.replaceState(
        { sessionId: state.sessionId, index: 7 },
        '',
        '/unsaved',
      )
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    expect(window.location.pathname).toBe('/unsaved')
    expect(scrollToMock).toHaveBeenLastCalledWith(0, 0)
    expect(scrollY).toBe(0)
  })

  it('does not restore a stale position for a truncated index that is pushed again', async () => {
    const { route } = await renderRoute('/start')
    await saveScroll(100)

    await settle(() => {
      route.navigate('/a')
    })
    await saveScroll(220)

    await settle(() => {
      route.navigate('/b')
    })
    await saveScroll(333)

    await settle(() => {
      window.history.back()
    })
    await waitFor(() => expect(scrollY).toBe(220))

    await settle(() => {
      route.navigate('/c')
    })

    await settle(() => {
      window.history.back()
    })
    expect(window.location.pathname).toBe('/a')
    await waitFor(() => expect(scrollY).toBe(220))

    await settle(() => {
      window.history.forward()
    })
    expect(window.location.pathname).toBe('/c')
    await waitFor(() => expect(scrollY).toBe(0))
  })

  it('waits for async content to grow before restoring', async () => {
    const { route } = await renderRoute('/start')
    scrollY = 600

    await settle(() => {
      route.navigate('/schemes')
    })
    documentHeight = 800

    await settle(() => {
      window.history.back()
    })
    expect(window.location.pathname).toBe('/start')
    expect(scrollY).toBe(0)

    documentHeight = 4000
    await waitFor(() => expect(scrollY).toBe(600))
  })

  it('keeps only sessionId and index in history.state', async () => {
    const { route } = await renderRoute('/start')

    await settle(() => {
      route.navigate('/a')
    })
    await settle(() => {
      route.navigate('/b')
    })

    const state = window.history.state as Record<string, unknown>
    expect(Object.keys(state).sort()).toEqual(['index', 'sessionId'])
    expect(state.index).toBe(2)
    expect(typeof state.sessionId).toBe('string')
  })

  it('writes nothing to browser storage', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { route } = await renderRoute('/start')
    await saveScroll(400)

    await settle(() => {
      route.navigate('/a')
    })
    await settle(() => {
      route.navigateBack('/')
    })

    expect(window.location.pathname).toBe('/start')
    expect(setItem).not.toHaveBeenCalled()
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('keeps a same-path navigation as a no-op', async () => {
    const { route } = await renderRoute('/start')
    scrollY = 250
    const push = vi.spyOn(window.history, 'pushState')

    await settle(() => {
      route.navigate('/start')
    })

    expect(push).not.toHaveBeenCalled()
    expect(scrollY).toBe(250)
    expect(window.history.state).toEqual({
      sessionId: expect.any(String),
      index: 0,
    })
  })
})
