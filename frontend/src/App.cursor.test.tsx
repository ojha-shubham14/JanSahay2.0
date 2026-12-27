import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import type {
  CategoryGroup,
  ProgramDetail,
  ProgramListItem,
  Question,
} from './api/types'

const groups: CategoryGroup[] = [
  {
    id: 1,
    code: 'student',
    name: 'STUDENT',
    display_order: 1,
    categories: [{ id: 1, code: 'education', name: 'Education' }],
  },
]

const listProgram: ProgramListItem = {
  id: 10,
  name: 'PM-Vidyalaxmi',
  abbreviation: null,
  category: { id: 1, code: 'education', name: 'Education' },
  group: { id: 1, code: 'student', name: 'STUDENT' },
  govt_level: 'central',
  state_code: null,
  primary_type: 'loan',
  status: 'draft',
  operational_status: 'unclear',
  summary: null,
  amount_min: null,
  amount_max: null,
  last_verified_on: null,
}

const question: Question = {
  id: 1,
  category_id: null,
  field_key: 'age',
  label: 'What is your age?',
  why_we_ask: null,
  answer_type: 'number',
  options_json: null,
  display_order: 1,
  help_text: null,
  depends_on_key: null,
  depends_on_value: null,
}

const detail: ProgramDetail = {
  ...listProgram,
  purpose: null,
  benefit_text: null,
  interest_text: null,
  tenure_text: null,
  implementing_authority: null,
  application_window_text: null,
  scheme_version: null,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
  benefit_variants: [],
  sources: [],
  eligibility_rules: [],
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
    json: () => Promise.resolve(body),
  } as Response
}

function installFetch() {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/health')) {
      return Promise.resolve(jsonResponse({ status: 'ok' }))
    }
    if (url.includes('/category-groups')) {
      return Promise.resolve(jsonResponse(groups))
    }
    if (url.includes('/questions')) {
      return Promise.resolve(jsonResponse([question]))
    }
    if (url.includes('/programs/10')) {
      return Promise.resolve(jsonResponse(detail))
    }
    if (url.includes('/programs?')) {
      return Promise.resolve(
        jsonResponse({ items: [listProgram], total: 1, limit: 20, offset: 0 }),
      )
    }
    return Promise.resolve(jsonResponse({ detail: 'Not Found' }, 404))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/**
 * jsdom has no media queries. The cursor claims a fine, hovering mouse and
 * full motion by default; tests that click theme buttons can flip reduced
 * motion on first so the switch is immediate while frames stay frozen.
 */
function stubMedia() {
  const state = { reduced: false }
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches:
        query.includes('hover: hover') ||
        query.includes('pointer: fine') ||
        (query.includes('prefers-reduced-motion') && state.reduced),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
  return {
    setReduced(reduced: boolean) {
      state.reduced = reduced
    },
  }
}

let media: ReturnType<typeof stubMedia>

/** Frames never run here; the first pointermove snaps the parts synchronously. */
function stubFrames() {
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
}

function navigateTo(path: string) {
  act(() => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
}

function movePointer(x: number, y: number) {
  act(() => {
    window.dispatchEvent(
      new PointerEvent('pointermove', { clientX: x, clientY: y }),
    )
  })
}

function cursorElement(): HTMLElement {
  const nodes = document.querySelectorAll('.custom-cursor')
  expect(nodes).toHaveLength(1)
  const node = nodes[0]
  if (!(node instanceof HTMLElement)) {
    throw new Error('cursor is not mounted')
  }
  return node
}

function partTranslate(node: HTMLElement, kind: 'ring' | 'dot'): string {
  const element = node.querySelector(`.custom-cursor__${kind}`)
  if (!(element instanceof HTMLElement)) {
    throw new Error(`the ${kind} is missing`)
  }
  return element.style.translate
}

function expectCursorPersisted(
  node: HTMLElement,
  ringTranslate: string,
  dotTranslate: string,
) {
  const current = cursorElement()
  expect(current).toBe(node)
  expect(document.querySelectorAll('.custom-cursor__ring')).toHaveLength(1)
  expect(document.querySelectorAll('.custom-cursor__dot')).toHaveLength(1)
  expect(document.body).toHaveClass('custom-cursor-active')
  expect(current).toHaveAttribute('data-visible', 'true')
  expect(partTranslate(current, 'ring')).toBe(ringTranslate)
  expect(partTranslate(current, 'dot')).toBe(dotTranslate)
}

beforeEach(() => {
  window.history.replaceState({}, '', '/schemes')
  window.sessionStorage.clear()
  window.localStorage.clear()
  window.sessionStorage.setItem('jansahay.lang', 'en')
  document.body.className = ''
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  media = stubMedia()
  stubFrames()
  installFetch()
})

afterEach(() => {
  window.history.replaceState({}, '', '/')
  window.sessionStorage.clear()
  window.localStorage.clear()
  document.body.className = ''
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('App custom cursor', () => {
  it('keeps one cursor node, translate positions and body class across routes and themes', async () => {
    const { container } = render(<App />)

    await screen.findByRole('link', { name: 'Find schemes for me' })

    const initial = cursorElement()
    expect(container.querySelector('main.page')?.firstElementChild).toBe(initial)

    movePointer(120, 80)
    const ring = partTranslate(initial, 'ring')
    const dot = partTranslate(initial, 'dot')
    expect(ring).toBe('120.00px 80.00px')
    expect(dot).toBe('120.00px 80.00px')
    expect(document.body).toHaveClass('custom-cursor-active')

    navigateTo('/')
    await screen.findByRole('heading', {
      name: 'What do you want to search for?',
    })
    expectCursorPersisted(initial, ring, dot)

    navigateTo('/match')
    await screen.findByLabelText('What is your age?')
    expectCursorPersisted(initial, ring, dot)

    navigateTo('/schemes/10')
    await screen.findByRole('heading', { level: 1, name: 'PM-Vidyalaxmi' })
    expectCursorPersisted(initial, ring, dot)

    navigateTo('/missing')
    await screen.findByRole('heading', { name: 'Page not found' })
    expectCursorPersisted(initial, ring, dot)

    // Frames are frozen in this test, so let the theme switches be immediate.
    media.setReduced(true)
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    fireEvent.click(screen.getByRole('button', { name: 'Light' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expectCursorPersisted(initial, ring, dot)

    fireEvent.click(screen.getByRole('button', { name: 'Evening' }))
    expect(document.documentElement.dataset.theme).toBe('evening')
    expectCursorPersisted(initial, ring, dot)

    fireEvent.click(screen.getByRole('button', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expectCursorPersisted(initial, ring, dot)
  })

  it('mounts once from the intro through the gate to the landing page', async () => {
    window.sessionStorage.clear()
    window.history.replaceState({}, '', '/')
    const user = userEvent.setup()
    render(<App />)

    const intro = document.querySelector('.intro')
    expect(intro).not.toBeNull()
    const initial = cursorElement()

    fireEvent.animationEnd(intro as Element)
    await screen.findByRole('heading', { name: 'Choose your language' })
    expect(cursorElement()).toBe(initial)

    await user.click(screen.getByRole('button', { name: 'English' }))
    await screen.findByRole('heading', {
      name: 'What do you want to search for?',
    })
    expect(cursorElement()).toBe(initial)
    expect(document.querySelectorAll('.custom-cursor__ring')).toHaveLength(1)
    expect(document.querySelectorAll('.custom-cursor__dot')).toHaveLength(1)
  })
})
