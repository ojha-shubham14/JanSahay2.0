import { useEffect, useState } from 'react'

import { ApiRequestError, getProgram, toErrorMessage } from '../api/client'
import type {
  BenefitVariant,
  EligibilityRule,
  ProgramDetail,
  ProgramSource,
} from '../api/types'
import { Link } from '../components/Link'
import { StatusBadge } from '../components/StatusBadge'
import { useLanguageOrDefault } from '../i18n/languageContext'

import { pickOfficialSource } from './officialSource'
import { buildSchemeText, schemeTextFileName } from './schemeText'

interface SchemeDetailPageProps {
  /** null means the id in the URL was not a usable integer. */
  programId: number | null
}

type DetailState =
  | { status: 'loading' }
  | { status: 'ready'; program: ProgramDetail }
  | { status: 'not_found' }
  | { status: 'error'; message: string }

function humanise(value: string): string {
  if (value === '') {
    return value
  }
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function formatJsonValue(value: unknown): string {
  if (value === null) {
    return 'null'
  }
  if (typeof value === 'string') {
    return value
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  if (Array.isArray(value)) {
    return value.map(formatJsonValue).join(', ')
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) {
      return '{}'
    }
    return entries
      .map(([key, entry]) => `${key}: ${formatJsonValue(entry)}`)
      .join(', ')
  }
  return String(value)
}

function isHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

function BenefitVariants({ variants }: { variants: BenefitVariant[] }) {
  if (variants.length === 0) {
    return null
  }
  return (
    <section className="scheme-detail__section">
      <h2>Benefit variants</h2>
      <ul className="variant-list">
        {variants.map((variant) => {
          const conditions =
            variant.conditions_json === null
              ? []
              : Object.entries(variant.conditions_json)
          return (
            <li key={variant.id} className="variant card-3d">
              <h3 className="variant__label">{variant.label}</h3>
              {variant.amount_text !== null && (
                <p className="variant__amount">{variant.amount_text}</p>
              )}
              {conditions.length > 0 && (
                <ul className="conditions">
                  {conditions.map(([key, value]) => (
                    <li key={key}>
                      <span className="conditions__key">{key}</span>:{' '}
                      {formatJsonValue(value)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Sources({
  sources,
  programName,
}: {
  sources: ProgramSource[]
  programName: string
}) {
  const { dict } = useLanguageOrDefault()
  if (sources.length === 0) {
    return null
  }
  const officialSource = pickOfficialSource(sources)
  const officialName = dict.schemeDetail.officialSourceLabel.replace(
    '{scheme}',
    programName,
  )
  return (
    <section className="scheme-detail__section">
      <h2>Sources</h2>
      {officialSource !== undefined && (
        <p className="scheme-detail__official-source">
          <a
            className="button scheme-detail__official-source-link"
            href={officialSource.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={officialName}
          >
            {dict.schemeDetail.officialSource}
          </a>
        </p>
      )}
      <ul className="source-list">
        {sources.map((source) => (
          <li key={source.id}>
            {isHttpUrl(source.url) ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.title}
              </a>
            ) : (
              <span>{source.title}</span>
            )}
            {source.section !== null && (
              <span className="muted"> — {source.section}</span>
            )}
            <span className="muted"> (accessed {source.date_accessed})</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Rules({ rules }: { rules: EligibilityRule[] }) {
  if (rules.length === 0) {
    return null
  }
  return (
    <section className="scheme-detail__section">
      <h2>Eligibility rules</h2>
      <p className="scheme-detail__note">
        Informational, not an eligibility check.
      </p>
      <ul className="rule-list">
        {rules.map((rule) => (
          <li key={rule.id} className="rule">
            <p className="rule__description">{rule.description}</p>
            {(rule.is_mandatory || rule.is_exclusion) && (
              <p className="rule__tags">
                {rule.is_mandatory && <span className="tag">Mandatory</span>}
                {rule.is_exclusion && (
                  <span className="tag tag--exclusion">Exclusion</span>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function ProgramFacts({ program }: { program: ProgramDetail }) {
  const details: Array<[string, string | null]> = [
    ['Purpose', program.purpose],
    ['Benefit', program.benefit_text],
    ['Interest', program.interest_text],
    ['Tenure', program.tenure_text],
    ['Implementing authority', program.implementing_authority],
  ]
  const present = details.filter(
    (entry): entry is [string, string] =>
      entry[1] !== null && entry[1] !== '',
  )

  return (
    <>
      <header className="scheme-detail__header">
        <h1 className="scheme-detail__title">{program.name}</h1>
        <StatusBadge status={program.status} />
        <p className="scheme-detail__meta">
          <span>{program.category.name}</span>
          <span aria-hidden="true"> · </span>
          <span>{humanise(program.govt_level)} government</span>
          {program.state_code !== null && (
            <>
              <span aria-hidden="true"> · </span>
              <span>State: {program.state_code}</span>
            </>
          )}
        </p>
        {program.summary !== null && program.summary !== '' && (
          <p className="scheme-detail__summary">{program.summary}</p>
        )}
      </header>

      {present.length > 0 && (
        <section className="scheme-detail__section">
          <h2>Details</h2>
          <dl className="detail-list">
            {present.map(([label, value]) => (
              <div key={label} className="detail-list__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <BenefitVariants variants={program.benefit_variants} />
      <Sources
        sources={program.sources}
        programName={program.name}
      />
      <Rules rules={program.eligibility_rules} />
    </>
  )
}

function SchemeActions({ program }: { program: ProgramDetail }) {
  const { dict } = useLanguageOrDefault()

  function handleDownloadText() {
    const text = buildSchemeText(program, dict.schemeDetail.textFile)
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    try {
      const link = document.createElement('a')
      link.href = url
      link.download = schemeTextFileName(program.id)
      link.click()
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="scheme-actions">
      <button type="button" className="button" onClick={handleDownloadText}>
        {dict.schemeDetail.downloadText}
      </button>
      <button
        type="button"
        className="button"
        onClick={() => {
          window.print()
        }}
      >
        {dict.schemeDetail.savePdf}
      </button>
    </div>
  )
}

export function SchemeDetailPage({ programId }: SchemeDetailPageProps) {
  const [state, setState] = useState<DetailState>(() =>
    programId === null ? { status: 'not_found' } : { status: 'loading' },
  )
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (programId === null) {
      return
    }
    const controller = new AbortController()
    let isCurrent = true

    getProgram(programId, controller.signal)
      .then((program) => {
        if (isCurrent) {
          setState({ status: 'ready', program })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent || controller.signal.aborted) {
          return
        }
        if (error instanceof ApiRequestError && error.status === 404) {
          setState({ status: 'not_found' })
          return
        }
        setState({ status: 'error', message: toErrorMessage(error) })
      })

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [programId, reloadToken])

  const title = state.status === 'ready' ? state.program.name : null

  useEffect(() => {
    if (title === null) {
      return
    }
    const previousTitle = document.title
    document.title = title
    return () => {
      document.title = previousTitle
    }
  }, [title])

  function handleRetry() {
    setState({ status: 'loading' })
    setReloadToken((token) => token + 1)
  }

  return (
    <div className="scheme-detail">
      <Link to="/" className="back-link">
        ← All schemes
      </Link>

      {state.status === 'loading' && (
        <p className="schemes__note" role="status">
          Loading scheme…
        </p>
      )}

      {state.status === 'not_found' && (
        <div className="not-found">
          <h1>Scheme not found</h1>
          <p>We could not find that scheme.</p>
        </div>
      )}

      {state.status === 'error' && (
        <div className="schemes__error">
          <p role="alert">{state.message}</p>
          <button type="button" className="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <SchemeActions program={state.program} />
          <article>
            <ProgramFacts program={state.program} />
          </article>
        </>
      )}
    </div>
  )
}
