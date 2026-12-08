import { describe, expect, it } from 'vitest'

import { DICTIONARIES, LANGUAGE_NAMES } from './dictionary'
import { LANGUAGE_CODES } from './types'

function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') {
    return [prefix]
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, entry]) =>
      keyPaths(entry, prefix === '' ? key : `${prefix}.${key}`),
    )
  }
  return [prefix]
}

function strings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value]
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(strings)
  }
  return []
}

describe('translation dictionary', () => {
  const englishPaths = keyPaths(DICTIONARIES.en).sort()

  it('defines every language', () => {
    expect(Object.keys(DICTIONARIES).sort()).toEqual(
      [...LANGUAGE_CODES].sort(),
    )
    expect(Object.keys(LANGUAGE_NAMES).sort()).toEqual(
      [...LANGUAGE_CODES].sort(),
    )
  })

  it('has the same key set in all five languages', () => {
    for (const code of LANGUAGE_CODES) {
      expect(keyPaths(DICTIONARIES[code]).sort()).toEqual(englishPaths)
    }
  })

  it('has no empty strings in any language', () => {
    for (const code of LANGUAGE_CODES) {
      for (const text of strings(DICTIONARIES[code])) {
        expect(text.trim(), `${code} has an empty string`).not.toBe('')
      }
    }
  })
})
