// Pure checks of the chemistry data and of exercises that use it.
// Used by scripts/lib/check-content.mjs (validate + tests). No Node APIs here.
import { parseFormula, sameCounts, moleculeFormula, isComplete, isBalanced, smallestCoefs, missingConditions, CONDITIONS } from '../lib/chem.js'
import { toolsOf, INTERACTIVE_TYPES } from './schema.js'

const dupes = (arr) => arr.filter((x, i) => arr.indexOf(x) !== i)

/** Problems (errors) and warnings of the whole data set `{ elements, substances, reactions, noReaction }`. */
export function checkChemData({ elements, substances, reactions, noReaction, chains = [] }) {
  const problems = []
  const warnings = []
  const sym = new Map(elements.map((e) => [e.symbol, e]))
  const subs = new Map(substances.map((s) => [s.id, s]))
  const valenceOf = (a) => sym.get(a)?.valence ?? 0

  // elements
  if (elements.length !== 118) problems.push(`elements: ${elements.length} entries, expected 118`)
  elements.forEach((e, i) => { if (e.number !== i + 1) problems.push(`elements: ${e.symbol} has number ${e.number}, expected ${i + 1}`) })
  for (const d of dupes(elements.map((e) => e.symbol))) problems.push(`elements: duplicate symbol ${d}`)
  const used = new Set()
  for (const s of substances) if (s.formula) { try { for (const k of Object.keys(parseFormula(s.formula))) used.add(k) } catch { /* reported below */ } }
  for (const e of elements) {
    if (e.valence && (!e.color || !e.shade)) problems.push(`elements: builder element ${e.symbol} needs color and shade`)
    if (e.discoverable && !e.fact) problems.push(`elements: discoverable ${e.symbol} needs a fact`)
    if (e.discoverable !== used.has(e.symbol)) problems.push(`elements: ${e.symbol} discoverable must be ${used.has(e.symbol)} (occurs in a substance: ${used.has(e.symbol)})`)
    const isF = e.category === 'lanthanide' || e.category === 'actinide'
    if (isF !== (e.group === null)) problems.push(`elements: ${e.symbol} group must be null exactly for lanthanides and actinides`)
  }

  // substances
  for (const d of dupes(substances.map((s) => s.id))) problems.push(`substances: duplicate id ${d}`)
  for (const s of substances) {
    let counts = null
    if (s.formula) {
      try { counts = parseFormula(s.formula) } catch (err) { problems.push(`substances: ${s.id}: ${err.message}`); continue }
      for (const k of Object.keys(counts)) if (!sym.has(k)) problems.push(`substances: ${s.id}: unknown element ${k}`)
    }
    if (s.molecule) {
      const m = s.molecule
      if (!s.formula) problems.push(`substances: ${s.id}: molecule needs a formula`)
      for (const a of m.atoms) if (!valenceOf(a)) problems.push(`substances: ${s.id}: ${a} is not a builder element`)
      for (const [i, j] of m.bonds) if (i === j || !m.atoms[i] || !m.atoms[j]) problems.push(`substances: ${s.id}: bad bond ${i}-${j}`)
      if (!isComplete(m, valenceOf)) problems.push(`substances: ${s.id}: molecule does not fill every valence exactly (or is not connected)`)
      if (counts && !sameCounts(parseFormula(moleculeFormula(m)), counts)) problems.push(`substances: ${s.id}: molecule ${moleculeFormula(m)} does not match formula ${s.formula}`)
    }
  }

  // reactions
  for (const d of dupes(reactions.map((r) => r.id))) problems.push(`reactions: duplicate id ${d}`)
  const formulaOf = (id) => subs.get(id)?.formula
  const keyOf = (r) => [...r.reactants].sort().join('+') + '|' + CONDITIONS.map((k) => r.conditions[k] ?? '').join(',')
  const seen = new Map()
  for (const r of reactions) {
    const where = `reactions: ${r.id}`
    const refs = [...r.reactants, ...r.products, ...(r.conditions.catalyst ? [r.conditions.catalyst] : [])]
    for (const id of refs) if (!subs.has(id)) problems.push(`${where}: unknown substance ${id}`)
    if (dupes(r.reactants).length) problems.push(`${where}: duplicate reactant`)
    const k = keyOf(r)
    if (seen.has(k)) problems.push(`${where}: same input as ${seen.get(k)}`)
    else seen.set(k, r.id)
    const needsEq = !['dissolving', 'indicator'].includes(r.kind)
    if (!r.equation) { if (needsEq) problems.push(`${where}: needs an equation`); continue }
    const eqIds = (side) => [...new Set(side.map(([, id]) => id))].sort().join()
    if (eqIds(r.equation.left) !== [...new Set(r.reactants)].sort().join()) problems.push(`${where}: equation left side must list exactly the reactants`)
    if (eqIds(r.equation.right) !== [...new Set(r.products)].sort().join()) problems.push(`${where}: equation right side must list exactly the products`)
    if ([...r.equation.left, ...r.equation.right].some(([, id]) => !formulaOf(id))) { problems.push(`${where}: every equation substance needs a formula`); continue }
    if (!isBalanced(r.equation, formulaOf)) problems.push(`${where}: equation is not balanced`)
    if (!smallestCoefs(r.equation)) problems.push(`${where}: coefficients must be the smallest whole numbers`)
  }

  // no-reaction hints
  const last = noReaction.at(-1)
  if (!last || Object.keys(last.when).length) problems.push('no-reaction: last entry must be the catch-all (empty "when")')
  for (const n of noReaction) for (const id of n.when.anyOf ?? []) if (!subs.has(id)) problems.push(`no-reaction: unknown substance ${id}`)

  // chains: existing reactions, each step uses a product of an earlier step
  const rxs = new Map(reactions.map((r) => [r.id, r]))
  for (const d of dupes(chains.map((c) => c.id))) problems.push(`chains: duplicate id ${d}`)
  for (const c of chains) {
    const made = new Set()
    c.reactions.forEach((id, i) => {
      const r = rxs.get(id)
      if (!r) { problems.push(`chains: ${c.id}: unknown reaction ${id}`); return }
      if (i > 0 && !r.reactants.some((x) => made.has(x))) problems.push(`chains: ${c.id}: ${id} uses no product of an earlier step`)
      r.products.forEach((p) => made.add(p))
    })
  }

  return { problems, warnings }
}

/** Substance ids a lesson uses: lab shelves, build targets (substance, accept) and the substances of balance reactions. */
export function lessonSubstances(lesson, reactions) {
  const out = new Set()
  const rxs = new Map(reactions.map((r) => [r.id, r]))
  for (const s of lesson.steps) {
    if (s.type === 'lab') s.shelf.forEach((id) => out.add(id))
    if (s.type === 'build') [s.target.substance, ...(s.accept ?? [])].filter(Boolean).forEach((id) => out.add(id))
    if (s.type === 'balance') { const r = rxs.get(s.reaction); if (r) [...r.reactants, ...r.products].forEach((id) => out.add(id)) }
  }
  return [...out]
}

/** Discoverable elements that occur in no substance a player can meet (lessons + everything the free lab can make from them). */
export function unreachableElements(lessons, { elements, substances, reactions }) {
  const start = new Set(lessons.flatMap(({ lesson }) => lessonSubstances(lesson, reactions)))
  const { substances: reach } = reachable([...start], ['heat', 'stir', 'catalyst', 'light', 'current'], reactions)
  const formulas = new Map(substances.map((s) => [s.id, s.formula]))
  const seen = new Set()
  for (const id of reach) { const f = formulas.get(id); if (f) Object.keys(parseFormula(f)).forEach((k) => seen.add(k)) }
  return elements.filter((e) => e.discoverable && !seen.has(e.symbol)).map((e) => e.symbol)
}

/** Substances reachable from `start` (ids) using `tools`: start ∪ products of reactions possible with them (closure). */
export function reachable(start, tools, reactions) {
  const have = new Set(start)
  const given = { heat: tools.includes('heat') ? 'high' : undefined, stir: tools.includes('stir'), light: tools.includes('light'), current: tools.includes('current') }
  const done = new Set()
  let grew = true
  while (grew) {
    grew = false
    for (const r of reactions) {
      if (done.has(r.id) || !r.reactants.every((id) => have.has(id))) continue
      const cat = r.conditions.catalyst
      const ok = !missingConditions(r.conditions, { ...given, catalyst: cat && tools.includes('catalyst') && have.has(cat) ? cat : undefined }).length
      if (!ok) continue
      done.add(r.id)
      for (const p of r.products) if (!have.has(p)) { have.add(p); grew = true }
    }
  }
  return { substances: have, reactions: done }
}

/** Problems of one interactive exercise against the chemistry data. */
export function checkChemExercise(ex, { elements, substances, reactions }) {
  const problems = []
  const sym = new Map(elements.map((e) => [e.symbol, e]))
  const subs = new Map(substances.map((s) => [s.id, s]))
  const rxs = new Map(reactions.map((r) => [r.id, r]))
  if (ex.type === 'build') {
    for (const a of ex.elements) if (!sym.get(a)?.valence) problems.push(`${ex.id}: ${a} is not a builder element`)
    const ids = [...(ex.target.substance ? [ex.target.substance] : []), ...(ex.accept ?? [])]
    for (const id of ids) {
      const s = subs.get(id)
      if (!s?.molecule) { problems.push(`${ex.id}: substance ${id} has no molecule`); continue }
      for (const a of s.molecule.atoms) if (!ex.elements.includes(a)) problems.push(`${ex.id}: tray lacks ${a} needed for ${id}`)
    }
    if (ex.target.formula) {
      try { for (const a of Object.keys(parseFormula(ex.target.formula))) if (!ex.elements.includes(a)) problems.push(`${ex.id}: tray lacks ${a}`) } catch (err) { problems.push(`${ex.id}: ${err.message}`) }
      const f = parseFormula(ex.target.formula)
      for (const id of ex.accept ?? []) { const m = subs.get(id)?.molecule; if (m && !sameCounts(parseFormula(moleculeFormula(m)), f)) problems.push(`${ex.id}: accept ${id} does not have formula ${ex.target.formula}`) }
    }
  }
  if (ex.type === 'lab') {
    for (const id of ex.shelf) if (!subs.has(id)) problems.push(`${ex.id}: unknown substance ${id}`)
    if (ex.goal.reaction) {
      const { reactions: possible } = reachable(ex.shelf, ex.tools, reactions)
      for (const id of ex.goal.reaction) {
        if (!rxs.has(id)) problems.push(`${ex.id}: unknown reaction ${id}`)
        else if (!possible.has(id)) problems.push(`${ex.id}: reaction ${id} cannot happen with this shelf and these tools`)
      }
    }
    if (ex.goal.question && ex.goal.question.answer >= ex.goal.question.options.length) problems.push(`${ex.id}: answer index out of range`)
  }
  if (ex.type === 'balance') {
    const r = rxs.get(ex.reaction)
    if (!r) problems.push(`${ex.id}: unknown reaction ${ex.reaction}`)
    else if (!r.equation) problems.push(`${ex.id}: reaction ${ex.reaction} has no equation`)
  }
  return problems
}

/**
 * Tutorial guard: walking `lessons` in play order ([{ where, lesson }], areas in
 * areas.json order, lessons in area.json order), every tool an exercise uses
 * must have been the target of a coach step in that or an earlier exercise.
 */
export function checkTutorials(lessons) {
  const problems = []
  const introduced = new Set()
  for (const { where, lesson } of lessons) {
    for (const step of lesson.steps) {
      if (!INTERACTIVE_TYPES.includes(step.type)) continue
      for (const c of step.coach ?? []) introduced.add(c.target)
      for (const t of toolsOf(step)) if (!introduced.has(t)) problems.push(`${where} ${step.id}: tool "${t}" is used before a coach step introduces it`)
    }
  }
  return problems
}

/** Substances no lesson shelf offers and no reaction produces (reported as warnings until M4 fills the areas). */
export function unreachableSubstances(lessons, { substances, reactions }) {
  const start = new Set()
  for (const { lesson } of lessons) for (const s of lesson.steps) if (s.type === 'lab') s.shelf.forEach((id) => start.add(id))
  const made = new Set(reactions.flatMap((r) => r.products))
  return substances.map((s) => s.id).filter((id) => !start.has(id) && !made.has(id))
}
