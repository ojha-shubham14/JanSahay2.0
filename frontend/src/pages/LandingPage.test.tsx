import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { CategoryGroup } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { LANGUAGE_CODES } from '../i18n/types'
import { useSearchFlow } from '../state/searchFlowContext'
import { SearchFlowProvider } from '../state/SearchFlowProvider'
import { LandingPage } from './LandingPage'

const FAQ_KEYS = [
  'whatIs',
  'government',
  'matchMeaning',
  'answerAll',
  'saved',
  'location',
  'submitForm',
  'infoFinal',
  'languagesThemes',
] as const

const groups: CategoryGroup[] = [
  {
    id: 1,
    code: 'student',
    name: 'STUDENT',
    display_order: 1,
    categories: [{ id: 11, code: 'education', name: 'Education' }],
  },
  {
    id: 2,
    code: 'business',
    name: 'BUSINESS',
    display_order: 2,
    categories: [{ id: 12, code: 'business', name: 'Business' }],
  },
  {
    id: 3,
    code: 'agri',
    name: 'AGRI',
    display_order: 3,
    categories: [{ id: 13, code: 'agriculture', name: 'Agriculture' }],
  },
]

function CategoryProbe() {
  const { category } = useSearchFlow()
  return <p data-testid="chosen-category">{category?.code ?? 'none'}</p>
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function installFetch(body: CategoryGroup[] = groups) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    if (String(input).includes('/category-groups')) {
      return Promise.resolve(jsonResponse(body))
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderLanding() {
  return render(
    <LanguageProvider>
      <SearchFlowProvider>
        <LandingPage />
        <CategoryProbe />
      </SearchFlowProvider>
    </LanguageProvider>,
  )
}

async function waitForGroups() {
  await waitFor(() =>
    expect(screen.queryByText('Loading categories…')).not.toBeInTheDocument(),
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.sessionStorage.clear()
  window.history.replaceState({}, '', '/')
})

describe('LandingPage', () => {
  it('asks what to search for and shows the English-content note', async () => {
    installFetch()
    renderLanding()

    expect(
      screen.getByRole('heading', { name: 'What do you want to search for?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Government Schemes' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Scheme names, rules and sources stay in English as recorded. Questions and options are shown in your language.',
      ),
    ).toBeInTheDocument()
  })

  it('offers Education, Agriculture and Business in the dropdown', () => {
    installFetch()
    renderLanding()

    const select = screen.getByLabelText('Category')
    expect(
      within(select)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Choose a category', 'Education', 'Agriculture', 'Business'])
  })

  it('keeps Continue disabled until a category is chosen', () => {
    installFetch()
    renderLanding()

    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  })

  it('sets the category in memory and navigates to /match', async () => {
    const fetchMock = installFetch()
    const user = userEvent.setup()
    renderLanding()
    await waitForGroups()

    await user.selectOptions(screen.getByLabelText('Category'), 'education')
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    await waitFor(() =>
      expect(screen.getByTestId('chosen-category')).toHaveTextContent(
        'education',
      ),
    )
    expect(window.location.pathname).toBe('/match')
    expect(
      fetchMock.mock.calls.some(([input]) =>
        String(input).includes('/category-groups'),
      ),
    ).toBe(true)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('reports a category that the API does not resolve', async () => {
    installFetch(groups.filter((group) => group.code !== 'business'))
    const user = userEvent.setup()
    renderLanding()
    await waitForGroups()

    await user.selectOptions(screen.getByLabelText('Category'), 'business')
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('That category could not be loaded. Please try again.')
    expect(window.location.pathname).toBe('/')
    expect(screen.getByTestId('chosen-category')).toHaveTextContent('none')
  })

  it('shows a disabled Coming soon card that claims no working feature', () => {
    installFetch()
    renderLanding()

    const heading = screen.getByRole('heading', {
      name: 'Recycling and civic issues',
    })
    const card = heading.closest('section')
    expect(card).not.toBeNull()

    expect(card).toHaveAttribute('aria-disabled', 'true')
    expect(within(card as HTMLElement).queryAllByRole('button')).toHaveLength(0)
    expect(within(card as HTMLElement).queryAllByRole('link')).toHaveLength(0)
    expect(card).toHaveTextContent('Coming soon')
    expect(card).toHaveTextContent(
      'not available yet',
    )
  })

  it('renders the marquee and exposes each featured scheme once', () => {
    installFetch()
    const { container } = renderLanding()

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'What you are looking for',
      }),
    ).toBeVisible()
    const spotlightLayer = document.querySelector('.spotlight__layer')
    expect(spotlightLayer).toHaveAttribute('aria-hidden', 'true')
    expect(spotlightLayer).toHaveTextContent('Popular schemes')
    expect(spotlightLayer).toHaveTextContent('Featured schemes')
    const group = screen.getByRole('group', { name: 'Featured schemes' })
    expect(group).toHaveAttribute('data-motion', 'full')
    expect(group).toHaveAttribute('data-loop', 'true')

    // A continuous marquee has no active slide, so there is no counter.
    expect(screen.queryByText('01 / 05')).toBeNull()

    // Five primary cards plus the aria-hidden duplicate set.
    expect(container.querySelectorAll('.scheme-slide img')).toHaveLength(10)
    expect(screen.getAllByRole('img')).toHaveLength(5)

    // Each scheme is exposed exactly once; the copies stay out of the tree.
    for (const name of [
      'PM-KISAN',
      'Pradhan Mantri MUDRA Yojana',
      'PM-Vidyalaxmi',
      'PM SVANidhi',
      'PM Vishwakarma',
    ]) {
      expect(screen.getAllByRole('figure', { name })).toHaveLength(1)
    }

    const exploreLinks = screen.getAllByRole('link', { name: 'Explore more' })
    expect(exploreLinks).toHaveLength(5)
    expect(exploreLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/schemes/pm-kisan',
      '/schemes/pm-mudra-yojana',
      '/schemes/pm-vidyalaxmi',
      '/schemes/pm-svanidhi',
      '/schemes/pm-vishwakarma',
    ])
    for (const label of Object.values(DICTIONARIES.en.match.status)) {
      expect(screen.queryByText(label), label).not.toBeInTheDocument()
    }

    const duplicates = container.querySelectorAll<HTMLElement>(
      '.scheme-slide[data-duplicate="true"]',
    )
    expect(duplicates).toHaveLength(5)
    for (const node of duplicates) {
      expect(node).toHaveAttribute('aria-hidden', 'true')
      expect(node).toHaveAttribute('inert')
      expect(node.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
      expect(node.querySelectorAll('.scheme-slide__cta--static')).toHaveLength(
        1,
      )
    }

    expect(
      screen.getByRole('figure', { name: 'PM-KISAN' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'What do you want to search for?' }),
    ).toBeInTheDocument()
  })

  it('keeps scheme names in English when the UI is in Hindi', () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    installFetch()
    renderLanding()

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: DICTIONARIES.hi.landing.carousel.restingHeading,
      }),
    ).toBeVisible()
    const spotlightLayer = document.querySelector('.spotlight__layer')
    expect(spotlightLayer).toHaveTextContent('लोकप्रिय योजनाएँ')
    expect(spotlightLayer).toHaveTextContent('चुनिंदा योजनाएँ')
    expect(
      screen.getByRole('group', { name: 'चुनिंदा योजनाएँ' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('figure', { name: 'PM-KISAN' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', {
        name: DICTIONARIES.hi.match.exploreMore,
      }),
    ).toHaveLength(5)
    expect(
      screen.queryByRole('link', { name: 'Explore more' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'आप क्या खोजना चाहते हैं?' }),
    ).toBeInTheDocument()
  })

  it('appends the nine-question FAQ after the existing landing content', async () => {
    installFetch()
    const user = userEvent.setup()
    const { container } = renderLanding()

    const landing = container.querySelector<HTMLElement>('.landing')
    const faq = container.querySelector<HTMLElement>('#faqs')
    const note = container.querySelector<HTMLElement>('.landing__english-note')
    expect(landing).not.toBeNull()
    expect(faq).not.toBeNull()
    expect(note).not.toBeNull()
    expect(landing?.lastElementChild).toBe(faq)
    expect(
      note!.compareDocumentPosition(faq!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    const faqScope = within(faq!)
    expect(
      faqScope.getByRole('heading', {
        level: 2,
        name: DICTIONARIES.en.landing.faq.heading,
      }),
    ).toBeVisible()

    expect(
      faq!.querySelectorAll('details.landing-faq__item'),
    ).toHaveLength(FAQ_KEYS.length)
    const items = Array.from(
      faq!.querySelectorAll<HTMLDetailsElement>('details.landing-faq__item'),
    )
    FAQ_KEYS.forEach((key, index) => {
      const copy = DICTIONARIES.en.landing.faq[key]
      const item = items[index]
      expect(item.open).toBe(false)
      expect(item.querySelector('summary')).toHaveTextContent(copy.question)
      expect(item.querySelector('.landing-faq__answer')).toHaveTextContent(
        copy.answer,
      )
    })

    await user.click(items[0].querySelector('summary')!)
    expect(items[0].open).toBe(true)
    expect(
      screen.getByRole('heading', {
        name: 'What do you want to search for?',
      }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Government Schemes' }),
    ).toBeInTheDocument()
  })

  it.each(LANGUAGE_CODES)(
    'renders every FAQ question and answer in %s',
    (code) => {
      window.sessionStorage.setItem('jansahay.lang', code)
      installFetch()
      const { container } = renderLanding()
      const faq = container.querySelector<HTMLElement>('#faqs')
      expect(faq).not.toBeNull()

      const faqCopy = DICTIONARIES[code].landing.faq
      expect(
        within(faq!).getByRole('heading', {
          level: 2,
          name: faqCopy.heading,
        }),
      ).toBeVisible()
      const items = Array.from(
        faq!.querySelectorAll<HTMLDetailsElement>('details.landing-faq__item'),
      )
      expect(items).toHaveLength(FAQ_KEYS.length)
      FAQ_KEYS.forEach((key, index) => {
        expect(items[index].querySelector('summary')).toHaveTextContent(
          faqCopy[key].question,
        )
        expect(
          items[index].querySelector('.landing-faq__answer'),
        ).toHaveTextContent(faqCopy[key].answer)
      })
    },
  )

  it('shows an error with a retry button and reloads categories when clicked', async () => {
    let categoryRequests = 0
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input).includes('/category-groups')) {
        categoryRequests += 1
        if (categoryRequests === 1) {
          return Promise.reject(new TypeError('Failed to fetch'))
        }
        return Promise.resolve(jsonResponse(groups))
      }
      return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    renderLanding()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the server. Check that the backend is running.',
    )
    const retry = screen.getByRole('button', { name: 'Try again' })
    expect(retry).toBeEnabled()
    expect(categoryRequests).toBe(1)

    await user.click(retry)

    await waitFor(() =>
      expect(
        screen.queryByText('Could not reach the server. Check that the backend is running.'),
      ).not.toBeInTheDocument(),
    )
    expect(categoryRequests).toBe(2)
    await waitForGroups()
    await user.selectOptions(screen.getByLabelText('Category'), 'education')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
  })

  it('offers the translated retry button after a failed category load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    )
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    renderLanding()

    expect(await screen.findByRole('alert')).toBeVisible()
    expect(
      screen.getByRole('button', {
        name: DICTIONARIES.hi.landing.retryLabel,
      }),
    ).toBeEnabled()
  })
})
