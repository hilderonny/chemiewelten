// The one rasteriser: sprite (+frame, +colour swap) → canvas → cached data URL.
// `pixels` is pure (testable in Node); the canvas parts need a DOM.
import { palette, TRANSPARENT } from './palette.js'
import { swapRow } from './schema.js'

/** Rows of hex colours (null = transparent) for one frame. */
export function pixels(sprite, frame = 0, swap = null) {
  return sprite.frames[frame % sprite.frames.length].map((row) =>
    [...swapRow(row, swap)].map((ch) => (ch === TRANSPARENT ? null : palette[ch])))
}

const canvases = new Map()
const urls = new Map()
const keyOf = (sprite, frame, swap) => `${sprite.id}|${frame}|${swap ? JSON.stringify(swap) : ''}`

/** Canvas of one frame at 1× (cached). Draw it scaled with smoothing off. */
export function spriteCanvas(sprite, frame = 0, swap = null) {
  const key = keyOf(sprite, frame, swap)
  let c = canvases.get(key)
  if (!c) {
    c = document.createElement('canvas')
    c.width = sprite.w
    c.height = sprite.h
    const ctx = c.getContext('2d')
    pixels(sprite, frame, swap).forEach((row, y) => row.forEach((col, x) => {
      if (col) { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1) }
    }))
    canvases.set(key, c)
  }
  return c
}

/** PNG data URL of one frame at 1× (cached); shown scaled via `image-rendering: pixelated`. */
export function spriteUrl(sprite, frame = 0, swap = null) {
  const key = keyOf(sprite, frame, swap)
  let u = urls.get(key)
  if (!u) {
    u = spriteCanvas(sprite, frame, swap).toDataURL()
    urls.set(key, u)
  }
  return u
}

/** Draws a sprite frame onto a 2D context at integer `scale`. */
export function drawSprite(ctx, sprite, x, y, { frame = 0, swap = null, scale = 1 } = {}) {
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(spriteCanvas(sprite, frame, swap), x, y, sprite.w * scale, sprite.h * scale)
}

/**
 * Pixels of a straight line (Bresenham) from (x0, y0) to (x1, y1) with a square
 * brush of `width` pixels: `[[x, y, key]]`, no duplicates. Pure; used for bonds,
 * stirring rod, electrodes and the balance beam.
 */
export function rasterLine(x0, y0, x1, y1, key, width = 1) {
  const out = new Map()
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1
  const lo = -Math.floor((width - 1) / 2)
  let err = dx + dy, x = x0, y = y0
  for (;;) {
    for (let i = 0; i < width; i++) for (let j = 0; j < width; j++) out.set(`${x + lo + i},${y + lo + j}`, [x + lo + i, y + lo + j, key])
    if (x === x1 && y === y1) break
    const e2 = 2 * err
    if (e2 >= dy) { err += dy; x += sx }
    if (e2 <= dx) { err += dx; y += sy }
  }
  return [...out.values()]
}

/** Draws `rasterLine` pixels onto a 2D context at integer `scale`. */
export function drawLine(ctx, x0, y0, x1, y1, key, { width = 1, scale = 1 } = {}) {
  ctx.fillStyle = palette[key]
  for (const [x, y] of rasterLine(x0, y0, x1, y1, key, width)) ctx.fillRect(x * scale, y * scale, scale, scale)
}

/** True when the player asked the system for less motion. */
export function reducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}
