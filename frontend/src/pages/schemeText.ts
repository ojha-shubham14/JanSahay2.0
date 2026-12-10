import type { ProgramDetail } from '../api/types'

import { DRAFT_BADGE_TEXT } from './matchCopy'

/** Headings written by the UI; API text is inserted unchanged underneath. */
export interface SchemeTextLabels {
  summary: string
  benefit: string
  authority: string
  rules: string
  sources: string
}

const FILE_PREFIX = 'jansahay-scheme-'

export function schemeTextFileName(programId: number): string {
  return `${FILE_PREFIX}${programId}.txt`
}

function present(value: string | null): value is string {
  return value !== null && value.trim() !== ''
}

/**
 * Build the plain-text export from one loaded scheme detail. It only reads
 * the detail object, so user answers and match results cannot leak into it.
 *
 * Sections with no data are omitted; the draft notice always comes near the
 * top, matching the on-screen badge.
 */
export function buildSchemeText(
  program: ProgramDetail,
  labels: SchemeTextLabels,
): string {
  const lines: string[] = [program.name, DRAFT_BADGE_TEXT]

  function addSection(heading: string, value: string | null) {
    if (!present(value)) {
      return
    }
    lines.push('', heading, value.trim())
  }

  addSection(labels.summary, program.summary)
  addSection(labels.benefit, program.benefit_text)
  addSection(labels.authority, program.implementing_authority)

  const rules = program.eligibility_rules
    .map((rule) => rule.description)
    .filter(present)
  if (rules.length > 0) {
    lines.push('', labels.rules, ...rules.map((rule) => `- ${rule.trim()}`))
  }

  const sources = program.sources
    .map((source) => ({
      title: source.title.trim(),
      url: source.url.trim(),
    }))
    .filter((source) => source.title !== '' || source.url !== '')
  if (sources.length > 0) {
    lines.push('', labels.sources)
    for (const source of sources) {
      if (source.title !== '' && source.url !== '') {
        lines.push(`- ${source.title}`, `  ${source.url}`)
      } else {
        lines.push(`- ${source.title || source.url}`)
      }
    }
  }

  return `${lines.join('\n')}\n`
}
