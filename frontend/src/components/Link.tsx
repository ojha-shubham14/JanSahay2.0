import type { MouseEvent, ReactNode } from 'react'

import { withBase } from '../hooks/basePath'
import { navigate } from '../hooks/useRoute'

interface LinkProps {
  to: string
  children: ReactNode
  className?: string
  target?: string
  /** Mark the link that points at the page currently shown. */
  ariaCurrent?: 'page'
  /** Keep the link in the accessibility tree but block navigation/focus. */
  disabled?: boolean
}

/**
 * An anchor that keeps same-tab left clicks inside the app. Every other
 * gesture (modifier keys, middle click, target="_blank") is left to the
 * browser so open-in-new-tab and copy-link keep working.
 */
export function Link({
  to,
  children,
  className,
  target,
  ariaCurrent,
  disabled = false,
}: LinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented) {
      return
    }
    if (disabled) {
      event.preventDefault()
      return
    }
    if (event.button !== 0) {
      return
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    if (target === '_blank') {
      return
    }
    event.preventDefault()
    navigate(to)
  }

  return (
    <a
      href={withBase(to)}
      className={className}
      target={target}
      aria-current={ariaCurrent}
      aria-disabled={disabled ? 'true' : undefined}
      tabIndex={disabled ? -1 : undefined}
      onClick={handleClick}
    >
      {children}
    </a>
  )
}
