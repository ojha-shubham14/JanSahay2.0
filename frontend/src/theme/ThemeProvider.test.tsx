import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_STORAGE_KEY } from './theme'
import { ThemeProvider } from './ThemeProvider'
import { useTheme } from './themeContext'

function ThemeProbe() {
  const { preference, resolved, applyTheme } = useTheme()

  return (
    <div>
      <p data-testid="preference">{preference}</p>
      <p data-testid="resolved">{resolved}</p>
      <button
        type="button"
        onClick={() => {
          applyTheme('dark')
        }}
      >
        Probe dark
      </button>
      <button
        type="button"
        onClick={() => {
          applyTheme('evening')
        }}
      >
        Probe evening
      </button>
      <button
        type="button"
        onClick={() => {
          applyTheme('light')
        }}
      >
        Probe light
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
  it('does not write a preference when it mounts and uses dark', () => {
    renderProvider()

    expect(window.localStorage.length).toBe(0)
    expect(screen.getByTestId('preference')).toHaveTextContent('dark')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('applies a stored evening preference with a dark color-scheme', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'evening')

    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('evening')
    expect(screen.getByTestId('resolved')).toHaveTextContent('evening')
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('applies a stored light preference with a light color-scheme', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')

    renderProvider()

    expect(screen.getByTestId('preference')).toHaveTextContent('light')
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('writes only the theme key when a preference is chosen', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    const user = userEvent.setup()
    renderProvider()

    await user.click(screen.getByRole('button', { name: 'Probe dark' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('applies light, evening and dark to <html> with the matching color-scheme', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Probe light' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(screen.getByTestId('preference')).toHaveTextContent('light')
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    fireEvent.click(screen.getByRole('button', { name: 'Probe evening' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(screen.getByTestId('preference')).toHaveTextContent('evening')
    expect(screen.getByTestId('resolved')).toHaveTextContent('evening')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('evening')

    fireEvent.click(screen.getByRole('button', { name: 'Probe dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(screen.getByTestId('preference')).toHaveTextContent('dark')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('keeps an explicit preference when the clock passes other theme windows', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 0, 1, 16, 59, 30))
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    renderProvider()

    vi.advanceTimersByTime(300_000)

    expect(screen.getByTestId('preference')).toHaveTextContent('light')
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('restores the persisted choice in a fresh provider', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    const first = renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Probe evening' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    first.unmount()

    renderProvider()
    expect(screen.getByTestId('preference')).toHaveTextContent('evening')
    expect(screen.getByTestId('resolved')).toHaveTextContent('evening')
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('evening')
  })
})
