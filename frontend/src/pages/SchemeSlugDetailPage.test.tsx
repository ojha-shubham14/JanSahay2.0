import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { SchemeDetail } from '../data/schemeDetails'
import { getSchemeDetail } from '../data/schemeDetails'
import { DICTIONARIES } from '../i18n/dictionary'
import { LanguageProvider } from '../i18n/LanguageProvider'

import {
  SchemeGuide,
  SchemePrintGuide,
  SchemeSlugDetailPage,
} from './SchemeSlugDetailPage'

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

function guideSections(): HTMLElement {
  const sections = document.querySelector<HTMLElement>('.scheme-guide__sections')
  if (sections === null) {
    throw new Error('Guide sections not found')
  }
  return sections
}

function guide(): HTMLElement {
  const element = document.querySelector<HTMLElement>('.scheme-guide')
  if (element === null) {
    throw new Error('Guide not found')
  }
  return element
}

function printBlock(): HTMLElement {
  const element = document.querySelector<HTMLElement>('.scheme-print')
  if (element === null) {
    throw new Error('Print block not found')
  }
  return element
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  vi.restoreAllMocks()
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
})

describe('SchemeSlugDetailPage', () => {
  it('renders the guide section headings in the required order', () => {
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    expect(
      within(guide()).getByRole('heading', {
        level: 1,
        name: 'PM-Vidyalaxmi',
      }),
    ).toBeInTheDocument()
    expect(
      within(guideSections())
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
    const guideSectionsView = within(guideSections())

    expect(guideSectionsView.getByText(pmVidyalaxmi.intro)).toBeInTheDocument()
    for (const item of pmVidyalaxmi.benefits) {
      expect(guideSectionsView.getByText(item)).toBeInTheDocument()
    }
    for (const item of pmVidyalaxmi.eligibility) {
      expect(guideSectionsView.getByText(item)).toBeInTheDocument()
    }
    if (pmVidyalaxmi.colleges !== undefined) {
      expect(
        guideSectionsView.getByText(pmVidyalaxmi.colleges),
      ).toBeInTheDocument()
    }
    for (const item of pmVidyalaxmi.documents) {
      if (typeof item === 'string') {
        expect(guideSectionsView.getByText(item)).toBeInTheDocument()
      } else {
        expect(guideSectionsView.getByText(item.title)).toBeInTheDocument()
        for (const entry of item.items) {
          expect(guideSectionsView.getByText(entry)).toBeInTheDocument()
        }
      }
    }
    for (const group of pmVidyalaxmi.applySteps) {
      expect(guideSectionsView.getByText(group.title)).toBeInTheDocument()
      for (const step of group.steps) {
        expect(guideSectionsView.getByText(step)).toBeInTheDocument()
      }
    }
    for (const faq of pmVidyalaxmi.faqs) {
      expect(guideSectionsView.getByText(faq.q)).toBeInTheDocument()
      for (const answer of faq.a) {
        expect(guideSectionsView.getByText(answer)).toBeInTheDocument()
      }
    }
    fireEvent.click(screen.getByRole('button', { name: 'Sources' }))
    for (const source of pmVidyalaxmi.sources) {
      const link = guideSectionsView.getByRole('link', { name: source.label })
      expect(link).toHaveAttribute('href', source.url)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('rel')).toContain('noreferrer')
    }
    expect(
      guideSectionsView.getByText(`Last checked: ${pmVidyalaxmi.lastChecked}`),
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
      within(guide()).getByRole('heading', {
        level: 1,
        name: 'PM-Vidyalaxmi',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What is this scheme?' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(pmVidyalaxmi.intro)).toBeInTheDocument()
  })

  it('shows Download PDF only with detail data and asks the browser to print', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    const button = screen.getByRole('button', { name: 'Download PDF' })
    await user.click(button)

    expect(print).toHaveBeenCalledTimes(1)
  })

  it.each(['krishi-bhagya', 'not-a-real-scheme'] as const)(
    'hides Download PDF and the print block when %s has no detail data',
    (slug) => {
      render(<SchemeSlugDetailPage slug={slug} />)

      expect(
        screen.queryByRole('button', { name: 'Download PDF' }),
      ).not.toBeInTheDocument()
      expect(document.querySelector('.scheme-print')).toBeNull()
    },
  )

  it('prints only eligibility, documents, the inPdf apply groups and the footer', () => {
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)
    const print = within(printBlock())

    expect(
      print.getByRole('heading', { level: 1, name: 'PM-Vidyalaxmi' }),
    ).toBeInTheDocument()
    expect(
      print.getByRole('heading', { level: 2, name: 'Eligibility' }),
    ).toBeInTheDocument()
    expect(
      print.getByRole('heading', { level: 2, name: 'Documents needed' }),
    ).toBeInTheDocument()
    expect(
      print.getByRole('heading', { level: 2, name: 'How to apply' }),
    ).toBeInTheDocument()

    for (const item of pmVidyalaxmi.eligibility) {
      expect(print.getByText(item)).toBeInTheDocument()
    }
    if (pmVidyalaxmi.colleges !== undefined) {
      expect(print.queryByText(pmVidyalaxmi.colleges)).not.toBeInTheDocument()
    }
    for (const item of pmVidyalaxmi.documents) {
      if (typeof item === 'string') {
        expect(print.getByText(item)).toBeInTheDocument()
      } else {
        expect(print.getByText(item.title)).toBeInTheDocument()
        for (const entry of item.items) {
          expect(print.getByText(entry)).toBeInTheDocument()
        }
      }
    }

    const printedGroups = pmVidyalaxmi.applySteps.filter(
      (group) => group.inPdf === true,
    )
    expect(printedGroups.map((group) => group.title)).toEqual([
      'Register',
      'Apply for the loan',
    ])
    for (const group of printedGroups) {
      expect(
        print.getByRole('heading', { level: 3, name: group.title }),
      ).toBeInTheDocument()
      for (const step of group.steps) {
        expect(print.getByText(step)).toBeInTheDocument()
      }
    }
    for (const group of pmVidyalaxmi.applySteps.filter(
      (group) => group.inPdf !== true,
    )) {
      expect(print.queryByText(group.title)).not.toBeInTheDocument()
      for (const step of group.steps) {
        expect(print.queryByText(step)).not.toBeInTheDocument()
      }
    }

    expect(print.queryByText(pmVidyalaxmi.intro)).not.toBeInTheDocument()
    for (const benefit of pmVidyalaxmi.benefits) {
      expect(print.queryByText(benefit)).not.toBeInTheDocument()
    }
    for (const faq of pmVidyalaxmi.faqs) {
      expect(print.queryByText(faq.q)).not.toBeInTheDocument()
    }
    for (const source of pmVidyalaxmi.sources) {
      expect(print.queryByText(source.label)).not.toBeInTheDocument()
    }
    for (const heading of [
      'What is this scheme?',
      'What you get',
      'Who can apply',
      'FAQs',
      'Sources',
    ]) {
      expect(print.queryByText(heading)).not.toBeInTheDocument()
    }

    expect(
      print.getByText(pmVidyalaxmi.sources[0]?.url ?? ''),
    ).toBeInTheDocument()
    for (const source of pmVidyalaxmi.sources.slice(1)) {
      expect(print.queryByText(source.url)).not.toBeInTheDocument()
    }
    expect(
      print.getByText(`Last checked: ${pmVidyalaxmi.lastChecked}`),
    ).toBeInTheDocument()
    expect(print.getByText('Full details on the portal')).toBeInTheDocument()
  })

  it('keeps the print block complete regardless of the open accordion panel', async () => {
    const user = userEvent.setup()
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    await user.click(screen.getByRole('button', { name: 'FAQs' }))

    const print = within(printBlock())
    expect(
      print.getByRole('heading', { level: 2, name: 'Eligibility' }),
    ).toBeInTheDocument()
    expect(print.getByText(pmVidyalaxmi.eligibility[0])).toBeInTheDocument()
    expect(
      print.getByText(pmVidyalaxmi.documents[0] as string),
    ).toBeInTheDocument()
    const register = pmVidyalaxmi.applySteps[0]
    if (register === undefined) {
      throw new Error('Register step group missing')
    }
    expect(print.getByText(register.steps[0])).toBeInTheDocument()
  })

  it('renders grouped documents and only inPdf apply groups in the print block', () => {
    const detail: SchemeDetail = {
      ...customDetail,
      applySteps: [
        { title: 'Printed group', steps: ['1. Printed step.'], inPdf: true },
        {
          title: 'Explicitly excluded',
          steps: ['1. Excluded step.'],
          inPdf: false,
        },
        { title: 'Unmarked group', steps: ['1. Unmarked step.'] },
      ],
      sources: [
        { label: 'First source', url: 'https://example.gov.in' },
        { label: 'Second source', url: 'https://second.example.gov.in' },
      ],
    }

    render(<SchemePrintGuide detail={detail} />)
    const print = within(printBlock())

    expect(
      print.getByRole('heading', { level: 1, name: 'Test Scheme' }),
    ).toBeInTheDocument()
    expect(print.getByText('Eligibility one.')).toBeInTheDocument()
    expect(print.getByText('Identity')).toBeInTheDocument()
    expect(print.getByText('Voter card')).toBeInTheDocument()
    expect(print.getByText('Form')).toBeInTheDocument()
    expect(
      print.getByRole('heading', { level: 3, name: 'Printed group' }),
    ).toBeInTheDocument()
    expect(print.getByText('1. Printed step.')).toBeInTheDocument()

    expect(print.queryByText('Explicitly excluded')).not.toBeInTheDocument()
    expect(print.queryByText('1. Excluded step.')).not.toBeInTheDocument()
    expect(print.queryByText('Unmarked group')).not.toBeInTheDocument()
    expect(print.queryByText('1. Unmarked step.')).not.toBeInTheDocument()
    expect(print.queryByText('Test intro.')).not.toBeInTheDocument()
    expect(print.queryByText('Benefit one.')).not.toBeInTheDocument()
    expect(print.queryByText('Exclusion one.')).not.toBeInTheDocument()
    expect(print.queryByText('Question?')).not.toBeInTheDocument()

    expect(print.getByText('https://example.gov.in')).toBeInTheDocument()
    expect(
      print.queryByText('https://second.example.gov.in'),
    ).not.toBeInTheDocument()
    expect(print.getByText('Last checked: 2026-01-02')).toBeInTheDocument()
    expect(print.getByText('Full details on the portal')).toBeInTheDocument()
  })

  it('shows the bank finder inside How to apply for PM-Vidyalaxmi', async () => {
    const user = userEvent.setup()
    render(<SchemeSlugDetailPage slug="pm-vidyalaxmi" />)

    await user.click(screen.getByRole('button', { name: 'How to apply' }))
    const applySection = sectionFor('How to apply')

    expect(
      within(applySection).getByRole('heading', {
        level: 3,
        name: 'Find a participating bank branch near you',
      }),
    ).toBeVisible()
    expect(
      within(applySection).getByRole('button', {
        name: 'Find a bank near you',
      }),
    ).toBeVisible()
  })

  it('does not show the bank finder for other schemes or custom details', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <SchemeSlugDetailPage slug="pm-mudra-yojana" />,
    )

    await user.click(screen.getByRole('button', { name: 'How to apply' }))
    expect(
      screen.queryByRole('button', { name: 'Find a bank near you' }),
    ).not.toBeInTheDocument()
    unmount()

    render(<SchemeGuide detail={customDetail} />)
    expect(
      screen.queryByRole('button', { name: 'Find a bank near you' }),
    ).not.toBeInTheDocument()
  })

  it('renders Details coming soon for a registered slug without content', () => {
    render(<SchemeSlugDetailPage slug="krishi-bhagya" />)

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
