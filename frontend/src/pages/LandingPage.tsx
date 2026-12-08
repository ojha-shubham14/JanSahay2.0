import { useEffect, useState } from 'react'

import { getCategoryGroups, toErrorMessage } from '../api/client'
import type { CategoryGroup } from '../api/types'
import { ChoiceCard } from '../components/ChoiceCard'
import { useLanguage } from '../i18n/languageContext'
import { CATEGORY_CODES } from './landingCategories'
import type { CategoryCode } from './landingCategories'
import { navigate } from '../hooks/useRoute'
import { useSearchFlow } from '../state/searchFlowContext'

type GroupsState =
  | { status: 'loading' }
  | { status: 'ready'; groups: CategoryGroup[] }
  | { status: 'error'; message: string }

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
  }, [])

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

  return (
    <div className="landing">
      <h1 className="landing__heading">{dict.landing.heading}</h1>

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
            <p className="landing__error" role="alert">
              {groupsState.message}
            </p>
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
    </div>
  )
}
