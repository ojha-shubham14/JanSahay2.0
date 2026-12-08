import { useLanguage } from '../i18n/languageContext'
import type { ThemePreference } from '../theme/theme'
import { useTheme } from '../theme/themeContext'

/**
 * Three-way theme control for the global header. It stores the choice only
 * when clicked; mounting it never writes to storage.
 */
export function ThemeSwitcher() {
  const { preference, setPreference } = useTheme()
  const { dict } = useLanguage()

  const options: Array<{ value: ThemePreference; label: string }> = [
    { value: 'light', label: dict.theme.light },
    { value: 'dark', label: dict.theme.dark },
    { value: 'system', label: dict.theme.system },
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
          onClick={() => {
            setPreference(option.value)
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
