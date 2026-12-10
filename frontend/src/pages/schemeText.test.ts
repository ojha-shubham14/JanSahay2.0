import { describe, expect, it } from 'vitest'

import type { ProgramDetail } from '../api/types'
import { DICTIONARIES } from '../i18n/dictionary'
import { LANGUAGE_CODES } from '../i18n/types'

import {
  buildSchemeText,
  schemeTextFileName,
  type SchemeTextLabels,
} from './schemeText'

const labels: SchemeTextLabels = {
  summary: 'Summary',
  benefit: 'Benefit',
  authority: 'Implementing authority',
  rules: 'Recorded rules',
  sources: 'Sources',
}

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

describe('schemeTextFileName', () => {
  it('names the file after the scheme id', () => {
    expect(schemeTextFileName(5)).toBe('jansahay-scheme-5.txt')
    expect(schemeTextFileName(42)).toBe('jansahay-scheme-42.txt')
  })
})

describe('buildSchemeText', () => {
  it('starts with the scheme name and puts the draft notice near the top', () => {
    const text = buildSchemeText(
      makeDetail({ summary: 'A scholarship for students.' }),
      labels,
    )
    const lines = text.split('\n')

    expect(lines[0]).toBe('Test Scholarship')
    expect(lines[1]).toBe('Draft · not verified')
    expect(text.indexOf('Draft · not verified')).toBeLessThan(
      text.indexOf('Summary'),
    )
  })

  it('includes the loaded summary, benefit, authority, rules and sources', () => {
    const text = buildSchemeText(
      makeDetail({
        summary: 'A scholarship for students.',
        benefit_text: '₹50,000 per year',
        implementing_authority: 'Department of Education',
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
            title: 'News report',
            url: 'https://news.example.org/story',
            section: null,
            date_accessed: '2026-01-02',
          },
        ],
      }),
      labels,
    )

    expect(text).toContain('Summary\nA scholarship for students.')
    expect(text).toContain('Benefit\n₹50,000 per year')
    expect(text).toContain(
      'Implementing authority\nDepartment of Education',
    )
    expect(text).toContain('Recorded rules')
    expect(text).toContain('- Family income must be ₹2.5 lakh or less.')
    expect(text).toContain('- Government employees are excluded.')
    expect(text).toContain('Sources')
    expect(text).toContain('- Official page\n  https://example.gov.in/scheme')
    expect(text).toContain('- News report\n  https://news.example.org/story')
  })

  it('omits empty sections and never writes null or undefined', () => {
    const text = buildSchemeText(makeDetail(), labels)

    expect(text).toBe('Test Scholarship\nDraft · not verified\n')
    expect(text).not.toContain('Summary')
    expect(text).not.toContain('Benefit')
    expect(text).not.toContain('Implementing authority')
    expect(text).not.toContain('Recorded rules')
    expect(text).not.toContain('Sources')
    expect(text).not.toMatch(/null|undefined/)
  })

  it('skips rules and sources with empty text', () => {
    const text = buildSchemeText(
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
            description: '   ',
            source_section: null,
            verification_status: 'unverified',
          },
        ],
        sources: [
          {
            id: 1,
            source_level: 'N',
            title: '',
            url: '',
            section: null,
            date_accessed: '2026-01-02',
          },
        ],
      }),
      labels,
    )

    expect(text).not.toContain('Recorded rules')
    expect(text).not.toContain('Sources')
  })

  it.each(LANGUAGE_CODES)(
    'uses the %s text-file headings without forbidden wording',
    (code) => {
      const copy = DICTIONARIES[code].schemeDetail.textFile
      const text = buildSchemeText(
        makeDetail({
          summary: 'API summary.',
          benefit_text: 'API benefit.',
          implementing_authority: 'API authority.',
          eligibility_rules: [
            {
              id: 1,
              question_id: 1,
              operator: 'eq',
              value_json: true,
              is_mandatory: false,
              is_exclusion: false,
              applies_when_json: null,
              description: 'API rule.',
              source_section: null,
              verification_status: 'unverified',
            },
          ],
          sources: [
            {
              id: 1,
              source_level: 'N',
              title: 'API source',
              url: 'https://example.gov.in',
              section: null,
              date_accessed: '2026-01-02',
            },
          ],
        }),
        copy,
      )

      expect(text).toContain(copy.summary)
      expect(text).toContain(copy.benefit)
      expect(text).toContain(copy.authority)
      expect(text).toContain(copy.rules)
      expect(text).toContain(copy.sources)
      expect(text).toContain('API summary.')
      expect(text).toContain('API source')
    },
  )
})
