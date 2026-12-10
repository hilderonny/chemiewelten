// Single-profile save game, persisted in localStorage with JSON export/import.
import { defineStore } from 'pinia'
import { z } from 'zod'
import {
  levelFromXp, lessonXp, lessonStars, isAreaUnlocked, newBadges,
  gameStats, achievementProgress, newAchievements, maxHearts, levelUpHearts, ageFit,
  completedLab, labShelf, labTools, discoveredElements, isFreeLabUnlocked,
} from '../lib/progression.js'
import { getArea, areas, lessonLab } from '../content/index.js'
import { reactions, chains, formulaOf } from '../content/chem/index.js'
import { LAB_TOOLS } from '../content/schema.js'
import { achievements as achievementDefs, achievementById } from '../content/achievements.js'

// Own key, never shared with Lernwelten: both apps can run on the same origin
// (GitHub Pages: hilderonny.github.io/lernwelten and …/chemiewelten share localStorage).
export const STORAGE_KEY = 'chemiewelten.save'
export const SAVE_VERSION = 2
// Marks a Chemiewelten save file (export/import), so a Lernwelten save is rejected.
export const SAVE_APP = 'chemiewelten'

export const SaveGame = z.object({
  app: z.literal(SAVE_APP),
  version: z.literal(SAVE_VERSION),
  profile: z.object({ name: z.string(), age: z.number().int().nullable() }),
  xp: z.number().int().nonnegative(),
  // key: "<areaId>/<lessonId>"
  completed: z.record(z.string().regex(/^[^/]+\/[^/]+$/), z.object({ stars: z.number().int().min(1).max(3) })),
  // key: area id; `seen` = celebration shown
  badges: z.record(z.string().regex(/^[^/]+$/), z.object({ earnedAt: z.string().datetime(), seen: z.boolean() })),
  // key: achievement id; `seen` = celebration shown
  achievements: z.record(z.string(), z.object({ earnedAt: z.string().datetime(), seen: z.boolean() })),
  seenLevel: z.number().int().min(1), // highest level already celebrated
  // key: reaction id; discovered in the free lab or a lab exercise, never removed (v2)
  discovered: z.record(z.string(), z.object({ at: z.string().datetime() })),
})

export function freshSave() {
  return {
    app: SAVE_APP,
    version: SAVE_VERSION,
    profile: { name: 'Forscher', age: null },
    xp: 0,
    completed: {},
    badges: {},
    achievements: {},
    seenLevel: 1,
    discovered: {},
  }
}

/**
 * Brings an older save to the current shape, then validates it (throws on
 * anything else, e.g. a Lernwelten save). v1 → v2: adds `discovered: {}`.
 * Unknown achievement ids (content changed) are dropped on every load.
 */
export function migrateSave(data) {
  if (data?.app === SAVE_APP && data.version === 1) data = { ...data, version: 2, discovered: {} }
  if (data?.achievements && typeof data.achievements === 'object') {
    data = { ...data, achievements: Object.fromEntries(Object.entries(data.achievements).filter(([id]) => achievementById(id))) }
  }
  return SaveGame.parse(data)
}

/** `isAreaDone(areaId)` for a `completed` map. An area without lessons is never done. */
export function areaDoneIn(completed) {
  return (id) => {
    const area = getArea(id)
    return !!area && area.lessons.length > 0 && area.lessons.every((l) => !!completed[`${id}/${l}`])
  }
}

// Current content as plain data for `gameStats`.
const contentTree = () => areas.map((a) => ({ id: a.id, lessons: a.lessons }))

/** Lab data of the save's completed lessons: `{ substances, tools }`. */
export const labOfSave = (save) => completedLab(save.completed ?? {}, lessonLab)

/** Discovered element symbols of a save (derived). */
export function elementsOf(save) {
  return discoveredElements({ lessonSubstances: labOfSave(save).substances, discovered: save.discovered ?? {}, reactions, formulaOf })
}

/** Achievement stats of a save (`completed`, `badges`, `xp`, `discovered`). */
export function statsOf(save) {
  return gameStats({
    completed: save.completed ?? {}, badges: save.badges ?? {}, xp: save.xp ?? 0, areas: contentTree(),
    discovered: save.discovered ?? {}, reactions, chains, elements: elementsOf(save).length,
  })
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return migrateSave(JSON.parse(raw))
  } catch (e) {
    console.warn('Could not load save game, starting fresh', e)
  }
  return freshSave()
}

export const useGameStore = defineStore('game', {
  state: load,
  getters: {
    level: (s) => levelFromXp(s.xp),
    /** Hearts per lesson at the current level (3/4/5). */
    maxHearts() {
      return maxHearts(this.level)
    },
    stats: (s) => statsOf(s),
    /** Every achievement with progress (`{ current, goal, done }`) and `earned`. */
    achievementList() {
      return achievementDefs.map((d) => ({ ...d, ...achievementProgress(d, this.stats), earned: !!this.achievements[d.id] }))
    },
    achievementCount: (s) => Object.keys(s.achievements).length,
    /**
     * Rewards not celebrated yet, or null: `{ level, hearts, achievements }`
     * (`level` null without level-up; `hearts` = new hearts per lesson or null).
     */
    pendingRewards() {
      const up = this.level > this.seenLevel
      const fresh = achievementDefs.filter((d) => this.achievements[d.id]?.seen === false)
      if (!up && !fresh.length) return null
      return {
        level: up ? this.level : null,
        hearts: up ? levelUpHearts(this.seenLevel, this.level) : null,
        achievements: fresh,
      }
    },
    isLessonDone: (s) => (areaId, lessonId) => !!s.completed[`${areaId}/${lessonId}`],
    starsOf: (s) => (areaId, lessonId) => s.completed[`${areaId}/${lessonId}`]?.stars ?? 0,
    /** Number of done lessons of an area (only lessons listed in area.json count). */
    doneCount() {
      return (area) => area.lessons.filter((l) => this.isLessonDone(area.id, l)).length
    },
    /** An area without lessons is never done. */
    isAreaDone: (s) => areaDoneIn(s.completed),
    hasBadge: (s) => (id) => !!s.badges[id],
    /** True when the area's badge is earned but its celebration not shown yet. */
    unseenBadge: (s) => (id) => s.badges[id]?.seen === false,
    badgeCount: (s) => Object.keys(s.badges).length,
    isAreaUnlocked() {
      return (area) => isAreaUnlocked(area, { level: this.level, isAreaDone: this.isAreaDone })
    },
    /** Free lab (M3): open once „Laborführerschein“ is done. */
    freeLabUnlocked() {
      return isFreeLabUnlocked(this.isAreaDone)
    },
    labShelf() {
      return labShelf({ lessonSubstances: labOfSave(this).substances, discovered: this.discovered, reactions })
    },
    labTools() {
      return labTools(labOfSave(this).tools, LAB_TOOLS)
    },
    discoveredElements: (s) => elementsOf(s),
    isDiscovered: (s) => (id) => !!s.discovered[id],
    /** Age fit is advisory only: true/false/null (unknown age). */
    fitsAge() {
      return (audience) => {
        const age = this.profile.age
        if (age == null || !audience) return null
        return age >= audience.minAge && age <= audience.maxAge
      }
    },
    /** Colour class of the age tag: 'fit' | 'near' | 'neutral' (`ageFit`). */
    ageFit() {
      return (audience) => ageFit(audience, this.profile.age)
    },
  },
  actions: {
    /** Records a finished lesson and returns the XP awarded. */
    finishLesson(areaId, lessonId, { exercises, mistakes }) {
      const key = `${areaId}/${lessonId}`
      const xp = lessonXp({ exercises, mistakes, firstClear: !this.completed[key] })
      const stars = lessonStars(mistakes)
      const prev = this.completed[key]?.stars ?? 0
      this.completed[key] = { stars: Math.max(prev, stars) }
      this.xp += xp
      for (const id of newBadges({ areas: [areaId], isAreaDone: this.isAreaDone, badges: this.badges })) {
        this.badges[id] = { earnedAt: new Date().toISOString(), seen: false }
      }
      for (const id of newAchievements(achievementDefs, this.stats, this.achievements)) {
        this.achievements[id] = { earnedAt: new Date().toISOString(), seen: false }
      }
      return xp
    },
    /**
     * Records a reaction as discovered (idempotent) and checks achievements.
     * Returns `{ isNew, newSubstances }` (products that were not on the shelf before).
     */
    discover(id) {
      if (this.discovered[id]) return { isNew: false, newSubstances: [] }
      const before = new Set(this.labShelf)
      this.discovered[id] = { at: new Date().toISOString() }
      const newSubstances = this.labShelf.filter((s) => !before.has(s))
      for (const a of newAchievements(achievementDefs, this.stats, this.achievements)) {
        this.achievements[a] = { earnedAt: new Date().toISOString(), seen: false }
      }
      return { isNew: true, newSubstances }
    },
    markBadgeSeen(id) {
      if (this.badges[id]) this.badges[id].seen = true
    },
    /** Marks the level-up and all new achievements as celebrated. */
    markRewardsSeen() {
      this.seenLevel = Math.max(this.seenLevel, this.level)
      for (const a of Object.values(this.achievements)) a.seen = true
    },
    exportSave() {
      const blob = new Blob([JSON.stringify(this.$state, null, 2)], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `chemiewelten-spielstand-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(a.href)
    },
    async importSave(file) {
      const data = migrateSave(JSON.parse(await file.text()))
      this.$state = data
    },
    reset() {
      this.$state = freshSave()
    },
  },
})

export function persistGameStore(store) {
  store.$subscribe((_m, state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      console.warn('Could not persist save game', e)
    }
  })
}
