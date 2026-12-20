import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { navigate } from '../hooks/useRoute'

import { BackButton } from './BackButton'

beforeEach(() => {
  window.history.replaceState({}, '', '/schemes')
})

afterEach(() => {
  vi.restoreAllMocks()
  window.history.replaceState({}, '', '/schemes')
})

describe('BackButton', () => {
  it('links to the landing page with a translated label', () => {
    render(<BackButton />)

    const link = screen.getByRole('link', { name: 'Back' })

    expect(link).toHaveAttribute('href', '/')
  })

  it('goes to the given destination', () => {
    render(<BackButton to="/match" />)

    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/match',
    )
  })

  it('keeps the arrow out of the accessible name', () => {
    render(<BackButton />)

    const link = screen.getByRole('link', { name: 'Back' })

    // The glyph is still drawn, it is only hidden from assistive tech.
    expect(link).toHaveTextContent('←')
  })

  it('replaces the default content when a label is given', () => {
    render(<BackButton to="/schemes" label="← All schemes" />)

    expect(
      screen.getByRole('link', { name: '← All schemes' }),
    ).toHaveAttribute('href', '/schemes')
  })

  it('uses in-app history for a plain click', async () => {
    navigate('/schemes/10')
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<BackButton to="/schemes" />)

    await user.click(screen.getByRole('link', { name: 'Back' }))

    expect(back).toHaveBeenCalledTimes(1)
  })

  it('navigates to the fallback when there is no in-app history', async () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<BackButton to="/match" />)

    await user.click(screen.getByRole('link', { name: 'Back' }))

    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/match')
  })

  it('leaves modifier and middle clicks to the browser', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    render(<BackButton to="/match" />)
    const link = screen.getByRole('link', { name: 'Back' })

    fireEvent.click(link, { ctrlKey: true })
    fireEvent.click(link, { metaKey: true })
    fireEvent.click(link, { button: 1 })

    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/schemes')
  })
})
