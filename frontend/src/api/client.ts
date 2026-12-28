import type {
  CategoryGroup,
  MatchResponse,
  NearbyBanksResponse,
  ProgramDetail,
  ProgramListItem,
  ProgramListResponse,
  Question,
} from './types'

const DEFAULT_BASE_URL = 'http://localhost:8000/api/v1'
const NETWORK_ERROR_MESSAGE =
  'Could not reach the server. Check that the backend is running.'

/**
 * Requests give up after this long. Hosted backends can take several seconds
 * to wake from an idle state, so the limit leaves room for a cold start while
 * still replacing an endless spinner with an explanation and a retry.
 */
export const REQUEST_TIMEOUT_MS = 20_000
export const SLOW_SERVER_ERROR_MESSAGE =
  'The server is taking too long to respond. It may be waking up — please try again in a moment.'

function apiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function messageFromDetail(detail: unknown): string | null {
  if (typeof detail === 'string' && detail.trim() !== '') {
    return detail
  }
  if (Array.isArray(detail)) {
    const parts = detail
      .map((entry) => {
        if (isRecord(entry) && typeof entry.msg === 'string') {
          return entry.msg
        }
        if (typeof entry === 'string') {
          return entry
        }
        return null
      })
      .filter((entry): entry is string => entry !== null)
    if (parts.length > 0) {
      return parts.join(' ')
    }
    return 'The request was rejected.'
  }
  if (isRecord(detail)) {
    try {
      return JSON.stringify(detail)
    } catch {
      return 'The request was rejected.'
    }
  }
  return null
}

/**
 * Turn any body shape the API can produce into one readable sentence.
 *
 * - our errors: {"error": {"code", "message", "fields"}}
 * - framework edges: {"detail": ...} (string, list or object)
 *
 * `fields` values are not always strings, so they are never rendered here;
 * only `message` is used. Bodies with no usable text return null.
 */
export function messageFromBody(body: unknown): string | null {
  if (!isRecord(body)) {
    return null
  }
  if (isRecord(body.error)) {
    if (typeof body.error.message === 'string' && body.error.message.trim()) {
      return body.error.message
    }
    if (typeof body.error.code === 'string' && body.error.code.trim()) {
      return body.error.code
    }
  }
  return messageFromDetail(body.detail)
}

/**
 * Single helper the UI uses to turn a thrown value into user-facing text.
 * Handles network failures, API error bodies and anything unexpected.
 */
export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.trim() !== '') {
      return error.message
    }
  }
  return 'Something went wrong. Please try again.'
}

export function isAbortError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.name === 'AbortError'
  }
  return (
    typeof DOMException !== 'undefined' &&
    error instanceof DOMException &&
    error.name === 'AbortError'
  )
}

/**
 * A failed HTTP response, kept distinct from network failures so pages can
 * react to a 404 instead of offering a pointless Retry.
 */
export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string | null
  /** The `error.fields` object from our error body, when present. */
  readonly fields: Record<string, unknown> | null

  constructor(
    status: number,
    message: string,
    code: string | null = null,
    fields: Record<string, unknown> | null = null,
  ) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

function errorCodeFromBody(body: unknown): string | null {
  if (isRecord(body) && isRecord(body.error)) {
    if (typeof body.error.code === 'string' && body.error.code.trim()) {
      return body.error.code
    }
  }
  return null
}

function errorFieldsFromBody(body: unknown): Record<string, unknown> | null {
  if (
    isRecord(body) &&
    isRecord(body.error) &&
    isRecord(body.error.fields)
  ) {
    return body.error.fields
  }
  return null
}

interface RequestJsonOptions {
  signal?: AbortSignal
  method?: 'GET' | 'POST'
  body?: unknown
}

async function requestJson(
  path: string,
  { signal, method = 'GET', body: requestBody }: RequestJsonOptions = {},
): Promise<unknown> {
  const controller = new AbortController()
  let timedOut = false
  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const forwardAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', forwardAbort, { once: true })
    }
  }

  const init: RequestInit = { signal: controller.signal, method }
  if (requestBody !== undefined) {
    init.headers = { 'Content-Type': 'application/json' }
    init.body = JSON.stringify(requestBody)
  }

  try {
    let response: Response
    try {
      response = await fetch(`${apiBaseUrl()}${path}`, init)
    } catch (error) {
      if (timedOut) {
        throw new Error(SLOW_SERVER_ERROR_MESSAGE, { cause: error })
      }
      if (isAbortError(error)) {
        throw error
      }
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error })
    }

    const text = await response.text()
    let body: unknown = null
    if (text.trim() !== '') {
      try {
        body = JSON.parse(text)
      } catch {
        body = null
      }
    }

    if (!response.ok) {
      throw new ApiRequestError(
        response.status,
        messageFromBody(body) ??
          `Request failed with status ${response.status}.`,
        errorCodeFromBody(body),
        errorFieldsFromBody(body),
      )
    }
    if (body === null) {
      throw new Error('The server returned an empty or non-JSON response.')
    }
    return body
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', forwardAbort)
  }
}

export async function getCategoryGroups(
  signal?: AbortSignal,
): Promise<CategoryGroup[]> {
  const body = await requestJson('/category-groups', { signal })
  if (!Array.isArray(body)) {
    throw new Error('The server returned an unexpected response.')
  }
  return body as CategoryGroup[]
}

export interface GetProgramsOptions {
  signal?: AbortSignal
  limit?: number
}

export async function getPrograms(
  groupCode: string,
  { signal, limit = 20 }: GetProgramsOptions = {},
): Promise<ProgramListResponse> {
  const query = `?group=${encodeURIComponent(groupCode)}&limit=${limit}`
  const body = await requestJson(`/programs${query}`, { signal })
  if (
    !isRecord(body) ||
    !Array.isArray(body.items) ||
    typeof body.total !== 'number'
  ) {
    throw new Error('The server returned an unexpected response.')
  }
  return {
    items: body.items as ProgramListItem[],
    total: body.total,
    limit: typeof body.limit === 'number' ? body.limit : limit,
    offset: typeof body.offset === 'number' ? body.offset : 0,
  }
}

/**
 * Collect every program id in one category. The programs endpoint caps
 * `limit` at 100, so this follows `offset` until all reported rows are read.
 * Returns ids only; matching results are filtered by their `program_id`.
 */
export async function getProgramIdsByCategory(
  categoryCode: string,
  signal?: AbortSignal,
): Promise<Set<number>> {
  const ids = new Set<number>()
  let offset = 0

  for (;;) {
    const query =
      `?category_code=${encodeURIComponent(categoryCode)}` +
      `&limit=100&offset=${offset}`
    const body = await requestJson(`/programs${query}`, { signal })
    if (
      !isRecord(body) ||
      !Array.isArray(body.items) ||
      typeof body.total !== 'number'
    ) {
      throw new Error('The server returned an unexpected response.')
    }

    for (const item of body.items) {
      if (isRecord(item) && typeof item.id === 'number') {
        ids.add(item.id)
      }
    }

    const pageSize = body.items.length
    offset += pageSize
    if (pageSize === 0 || offset >= body.total) {
      break
    }
  }

  return ids
}

export async function getProgram(
  programId: number,
  signal?: AbortSignal,
): Promise<ProgramDetail> {
  const body = await requestJson(`/programs/${programId}`, { signal })
  if (
    !isRecord(body) ||
    typeof body.id !== 'number' ||
    !Array.isArray(body.benefit_variants) ||
    !Array.isArray(body.sources) ||
    !Array.isArray(body.eligibility_rules)
  ) {
    throw new Error('The server returned an unexpected response.')
  }
  return body as unknown as ProgramDetail
}

export async function getQuestions(
  signal?: AbortSignal,
): Promise<Question[]> {
  const body = await requestJson('/questions', { signal })
  if (!Array.isArray(body)) {
    throw new Error('The server returned an unexpected response.')
  }
  return body as Question[]
}

export async function postMatch(
  answers: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<MatchResponse> {
  const body = await requestJson('/match', {
    method: 'POST',
    body: { answers },
    signal,
  })
  if (
    !isRecord(body) ||
    typeof body.disclaimer !== 'string' ||
    !Array.isArray(body.results)
  ) {
    throw new Error('The server returned an unexpected response.')
  }
  return body as unknown as MatchResponse
}

export interface PostNearbyBanksOptions {
  signal?: AbortSignal
  radiusMeters?: number
  limit?: number
}

export async function postNearbyBanks(
  schemeSlug: string,
  latitude: number,
  longitude: number,
  { signal, radiusMeters, limit }: PostNearbyBanksOptions = {},
): Promise<NearbyBanksResponse> {
  const payload: Record<string, unknown> = {
    scheme_slug: schemeSlug,
    latitude,
    longitude,
  }
  if (radiusMeters !== undefined) {
    payload.radius_meters = radiusMeters
  }
  if (limit !== undefined) {
    payload.limit = limit
  }
  const body = await requestJson('/banks/nearby', {
    method: 'POST',
    body: payload,
    signal,
  })
  if (
    !isRecord(body) ||
    typeof body.scheme_slug !== 'string' ||
    typeof body.scheme_name !== 'string' ||
    typeof body.radius_meters !== 'number' ||
    !Array.isArray(body.branches) ||
    !body.branches.every((branch) => isRecord(branch)) ||
    !isRecord(body.source) ||
    typeof body.source.label !== 'string' ||
    typeof body.source.url !== 'string' ||
    typeof body.disclaimer !== 'string'
  ) {
    throw new Error('The server returned an unexpected response.')
  }
  return body as unknown as NearbyBanksResponse
}
