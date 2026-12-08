import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'

function stubReducedMotion() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
  stubReducedMotion()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('backend indicator', () => {
  it('never asks the backend for a health status', async () => {
    const fetchMock = vi.fn(() =>
      Promise.reject(new Error('The app must not call the network here')),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)
    await screen.findByRole('heading', { name: 'Choose your language' })

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('renders no backend status text anywhere', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('The app must not call the network here'))),
    )

    render(<App />)
    await screen.findByRole('heading', { name: 'Choose your language' })

    const text = document.body.textContent ?? ''
    expect(text).not.toContain('Backend: ok')
    expect(text).not.toContain('Backend: not reachable')
    expect(text).not.toContain('Backend:')
  })
})
