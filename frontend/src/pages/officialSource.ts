import type { ProgramSource } from '../api/types'

/** Source level that marks a program's official page. */
export const OFFICIAL_SOURCE_LEVEL = 'O1'

/**
 * First source in API order that is both an O1 source and served over https.
 * Returns undefined when no source qualifies.
 */
export function pickOfficialSource(
  sources: ProgramSource[],
): ProgramSource | undefined {
  return sources.find(
    (source) =>
      source.source_level === OFFICIAL_SOURCE_LEVEL &&
      source.url.startsWith('https://'),
  )
}
