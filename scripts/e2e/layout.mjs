// Places a molecule on the builder grid (5×5, neighbour bonds only) so that the
// game's auto-docking creates exactly the molecule's bonds: bonded atoms are
// orthogonal neighbours; atoms that are not bonded touch only when one of them
// is already complete (it has no free bond left to dock). Pure; used by
// the browser test (scripts/e2e/play-lessons.mjs) and by test/e2e-layout.test.js.

export const GRID = 5

/**
 * `{ atoms: [{ sym, x, y }], raise: [[i, j, extra]] }` in placement order
 * (every atom after the first touches its already placed parent), or null when
 * the molecule does not fit. `raise` lists bonds above single order (indices
 * into the returned `atoms`, `extra` = order − 1).
 */
export function layoutMolecule(mol, size = GRID) {
  const n = mol.atoms.length
  const adj = mol.atoms.map(() => [])
  for (const [i, j] of mol.bonds) { adj[i].push(j); adj[j].push(i) }
  const bonded = (i, j) => adj[i].includes(j)
  // root: the atom with most neighbours, then breadth-first order
  const root = adj.reduce((best, a, i) => (a.length > adj[best].length ? i : best), 0)
  const order = [root]
  const parent = { [root]: -1 }
  for (let k = 0; k < order.length; k++) for (const j of adj[order[k]]) if (!(j in parent)) { parent[j] = order[k]; order.push(j) }
  if (order.length !== n) return null // not connected

  const cell = new Array(n).fill(null)
  const used = new Map() // "x,y" -> atom index
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const free = (x, y) => x >= 0 && y >= 0 && x < size && y < size && !used.has(`${x},${y}`)
  // The game docks a new atom to every neighbour that still has a free bond.
  // An unbonded neighbour is safe only when it is already complete: all its
  // partners placed and no double/triple bond still to be raised.
  const multi = new Set(mol.bonds.filter(([, , o]) => o > 1).flatMap(([i, j]) => [i, j]))
  const complete = (j) => !multi.has(j) && adj[j].every((k) => cell[k])
  const okAt = (i, x, y) => DIRS.every(([dx, dy]) => {
    const j = used.get(`${x + dx},${y + dy}`)
    return j === undefined || bonded(i, j) || complete(j)
  })
  const place = (k) => {
    if (k === n) return true
    const i = order[k]
    const options = k === 0
      ? [[Math.floor(size / 2), Math.floor(size / 2)], ...Array.from({ length: size * size }, (_, c) => [c % size, Math.floor(c / size)])]
      : DIRS.map(([dx, dy]) => [cell[parent[i]][0] + dx, cell[parent[i]][1] + dy])
    for (const [x, y] of options) {
      if (!free(x, y) || !okAt(i, x, y)) continue
      cell[i] = [x, y]; used.set(`${x},${y}`, i)
      if (place(k + 1)) return true
      used.delete(`${x},${y}`); cell[i] = null
    }
    return false
  }
  if (!place(0)) return null

  const pos = new Map(order.map((i, k) => [i, k]))
  return {
    atoms: order.map((i) => ({ sym: mol.atoms[i], x: cell[i][0], y: cell[i][1] })),
    raise: mol.bonds.filter(([, , o]) => o > 1).map(([i, j, o]) => [pos.get(i), pos.get(j), o - 1]),
  }
}

// Molecules for build targets given only as a formula when no substance in the
// data has that formula (add a substance instead where it makes sense).
export const FORMULA_MOLECULES = {
  C3H8: { atoms: ['C', 'C', 'C', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H'], bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]] },
  C2H4: { atoms: ['C', 'C', 'H', 'H', 'H', 'H'], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
}

/**
 * The molecule a build exercise expects: its target substance, else the first
 * `accept`, else a data substance with the target formula, else FORMULA_MOLECULES.
 * `substances` = substances.json; `sameFormula(mol, formula)` injected.
 */
export function targetMolecule(ex, substances, sameFormula) {
  const byId = (id) => substances.find((s) => s.id === id)?.molecule
  if (ex.target.substance) return byId(ex.target.substance)
  if (ex.accept?.length) return byId(ex.accept[0])
  const s = substances.find((x) => x.molecule && sameFormula(x.molecule, ex.target.formula))
  return s?.molecule ?? FORMULA_MOLECULES[ex.target.formula] ?? null
}
