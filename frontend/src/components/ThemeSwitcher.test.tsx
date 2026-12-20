import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LanguageProvider } from '../i18n/LanguageProvider'
import { THEME_STORAGE_KEY } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { ThemeSwitcher } from './ThemeSwitcher'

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
  it('shows the four theme options and marks auto pressed by default', () => {
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Light' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Evening' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dark' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Auto' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('button', { name: 'System' })).toBeNull()
  })

  it('stores the choice only after a click', async () => {
    const user = userEvent.setup()
    renderSwitcher()

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)

    await user.click(screen.getByRole('button', { name: 'Dark' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(window.sessionStorage.length).toBe(0)
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('applies evening and lets auto be chosen back explicitly', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 0, 1, 18, 0))
    const user = userEvent.setup()
    renderSwitcher()

    await user.click(screen.getByRole('button', { name: 'Light' }))
    expect(document.documentElement.dataset.theme).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Evening' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('evening')

    await user.click(screen.getByRole('button', { name: 'Auto' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('auto')
    expect(screen.getByRole('button', { name: 'Auto' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('translates the labels and keeps storage to the theme key', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    const user = userEvent.setup()
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'थीम' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ऑटो' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'शाम' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'गहरा' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
  })
})
