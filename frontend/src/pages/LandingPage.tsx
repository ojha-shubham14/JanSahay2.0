import { useEffect, useState } from 'react'

import { getCategoryGroups, toErrorMessage } from '../api/client'
import type { CategoryGroup } from '../api/types'
import { ChoiceCard } from '../components/ChoiceCard'
import { SchemeCarousel } from '../components/SchemeCarousel'
import { TypewriterText } from '../components/TypewriterText'
import { getFeaturedSchemeImages } from '../data/schemeImages'
import { useLanguage } from '../i18n/languageContext'
import { CATEGORY_CODES } from './landingCategories'
import type { CategoryCode } from './landingCategories'
import { navigate } from '../hooks/useRoute'
import { useSearchFlow } from '../state/searchFlowContext'

type GroupsState =
  | { status: 'loading' }
  | { status: 'ready'; groups: CategoryGroup[] }
  | { status: 'error'; message: string }

const FAQ_KEYS = [
  'whatIs',
  'government',
  'matchMeaning',
  'answerAll',
  'saved',
  'location',
  'submitForm',
  'infoFinal',
  'languagesThemes',
] as const

function findCategory(groups: CategoryGroup[], code: CategoryCode) {
  for (const group of groups) {
    const category = group.categories.find((entry) => entry.code === code)
    if (category !== undefined) {
      return category
    }
  }
  return null
}

export function LandingPage() {
  const { dict } = useLanguage()
  const { setCategory } = useSearchFlow()
  const [groupsState, setGroupsState] = useState<GroupsState>({
    status: 'loading',
  })
  const [selected, setSelected] = useState<CategoryCode | ''>('')
  const [problem, setProblem] = useState<string | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    getCategoryGroups(controller.signal)
      .then((groups) => {
        if (isCurrent) {
          setGroupsState({ status: 'ready', groups })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent || controller.signal.aborted) {
          return
        }
        setGroupsState({ status: 'error', message: toErrorMessage(error) })
      })

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [loadAttempt])

  function handleRetry() {
    setGroupsState({ status: 'loading' })
    setProblem(null)
    setLoadAttempt((attempt) => attempt + 1)
  }

  function handleContinue() {
    if (selected === '' || groupsState.status !== 'ready') {
      return
    }
    const category = findCategory(groupsState.groups, selected)
    if (category === null) {
      setProblem(dict.landing.categoryError)
      return
    }
    setProblem(null)
    setCategory({
      code: category.code,
      id: category.id,
      name: category.name,
    })
    navigate('/match')
  }

  const canContinue = selected !== '' && groupsState.status === 'ready'

  const featuredCards = getFeaturedSchemeImages().map((entry) => {
    const copy = dict.landing.featured[entry.slug]
    return {
      id: entry.slug,
      image: entry.image,
      label: copy.label,
      alt: copy.alt,
      hasBurnedInName: entry.hasBurnedInName,
      to: `/schemes/${entry.slug}`,
      ctaLabel: dict.match.exploreMore,
    }
  })

  return (
    <div className="landing">
      <SchemeCarousel
        restingHeading={dict.landing.carousel.restingHeading}
        eyebrow={dict.landing.carousel.eyebrow}
        heading={dict.landing.carousel.heading}
        cards={featuredCards}
      />

      <h1 className="landing__heading" aria-label={dict.landing.heading}>
        <span className="landing__heading-question" aria-hidden="true">
          {dict.landing.heading}
        </span>
        <TypewriterText
          phrases={dict.landing.typewriterPhrases}
          staticText={dict.landing.typewriterPhrases[0]}
          className="landing__heading-word"
        />
      </h1>

      <div className="landing__choices">
        <ChoiceCard
          title={dict.landing.schemesTitle}
          description={dict.landing.schemesBody}
        >
          <label className="landing__label" htmlFor="landing-category">
            {dict.landing.categoryLabel}
          </label>
          <select
            className="landing__select"
            id="landing-category"
            value={selected}
            onChange={(event) => {
              setSelected(event.target.value as CategoryCode | '')
              setProblem(null)
            }}
          >
            <option value="">{dict.landing.categoryPlaceholder}</option>
            {CATEGORY_CODES.map((code) => (
              <option key={code} value={code}>
                {dict.landing.categories[code]}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="button"
            onClick={handleContinue}
            disabled={!canContinue}
          >
            {dict.landing.continueLabel}
          </button>
          {groupsState.status === 'loading' && (
            <p className="landing__note" role="status">
              {dict.landing.loading}
            </p>
          )}
          {groupsState.status === 'error' && (
            <div className="landing__error-block">
              <p className="landing__error" role="alert">
                {groupsState.message}
              </p>
              <button
                type="button"
                className="button button--secondary landing__retry"
                onClick={handleRetry}
              >
                {dict.landing.retryLabel}
              </button>
            </div>
          )}
          {problem !== null && (
            <p className="landing__error" role="alert">
              {problem}
            </p>
          )}
        </ChoiceCard>

        <ChoiceCard
          title={dict.landing.comingSoonTitle}
          description={dict.landing.comingSoonBody}
          badge={dict.landing.comingSoonBadge}
          disabled
        />
      </div>

      <p className="landing__english-note">{dict.landing.englishNote}</p>

      <section
        className="landing-faq"
        id="faqs"
        aria-labelledby="landing-faq-heading"
      >
        <h2 className="landing-faq__heading" id="landing-faq-heading">
          {dict.landing.faq.heading}
        </h2>
        <div className="landing-faq__list">
          {FAQ_KEYS.map((key) => {
            const copy = dict.landing.faq[key]
            return (
              <details className="landing-faq__item" key={key}>
                <summary>{copy.question}</summary>
                <p className="landing-faq__answer">{copy.answer}</p>
              </details>
            )
          })}
        </div>
      </section>
    </div>
  )
}
