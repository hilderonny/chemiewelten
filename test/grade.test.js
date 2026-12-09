import { describe, it, expect } from 'vitest'
import { grade, solutionText } from '../src/lib/grade.js'
import { EXERCISE_TYPES } from '../src/content/schema.js'

const samples = {
  choice: { type: 'choice', options: ['a', 'b'], answer: 1 },
  multi: { type: 'multi', options: ['a', 'b', 'c'], answers: [0, 2] },
  truefalse: { type: 'truefalse', answer: false },
  gap: { type: 'gap', text: '___ und ___', answers: ['Hund', 'Katze'], distractors: [] },
  order: { type: 'order', items: ['1', '2', '3'] },
  match: { type: 'match', pairs: [{ left: 'a', right: 'x' }, { left: 'b', right: 'y' }] },
  input: { type: 'input', answers: ['Browser', 'Webbrowser'] },
}
const right = {
  choice: 1, multi: [2, 0], truefalse: false, gap: ['hund', ' Katze '],
  order: ['1', '2', '3'], match: ['x', 'y'], input: '  webBROWSER ',
}
const wrong = {
  choice: 0, multi: [0], truefalse: true, gap: ['Katze', 'Hund'],
  order: ['2', '1', '3'], match: ['y', 'x'], input: 'Brauser',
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
