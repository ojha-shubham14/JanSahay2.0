export const SCROLL_RESTORE_TIMEOUT_MS = 1500
const PROGRAMMATIC_SCROLL_GUARD_MS = 250

export function buildScrollKey(sessionId: string, index: number): string {
  return `${sessionId}:${index}`
}

export function saveScrollPosition(
  positions: ReadonlyMap<string, number>,
  key: string,
  y: number,
): Map<string, number> {
  const next = new Map(positions)
  next.set(key, Math.max(0, y))
  return next
}

/**
 * Drop every saved entry at or above the index a new push will take. Older
 * positions below it stay so Back and Forward keep working.
 */
export function truncateScrollPositions(
  positions: ReadonlyMap<string, number>,
  sessionId: string,
  index: number,
): Map<string, number> {
  const next = new Map(positions)
  const prefix = `${sessionId}:`
  for (const key of Array.from(next.keys())) {
    if (!key.startsWith(prefix)) {
      continue
    }
    const savedIndex = Number(key.slice(prefix.length))
    if (Number.isInteger(savedIndex) && savedIndex >= index) {
      next.delete(key)
    }
  }
  return next
}

export type RestoreDecision =
  | { type: 'top' }
  | { type: 'restore'; y: number }

export function restoreScrollDecision(
  positions: ReadonlyMap<string, number>,
  sessionId: string,
  index: number,
): RestoreDecision {
  const y = positions.get(buildScrollKey(sessionId, index))
  return y === undefined ? { type: 'top' } : { type: 'restore', y }
}

const SCROLL_INTENT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
])

export function isScrollIntentKey(key: string): boolean {
  return SCROLL_INTENT_KEYS.has(key)
}

let programmaticTarget: number | null = null
let programmaticGuardUntil = 0

/**
 * All scrolling in this app is instant. The guard lets listeners tell a
 * programmatic move apart from a user scroll so it does not settle the match
 * ring or overwrite the saved position.
 */
export function scrollToInstant(top: number, win: Window = window): void {
  const target = Math.max(0, top)
  programmaticTarget = target
  programmaticGuardUntil = Date.now() + PROGRAMMATIC_SCROLL_GUARD_MS
  win.scrollTo(0, target)
}

export function isProgrammaticScroll(win: Window = window): boolean {
  if (programmaticTarget === null) {
    return false
  }
  if (Date.now() > programmaticGuardUntil) {
    programmaticTarget = null
    return false
  }
  return Math.abs(win.scrollY - programmaticTarget) <= 1
}

export function resetProgrammaticScroll(): void {
  programmaticTarget = null
  programmaticGuardUntil = 0
}

export interface ScrollRestoreOptions {
  y: number
  win?: Window
  doc?: Document
  maxWaitMs?: number
  requestFrame?: (callback: FrameRequestCallback) => number
  cancelFrame?: (handle: number) => void
  scrollTo?: (top: number) => void
  now?: () => number
  onEnd?: (result: 'restored' | 'cancelled') => void
}

export interface ScrollRestoreHandle {
  cancel(): void
}

/**
 * Retry on animation frames until the page is tall enough for `y`, or clamp
 * to the current maximum after about 1.5s. Only real user intent cancels it;
 * scroll events are ignored because restoring itself fires them.
 */
export function restoreScroll(
  options: ScrollRestoreOptions,
): ScrollRestoreHandle {
  const win = options.win ?? window
  const doc = options.doc ?? document
  const maxWaitMs = options.maxWaitMs ?? SCROLL_RESTORE_TIMEOUT_MS
  const requestFrame =
    options.requestFrame ??
    ((callback: FrameRequestCallback) => win.requestAnimationFrame(callback))
  const cancelFrame =
    options.cancelFrame ??
    ((handle: number) => win.cancelAnimationFrame(handle))
  const scrollTo =
    options.scrollTo ?? ((top: number) => scrollToInstant(top, win))
  const now = options.now ?? (() => Date.now())
  const target = Math.max(0, options.y)
  const startedAt = now()
  let frame: number | null = null
  let ended = false

  const cleanup = (): void => {
    win.removeEventListener('wheel', onIntent)
    win.removeEventListener('touchstart', onIntent)
    win.removeEventListener('pointerdown', onIntent)
    win.removeEventListener('keydown', onKeyDown)
    if (frame !== null) {
      cancelFrame(frame)
      frame = null
    }
  }

  const end = (result: 'restored' | 'cancelled'): void => {
    if (ended) {
      return
    }
    ended = true
    cleanup()
    options.onEnd?.(result)
  }

  function onIntent(): void {
    end('cancelled')
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (isScrollIntentKey(event.key)) {
      end('cancelled')
    }
  }

  const maxScroll = (): number => {
    const height = doc.documentElement.scrollHeight
    return Math.max(0, height - win.innerHeight)
  }

  const tick = (): void => {
    frame = null
    if (ended) {
      return
    }
    const max = maxScroll()
    if (max >= target) {
      scrollTo(target)
      end('restored')
      return
    }
    if (now() - startedAt >= maxWaitMs) {
      scrollTo(Math.min(target, max))
      end('restored')
      return
    }
    frame = requestFrame(tick)
  }

  win.addEventListener('wheel', onIntent, { passive: true })
  win.addEventListener('touchstart', onIntent, { passive: true })
  win.addEventListener('pointerdown', onIntent, { passive: true })
  win.addEventListener('keydown', onKeyDown)
  frame = requestFrame(tick)

  return {
    cancel: () => {
      end('cancelled')
    },
  }
}

export interface ScrollPolicy {
  attach(): () => void
  setEntry(key: string): void
  saveNow(): void
  truncateOnPush(sessionId: string, index: number): void
  decision(sessionId: string, index: number): RestoreDecision
  restore(y: number): void
  cancelRestore(): void
  toTop(): void
  isRestoring(): boolean
}

/**
 * Per-page-load scroll memory. Positions live only in this Map, keyed by
 * "sessionId:index"; nothing is written to storage or history.state.
 */
export function createScrollPolicy(
  win: Window = window,
  doc: Document = document,
): ScrollPolicy {
  let positions = new Map<string, number>()
  let entryKey = ''
  let restoreHandle: ScrollRestoreHandle | null = null
  let saveFrame: number | null = null
  let attached = false

  const cancelSaveFrame = (): void => {
    if (saveFrame !== null) {
      win.cancelAnimationFrame(saveFrame)
      saveFrame = null
    }
  }

  const recordScroll = (): void => {
    if (entryKey === '' || restoreHandle !== null) {
      return
    }
    if (isProgrammaticScroll(win)) {
      return
    }
    positions = saveScrollPosition(positions, entryKey, win.scrollY)
  }

  const onScroll = (): void => {
    if (saveFrame !== null) {
      return
    }
    saveFrame = win.requestAnimationFrame(() => {
      saveFrame = null
      recordScroll()
    })
  }

  const cancelRestore = (): void => {
    const handle = restoreHandle
    restoreHandle = null
    handle?.cancel()
  }

  const restore = (y: number): void => {
    cancelRestore()
    let handle: ScrollRestoreHandle | null = null
    handle = restoreScroll({
      y,
      win,
      doc,
      scrollTo: (top) => scrollToInstant(top, win),
      onEnd: () => {
        if (restoreHandle === handle) {
          restoreHandle = null
        }
      },
    })
    restoreHandle = handle
  }

  const toTop = (): void => {
    cancelRestore()
    scrollToInstant(0, win)
  }

  return {
    attach() {
      if (attached) {
        return () => undefined
      }
      attached = true
      win.addEventListener('scroll', onScroll, { passive: true })
      return () => {
        attached = false
        win.removeEventListener('scroll', onScroll)
        cancelSaveFrame()
      }
    },
    setEntry(key) {
      entryKey = key
      resetProgrammaticScroll()
    },
    saveNow() {
      cancelSaveFrame()
      recordScroll()
    },
    truncateOnPush(sessionId, index) {
      positions = truncateScrollPositions(positions, sessionId, index)
    },
    decision(sessionId, index) {
      return restoreScrollDecision(positions, sessionId, index)
    },
    restore,
    cancelRestore,
    toTop,
    isRestoring() {
      return restoreHandle !== null
    },
  }
}
