import { afterEach, describe, expect, it, vi } from 'vitest'

import { inkTransition } from './inkTransition'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason?: unknown) => void
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

class FakeImage {
  src = ''
  decode = vi.fn(async () => undefined)
}

function stubReducedMotion(matches: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion') && matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  )
}

function stubCanvas(): {
  putImageData: ReturnType<typeof vi.fn>
  toBlob: ReturnType<typeof vi.fn>
} {
  const putImageData = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () =>
      ({
        createImageData: (width: number, height: number) => ({
          data: new Uint8ClampedArray(width * height * 4),
          width,
          height,
          colorSpace: 'srgb',
        }),
        putImageData,
      }) as unknown as CanvasRenderingContext2D,
  )
  const toBlob = vi
    .spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementation((callback: BlobCallback) => {
      callback(new Blob(['mask'], { type: 'image/png' }))
    })
  return { putImageData, toBlob }
}

const originalCreateObjectURL = Object.getOwnPropertyDescriptor(
  URL,
  'createObjectURL',
)
const originalRevokeObjectURL = Object.getOwnPropertyDescriptor(
  URL,
  'revokeObjectURL',
)
const originalAnimate = Object.getOwnPropertyDescriptor(
  Element.prototype,
  'animate',
)

const createObjectURL = vi.fn(() => 'blob:ink-mask')
const revokeObjectURL = vi.fn()

function stubUrl(): void {
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: createObjectURL,
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: revokeObjectURL,
  })
}

function stubAnimate(): ReturnType<typeof vi.fn> {
  const animate = vi.fn(
    () => ({ finished: Promise.resolve() }) as unknown as Animation,
  )
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    writable: true,
    value: animate,
  })
  return animate
}

function stubViewTransition(
  finished: Promise<void> = Promise.resolve(),
): ReturnType<typeof vi.fn> {
  const start = vi.fn(
    (callback?: ViewTransitionUpdateCallback | StartViewTransitionOptions) => {
      const update = typeof callback === 'function' ? callback : callback?.update
      if (update) {
        update()
      }
      return {
        ready: Promise.resolve(),
        finished,
        updateCallbackDone: Promise.resolve(),
        skipTransition: vi.fn(),
        types: new Set<string>(),
      } as unknown as ViewTransition
    },
  )
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    writable: true,
    value: start,
  })
  return start
}

function stubViewport(): void {
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(440)
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(1)
}

function makeOrigin(): HTMLButtonElement {
  const origin = document.createElement('button')
  document.body.appendChild(origin)
  return origin
}

afterEach(() => {
  document.body.innerHTML = ''
  document.documentElement.classList.remove('ink')
  document.documentElement.style.removeProperty('--ink')
  Reflect.deleteProperty(document, 'startViewTransition')
  if (originalCreateObjectURL === undefined) {
    Reflect.deleteProperty(URL, 'createObjectURL')
  } else {
    Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURL)
  }
  if (originalRevokeObjectURL === undefined) {
    Reflect.deleteProperty(URL, 'revokeObjectURL')
  } else {
    Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURL)
  }
  if (originalAnimate === undefined) {
    Reflect.deleteProperty(Element.prototype, 'animate')
  } else {
    Object.defineProperty(Element.prototype, 'animate', originalAnimate)
  }
  createObjectURL.mockClear()
  revokeObjectURL.mockClear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('inkTransition', () => {
  it('applies immediately when the View Transitions API is unavailable', async () => {
    Reflect.deleteProperty(document, 'startViewTransition')
    const apply = vi.fn()

    await inkTransition(makeOrigin(), apply)

    expect(apply).toHaveBeenCalledTimes(1)
    expect(document.documentElement.classList.contains('ink')).toBe(false)
  })

  it('applies immediately when reduced motion is requested', async () => {
    const start = stubViewTransition()
    stubReducedMotion(true)
    const apply = vi.fn()

    await inkTransition(makeOrigin(), apply)

    expect(apply).toHaveBeenCalledTimes(1)
    expect(start).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('ink')).toBe(false)
  })

  it('builds the mask sheet, fades the new root in and cleans up', async () => {
    stubReducedMotion(false)
    stubViewport()
    const { putImageData } = stubCanvas()
    vi.stubGlobal('Image', FakeImage)
    stubUrl()
    const animate = stubAnimate()
    const finished = deferred<void>()
    const start = stubViewTransition(finished.promise)
    const origin = makeOrigin()
    const apply = vi.fn()

    let settled = false
    const run = inkTransition(origin, apply).then(() => {
      settled = true
    })

    await vi.waitFor(() => {
      expect(start).toHaveBeenCalledTimes(1)
    })
    expect(apply).toHaveBeenCalledTimes(1)
    expect(putImageData).toHaveBeenCalledTimes(40)
    expect(document.documentElement.classList.contains('ink')).toBe(true)
    expect(document.documentElement.style.getPropertyValue('--ink')).toBe(
      'url("blob:ink-mask")',
    )

    await vi.waitFor(() => {
      expect(animate).toHaveBeenCalledTimes(1)
    })
    const [frames, options] = animate.mock.calls[0] as [
      Keyframe[],
      KeyframeAnimationOptions,
    ]
    expect(frames).toHaveLength(41)
    expect(frames[0]).toMatchObject({
      maskPosition: '0% 0%',
      webkitMaskPosition: '0% 0%',
      easing: 'steps(1, end)',
    })
    expect(frames[40]).toMatchObject({
      maskPosition: '100% 100%',
      webkitMaskPosition: '100% 100%',
      easing: 'steps(1, end)',
    })
    expect(options).toMatchObject({
      duration: 1500,
      fill: 'forwards',
      pseudoElement: '::view-transition-new(root)',
    })
    expect(settled).toBe(false)

    finished.resolve()
    await run

    expect(document.documentElement.classList.contains('ink')).toBe(false)
    expect(document.documentElement.style.getPropertyValue('--ink')).toBe('')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:ink-mask')
  })

  it('ignores clicks while a transition is still running, then accepts the next one', async () => {
    stubReducedMotion(false)
    stubViewport()
    stubCanvas()
    vi.stubGlobal('Image', FakeImage)
    stubUrl()
    stubAnimate()
    const finished = deferred<void>()
    const start = stubViewTransition(finished.promise)
    const origin = makeOrigin()
    const firstApply = vi.fn()
    const secondApply = vi.fn()
    const thirdApply = vi.fn()

    const first = inkTransition(origin, firstApply)
    await inkTransition(origin, secondApply)
    expect(secondApply).not.toHaveBeenCalled()

    await vi.waitFor(() => {
      expect(start).toHaveBeenCalledTimes(1)
      expect(firstApply).toHaveBeenCalledTimes(1)
    })
    expect(secondApply).not.toHaveBeenCalled()

    finished.resolve()
    await first

    await inkTransition(origin, thirdApply)
    expect(thirdApply).toHaveBeenCalledTimes(1)
    expect(start).toHaveBeenCalledTimes(2)
  })

  it('applies the theme if the canvas sheet cannot be built', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    stubReducedMotion(false)
    stubViewport()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const start = stubViewTransition()
    const apply = vi.fn()

    await inkTransition(makeOrigin(), apply)

    expect(apply).toHaveBeenCalledTimes(1)
    expect(start).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('ink')).toBe(false)
    expect(warn).toHaveBeenCalledWith(
      'ink transition skipped',
      expect.any(Error),
    )
  })
})
