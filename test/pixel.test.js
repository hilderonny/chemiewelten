// Pixel system: sprites, palette contrast, map generator, biome and badge wiring.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { Sprite } from '../src/pixel/schema.js'
import { palette, hex, contrast, TEXT_PAIRS, PRIMARY_KEYS, ACCENT_KEYS, ui } from '../src/pixel/palette.js'
import { allSprites, getSprite } from '../src/pixel/sprites/index.js'
import { rasterLine } from '../src/pixel/raster.js'
import { builderElements } from '../src/content/chem/index.js'
import { biomes } from '../src/pixel/biomes/index.js'
import { BIOMES } from '../src/content/schema.js'
import { areas, areaTheme, badgeOf, defaultTheme } from '../src/content/index.js'
import { generateMap, WIDTH } from '../src/map/generate.js'
import { pathRects } from '../src/map/render.js'
import { pixels } from '../src/pixel/raster.js'
import { badgeSprite, downscale2 } from '../src/pixel/badge.js'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('palette', () => {
  it('has 24–32 colours with single-char keys', () => {
    const keys = Object.keys(palette)
    expect(keys.length).toBeGreaterThanOrEqual(24)
    expect(keys.length).toBeLessThanOrEqual(32)
    for (const k of keys) expect(k).toHaveLength(1)
    expect(keys).not.toContain('.')
    expect(new Set(Object.values(palette)).size).toBe(keys.length)
  })
  for (const [fg, bg, label] of TEXT_PAIRS) {
    it(`${label} meets WCAG AA`, () => expect(contrast(hex(fg), hex(bg))).toBeGreaterThanOrEqual(4.5))
  }
  it('primary colours carry white text, accents dark text, biome backgrounds dark text', () => {
    for (const k of PRIMARY_KEYS) expect(contrast(hex(ui.paper), hex(k)), k).toBeGreaterThanOrEqual(4.5)
    for (const k of ACCENT_KEYS) expect(contrast(hex(ui.ink), hex(k)), k).toBeGreaterThanOrEqual(4.5)
    for (const b of Object.values(biomes)) expect(contrast(hex(ui.ink), hex(b.background)), b.id).toBeGreaterThanOrEqual(4.5)
  })
})

describe('sprites', () => {
  it('are all valid (size, frames, palette chars)', () => {
    for (const s of allSprites) {
      const r = Sprite.safeParse(s)
      expect(r.success, r.success ? s.id : r.error.issues.map((i) => i.message).join('\n')).toBe(true)
    }
  })
  it('have unique ids', () => {
    expect(new Set(allSprites.map((s) => s.id)).size).toBe(allSprites.length)
  })
  it('rasterise with colour swaps', () => {
    const s = { id: 't', w: 2, h: 1, frames: [['a.']] }
    expect(pixels(s, 0, { a: 'E' })).toEqual([[palette.E, null]])
  })
})

describe('biomes', () => {
  it('every biome in the schema has a complete tileset', () => {
    expect(Object.keys(biomes).sort()).toEqual([...BIOMES].sort())
    for (const id of BIOMES) {
      const b = biomes[id]
      expect(b.id).toBe(id)
      expect(palette[b.background]).toBeTruthy()
      expect(palette[b.pathEdge]).toBeTruthy()
      const t = b.tiles
      expect(t.ground.length).toBeGreaterThanOrEqual(3)
      expect(t.decorations.length).toBeGreaterThanOrEqual(4)
      for (const s of [...t.ground, t.path, t.water, ...t.decorations, t.node.open, t.node.done, t.node.locked]) {
        expect([s.w, s.h], s.id).toEqual([16, 16])
      }
      expect([t.landmark.w, t.landmark.h]).toEqual([32, 32])
    }
  })
  it('biomes follow the shared pattern: own background, same node shapes, red flag on done', () => {
    const list = Object.values(biomes)
    expect(new Set(list.map((b) => b.background)).size, 'background unique per biome').toBe(list.length)
    const mask = (s) => s.frames[0].map((r) => r.replace(/[^.0]/g, 'x'))
    const ref = biomes.lab.tiles.node
    for (const b of list) {
      const n = b.tiles.node
      expect(n.open.frames, b.id).toEqual(ref.open.frames)
      expect(n.locked.frames, b.id).toEqual(ref.locked.frames)
      expect(mask(n.done), b.id).toEqual(mask(ref.done))
      expect(n.done.frames[0].slice(0, 5), `${b.id} flag`).toEqual(ref.done.frames[0].slice(0, 5))
    }
  })
  it('the default theme and every area override use a valid biome', () => {
    expect(BIOMES).toContain(defaultTheme.biome)
    for (const a of areas) expect(BIOMES).toContain(areaTheme(a).biome)
  })
})

describe('map generator', () => {
  const biome = biomes.lab
  const gen = (n, seed = 'labor') => generateMap({ lessonCount: n, biome, seed })
  const key = (p) => `${p.x},${p.y}`

  it('is deterministic', () => {
    expect(gen(12)).toEqual(gen(12))
    expect(gen(12, 'a')).not.toEqual(gen(12, 'b'))
  })
  for (const n of [1, 2, 7, 40]) {
    it(`builds a connected path with ${n} node(s) in order and the landmark at the end`, () => {
      const m = gen(n)
      expect(m.width).toBe(WIDTH)
      expect(m.nodes).toHaveLength(n)
      for (let i = 1; i < m.path.length; i++) {
        const [a, b] = [m.path[i - 1], m.path[i]]
        expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBe(1)
      }
      expect(new Set(m.path.map(key)).size).toBe(m.path.length)
      for (const p of m.path) {
        expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThan(m.width)
        expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThan(m.height)
      }
      m.nodes.forEach((nd, i) => {
        expect(m.path[nd.pathIndex]).toEqual({ x: nd.x, y: nd.y })
        if (i > 0) expect(nd.pathIndex).toBeGreaterThan(m.nodes[i - 1].pathIndex)
      })
      expect(m.path[0]).toEqual({ x: m.nodes[0].x, y: m.nodes[0].y })
      expect(m.path.at(-1)).toEqual(m.landmark)
      expect(m.landmark.y).toBeGreaterThanOrEqual(1)
      const onPath = new Set(m.path.map(key))
      for (const d of m.decorations) {
        expect(onPath.has(key(d))).toBe(false)
        expect(m.water[d.y][d.x]).toBe(false)
        expect(d.kind).toBeLessThan(biome.tiles.decorations.length)
      }
      for (const p of m.path) expect(m.water[p.y][p.x]).toBe(false)
    })
  }
  it('path rects connect neighbouring cells', () => {
    const path = [{ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 }]
    expect(pathRects(path, 1)).toHaveLength(3)
  })
})

describe('dev-only routes', () => {
  it('styleguide and review are registered only on the dev server', () => {
    const main = src('src/main.js')
    const devBlock = main.split('if (import.meta.env.DEV) {')[1].split('\n}')[0]
    expect(devBlock).toContain("path: '/styleguide'")
    expect(main.match(/StyleguideView/g)).toHaveLength(1)
  })
})

describe('area badges', () => {
  it('downscale2 keeps the majority colour of each 2×2 block', () => {
    expect(downscale2(['00RR', '0.R.', '....', '.Y.Y'])).toEqual(['0R', '..'])
  })
  it('compose a valid 32×32 sprite for every area and the locked state', () => {
    for (const a of areas) {
      const s = badgeSprite(areaTheme(a), badgeOf(a))
      expect(Sprite.safeParse(s).success, a.id).toBe(true)
      expect([s.w, s.h]).toEqual([32, 32])
    }
    expect(Sprite.safeParse(badgeSprite(defaultTheme, { earned: false })).success).toBe(true)
  })
  it('every area has its own 16×16 badge symbol in the shared look', () => {
    const icons = new Set()
    for (const a of areas) {
      expect(a.badgeIcon, `${a.id} badgeIcon`).toBeTruthy()
      const icon = getSprite(a.badgeIcon)
      expect(icon, a.badgeIcon).toBeTruthy()
      expect([icon.w, icon.h]).toEqual([16, 16])
      const rows = icon.frames[0]
      const opaque = rows.flatMap((r, y) => [...r].map((c, x) => [c, x, y]).filter(([c]) => c !== '.'))
      const span = (i) => Math.max(...opaque.map((p) => p[i])) - Math.min(...opaque.map((p) => p[i])) + 1
      expect(Math.max(span(1), span(2)), `${a.badgeIcon} size`).toBeGreaterThanOrEqual(12)
      expect(new Set(opaque.map(([c]) => c).filter((c) => c !== '0')).size, `${a.badgeIcon} colours`).toBeLessThanOrEqual(7)
      expect(opaque.filter(([c]) => c === '0').length, `${a.badgeIcon} outline`).toBeGreaterThan(20)
      expect(icons.has(a.badgeIcon), `${a.badgeIcon} used twice`).toBe(false)
      icons.add(a.badgeIcon)
    }
  })
  it('badges of different areas differ (symbol or pips)', () => {
    const ids = areas.map((a) => JSON.stringify(badgeSprite(badgeOf(a).theme, badgeOf(a)).frames))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('draws one pip per tier, also on the locked badge', () => {
    const theme = { primary: 'b', accent: 'T', biome: 'lab' }
    const pips = (s) => [...s.frames[0][28]].filter((c) => c === '5').length
    expect(pips(badgeSprite(theme, { tier: 3 }))).toBe(3)
    expect(pips(badgeSprite(theme, { tier: 3, earned: false }))).toBe(3)
    expect(pips(badgeSprite(theme))).toBe(0)
  })
  it('replaces every frame placeholder (no stray frame colours)', () => {
    const s = badgeSprite({ primary: 'b', accent: 'T', biome: 'lab' })
    const rows = s.frames[0]
    expect(rows[1][14]).toBe('b') // ring = primary
    expect(rows[4][14]).toBe('T') // inner ring = accent
    expect(pixels(s).flat().filter(Boolean).length).toBeGreaterThan(500)
  })
})

describe('lab art', () => {
  it('every builder element has an atom sprite', () => {
    for (const e of builderElements) expect(getSprite(`atom-${e.symbol.toLowerCase()}`), e.symbol).toBeTruthy()
  })
  it('every substance look and lab tool has a sprite', () => {
    for (const id of ['bottle', 'powder', 'lump', 'metal', 'gas', 'beaker', 'burner', 'burner-low', 'burner-high', 'stirrer', 'lamp', 'battery', 'catalyst', 'thermo-warm', 'thermo-cold', 'bubble', 'smoke', 'spark', 'fire', 'flakes', 'pan', 'balance-stand']) {
      expect(getSprite(id), id).toBeTruthy()
    }
  })
  it('rasterLine draws a connected line with the given width', () => {
    expect(rasterLine(0, 0, 3, 0, '0')).toEqual([[0, 0, '0'], [1, 0, '0'], [2, 0, '0'], [3, 0, '0']])
    expect(rasterLine(0, 0, 2, 2, '0').map(([x, y]) => `${x},${y}`)).toEqual(['0,0', '1,1', '2,2'])
    expect(rasterLine(0, 0, 2, 0, '0', 2)).toHaveLength(8) // 2×2 brush along 3 pixels
  })
})
