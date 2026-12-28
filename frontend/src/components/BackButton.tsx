import type { MouseEvent, ReactElement, ReactNode } from 'react'

import { withBase } from '../hooks/basePath'
import { navigateBack } from '../hooks/useRoute'
import { useLanguageOrDefault } from '../i18n/languageContext'

interface BackButtonProps {
  /** Where the button goes when there is no in-app history. */
  to?: string
  /**
   * Replaces the default arrow and "Back" text. Route controls whose visible
   * label and accessible name must stay unchanged pass their own label here.
   */
  label?: ReactNode
}

/**
 * Back navigation to the page above the current one.
 *
 * It stays an anchor rather than a button because the destination is a real
 * URL, so middle click, open-in-new-tab and copy-link keep working. A plain
 * click walks in-app history when there is any, and falls back to `to`
 * otherwise. The arrow is decorative; the word comes from the dictionary, so
 * it is translated.
 */
export function BackButton({ to = '/', label }: BackButtonProps): ReactElement {
  const { dict } = useLanguageOrDefault()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented) {
      return
    }
    if (event.button !== 0) {
      return
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    navigateBack(to)
  }

  return (
    <a href={withBase(to)} className="back-button" onClick={handleClick}>
      {label ?? (
        <>
          <span className="back-button__arrow" aria-hidden="true">
            ←
          </span>
          {dict.match.back}
        </>
      )}
    </a>
  )
}
