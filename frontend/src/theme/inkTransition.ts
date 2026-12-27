// Liquid-ink theme transition (View Transitions API + generated mask).
// Usage: inkTransition(buttonElement, () => applyTheme('dark'))

const DURATION = 1500 // ms
const COLS = 8
const ROWS = 5 // 40 mask frames in one sprite sheet
const SIDE = 440 // mask resolution (longest side)
const BAND = 0.07 // softness of the ink edge
let busy = false

const css = document.createElement('style')
css.textContent = `
::view-transition-old(root), ::view-transition-new(root) {
  animation: none; mix-blend-mode: normal;
}
html.ink::view-transition-new(root) {
  -webkit-mask: var(--ink) 0 0 / ${COLS * 100}% ${ROWS * 100}% no-repeat;
          mask: var(--ink) 0 0 / ${COLS * 100}% ${ROWS * 100}% no-repeat;
}
html.ink, html.ink * { transition: none !important; }`
document.head.appendChild(css)

const hash = (x: number, y: number, s: number): number => {
  const n = Math.sin(x * 127.1 + y * 311.7 + s) * 43758.5453
  return n - Math.floor(n)
}
function noise(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y)
  let fx = x - i, fy = y - j
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy)
  const a = hash(i, j, s), b = hash(i + 1, j, s)
  const c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
function fbm(x: number, y: number, s: number): number {
  let v = 0, amp = 0.5
  for (let o = 0; o < 5; o++) {
    v += amp * noise(x, y, s)
    x *= 2.03; y *= 2.03; amp *= 0.5
  }
  return v
}

// For every pixel: when does the ink reach it? Then draw that as frames.
async function buildSheet(ox: number, oy: number): Promise<string> {
  const vw = innerWidth, vh = innerHeight, k = SIDE / Math.max(vw, vh)
  const w = Math.round(vw * k), h = Math.round(vh * k)
  const time = new Float32Array(w * h)
  const seed = Math.random() * 100
  let min = Infinity, max = -Infinity

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / SIDE, v = y / SIDE
    // two warps: big swirls first, then fine wisps
    const qx = fbm(u * 3, v * 3, seed), qy = fbm(u * 3, v * 3, seed + 9)
    const rx = fbm(u * 6 + qx * 4, v * 6 + qy * 4, seed + 21)
    const ry = fbm(u * 6 + qx * 4, v * 6 + qy * 4, seed + 37)
    const dx = u - ox * k / SIDE + (qx - 0.5) * 0.6 + (rx - 0.5) * 0.4
    const dy = v - oy * k / SIDE + (qy - 0.5) * 0.6 + (ry - 0.5) * 0.4
    const t = Math.hypot(dx, dy) + (fbm(u * 14 + rx * 5, v * 14 + ry * 5, seed + 53) - 0.5) * 0.3
    time[y * w + x] = t
    if (t < min) min = t
    if (t > max) max = t
  }

  const sheet = document.createElement('canvas')
  sheet.width = w * COLS; sheet.height = h * ROWS
  const ctx = sheet.getContext('2d')
  if (ctx === null) {
    throw new Error('2d canvas context unavailable')
  }
  const img = ctx.createImageData(w, h)
  const total = COLS * ROWS

  for (let f = 0; f < total; f++) {
    const p = (f / (total - 1)) * (1 + BAND)
    for (let i = 0; i < time.length; i++) {
      const a = (p - (time[i] - min) / (max - min)) / BAND
      img.data.fill(255, i * 4, i * 4 + 3)
      img.data[i * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255
    }
    ctx.putImageData(img, (f % COLS) * w, Math.floor(f / COLS) * h)
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    sheet.toBlob((result) => {
      if (result === null) {
        reject(new Error('mask sheet could not be encoded'))
      } else {
        resolve(result)
      }
    })
  })
  const url = URL.createObjectURL(blob)
  const pre = new Image()
  pre.src = url
  await pre.decode()
  return url
}

export async function inkTransition(
  origin: Element,
  applyTheme: () => void,
): Promise<void> {
  if (busy) return
  if (!document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme()
    return
  }
  busy = true
  const root = document.documentElement
  let url: string | undefined, applied = false
  try {
    const r = origin.getBoundingClientRect()
    url = await buildSheet(r.left + r.width / 2, r.top + r.height / 2)
    root.style.setProperty('--ink', `url("${url}")`)
    root.classList.add('ink')

    const vt = document.startViewTransition(() => {
      applied = true
      applyTheme()
    })
    await vt.ready

    const frames: Keyframe[] = []
    for (let f = 0; f < COLS * ROWS; f++) {
      const pos = `${(f % COLS) / (COLS - 1) * 100}% ` +
                  `${Math.floor(f / COLS) / (ROWS - 1) * 100}%`
      frames.push({ maskPosition: pos, webkitMaskPosition: pos, easing: 'steps(1, end)' })
    }
    const lastFrame = frames[frames.length - 1] ?? {}
    frames.push({ ...lastFrame })
    root.animate(frames, {
      duration: DURATION,
      fill: 'forwards',
      pseudoElement: '::view-transition-new(root)',
    })
    await vt.finished
  } catch (e) {
    console.warn('ink transition skipped', e)
    if (!applied) applyTheme()
  } finally {
    root.classList.remove('ink')
    root.style.removeProperty('--ink')
    if (url) URL.revokeObjectURL(url)
    busy = false
  }
}
