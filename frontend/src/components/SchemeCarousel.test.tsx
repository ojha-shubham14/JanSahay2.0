import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SchemeCarousel } from './SchemeCarousel'
import type { CarouselCard } from './SchemeCarousel'

interface MediaOptions {
  coarse?: boolean
  reducedMotion?: boolean
}

/** Stubs matchMedia for the drag cursor's coarse/reduced-motion gate. */
function stubMedia({
  coarse = false,
  reducedMotion = false,
}: MediaOptions = {}) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches:
      (query.includes('pointer: coarse') && coarse) ||
      (query.includes('hover: none') && coarse) ||
      (query.includes('prefers-reduced-motion') && reducedMotion),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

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
    // Waves are themed through CSS (fill: var(--carousel-pink), the band
    // colour) so the curve matches the band in light and dark. No hardcoded
    // fill attribute remains in the markup.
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

  it('advances one card when a pointer drag passes the threshold', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const track = container.querySelector('.scheme-carousel__track')
    expect(track).not.toBeNull()

    fireEvent.pointerDown(track as HTMLElement, {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 240,
      clientY: 120,
    })
    fireEvent.pointerMove(track as HTMLElement, {
      pointerId: 1,
      clientX: 40,
      clientY: 120,
    })
    fireEvent.pointerUp(track as HTMLElement, {
      pointerId: 1,
      clientX: 40,
      clientY: 120,
    })

    expect(screen.getByText('02 / 04')).toBeInTheDocument()
  })

  it('wraps backwards when dragged the other way', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const track = container.querySelector('.scheme-carousel__track')

    fireEvent.pointerDown(track as HTMLElement, {
      pointerId: 2,
      pointerType: 'mouse',
      button: 0,
      clientX: 40,
      clientY: 120,
    })
    fireEvent.pointerMove(track as HTMLElement, {
      pointerId: 2,
      clientX: 240,
      clientY: 120,
    })
    fireEvent.pointerUp(track as HTMLElement, {
      pointerId: 2,
      clientX: 240,
      clientY: 120,
    })

    expect(screen.getByText('04 / 04')).toBeInTheDocument()
  })

  it('snaps back when the drag did not move far enough', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const track = container.querySelector('.scheme-carousel__track')

    fireEvent.pointerDown(track as HTMLElement, {
      pointerId: 3,
      pointerType: 'mouse',
      button: 0,
      clientX: 240,
      clientY: 120,
    })
    fireEvent.pointerMove(track as HTMLElement, {
      pointerId: 3,
      clientX: 236,
      clientY: 120,
    })
    fireEvent.pointerUp(track as HTMLElement, {
      pointerId: 3,
      clientX: 236,
      clientY: 120,
    })

    expect(screen.getByText('01 / 04')).toBeInTheDocument()
  })

  it('suppresses the slide click after a real drag, then allows a normal click', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { container } = render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(4).map((card) => ({ ...card, onSelect }))}
      />,
    )
    const track = container.querySelector('.scheme-carousel__track')
    const active = screen.getByRole('button', { name: 'Scheme 01' })

    fireEvent.pointerDown(active, {
      pointerId: 4,
      pointerType: 'mouse',
      button: 0,
      clientX: 240,
      clientY: 120,
    })
    fireEvent.pointerMove(active, {
      pointerId: 4,
      clientX: 180,
      clientY: 120,
    })
    fireEvent.pointerUp(active, {
      pointerId: 4,
      clientX: 180,
      clientY: 120,
    })

    // A 60 px drag is above the movement threshold but below half a slide,
    // so the active card stays put and the click the browser fires after the
    // drag is swallowed.
    expect(track).not.toBeNull()
    expect(screen.getByText('01 / 04')).toBeInTheDocument()
    fireEvent.click(active)
    expect(onSelect).not.toHaveBeenCalled()

    await user.click(active)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('shows the drag label only while the pointer is over the track', () => {
    stubMedia()
    const { container } = render(
      <SchemeCarousel {...baseProps} dragLabel="DRAG" />,
    )
    const track = container.querySelector('.scheme-carousel__track')
    const next = screen.getByRole('button', { name: 'Next scheme' })

    expect(screen.queryByText('DRAG')).toBeNull()

    fireEvent.pointerMove(track as HTMLElement, {
      pointerId: 5,
      pointerType: 'mouse',
      clientX: 120,
      clientY: 140,
    })
    expect(screen.getByText('DRAG')).toBeInTheDocument()

    fireEvent.pointerLeave(track as HTMLElement, {
      pointerId: 5,
      pointerType: 'mouse',
      clientX: 120,
      clientY: 720,
    })
    fireEvent.pointerMove(next, {
      pointerId: 5,
      pointerType: 'mouse',
      clientX: 120,
      clientY: 720,
    })
    expect(screen.queryByText('DRAG')).toBeNull()
  })

  it('shows the drag label only inside the visible carousel window', () => {
    stubMedia()
    const { container } = render(
      <SchemeCarousel {...baseProps} dragLabel="DRAG" />,
    )
    const track = container.querySelector(
      '.scheme-carousel__track',
    ) as HTMLElement
    const viewport = container.querySelector(
      '.scheme-carousel__viewport',
    ) as HTMLElement
    vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue({
      x: 18,
      y: 190,
      width: 338,
      height: 334,
      top: 190,
      right: 356,
      bottom: 524,
      left: 18,
      toJSON: () => ({}),
    } as DOMRect)

    fireEvent.pointerMove(track, {
      pointerId: 7,
      pointerType: 'mouse',
      clientX: 200,
      clientY: 300,
    })
    expect(screen.getByText('DRAG')).toBeInTheDocument()

    fireEvent.pointerMove(track, {
      pointerId: 7,
      pointerType: 'mouse',
      clientX: 600,
      clientY: 300,
    })
    expect(screen.queryByText('DRAG')).toBeNull()
  })

  it('hides the drag label on coarse pointers and with reduced motion', () => {
    for (const options of [{ coarse: true }, { reducedMotion: true }]) {
      stubMedia(options)
      const { container, unmount } = render(
        <SchemeCarousel {...baseProps} dragLabel="DRAG" />,
      )
      const track = container.querySelector('.scheme-carousel__track')

      fireEvent.pointerMove(track as HTMLElement, {
        pointerId: 6,
        pointerType: 'touch',
        clientX: 120,
        clientY: 140,
      })
      expect(screen.queryByText('DRAG')).toBeNull()
      unmount()
    }
  })

  it('lays both waves over the track inside the same stage', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const stage = container.querySelector('.scheme-carousel__stage')
    const track = container.querySelector('.scheme-carousel__track')
    const waves = container.querySelectorAll('.scheme-carousel__wave')

    expect(stage).not.toBeNull()
    expect(stage).toContainElement(track as HTMLElement)
    expect(stage).toContainElement(waves[0] as HTMLElement)
    expect(stage).toContainElement(waves[1] as HTMLElement)
    // The wave nodes paint after the track, so they are the overlays.
    expect(
      (track as HTMLElement).compareDocumentPosition(waves[0] as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('places the round controls after the track', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const track = container.querySelector('.scheme-carousel__track')
    const controls = container.querySelector('.scheme-carousel__controls')

    expect(
      (track as HTMLElement).compareDocumentPosition(controls as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('sets explicit intrinsic dimensions on every slide image', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    for (const image of container.querySelectorAll('.scheme-slide__image')) {
      expect(image).toHaveAttribute('width', '480')
      expect(image).toHaveAttribute('height', '640')
    }
  })
})
