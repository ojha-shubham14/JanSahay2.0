import type { ReactNode } from 'react'

import { useLanguageOrDefault } from '../i18n/languageContext'

import { Link } from './Link'
import { CloseIcon, HomeIcon, SchemesIcon, SearchIcon } from './icons'

export type MenuKey = 'home' | 'allSchemes' | 'findSchemes'

/**
 * Which menu item points at the page currently shown. The custom router hands
 * the raw pathname in, so this stays a pure string check: no router import and
 * no second source of truth.
 */
export function activeMenuKey(path: string): MenuKey | null {
  if (path === '/' || path === '') {
    return 'home'
  }
  if (
    path === '/schemes' ||
    path === '/schemes/' ||
    /^\/schemes\/[^/]+\/?$/.test(path)
  ) {
    return 'allSchemes'
  }
  if (path === '/match' || path === '/match/') {
    return 'findSchemes'
  }
  return null
}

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

      <button type="button" className="header__close" onClick={onClose}>
        <CloseIcon />
        <span>{dict.menu.close}</span>
      </button>
    </div>
  )
}
