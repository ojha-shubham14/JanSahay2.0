import type { ReactNode } from 'react'

import { useLanguageOrDefault } from '../i18n/languageContext'

import { Link } from './Link'
import { activeMenuKey } from './headerRoutes'
import type { MenuKey } from './headerRoutes'
import {
  CloseIcon,
  ContactIcon,
  FaqIcon,
  HelpIcon,
  HomeIcon,
  SchemesIcon,
  SearchIcon,
} from './icons'

interface MainMenuProps {
  id: string
  path: string
  onNavigate: () => void
  onClose: () => void
}

/**
 * Disclosure panel, not an ARIA menu widget: plain nav, links and a close
 * button. The panel is rendered next to its trigger so Tab reaches the items
 * immediately; CSS positions it out of the row's flow.
 */
export function MainMenu({ id, path, onNavigate, onClose }: MainMenuProps) {
  const { dict } = useLanguageOrDefault()
  const active = activeMenuKey(path)

  const items: Array<{
    key: MenuKey
    to: string
    label: string
    icon: ReactNode
  }> = [
    { key: 'home', to: '/', label: dict.menu.home, icon: <HomeIcon /> },
    {
      key: 'allSchemes',
      to: '/schemes',
      label: dict.menu.allSchemes,
      icon: <SchemesIcon />,
    },
    {
      key: 'findSchemes',
      to: '/match',
      label: dict.menu.findSchemes,
      icon: <SearchIcon />,
    },
  ]

  return (
    <div
      id={id}
      className="popup header__panel header__panel--menu"
      aria-labelledby="menu-heading"
    >
      <h2 className="header__panel-title" id="menu-heading">
        {dict.menu.mainMenu}
      </h2>

      <nav aria-label={dict.menu.mainMenu}>
        <ul className="header__menu">
          {items.map((item) => (
            <li key={item.key} onClick={onNavigate}>
              <Link
                to={item.to}
                className="header__menu-item"
                ariaCurrent={active === item.key ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="header__help" aria-labelledby={`${id}-help`}>
        <h3 className="header__help-title" id={`${id}-help`}>
          <HelpIcon />
          <span>{dict.menu.helpTitle}</span>
        </h3>
        <ol className="header__help-steps">
          <li>{dict.menu.helpStep1}</li>
          <li>{dict.menu.helpStep2}</li>
          <li>{dict.menu.helpStep3}</li>
        </ol>
        <ul className="header__menu">
          <li onClick={onNavigate}>
            <Link to="/#faqs" className="header__menu-item">
              <FaqIcon />
              <span>{dict.menu.faqs}</span>
            </Link>
          </li>
          <li onClick={onNavigate}>
            <Link to="/contact" className="header__menu-item">
              <ContactIcon />
              <span>{dict.menu.contactUs}</span>
            </Link>
          </li>
        </ul>
      </section>

      <button type="button" className="header__close" onClick={onClose}>
        <CloseIcon />
        <span>{dict.menu.close}</span>
      </button>
    </div>
  )
}
