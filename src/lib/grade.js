// Grades a user response against an exercise. Response shapes:
// choice: index | multi: index[] | truefalse: boolean | gap: string[]
// order: string[] | match: string[] (right side per left item) | input: string

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ')
const sameList = (a, b) => a.length === b.length && a.every((x, i) => norm(x) === norm(b[i]))

export function grade(ex, r) {
  switch (ex.type) {
    case 'choice': return r === ex.answer
    case 'multi': return [...r].sort().join() === [...ex.answers].sort().join()
    case 'truefalse': return r === ex.answer
    case 'gap': return sameList(r, ex.answers)
    case 'order': return sameList(r, ex.items)
    case 'match': return sameList(r, ex.pairs.map((p) => p.right))
    case 'input': return ex.answers.some((a) => norm(a) === norm(r))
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
  }
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
