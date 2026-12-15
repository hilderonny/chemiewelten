// Free lab, discoveries, reaction book and periodic table (M3).
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import {
  labShelf, labTools, discoveredElements, bookProgress, completedLab, isFreeLabUnlocked, gameStats,
  achievementProgress,
} from '../src/lib/progression.js'
import { chemData, elements, reactions, chains, formulaOf } from '../src/content/chem/index.js'
import { REACTION_KINDS, LAB_TOOLS } from '../src/content/schema.js'
import { achievements } from '../src/content/achievements.js'
import { migrateSave, freshSave, useGameStore, SAVE_VERSION } from '../src/stores/game.js'
import { lessonLab, getArea, areas } from '../src/content/index.js'
import { checkChemData, reachable } from '../src/content/chem-checks.js'

const r = (id, kind, reactants, products) => ({ id, kind, reactants, products })
const rx = [r('a', 'burning', ['x'], ['y']), r('b', 'redox', ['y'], ['z', 'x']), r('c', 'redox', ['q'], ['w'])]

describe('free lab rules', () => {
  it('shelf = lesson substances + products of discovered reactions, no duplicates', () => {
    expect(labShelf({ lessonSubstances: ['x', 'q'], discovered: {}, reactions: rx })).toEqual(['x', 'q'])
    expect(labShelf({ lessonSubstances: ['x', 'q'], discovered: { a: {}, b: {} }, reactions: rx })).toEqual(['x', 'q', 'y', 'z'])
  })
  it('tools come from coach steps of completed lessons, in tool order', () => {
    expect(labTools(['current', 'heat', 'shelf'], LAB_TOOLS)).toEqual(['heat', 'current'])
  })
  it('completed lessons are merged', () => {
    const labOf = (a, l) => ({ 'u/1': { substances: ['x'], tools: ['heat'] }, 'u/2': { substances: ['x', 'q'], tools: ['stir'] } })[`${a}/${l}`]
    expect(completedLab({ 'u/1': {}, 'u/2': {} }, labOf)).toEqual({ substances: ['x', 'q'], tools: ['heat', 'stir'] })
  })
  it('elements come from lesson substances and discovered reactions', () => {
    const els = discoveredElements({ lessonSubstances: ['kupfer'], discovered: { 'kupfer-oxidiert': {} }, reactions, formulaOf })
    expect(els.sort()).toEqual(['Cu', 'O'])
    expect(discoveredElements({ lessonSubstances: [], discovered: {}, reactions, formulaOf })).toEqual([])
  })
  it('book progress per kind and overall', () => {
    const p = bookProgress({ reactions: rx, discovered: { b: {} }, kinds: REACTION_KINDS })
    expect(p).toEqual({ found: 1, total: 3, groups: [{ kind: 'burning', found: 0, total: 1 }, { kind: 'redox', found: 1, total: 2 }] })
  })
  it('the free lab opens with the area „labor“', () => {
    expect(isFreeLabUnlocked((id) => id === 'labor')).toBe(true)
    expect(isFreeLabUnlocked(() => false)).toBe(false)
  })
  it('the lesson lab index knows substances and tools without loading the lesson', () => {
    const lab = lessonLab('labor', 'der-brenner')
    expect(lab.substances).toContain('kupfer')
    expect(lab.tools).toEqual(['heat'])
    expect(lessonLab('labor', 'die-waage').substances).toContain('kupferoxid') // balance reaction
  })
})

describe('discovery achievements', () => {
  it('a kind is done when all its reactions are discovered', () => {
    const def = achievements.find((a) => a.id === 'kind-electrolysis')
    const all = Object.fromEntries(reactions.filter((x) => x.kind === 'electrolysis').map((x) => [x.id, {}]))
    const s = gameStats({ completed: {}, badges: {}, xp: 0, areas: [], discovered: all, reactions, chains })
    expect(achievementProgress(def, s).done).toBe(true)
  })
  it('a chain is done when all its reactions are discovered', () => {
    const chain = chains.find((c) => c.id === 'copper')
    const def = achievements.find((a) => a.id === 'chain-copper')
    const part = { [chain.reactions[0]]: {} }
    const all = Object.fromEntries(chain.reactions.map((id) => [id, {}]))
    const stat = (d) => gameStats({ completed: {}, badges: {}, xp: 0, areas: [], discovered: d, reactions, chains })
    expect(achievementProgress(def, stat(part)).done).toBe(false)
    expect(achievementProgress(def, stat(all)).done).toBe(true)
  })
  it('chains need at least three of them with ≥ 3 reactions and are connected', () => {
    expect(chains.filter((c) => c.reactions.length >= 3).length).toBeGreaterThanOrEqual(3)
    expect(checkChemData(chemData).problems).toEqual([])
    const broken = { ...chemData, chains: [{ id: 'x', name: 'x', reactions: ['kupfer-oxidiert', 'knallgas'] }] }
    expect(checkChemData(broken).problems.join()).toMatch(/uses no product of an earlier step/)
  })
})

describe('save v2', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('a v1 save migrates and gets an empty discovery list', () => {
    const v1 = { ...freshSave(), version: 1 }
    delete v1.discovered
    const s = migrateSave(v1)
    expect(s.version).toBe(SAVE_VERSION)
    expect(s.discovered).toEqual({})
  })
  it('a reaction is recorded once and its products join the shelf', () => {
    const g = useGameStore()
    const first = g.discover('kupfer-oxidiert')
    expect(first.isNew).toBe(true)
    expect(first.newSubstances).toContain('kupferoxid')
    const at = g.discovered['kupfer-oxidiert'].at
    expect(g.discover('kupfer-oxidiert')).toEqual({ isNew: false, newSubstances: [] })
    expect(g.discovered['kupfer-oxidiert'].at).toBe(at)
    expect(g.achievements['reactions-1']).toBeTruthy()
    expect(g.discoveredElements.sort()).toEqual(['Cu', 'O'])
  })
  it('discoveries survive export and import (JSON round trip)', () => {
    const g = useGameStore()
    g.discover('knallgas')
    expect(migrateSave(JSON.parse(JSON.stringify(g.$state))).discovered.knallgas).toBeTruthy()
  })
})

describe('periodic table data', () => {
  it('118 elements with unique numbers and symbols', () => {
    expect(elements).toHaveLength(118)
    expect(new Set(elements.map((e) => e.number)).size).toBe(118)
    expect(new Set(elements.map((e) => e.symbol)).size).toBe(118)
  })
  it('positions match group and period (one cell each, f-block in two rows below)', () => {
    const cells = new Set()
    for (const e of elements) {
      const key = e.group ? `${e.period}/${e.group}` : `f${e.period}/${e.number}`
      expect(cells.has(key), e.symbol).toBe(false)
      cells.add(key)
    }
    const at = (s) => elements.find((e) => e.symbol === s)
    expect([at('Fe').group, at('Fe').period]).toEqual([8, 4])
    expect([at('Og').group, at('Og').period]).toEqual([18, 7])
    expect(elements.filter((e) => e.group === null)).toHaveLength(30)
  })
  it('every discoverable element occurs in a substance', () => {
    const syms = new Set(chemData.substances.flatMap((s) => (s.formula ? s.formula.match(/[A-Z][a-z]?/g) : [])))
    for (const e of elements.filter((x) => x.discoverable)) expect(syms.has(e.symbol), e.symbol).toBe(true)
  })
})

describe('free lab after the areas (M4 content)', () => {
  const after = (areaIds) => {
    const completed = {}
    for (const a of areaIds) for (const l of getArea(a).lessons) completed[`${a}/${l}`] = { stars: 3 }
    const lab = completedLab(completed, lessonLab)
    return reachable(lab.substances, lab.tools, reactions)
  }
  it('offers at least 15 reactions after labor and one subject area', () => {
    for (const second of ['stoffe', 'molekuele']) expect(after(['labor', second]).reactions.size).toBeGreaterThanOrEqual(15)
  })
  it('makes every discoverable element discoverable once all areas are done', () => {
    const r = after(areas.map((a) => a.id))
    const completed = {}
    for (const a of areas) for (const l of a.lessons) completed[`${a.id}/${l}`] = { stars: 3 }
    const discovered = Object.fromEntries([...r.reactions].map((id) => [id, {}]))
    const found = new Set(discoveredElements({ lessonSubstances: completedLab(completed, lessonLab).substances, discovered, reactions, formulaOf }))
    for (const e of elements.filter((x) => x.discoverable)) expect(found.has(e.symbol), e.symbol).toBe(true)
  })
  it('completes the copper chain with the shelves of labor and metalle alone', () => {
    const r = after(['labor', 'metalle'])
    for (const id of chains.find((c) => c.id === 'copper').reactions) expect(r.reactions.has(id), id).toBe(true)
  })
  it('makes every chain discoverable once all areas are done', () => {
    const r = after(areas.map((a) => a.id))
    for (const c of chains) for (const id of c.reactions) expect(r.reactions.has(id), `${c.id}: ${id}`).toBe(true)
  })
})
