// Shape of a text sprite: frames of `h` rows with `w` characters each,
// every character a palette key or '.' (transparent).
import { z } from 'zod'
import { palette, TRANSPARENT } from './palette.js'

const allowed = new Set([...Object.keys(palette), TRANSPARENT])

export const Sprite = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  w: z.number().int().positive(),
  h: z.number().int().positive(),
  frames: z.array(z.array(z.string())).min(1),
  fps: z.number().positive().optional(),
}).superRefine((s, ctx) => {
  s.frames.forEach((rows, f) => {
    if (rows.length !== s.h) ctx.addIssue({ code: 'custom', message: `${s.id} frame ${f}: ${rows.length} rows, expected ${s.h}` })
    rows.forEach((row, y) => {
      if (row.length !== s.w) ctx.addIssue({ code: 'custom', message: `${s.id} frame ${f} row ${y}: ${row.length} chars, expected ${s.w}` })
      for (const ch of row) if (!allowed.has(ch)) ctx.addIssue({ code: 'custom', message: `${s.id} frame ${f} row ${y}: unknown colour "${ch}"` })
    })
  })
})

/** Shorthand for sprite modules: rows given as one template string per frame. */
export function sprite(id, ...frames) {
  const parsed = frames.map((f) => f.trim().split('\n').map((r) => r.trim()))
  return { id, w: parsed[0][0].length, h: parsed[0].length, frames: parsed }
}

/** Copy of a sprite with characters swapped ({ from: to }), under a new id. */
export function recolor(s, swap, id) {
  return { ...s, id, frames: s.frames.map((rows) => rows.map((r) => swapRow(r, swap))) }
}

export function swapRow(row, swap) {
  if (!swap) return row
  let out = ''
  for (const ch of row) out += swap[ch] ?? ch
  return out
}
