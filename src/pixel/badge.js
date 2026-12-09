// Composes an area badge (pure): medal frame in the area theme's colours with
// the area's own symbol (16×16, `badgeIcon`) or else the biome landmark scaled
// down 2:1 in the middle, plus one pip per tier (position of the area in the
// area list) on the bottom of the frame. Rendered via raster.js.
import { TRANSPARENT } from './palette.js'
import { biomes } from './biomes/index.js'
import { badgeFrame } from './sprites/badges.js'
import { getSprite } from './sprites/index.js'

// Placeholder keys of the frame (see sprites/badges.js).
const INNER = 'S'
const LOCKED = { V: '3', Y: '4', S: '4' }
// Tier pips: rows of the frame's bottom band, drawn in white on the primary colour.
const PIP_ROWS = [27, 28]
const PIP_BAND = [8, 23] // columns repainted with the primary colour first
const PIP = '5'
export const MAX_TIER = 6

/** Puts `tier` pips (1 px wide, 1 px apart, centred) on the bottom band of `grid` (mutates). */
function drawPips(grid, tier, base) {
  if (!tier) return
  const n = Math.min(tier, MAX_TIER)
  const x0 = 16 - n
  for (const y of PIP_ROWS) {
    for (let x = PIP_BAND[0]; x <= PIP_BAND[1]; x++) grid[y][x] = base
    for (let i = 0; i < n; i++) grid[y][x0 + 2 * i] = PIP
  }
}

/** Halves a frame (rows) by majority of each 2×2 block; a block with < 2 opaque pixels stays transparent. */
export function downscale2(rows) {
  const out = []
  for (let y = 0; y + 1 < rows.length; y += 2) {
    let r = ''
    for (let x = 0; x + 1 < rows[y].length; x += 2) {
      const block = [rows[y][x], rows[y][x + 1], rows[y + 1][x], rows[y + 1][x + 1]].filter((c) => c !== TRANSPARENT)
      if (block.length < 2) { r += TRANSPARENT; continue }
      const count = {}
      for (const c of block) count[c] = (count[c] ?? 0) + 1
      r += block.reduce((best, c) => (count[c] > count[best] ? c : best), block[0])
    }
    out.push(r)
  }
  return out
}

function bbox(rows) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === TRANSPARENT) return
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }))
  return { x0, y0, x1, y1 }
}

/**
 * Badge sprite for an area theme `{ primary, accent, biome }`. `tier` = 1-based
 * position of the area in the area list (pips), `icon` = sprite id of the area's
 * symbol (else the biome landmark). `earned: false` gives the grey frame
 * without symbol (shown with a lock icon and text).
 */
export function badgeSprite(theme, { earned = true, tier = 0, icon = null } = {}) {
  const frame = badgeFrame.frames[0]
  if (!earned) {
    const grid = frame.map((r) => [...r].map((c) => LOCKED[c] ?? c))
    drawPips(grid, tier, LOCKED.V)
    return { id: `badge-locked-t${tier}`, w: badgeFrame.w, h: badgeFrame.h, frames: [grid.map((r) => r.join(''))] }
  }
  const biome = biomes[theme.biome]
  const swap = { V: theme.primary, Y: theme.accent, S: biome.background }
  const grid = frame.map((r) => [...r])
  // Centre the symbol (or the scaled landmark) in the inner field, clipped to it.
  const iconSprite = icon && getSprite(icon)
  const small = iconSprite ? iconSprite.frames[0] : downscale2(biome.tiles.landmark.frames[0])
  const inner = bbox(frame.map((r) => r.replace(new RegExp(`[^${INNER}]`, 'g'), TRANSPARENT)))
  const lm = bbox(small)
  const dx = Math.round((inner.x0 + inner.x1) / 2 - (lm.x0 + lm.x1) / 2)
  const dy = Math.round((inner.y0 + inner.y1) / 2 - (lm.y0 + lm.y1) / 2)
  const out = grid.map((r) => r.map((c) => swap[c] ?? c))
  small.forEach((r, y) => [...r].forEach((c, x) => {
    const gx = x + dx, gy = y + dy
    if (c !== TRANSPARENT && grid[gy]?.[gx] === INNER) out[gy][gx] = c
  }))
  drawPips(out, tier, theme.primary)
  // Ids are lowercase; palette keys are case-sensitive, so encode them (cache key in raster.js).
  const code = (k) => k.charCodeAt(0)
  return { id: `badge-${theme.biome}-${code(theme.primary)}-${code(theme.accent)}-t${tier}-${iconSprite ? icon : 'landmark'}`, w: badgeFrame.w, h: badgeFrame.h, frames: [out.map((r) => r.join(''))] }
}
