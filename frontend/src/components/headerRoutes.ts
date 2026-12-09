/**
 * Pure helpers for the header menu. No router import: the app passes in the
 * pathname it already reads from the History-API router.
 */

export type MenuKey = 'home' | 'allSchemes' | 'findSchemes'

/**
 * Which menu item points at the page currently shown. Unknown paths get no
 * active item; a scheme detail path belongs to "All schemes".
 */
export function activeMenuKey(path: string): MenuKey | null {
  if (path === '/' || path === '') {
    return 'home'
  }
  if (
    path === '/schemes' ||
    path === '/schemes/' ||
    /^\/schemes\/[^/]+\/?$/.test(path)
  ) {
    return 'allSchemes'
  }
  if (path === '/match' || path === '/match/') {
    return 'findSchemes'
  }
  return null
}
