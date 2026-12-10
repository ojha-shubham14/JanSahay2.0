import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ProgramDetail } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageContext } from '../i18n/languageContext'
import { LANGUAGE_CODES } from '../i18n/types'
import type { LanguageCode } from '../i18n/types'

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
    summary: 'A scholarship for students.',
    amount_min: null,
    amount_max: null,
    last_verified_on: null,
    purpose: null,
    benefit_text: '₹50,000 per year',
    interest_text: null,
    tenure_text: null,
    implementing_authority: 'Department of Education',
    application_window_text: null,
    scheme_version: null,
    created_at: '2026-01-01T00:00:00',
    updated_at: '2026-01-01T00:00:00',
    benefit_variants: [],
    sources: [
      {
        id: 1,
        source_level: 'O1',
        title: 'Official page',
        url: 'https://example.gov.in/scheme',
        section: 'Benefits',
        date_accessed: '2026-01-02',
      },
    ],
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
    ],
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

function renderDetail(
  code: LanguageCode,
  detail: ProgramDetail = makeDetail(),
) {
  stubFetch(() => Promise.resolve(jsonResponse(detail)))
  return render(
    <LanguageContext.Provider
      value={{
        language: code,
        hasLanguage: true,
        setLanguage: () => undefined,
        dict: DICTIONARIES[code],
      }}
    >
      <SchemeDetailPage programId={5} />
    </LanguageContext.Provider>,
  )
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('SchemeDetailPage PDF panel', () => {
  it('shows no PDF panel or download button before the scheme has loaded', () => {
    stubFetch(() => new Promise<Response>(() => {}))
    render(<SchemeDetailPage programId={5} />)

    expect(
      screen.queryByRole('heading', { name: 'Save this scheme as a PDF' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Save as PDF' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Download as text' }),
    ).not.toBeInTheDocument()
  })

  it('shows the PDF panel once the scheme has loaded', async () => {
    renderDetail('en')

    expect(
      await screen.findByRole('heading', {
        name: 'Save this scheme as a PDF',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Save as PDF' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Download as text' }),
    ).not.toBeInTheDocument()
  })

  it('asks the browser to print for Save as PDF', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const user = userEvent.setup()
    renderDetail('en')

    await user.click(await screen.findByRole('button', { name: 'Save as PDF' }))

    expect(print).toHaveBeenCalledTimes(1)
  })

  it.each(LANGUAGE_CODES)(
    'shows the panel heading and button in the %s language',
    async (code) => {
      renderDetail(code)

      expect(
        await screen.findByRole('heading', {
          name: DICTIONARIES[code].schemeDetail.pdfPanelHeading,
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', {
          name: DICTIONARIES[code].schemeDetail.savePdf,
        }),
      ).toBeInTheDocument()
    },
  )

  it('keeps the scheme name, draft notice and draft note visible', async () => {
    renderDetail('en')

    await screen.findByRole('heading', { level: 1, name: 'Test Scholarship' })
    expect(screen.getByText('Draft · not verified')).toBeInTheDocument()
  })
})
