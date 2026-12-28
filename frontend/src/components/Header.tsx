import { useEffect, useRef, useState } from 'react'

import { useLanguageOrDefault } from '../i18n/languageContext'

import { MainMenu } from './MainMenu'
import { SettingsPanel } from './SettingsPanel'
import { Link } from './Link'
import { ThemeCycleButton } from './ThemeCycleButton'
import { ThemeLogo } from './ThemeLogo'
import { MenuIcon, SettingsIcon } from './icons'

type HeaderPanel = 'menu' | 'settings'

interface HeaderProps {
  /** The current pathname from the app's History-API router. */
  path: string
}

/**
 * The header row: Menu (top-left), wordmark, Settings (top-right).
 *
 * Both controls are disclosure buttons, not ARIA menus. Panels mount directly
 * after their own trigger so Tab order follows the button; CSS absolutely
 * positions them so the visual row stays Menu | wordmark | Settings.
 */
export function Header({ path }: HeaderProps) {
  const { dict } = useLanguageOrDefault()
  const [openPanel, setOpenPanel] = useState<HeaderPanel | null>(null)
  const [lastPath, setLastPath] = useState(path)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const settingsButtonRef = useRef<HTMLButtonElement>(null)

  // A route change closes the panel without moving focus: the page below is
  // what the user just asked for. Adjusting during render (the React pattern
  // for a prop change) avoids a second commit and a cascading effect.
  if (lastPath !== path) {
    setLastPath(path)
    setOpenPanel(null)
  }

  function toggle(panel: HeaderPanel) {
    setOpenPanel((current) => (current === panel ? null : panel))
  }

  /** Close on request; only an explicit Close/Escape returns focus. */
  function closePanel(returnFocus: boolean) {
    const trigger = openPanel === 'settings' ? settingsButtonRef : menuButtonRef
    setOpenPanel(null)
    if (returnFocus) {
      trigger.current?.focus()
    }
  }

  // Dismissal without a library. Only the open panel is watched; both
  // listeners are removed on close/unmount.
  useEffect(() => {
    if (openPanel === null) {
      return
    }
    const trigger = openPanel === 'settings' ? settingsButtonRef : menuButtonRef

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) {
        return
      }
      if (headerRef.current?.contains(event.target)) {
        return
      }
      setOpenPanel(null)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }
      // Escape belongs to the native dropdown while a select is focused.
      if (event.target instanceof HTMLSelectElement) {
        return
      }
      setOpenPanel(null)
      trigger.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openPanel])

  return (
    <header className="app-header" ref={headerRef}>
      <button
        id="menu-button"
        ref={menuButtonRef}
        type="button"
        className="header-button"
        aria-label={dict.menu.menu}
        aria-expanded={openPanel === 'menu'}
        aria-controls="menu-panel"
        onClick={() => {
          toggle('menu')
        }}
      >
        <MenuIcon />
        <span className="header-button__text">{dict.menu.menu}</span>
      </button>

      {openPanel === 'menu' && (
        <MainMenu
          id="menu-panel"
          path={path}
          onNavigate={() => {
            setOpenPanel(null)
          }}
          onClose={() => {
            closePanel(true)
          }}
        />
      )}

      <Link to="/" className="app-header__wordmark">
        <ThemeLogo />
        <span>JanSahay</span>
      </Link>

      <div className="header__links">
        <Link to="/#faqs" className="header__link">
          {dict.menu.faqs}
        </Link>
        <Link to="/contact" className="header__link">
          {dict.menu.contactUs}
        </Link>
      </div>

      <ThemeCycleButton />

      <button
        id="settings-button"
        ref={settingsButtonRef}
        type="button"
        className="header-button header-button--icon"
        aria-label={dict.menu.settings}
        aria-expanded={openPanel === 'settings'}
        aria-controls="settings-panel"
        onClick={() => {
          toggle('settings')
        }}
      >
        <SettingsIcon />
      </button>

      {openPanel === 'settings' && (
        <SettingsPanel
          id="settings-panel"
          onClose={() => {
            closePanel(true)
          }}
        />
      )}
    </header>
  )
}
