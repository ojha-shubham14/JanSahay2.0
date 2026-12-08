import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_STORAGE_KEY } from './theme'
import { ThemeProvider } from './ThemeProvider'
import { useTheme } from './themeContext'

function ThemeProbe() {
  const { preference, resolved, setPreference } = useTheme()

  return (
    <div>
      <p data-testid="preference">{preference}</p>
      <p data-testid="resolved">{resolved}</p>
      <button
        type="button"
        onClick={() => {
          setPreference('dark')
        }}
      >
        Probe dark
      </button>
    </div>
  )
}

function renderProvider() {
  return render(
    <ThemeProvider>
      <ThemeProbe />
    </ThemeProvider>,
  )
}

function stubSystemTheme(initiallyDark: boolean) {
  const listeners: Array<(event: MediaQueryListEvent) => void> = []
  const media = {
    matches: initiallyDark,
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(
      (_type: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.push(listener)
      },
    ),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => media),
  )
  return { listeners, media }
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ThemeProvider', () => {
  it('does not write a preference when it mounts', () => {
    renderProvider()

    expect(window.localStorage.length).toBe(0)
    expect(screen.getByTestId('preference')).toHaveTextContent('system')
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('applies a stored preference on the first render', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')

    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('dark')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('writes only the theme key when a preference is chosen', async () => {
    const user = userEvent.setup()
    renderProvider()

    await user.click(screen.getByRole('button', { name: 'Probe dark' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('follows live OS changes while the preference is system', () => {
    const { listeners, media } = stubSystemTheme(false)
    renderProvider()

    expect(screen.getByTestId('resolved')).toHaveTextContent('light')

    act(() => {
      media.matches = true
      listeners[0]({ matches: true } as MediaQueryListEvent)
    })

    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.length).toBe(0)
  })

  it('uses the OS setting on mount when the preference is system', () => {
    stubSystemTheme(true)

    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('system')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.length).toBe(0)
  })
})
