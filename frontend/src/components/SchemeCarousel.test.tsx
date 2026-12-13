import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { SchemeCarousel } from './SchemeCarousel'
import type { CarouselCard } from './SchemeCarousel'

function makeCards(total: number): CarouselCard[] {
  return Array.from({ length: total }, (_, index) => {
    const number = String(index + 1).padStart(2, '0')
    return {
      id: `scheme-${number}`,
      image: `/images/scheme-${number}.webp`,
      alt: `Scene for scheme ${number}`,
      label: `Scheme ${number}`,
    }
  })
}

const baseProps = {
  eyebrow: 'Popular schemes',
  heading: 'Featured schemes',
  cards: makeCards(4),
  previousLabel: 'Previous scheme',
  nextLabel: 'Next scheme',
  goToLabel: 'Go to scheme',
}

describe('SchemeCarousel', () => {
  it('shows the heading, counter and every card image', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    expect(screen.getByText('Popular schemes')).toBeInTheDocument()
    expect(screen.getByText('Featured schemes')).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Featured schemes' }),
    ).toBeInTheDocument()
    expect(screen.getByText('01 / 04')).toBeInTheDocument()
    // Side cards are aria-hidden (decorative peeks), so count them in the DOM.
    expect(container.querySelectorAll('img')).toHaveLength(4)
    expect(screen.getByText('Scheme 01')).toBeInTheDocument()
  })

  it('wraps forward and backward', async () => {
    const user = userEvent.setup()
    render(<SchemeCarousel {...baseProps} />)

    await user.click(screen.getByRole('button', { name: 'Previous scheme' }))
    expect(screen.getByText('04 / 04')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next scheme' }))
    expect(screen.getByText('01 / 04')).toBeInTheDocument()
  })

  it('jumps with dots and marks the current one', async () => {
    const user = userEvent.setup()
    render(<SchemeCarousel {...baseProps} />)

    await user.click(screen.getByRole('button', { name: 'Go to scheme 3' }))

    expect(screen.getByText('03 / 04')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Go to scheme 3' }),
    ).toHaveAttribute('aria-current', 'true')
    expect(
      screen.getByRole('button', { name: 'Go to scheme 1' }),
    ).not.toHaveAttribute('aria-current')
  })

  it('responds to ArrowLeft and ArrowRight', () => {
    render(<SchemeCarousel {...baseProps} />)
    const group = screen.getByRole('group', { name: 'Featured schemes' })

    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(screen.getByText('02 / 04')).toBeInTheDocument()

    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(screen.getByText('01 / 04')).toBeInTheDocument()
  })

  it('hides all controls when there is one card', () => {
    render(<SchemeCarousel {...baseProps} cards={makeCards(1)} />)

    expect(screen.queryByText('01 / 01')).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })

  it('keeps arrows and counter but hides dots above six cards', () => {
    render(<SchemeCarousel {...baseProps} cards={makeCards(7)} />)

    expect(screen.getByText('01 / 07')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Next scheme' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Go to scheme 1' })).toBeNull()
  })

  it('loads only the active and adjacent images eagerly', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const images = Array.from(container.querySelectorAll('img'))

    expect(images[0]).toHaveAttribute('loading', 'eager')
    expect(images[1]).toHaveAttribute('loading', 'eager')
    expect(images[2]).toHaveAttribute('loading', 'lazy')
    expect(images[3]).toHaveAttribute('loading', 'eager')

    const figures = container.querySelectorAll('.scheme-slide')
    expect(figures[0]).not.toHaveAttribute('aria-hidden')
    expect(figures[1]).toHaveAttribute('aria-hidden', 'true')
    expect(figures[2]).toHaveAttribute('aria-hidden', 'true')
    expect(figures[3]).toHaveAttribute('aria-hidden', 'true')
  })

  it('exposes onSelect only on the active card', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(4).map((card) => ({ ...card, onSelect }))}
      />,
    )

    expect(
      screen.getAllByRole('button', { name: /^Scheme \d\d$/ }),
    ).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Scheme 01' }))
    expect(onSelect).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Next scheme' }))
    expect(
      screen.getAllByRole('button', { name: /^Scheme \d\d$/ }),
    ).toHaveLength(1)
    expect(
      screen.queryByRole('button', { name: 'Scheme 01' }),
    ).toBeNull()
  })

  it('renders the top and bottom waves, both aria-hidden', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    const waves = container.querySelectorAll('.scheme-carousel__wave')
    expect(waves).toHaveLength(2)
    expect(waves[0]).toHaveClass('scheme-carousel__wave--top')
    expect(waves[1]).toHaveClass('scheme-carousel__wave--bottom')
    expect(waves[0]).toHaveAttribute('aria-hidden', 'true')
    expect(waves[1]).toHaveAttribute('aria-hidden', 'true')

    const paths = container.querySelectorAll('.scheme-carousel__wave path')
    expect(paths).toHaveLength(2)
    // Waves are themed through CSS (fill: var(--color-page), the page
    // background colour) so the band edge looks curved in light and dark.
    // No hardcoded fill attribute remains in the markup.
    paths.forEach((path) => {
      expect(path.getAttribute('fill')).toBeNull()
    })
  })

  it('renders two cards without duplicate keys', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <SchemeCarousel {...baseProps} cards={makeCards(2)} />,
    )

    expect(container.querySelectorAll('img')).toHaveLength(2)
    expect(screen.getByText('01 / 02')).toBeInTheDocument()
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
