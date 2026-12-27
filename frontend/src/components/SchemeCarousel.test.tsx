import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { useLanguage } from '../i18n/languageContext'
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
  restingHeading: 'What you are looking for',
  eyebrow: 'Popular schemes',
  heading: 'Featured schemes',
  cards: makeCards(4),
}

/**
 * jsdom has no matchMedia. This stub records the change listener so a test
 * can flip the reduced-motion preference and assert the cleanup on unmount.
 */
function stubReducedMotion(initial: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const query = {
    matches: initial,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: vi.fn(
      (type: string, listener: (event: MediaQueryListEvent) => void) => {
        if (type === 'change') {
          listeners.add(listener)
        }
      },
    ),
    removeEventListener: vi.fn(
      (type: string, listener: (event: MediaQueryListEvent) => void) => {
        if (type === 'change') {
          listeners.delete(listener)
        }
      },
    ),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => query))

  return {
    query,
    emit(matches: boolean) {
      query.matches = matches
      for (const listener of [...listeners]) {
        listener({ matches } as MediaQueryListEvent)
      }
    },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.sessionStorage.clear()
})

/**
 * Minimal consumer of the language context: builds one card from the active
 * dictionary, so a language switch updates the card exactly as LandingPage
 * does. Nothing here translates scheme names; they stay as recorded.
 */
function TranslatedCardHarness() {
  const { dict, setLanguage } = useLanguage()
  const copy = dict.landing.featured['pm-kisan']
  const card: CarouselCard = {
    id: 'pm-kisan',
    image: '/images/pm-kisan.webp',
    alt: copy.alt,
    label: copy.label,
    hasBurnedInName: false,
  }

  return (
    <>
      <button type="button" onClick={() => setLanguage('en')}>
        English
      </button>
      <button type="button" onClick={() => setLanguage('hi')}>
        हिन्दी
      </button>
      <SchemeCarousel
        restingHeading={dict.landing.carousel.restingHeading}
        eyebrow={dict.landing.carousel.eyebrow}
        heading={dict.landing.carousel.heading}
        cards={[card]}
      />
    </>
  )
}

describe('SchemeCarousel', () => {
  it('shows the resting heading, keeps the spotlight copy decorative, and renders every card without carousel controls', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'What you are looking for',
      }),
    ).toBeVisible()
    // The old two-line copy stays in the DOM for the spotlight layer only.
    expect(screen.queryByRole('heading', { name: 'Featured schemes' })).toBeNull()
    const spotlightLayer = container.querySelector('.spotlight__layer')
    expect(spotlightLayer).toHaveAttribute('aria-hidden', 'true')
    expect(spotlightLayer).toHaveTextContent('Popular schemes')
    expect(spotlightLayer).toHaveTextContent('Featured schemes')
    expect(
      screen.getByRole('group', { name: 'Featured schemes' }),
    ).toBeInTheDocument()
    expect(container.querySelector('.spotlight__layer')).toHaveAttribute(
      'data-phase',
      'idle',
    )

    // One primary set plus one seamless duplicate set for the loop.
    expect(container.querySelectorAll('.scheme-slide')).toHaveLength(8)
    expect(container.querySelectorAll('img')).toHaveLength(8)
    // The duplicate copy repeats the caption text, so scope the check to the
    // primary set.
    expect(
      container.querySelector(
        '.scheme-slide[data-duplicate="false"] .scheme-slide__label',
      ),
    ).toHaveTextContent('Scheme 01')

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

  it('duplicates the whole set so the -50% loop point has no seam', () => {
    const { container } = render(
      <SchemeCarousel {...baseProps} cards={makeCards(5)} />,
    )
    const primary = container.querySelectorAll(
      '.scheme-slide[data-duplicate="false"]',
    )
    const duplicate = container.querySelectorAll(
      '.scheme-slide[data-duplicate="true"]',
    )

    expect(primary).toHaveLength(5)
    expect(duplicate).toHaveLength(5)
    // Seam requirement (layout, not jsdom): one card set must be wider than
    // the viewport. The CSS keyframes reset at -50%, so a narrower set would
    // expose a gap at the loop point. The browser check covers the width.
  })

  it('hides the duplicate set from assistive tech and the tab order', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)
    const duplicates = container.querySelectorAll<HTMLElement>(
      '.scheme-slide[data-duplicate="true"]',
    )

    expect(duplicates).toHaveLength(4)
    for (const node of duplicates) {
      expect(node).toHaveAttribute('aria-hidden', 'true')
      expect(node).toHaveAttribute('inert')
      expect(node.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
      for (const image of node.querySelectorAll('img')) {
        expect(image).toHaveAttribute('loading', 'lazy')
      }
    }

    // Each scheme is exposed once: the duplicated figures are aria-hidden.
    expect(screen.getAllByRole('figure', { name: 'Scheme 01' })).toHaveLength(1)
  })

  it('renders Explore more links on primary cards only and keeps duplicate CTAs inert', () => {
    const cards = makeCards(4).map((card) => ({
      ...card,
      to: `/schemes/${card.id}`,
      ctaLabel: 'Explore more',
    }))
    const { container } = render(
      <SchemeCarousel {...baseProps} cards={cards} />,
    )

    const links = screen.getAllByRole('link', { name: 'Explore more' })
    expect(links).toHaveLength(4)
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      cards.map((card) => card.to),
    )

    const duplicates = container.querySelectorAll<HTMLElement>(
      '.scheme-slide[data-duplicate="true"]',
    )
    expect(duplicates).toHaveLength(4)
    for (const node of duplicates) {
      expect(node.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
      const cta = node.querySelector('.scheme-slide__cta')
      expect(cta).not.toBeNull()
      expect(cta?.tagName).toBe('SPAN')
      expect(cta).toHaveClass('scheme-slide__cta--static')
      expect(cta).toHaveAttribute('aria-hidden', 'true')
      expect(cta).toHaveTextContent('Explore more')
    }
    expect(screen.getAllByRole('figure', { name: 'Scheme 01' })).toHaveLength(1)
  })

  it('omits Explore more until both a route and a label are provided', () => {
    const cards = makeCards(2)
    const { rerender } = render(
      <SchemeCarousel
        {...baseProps}
        cards={cards.map((card, index) => ({
          ...card,
          to: `/schemes/${card.id}`,
          ctaLabel: index === 0 ? 'Explore more' : undefined,
        }))}
      />,
    )

    expect(screen.getAllByRole('link', { name: 'Explore more' })).toHaveLength(1)

    rerender(
      <SchemeCarousel
        {...baseProps}
        cards={cards.map((card) => ({
          ...card,
          to: undefined,
          ctaLabel: 'Explore more',
        }))}
      />,
    )
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })

  it('renders a named figure, not a button, when onSelect is absent', () => {
    render(<SchemeCarousel {...baseProps} cards={makeCards(1)} />)

    expect(
      screen.getByRole('figure', { name: 'Scheme 01' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Scheme 01' }),
    ).toBeNull()
  })

  it('exposes onSelect on every primary card, not only a centre card', async () => {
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
    // The aria-hidden duplicate set never exposes a second button.
    expect(
      screen.getAllByRole('button', { name: 'Scheme 01' }),
    ).toHaveLength(1)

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

  it('renders a static single set for reduced motion and follows changes', () => {
    const media = stubReducedMotion(false)
    const { container, unmount } = render(<SchemeCarousel {...baseProps} />)
    const root = screen.getByRole('group', { name: 'Featured schemes' })

    expect(root).toHaveAttribute('data-motion', 'full')
    expect(
      container.querySelectorAll('.scheme-slide[data-duplicate="true"]'),
    ).toHaveLength(4)

    act(() => {
      media.emit(true)
    })

    // The CSS keys `animation: none` and the scroll-snap row off this state.
    expect(root).toHaveAttribute('data-motion', 'reduced')
    expect(
      container.querySelectorAll('.scheme-slide[data-duplicate="true"]'),
    ).toHaveLength(0)
    // The band and both waves stay; only the motion and duplicate set go.
    expect(container.querySelectorAll('.scheme-carousel__wave')).toHaveLength(2)

    unmount()
    expect(media.query.removeEventListener).toHaveBeenCalled()
  })

  it('treats a missing matchMedia as full motion, not reduced', () => {
    // jsdom has no matchMedia unless a test stubs it.
    const { container } = render(<SchemeCarousel {...baseProps} />)

    expect(
      screen.getByRole('group', { name: 'Featured schemes' }),
    ).toHaveAttribute('data-motion', 'full')
    expect(
      container.querySelectorAll('.scheme-slide[data-duplicate="true"]'),
    ).toHaveLength(4)
  })

  it('renders two cards without duplicate keys', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <SchemeCarousel {...baseProps} cards={makeCards(2)} />,
    )

    // Two cards in each set, with unique keys across both sets.
    expect(container.querySelectorAll('img')).toHaveLength(4)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('renders a single card as a static row without controls', () => {
    render(<SchemeCarousel {...baseProps} cards={makeCards(1)} />)

    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    // A one-card set is narrower than the viewport, so the loop is disabled
    // rather than showing a gap at the -50% reset.
    expect(
      screen.getByRole('group', { name: 'Featured schemes' }),
    ).toHaveAttribute('data-loop', 'false')
  })

  it('renders a visible scheme label when the artwork has no burned-in name', () => {
    const { container } = render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(1).map((card) => ({
          ...card,
          hasBurnedInName: false,
        }))}
      />,
    )
    const overlay = container.querySelector(
      '.scheme-slide[data-duplicate="false"] .scheme-slide__label--overlay',
    )

    expect(overlay).not.toBeNull()
    expect(overlay).toHaveTextContent('Scheme 01')
    // The overlay is decoration; the figure still owns the accessible name.
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    expect(
      screen.getAllByRole('figure', { name: 'Scheme 01' }),
    ).toHaveLength(1)
  })

  it('omits the visible label when the artwork already shows the name', () => {
    const { container } = render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(1).map((card) => ({
          ...card,
          hasBurnedInName: true,
        }))}
      />,
    )

    expect(
      container.querySelector('.scheme-slide__label--overlay'),
    ).toBeNull()
    // The assistive-only caption remains, and it names the figure once.
    expect(
      container.querySelector('.scheme-slide__label'),
    ).toHaveTextContent('Scheme 01')
    expect(
      screen.getAllByRole('figure', { name: 'Scheme 01' }),
    ).toHaveLength(1)
  })

  it('exposes the name once through the button when a card is selectable', () => {
    const onSelect = vi.fn()
    render(
      <SchemeCarousel
        {...baseProps}
        cards={makeCards(2).map((card) => ({
          ...card,
          hasBurnedInName: false,
          onSelect,
        }))}
      />,
    )

    expect(
      screen.getAllByRole('button', { name: 'Scheme 01' }),
    ).toHaveLength(1)
    // A button card has no figcaption, so the figure adds no second name.
    expect(
      screen.queryByRole('figure', { name: 'Scheme 01' }),
    ).toBeNull()
  })

  it('reads the visible label and alt from the active language dictionary', async () => {
    const user = userEvent.setup()
    window.sessionStorage.clear()
    const { container } = render(
      <LanguageProvider>
        <TranslatedCardHarness />
      </LanguageProvider>,
    )

    const overlay = () =>
      container.querySelector('.scheme-slide__label--overlay')

    expect(overlay()).toHaveTextContent(
      DICTIONARIES.en.landing.featured['pm-kisan'].label,
    )

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))

    // Recorded scheme names stay English in every language (see
    // FeaturedSchemeCopy), so the label tracks the active dictionary key
    // while the translated alt proves the switch really happened.
    expect(overlay()).toHaveTextContent(
      DICTIONARIES.hi.landing.featured['pm-kisan'].label,
    )
    expect(screen.getByRole('img')).toHaveAttribute(
      'alt',
      DICTIONARIES.hi.landing.featured['pm-kisan'].alt,
    )
  })

  it('sets explicit intrinsic dimensions on every slide image', () => {
    const { container } = render(<SchemeCarousel {...baseProps} />)

    for (const image of container.querySelectorAll('.scheme-slide__image')) {
      expect(image).toHaveAttribute('width', '480')
      expect(image).toHaveAttribute('height', '640')
    }
  })
})
