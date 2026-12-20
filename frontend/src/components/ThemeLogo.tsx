import { useLanguageOrDefault } from '../i18n/languageContext'
import { useTheme } from '../theme/themeContext'

/**
 * Inline SVG mark that follows the resolved theme: sun for light, sunset for
 * evening, moon for dark. The accessible name comes from the dictionary.
 * No image request, so it swaps instantly with the palette.
 */
const BASE = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  focusable: 'false',
  className: 'theme-logo',
} as const

export function ThemeLogo() {
  const { resolved } = useTheme()
  const { dict } = useLanguageOrDefault()
  const label = dict.theme.logo[resolved]

  if (resolved === 'light') {
    return (
      <svg
        {...BASE}
        role="img"
        aria-label={label}
        data-theme-logo="light"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M21.5 12h-2.2M4.7 12H2.5M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6M18.7 18.7l-1.6-1.6M6.9 6.9 5.3 5.3" />
      </svg>
    )
  }

  if (resolved === 'evening') {
    return (
      <svg
        {...BASE}
        role="img"
        aria-label={label}
        data-theme-logo="evening"
      >
        <path d="M6.5 16a5.5 5.5 0 0 1 11 0" />
        <path d="M2.5 16h19M5.5 19.5h13" />
        <path d="M12 4.5v2.2M5.9 7.1l1.5 1.5M18.1 7.1l-1.5 1.5" />
      </svg>
    )
  }

  return (
    <svg {...BASE} role="img" aria-label={label} data-theme-logo="dark">
      <path d="M20.2 14.8A8.4 8.4 0 0 1 9.2 3.8a8.4 8.4 0 1 0 11 11Z" />
      <path d="M17 4.2v2.4M15.8 5.4h2.4" />
    </svg>
  )
}
