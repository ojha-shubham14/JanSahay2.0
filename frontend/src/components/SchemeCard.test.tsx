import { render, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { ProgramListItem } from '../api/types'
import { FALLBACK_SCHEME_IMAGE } from '../data/schemeImages'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'

import { SchemeCard } from './SchemeCard'

function makeProgram(
  overrides: Partial<ProgramListItem> = {},
): ProgramListItem {
  return {
    id: 10,
    name: 'PM-Vidyalaxmi',
    abbreviation: null,
    category: { id: 1, code: 'education', name: 'Education' },
    group: { id: 1, code: 'student', name: 'STUDENT' },
    govt_level: 'central',
    state_code: 'KA',
    primary_type: 'loan',
    status: 'draft',
    operational_status: 'unclear',
    summary: 'A loan scheme for students.',
    amount_min: null,
    amount_max: null,
    last_verified_on: null,
    ...overrides,
  }
}

afterEach(() => {
  window.sessionStorage.clear()
})

describe('SchemeCard', () => {
  it('shows only the image, scheme name and Explore more link', () => {
    const { container } = render(<SchemeCard program={makeProgram()} />)
    const card = within(container)

    const image = container.querySelector('img')
    expect(image).not.toBeNull()
    expect(image).toHaveAttribute('alt', '')
    expect(image?.getAttribute('src')).toContain('pm-vidyalaxmi')
    expect(
      Number(image?.getAttribute('width')) /
        Number(image?.getAttribute('height')),
    ).toBeCloseTo(3 / 4)

    expect(
      card.getByRole('heading', { level: 3, name: 'PM-Vidyalaxmi' }),
    ).toBeInTheDocument()

    const links = card.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName('Explore more')
    expect(links[0]).toHaveAttribute('href', '/schemes/pm-vidyalaxmi')

    expect(card.queryAllByRole('button')).toHaveLength(0)
    expect(card.queryByText('Education')).not.toBeInTheDocument()
    expect(card.queryByText('Central government')).not.toBeInTheDocument()
    expect(card.queryByText('State: KA')).not.toBeInTheDocument()
    expect(
      card.queryByText('A loan scheme for students.'),
    ).not.toBeInTheDocument()
    expect(card.queryByText('Draft · not verified')).not.toBeInTheDocument()
    for (const label of Object.values(DICTIONARIES.en.match.status)) {
      expect(card.queryByText(label), label).not.toBeInTheDocument()
    }
    expect(card.queryByText(/read more/i)).not.toBeInTheDocument()
    expect(card.queryByText(/show less/i)).not.toBeInTheDocument()
  })

  it('links PMFBY to its slug guide while keeping the placeholder image', () => {
    const { container } = render(
      <SchemeCard program={makeProgram({ id: 7, name: 'PMFBY' })} />,
    )
    const card = within(container)

    expect(card.getByRole('link', { name: 'Explore more' })).toHaveAttribute(
      'href',
      '/schemes/pmfby',
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      FALLBACK_SCHEME_IMAGE,
    )
  })

  it('falls back to the numeric route and placeholder image when a scheme has no slug', () => {
    const { container } = render(
      <SchemeCard
        program={makeProgram({
          id: 8,
          name: 'Top Class Education Scheme for SC Students',
        })}
      />,
    )
    const card = within(container)

    expect(card.getByRole('link', { name: 'Explore more' })).toHaveAttribute(
      'href',
      '/schemes/8',
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      FALLBACK_SCHEME_IMAGE,
    )
  })

  it('translates Explore more while keeping the scheme name in English', () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    const { container } = render(
      <LanguageProvider>
        <SchemeCard program={makeProgram()} />
      </LanguageProvider>,
    )
    const card = within(container)

    expect(
      card.getByRole('link', { name: DICTIONARIES.hi.match.exploreMore }),
    ).toHaveAttribute('href', '/schemes/pm-vidyalaxmi')
    expect(card.getByRole('heading', { level: 3, name: 'PM-Vidyalaxmi' }))
      .toBeInTheDocument()
    for (const label of Object.values(DICTIONARIES.hi.match.status)) {
      expect(card.queryByText(label), label).not.toBeInTheDocument()
    }
  })
})
