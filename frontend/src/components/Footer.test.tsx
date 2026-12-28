import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { LANGUAGE_CODES } from '../i18n/types'

import { Footer } from './Footer'

const DISCLAIMER = 'Independent student project. Not a government website.'

function renderFooter(language = 'en') {
  window.sessionStorage.setItem('jansahay.lang', language)
  return render(
    <LanguageProvider>
      <Footer />
    </LanguageProvider>,
  )
}

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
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
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.history.replaceState({}, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Footer', () => {
  it('shows the four site links and the exact disclaimer', () => {
    renderFooter()

    const nav = screen.getByRole('navigation', { name: 'Footer' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Privacy Policy',
      'Terms and Conditions',
      'About',
      'Contact us',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/privacy',
      '/terms',
      '/about',
      '/contact',
    ])
    expect(screen.getByText(DISCLAIMER)).toBeVisible()
  })

  it.each(LANGUAGE_CODES)(
    'uses the %s footer labels while keeping the disclaimer exact',
    (language) => {
      renderFooter(language)
      const copy = DICTIONARIES[language].footer

      const nav = screen.getByRole('navigation', { name: copy.navLabel })
      const links = within(nav).getAllByRole('link')
      expect(links.map((link) => link.textContent)).toEqual([
        copy.privacy,
        copy.terms,
        copy.about,
        copy.contact,
      ])
      expect(screen.getByText(DISCLAIMER)).toBeVisible()
      expect(copy.disclaimer).toBe(DISCLAIMER)
    },
  )

  it('renders on the language gate before a language is chosen', async () => {
    stubMatchMedia(true)
    render(<App />)

    await screen.findByRole('heading', { name: 'Choose your language' })
    expect(
      screen.getByRole('navigation', { name: 'Footer' }),
    ).toBeVisible()
    expect(screen.getByText(DISCLAIMER)).toBeVisible()
  })

  it('renders during the intro before the header appears', () => {
    stubMatchMedia(false)
    render(<App />)

    expect(document.querySelector('.intro')).not.toBeNull()
    expect(
      screen.getByRole('navigation', { name: 'Footer' }),
    ).toBeVisible()
    expect(screen.getByText(DISCLAIMER)).toBeVisible()
  })
})
