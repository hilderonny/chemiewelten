// Pure content checks beyond the schema. Used by scripts/lib/check-content.mjs
// (validate + tests) and by the dev review page. No Node APIs here.

export function checkExercise(ex) {
  const problems = []
  if (ex.type === 'choice' && ex.answer >= ex.options.length) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'multi' && ex.answers.some((i) => i >= ex.options.length)) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'gap' && ex.text.split('___').length - 1 !== ex.answers.length) problems.push(`${ex.id}: placeholder count != answers`)
  if (ex.type === 'order' && new Set(ex.items).size !== ex.items.length) problems.push(`${ex.id}: duplicate order items`)
  if (ex.type === 'match' && new Set(ex.pairs.map((p) => p.right)).size !== ex.pairs.length) problems.push(`${ex.id}: duplicate match targets`)
  return problems
}

export const MAX_EXERCISES_IN_A_ROW = 4
export const MAX_LEARN_TEXT = 600

// Rules for a whole lesson: teach before testing, enough exercises, valid exercises.
export function checkLesson(lesson) {
  const problems = []
  const ids = lesson.steps.map((s) => s.id)
  if (new Set(ids).size !== ids.length) problems.push('duplicate step ids')
  if (lesson.steps[0]?.type !== 'learn') problems.push('first step must be a learn card')
  const exercises = lesson.steps.filter((s) => s.type !== 'learn')
  if (exercises.length < 4) problems.push('needs at least 4 exercises')
  if (lesson.steps.length - exercises.length < 2) problems.push('needs at least 2 learn cards')
  let run = 0
  for (const s of lesson.steps) {
    run = s.type === 'learn' ? 0 : run + 1
    if (run === MAX_EXERCISES_IN_A_ROW + 1) problems.push(`${s.id}: more than ${MAX_EXERCISES_IN_A_ROW} exercises without a learn card in between`)
    if (s.type === 'learn' && s.text.length > MAX_LEARN_TEXT) problems.push(`${s.id}: learn text longer than ${MAX_LEARN_TEXT} characters`)
  }
  if (lesson.steps.at(-1)?.type === 'learn') problems.push('last step must be an exercise')
  for (const ex of exercises) problems.push(...checkExercise(ex))
  return problems
}

const isSubsequence = (sub, seq) => {
  let i = 0
  for (const x of seq) if (x === sub[i]) i++
  return i === sub.length
}

// Consistency between area.json, outline.json and the existing lesson files.
// `lessonFileIds`: ids of all files in the area's lessons/.
export function checkOutline(area, outline, lessonFileIds) {
  const problems = []
  if (outline.areaId !== area.id) problems.push(`outline areaId "${outline.areaId}" must be "${area.id}"`)

  const outlineLessons = outline.lessons.map((l) => l.id)
  if (new Set(outlineLessons).size !== outlineLessons.length) problems.push('duplicate lesson ids in outline')
  if (!isSubsequence(area.lessons, outlineLessons)) {
    problems.push('area lessons must follow the outline order (and only contain outline lessons)')
  }
  const known = new Set(outlineLessons)
  for (const id of lessonFileIds) if (!known.has(id)) problems.push(`lesson file ${id}.json has no outline entry`)
  return problems
}

// Unlock references between areas. `areas`: [{ ref: areaId, unlock }].
// Problems: unknown refs, self references, cycles.
export function checkAreaGraph(areas) {
  const problems = []
  const deps = new Map(areas.map((a) => [a.ref, a.unlock?.after ?? []]))
  for (const [ref, after] of deps) {
    for (const d of after) {
      if (d === ref) problems.push(`${ref}: unlock.after references itself`)
      else if (!deps.has(d)) problems.push(`${ref}: unlock.after references unknown area "${d}"`)
    }
  }
  const state = new Map() // ref -> 'visiting' | 'done'
  const visit = (ref, path) => {
    if (state.get(ref) === 'done' || !deps.has(ref)) return
    if (state.get(ref) === 'visiting') { problems.push(`unlock cycle: ${[...path, ref].join(' → ')}`); return }
    state.set(ref, 'visiting')
    for (const d of deps.get(ref)) if (d !== ref) visit(d, [...path, ref])
    state.set(ref, 'done')
  }
  for (const ref of deps.keys()) visit(ref, [])
  return problems
}
