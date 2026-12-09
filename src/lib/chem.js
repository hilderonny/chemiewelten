// Chemistry rules on data (no simulation, no randomness): formulas, molecules,
// equations and reaction matching. Pure and deterministic; used by grade.js,
// the exercise components and the content checker.

const SUB = '₀₁₂₃₄₅₆₇₈₉'

/** Atom counts of a formula like "H2O", "Ca(OH)2" or "CH3COOH" → { H: 2, O: 1 }. Throws on bad input. */
export function parseFormula(formula) {
  let i = 0
  const s = formula
  const num = () => {
    let n = ''
    while (i < s.length && /[0-9]/.test(s[i])) n += s[i++]
    return n ? Number(n) : 1
  }
  const group = (close) => {
    const counts = {}
    while (i < s.length) {
      const ch = s[i]
      if (ch === ')') {
        if (!close) throw new Error(`unexpected ")" in ${s}`)
        i++
        return counts
      }
      let part
      if (ch === '(') { i++; part = group(true) }
      else if (/[A-Z]/.test(ch)) {
        let sym = s[i++]
        while (i < s.length && /[a-z]/.test(s[i])) sym += s[i++]
        part = { [sym]: 1 }
      } else throw new Error(`unexpected "${ch}" in ${s}`)
      const n = num()
      for (const [k, v] of Object.entries(part)) counts[k] = (counts[k] ?? 0) + v * n
    }
    if (close) throw new Error(`missing ")" in ${s}`)
    return counts
  }
  if (!s) throw new Error('empty formula')
  return group(false)
}

/** Formula with Unicode subscripts for display: "Ca(OH)2" → "Ca(OH)₂". */
export function prettyFormula(formula) {
  return formula.replace(/[0-9]/g, (d) => SUB[d])
}

export const sameCounts = (a, b) => {
  const ka = Object.keys(a).filter((k) => a[k])
  const kb = Object.keys(b).filter((k) => b[k])
  return ka.length === kb.length && ka.every((k) => a[k] === b[k])
}

/** Summed atom counts of one equation side `[[coef, substanceId]]`; `formulaOf(id)` is injected. */
export function atomCounts(side, formulaOf) {
  const out = {}
  for (const [coef, id] of side) {
    for (const [k, v] of Object.entries(parseFormula(formulaOf(id)))) out[k] = (out[k] ?? 0) + coef * v
  }
  return out
}

/** Per element `{ symbol, left, right }` for an equation with the given coefficients. */
export function elementBalance(equation, formulaOf, coefs = null) {
  const sides = withCoefs(equation, coefs)
  const l = atomCounts(sides.left, formulaOf)
  const r = atomCounts(sides.right, formulaOf)
  const syms = [...new Set([...Object.keys(l), ...Object.keys(r)])]
  return syms.map((symbol) => ({ symbol, left: l[symbol] ?? 0, right: r[symbol] ?? 0 }))
}

/** True when both sides have the same atoms (coefficients default to the equation's own). */
export function isBalanced(equation, formulaOf, coefs = null) {
  return elementBalance(equation, formulaOf, coefs).every((e) => e.left === e.right)
}

/** Equation sides with the coefficients replaced (`coefs` = left coefficients, then right). */
export function withCoefs(equation, coefs) {
  if (!coefs) return equation
  const n = equation.left.length
  return {
    left: equation.left.map(([, id], i) => [coefs[i], id]),
    right: equation.right.map(([, id], i) => [coefs[n + i], id]),
  }
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a)
/** True when the coefficients are whole numbers ≥ 1 without a common divisor. */
export function smallestCoefs(equation) {
  const all = [...equation.left, ...equation.right].map(([c]) => c)
  return all.every((c) => Number.isInteger(c) && c >= 1) && all.reduce(gcd) === 1
}

// ---------- molecules: { atoms: [symbol], bonds: [[i, j, order]] } ----------

/** Hill-order formula of a molecule (C, H, then alphabetical; without C alphabetical). */
export function moleculeFormula(mol) {
  const counts = {}
  for (const a of mol.atoms) counts[a] = (counts[a] ?? 0) + 1
  const keys = Object.keys(counts).sort()
  const order = counts.C ? ['C', ...(counts.H ? ['H'] : []), ...keys.filter((k) => k !== 'C' && k !== 'H')] : keys
  return order.map((k) => k + (counts[k] > 1 ? counts[k] : '')).join('')
}

/** Remaining bonds per atom: valence minus bond orders. `valenceOf(symbol)` is injected. */
export function freeValences(mol, valenceOf) {
  const used = mol.atoms.map(() => 0)
  for (const [i, j, o] of mol.bonds) { used[i] += o; used[j] += o }
  return mol.atoms.map((a, i) => valenceOf(a) - used[i])
}

function connected(mol) {
  if (!mol.atoms.length) return false
  const adj = mol.atoms.map(() => [])
  for (const [i, j] of mol.bonds) { adj[i].push(j); adj[j].push(i) }
  const seen = new Set([0])
  const stack = [0]
  while (stack.length) for (const n of adj[stack.pop()]) if (!seen.has(n)) { seen.add(n); stack.push(n) }
  return seen.size === mol.atoms.length
}

/** A finished molecule: at least one atom, all in one piece, every valence filled exactly. */
export function isComplete(mol, valenceOf) {
  return connected(mol) && freeValences(mol, valenceOf).every((v) => v === 0)
}

/** Labels refined by neighbourhood (Weisfeiler–Lehman) – equal molecules get equal label multisets. */
function refine(mol, rounds) {
  const adj = mol.atoms.map(() => [])
  for (const [i, j, o] of mol.bonds) { adj[i].push([j, o]); adj[j].push([i, o]) }
  let labels = mol.atoms.slice()
  for (let r = 0; r < rounds; r++) {
    labels = labels.map((l, i) => `${l}(${adj[i].map(([j, o]) => `${o}${labels[j]}`).sort().join(',')})`)
  }
  return { labels, adj }
}

/** True when both molecules are the same compound (same atoms connected the same way; drawing order irrelevant). */
export function sameMolecule(a, b) {
  if (a.atoms.length !== b.atoms.length || a.bonds.length !== b.bonds.length) return false
  const n = a.atoms.length
  const ra = refine(a, 2)
  const rb = refine(b, 2)
  if ([...ra.labels].sort().join('|') !== [...rb.labels].sort().join('|')) return false
  // Backtracking match within equal labels (molecules here have ≤ 12 atoms).
  const bondA = new Map(a.bonds.flatMap(([i, j, o]) => [[`${i}-${j}`, o], [`${j}-${i}`, o]]))
  const bondB = new Map(b.bonds.flatMap(([i, j, o]) => [[`${i}-${j}`, o], [`${j}-${i}`, o]]))
  const map = new Array(n).fill(-1)
  const used = new Array(n).fill(false)
  const assign = (i) => {
    if (i === n) return true
    for (let j = 0; j < n; j++) {
      if (used[j] || ra.labels[i] !== rb.labels[j]) continue
      let ok = true
      for (let k = 0; k < i && ok; k++) ok = (bondA.get(`${i}-${k}`) ?? 0) === (bondB.get(`${j}-${map[k]}`) ?? 0)
      if (!ok) continue
      map[i] = j; used[j] = true
      if (assign(i + 1)) return true
      used[j] = false
    }
    return false
  }
  return assign(0)
}

// ---------- reactions ----------

export const CONDITIONS = ['heat', 'stir', 'catalyst', 'light', 'current']
const HEAT = { low: 1, high: 2 }

/** Conditions of `needed` that `given` does not meet (heat `high` also meets `low`). */
export function missingConditions(needed, given) {
  const out = []
  for (const k of CONDITIONS) {
    const n = needed[k]
    if (n == null || n === false) continue
    if (k === 'heat' ? (HEAT[given.heat] ?? 0) < HEAT[n] : k === 'catalyst' ? given.catalyst !== n : !given[k]) out.push(k)
  }
  return out
}

const specificity = (r) => r.reactants.length * 10 + Object.values(r.conditions).filter((v) => v != null && v !== false).length

/**
 * What happens when `contents` (substance ids) meet `given` conditions
 * ({ heat: 'low'|'high', stir, catalyst: substanceId, light, current }).
 * Returns `{ reaction }` (most specific match: most reactants, then most
 * conditions, then data order) or `{ none: text, missing? }` with the first
 * fitting hint of `data.noReaction`. `data` = { reactions, noReaction, substances, elements }.
 */
export function react(contents, given, data) {
  const have = new Set(contents)
  const candidates = data.reactions.filter((r) => r.reactants.every((id) => have.has(id)))
  const ready = candidates.filter((r) => !missingConditions(r.conditions, given).length)
  if (ready.length) {
    const best = ready.reduce((a, b) => (specificity(b) > specificity(a) ? b : a))
    return { reaction: best }
  }
  const missing = [...new Set(candidates.flatMap((r) => missingConditions(r.conditions, given)))]
  return { none: noReactionText(contents, missing, data), missing }
}

function noReactionText(contents, missing, data) {
  const subs = new Map(data.substances.map((s) => [s.id, s]))
  const cats = new Map(data.elements.map((e) => [e.symbol, e.category]))
  const onlyCategory = (cat) => contents.some((id) => {
    const f = subs.get(id)?.formula
    return f && Object.keys(parseFormula(f)).every((sym) => cats.get(sym) === cat)
  })
  for (const rule of data.noReaction) {
    const w = rule.when
    if (w.anyOf && !w.anyOf.some((id) => contents.includes(id))) continue
    if (w.elementCategory && !onlyCategory(w.elementCategory)) continue
    if (w.missing && !missing.includes(w.missing)) continue
    return rule.text
  }
  return ''
}

/** Equation as text with pretty formulas: "2 H₂ + O₂ → 2 H₂O". */
export function equationText(equation, formulaOf, coefs = null) {
  const sides = withCoefs(equation, coefs)
  const side = (s) => s.map(([c, id]) => `${c === 1 ? '' : c + ' '}${prettyFormula(formulaOf(id))}`).join(' + ')
  return `${side(sides.left)} → ${side(sides.right)}`
}
