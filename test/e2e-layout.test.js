// Every build exercise must fit the 5×5 builder grid (and the browser test
// can only solve what has a layout).
import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { layoutMolecule, targetMolecule } from '../scripts/e2e/layout.mjs'
import { substances } from '../src/content/chem/index.js'
import { parseFormula, sameCounts, moleculeFormula } from '../src/lib/chem.js'

const sameFormula = (mol, f) => sameCounts(parseFormula(moleculeFormula(mol)), parseFormula(f))
const dir = new URL('../src/content/areas/', import.meta.url)
const builds = readdirSync(dir).filter((a) => existsSync(new URL(`${a}/lessons/`, dir))).flatMap((a) => readdirSync(new URL(`${a}/lessons/`, dir)).flatMap((f) =>
  JSON.parse(readFileSync(new URL(`${a}/lessons/${f}`, dir), 'utf8')).steps.filter((s) => s.type === 'build').map((s) => ({ where: `${a}/${f} ${s.id}`, s }))))

describe('builder layouts', () => {
  it('places bonded atoms next to each other and unbonded ones apart', () => {
    const water = substances.find((s) => s.id === 'wasser').molecule
    const lay = layoutMolecule(water)
    const [o, h1, h2] = lay.atoms
    const touch = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1
    expect(o.sym).toBe('O')
    expect(touch(o, h1) && touch(o, h2) && !touch(h1, h2)).toBe(true)
    expect(layoutMolecule(substances.find((s) => s.id === 'stickstoff').molecule).raise).toEqual([[0, 1, 2]])
  })
  it('every build exercise has a molecule that fits the 5×5 grid', () => {
    expect(builds.length).toBeGreaterThan(0)
    for (const { where, s } of builds) {
      const mol = targetMolecule(s, substances, sameFormula)
      expect(mol, `${where}: no molecule for the target`).toBeTruthy()
      expect(layoutMolecule(mol), `${where}: does not fit the grid`).toBeTruthy()
    }
  })
})
