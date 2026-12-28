import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { LANGUAGE_NAMES } from '../i18n/dictionary'
import { LANGUAGE_CODES } from '../i18n/types'
import { ThemeProvider } from '../theme/ThemeProvider'

import { Header } from './Header'

function renderHeader(path = '/') {
  return render(
    <ThemeProvider>
      <Header path={path} />
    </ThemeProvider>,
  )
}

function renderWithLanguage(path = '/') {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <Header path={path} />
      </LanguageProvider>
    </ThemeProvider>,
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.history.replaceState({}, '', '/')
  document.documentElement.removeAttribute('data-theme')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Menu' }))
  return document.getElementById('menu-panel') as HTMLElement
}

async function openSettings(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Settings' }))
  return document.getElementById('settings-panel') as HTMLElement
}

describe('Header menu disclosure', () => {
  it('opens and closes with aria-expanded, aria-controls and the panel id', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).toHaveAttribute('aria-controls', 'menu-panel')
    expect(document.getElementById('menu-panel')).toBeNull()

    await user.click(menuButton)

    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const panel = document.getElementById('menu-panel')
    expect(panel).not.toBeNull()
    expect(
      within(panel as HTMLElement).getByRole('navigation', {
        name: 'Main menu',
      }),
    ).toBeVisible()

    await user.click(menuButton)

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('menu-panel')).toBeNull()
  })

  it.each([
    ['/', 'Home'],
    ['/schemes', 'All schemes'],
    ['/schemes/', 'All schemes'],
    ['/schemes/10', 'All schemes'],
    ['/match', 'Find schemes for me'],
    ['/match/', 'Find schemes for me'],
  ])('marks %s with %s as the current page', async (path, activeName) => {
    const user = userEvent.setup()
    renderHeader(path)

    const panel = await openMenu(user)
    const links = within(panel).getAllByRole('link')

    for (const link of links) {
      if (link.textContent?.includes(activeName)) {
        expect(link).toHaveAttribute('aria-current', 'page')
      } else {
        expect(link).not.toHaveAttribute('aria-current')
      }
    }
  })

  it.each(['/missing', '/schemes/abc/extra'])(
    'marks no menu item on %s',
    async (path) => {
      const user = userEvent.setup()
      renderHeader(path)

      const panel = await openMenu(user)

      for (const link of within(panel).getAllByRole('link')) {
        expect(link).not.toHaveAttribute('aria-current')
      }
    },
  )

  it('gives every menu item a decorative inline SVG icon', async () => {
    const user = userEvent.setup()
    renderHeader()

    const panel = await openMenu(user)
    const links = within(panel).getAllByRole('link')

    expect(links).toHaveLength(5)
    for (const link of links) {
      expect(
        link.querySelector('svg[aria-hidden="true"][focusable="false"]'),
      ).not.toBeNull()
    }
    expect(links.map((link) => link.textContent)).toEqual([
      'Home',
      'All schemes',
      'Find schemes for me',
      'FAQs',
      'Contact us',
    ])
  })

  it('includes concise help steps and links to FAQs and Contact us', async () => {
    const user = userEvent.setup()
    renderHeader()

    const panel = await openMenu(user)
    expect(
      within(panel).getByRole('heading', { name: 'Help' }),
    ).toBeVisible()
    for (const step of [
      'Choose a category and open Find schemes for me.',
      'Answer the optional questions you are comfortable with.',
      'Review the results and check the official source before acting.',
    ]) {
      expect(within(panel).getByText(step)).toBeVisible()
    }
    expect(within(panel).getByRole('link', { name: 'FAQs' })).toHaveAttribute(
      'href',
      '/#faqs',
    )
    expect(
      within(panel).getByRole('link', { name: 'Contact us' }),
    ).toHaveAttribute('href', '/contact')
  })

  it('puts the menu panel straight after the Menu button for Tab order', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await openMenu(user)
    expect(menuButton).toHaveFocus()

    await user.tab()

    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus()
  })
})

describe('Header settings disclosure', () => {
  it('opens the settings panel with theme and language controls', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('settings-panel')).toBeNull()

    await user.click(settingsButton)

    expect(settingsButton).toHaveAttribute('aria-expanded', 'true')
    expect(settingsButton).toHaveAttribute('aria-controls', 'settings-panel')
    const panel = document.getElementById('settings-panel')
    expect(panel).not.toBeNull()

    const themeGroup = within(panel as HTMLElement).getByRole('group', {
      name: 'Theme',
    })
    expect(
      within(themeGroup).getByRole('button', { name: 'Light' }),
    ).toBeInTheDocument()
    expect(
      within(themeGroup).getByRole('button', { name: 'Evening' }),
    ).toBeInTheDocument()
    expect(
      within(themeGroup).getByRole('button', { name: 'Dark' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(themeGroup).queryByRole('button', { name: 'Auto' }),
    ).toBeNull()

    const combobox = within(panel as HTMLElement).getByRole('combobox', {
      name: 'Language',
    })
    expect(
      within(combobox)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(LANGUAGE_CODES.map((code) => LANGUAGE_NAMES[code]))

    await user.click(settingsButton)

    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('settings-panel')).toBeNull()
    expect(screen.queryByRole('group', { name: 'Theme' })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('stores only the language key when the select changes', async () => {
    const user = userEvent.setup()
    renderWithLanguage('/schemes')

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)

    await user.click(screen.getByRole('button', { name: 'Settings' }))
    const combobox = screen.getByRole('combobox', { name: 'Language' })

    await user.selectOptions(combobox, 'hi')

    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
    expect(window.localStorage.length).toBe(0)
    expect(screen.getByRole('group', { name: 'थीम' })).toBeInTheDocument()
  })
})

describe('Header desktop navigation and compact theme toggle', () => {
  it('renders FAQs and Contact us between the wordmark and the compact controls', () => {
    renderHeader()

    const header = document.querySelector('.app-header') as HTMLElement
    const wordmark = screen.getByRole('link', { name: /JanSahay/ })
    const faqs = screen.getByRole('link', { name: 'FAQs' })
    const contact = screen.getByRole('link', { name: 'Contact us' })
    const themeCycle = screen.getByRole('button', {
      name: 'Switch to Light theme',
    })
    const settings = screen.getByRole('button', { name: 'Settings' })

    expect(faqs).toHaveAttribute('href', '/#faqs')
    expect(contact).toHaveAttribute('href', '/contact')
    expect(Array.from(header.children)).toEqual([
      screen.getByRole('button', { name: 'Menu' }),
      wordmark,
      faqs.parentElement,
      themeCycle,
      settings,
    ])
    expect(
      wordmark.compareDocumentPosition(faqs) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0)
    expect(
      contact.compareDocumentPosition(themeCycle) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0)
    expect(
      themeCycle.compareDocumentPosition(settings) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0)
  })

  it('renders Settings as an icon-only button with an accessible name', () => {
    renderHeader()

    const settings = screen.getByRole('button', { name: 'Settings' })
    expect(settings.querySelector('.header-button__text')).toBeNull()
    expect(settings.textContent).toBe('')
    expect(settings.querySelector('svg')).not.toBeNull()
  })

  it('cycles Light to Evening to Dark to Light with a label naming the next theme', async () => {
    const user = userEvent.setup()
    renderWithLanguage('/schemes')

    expect(window.localStorage.length).toBe(0)
    const toggle = screen.getByRole('button', {
      name: 'Switch to Light theme',
    })
    expect(toggle.querySelector('svg')).toHaveAttribute(
      'data-theme-mark',
      'dark',
    )

    await user.click(toggle)

    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem('jansahay.theme')).toBe('light')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(
      screen.getByRole('button', { name: 'Switch to Evening theme' }),
    ).toBe(toggle)
    expect(toggle.querySelector('svg')).toHaveAttribute(
      'data-theme-mark',
      'light',
    )

    await user.click(toggle)
    expect(window.localStorage.getItem('jansahay.theme')).toBe('evening')
    expect(document.documentElement).toHaveAttribute('data-theme', 'evening')
    expect(
      screen.getByRole('button', { name: 'Switch to Dark theme' }),
    ).toBe(toggle)

    await user.click(toggle)
    expect(window.localStorage.getItem('jansahay.theme')).toBe('dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(
      screen.getByRole('button', { name: 'Switch to Light theme' }),
    ).toBe(toggle)
    expect(window.localStorage.length).toBe(1)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('keeps the three theme options and language select in Settings', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const panel = await openSettings(user)
    expect(
      within(panel).getByRole('button', { name: 'Light' }),
    ).toBeInTheDocument()
    expect(
      within(panel).getByRole('button', { name: 'Evening' }),
    ).toBeInTheDocument()
    expect(
      within(panel).getByRole('button', { name: 'Dark' }),
    ).toBeInTheDocument()
    expect(
      within(panel).getByRole('combobox', { name: 'Language' }),
    ).toBeInTheDocument()
  })
})

describe('Header close buttons', () => {
  it('returns focus to the Menu button when the menu Close button is used', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await user.click(menuButton)
    const panel = document.getElementById('menu-panel') as HTMLElement

    await user.click(within(panel).getByRole('button', { name: 'Close' }))

    expect(document.getElementById('menu-panel')).toBeNull()
    expect(menuButton).toHaveFocus()
  })

  it('returns focus to the Settings button when the panel Close button is used', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    await user.click(settingsButton)
    const panel = document.getElementById('settings-panel') as HTMLElement

    await user.click(within(panel).getByRole('button', { name: 'Close' }))

    expect(document.getElementById('settings-panel')).toBeNull()
    expect(settingsButton).toHaveFocus()
  })
})

describe('Header dismissal behaviour', () => {
  it('closes the menu on Escape and returns focus to the Menu button', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await openMenu(user)

    await user.keyboard('{Escape}')

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('menu-panel')).toBeNull()
    expect(menuButton).toHaveFocus()
  })

  it('closes the settings panel on Escape and returns focus to the Settings button', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    await openSettings(user)

    await user.keyboard('{Escape}')

    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('settings-panel')).toBeNull()
    expect(settingsButton).toHaveFocus()
  })

  it('closes the menu on an outside click without forcing focus to the trigger', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await openMenu(user)
    screen.getByRole('link', { name: 'Home' }).focus()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus()

    await user.click(document.body)

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('menu-panel')).toBeNull()
    expect(menuButton).not.toHaveFocus()
  })

  it('closes the settings panel on an outside click without forcing focus to the trigger', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    await openSettings(user)
    screen.getByRole('combobox', { name: 'Language' }).focus()

    await user.click(document.body)

    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('settings-panel')).toBeNull()
    expect(settingsButton).not.toHaveFocus()
  })

  it('keeps only one panel open when the other trigger is clicked', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    const settingsButton = screen.getByRole('button', { name: 'Settings' })

    await openMenu(user)
    await user.click(settingsButton)

    expect(document.getElementById('menu-panel')).toBeNull()
    expect(document.getElementById('settings-panel')).not.toBeNull()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(settingsButton).toHaveAttribute('aria-expanded', 'true')

    await user.click(menuButton)

    expect(document.getElementById('settings-panel')).toBeNull()
    expect(document.getElementById('menu-panel')).not.toBeNull()
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays consistent after alternating triggers quickly', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    const settingsButton = screen.getByRole('button', { name: 'Settings' })

    await user.click(settingsButton)
    await user.click(menuButton)
    await user.click(settingsButton)
    await user.click(menuButton)
    await user.click(settingsButton)
    await user.click(menuButton)

    const menuOpen = document.getElementById('menu-panel') !== null
    const settingsOpen = document.getElementById('settings-panel') !== null

    expect([menuOpen, settingsOpen].filter(Boolean).length).toBeLessThanOrEqual(
      1,
    )
    expect(menuButton).toHaveAttribute(
      'aria-expanded',
      String(menuOpen),
    )
    expect(settingsButton).toHaveAttribute(
      'aria-expanded',
      String(settingsOpen),
    )
  })

  it('writes nothing to storage when panels open', async () => {
    const user = userEvent.setup()
    renderWithLanguage('/schemes')

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)

    await openMenu(user)
    await openSettings(user)

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })
})

describe('Header route changes', () => {
  it('closes the menu when the path changes, without stealing focus', async () => {
    const user = userEvent.setup()
    const { rerender } = renderHeader('/')

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await openMenu(user)
    screen.getByRole('link', { name: 'Home' }).focus()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus()

    rerender(
      <ThemeProvider>
        <Header path="/schemes" />
      </ThemeProvider>,
    )

    expect(document.getElementById('menu-panel')).toBeNull()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).not.toHaveFocus()
  })

  it('closes the settings panel when the path changes, without stealing focus', async () => {
    const user = userEvent.setup()
    const { rerender } = renderWithLanguage('/schemes')

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    await openSettings(user)
    screen.getByRole('combobox', { name: 'Language' }).focus()

    rerender(
      <ThemeProvider>
        <LanguageProvider>
          <Header path="/match" />
        </LanguageProvider>
      </ThemeProvider>,
    )

    expect(document.getElementById('settings-panel')).toBeNull()
    expect(settingsButton).toHaveAttribute('aria-expanded', 'false')
    expect(settingsButton).not.toHaveFocus()
  })

  it('closes the menu when a menu item is clicked', async () => {
    const user = userEvent.setup()
    renderHeader('/schemes')

    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await openMenu(user)

    await user.click(screen.getByRole('link', { name: 'Home' }))

    expect(document.getElementById('menu-panel')).toBeNull()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the settings panel open when Escape is pressed inside the select', async () => {
    const user = userEvent.setup()
    renderWithLanguage()

    const settingsButton = screen.getByRole('button', { name: 'Settings' })
    await openSettings(user)
    const select = screen.getByRole('combobox', { name: 'Language' })
    select.focus()
    expect(select).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(document.getElementById('settings-panel')).not.toBeNull()
    expect(settingsButton).toHaveAttribute('aria-expanded', 'true')
  })

  it('removes both document listeners when it unmounts', async () => {
    const user = userEvent.setup()
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const { unmount } = renderHeader()

    await openMenu(user)
    unmount()

    expect(removeSpy).toHaveBeenCalledWith(
      'pointerdown',
      expect.any(Function),
    )
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
  })
})

describe('Header visibility', () => {
  it('does not render the header on the language gate', async () => {
    stubMatchMedia(true)
    render(<App />)

    await screen.findByRole('heading', { name: 'Choose your language' })

    expect(
      screen.queryByRole('button', { name: 'Menu' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Settings' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Theme' })).not.toBeInTheDocument()
  })

  it('does not render the header during the intro when a language is stored', () => {
    window.sessionStorage.setItem('jansahay.lang', 'en')
    stubMatchMedia(false)
    render(<App />)

    expect(document.querySelector('.intro')).not.toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Menu' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Settings' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Theme' })).not.toBeInTheDocument()
  })
})
