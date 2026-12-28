import { useState } from 'react'

import { BackButton } from './components/BackButton'
import { CustomCursor } from './components/CustomCursor'
import { Footer } from './components/Footer'
import { IntroAnimation } from './components/IntroAnimation'
import { Header } from './components/Header'
import { LanguageGate } from './components/LanguageGate'
import { stripBase } from './hooks/basePath'
import { useRoute } from './hooks/useRoute'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/languageContext'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { LandingPage } from './pages/LandingPage'
import { MatchPage } from './pages/MatchPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'
import { SchemeDetailPage } from './pages/SchemeDetailPage'
import { SchemeSlugDetailPage } from './pages/SchemeSlugDetailPage'
import { SchemesPage } from './pages/SchemesPage'
import { MatchFlowProvider } from './state/MatchFlowProvider'
import { SearchFlowProvider } from './state/SearchFlowProvider'
import { ThemeProvider } from './theme/ThemeProvider'

const MAX_PROGRAM_ID = 2147483647

function parseProgramId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > MAX_PROGRAM_ID) {
    return null
  }
  return value
}

function AppShell() {
  const path = useRoute()
  const { hasLanguage } = useLanguage()
  // A fresh load that starts elsewhere never plays the intro later. This state
  // lives for the life of the app, so an in-app return to "/" skips it.
  const [introDone, setIntroDone] = useState(
    () => stripBase(window.location.pathname) !== '/',
  )

  const schemeMatch = /^\/schemes\/([^/]+)\/?$/.exec(path)
  let content
  if (schemeMatch !== null) {
    const rawId = schemeMatch[1]
    const programId = parseProgramId(rawId)
    content =
      programId !== null ? (
        <SchemeDetailPage key={rawId} programId={programId} />
      ) : (
        <SchemeSlugDetailPage key={rawId} slug={rawId} />
      )
  } else if (path === '/match' || path === '/match/') {
    content = <MatchPage />
  } else if (path === '/schemes' || path === '/schemes/') {
    content = <SchemesPage />
  } else if (path === '/contact' || path === '/contact/') {
    content = <ContactPage />
  } else if (path === '/privacy' || path === '/privacy/') {
    content = <PrivacyPage />
  } else if (path === '/terms' || path === '/terms/') {
    content = <TermsPage />
  } else if (path === '/about' || path === '/about/') {
    content = <AboutPage />
  } else if (path === '/' || path === '') {
    if (!introDone) {
      content = (
        <IntroAnimation
          onDone={() => {
            setIntroDone(true)
          }}
        />
      )
    } else if (!hasLanguage) {
      content = <LanguageGate />
    } else {
      content = <LandingPage />
    }
  } else {
    content = (
      <div className="not-found">
        <h1>Page not found</h1>
        <p>The page you asked for does not exist.</p>
        <BackButton to="/" />
      </div>
    )
  }

  const showHeader = hasLanguage && introDone

  return (
    <>
      <main className="page">
        <CustomCursor />

        {showHeader && <Header path={path} />}

        {content}
      </main>

      <Footer />
    </>
  )
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SearchFlowProvider>
          <MatchFlowProvider>
            <AppShell />
          </MatchFlowProvider>
        </SearchFlowProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}

export default App
