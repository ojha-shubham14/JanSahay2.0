import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BackButton } from '../components/BackButton'
import { Link } from '../components/Link'
import { useRoute } from './useRoute'

function Probe() {
  const path = useRoute()
  return <div data-testid="route-path">{path}</div>
}

beforeEach(() => {
  vi.stubEnv('BASE_URL', '/JanSahay2.0/')
  window.history.replaceState({}, '', '/JanSahay2.0/')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  window.history.replaceState({}, '', '/')
})

describe('deployment base routing', () => {
  it('reads the app-relative path from a prefixed browser pathname', () => {
    window.history.replaceState({}, '', '/JanSahay2.0/schemes')

    render(<Probe />)

    expect(screen.getByTestId('route-path')).toHaveTextContent('/schemes')
  })

  it('renders internal links with the deployment base and preserves query and hash', () => {
    render(
      <>
        <Link to="/schemes?group=student#list">Schemes</Link>
        <Link to="/#faqs">FAQs</Link>
        <BackButton to="/contact" />
      </>,
    )

    expect(screen.getByRole('link', { name: 'Schemes' })).toHaveAttribute(
      'href',
      '/JanSahay2.0/schemes?group=student#list',
    )
    expect(screen.getByRole('link', { name: 'FAQs' })).toHaveAttribute(
      'href',
      '/JanSahay2.0/#faqs',
    )
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/JanSahay2.0/contact',
    )
  })

  it('stores prefixed URLs in history while exposing app-relative routes to the app', async () => {
    render(
      <>
        <Probe />
        <Link to="/contact">Contact us</Link>
      </>,
    )

    const link = screen.getByRole('link', { name: 'Contact us' })
    await act(async () => {
      link.click()
    })

    expect(window.location.pathname).toBe('/JanSahay2.0/contact')
    expect(screen.getByTestId('route-path')).toHaveTextContent('/contact')
  })

  it('restores the app-relative route on browser back and forward', () => {
    render(<Probe />)
    act(() => {
      window.history.pushState({}, '', '/JanSahay2.0/match')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    expect(screen.getByTestId('route-path')).toHaveTextContent('/match')
  })
})
