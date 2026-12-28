import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  ApiRequestError,
  REQUEST_TIMEOUT_MS,
  SLOW_SERVER_ERROR_MESSAGE,
  getCategoryGroups,
  getProgram,
  getProgramIdsByCategory,
  getPrograms,
  getQuestions,
  messageFromBody,
  postMatch,
  postNearbyBanks,
  toErrorMessage,
} from './client'

function responseWith(
  body: unknown,
  { status = 200, raw }: { status?: number; raw?: string } = {},
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(raw ?? JSON.stringify(body)),
  } as Response
}

function stubFetch(
  handler: (url: string, init?: RequestInit) => Promise<Response>,
) {
  const fetchMock = vi.fn(
    (input: RequestInfo | URL, init?: RequestInit) =>
      handler(String(input), init),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('messageFromBody', () => {
  it('reads the message from our error envelope and ignores non-string fields', () => {
    const message = messageFromBody({
      error: {
        code: 'program_not_found',
        message: 'Program 99 was not found.',
        fields: { program_id: 99, nested: { ok: false } },
      },
    })

    expect(message).toBe('Program 99 was not found.')
    expect(message).not.toContain('[object Object]')
  })

  it('reads a string detail from the framework error shape', () => {
    expect(messageFromBody({ detail: 'Not Found' })).toBe('Not Found')
  })

  it('joins a list of validation detail entries', () => {
    expect(
      messageFromBody({ detail: [{ msg: 'bad group' }, { msg: 'bad limit' }] }),
    ).toBe('bad group bad limit')
  })
})

describe('toErrorMessage', () => {
  it('uses an Error message and falls back for anything else', () => {
    expect(toErrorMessage(new Error('boom'))).toBe('boom')
    expect(toErrorMessage('a string')).toBe(
      'Something went wrong. Please try again.',
    )
  })
})

describe('client requests', () => {
  it('returns category groups from a JSON array', async () => {
    const groups = [{ id: 1, code: 'student', name: 'STUDENT' }]
    stubFetch(() => Promise.resolve(responseWith(groups)))

    await expect(getCategoryGroups()).resolves.toEqual(groups)
  })

  it('surfaces the message from an {error:...} failure', async () => {
    stubFetch(() =>
      Promise.resolve(
        responseWith(
          {
            error: {
              code: 'validation_error',
              message: 'Request validation failed',
              fields: { limit: 'must be 1 or more' },
            },
          },
          { status: 422 },
        ),
      ),
    )

    await expect(getCategoryGroups()).rejects.toThrow(
      'Request validation failed',
    )
  })

  it('surfaces a {detail:...} failure', async () => {
    stubFetch(() =>
      Promise.resolve(responseWith({ detail: 'Not Found' }, { status: 404 })),
    )

    await expect(getCategoryGroups()).rejects.toThrow('Not Found')
  })

  it('falls back to the status when the failure body is not JSON', async () => {
    stubFetch(() =>
      Promise.resolve(
        responseWith(null, { status: 500, raw: '<html>oops</html>' }),
      ),
    )

    await expect(getCategoryGroups()).rejects.toThrow(
      'Request failed with status 500.',
    )
  })

  it('turns a network rejection into a readable message', async () => {
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')))

    await expect(getCategoryGroups()).rejects.toThrow(
      'Could not reach the server. Check that the backend is running.',
    )
  })

  it('aborts a request that hangs too long and explains the server may be waking up', async () => {
    vi.useFakeTimers()
    try {
      stubFetch(
        (_url, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'))
            })
          }),
      )

      const pending = getCategoryGroups().catch((caught: unknown) => caught)
      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)
      const error = await pending

      expect(error).toBeInstanceOf(Error)
      expect((error as Error).message).toBe(SLOW_SERVER_ERROR_MESSAGE)
      expect((error as Error).message).toMatch(/waking up/i)
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps a caller abort distinct from a slow-server timeout', async () => {
    const controller = new AbortController()
    const abortError = new DOMException('Aborted', 'AbortError')
    stubFetch((_url, init) => {
      return new Promise<Response>((_resolve, reject) => {
        if (init?.signal?.aborted) {
          reject(abortError)
          return
        }
        init?.signal?.addEventListener('abort', () => {
          reject(abortError)
        })
        controller.signal.addEventListener('abort', () => {
          // The request wrapper mirrors the caller abort into its own signal.
        })
      })
    })

    const pending = getCategoryGroups(controller.signal).catch(
      (caught: unknown) => caught,
    )
    controller.abort()
    const error = await pending

    expect(error).toBe(abortError)
  })

  it('requests programs with the group code and limit', async () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(
        responseWith({ items: [], total: 0, limit: 20, offset: 0 }),
      ),
    )

    await getPrograms('student', { limit: 5 })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      '/programs?group=student&limit=5',
    )
  })

  it('rejects an unexpected programs response shape', async () => {
    stubFetch(() => Promise.resolve(responseWith({ status: 'ok' })))

    await expect(getPrograms('student')).rejects.toThrow(
      'The server returned an unexpected response.',
    )
  })

  it('returns a program detail', async () => {
    const detail = {
      id: 5,
      name: 'Test Scheme',
      benefit_variants: [],
      sources: [],
      eligibility_rules: [],
    }
    stubFetch(() => Promise.resolve(responseWith(detail)))

    await expect(getProgram(5)).resolves.toMatchObject({ id: 5 })
  })

  it('keeps a 404 distinguishable from other failures', async () => {
    stubFetch(() =>
      Promise.resolve(
        responseWith(
          {
            error: {
              code: 'program_not_found',
              message: 'Program 99 was not found.',
              fields: { program_id: 99 },
            },
          },
          { status: 404 },
        ),
      ),
    )

    const error = await getProgram(99).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiRequestError)
    expect(error).toMatchObject({
      status: 404,
      code: 'program_not_found',
      message: 'Program 99 was not found.',
      fields: { program_id: 99 },
    })
  })

  it('leaves fields null when the error body has no fields object', async () => {
    stubFetch(() =>
      Promise.resolve(responseWith({ detail: 'Not Found' }, { status: 404 })),
    )

    const error = await getProgram(99).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiRequestError)
    expect(error).toMatchObject({ fields: null })
  })
})

describe('matching requests', () => {
  const question = {
    id: 1,
    category_id: null,
    field_key: 'age',
    label: 'What is your age?',
    why_we_ask: null,
    answer_type: 'number',
    options_json: null,
    display_order: 1,
    help_text: null,
    depends_on_key: null,
    depends_on_value: null,
  }

  it('returns questions from a JSON array', async () => {
    stubFetch(() => Promise.resolve(responseWith([question])))

    await expect(getQuestions()).resolves.toEqual([question])
  })

  it('rejects a non-array questions response', async () => {
    stubFetch(() => Promise.resolve(responseWith({ items: [] })))

    await expect(getQuestions()).rejects.toThrow(
      'The server returned an unexpected response.',
    )
  })

  it('posts answers as JSON to /match', async () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(
        responseWith({ disclaimer: 'Draft comparison only.', results: [] }),
      ),
    )

    await postMatch({ age: 30 })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('/match')
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: { age: 30 } }),
    })
  })

  it('rejects an unexpected match response shape', async () => {
    stubFetch(() =>
      Promise.resolve(responseWith({ disclaimer: 'x', results: 'nope' })),
    )

    await expect(postMatch({})).rejects.toThrow(
      'The server returned an unexpected response.',
    )
  })

  it('exposes 422 field errors, including non-string values', async () => {
    stubFetch(() =>
      Promise.resolve(
        responseWith(
          {
            error: {
              code: 'validation_error',
              message: 'Request validation failed',
              fields: {
                age: 'Must be a finite number.',
                answers: { detail: 'not a string' },
              },
            },
          },
          { status: 422 },
        ),
      ),
    )

    const error = await postMatch({ age: 'x' }).catch(
      (caught: unknown) => caught,
    )

    expect(error).toBeInstanceOf(ApiRequestError)
    expect(error).toMatchObject({
      status: 422,
      code: 'validation_error',
      message: 'Request validation failed',
      fields: {
        age: 'Must be a finite number.',
        answers: { detail: 'not a string' },
      },
    })
  })
})

describe('getProgramIdsByCategory', () => {
  it('requests one category page and returns its ids', async () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(
        responseWith({
          items: [{ id: 4 }, { id: 9 }],
          total: 2,
          limit: 100,
          offset: 0,
        }),
      ),
    )

    const ids = await getProgramIdsByCategory('education')

    expect(ids).toEqual(new Set([4, 9]))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('category_code=education')
    expect(String(url)).toContain('limit=100')
    expect(String(url)).toContain('offset=0')
  })

  it('follows offset until every reported row is read', async () => {
    const fetchMock = stubFetch((url) => {
      if (url.includes('offset=2')) {
        return Promise.resolve(
          responseWith({
            items: [{ id: 7 }],
            total: 3,
            limit: 100,
            offset: 2,
          }),
        )
      }
      return Promise.resolve(
        responseWith({
          items: [{ id: 4 }, { id: 5 }],
          total: 3,
          limit: 100,
          offset: 0,
        }),
      )
    })

    const ids = await getProgramIdsByCategory('health')

    expect(ids).toEqual(new Set([4, 5, 7]))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('offset=2')
  })

  it('rejects an unexpected programs response shape', async () => {
    stubFetch(() => Promise.resolve(responseWith({ items: 'nope' })))

    await expect(getProgramIdsByCategory('education')).rejects.toThrow(
      'The server returned an unexpected response.',
    )
  })

  it('rejects with a readable message when the request fails', async () => {
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')))

    await expect(getProgramIdsByCategory('education')).rejects.toThrow(
      'Could not reach the server. Check that the backend is running.',
    )
  })

  it('passes an abort through instead of hiding it', async () => {
    const controller = new AbortController()
    controller.abort()
    const abortError = new DOMException('Aborted', 'AbortError')
    stubFetch(() => Promise.reject(abortError))

    const error = await getProgramIdsByCategory(
      'education',
      controller.signal,
    ).catch((caught: unknown) => caught)

    expect(error).toBe(abortError)
  })
})

describe('nearby bank requests', () => {
  const nearbyBody = {
    scheme_slug: 'pm-vidyalaxmi',
    scheme_name: 'PM-Vidyalaxmi',
    radius_meters: 10000,
    branches: [],
    source: { label: 'Official bank list', url: 'https://example.gov.in' },
    disclaimer: 'Branches come from OpenStreetMap.',
  }

  it('posts coordinates in the JSON body, never the query string', async () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(responseWith(nearbyBody)),
    )

    await expect(
      postNearbyBanks('pm-vidyalaxmi', 28.6315, 77.2167),
    ).resolves.toEqual(nearbyBody)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toMatch(/\/banks\/nearby$/)
    expect(String(url)).not.toContain('?')
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheme_slug: 'pm-vidyalaxmi',
        latitude: 28.6315,
        longitude: 77.2167,
      }),
    })
  })

  it('sends optional radius and limit when supplied', async () => {
    const fetchMock = stubFetch(() =>
      Promise.resolve(responseWith(nearbyBody)),
    )

    await postNearbyBanks('pm-vidyalaxmi', 28.6315, 77.2167, {
      radiusMeters: 5000,
      limit: 3,
    })

    const [, init] = fetchMock.mock.calls[0]
    expect(init?.body).toBe(
      JSON.stringify({
        scheme_slug: 'pm-vidyalaxmi',
        latitude: 28.6315,
        longitude: 77.2167,
        radius_meters: 5000,
        limit: 3,
      }),
    )
  })

  it('rejects an unexpected nearby banks response shape', async () => {
    stubFetch(() =>
      Promise.resolve(responseWith({ ...nearbyBody, branches: 'nope' })),
    )

    await expect(
      postNearbyBanks('pm-vidyalaxmi', 28.6315, 77.2167),
    ).rejects.toThrow('The server returned an unexpected response.')
  })

  it('surfaces the server error when branch lookup is unavailable', async () => {
    stubFetch(() =>
      Promise.resolve(
        responseWith(
          {
            error: {
              code: 'bank_lookup_unavailable',
              message: 'Could not look up nearby branches right now.',
              fields: {},
            },
          },
          { status: 503 },
        ),
      ),
    )

    const error = await postNearbyBanks(
      'pm-vidyalaxmi',
      28.6315,
      77.2167,
    ).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiRequestError)
    expect(error).toMatchObject({
      status: 503,
      code: 'bank_lookup_unavailable',
      message: 'Could not look up nearby branches right now.',
    })
  })
})
