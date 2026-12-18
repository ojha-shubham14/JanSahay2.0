import { useId, useState, type ReactNode } from 'react'

import { Link } from '../components/Link'
import { getSchemeDetail } from '../data/schemeDetails'
import type { SchemeDetail, SchemeDocument } from '../data/schemeDetails'
import { SCHEME_IMAGES } from '../data/schemeImages'
import { useLanguageOrDefault } from '../i18n/languageContext'

const REGISTERED_SLUGS = new Set(Object.keys(SCHEME_IMAGES))

interface GuideSectionProps {
  id: string
  title: string
  open: boolean
  onToggle: () => void
  children: ReactNode
}

function GuideSection({
  id,
  title,
  open,
  onToggle,
  children,
}: GuideSectionProps) {
  const panelId = `scheme-guide-panel-${id}`

  return (
    <section className="scheme-guide__section">
      <h2 className="scheme-guide__heading">
        <button
          type="button"
          className="scheme-guide__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          {title}
        </button>
      </h2>
      <div id={panelId} className="scheme-guide__panel" hidden={!open}>
        {children}
      </div>
    </section>
  )
}

function ItemList({ items }: { items: readonly string[] }) {
  return (
    <ul className="scheme-guide__list">
      {items.map((item, index) => (
        <li key={`${index}-${item}`}>{item}</li>
      ))}
    </ul>
  )
}

function DocumentItems({ documents }: { documents: readonly SchemeDocument[] }) {
  const plain = documents.filter(
    (entry): entry is string => typeof entry === 'string',
  )
  const groups = documents.filter(
    (entry): entry is Exclude<SchemeDocument, string> =>
      typeof entry !== 'string',
  )

  return (
    <>
      {plain.length > 0 && <ItemList items={plain} />}
      {groups.map((group, index) => (
        <div key={`${index}-${group.title}`} className="scheme-guide__group">
          <h3>{group.title}</h3>
          <ItemList items={group.items} />
        </div>
      ))}
    </>
  )
}

export function SchemeGuide({ detail }: { detail: SchemeDetail }) {
  const idPrefix = useId()
  const [openId, setOpenId] = useState<string | null>('about')

  const sectionId = (name: string) => `${idPrefix}-${name}`
  const toggle = (name: string) => {
    setOpenId((current) => (current === name ? null : name))
  }

  return (
    <div className="scheme-guide">
      <header className="scheme-guide__header">
        <h1 className="scheme-guide__title">{detail.name}</h1>
      </header>

      <div className="scheme-guide__sections">
        <GuideSection
          id={sectionId('about')}
          title="What is this scheme?"
          open={openId === 'about'}
          onToggle={() => toggle('about')}
        >
          <p className="scheme-guide__prose">{detail.intro}</p>
        </GuideSection>

        <GuideSection
          id={sectionId('benefits')}
          title="What you get"
          open={openId === 'benefits'}
          onToggle={() => toggle('benefits')}
        >
          <ItemList items={detail.benefits} />
        </GuideSection>

        <GuideSection
          id={sectionId('eligibility')}
          title="Who can apply"
          open={openId === 'eligibility'}
          onToggle={() => toggle('eligibility')}
        >
          <ItemList items={detail.eligibility} />
          {detail.colleges !== undefined && (
            <div className="scheme-guide__group">
              <h3>Which colleges are covered</h3>
              <p className="scheme-guide__prose">{detail.colleges}</p>
            </div>
          )}
        </GuideSection>

        {detail.exclusions !== undefined && detail.exclusions.length > 0 && (
          <GuideSection
            id={sectionId('exclusions')}
            title="Who cannot apply"
            open={openId === 'exclusions'}
            onToggle={() => toggle('exclusions')}
          >
            <ItemList items={detail.exclusions} />
          </GuideSection>
        )}

        <GuideSection
          id={sectionId('documents')}
          title="Documents needed"
          open={openId === 'documents'}
          onToggle={() => toggle('documents')}
        >
          <DocumentItems documents={detail.documents} />
        </GuideSection>

        <GuideSection
          id={sectionId('apply')}
          title="How to apply"
          open={openId === 'apply'}
          onToggle={() => toggle('apply')}
        >
          {detail.applySteps.map((group, index) => (
            <div key={`${index}-${group.title}`} className="scheme-guide__group">
              <h3>{group.title}</h3>
              <ItemList items={group.steps} />
            </div>
          ))}
        </GuideSection>

        <GuideSection
          id={sectionId('faqs')}
          title="FAQs"
          open={openId === 'faqs'}
          onToggle={() => toggle('faqs')}
        >
          <div className="scheme-guide__faqs">
            {detail.faqs.map((faq, index) => (
              <div key={`${index}-${faq.q}`} className="scheme-guide__faq">
                <h3>{faq.q}</h3>
                <ItemList items={faq.a} />
              </div>
            ))}
          </div>
        </GuideSection>

        <GuideSection
          id={sectionId('sources')}
          title="Sources"
          open={openId === 'sources'}
          onToggle={() => toggle('sources')}
        >
          <ul className="scheme-guide__sources">
            {detail.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="scheme-guide__last-checked">
            Last checked: {detail.lastChecked}
          </p>
        </GuideSection>
      </div>
    </div>
  )
}

export function SchemeSlugDetailPage({ slug }: { slug: string }) {
  const { dict } = useLanguageOrDefault()
  const detail = getSchemeDetail(slug)

  if (detail !== undefined) {
    return (
      <div className="scheme-detail">
        <Link to="/schemes" className="back-link">
          {dict.match.back}
        </Link>
        <SchemeGuide detail={detail} />
      </div>
    )
  }

  if (REGISTERED_SLUGS.has(slug)) {
    return (
      <div className="scheme-detail">
        <Link to="/schemes" className="back-link">
          {dict.match.back}
        </Link>
        <h1 className="scheme-guide__title">Details coming soon</h1>
      </div>
    )
  }

  return (
    <div className="scheme-detail">
      <Link to="/schemes" className="back-link">
        {dict.match.back}
      </Link>
      <div className="not-found">
        <h1>Scheme not found</h1>
        <p>We could not find that scheme.</p>
      </div>
    </div>
  )
}
