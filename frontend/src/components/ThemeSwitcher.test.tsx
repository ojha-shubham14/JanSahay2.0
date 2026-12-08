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
  window.localStorage.clear()
  window.sessionStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ThemeSwitcher', () => {
  it('shows the three theme options and marks the current one pressed', () => {
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Light' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dark' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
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

  it('translates the labels and keeps storage to the theme key', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    const user = userEvent.setup()
    renderSwitcher()

    expect(screen.getByRole('group', { name: 'थीम' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'गहरा' }))

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
  })
})
