import { render, screen } from '@testing-library/react'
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
  it('shows the heading and every card image without carousel controls', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    expect(screen.getByText('Popular schemes')).toBeInTheDocument()
    expect(screen.getByText('Featured schemes')).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Featured schemes' }),
    ).toBeInTheDocument()
    expect(container.querySelectorAll('img')).toHaveLength(4)
    expect(screen.getByText('Scheme 01')).toBeInTheDocument()

    // A continuous marquee has no active slide, so arrows, dots and the
    // counter are gone: there is nothing to step through.
    expect(screen.queryByText('01 / 04')).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Previous scheme' }),
    ).toBeNull()
    expect(screen.queryByRole('button', { name: 'Next scheme' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Go to scheme 1' })).toBeNull()
  })

  it('renders the top and bottom waves over the track, both aria-hidden', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const stage = container.querySelector('.scheme-carousel__stage')
    const track = container.querySelector('.scheme-carousel__track')
    const waves = container.querySelectorAll('.scheme-carousel__wave')

    expect(stage).not.toBeNull()
    expect(waves).toHaveLength(2)
    expect(waves[0]).toHaveClass('scheme-carousel__wave--top')
    expect(waves[1]).toHaveClass('scheme-carousel__wave--bottom')
    expect(waves[0]).toHaveAttribute('aria-hidden', 'true')
    expect(waves[1]).toHaveAttribute('aria-hidden', 'true')
    expect(stage).toContainElement(track as HTMLElement)
    expect(stage).toContainElement(waves[0] as HTMLElement)
    expect(stage).toContainElement(waves[1] as HTMLElement)
    // The wave nodes paint after the track, so they are the overlays.
    expect(
      (track as HTMLElement).compareDocumentPosition(waves[0] as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    const paths = container.querySelectorAll('.scheme-carousel__wave path')
    expect(paths).toHaveLength(2)
    // Waves are themed through CSS (fill: var(--carousel-pink), the band
    // colour) so the curve matches the band in light and dark. No hardcoded
    // fill attribute remains in the markup.
    paths.forEach((path) => {
      expect(path.getAttribute('fill')).toBeNull()
    })
  })

  it('exposes onSelect on every card, not only a centre card', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(4).map((card) => ({ ...card, onSelect }))}
      />,
    )

    const buttons = screen.getAllByRole('button', { name: /^Scheme \d\d$/ })
    expect(buttons).toHaveLength(4)

    await user.click(buttons[2])
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('activates a card with the keyboard', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(1).map((card) => ({ ...card, onSelect }))}
      />,
    )

    await user.tab()
    expect(screen.getByRole('button', { name: 'Scheme 01' })).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)

    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('renders two cards without duplicate keys', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <SchemeCarousel {...baseProps} cards={makeCards(2)} />,
    )

    expect(container.querySelectorAll('img')).toHaveLength(2)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('renders a single card without controls', () => {
    render(<SchemeCarousel {...baseProps} cards={makeCards(1)} />)

    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('sets explicit intrinsic dimensions on every slide image', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    for (const image of container.querySelectorAll('.scheme-slide__image')) {
      expect(image).toHaveAttribute('width', '480')
      expect(image).toHaveAttribute('height', '640')
    }
  })
})
