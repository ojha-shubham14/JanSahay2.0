/**
 * Helpers for deploying the app under a sub-path (for example GitHub Pages'
 * /JanSahay2.0/) while keeping routes app-relative in React state.
 *
 * In development and tests Vite's BASE_URL is "/", so every helper is an
 * identity operation there.
 */

const EXTERNAL_URL = /^[a-z][a-z0-9+.-]*:/i

export function normalizeBaseUrl(base: string): string {
  if (base === '' || base === '/') {
    return '/'
  }
  const trimmed = base.replace(/^\/+|\/+$/g, '')
  return trimmed === '' ? '/' : `/${trimmed}/`
}

/** The configured Vite base, always starting and ending with "/". */
export function appBaseUrl(): string {
  return normalizeBaseUrl(import.meta.env.BASE_URL)
}

/**
 * Turn a browser pathname into the app-relative path the router matches.
 * Unknown prefixes are returned unchanged so a missing route still lands on
 * the not-found page.
 */
export function stripBase(
  pathname: string,
  base: string = appBaseUrl(),
): string {
  const normalized = normalizeBaseUrl(base)
  if (normalized === '/') {
    return pathname === '' ? '/' : pathname
  }
  const prefix = normalized.slice(0, -1)
  if (pathname === prefix) {
    return '/'
  }
  if (pathname.startsWith(`${prefix}/`)) {
    const rest = pathname.slice(prefix.length)
    return rest === '' ? '/' : rest
  }
  return pathname === '' ? '/' : pathname
}

/**
 * Prefix an internal app-relative URL (path, query and hash) with the base.
 * External URLs and links that already start with the base are left alone.
 */
export function withBase(to: string, base: string = appBaseUrl()): string {
  if (EXTERNAL_URL.test(to) || to.startsWith('//')) {
    return to
  }
  const normalized = normalizeBaseUrl(base)
  if (normalized === '/') {
    return to.startsWith('/') || to.startsWith('?') || to.startsWith('#')
      ? to
      : `/${to}`
  }
  if (to === normalized || to.startsWith(normalized)) {
    return to
  }
  if (to.startsWith('/')) {
    return `${normalized}${to.slice(1)}`
  }
  return `${normalized}${to}`
}

export interface SplitTarget {
  pathname: string
  search: string
  hash: string
}

/** Split an app-relative target into path, query and hash without a URL base. */
export function splitTarget(target: string): SplitTarget {
  let rest = target
  let hash = ''
  const hashIndex = rest.indexOf('#')
  if (hashIndex !== -1) {
    hash = rest.slice(hashIndex)
    rest = rest.slice(0, hashIndex)
  }
  let search = ''
  const searchIndex = rest.indexOf('?')
  if (searchIndex !== -1) {
    search = rest.slice(searchIndex)
    rest = rest.slice(0, searchIndex)
  }
  return { pathname: rest === '' ? '/' : rest, search, hash }
}
