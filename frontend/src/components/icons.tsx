/**
 * Inline SVG icons for the header. No icon library.
 *
 * Every icon is decorative: `aria-hidden="true"` and `focusable="false"` keep
 * assistive technology and old IE/Edge from focusing it. Colour comes from
 * `currentColor`, so the buttons and menu items decide it with tokens.
 */

const BASE = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
} as const

export function MenuIcon() {
  return (
    <svg {...BASE}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function SettingsIcon() {
  return (
    <svg {...BASE}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 3v2.2M12 18.8V21M21 12h-2.2M5.2 12H3M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6M18.4 18.4l-1.6-1.6M7.2 7.2 5.6 5.6" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...BASE}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function HomeIcon() {
  return (
    <svg {...BASE}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
    </svg>
  )
}

export function SchemesIcon() {
  return (
    <svg {...BASE}>
      <circle cx="4.5" cy="6" r="0.9" />
      <circle cx="4.5" cy="12" r="0.9" />
      <circle cx="4.5" cy="18" r="0.9" />
      <path d="M9 6h11M9 12h11M9 18h11" />
    </svg>
  )
}

export function SearchIcon() {
  return (
    <svg {...BASE}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}

export function FaqIcon() {
  return (
    <svg {...BASE}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 1 1 3.8 2.1c-.9.6-1.4 1.1-1.4 2.1" />
      <path d="M12 16.8h.01" />
    </svg>
  )
}

export function ContactIcon() {
  return (
    <svg {...BASE}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </svg>
  )
}

export function HelpIcon() {
  return (
    <svg {...BASE}>
      <path d="M4 5.5h16v11H9.5L5 20v-3.5H4z" />
      <path d="M9.5 10.2a2.2 2.2 0 1 1 3.3 1.9c-.6.4-.9.8-.9 1.4" />
      <path d="M11.9 15.4h.01" />
    </svg>
  )
}
