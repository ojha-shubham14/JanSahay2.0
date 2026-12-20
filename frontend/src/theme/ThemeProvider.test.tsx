import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_RECHECK_MS, THEME_STORAGE_KEY } from './theme'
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

function freezeTime(hour: number, minute = 0) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 1, hour, minute))
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ThemeProvider', () => {
  it('does not write a preference when it mounts and uses auto', () => {
    freezeTime(10)
    renderProvider()

    expect(window.localStorage.length).toBe(0)
    expect(screen.getByTestId('preference')).toHaveTextContent('auto')
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('resolves auto to evening with a dark color-scheme', () => {
    freezeTime(18)
    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('auto')
    expect(screen.getByTestId('resolved')).toHaveTextContent('evening')
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('applies a stored preference on the first render', () => {
    freezeTime(10)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')

    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('dark')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('writes only the theme key when a preference is chosen', async () => {
    freezeTime(10)
    const user = userEvent.setup()
    renderProvider()

    await user.click(screen.getByRole('button', { name: 'Probe dark' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('re-checks the clock for auto every minute', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 0, 1, 16, 59, 30))
    renderProvider()

    expect(screen.getByTestId('resolved')).toHaveTextContent('light')

    act(() => {
      vi.advanceTimersByTime(THEME_RECHECK_MS)
    })

    expect(screen.getByTestId('resolved')).toHaveTextContent('evening')
    expect(document.documentElement.dataset.theme).toBe('evening')
  })

  it('stops re-checking after a manual preference replaces auto', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 0, 1, 16, 59, 30))
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderProvider()

    act(() => {
      vi.advanceTimersByTime(THEME_RECHECK_MS * 5)
    })

    expect(screen.getByTestId('preference')).toHaveTextContent('dark')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
