import { render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DICTIONARIES } from '../i18n/dictionary'
import { IntroAnimation } from './IntroAnimation'
import { LanguageProvider } from '../i18n/LanguageProvider'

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

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('IntroAnimation', () => {
  it('finishes immediately when reduced motion is requested', async () => {
    stubMatchMedia(true)
    const onDone = vi.fn()

    const { container } = render(
      <LanguageProvider>
        <IntroAnimation onDone={onDone} />
      </LanguageProvider>,
    )

    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1))
    expect(container.querySelector('.intro--static')).not.toBeNull()
  })

  it('plays once and finishes on the CSS animation end', () => {
    stubMatchMedia(false)
    const onDone = vi.fn()

    const { container } = render(
      <LanguageProvider>
        <IntroAnimation onDone={onDone} />
      </LanguageProvider>,
    )

    expect(onDone).not.toHaveBeenCalled()
    expect(container.querySelector('.intro--static')).toBeNull()

    const intro = container.querySelector('.intro')
    expect(intro).not.toBeNull()
    intro?.dispatchEvent(new Event('animationend', { bubbles: true }))

    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('shows JanSahay without the 2.0 suffix in every language', () => {
    stubMatchMedia(false)

    const { container } = render(
      <LanguageProvider>
        <IntroAnimation onDone={vi.fn()} />
      </LanguageProvider>,
    )

    const title = container.querySelector('.intro__line--title')
    expect(title?.textContent).toBe('JanSahay')
    expect(title?.textContent).not.toContain('2.0')
    for (const [code, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary.intro.line1, code).toBe('JanSahay')
    }
  })
})
