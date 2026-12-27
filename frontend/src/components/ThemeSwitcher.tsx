import { useLanguage } from '../i18n/languageContext'
import { inkTransition } from '../theme/inkTransition'
import type { ThemePreference } from '../theme/theme'
import { useTheme } from '../theme/themeContext'
import { ThemeMark } from './ThemeLogo'

/**
 * Three-way theme control for the global settings panel: Light, Evening and
 * Dark. Each option shows its inline logo mark instead of an emoji. It stores
 * the choice only when clicked; mounting it never writes to storage.
 */
export function ThemeSwitcher() {
  const { preference, applyTheme } = useTheme()
  const { dict } = useLanguage()

  const options: Array<{ value: ThemePreference; label: string }> = [
    { value: 'light', label: dict.theme.light },
    { value: 'evening', label: dict.theme.evening },
    { value: 'dark', label: dict.theme.dark },
  ]

  return (
    <div
      className="theme-switcher"
      role="group"
      aria-label={dict.theme.groupLabel}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="theme-switcher__option"
          aria-pressed={preference === option.value}
          onClick={(event) => {
            inkTransition(event.currentTarget, () => applyTheme(option.value))
          }}
        >
          <ThemeMark theme={option.value} />
          {option.label}
        </button>
      ))}
    </div>
  )
}
