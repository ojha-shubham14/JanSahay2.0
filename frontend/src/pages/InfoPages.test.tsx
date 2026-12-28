import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import App from '../App'
import { CONTACT } from '../data/contact'
import { DICTIONARIES } from '../i18n/dictionary'

const DISCLAIMER = 'Independent student project. Not a government website.'

function renderAt(path: string, language?: string) {
  if (language !== undefined) {
    window.sessionStorage.setItem('jansahay.lang', language)
  }
  window.history.replaceState({}, '', path)
  return render(<App />)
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
})

describe('contact details and page', () => {
  it('keeps the single shared contact source with a placeholder phone and warning', () => {
    expect(CONTACT.email).toBe('janSahay@gmail.com')
    expect(CONTACT.phone).toBe('+91 xxxxx xxxxx')
    expect(CONTACT.warning).toBe(
      'Do not send Aadhaar, PAN, bank details or OTPs.',
    )
  })

  it('offers a working mailto link, no phone link, no form and the warning', async () => {
    renderAt('/contact', 'en')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Contact us' }),
    ).toBeInTheDocument()

    const emailLink = screen.getByRole('link', { name: CONTACT.email })
    expect(emailLink).toHaveAttribute('href', `mailto:${CONTACT.email}`)

    expect(
      document.querySelectorAll('a[href^="tel:"]'),
    ).toHaveLength(0)
    expect(screen.getByText(CONTACT.phone)).toBeVisible()
    expect(screen.getByText(CONTACT.warning)).toBeVisible()

    expect(document.querySelector('form')).toBeNull()
    expect(document.querySelector('input, textarea')).toBeNull()

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText(DISCLAIMER)).toBeVisible()
  })

  it('is reachable from the footer link', async () => {
    const user = userEvent.setup()
    renderAt('/about', 'en')

    const footer = await screen.findByRole('contentinfo')
    await user.click(
      within(footer).getByRole('link', { name: 'Contact us' }),
    )

    await waitFor(() => expect(window.location.pathname).toBe('/contact'))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Contact us' }),
    ).toBeInTheDocument()
  })
})

describe('information pages', () => {
  it('renders the privacy policy with verified data-handling details', async () => {
    renderAt('/privacy', 'en')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Privacy Policy' }),
    ).toBeInTheDocument()

    const article = document.querySelector('.info-page__article')
    expect(article).toHaveAttribute('lang', 'en')
    const page = within(article as HTMLElement)

    const headings = page
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual([
      'Overview',
      'Answers you enter',
      'Browser storage',
      'Location and nearby bank search',
      'Google Fonts and external links',
      'Request logs',
      'Your choices',
      'Contact',
    ])

    expect(page.getByText(/does not sell personal data/i)).toBeVisible()
    expect(page.getByText(/jansahay\.theme/)).toBeVisible()
    expect(page.getByText(/jansahay\.lang/)).toBeVisible()
    expect(page.getByText(/only when you choose the bank search button/i))
      .toBeVisible()
    expect(page.getByText(/not saved or logged by jansahay/i)).toBeVisible()
    expect(page.getByText(/OpenStreetMap Overpass/i)).toBeVisible()
    expect(page.getAllByText(/Google Fonts/i).length).toBeGreaterThan(0)
    expect(
      page.getByRole('link', { name: 'Contact us' }),
    ).toHaveAttribute('href', '/contact')
  })

  it('renders the terms with draft, no-guarantee and bank-finder limits', async () => {
    renderAt('/terms', 'en')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Terms and Conditions',
      }),
    ).toBeInTheDocument()

    const article = document.querySelector('.info-page__article')
    const page = within(article as HTMLElement)
    const headings = page
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual([
      'Using JanSahay',
      'Informational purpose only',
      'Draft scheme information',
      'Bank finder',
      'External links and services',
      'Acceptable use',
      'Intellectual property',
      'Disclaimer and limitation of liability',
      'Changes to these terms',
      'Contact',
    ])

    expect(page.getByText(DISCLAIMER)).toBeVisible()
    expect(page.getByText(/does not approve or guarantee/i)).toBeVisible()
    expect(page.getByText(/official source linked on the scheme page/i))
      .toBeVisible()
    expect(page.getByText(/OpenStreetMap/i)).toBeVisible()
    expect(
      page.getByRole('link', { name: 'Contact us' }),
    ).toHaveAttribute('href', '/contact')
  })

  it('renders the about page with project, rule-engine and language facts', async () => {
    renderAt('/about', 'hi')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'About JanSahay' }),
    ).toBeInTheDocument()

    const article = document.querySelector('.info-page__article')
    const page = within(article as HTMLElement)
    const headings = page
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual([
      'What this project is',
      'How matching works',
      'What JanSahay does not do',
      'Nearby bank finder',
      'Languages and themes',
      'Current scope',
      'Contact and feedback',
    ])

    expect(page.getByText(DISCLAIMER)).toBeVisible()
    expect(page.getByText(/pure-Python rule engine/i)).toBeVisible()
    expect(page.getByText(/missing answer/i)).toBeVisible()
    expect(page.getByText(/all recorded schemes are marked draft/i))
      .toBeVisible()
    expect(page.getByText(/English, Hindi, Kannada, Tamil and Telugu/i))
      .toBeVisible()
    expect(page.getByText(/Light, Evening or Dark/i)).toBeVisible()
    expect(
      page.getByRole('link', { name: /FAQs/i }),
    ).toHaveAttribute('href', '/#faqs')
    expect(
      page.getByRole('link', { name: 'Contact us' }),
    ).toHaveAttribute('href', '/contact')
  })

  it('still shows the translated footer on information pages', async () => {
    renderAt('/privacy', 'ta')
    const footer = await screen.findByRole('contentinfo')

    expect(
      within(footer).getByRole('navigation', {
        name: DICTIONARIES.ta.footer.navLabel,
      }),
    ).toBeVisible()
    expect(within(footer).getByText(DISCLAIMER)).toBeVisible()
  })

  it('leaves unknown routes on the not-found page', async () => {
    renderAt('/privacy-extra', 'en')
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()
  })
})
