import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LanguageProvider } from '../i18n/LanguageProvider'
import { THEME_STORAGE_KEY } from '../theme/theme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { ThemeLogo } from './ThemeLogo'
import { ThemeSwitcher } from './ThemeSwitcher'

function renderLogo() {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <ThemeLogo />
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

describe('ThemeLogo', () => {
  it.each([
    ['light', 'Sun'],
    ['evening', 'Sunset'],
    ['dark', 'Moon'],
  ] as const)(
    'renders the %s inline SVG with an accessible label',
    (theme, label) => {
      window.sessionStorage.setItem('jansahay.lang', 'en')
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)

      const { container } = renderLogo()

      const logo = screen.getByRole('img', { name: label })
      expect(logo.tagName.toLowerCase()).toBe('svg')
      expect(logo).toHaveAttribute('data-theme-logo', theme)
      expect(container.querySelectorAll('svg[data-theme-logo]')).toHaveLength(
        1,
      )
    },
  )

  it('swaps the inline SVG label and mark when the theme changes', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'en')
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    const user = userEvent.setup()
    renderLogo()

    expect(screen.getByRole('img', { name: 'Sun' })).toHaveAttribute(
      'data-theme-logo',
      'light',
    )

    await user.click(screen.getByRole('button', { name: 'Evening' }))
    expect(screen.getByRole('img', { name: 'Sunset' })).toHaveAttribute(
      'data-theme-logo',
      'evening',
    )

    await user.click(screen.getByRole('button', { name: 'Dark' }))
    expect(screen.getByRole('img', { name: 'Moon' })).toHaveAttribute(
      'data-theme-logo',
      'dark',
    )
  })
})
