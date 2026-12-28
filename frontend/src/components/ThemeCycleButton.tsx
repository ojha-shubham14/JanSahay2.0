import { useLanguageOrDefault } from '../i18n/languageContext'
import { inkTransition } from '../theme/inkTransition'
import type { ThemePreference } from '../theme/theme'
import { useTheme } from '../theme/themeContext'

import { ThemeMark } from './ThemeLogo'

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  light: 'evening',
  evening: 'dark',
  dark: 'light',
}

/**
 * Compact header theme control. Each click moves to the next theme in the
 * order Light -> Evening -> Dark -> Light using the same ink transition and
 * storage key as the settings switcher. It only writes on click.
 */
export function ThemeCycleButton() {
  const { preference, applyTheme } = useTheme()
  const { dict } = useLanguageOrDefault()
  const next = NEXT_THEME[preference]
  const label = dict.theme.nextLabel.replace('{theme}', dict.theme[next])

  return (
    <button
      type="button"
      className="header-button theme-cycle"
      aria-label={label}
      title={label}
      onClick={(event) => {
        inkTransition(event.currentTarget, () => {
          applyTheme(next)
        })
      }}
    >
      <ThemeMark theme={preference} className="theme-cycle__mark" />
    </button>
  )
}
