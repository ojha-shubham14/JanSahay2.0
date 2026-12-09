import { describe, expect, it } from 'vitest'

import { findForbiddenWordsInLanguage } from '../pages/matchCopy'
import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES } from './types'

describe('header menu copy', () => {
  it('has no forbidden program words in any language', () => {
    for (const code of LANGUAGE_CODES) {
      const menu = DICTIONARIES[code].menu

      for (const text of Object.values(menu)) {
        expect(findForbiddenWordsInLanguage(text, code), `${code}: ${text}`).toEqual(
          [],
        )
      }
    }
  })
})
