import { describe, expect, it } from 'vitest'

import {
  DRAFT_BADGE_TEXT,
  FORBIDDEN_WORDS,
  MATCH_COPY,
  findForbiddenWords,
  findForbiddenWordsInLanguage,
} from './matchCopy'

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

describe('match copy', () => {
  it('keeps the exact approved draft badge text', () => {
    expect(DRAFT_BADGE_TEXT).toBe('Draft · not verified')
  })

  it('uses none of the forbidden words outside the exact badge and allowlisted keys', () => {
    expect(findForbiddenWords(DRAFT_BADGE_TEXT)).toEqual([])

    for (const [path, text] of textEntries(MATCH_COPY)) {
      expect(
        findForbiddenWordsInLanguage(text, 'en', `match.${path}`),
        path,
      ).toEqual([])
    }
  })

  it('still detects every forbidden word when it is written on its own', () => {
    for (const word of FORBIDDEN_WORDS) {
      expect(findForbiddenWords(`A sentence with ${word} in it.`)).toContain(
        word,
      )
    }
  })

  it('does not allow a near miss of the badge text', () => {
    expect(findForbiddenWords('Draft - not verified')).toContain('verified')
    expect(findForbiddenWords('Draft · verified')).toContain('verified')
  })
})
