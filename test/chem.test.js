import { describe, it, expect } from 'vitest'
import {
  parseFormula, prettyFormula, atomCounts, isBalanced, elementBalance, moleculeFormula, freeValences,
  isComplete, sameMolecule, react, equationText, smallestCoefs,
} from '../src/lib/chem.js'
import { chemData, getSubstance, formulaOf, valenceOf } from '../src/content/chem/index.js'
import { checkChemData, checkTutorials, reachable } from '../src/content/chem-checks.js'

const mol = (id) => getSubstance(id).molecule

describe('formulas', () => {
  it('parses simple formulas and parentheses', () => {
    expect(parseFormula('H2O')).toEqual({ H: 2, O: 1 })
    expect(parseFormula('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(parseFormula('Pb(NO3)2')).toEqual({ Pb: 1, N: 2, O: 6 })
    expect(parseFormula('CH3COOH')).toEqual({ C: 2, H: 4, O: 2 })
  })
  it('rejects broken formulas', () => {
    expect(() => parseFormula('Ca(OH2')).toThrow()
    expect(() => parseFormula('h2o')).toThrow()
  })
  it('shows subscripts', () => {
    expect(prettyFormula('Ca(OH)2')).toBe('Ca(OH)₂')
  })
})

describe('equations', () => {
  const eq = { left: [[2, 'wasserstoff'], [1, 'sauerstoff']], right: [[2, 'wasser']] }
  it('counts atoms per side', () => {
    expect(atomCounts(eq.left, formulaOf)).toEqual({ H: 4, O: 2 })
  })
  it('checks the balance, also with other coefficients', () => {
    expect(isBalanced(eq, formulaOf)).toBe(true)
    expect(isBalanced(eq, formulaOf, [1, 1, 1])).toBe(false)
    expect(isBalanced(eq, formulaOf, [4, 2, 4])).toBe(true)
    expect(elementBalance(eq, formulaOf, [1, 1, 1])).toEqual([{ symbol: 'H', left: 2, right: 2 }, { symbol: 'O', left: 2, right: 1 }])
  })
  it('knows the smallest coefficients', () => {
    expect(smallestCoefs(eq)).toBe(true)
    expect(smallestCoefs({ left: [[4, 'wasserstoff'], [2, 'sauerstoff']], right: [[4, 'wasser']] })).toBe(false)
  })
  it('writes equations as text', () => {
    expect(equationText(eq, formulaOf)).toBe('2 H₂ + O₂ → 2 H₂O')
  })
})

describe('molecules', () => {
  it('formula in Hill order', () => {
    expect(moleculeFormula(mol('ethanol'))).toBe('C2H6O')
    expect(moleculeFormula(mol('wasser'))).toBe('H2O')
  })
  it('free valences and completeness', () => {
    const oh = { atoms: ['O', 'H'], bonds: [[0, 1, 1]] }
    expect(freeValences(oh, valenceOf)).toEqual([1, 0])
    expect(isComplete(oh, valenceOf)).toBe(false)
    expect(isComplete(mol('wasser'), valenceOf)).toBe(true)
    expect(isComplete({ atoms: ['H', 'H', 'H', 'H'], bonds: [[0, 1, 1], [2, 3, 1]] }, valenceOf)).toBe(false) // two pieces
  })
  it('isomers differ, atom order does not matter', () => {
    expect(sameMolecule(mol('ethanol'), mol('dimethylether'))).toBe(false)
    const shuffled = { atoms: ['H', 'O', 'C', 'H', 'H', 'C', 'H', 'H', 'H'], bonds: [[1, 0, 1], [2, 1, 1], [5, 2, 1], [2, 3, 1], [2, 4, 1], [5, 6, 1], [5, 7, 1], [5, 8, 1]] }
    expect(sameMolecule(mol('ethanol'), shuffled)).toBe(true)
    expect(sameMolecule(mol('kohlenstoffdioxid'), { atoms: ['O', 'C', 'O'], bonds: [[0, 1, 1], [1, 2, 3]] })).toBe(false)
  })
})

describe('react', () => {
  it('finds a reaction when reactants and conditions are there', () => {
    expect(react(['kupfer', 'sauerstoff'], { heat: 'high' }, chemData).reaction.id).toBe('kupfer-oxidiert')
  })
  it('high heat also meets low heat; extra substances do not hurt', () => {
    expect(react(['methan', 'sauerstoff', 'wasser'], { heat: 'high' }, chemData).reaction.id).toBe('methan-verbrennt')
  })
  it('says what is missing', () => {
    const r = react(['kupfer', 'sauerstoff'], { heat: 'low' }, chemData)
    expect(r.reaction).toBeUndefined()
    expect(r.missing).toEqual(['heat'])
    expect(r.none).toMatch(/Wärme/)
  })
  it('a catalyst must be the right one', () => {
    expect(react(['wasserstoffperoxid'], { catalyst: 'braunstein' }, chemData).reaction.id).toBe('wasserstoffperoxid-zerfall')
    expect(react(['wasserstoffperoxid'], { catalyst: 'kupfer' }, chemData).missing).toEqual(['catalyst'])
  })
  it('explains why nothing happens', () => {
    expect(react(['helium', 'wasser'], {}, chemData).none).toMatch(/Edelgase/)
    expect(react(['gold', 'salzsaeure'], { heat: 'high' }, chemData).none).toMatch(/Gold/)
    expect(react(['kupfer', 'kochsalz'], {}, chemData).none).toMatch(/Nichts passiert/)
  })
  it('prefers the most specific reaction', () => {
    expect(react(['natron', 'essig'], { heat: 'low' }, chemData).reaction.id).toBe('natron-essig')
  })
})

describe('chemistry data', () => {
  it('is consistent', () => {
    expect(checkChemData(chemData).problems).toEqual([])
  })
  it('the checker finds broken data', () => {
    const reactions = chemData.reactions.map((r) => (r.id === 'knallgas' ? { ...r, equation: { left: [[1, 'wasserstoff'], [1, 'sauerstoff']], right: [[1, 'wasser']] } } : r))
    const substances = chemData.substances.map((s) => (s.id === 'wasser' ? { ...s, molecule: { atoms: ['O', 'H'], bonds: [[0, 1, 1]] } } : s))
    const { problems } = checkChemData({ ...chemData, reactions, substances })
    expect(problems.some((p) => p.includes('knallgas: equation is not balanced'))).toBe(true)
    expect(problems.some((p) => p.includes('wasser: molecule'))).toBe(true)
  })
  it('covers every reaction kind and effect, with chains', () => {
    const kinds = new Set(chemData.reactions.map((r) => r.kind))
    expect(kinds.size).toBe(8)
    const effects = new Set(chemData.reactions.flatMap((r) => r.effects.map((e) => e.split(':')[0])))
    for (const e of ['bubbles', 'color', 'precipitate', 'flame', 'glow', 'smoke', 'warm', 'cold', 'spark']) expect(effects.has(e), e).toBe(true)
    const { reactions } = reachable(['kupfer', 'sauerstoff', 'schwefelsaeure', 'eisen'], ['heat'], chemData.reactions)
    for (const id of ['kupfer-oxidiert', 'kupferoxid-schwefelsaeure', 'kupfersulfat-eisen']) expect(reactions.has(id), id).toBe(true)
  })
})

describe('tutorial guard', () => {
  const lab = (id, coach) => ({ id, type: 'lab', shelf: ['wasser'], tools: ['heat'], ...(coach ? { coach } : {}) })
  const lesson = (...steps) => ({ steps })
  it('passes when every tool was introduced', () => {
    const coach = ['shelf', 'beaker', 'heat', 'check'].map((target) => ({ target, text: 't', until: 'tap' }))
    expect(checkTutorials([{ where: 'a/1', lesson: lesson(lab('e1', coach), lab('e2')) }])).toEqual([])
  })
  it('fails when a tool is used before its coach step', () => {
    const coach = ['shelf', 'beaker', 'check'].map((target) => ({ target, text: 't', until: 'tap' }))
    expect(checkTutorials([{ where: 'a/1', lesson: lesson(lab('e1', coach)) }])).toEqual(['a/1 e1: tool "heat" is used before a coach step introduces it'])
  })
})
