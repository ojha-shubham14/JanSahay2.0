import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { SchemeDetail } from '../data/schemeDetails'
import { getSchemeDetail } from '../data/schemeDetails'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'

import { SchemeGuide, SchemeSlugDetailPage } from './SchemeSlugDetailPage'

const pmVidyalaxmi = getSchemeDetail('pm-vidyalaxmi') as SchemeDetail

const customDetail: SchemeDetail = {
  name: 'Test Scheme',
  intro: 'Test intro.',
  benefits: ['Benefit one.'],
  eligibility: ['Eligibility one.'],
  exclusions: ['Exclusion one.'],
  documents: [{ title: 'Identity', items: ['Voter card'] }, 'Form'],
  applySteps: [{ title: 'Steps', steps: ['1. Do it.'] }],
  faqs: [{ q: 'Question?', a: ['Answer one.', 'Answer two.'] }],
  sources: [{ label: 'Source', url: 'https://example.gov.in' }],
  lastChecked: '2026-01-02',
}

function sectionFor(title: string): HTMLElement {
  const button = screen.getByRole('button', { name: title })
  const section = button.closest('section')
  if (section === null) {
    throw new Error(`No section found for ${title}`)
  }
  return section
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
})

describe('SchemeSlugDetailPage', () => {
  it('renders the guide section headings in the required order', () => {
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'PM-Vidyalaxmi' }),
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'What is this scheme?',
      'What you get',
      'Who can apply',
      'Documents needed',
      'How to apply',
      'FAQs',
      'Sources',
    ])
  })

  it('renders every section from the PM-Vidyalaxmi data', () => {
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    expect(screen.getByText(pmVidyalaxmi.intro)).toBeInTheDocument()
    for (const item of pmVidyalaxmi.benefits) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    for (const item of pmVidyalaxmi.eligibility) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    if (pmVidyalaxmi.colleges !== undefined) {
      expect(screen.getByText(pmVidyalaxmi.colleges)).toBeInTheDocument()
    }
    for (const item of pmVidyalaxmi.documents) {
      if (typeof item === 'string') {
        expect(screen.getByText(item)).toBeInTheDocument()
      } else {
        expect(screen.getByText(item.title)).toBeInTheDocument()
        for (const entry of item.items) {
          expect(screen.getByText(entry)).toBeInTheDocument()
        }
      }
    }
    for (const group of pmVidyalaxmi.applySteps) {
      expect(screen.getByText(group.title)).toBeInTheDocument()
      for (const step of group.steps) {
        expect(screen.getByText(step)).toBeInTheDocument()
      }
    }
    for (const faq of pmVidyalaxmi.faqs) {
      expect(screen.getByText(faq.q)).toBeInTheDocument()
      for (const answer of faq.a) {
        expect(screen.getByText(answer)).toBeInTheDocument()
      }
    }
    fireEvent.click(screen.getByRole('button', { name: 'Sources' }))
    for (const source of pmVidyalaxmi.sources) {
      const link = screen.getByRole('link', { name: source.label })
      expect(link).toHaveAttribute('href', source.url)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('rel')).toContain('noreferrer')
    }
    expect(
      screen.getByText(`Last checked: ${pmVidyalaxmi.lastChecked}`),
    ).toBeInTheDocument()
  })

  it('opens What is this scheme? by default and toggles the other sections', async () => {
    const user = userEvent.setup()
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    const about = screen.getByRole('button', { name: 'What is this scheme?' })
    expect(about).toHaveAttribute('aria-expanded', 'true')
    const aboutPanel = document.getElementById(
      about.getAttribute('aria-controls') ?? '',
    )
    expect(aboutPanel).not.toBeNull()
    expect(aboutPanel).not.toHaveAttribute('hidden')
    expect(within(aboutPanel as HTMLElement).getByText(pmVidyalaxmi.intro))
      .toBeVisible()

    const benefits = screen.getByRole('button', { name: 'What you get' })
    expect(benefits).toHaveAttribute('aria-expanded', 'false')
    const benefitsPanel = document.getElementById(
      benefits.getAttribute('aria-controls') ?? '',
    )
    expect(benefitsPanel).toHaveAttribute('hidden')

    await user.click(benefits)
    expect(benefits).toHaveAttribute('aria-expanded', 'true')
    expect(benefitsPanel).not.toHaveAttribute('hidden')
    expect(
      within(benefitsPanel as HTMLElement).getByText(pmVidyalaxmi.benefits[0]),
    ).toBeVisible()

    await user.click(benefits)
    expect(benefits).toHaveAttribute('aria-expanded', 'false')
    expect(benefitsPanel).toHaveAttribute('hidden')
  })

  it('places Which colleges are covered inside Who can apply after the eligibility bullets', async () => {
    const user = userEvent.setup()
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    const eligibilitySection = sectionFor('Who can apply')
    const eligibilityToggle = screen.getByRole('button', {
      name: 'Who can apply',
    })
    expect(eligibilityToggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(eligibilityToggle)

    const list = within(eligibilitySection).getByRole('list')
    const collegesHeading = within(eligibilitySection).getByRole('heading', {
      level: 3,
      name: 'Which colleges are covered',
    })
    expect(
      list.compareDocumentPosition(collegesHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    if (pmVidyalaxmi.colleges !== undefined) {
      expect(
        within(eligibilitySection).getByText(pmVidyalaxmi.colleges),
      ).toBeVisible()
    }
    expect(screen.queryByRole('button', { name: 'Who cannot apply' }))
      .not.toBeInTheDocument()
  })

  it('renders exclusions only when present and supports grouped documents and pointwise answers', () => {
    render(<SchemeGuide detail={customDetail} />)

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'What is this scheme?',
      'What you get',
      'Who can apply',
      'Who cannot apply',
      'Documents needed',
      'How to apply',
      'FAQs',
      'Sources',
    ])

    expect(screen.getByText('Exclusion one.')).toBeInTheDocument()
    const documentGroupTitle = screen.getByText('Identity')
    expect(documentGroupTitle.tagName).toBe('H3')
    expect(screen.getByText('Voter card')).toBeInTheDocument()
    expect(screen.getByText('Form')).toBeInTheDocument()
    expect(screen.getByText('Answer one.')).toBeInTheDocument()
    expect(screen.getByText('Answer two.')).toBeInTheDocument()
    expect(
      screen.getByText('Last checked: 2026-01-02'),
    ).toBeInTheDocument()
  })

  it('links back to all schemes and keeps detail prose English in every language', () => {
    window.sessionStorage.setItem('jansahay.lang', 'hi')
    render(
      <LanguageProvider>
        <SchemeSlugDetailPage slug="pm-vidyalaxmi" />
      </LanguageProvider>,
    )

    expect(
      screen.getByRole('link', { name: DICTIONARIES.hi.match.back }),
    ).toHaveAttribute('href', '/schemes')
    expect(
      screen.getByRole('heading', { level: 1, name: 'PM-Vidyalaxmi' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What is this scheme?' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(pmVidyalaxmi.intro)).toBeInTheDocument()
  })

  it('renders Details coming soon for a registered slug without content', () => {
    render(<SchemeSlugDetailPage slug="pm-kisan" />)

    expect(
      screen.getByRole('heading', { name: 'Details coming soon' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/schemes',
    )
    expect(
      screen.queryByRole('button', { name: 'What is this scheme?' }),
    ).not.toBeInTheDocument()
  })

  it.each(['not-a-real-scheme', 'pm-fasal-bima-yojana'] as const)(
    'renders Scheme not found for the unknown slug %s',
    (slug) => {
      render(<SchemeSlugDetailPage slug={slug} />)

      expect(
        screen.getByRole('heading', { name: 'Scheme not found' }),
      ).toBeInTheDocument()
      expect(
        screen.getByText('We could not find that scheme.'),
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
        'href',
        '/schemes',
      )
    },
  )
})
