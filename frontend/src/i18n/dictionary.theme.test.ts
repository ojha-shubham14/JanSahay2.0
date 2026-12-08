import { describe, expect, it } from 'vitest'

import { findForbiddenWords } from '../pages/matchCopy'
import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES } from './types'

describe('theme copy', () => {
  it('has no forbidden program words in any language', () => {
    for (const code of LANGUAGE_CODES) {
      const { groupLabel, light, dark, system } = DICTIONARIES[code].theme

      for (const text of [groupLabel, light, dark, system]) {
        expect(findForbiddenWords(text), `${code}: ${text}`).toEqual([])
      }
    }
  })
})
