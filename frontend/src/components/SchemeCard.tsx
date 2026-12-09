import type { ProgramListItem } from '../api/types'
import { Link } from './Link'
import { StatusBadge } from './StatusBadge'

function humanise(value: string): string {
  if (value === '') {
    return value
  }
  return value.charAt(0).toUpperCase() + value.slice(1)
}

interface SchemeCardProps {
  program: ProgramListItem
}

export function SchemeCard({ program }: SchemeCardProps) {
  return (
    <article className="scheme-card card-3d card-3d--interactive">
      <h3 className="scheme-card__name">
        <Link to={`/schemes/${program.id}`} className="scheme-card__link">
          {program.name}
        </Link>
      </h3>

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

      <StatusBadge status={program.status} />

      {program.summary !== null && program.summary !== '' && (
        <p className="scheme-card__summary">{program.summary}</p>
      )}
    </article>
  )
}
