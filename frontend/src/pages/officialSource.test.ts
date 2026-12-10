import { describe, expect, it } from 'vitest'

import type { ProgramSource } from '../api/types'

import { OFFICIAL_SOURCE_LEVEL, pickOfficialSource } from './officialSource'

function source(overrides: {
  id: number
  source_level: string
  url: string
}): ProgramSource {
  return {
    id: overrides.id,
    source_level: overrides.source_level,
    title: `Source ${overrides.id}`,
    url: overrides.url,
    section: null,
    date_accessed: '2026-01-02',
  }
}

describe('pickOfficialSource', () => {
  it('uses the O1 source-level constant', () => {
    expect(OFFICIAL_SOURCE_LEVEL).toBe('O1')
  })

  it('picks the first qualifying source when several qualify', () => {
    const picked = pickOfficialSource([
      source({ id: 1, source_level: 'O1', url: 'http://old.example.gov.in' }),
      source({ id: 2, source_level: 'N', url: 'https://news.example.org' }),
      source({
        id: 3,
        source_level: 'O1',
        url: 'https://first.example.gov.in',
      }),
      source({
        id: 4,
        source_level: 'O1',
        url: 'https://second.example.gov.in',
      }),
    ])

    expect(picked?.id).toBe(3)
    expect(picked?.url).toBe('https://first.example.gov.in')
  })

  it('returns undefined when no source is O1 and https', () => {
    expect(
      pickOfficialSource([
        source({ id: 1, source_level: 'O1', url: 'http://example.gov.in' }),
        source({ id: 2, source_level: 'O1', url: '' }),
        source({
          id: 3,
          source_level: 'O2',
          url: 'https://example.gov.in',
        }),
        source({
          id: 4,
          source_level: 'N',
          url: 'https://news.example.org',
        }),
      ]),
    ).toBeUndefined()
  })

  it('returns undefined for an empty list', () => {
    expect(pickOfficialSource([])).toBeUndefined()
  })
})
