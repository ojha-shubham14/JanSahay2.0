/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

/** Vitest stubs CSS imports, so the /schemes list rules are read at source. */
const schemesCss = readFileSync(
  resolve(process.cwd(), 'src/styles/schemes.css'),
  'utf8',
).replace(/\r\n/g, '\n')

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function ruleBody(selector: string): string {
  const match = new RegExp(`${escapePattern(selector)}\\s*\\{([^}]*)\\}`).exec(
    schemesCss,
  )
  if (match === null) {
    throw new Error(`CSS rule not found: ${selector}`)
  }
  return match[1] ?? ''
}

describe('/schemes list equal-height styles', () => {
  it('makes every row the same height and pins Explore more to the bottom', () => {
    const list = ruleBody('.scheme-list')
    const item = ruleBody('.scheme-list__item')
    const card = ruleBody('.scheme-card')
    const explore = ruleBody('.scheme-card__explore')

    expect(list).toMatch(/display:\s*grid/)
    expect(list).toMatch(/grid-auto-rows:\s*1fr/)
    expect(item).toMatch(/display:\s*flex/)
    expect(card).toMatch(/display:\s*flex/)
    expect(card).toMatch(/flex-direction:\s*column/)
    expect(explore).toMatch(/margin-top:\s*auto/)
  })
})
