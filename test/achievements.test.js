// Achievements and the level-up celebration.
import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { gameStats, achievementProgress, newAchievements, xpForLevel } from '../src/lib/progression.js'
import { migrateSave, freshSave, useGameStore } from '../src/stores/game.js'
import { achievements, STATS, STAT_UNITS, CATEGORIES } from '../src/content/achievements.js'
import { areas } from '../src/content/index.js'

const tree = [
  { id: 'x', lessons: ['a', 'b'] },
  { id: 'y', lessons: ['c'] },
  { id: 'z', lessons: [] },
]
const stats = (completed, extra = {}) => gameStats({ completed, badges: {}, xp: 0, areas: tree, ...extra })

describe('gameStats', () => {
  it('counts lessons, perfect lessons, areas and level', () => {
    const s = stats({ 'x/a': { stars: 3 }, 'x/b': { stars: 3 }, 'y/c': { stars: 1 }, 'gone/q': { stars: 3 } },
      { badges: { x: {}, y: {} }, xp: xpForLevel(3) })
    expect(s).toEqual({ lessons: 3, perfectLessons: 2, areas: 2, perfectAreas: 1, level: 3, reactions: 0, elements: 0 })
  })
})

describe('achievementProgress / newAchievements', () => {
  const defs = [{ id: 'one', stat: 'lessons', goal: 1 }, { id: 'two', stat: 'lessons', goal: 2 }]
  it('reports progress and caps it at the goal', () => {
    expect(achievementProgress(defs[1], { lessons: 1 })).toEqual({ current: 1, goal: 2, done: false })
    expect(achievementProgress(defs[1], { lessons: 5 })).toEqual({ current: 2, goal: 2, done: true })
  })
  it('returns only new achievements, never takes one away', () => {
    expect(newAchievements(defs, { lessons: 2 }, { one: {} })).toEqual(['two'])
    expect(newAchievements(defs, { lessons: 0 }, { one: {} })).toEqual([])
  })
})

describe('achievement definitions', () => {
  it('use known stats, categories and numeric goals; ids are unique', () => {
    expect(new Set(achievements.map((a) => a.id)).size).toBe(achievements.length)
    for (const a of achievements) {
      expect(STATS).toContain(a.stat)
      expect(STAT_UNITS[a.stat]).toBeTruthy()
      expect(CATEGORIES[a.category]).toBeTruthy()
      expect(a.goal).toBeGreaterThan(0)
    }
  })
})

describe('store: rewards', () => {
  const area = areas.find((a) => a.lessons.length)
  it('earns the first achievement and celebrates a level-up once', () => {
    setActivePinia(createPinia())
    const game = useGameStore()
    game.xp = xpForLevel(2) - 10
    game.finishLesson(area.id, area.lessons[0], { exercises: 5, mistakes: 0 })
    expect(game.achievements['first-lesson'].seen).toBe(false)
    expect(game.pendingRewards.level).toBe(2)
    expect(game.pendingRewards.achievements.map((a) => a.id)).toContain('first-lesson')
    game.markRewardsSeen()
    expect(game.pendingRewards).toBe(null)
  })
  it('a loaded save keeps earned achievements', () => {
    const save = { ...freshSave(), achievements: { 'first-lesson': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } } }
    expect(migrateSave(save).achievements).toEqual(save.achievements)
  })
})
