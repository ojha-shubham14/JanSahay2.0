import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  FORBIDDEN_WORDS,
  FORBIDDEN_WORDS_ALLOWLIST,
  FORBIDDEN_WORDS_BY_LANGUAGE,
  HEDGE_OR_NEGATION_WORDS,
  MATCH_COPY,
  findForbiddenWordsInLanguage,
  matchStrings,
} from '../pages/matchCopy'
import { formatQuestionOfTotal } from '../pages/matchWizard'
import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES } from './types'

function textEntries(value: unknown, prefix = ''): Array<[string, string]> {
  if (typeof value === 'string') {
    return [[prefix, value]]
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, entry]) =>
      textEntries(entry, prefix === '' ? key : `${prefix}.${key}`),
    )
  }
  return []
}

function entryAt(value: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (typeof current === 'object' && current !== null) {
      return (current as Record<string, unknown>)[key]
    }
    return undefined
  }, value)
}

describe('translated match copy', () => {
  const englishEntries = textEntries(DICTIONARIES.en.match)
  const englishPaths = englishEntries.map(([path]) => path).sort()

  it('defines every match key in every language as a non-empty string', () => {
    expect(englishPaths.length).toBeGreaterThan(0)

    for (const code of LANGUAGE_CODES) {
      const entries = textEntries(DICTIONARIES[code].match)
      expect(entries.map(([path]) => path).sort(), code).toEqual(englishPaths)

      for (const [path, text] of entries) {
        expect(text.trim(), `${code}.match.${path}`).not.toBe('')
      }
    }
  })

  it('keeps the English match section equal to the existing English copy', () => {
    expect(DICTIONARIES.en.match).toEqual(matchStrings)

    for (const [path, text] of englishEntries) {
      expect(entryAt(MATCH_COPY, path), path).toBe(text)
    }

    expect(MATCH_COPY.progress(1, 3)).toBe('1/3')
    expect(MATCH_COPY.moneyPrefix).toBe('₹')
  })

  it('drops the removed results-only copy keys from every language', () => {
    for (const code of LANGUAGE_CODES) {
      for (const key of [
        'resultsNote',
        'resultsReady',
        'changeAnswers',
        'unaffectedHeading',
        'noMatches',
      ]) {
        expect(
          Object.prototype.hasOwnProperty.call(
            DICTIONARIES[code].match,
            key,
          ),
          `${code}.match.${key}`,
        ).toBe(false)
      }
    }
  })

  it('uses no forbidden program words in any language', () => {
    for (const code of LANGUAGE_CODES) {
      for (const [path, text] of textEntries(DICTIONARIES[code])) {
        expect(
          findForbiddenWordsInLanguage(text, code, path),
          `${code}.${path}: ${text}`,
        ).toEqual([])
      }
    }
  })

  it('allowlists only the exact hedged or negated status keys', () => {
    expect(Object.keys(FORBIDDEN_WORDS_ALLOWLIST).sort()).toEqual([
      'match.status.notEligible',
      'match.status.potentiallyEligible',
    ])

    const allForbidden = new Set(
      [
        ...FORBIDDEN_WORDS,
        ...Object.values(FORBIDDEN_WORDS_BY_LANGUAGE).flat(),
      ].map((word) => word.toLowerCase()),
    )
    for (const [key, words] of Object.entries(FORBIDDEN_WORDS_ALLOWLIST)) {
      expect(words.length, key).toBeGreaterThan(0)
      for (const word of words) {
        expect(allForbidden.has(word.toLowerCase()), `${key}: ${word}`)
          .toBe(true)
      }
    }

    for (const code of LANGUAGE_CODES) {
      for (const key of Object.keys(FORBIDDEN_WORDS_ALLOWLIST)) {
        const text = entryAt(DICTIONARIES[code], key)
        expect(typeof text, `${code}.${key}`).toBe('string')
        expect(
          findForbiddenWordsInLanguage(text as string, code, key),
          `${code}.${key}`,
        ).toEqual([])
      }
    }
  })

  it('keeps every allowlisted label hedged or negated in every language', () => {
    for (const code of LANGUAGE_CODES) {
      const markers = HEDGE_OR_NEGATION_WORDS[code]
      expect(markers.length, code).toBeGreaterThan(0)

      for (const key of Object.keys(FORBIDDEN_WORDS_ALLOWLIST)) {
        const text = (entryAt(DICTIONARIES[code], key) as string).toLowerCase()
        expect(
          markers.some((marker) => text.includes(marker.toLowerCase())),
          `${code}.${key}: ${text}`,
        ).toBe(true)
      }
    }
  })

  it('still fails the same label under any other key or without a key', () => {
    const label = DICTIONARIES.en.match.status.potentiallyEligible
    expect(label).toContain('eligible')
    expect(findForbiddenWordsInLanguage(label, 'en')).toContain('eligible')
    expect(
      findForbiddenWordsInLanguage(label, 'en', 'match.exploreMore'),
    ).toContain('eligible')
    expect(
      findForbiddenWordsInLanguage(
        label,
        'en',
        'match.status.moreInformationNeeded',
      ),
    ).toContain('eligible')
    expect(
      findForbiddenWordsInLanguage(
        label,
        'en',
        'match.status.potentiallyEligible.extra',
      ),
    ).toContain('eligible')
  })

  it('rejects a bare forbidden root even under an allowlisted key', () => {
    expect(
      findForbiddenWordsInLanguage(
        'Eligible',
        'en',
        'match.status.potentiallyEligible',
      ),
    ).toContain('eligible')
    expect(
      findForbiddenWordsInLanguage(
        'Not approved',
        'en',
        'match.status.notEligible',
      ),
    ).toContain('approved')

    for (const code of LANGUAGE_CODES) {
      if (code === 'en') {
        continue
      }
      for (const root of FORBIDDEN_WORDS_BY_LANGUAGE[code]) {
        expect(
          findForbiddenWordsInLanguage(root, code, 'match.status.notEligible'),
          `${code}: ${root}`,
        ).toContain(root)
      }
    }
  })

  it('defines the three status labels in every language', () => {
    expect(DICTIONARIES.en.match.status).toEqual({
      potentiallyEligible: 'Potentially eligible',
      notEligible: 'Not eligible',
      moreInformationNeeded: 'More information needed',
    })

    for (const code of LANGUAGE_CODES) {
      const { status } = DICTIONARIES[code].match

      for (const key of [
        'potentiallyEligible',
        'notEligible',
        'moreInformationNeeded',
      ] as const) {
        expect(status[key].trim(), `${code}.status.${key}`).not.toBe('')
        if (code !== 'en') {
          expect(status[key], `${code}.status.${key}`).not.toBe(
            DICTIONARIES.en.match.status[key],
          )
        }
      }
    }
  })

  it('never calls a match result eligible, approved or an application', () => {
    for (const code of LANGUAGE_CODES) {
      const { matches, unknown, does_not_match } =
        DICTIONARIES[code].match.outcomeGroups

      for (const text of [matches, unknown, does_not_match]) {
        expect(findForbiddenWordsInLanguage(text, code), `${code}: ${text}`)
          .toEqual([])
      }
    }
  })

  it('keeps the unused keys in English in every language', () => {
    const unused: Array<[string, string]> = [
      ['listingIntro', DICTIONARIES.en.match.listingIntro],
      ['formIntro', DICTIONARIES.en.match.formIntro],
      ['formNote', DICTIONARIES.en.match.formNote],
      ['submit', DICTIONARIES.en.match.submit],
      ['ruleStatus.excluded', DICTIONARIES.en.match.ruleStatus.excluded],
      ['ruleStatus.clear', DICTIONARIES.en.match.ruleStatus.clear],
    ]

    for (const code of LANGUAGE_CODES) {
      for (const [path, english] of unused) {
        expect(entryAt(DICTIONARIES[code].match, path), `${code}.${path}`)
          .toBe(english)
      }
    }
  })

  it('defines the results Explore copy with draft translations', () => {
    expect(DICTIONARIES.en.match.explore).toBe('Explore')
    expect(DICTIONARIES.en.match.viewSchemePage).toBe('View full scheme page')

    for (const code of LANGUAGE_CODES) {
      const { explore, viewSchemePage } = DICTIONARIES[code].match
      expect(explore.trim(), `${code}.explore`).not.toBe('')
      expect(viewSchemePage.trim(), `${code}.viewSchemePage`).not.toBe('')

      if (code !== 'en') {
        expect(explore, code).not.toBe(DICTIONARIES.en.match.explore)
        expect(viewSchemePage, code).not.toBe(
          DICTIONARIES.en.match.viewSchemePage,
        )
      }

      for (const text of [explore, viewSchemePage]) {
        expect(
          findForbiddenWordsInLanguage(text, code),
          `${code}: ${text}`,
        ).toEqual([])
      }
    }
  })

  it('flags the new hi/kn/ta/te strings as draft translations', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/i18n/dictionary.ts'),
      'utf8',
    )

    for (const code of ['hi', 'kn', 'ta', 'te']) {
      const start = source.indexOf(`const ${code}: Dictionary = {`)
      expect(start, code).toBeGreaterThan(-1)
      const end = source.indexOf('\n}', start)
      const lines = source.slice(start, end).split('\n')

      for (const key of [
        'explore',
        'exploreMore',
        'viewSchemePage',
        'potentiallyEligible',
        'notEligible',
        'moreInformationNeeded',
      ]) {
        const index = lines.findIndex((line) =>
          line.trimStart().startsWith(`${key}:`),
        )
        expect(index, `${code}.${key}`).toBeGreaterThan(0)
        expect(lines[index - 1], `${code}.${key}`).toContain(
          'draft translation, needs native review',
        )
      }
    }
  })

  it('still detects every translated root when it is written on its own', () => {
    for (const code of LANGUAGE_CODES) {
      if (code === 'en') {
        continue
      }
      for (const root of FORBIDDEN_WORDS_BY_LANGUAGE[code]) {
        expect(findForbiddenWordsInLanguage(root, code), root).toContain(root)
      }
    }
  })

  it('checks the English list in every language too', () => {
    for (const word of FORBIDDEN_WORDS) {
      for (const code of LANGUAGE_CODES) {
        expect(
          findForbiddenWordsInLanguage(`A sentence with ${word} in it.`, code),
          `${code}: ${word}`,
        ).toContain(word)
      }
    }
  })

  it('provides a clean question counter and input hints in every language', () => {
    const englishCounter = DICTIONARIES.en.match.questionOfTotal

    for (const code of LANGUAGE_CODES) {
      const { questionOfTotal, placeholderMoney, placeholderNumber } =
        DICTIONARIES[code].match

      expect(questionOfTotal, code).toContain('{current}')
      expect(questionOfTotal, code).toContain('{total}')
      expect(placeholderMoney.trim(), code).not.toBe('')
      expect(placeholderNumber.trim(), code).not.toBe('')

      const texts = [
        formatQuestionOfTotal(questionOfTotal, { current: 1, total: 5 }),
        placeholderMoney,
        placeholderNumber,
      ]

      for (const text of texts) {
        expect(findForbiddenWordsInLanguage(text, code), `${code}: ${text}`)
          .toEqual([])
      }

      if (code !== 'en') {
        expect(questionOfTotal, code).not.toBe(englishCounter)
      }
    }
  })
})
