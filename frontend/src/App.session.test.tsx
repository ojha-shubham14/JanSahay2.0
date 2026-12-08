import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { CategoryGroup } from './api/types'
import App from './App'
import { navigate } from './hooks/useRoute'

const groups: CategoryGroup[] = [
  {
    id: 1,
    code: 'student',
    name: 'STUDENT',
    display_order: 1,
    categories: [{ id: 11, code: 'education', name: 'Education' }],
  },
]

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

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function installFetch() {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    if (String(input).includes('/category-groups')) {
      return Promise.resolve(jsonResponse(groups))
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function finishIntro() {
  const intro = document.querySelector('.intro')
  expect(intro).not.toBeNull()
  fireEvent.animationEnd(intro as Element)
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('intro and language gate on "/"', () => {
  it('plays the intro, gates the session, then shows the landing page', async () => {
    stubMatchMedia(false)
    installFetch()
    const user = userEvent.setup()

    render(<App />)
    finishIntro()

    expect(
      await screen.findByRole('heading', { name: 'Choose your language' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))

    expect(
      await screen.findByRole('heading', {
        name: 'आप क्या खोजना चाहते हैं?',
      }),
    ).toBeInTheDocument()

    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('hi')
    expect(window.localStorage.length).toBe(0)
  })

  it('does not replay the intro on an in-app return to "/"', async () => {
    stubMatchMedia(false)
    installFetch()
    const user = userEvent.setup()

    render(<App />)
    finishIntro()
    await screen.findByRole('heading', { name: 'Choose your language' })
    await user.click(screen.getByRole('button', { name: 'English' }))
    await screen.findByRole('heading', {
      name: 'What do you want to search for?',
    })

    navigate('/missing')
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()

    navigate('/')
    expect(document.querySelector('.intro')).toBeNull()
    expect(
      await screen.findByRole('heading', {
        name: 'What do you want to search for?',
      }),
    ).toBeInTheDocument()
  })

  it('skips the gate when a valid language is already stored', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'ta')
    stubMatchMedia(true)
    installFetch()

    render(<App />)

    expect(
      await screen.findByRole('heading', {
        name: 'நீங்கள் எதைத் தேட விரும்புகிறீர்கள்?',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Choose your language' }),
    ).not.toBeInTheDocument()
  })

  it('shows the gate when the stored language is not valid', async () => {
    window.sessionStorage.setItem('jansahay.lang', 'zz')
    stubMatchMedia(true)
    installFetch()

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Choose your language' }),
    ).toBeInTheDocument()
  })
})
