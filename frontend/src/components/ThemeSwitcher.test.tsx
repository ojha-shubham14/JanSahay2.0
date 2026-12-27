import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LanguageProvider } from '../i18n/LanguageProvider'
import { THEME_STORAGE_KEY } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { ThemeSwitcher } from './ThemeSwitcher'

type InkTransitionMock = (
  origin: Element,
  applyTheme: () => void,
) => Promise<void>

const inkTransitionMock = vi.hoisted(() => vi.fn<InkTransitionMock>())

vi.mock('../theme/inkTransition', () => ({
  inkTransition: inkTransitionMock,
}))

function renderSwitcher() {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <ThemeSwitcher />
      </LanguageProvider>
    </ThemeProvider>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  inkTransitionMock.mockReset()
  inkTransitionMock.mockImplementation((_origin, applyTheme) => {
    applyTheme()
    return Promise.resolve()
  })
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
  window.sessionStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ThemeSwitcher', () => {
  it('shows exactly three theme options and marks dark pressed by default', () => {
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Light' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Evening' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('button', { name: 'Auto' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'System' })).toBeNull()
  })

  it('stores the choice only after a click', async () => {
    const user = userEvent.setup()
    renderSwitcher()

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)

    await user.click(screen.getByRole('button', { name: 'Light' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(window.sessionStorage.length).toBe(0)
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('applies light, evening and dark explicitly', async () => {
    const user = userEvent.setup()
    renderSwitcher()

    await user.click(screen.getByRole('button', { name: 'Light' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Evening' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('evening')
    expect(screen.getByRole('button', { name: 'Evening' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('translates the labels and keeps storage to the theme key', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    const user = userEvent.setup()
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'थीम' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'हल्का' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'शाम' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'गहरा' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'ऑटो' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'गहरा' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
  })

  it('pairs each option with a decorative SVG theme logo instead of an emoji', () => {
    renderSwitcher()

    const expected: Array<[string, string]> = [
      ['Light', 'light'],
      ['Evening', 'evening'],
      ['Dark', 'dark'],
    ]
    for (const [name, theme] of expected) {
      // Accessible names stay clean because the mark is aria-hidden.
      const button = screen.getByRole('button', { name })
      const mark = button.querySelector('.theme-switcher__logo')
      expect(mark, name).not.toBeNull()
      expect(mark?.tagName.toLowerCase()).toBe('svg')
      expect(mark).toHaveAttribute('aria-hidden', 'true')
      expect(mark).toHaveAttribute('data-theme-mark', theme)
      expect(button.querySelector('.theme-switcher__emoji')).toBeNull()
      expect(button.textContent).toBe(name)
    }
  })

  it.each([
    ['Light', 'light', 'dark'],
    ['Evening', 'evening', 'dark'],
    ['Dark', 'dark', 'light'],
  ] as const)(
    'routes %s clicks through inkTransition with the pressed button',
    (label, theme, startTheme) => {
      window.localStorage.setItem(THEME_STORAGE_KEY, startTheme)
      const calls: Array<{ origin: Element; applyTheme: () => void }> = []
      inkTransitionMock.mockImplementationOnce((origin, applyTheme) => {
        calls.push({ origin, applyTheme })
        return Promise.resolve()
      })
      renderSwitcher()

      const button = screen.getByRole('button', { name: label })
      expect(document.documentElement.dataset.theme).toBe(startTheme)

      fireEvent.click(button)

      expect(inkTransitionMock).toHaveBeenCalledTimes(1)
      expect(calls).toHaveLength(1)
      expect(calls[0]?.origin).toBe(button)
      // The outgoing palette stays painted until the transition applies.
      expect(document.documentElement.dataset.theme).toBe(startTheme)

      const applyTheme = calls[0]?.applyTheme
      expect(applyTheme).toBeTypeOf('function')
      act(() => {
        applyTheme?.()
        // The DOM and React button state commit synchronously in applyTheme.
        expect(document.documentElement.dataset.theme).toBe(theme)
        expect(button).toHaveAttribute('aria-pressed', 'true')
      })
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe(theme)
      expect(document.documentElement.style.colorScheme).toBe(
        theme === 'light' ? 'light' : 'dark',
      )
    },
  )
})
