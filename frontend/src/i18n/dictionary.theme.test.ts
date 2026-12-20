import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { findForbiddenWords } from '../pages/matchCopy'
import { DICTIONARIES } from './dictionary'
import { LANGUAGE_CODES } from './types'

describe('theme copy', () => {
  it('has no forbidden program words in any language', () => {
    for (const code of LANGUAGE_CODES) {
      const { groupLabel, light, evening, dark, auto, logo } =
        DICTIONARIES[code].theme

      for (const text of [
        groupLabel,
        light,
        evening,
        dark,
        auto,
        logo.light,
        logo.evening,
        logo.dark,
      ]) {
        expect(findForbiddenWords(text), `${code}: ${text}`).toEqual([])
      }
    }
  })

  it('flags every theme and logo string in hi/kn/ta/te as a draft translation', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/i18n/dictionary.ts'),
      'utf8',
    ).replace(/\r\n/g, '\n')

    for (const code of ['hi', 'kn', 'ta', 'te']) {
      const start = source.indexOf(`const ${code}: Dictionary = {`)
      expect(start, code).toBeGreaterThan(-1)
      const end = source.indexOf('\n}', start)
      const lines = source.slice(start, end).split('\n')
      const themeStart = lines.findIndex((line) =>
        line.trimStart().startsWith('theme: {'),
      )
      expect(themeStart, `${code}.theme`).toBeGreaterThan(-1)

      let depth = 0
      let themeEnd = -1
      for (let index = themeStart; index < lines.length; index += 1) {
        for (const character of lines[index] ?? '') {
          if (character === '{') {
            depth += 1
          } else if (character === '}') {
            depth -= 1
            if (depth === 0) {
              themeEnd = index
              break
            }
          }
        }
        if (themeEnd !== -1) {
          break
        }
      }
      expect(themeEnd, `${code}.theme end`).toBeGreaterThan(themeStart)

      const stringLines: number[] = []
      for (let index = themeStart + 1; index < themeEnd; index += 1) {
        if (
          /^\s+(groupLabel|light|evening|dark|auto):\s*'/.test(
            lines[index] ?? '',
          )
        ) {
          stringLines.push(index)
        }
      }
      expect(stringLines, `${code}.theme strings`).toHaveLength(8)
      for (const index of stringLines) {
        expect(lines[index - 1], `${code}.theme line ${index + 1}`).toContain(
          'draft translation, needs native review',
        )
      }
    }
  })
})
