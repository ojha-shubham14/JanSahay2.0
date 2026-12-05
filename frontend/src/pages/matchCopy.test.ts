import { describe, expect, it } from 'vitest'

import {
  DRAFT_BADGE_TEXT,
  FORBIDDEN_WORDS,
  MATCH_COPY,
  findForbiddenWords,
} from './matchCopy'

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value]
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectStrings)
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(collectStrings)
  }
  return []
}

describe('match copy', () => {
  const texts = [...collectStrings(MATCH_COPY), DRAFT_BADGE_TEXT]

  it('keeps the exact approved draft badge text', () => {
    expect(DRAFT_BADGE_TEXT).toBe('Draft · not verified')
  })

  it('uses none of the forbidden words outside the exact badge text', () => {
    for (const text of texts) {
      expect(findForbiddenWords(text)).toEqual([])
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
