import { useLanguageOrDefault } from '../i18n/languageContext'

import { Link } from './Link'

/**
 * Site-wide footer. Labels follow the chosen interface language while the
 * disclaimer stays in English in every language, and all legal pages stay
 * reachable directly by URL.
 */
export function Footer() {
  const { dict } = useLanguageOrDefault()

  return (
    <footer className="site-footer">
      <nav className="site-footer__nav" aria-label={dict.footer.navLabel}>
        <Link to="/privacy" className="site-footer__link">
          {dict.footer.privacy}
        </Link>
        <Link to="/terms" className="site-footer__link">
          {dict.footer.terms}
        </Link>
        <Link to="/about" className="site-footer__link">
          {dict.footer.about}
        </Link>
        <Link to="/contact" className="site-footer__link">
          {dict.footer.contact}
        </Link>
      </nav>
      <p className="site-footer__disclaimer">{dict.footer.disclaimer}</p>
    </footer>
  )
}
