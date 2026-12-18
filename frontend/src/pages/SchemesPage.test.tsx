import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { CategoryGroup, ProgramListItem } from '../api/types'
import { MATCH_COPY } from './matchCopy'
import { SchemesPage } from './SchemesPage'

const groups: CategoryGroup[] = [
  {
    id: 1,
    code: 'student',
    name: 'STUDENT',
    display_order: 1,
    categories: [{ id: 1, code: 'education', name: 'Education' }],
  },
  {
    id: 2,
    code: 'business',
    name: 'BUSINESS',
    display_order: 2,
    categories: [{ id: 2, code: 'business', name: 'Business' }],
  },
  {
    id: 3,
    code: 'agri',
    name: 'AGRI',
    display_order: 3,
    categories: [{ id: 3, code: 'agriculture', name: 'Agriculture' }],
  },
]

function makeProgram(
  overrides: Partial<ProgramListItem> & Pick<ProgramListItem, 'id' | 'name'>,
): ProgramListItem {
  return {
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
    ...overrides,
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function page(items: ProgramListItem[], total = items.length): unknown {
  return { items, total, limit: 20, offset: 0 }
}

interface FetchOptions {
  groups?: () => Promise<Response>
  programs?: (groupCode: string) => Promise<Response>
}

function installFetch({ groups: groupsResponse, programs }: FetchOptions = {}) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/category-groups')) {
      return groupsResponse
        ? groupsResponse()
        : Promise.resolve(jsonResponse(groups))
    }
    const match = /group=([^&]+)/.exec(url)
    const code = match ? decodeURIComponent(match[1]) : ''
    return programs
      ? programs(code)
      : Promise.resolve(jsonResponse(page([])))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function sectionFor(title: string): HTMLElement {
  const heading = screen.getByRole('heading', { level: 2, name: title })
  const section = heading.closest('section')
  if (!section) {
    throw new Error(`No section found for ${title}`)
  }
  return section
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SchemesPage', () => {
  it('links back to the landing page', () => {
    installFetch()
    render(<SchemesPage />)

    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('links to the matching questionnaire', () => {
    installFetch()
    render(<SchemesPage />)

    expect(
      screen.getByRole('link', { name: MATCH_COPY.title }),
    ).toHaveAttribute('href', '/match')
  })

  it('renders the three sections in API display order', async () => {
    installFetch()
    render(<SchemesPage />)

    const headings = await screen.findAllByRole('heading', { level: 2 })

    expect(headings.map((heading) => heading.textContent)).toEqual([
      'STUDENT',
      'BUSINESS',
      'AGRI',
    ])
  })

  it('shows only the image, scheme name and localized Explore more link', async () => {
    installFetch({
      programs: (code) =>
        Promise.resolve(
          jsonResponse(
            code === 'student'
              ? page([
                  makeProgram({
                    id: 10,
                    name: 'PM-Vidyalaxmi',
                    state_code: 'KA',
                    summary: 'A loan scheme for students.',
                  }),
                ])
              : page([]),
          ),
        ),
    })
    render(<SchemesPage />)

    expect(await screen.findByText('PM-Vidyalaxmi')).toBeInTheDocument()
    const card = within(sectionFor('STUDENT'))
      .getByRole('heading', { level: 3, name: 'PM-Vidyalaxmi' })
      .closest('article')
    expect(card).not.toBeNull()
    const cardWithin = within(card as HTMLElement)

    const image = (card as HTMLElement).querySelector('img')
    expect(image).not.toBeNull()
    expect(image).toHaveAttribute('alt', '')
    expect(image?.getAttribute('src')).toContain('pm-vidyalaxmi')
    expect(
      Number(image?.getAttribute('width')) /
        Number(image?.getAttribute('height')),
    ).toBeCloseTo(3 / 4)
    expect(cardWithin.getByRole('link', { name: 'Explore more' }))
      .toHaveAttribute('href', '/schemes/pm-vidyalaxmi')

    expect(cardWithin.queryAllByRole('button')).toHaveLength(0)
    expect(cardWithin.queryByText('Education')).not.toBeInTheDocument()
    expect(cardWithin.queryByText('Central government'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('State: KA')).not.toBeInTheDocument()
    expect(cardWithin.queryByText('A loan scheme for students.'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByText('Draft · not verified'))
      .not.toBeInTheDocument()
    expect(cardWithin.queryByLabelText('Status: draft, not verified'))
      .not.toBeInTheDocument()
    for (const label of Object.values(MATCH_COPY.status)) {
      expect(cardWithin.queryByText(label), label).not.toBeInTheDocument()
    }
    expect(cardWithin.queryByText(/read more/i)).not.toBeInTheDocument()
  })

  it('renders nothing for absent optional fields', async () => {
    installFetch({
      programs: (code) =>
        Promise.resolve(
          jsonResponse(
            code === 'student'
              ? page([makeProgram({ id: 11, name: 'No Extras Scheme' })])
              : page([]),
          ),
        ),
    })
    render(<SchemesPage />)

    expect(await screen.findByText('No Extras Scheme')).toBeInTheDocument()
    expect(screen.queryByText(/^State:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/null|undefined/i)).not.toBeInTheDocument()
  })

  it('keeps the numeric route and hides API status for unmapped programs', async () => {
    installFetch({
      programs: (code) =>
        Promise.resolve(
          jsonResponse(
            code === 'student'
              ? page([
                  makeProgram({
                    id: 12,
                    name: 'Published Scheme',
                    status: 'published',
                  }),
                ])
              : page([]),
          ),
        ),
    })
    render(<SchemesPage />)

    expect(await screen.findByText('Published Scheme')).toBeInTheDocument()
    const card = within(sectionFor('STUDENT'))
      .getByRole('heading', { level: 3, name: 'Published Scheme' })
      .closest('article')
    expect(card).not.toBeNull()
    const cardWithin = within(card as HTMLElement)
    expect(cardWithin.getByRole('link', { name: 'Explore more' }))
      .toHaveAttribute('href', '/schemes/12')
    expect(cardWithin.queryByText('published')).not.toBeInTheDocument()
    expect(cardWithin.queryByLabelText('Status: published'))
      .not.toBeInTheDocument()
  })

  it('shows a loading state per section', async () => {
    installFetch({
      programs: () => new Promise<Response>(() => {}),
    })
    render(<SchemesPage />)

    expect(await screen.findAllByText('Loading schemes…')).toHaveLength(3)
  })

  it('shows an empty state instead of a blank section', async () => {
    installFetch()
    render(<SchemesPage />)

    expect(await screen.findAllByText('No schemes found')).toHaveLength(3)
  })

  it('shows an {error:...} message and keeps other sections working', async () => {
    installFetch({
      programs: (code) => {
        if (code === 'student') {
          return Promise.resolve(
            jsonResponse(
              {
                error: {
                  code: 'server_error',
                  message: 'Student data is unavailable.',
                  fields: { group_id: 1 },
                },
              },
              500,
            ),
          )
        }
        return Promise.resolve(
          jsonResponse(
            page([
              makeProgram({
                id: code === 'business' ? 20 : 30,
                name: code === 'business' ? 'Business Scheme' : 'Farm Scheme',
                category:
                  code === 'business'
                    ? { id: 2, code: 'business', name: 'Business' }
                    : { id: 3, code: 'agriculture', name: 'Agriculture' },
              }),
            ]),
          ),
        )
      },
    })
    render(<SchemesPage />)

    expect(
      await screen.findByText('Student data is unavailable.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Business Scheme')).toBeInTheDocument()
    expect(screen.getByText('Farm Scheme')).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('shows a {detail:...} message for framework errors', async () => {
    installFetch({
      programs: (code) =>
        code === 'business'
          ? Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
          : Promise.resolve(jsonResponse(page([]))),
    })
    render(<SchemesPage />)

    expect(await screen.findByText('Not Found')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('shows a readable message when the network fails', async () => {
    installFetch({
      programs: (code) =>
        code === 'student'
          ? Promise.reject(new TypeError('Failed to fetch'))
          : Promise.resolve(jsonResponse(page([]))),
    })
    render(<SchemesPage />)

    expect(
      await screen.findByText(
        'Could not reach the server. Check that the backend is running.',
      ),
    ).toBeInTheDocument()
  })

  it('refetches the failing section when Retry is clicked', async () => {
    let studentCalls = 0
    const fetchMock = installFetch({
      programs: (code) => {
        if (code !== 'student') {
          return Promise.resolve(jsonResponse(page([])))
        }
        studentCalls += 1
        if (studentCalls === 1) {
          return Promise.resolve(jsonResponse({ detail: 'Temporary' }, 503))
        }
        return Promise.resolve(
          jsonResponse(
            page([makeProgram({ id: 40, name: 'Recovered Scheme' })]),
          ),
        )
      },
    })
    const user = userEvent.setup()
    render(<SchemesPage />)

    expect(await screen.findByText('Temporary')).toBeInTheDocument()

    await user.click(within(sectionFor('STUDENT')).getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Recovered Scheme')).toBeInTheDocument()
    const studentRequests = fetchMock.mock.calls.filter(([input]) =>
      String(input).includes('group=student'),
    )
    expect(studentRequests).toHaveLength(2)
  })

  it('reports pagination when total exceeds the items shown', async () => {
    installFetch({
      programs: (code) =>
        Promise.resolve(
          code === 'student'
            ? jsonResponse(page([makeProgram({ id: 50, name: 'Only One' })], 5))
            : jsonResponse(page([])),
        ),
    })
    render(<SchemesPage />)

    expect(await screen.findByText('Showing 1 of 5')).toBeInTheDocument()
  })
})
