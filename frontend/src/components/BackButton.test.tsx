import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { BackButton } from './BackButton'

beforeEach(() => {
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
})
