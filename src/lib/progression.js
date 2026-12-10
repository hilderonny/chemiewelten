// Pure game rules: XP, levels, hearts per level, area unlocks, area badges,
// achievements and the free lab (shelf, tools, discoveries, reaction book).
import { parseFormula } from './chem.js'

export const XP_PER_CORRECT = 10
export const XP_PERFECT_BONUS = 20
export const MAX_HEARTS = 5 // absolute cap
export const BASE_HEARTS = 3 // hearts per lesson at level 1
export const HEART_LEVELS = [5, 10] // each of these levels adds one heart
export const HEART_REGEN_RUN = 5 // correct answers in a row to regain a heart

/**
 * XP for finishing a lesson. Only the first successful completion earns XP
 * (replays earn none, so XP cannot be farmed): 10 per exercise, +20 if flawless.
 */
export function lessonXp({ exercises, mistakes, firstClear }) {
  if (!firstClear) return 0
  return exercises * XP_PER_CORRECT + (mistakes === 0 ? XP_PERFECT_BONUS : 0)
}

/** Stars for a finished lesson: 0 mistakes = 3, ≤ 2 = 2, else 1. */
export function lessonStars(mistakes) {
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
}

/** Hearts per lesson at `level`: 3, +1 at each level in HEART_LEVELS, never above MAX_HEARTS. */
export function maxHearts(level) {
  return Math.min(MAX_HEARTS, BASE_HEARTS + HEART_LEVELS.filter((l) => level >= l).length)
}

/** New hearts maximum if a level-up from `fromLevel` to `toLevel` adds hearts, else null. */
export function levelUpHearts(fromLevel, toLevel) {
  const now = maxHearts(toLevel)
  return now > maxHearts(fromLevel) ? now : null
}

/** Total XP needed to reach `level` (level 1 = 0 XP). */
export function xpForLevel(level) {
  return 50 * (level - 1) * level
}

export function levelFromXp(xp) {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  return level
}

export function levelProgress(xp) {
  const level = levelFromXp(xp)
  const start = xpForLevel(level)
  const end = xpForLevel(level + 1)
  return { level, current: xp - start, needed: end - start }
}

/**
 * Whether an area can be entered: `minLevel` reached and every area in
 * `unlock.after` (area ids) fully done. `isAreaDone(ref)` is injected.
 */
export function isAreaUnlocked(area, { level, isAreaDone }) {
  const { minLevel, after = [] } = area.unlock ?? {}
  if (minLevel && level < minLevel) return false
  return after.every((ref) => isAreaDone(ref))
}

export const AGE_NEAR_YEARS = 2 // "soon": recommended minimum age at most this much above the player's age

/**
 * Age hint for an area (advisory only, never a lock): `fit` when the age lies
 * within `minAge`–`maxAge`, `near` when `minAge` is 1–2 years above the age,
 * otherwise `neutral` (also when the age or audience is unknown).
 */
export function ageFit(audience, age) {
  if (age == null || !audience) return 'neutral'
  if (age >= audience.minAge && age <= audience.maxAge) return 'fit'
  const gap = audience.minAge - age
  return gap > 0 && gap <= AGE_NEAR_YEARS ? 'near' : 'neutral'
}

/**
 * Area badges earned now: ids of areas that are done
 * (`isAreaDone(ref)`, injected) and have no badge in `badges` yet.
 * Stars do not matter; a badge, once earned, is never taken away.
 */
export function newBadges({ areas, isAreaDone, badges }) {
  return areas.filter((ref) => !badges[ref] && isAreaDone(ref))
}

/**
 * Numbers the achievements are based on, derived from the save only.
 * `areas` = `[{ id, lessons: [lessonId] }]` (current content); completed
 * lessons that no longer exist in the content do not count.
 */
export function gameStats({ completed, badges, xp, areas, discovered = {}, reactions = [], chains = [], elements = 0 }) {
  const stats = { lessons: 0, perfectLessons: 0, areas: Object.keys(badges).length, perfectAreas: 0, level: levelFromXp(xp) }
  // discoveries (M3): reactions found, per kind, per chain, elements found
  stats.reactions = reactions.filter((r) => discovered[r.id]).length
  stats.elements = elements
  for (const r of reactions) stats[`kind-${r.kind}`] = (stats[`kind-${r.kind}`] ?? 0) + (discovered[r.id] ? 1 : 0)
  for (const c of chains) stats[`chain-${c.id}`] = c.reactions.filter((id) => discovered[id]).length
  for (const a of areas) {
    if (!a.lessons.length) continue
    let perfect = true
    for (const l of a.lessons) {
      const c = completed[`${a.id}/${l}`]
      if (c) stats.lessons++
      if (c?.stars === 3) stats.perfectLessons++
      else perfect = false
    }
    if (perfect) stats.perfectAreas++
  }
  return stats
}

/** `{ current, goal, done }` of one achievement. */
export function achievementProgress(def, stats) {
  const current = Math.min(stats[def.stat], def.goal)
  return { current, goal: def.goal, done: def.goal > 0 && stats[def.stat] >= def.goal }
}

/** Ids of achievements reached now that are not in `earned` yet (never taken away). */
export function newAchievements(defs, stats, earned) {
  return defs.filter((d) => !earned[d.id] && achievementProgress(d, stats).done).map((d) => d.id)
}

/**
 * Hearts a wrong answer costs: 0 for exercises with a coach (tutorials are
 * for learning the controls, never a penalty), else 1. A coached mistake
 * also does not count against the lesson's stars.
 */
export function heartCost(exercise) {
  return exercise.coach?.length ? 0 : 1
}

// ---------- free lab (M3) ----------

/** The area whose badge opens the free lab („Laborführerschein“). */
export const FREE_LAB_AREA = 'labor'

/** The free lab opens once the area `FREE_LAB_AREA` is done (`isAreaDone` injected). */
export function isFreeLabUnlocked(isAreaDone) {
  return isAreaDone(FREE_LAB_AREA)
}

/**
 * Lab data of all completed lessons merged: `{ substances, tools }` (first
 * appearance order). `labOf(areaId, lessonId)` → `{ substances, tools }` is injected.
 */
export function completedLab(completed, labOf) {
  const substances = new Set()
  const tools = new Set()
  for (const key of Object.keys(completed)) {
    const [areaId, lessonId] = key.split('/')
    const lab = labOf(areaId, lessonId)
    lab.substances.forEach((s) => substances.add(s))
    lab.tools.forEach((t) => tools.add(t))
  }
  return { substances: [...substances], tools: [...tools] }
}

/** Free lab shelf: substances of completed lessons ∪ products of discovered reactions, no duplicates. */
export function labShelf({ lessonSubstances, discovered, reactions }) {
  const out = new Set(lessonSubstances)
  for (const r of reactions) if (discovered[r.id]) r.products.forEach((p) => out.add(p))
  return [...out]
}

/** Free lab tools: those a completed lesson introduced with a coach step, in `order`. */
export function labTools(lessonTools, order) {
  return order.filter((t) => lessonTools.includes(t))
}

/**
 * Discovered elements (derived, never stored): every element in a substance of a
 * completed lesson or in a reactant or product of a discovered reaction.
 */
export function discoveredElements({ lessonSubstances, discovered, reactions, formulaOf }) {
  const ids = new Set(lessonSubstances)
  for (const r of reactions) if (discovered[r.id]) [...r.reactants, ...r.products].forEach((id) => ids.add(id))
  const out = new Set()
  for (const id of ids) {
    const f = formulaOf(id)
    if (f) Object.keys(parseFormula(f)).forEach((sym) => out.add(sym))
  }
  return [...out]
}

/** Reaction book progress: `{ found, total, groups: [{ kind, found, total }] }` in `kinds` order. */
export function bookProgress({ reactions, discovered, kinds }) {
  const groups = kinds.map((kind) => {
    const of = reactions.filter((r) => r.kind === kind)
    return { kind, found: of.filter((r) => discovered[r.id]).length, total: of.length }
  }).filter((g) => g.total)
  return { found: reactions.filter((r) => discovered[r.id]).length, total: reactions.length, groups }
}
