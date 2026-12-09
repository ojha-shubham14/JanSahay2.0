import type { ReactNode } from 'react'

interface ChoiceCardProps {
  title: string
  description: string
  badge?: string
  /** A disabled card is unavailable; it must not look or read as working. */
  disabled?: boolean
  children?: ReactNode
}

export function ChoiceCard({
  title,
  description,
  badge,
  disabled = false,
  children,
}: ChoiceCardProps) {
  const className = [
    'choice-card',
    'card-3d',
    disabled ? 'choice-card--disabled' : 'card-3d--interactive',
  ].join(' ')

  return (
    <section
      className={className}
      aria-disabled={disabled ? true : undefined}
    >
      <header className="choice-card__header">
        <h2 className="choice-card__title">{title}</h2>
        {badge !== undefined && (
          <p className="choice-card__badge">{badge}</p>
        )}
      </header>
      <p className="choice-card__body">{description}</p>
      {children !== undefined && (
        <div className="choice-card__actions">{children}</div>
      )}
    </section>
  )
}
