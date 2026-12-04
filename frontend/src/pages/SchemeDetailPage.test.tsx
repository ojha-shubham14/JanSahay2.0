import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ProgramDetail } from '../api/types'
import { SchemeDetailPage } from './SchemeDetailPage'

function makeDetail(overrides: Partial<ProgramDetail> = {}): ProgramDetail {
  return {
    id: 5,
    name: 'Test Scholarship',
    abbreviation: 'TS',
    category: { id: 1, code: 'education', name: 'Education' },
    group: { id: 1, code: 'student', name: 'STUDENT' },
    govt_level: 'central',
    state_code: null,
    primary_type: 'scholarship',
    status: 'draft',
    operational_status: 'unclear',
    summary: null,
    amount_min: null,
    amount_max: null,
    last_verified_on: null,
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

function stubFetch(handler: () => Promise<Response>) {
  const fetchMock = vi.fn(() => handler())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('SchemeDetailPage', () => {
  it('shows a loading state', () => {
    stubFetch(() => new Promise<Response>(() => {}))
    render(<SchemeDetailPage programId={5} />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading scheme…')
    expect(
      screen.getByRole('link', { name: '← All schemes' }),
    ).toHaveAttribute('href', '/')
  })

  it('renders the scheme, draft badge, description and details', async () => {
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          makeDetail({
            state_code: 'KA',
            summary: 'A scholarship for students.',
            purpose: 'Help students pay fees.',
            implementing_authority: 'Department of Education',
            application_window_text: 'Applications close soon',
          }),
        ),
      ),
    )
    render(<SchemeDetailPage programId={5} />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Test Scholarship',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Draft · not verified')).toBeInTheDocument()
    expect(
      screen.getByLabelText('Status: draft, not verified'),
    ).toBeInTheDocument()
    expect(screen.getByText('A scholarship for students.')).toBeInTheDocument()
    expect(screen.getByText('Central government')).toBeInTheDocument()
    expect(screen.getByText('State: KA')).toBeInTheDocument()
    expect(screen.getByText('Help students pay fees.')).toBeInTheDocument()
    expect(screen.getByText('Department of Education')).toBeInTheDocument()
    expect(
      screen.queryByText('Applications close soon'),
    ).not.toBeInTheDocument()
    await waitFor(() =>
      expect(document.title).toBe('Test Scholarship'),
    )
    expect(window.scrollTo).toHaveBeenCalled()
  })

  it('omits sections whose API data is empty', async () => {
    stubFetch(() => Promise.resolve(jsonResponse(makeDetail())))
    const { container } = render(<SchemeDetailPage programId={5} />)

    await screen.findByRole('heading', { level: 1, name: 'Test Scholarship' })

    expect(
      screen.queryByRole('heading', { name: 'Details' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Benefit variants' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Sources' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Eligibility rules' }),
    ).not.toBeInTheDocument()
    expect(container.textContent).not.toMatch(/null|undefined/)
  })

  it('renders JSON conditions safely, including nested values', async () => {
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          makeDetail({
            benefit_variants: [
              {
                id: 1,
                label: 'Urban students',
                amount_text: '₹50,000 per year',
                conditions_json: {
                  region: ['urban', 'rural'],
                  income_band: { max: 250000, verified: true },
                  is_bpl: false,
                  score: 12,
                },
              },
            ],
          }),
        ),
      ),
    )
    const { container } = render(<SchemeDetailPage programId={5} />)

    await screen.findByRole('heading', { name: 'Benefit variants' })

    expect(container.textContent).toContain('Urban students')
    expect(container.textContent).toContain('region: urban, rural')
    expect(container.textContent).toContain(
      'income_band: max: 250000, verified: true',
    )
    expect(container.textContent).toContain('is_bpl: false')
    expect(container.textContent).toContain('score: 12')
    expect(container.textContent).not.toContain('[object Object]')
  })

  it('links only http(s) sources and shows the rest as plain text', async () => {
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          makeDetail({
            sources: [
              {
                id: 1,
                source_level: 'O1',
                title: 'Official page',
                url: 'https://example.gov.in/scheme',
                section: 'Benefits',
                date_accessed: '2026-01-02',
              },
              {
                id: 2,
                source_level: 'N',
                title: 'Unsafe notice',
                url: 'javascript:alert(1)',
                section: null,
                date_accessed: '2026-01-02',
              },
            ],
          }),
        ),
      ),
    )
    render(<SchemeDetailPage programId={5} />)

    const link = await screen.findByRole('link', { name: 'Official page' })
    expect(link).toHaveAttribute('href', 'https://example.gov.in/scheme')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(
      screen.queryByRole('link', { name: 'Unsafe notice' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Unsafe notice')).toBeInTheDocument()
  })

  it('shows rules as readable text with the informational note and tags', async () => {
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          makeDetail({
            eligibility_rules: [
              {
                id: 1,
                question_id: 1,
                operator: 'lte',
                value_json: 250000,
                is_mandatory: true,
                is_exclusion: false,
                applies_when_json: null,
                description: 'Family income must be ₹2.5 lakh or less.',
                source_section: 'Eligibility',
                verification_status: 'unverified',
              },
              {
                id: 2,
                question_id: 2,
                operator: 'eq',
                value_json: true,
                is_mandatory: false,
                is_exclusion: true,
                applies_when_json: null,
                description: 'Government employees are excluded.',
                source_section: null,
                verification_status: 'unverified',
              },
            ],
          }),
        ),
      ),
    )
    render(<SchemeDetailPage programId={5} />)

    expect(
      await screen.findByText(
        'Family income must be ₹2.5 lakh or less.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Informational, not an eligibility check.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Mandatory')).toBeInTheDocument()
    expect(screen.getByText('Exclusion')).toBeInTheDocument()
  })

  it('shows a not-found state for a 404 without a Retry loop', async () => {
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          {
            error: {
              code: 'program_not_found',
              message: 'Program 5 was not found.',
              fields: { program_id: 5 },
            },
          },
          404,
        ),
      ),
    )
    render(<SchemeDetailPage programId={5} />)

    expect(
      await screen.findByRole('heading', { name: 'Scheme not found' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument()
  })

  it('shows a generic error and recovers on Retry', async () => {
    let attempts = 0
    const fetchMock = stubFetch(() => {
      attempts += 1
      if (attempts === 1) {
        return Promise.resolve(
          jsonResponse(
            { error: { message: 'The database is unavailable.' } },
            500,
          ),
        )
      }
      return Promise.resolve(jsonResponse(makeDetail()))
    })
    const user = userEvent.setup()
    render(<SchemeDetailPage programId={5} />)

    expect(
      await screen.findByText('The database is unavailable.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Test Scholarship',
      }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('treats an invalid id as not found without calling the API', () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(jsonResponse(makeDetail())),
    )
    render(<SchemeDetailPage programId={null} />)

    expect(
      screen.getByRole('heading', { name: 'Scheme not found' }),
    ).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
