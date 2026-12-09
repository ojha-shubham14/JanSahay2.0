import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { Link } from './Link'

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
})

describe('Link', () => {
  it('marks the current page when ariaCurrent is "page"', () => {
    render(
      <Link to="/schemes" ariaCurrent="page">
        All schemes
      </Link>,
    )

    expect(screen.getByRole('link', { name: 'All schemes' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('renders no aria-current attribute when the prop is omitted', () => {
    render(<Link to="/schemes">All schemes</Link>)

    expect(
      screen.getByRole('link', { name: 'All schemes' }),
    ).not.toHaveAttribute('aria-current')
  })

  it('keeps same-tab clicks inside the app', async () => {
    const user = userEvent.setup()
    render(<Link to="/schemes">All schemes</Link>)

    await user.click(screen.getByRole('link', { name: 'All schemes' }))

    expect(window.location.pathname).toBe('/schemes')
  })

  it('leaves modified clicks to the browser', () => {
    render(<Link to="/schemes">All schemes</Link>)

    fireEvent.click(screen.getByRole('link', { name: 'All schemes' }), {
      ctrlKey: true,
    })

    expect(window.location.pathname).toBe('/')
  })

  it('leaves target="_blank" clicks to the browser', () => {
    render(
      <Link to="/schemes" target="_blank">
        All schemes
      </Link>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'All schemes' }))

    expect(window.location.pathname).toBe('/')
  })
})
