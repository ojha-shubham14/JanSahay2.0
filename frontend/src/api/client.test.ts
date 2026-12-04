import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  ApiRequestError,
  getCategoryGroups,
  getProgram,
  getPrograms,
  messageFromBody,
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

function stubFetch(handler: (url: string) => Promise<Response>) {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    handler(String(input)),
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
    })
  })
})
