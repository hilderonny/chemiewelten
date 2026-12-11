import { describe, it, expect } from 'vitest'
import { grade, solutionText } from '../src/lib/grade.js'
import { EXERCISE_TYPES } from '../src/content/schema.js'
import { getSubstance } from '../src/content/chem/index.js'

const ethanol = getSubstance('ethanol').molecule
const ether = getSubstance('dimethylether').molecule

const samples = {
  choice: { type: 'choice', options: ['a', 'b'], answer: 1 },
  multi: { type: 'multi', options: ['a', 'b', 'c'], answers: [0, 2] },
  truefalse: { type: 'truefalse', answer: false },
  gap: { type: 'gap', text: '___ und ___', answers: ['Hund', 'Katze'], distractors: [] },
  order: { type: 'order', items: ['1', '2', '3'] },
  match: { type: 'match', pairs: [{ left: 'a', right: 'x' }, { left: 'b', right: 'y' }] },
  input: { type: 'input', answers: ['Browser', 'Webbrowser'] },
  build: { type: 'build', elements: ['O', 'H'], target: { substance: 'wasser' } },
  lab: { type: 'lab', shelf: ['kupfer', 'sauerstoff'], tools: ['heat'], goal: { reaction: ['kupfer-oxidiert'] } },
  balance: { type: 'balance', reaction: 'knallgas' },
}
const right = {
  choice: 1, multi: [2, 0], truefalse: false, gap: ['hund', ' Katze '],
  order: ['1', '2', '3'], match: ['x', 'y'], input: '  webBROWSER ',
  build: { atoms: ['H', 'O', 'H'], bonds: [[1, 0, 1], [1, 2, 1]] },
  lab: { reactions: ['kupfer-oxidiert'] }, balance: [2, 1, 2],
}
const wrong = {
  choice: 0, multi: [0], truefalse: true, gap: ['Katze', 'Hund'],
  order: ['2', '1', '3'], match: ['y', 'x'], input: 'Brauser',
  build: { atoms: ['O', 'H'], bonds: [[0, 1, 1]] },
  lab: { reactions: [] }, balance: [4, 2, 4],
}

describe('grade', () => {
  it('has a sample for every exercise type', () => {
    expect(Object.keys(samples).sort()).toEqual([...EXERCISE_TYPES].sort())
  })
  for (const type of Object.keys(samples)) {
    it(`${type}: accepts the right answer, rejects a wrong one`, () => {
      expect(grade(samples[type], right[type])).toBe(true)
      expect(grade(samples[type], wrong[type])).toBe(false)
    })
    it(`${type}: has a solution text`, () => {
      expect(solutionText(samples[type])).toBeTruthy()
    })
  }
})

describe('gap with anyOrder', () => {
  const ex = { type: 'gap', text: 'nicht ___ und nicht ___', answers: ['gegessen', 'getrunken'], distractors: [], anyOrder: true }
  it('accepts interchangeable answers in any order', () => {
    expect(grade(ex, ['getrunken', 'Gegessen'])).toBe(true)
    expect(grade(ex, ['gegessen', 'gegessen'])).toBe(false)
  })
  it('keeps the order without anyOrder', () => {
    expect(grade({ ...ex, anyOrder: undefined }, ['getrunken', 'gegessen'])).toBe(false)
  })
})

describe('interactive grading', () => {
  it('build: without accept every isomer with the formula counts', () => {
    const ex = { type: 'build', elements: ['C', 'H', 'O'], target: { formula: 'C2H6O' } }
    expect(grade(ex, ethanol)).toBe(true)
    expect(grade(ex, ether)).toBe(true)
  })
  it('build: accept limits to the listed isomer', () => {
    const ex = { type: 'build', elements: ['C', 'H', 'O'], target: { formula: 'C2H6O' }, accept: ['ethanol'] }
    expect(grade(ex, ethanol)).toBe(true)
    expect(grade(ex, ether)).toBe(false)
  })
  it('build: an unfinished molecule is wrong', () => {
    expect(grade(samples.build, { atoms: ['O', 'H', 'H'], bonds: [[0, 1, 1]] })).toBe(false)
  })
  it('balance: doubled coefficients are wrong', () => {
    expect(grade(samples.balance, [4, 2, 4])).toBe(false)
  })
  it('lab: question goal grades the chosen option', () => {
    const ex = { type: 'lab', shelf: ['wasser'], tools: [], goal: { question: { options: ['a', 'b'], answer: 1 } } }
    expect(grade(ex, { reactions: [], option: 1 })).toBe(true)
    expect(grade(ex, { reactions: [], option: 0 })).toBe(false)
  })
})
