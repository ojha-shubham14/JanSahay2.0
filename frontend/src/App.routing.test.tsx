import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import type {
  CategoryGroup,
  ProgramDetail,
  ProgramListItem,
  Question,
} from './api/types'
import { navigate } from './hooks/useRoute'
import { MATCH_COPY } from './pages/matchCopy'

const groups: CategoryGroup[] = [
  {
    id: 1,
    code: 'student',
    name: 'STUDENT',
    display_order: 1,
    categories: [{ id: 1, code: 'education', name: 'Education' }],
  },
]

const listProgram: ProgramListItem = {
  id: 10,
  name: 'PM-Vidyalaxmi',
  abbreviation: null,
  category: { id: 1, code: 'education', name: 'Education' },
  group: { id: 1, code: 'student', name: 'STUDENT' },
  govt_level: 'central',
  state_code: null,
  primary_type: 'loan',
  status: 'draft',
  operational_status: 'unclear',
  summary: null,
  amount_min: null,
  amount_max: null,
  last_verified_on: null,
}

const question: Question = {
  id: 1,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const detail: ProgramDetail = {
  ...listProgram,
  purpose: null,
  benefit_text: null,
  interest_text: null,
  tenure_text: null,
  implementing_authority: null,
  application_window_text: null,
  scheme_version: null,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
  benefit_variants: [],
  sources: [],
  eligibility_rules: [],
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
    json: () => Promise.resolve(body),
  } as Response
}

function installFetch() {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/health')) {
      return Promise.resolve(jsonResponse({ status: 'ok' }))
    }
    if (url.includes('/category-groups')) {
      return Promise.resolve(jsonResponse(groups))
    }
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse([question]))
    }
    if (url.includes('/programs/10')) {
      return Promise.resolve(jsonResponse(detail))
    }
    if (url.includes('/programs?')) {
      return Promise.resolve(
        jsonResponse({ items: [listProgram], total: 1, limit: 20, offset: 0 }),
      )
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function findGuide(): Promise<HTMLElement> {
  return waitFor(() => {
    const element = document.querySelector<HTMLElement>('.scheme-guide')
    if (element === null) {
      throw new Error('Scheme guide not found')
    }
    return element
  })
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('App routing', () => {
  it.each(['/schemes/abc', '/schemes/2147483648'])(
    'treats %s as not found without calling the programs API',
    async (path) => {
      window.history.replaceState({}, '', path)
      const fetchMock = installFetch()
      render(<App />)

      expect(
        await screen.findByRole('heading', { name: 'Scheme not found' }),
      ).toBeInTheDocument()
      expect(
        fetchMock.mock.calls.some(([input]) =>
          String(input).includes('/programs/'),
        ),
      ).toBe(false)
    },
  )

  it('renders the matching page at /match', async () => {
    window.history.replaceState({}, '', '/match')
    installFetch()
    render(<App />)

    expect(
      await screen.findByLabelText('What is your age?'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: MATCH_COPY.backToSchemes }),
    ).toHaveAttribute('href', '/schemes')
  })

  it('keeps the API-backed numeric detail page and its PDF panel at /schemes/10', async () => {
    window.history.replaceState({}, '', '/schemes/10')
    const fetchMock = installFetch()
    render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'PM-Vidyalaxmi',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: '← All schemes' }),
    ).toHaveAttribute('href', '/schemes')
    expect(screen.getByRole('button', { name: 'Save as PDF' }))
      .toBeInTheDocument()
    expect(
      fetchMock.mock.calls.some(([input]) =>
        String(input).includes('/programs/10'),
      ),
    ).toBe(true)
  })

  it('opens the slug guide from an Explore more card link and links back', async () => {
    window.history.replaceState({}, '', '/schemes')
    const fetchMock = installFetch()
    const user = userEvent.setup()
    render(<App />)

    const cardLink = await screen.findByRole('link', {
      name: MATCH_COPY.exploreMore,
    })
    expect(cardLink).toHaveAttribute('href', '/schemes/pm-vidyalaxmi')

    await user.click(cardLink)

    expect(window.location.pathname).toBe('/schemes/pm-vidyalaxmi')
    const guide = await findGuide()
    expect(
      within(guide).getByRole('heading', {
        level: 1,
        name: 'PM-Vidyalaxmi',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What is this scheme?' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/schemes',
    )
    expect(
      fetchMock.mock.calls.some(([input]) =>
        String(input).includes('/programs/10'),
      ),
    ).toBe(false)
  })

  it('renders the PM-Vidyalaxmi slug guide directly without the programs API', async () => {
    window.history.replaceState({}, '', '/schemes/pm-vidyalaxmi')
    const fetchMock = installFetch()
    render(<App />)

    const guide = await findGuide()
    expect(
      within(guide).getByRole('heading', {
        level: 1,
        name: 'PM-Vidyalaxmi',
      }),
    ).toBeInTheDocument()
    expect(
      within(guide)
        .getAllByRole('heading', { level: 2 })
        .map((h) => h.textContent),
    ).toEqual([
      'What is this scheme?',
      'What you get',
      'Who can apply',
      'Documents needed',
      'How to apply',
      'FAQs',
      'Sources',
    ])
    expect(
      fetchMock.mock.calls.some(([input]) =>
        String(input).includes('/programs'),
      ),
    ).toBe(false)
  })

  it('shows Details coming soon for a registered slug without detail content', async () => {
    window.history.replaceState({}, '', '/schemes/krishi-bhagya')
    const fetchMock = installFetch()
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Details coming soon' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/schemes',
    )
    expect(
      fetchMock.mock.calls.some(([input]) =>
        String(input).includes('/programs'),
      ),
    ).toBe(false)
  })

  it.each([
    ['/match', MATCH_COPY.backToSchemes, '/schemes'],
    ['/schemes/10', '← All schemes', '/schemes'],
    ['/schemes/pm-vidyalaxmi', 'Back', '/schemes'],
    ['/schemes', 'Back', '/'],
  ] as const)(
    'falls back from %s to its own route without in-app history',
    async (path, label, fallback) => {
      window.history.replaceState({}, '', path)
      installFetch()
      const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
      const user = userEvent.setup()
      render(<App />)

      await user.click(await screen.findByRole('link', { name: label }))

      expect(back).not.toHaveBeenCalled()
      expect(window.location.pathname).toBe(fallback)
    },
  )

  it('returns through in-app history without pushing a new entry', async () => {
    window.history.replaceState({}, '', '/')
    installFetch()
    const user = userEvent.setup()
    render(<App />)

    act(() => {
      navigate('/schemes')
    })
    act(() => {
      navigate('/match')
    })

    const back = await screen.findByRole('link', {
      name: MATCH_COPY.backToSchemes,
    })
    const push = vi.spyOn(window.history, 'pushState')
    const entries = window.history.length

    await user.click(back)

    await waitFor(() => expect(window.location.pathname).toBe('/schemes'))
    expect(push).not.toHaveBeenCalled()
    expect(window.history.length).toBe(entries)
  })

  it('returns from an in-app slug guide to /schemes', async () => {
    window.history.replaceState({}, '', '/schemes')
    installFetch()
    const user = userEvent.setup()
    render(<App />)

    await user.click(
      await screen.findByRole('link', { name: MATCH_COPY.exploreMore }),
    )
    await findGuide()

    const push = vi.spyOn(window.history, 'pushState')
    await user.click(screen.getByRole('link', { name: 'Back' }))

    await waitFor(() => expect(window.location.pathname).toBe('/schemes'))
    expect(push).not.toHaveBeenCalled()
  })

  it('offers the shared Back control on the not-found page', async () => {
    window.history.replaceState({}, '', '/missing')
    installFetch()
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back' })
    expect(back).toHaveAttribute('href', '/')
    expect(back).toHaveClass('back-button')
  })

  it('uses the fallback when the current entry predates this page load', async () => {
    window.history.replaceState(
      { sessionId: 'previous-page-load', index: 4 },
      '',
      '/match',
    )
    installFetch()
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<App />)

    await user.click(
      await screen.findByRole('link', { name: MATCH_COPY.backToSchemes }),
    )

    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe('/schemes')
  })
})
