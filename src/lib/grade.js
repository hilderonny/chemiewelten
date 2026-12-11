// Grades a user response against an exercise. Response shapes:
// choice: index | multi: index[] | truefalse: boolean | gap: string[]
// order: string[] | match: string[] (right side per left item) | input: string
// build: molecule { atoms, bonds } | lab: { reactions: [id], option?: index } | balance: coefficient[] (left, then right)
import { getSubstance, getReaction, getElement, formulaOf, valenceOf } from '../content/chem/index.js'
import { isComplete, moleculeFormula, parseFormula, sameCounts, sameMolecule, prettyFormula, equationText } from './chem.js'

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ')
const sameList = (a, b) => a.length === b.length && a.every((x, i) => norm(x) === norm(b[i]))

export function grade(ex, r) {
  switch (ex.type) {
    case 'choice': return r === ex.answer
    case 'multi': return [...r].sort().join() === [...ex.answers].sort().join()
    case 'truefalse': return r === ex.answer
    case 'gap': return ex.anyOrder ? sameList([...r].map(norm).sort(), [...ex.answers].map(norm).sort()) : sameList(r, ex.answers)
    case 'order': return sameList(r, ex.items)
    case 'match': return sameList(r, ex.pairs.map((p) => p.right))
    case 'input': return ex.answers.some((a) => norm(a) === norm(r))
    case 'build': return gradeBuild(ex, r)
    case 'lab': return ex.goal.question ? r?.option === ex.goal.question.answer : !!r?.reactions?.some((id) => ex.goal.reaction.includes(id))
    case 'balance': {
      const eq = getReaction(ex.reaction).equation
      const want = [...eq.left, ...eq.right].map(([c]) => c)
      return Array.isArray(r) && r.length === want.length && r.every((c, i) => c === want[i])
    }
    default: return false
  }
}

export function solutionText(ex) {
  switch (ex.type) {
    case 'choice': return ex.options[ex.answer]
    case 'multi': return ex.answers.map((i) => ex.options[i]).join(', ')
    case 'truefalse': return ex.answer ? 'Richtig' : 'Falsch'
    case 'gap': return ex.answers.join(', ')
    case 'order': return ex.items.join(' → ')
    case 'match': return ex.pairs.map((p) => `${p.left} = ${p.right}`).join('; ')
    case 'input': return ex.answers[0]
    case 'build': {
      const s = ex.target.substance ? getSubstance(ex.target.substance) : null
      return s ? `${s.name} (${prettyFormula(s.formula)})` : prettyFormula(ex.target.formula)
    }
    case 'lab': return ex.goal.question ? ex.goal.question.options[ex.goal.question.answer] : ex.goal.reaction.map((id) => getReaction(id).name).join(' oder ')
    case 'balance': return equationText(getReaction(ex.reaction).equation, formulaOf)
  }
}

/** Target molecules of a build exercise (null: any isomer of the formula counts). */
function buildTargets(ex) {
  const ids = [...(ex.target.substance ? [ex.target.substance] : []), ...(ex.accept ?? [])]
  return ids.length ? ids.map((id) => getSubstance(id).molecule) : null
}

function gradeBuild(ex, mol) {
  if (!mol?.atoms?.length || mol.atoms.some((a) => !getElement(a)?.valence) || !isComplete(mol, valenceOf)) return false
  const targets = buildTargets(ex)
  if (targets) return targets.some((t) => sameMolecule(t, mol))
  return sameCounts(parseFormula(moleculeFormula(mol)), parseFormula(ex.target.formula))
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
