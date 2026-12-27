import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import { THEME_STORAGE_KEY } from './theme/theme'

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
  window.localStorage.clear()
  window.sessionStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('theme switcher placement', () => {
  it('keeps the switcher out of the language gate and inside Settings', async () => {
    const user = userEvent.setup()
    render(<App />)

    const intro = document.querySelector('.intro')
    expect(intro).not.toBeNull()
    fireEvent.animationEnd(intro as Element)

    await screen.findByRole('heading', { name: 'Choose your language' })

    expect(screen.queryByRole('group', { name: 'Theme' })).not.toBeInTheDocument()
    expect(document.querySelector('.gate .theme-switcher')).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Settings' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'English' }))
    await screen.findByRole('heading', {
      name: 'What do you want to search for?',
    })

    await user.click(screen.getByRole('button', { name: 'Settings' }))

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Light' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Evening' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('button', { name: 'Auto' })).toBeNull()
  })

  it('writes only the theme key when the user clicks, never on mount', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)

    const intro = document.querySelector('.intro')
    expect(intro).not.toBeNull()
    fireEvent.animationEnd(intro as Element)

    await screen.findByRole('heading', { name: 'Choose your language' })
    await user.click(screen.getByRole('button', { name: 'English' }))
    await screen.findByRole('heading', {
      name: 'What do you want to search for?',
    })

    await user.click(screen.getByRole('button', { name: 'Settings' }))

    const sessionLength = window.sessionStorage.length
    const sessionLanguage = window.sessionStorage.getItem('jansahay.lang')
    expect(window.localStorage.length).toBe(0)

    await user.click(screen.getByRole('button', { name: 'Dark' }))

    expect(window.sessionStorage.length).toBe(sessionLength)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe(sessionLanguage)
    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
