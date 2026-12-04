import type { ProgramListItem } from '../api/types'

function humanise(value: string): string {
  if (value === '') {
    return value
  }
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function statusBadgeText(status: string): string {
  return status === 'draft' ? 'Draft · not verified' : status
}

function statusBadgeLabel(status: string): string {
  return status === 'draft'
    ? 'Status: draft, not verified'
    : `Status: ${status}`
}

interface SchemeCardProps {
  program: ProgramListItem
}

export function SchemeCard({ program }: SchemeCardProps) {
  const isDraft = program.status === 'draft'

  return (
    <article className="scheme-card">
      <h3 className="scheme-card__name">{program.name}</h3>

      <p className="scheme-card__meta">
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

      <p
        className={`scheme-card__badge ${
          isDraft ? 'scheme-card__badge--draft' : 'scheme-card__badge--status'
        }`}
        role="note"
        aria-label={statusBadgeLabel(program.status)}
      >
        {statusBadgeText(program.status)}
      </p>

      {program.summary !== null && program.summary !== '' && (
        <p className="scheme-card__summary">{program.summary}</p>
      )}
    </article>
  )
}
