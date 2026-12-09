// Area unlocking, theme overrides, save shape and storage key.
import { describe, it, expect } from 'vitest'
import { isAreaUnlocked, newBadges } from '../src/lib/progression.js'
import { areaTheme, defaultTheme, getArea, areas } from '../src/content/index.js'
import { setActivePinia, createPinia } from 'pinia'
import { migrateSave, freshSave, SAVE_VERSION, SAVE_APP, STORAGE_KEY, useGameStore } from '../src/stores/game.js'

describe('isAreaUnlocked', () => {
  const done = (...ids) => (id) => ids.includes(id)
  it('is open without rules', () => {
    expect(isAreaUnlocked({ unlock: {} }, { level: 1, isAreaDone: done() })).toBe(true)
  })
  it('respects minLevel', () => {
    const area = { unlock: { minLevel: 3 } }
    expect(isAreaUnlocked(area, { level: 2, isAreaDone: done() })).toBe(false)
    expect(isAreaUnlocked(area, { level: 3, isAreaDone: done() })).toBe(true)
  })
  it('needs every prerequisite area done', () => {
    const area = { unlock: { after: ['labor', 'stoffe'] } }
    expect(isAreaUnlocked(area, { level: 1, isAreaDone: done('labor') })).toBe(false)
    expect(isAreaUnlocked(area, { level: 1, isAreaDone: done('labor', 'stoffe') })).toBe(true)
  })
})

describe('areaTheme', () => {
  it('uses the default theme without override', () => {
    expect(areaTheme({})).toEqual(defaultTheme)
  })
  it('overrides field by field', () => {
    expect(areaTheme({ theme: { accent: 'Y', icon: 'y' } })).toEqual({ ...defaultTheme, accent: 'Y', icon: 'y' })
  })
})

describe('save game', () => {
  it('uses its own storage key, not the one of Lernwelten', () => {
    expect(STORAGE_KEY).toBe('chemiewelten.save')
    expect(STORAGE_KEY).not.toBe('lernwelten.save')
  })
  it('accepts a fresh save unchanged', () => {
    expect(migrateSave(structuredClone(freshSave()))).toEqual(freshSave())
  })
  it('keeps a current save unchanged', () => {
    const cur = { ...freshSave(), xp: 120, completed: { 'labor/sicher-im-labor': { stars: 2 } },
      badges: { labor: { earnedAt: '2026-12-01T10:00:00.000Z', seen: false } },
      achievements: { 'first-lesson': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } }, seenLevel: 2 }
    expect(migrateSave(structuredClone(cur))).toEqual(cur)
  })
  it('rejects a Lernwelten save (no app marker, world keys, avatar)', () => {
    const lernwelten = { version: 7, profile: { name: 'Mia', age: 12 }, xp: 300, completed: { 'python/basics/print': { stars: 3 } },
      badges: {}, achievements: {}, seenLevel: 1, avatar: { skin: 'light', hairColor: 'brown', equipped: {} } }
    expect(() => migrateSave(lernwelten)).toThrow()
    expect(() => migrateSave({ ...lernwelten, app: SAVE_APP, version: SAVE_VERSION })).toThrow()
  })
  it('rejects garbage and invalid badges', () => {
    expect(() => migrateSave({ version: SAVE_VERSION })).toThrow()
    expect(() => migrateSave({ ...freshSave(), badges: { 'a/b': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } } })).toThrow()
    expect(() => migrateSave({ ...freshSave(), badges: { labor: { earnedAt: 'gestern', seen: true } } })).toThrow()
  })
  it('drops unknown achievement ids', () => {
    const s = migrateSave({ ...freshSave(), achievements: { nope: { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } } })
    expect(s.achievements).toEqual({})
  })
})

describe('newBadges', () => {
  const done = (...ids) => (id) => ids.includes(id)
  const ids = ['x', 'y', 'z']
  it('returns done areas without a badge', () => {
    expect(newBadges({ areas: ids, isAreaDone: done(), badges: {} })).toEqual([])
    expect(newBadges({ areas: ids, isAreaDone: done('y', 'z'), badges: {} })).toEqual(['y', 'z'])
  })
  it('skips areas that already have a badge', () => {
    expect(newBadges({ areas: ids, isAreaDone: done('y'), badges: { y: { seen: true } } })).toEqual([])
  })
})

describe('store: area badges', () => {
  const area = areas.find((a) => a.lessons.length)
  const finishAll = (game, mistakes = 3) => {
    for (const l of area.lessons) game.finishLesson(area.id, l, { exercises: 5, mistakes })
  }
  it('earns an unseen badge with the last lesson, regardless of stars', () => {
    setActivePinia(createPinia())
    const game = useGameStore()
    for (const l of area.lessons.slice(0, -1)) game.finishLesson(area.id, l, { exercises: 5, mistakes: 4 })
    expect(game.hasBadge(area.id)).toBe(area.lessons.length === 0)
    game.finishLesson(area.id, area.lessons.at(-1), { exercises: 5, mistakes: 4 })
    expect(game.hasBadge(area.id)).toBe(true)
    expect(game.unseenBadge(area.id)).toBe(true)
  })
  it('shows the celebration once; replays change nothing', () => {
    setActivePinia(createPinia())
    const game = useGameStore()
    finishAll(game)
    const { earnedAt } = game.badges[area.id]
    game.markBadgeSeen(area.id)
    expect(game.unseenBadge(area.id)).toBe(false)
    finishAll(game, 0)
    expect(game.badges[area.id]).toEqual({ earnedAt, seen: true })
    expect(getArea(area.id)).toBe(area)
  })
})
