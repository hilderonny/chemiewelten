import { describe, it, expect } from 'vitest'
import { lessonXp, lessonStars, xpForLevel, levelFromXp, levelProgress, ageFit, heartCost } from '../src/lib/progression.js'

describe('levels', () => {
  it('starts at level 1 with 0 XP', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(xpForLevel(1)).toBe(0)
  })
  it('levels up exactly at the threshold', () => {
    expect(levelFromXp(xpForLevel(2) - 1)).toBe(1)
    expect(levelFromXp(xpForLevel(2))).toBe(2)
    expect(levelFromXp(xpForLevel(5))).toBe(5)
  })
  it('reports progress within the level', () => {
    const p = levelProgress(xpForLevel(3) + 10)
    expect(p).toEqual({ level: 3, current: 10, needed: xpForLevel(4) - xpForLevel(3) })
  })
})

describe('lesson XP', () => {
  it('rewards only the first completion', () => {
    expect(lessonXp({ exercises: 6, mistakes: 2, firstClear: true })).toBe(60)
    expect(lessonXp({ exercises: 6, mistakes: 0, firstClear: true })).toBe(80)
    expect(lessonXp({ exercises: 6, mistakes: 0, firstClear: false })).toBe(0)
  })
})

describe('lessonStars', () => {
  it('0 mistakes = 3, up to 2 = 2, more = 1', () => {
    expect([0, 1, 2, 3, 9].map(lessonStars)).toEqual([3, 2, 2, 1, 1])
  })
})

describe('ageFit', () => {
  const aud = { minAge: 10, maxAge: 12 }
  it('fits inside the range', () => {
    expect(ageFit(aud, 10)).toBe('fit')
    expect(ageFit(aud, 12)).toBe('fit')
  })
  it('is near when the minimum age is at most 2 years higher', () => {
    expect(ageFit(aud, 9)).toBe('near')
    expect(ageFit(aud, 8)).toBe('near')
  })
  it('is neutral otherwise', () => {
    expect(ageFit(aud, 7)).toBe('neutral')
    expect(ageFit(aud, 13)).toBe('neutral')
    expect(ageFit(aud, null)).toBe('neutral')
    expect(ageFit(null, 10)).toBe('neutral')
  })
})
describe('heartCost', () => {
  it('coached exercises cost no hearts', () => {
    expect(heartCost({ type: 'lab', coach: [{ target: 'shelf', text: 't', until: 'tap' }] })).toBe(0)
    expect(heartCost({ type: 'lab' })).toBe(1)
    expect(heartCost({ type: 'choice' })).toBe(1)
  })
})
