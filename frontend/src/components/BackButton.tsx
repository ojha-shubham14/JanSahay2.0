import type { ReactElement } from 'react'

import { useLanguageOrDefault } from '../i18n/languageContext'

import { Link } from './Link'

interface BackButtonProps {
  /** Where the button goes. Defaults to the landing page. */
  to?: string
}

/**
 * Back navigation to the page above the current one.
 *
 * It stays an anchor rather than a button because the destination is a real
 * URL, so middle click, open-in-new-tab and copy-link keep working. The arrow
 * is decorative; the word comes from the dictionary, so it is translated.
 */
export function BackButton({ to = '/' }: BackButtonProps): ReactElement {
  const { dict } = useLanguageOrDefault()

  return (
    <Link to={to} className="back-button">
      <span className="back-button__arrow" aria-hidden="true">
        ←
      </span>
      {dict.match.back}
    </Link>
  )
}
