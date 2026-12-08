import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { LanguageGate } from './LanguageGate'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { useLanguage } from '../i18n/languageContext'

function LanguageProbe() {
  const { language } = useLanguage()
  return <p data-testid="chosen-language">{language}</p>
}

function renderGate() {
  return render(
    <LanguageProvider>
      <LanguageGate />
      <LanguageProbe />
    </LanguageProvider>,
  )
}

beforeEach(() => {
  window.sessionStorage.clear()
})

afterEach(() => {
  window.sessionStorage.clear()
})

describe('LanguageGate', () => {
  it('offers exactly the five supported languages', () => {
    renderGate()

    for (const name of ['English', 'हिन्दी', 'ಕನ್ನಡ', 'தமிழ்', 'తెలుగు']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('button')).toHaveLength(5)
  })

  it('stores only the chosen language code in sessionStorage', async () => {
    const user = userEvent.setup()
    renderGate()

    await user.click(screen.getByRole('button', { name: 'ಕನ್ನಡ' }))

    expect(screen.getByTestId('chosen-language')).toHaveTextContent('kn')
    expect(window.sessionStorage.length).toBe(1)
    expect(window.sessionStorage.getItem('jansahay.lang')).toBe('kn')
  })

  it('switches the visible text to the chosen language', async () => {
    const user = userEvent.setup()
    renderGate()

    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))

    expect(
      screen.getByRole('heading', { name: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்' }),
    ).toBeInTheDocument()
  })
})
