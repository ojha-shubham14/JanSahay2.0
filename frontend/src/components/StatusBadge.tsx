interface StatusBadgeProps {
  status: string
}

function badgeText(status: string): string {
  return status === 'draft' ? 'Draft · not verified' : status
}

function badgeLabel(status: string): string {
  return status === 'draft'
    ? 'Status: draft, not verified'
    : `Status: ${status}`
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isDraft = status === 'draft'

  return (
    <p
      className={`status-badge ${
        isDraft ? 'status-badge--draft' : 'status-badge--status'
      }`}
      role="note"
      aria-label={badgeLabel(status)}
    >
      {badgeText(status)}
    </p>
  )
}
