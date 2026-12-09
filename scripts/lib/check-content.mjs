// Content checks shared by `npm run validate` and the test suite.
// Returns a list of problems; empty list = all content valid.
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { AreaIndex, Area, Lesson, Outline } from '../../src/content/schema.js'
import { checkExercise, checkLesson, checkOutline, checkAreaGraph } from '../../src/content/checks.js'

export { checkExercise }
export const CONTENT_DIR = new URL('../../src/content/', import.meta.url).pathname

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'))
const subdirs = async (p) => existsSync(p)
  ? (await readdir(p, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)
  : []
const jsonIds = async (p) => existsSync(p)
  ? (await readdir(p)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
  : []

/** Checks `<root>/areas.json` and every `<root>/areas/<id>/`. */
export async function checkContent(root = CONTENT_DIR) {
  const problems = []
  const warnings = []
  const add = (where, msg) => problems.push(`${where}: ${msg}`)
  const graph = [] // { ref, unlock } of every valid area

  const indexPath = join(root, 'areas.json')
  if (!existsSync(indexPath)) { add(root, 'missing areas.json'); return { problems, warnings, areaIds: new Set() } }
  const idx = AreaIndex.safeParse(await readJson(indexPath))
  if (!idx.success) { add(indexPath, idx.error.message); return { problems, warnings, areaIds: new Set() } }
  const areaIds = new Set(idx.data.areas)

  const areasDir = join(root, 'areas')
  if (areaIds.size !== idx.data.areas.length) add(indexPath, 'duplicate area ids')
  for (const f of await subdirs(areasDir)) if (!areaIds.has(f)) add(indexPath, `area folder "${f}" is not listed in areas`)

  for (const areaId of idx.data.areas) {
    const areaDir = join(areasDir, areaId)
    const areaPath = join(areaDir, 'area.json')
    if (!existsSync(areaPath)) { add(indexPath, `listed area "${areaId}" has no ${join('areas', areaId, 'area.json')}`); continue }
    const a = Area.safeParse(await readJson(areaPath))
    if (!a.success) { add(areaPath, a.error.message); continue }
    if (a.data.id !== areaId) add(areaPath, `id "${a.data.id}" must match folder "${areaId}"`)
    graph.push({ ref: areaId, unlock: a.data.unlock })

    if (new Set(a.data.lessons).size !== a.data.lessons.length) add(areaPath, 'duplicate lesson ids')
    for (const id of a.data.lessons) {
      const p = join(areaDir, 'lessons', `${id}.json`)
      if (!existsSync(p)) { add(areaPath, `missing lesson file ${id}.json`); continue }
      const l = Lesson.safeParse(await readJson(p))
      if (!l.success) { add(p, l.error.message); continue }
      if (l.data.id !== id) add(p, `id "${l.data.id}" must match file name`)
      for (const msg of checkLesson(l.data)) add(p, msg)
    }

    const outlinePath = join(areaDir, 'outline.json')
    if (existsSync(outlinePath)) {
      const o = Outline.safeParse(await readJson(outlinePath))
      if (!o.success) { add(outlinePath, o.error.message); continue }
      const files = await jsonIds(join(areaDir, 'lessons'))
      for (const msg of checkOutline(a.data, o.data, files)) add(outlinePath, msg)
    } else {
      warnings.push(`${areaId}: no outline.json`)
    }
  }
  for (const msg of checkAreaGraph(graph)) add(root, msg)
  return { problems, warnings, areaIds }
}
