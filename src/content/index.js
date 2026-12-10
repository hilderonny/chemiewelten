// Loads the area index, areas and lessons from src/content/areas/<area>/.
// Lessons are lazy-loaded (code splitting per lesson file).
import { AreaIndex, Area, Lesson, LAB_TOOLS } from './schema.js'
import { lessonSubstances } from './chem-checks.js'
import { reactions } from './chem/index.js'
import indexData from './areas.json'

const areaFiles = import.meta.glob('./areas/*/area.json', { eager: true, import: 'default' })
const lessonFiles = import.meta.glob('./areas/*/lessons/*.json', { import: 'default' })
// Only the titles are bundled eagerly (for the map); the lessons stay lazy.
const lessonTitles = import.meta.glob('./areas/*/lessons/*.json', { eager: true, import: 'title', query: '?title' })
const lessonLabSteps = import.meta.glob('./areas/*/lessons/*.json', { eager: true, import: 'steps', query: '?lab' })

const index = AreaIndex.parse(indexData)

/** Default theme of the game (areas may override single fields). */
export const defaultTheme = index.theme

const areaById = Object.fromEntries(
  Object.entries(areaFiles).map(([path, data]) => [path.split('/')[2], Area.parse(data)]),
)

/** Areas in display order (only those whose folder exists). */
export const areas = index.areas.map((id) => areaById[id]).filter(Boolean)

export function getArea(id) {
  return areaById[id]
}

/** Default theme with the area's overrides applied field by field. */
export function areaTheme(area) {
  return { ...defaultTheme, ...area?.theme }
}

/** Props for `PixelBadge` of an area: theme, tier (1-based position) and symbol. */
export function badgeOf(area) {
  return { theme: areaTheme(area), tier: index.areas.indexOf(area.id) + 1, icon: area.badgeIcon ?? null }
}

const lessonPath = (areaId, lessonId) => `./areas/${areaId}/lessons/${lessonId}.json`

export function hasLesson(areaId, lessonId) {
  return lessonPath(areaId, lessonId) in lessonFiles
}

/** Ids of all lesson files of an area (listed in area.json or not). */
export function lessonFileIds(areaId) {
  const prefix = `./areas/${areaId}/lessons/`
  return Object.keys(lessonFiles).filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length, -5))
}

export function lessonTitle(areaId, lessonId) {
  return lessonTitles[lessonPath(areaId, lessonId)] ?? lessonId
}

export async function loadLesson(areaId, lessonId) {
  const loader = lessonFiles[lessonPath(areaId, lessonId)]
  if (!loader) throw new Error(`Lesson not found: ${areaId}/${lessonId}`)
  return Lesson.parse(await loader())
}

/** Display name of an area id. */
export function areaLabel(id) {
  return getArea(id)?.title ?? id
}

/**
 * Lab data of a lesson without loading it: `substances` it uses (lab shelves,
 * build targets, balance reactions) and lab `tools` its coach steps introduce.
 */
export function lessonLab(areaId, lessonId) {
  const steps = lessonLabSteps[lessonPath(areaId, lessonId)] ?? []
  const targets = new Set(steps.flatMap((s) => (s.coach ?? []).map((c) => c.target)))
  return { substances: lessonSubstances({ steps }, reactions), tools: LAB_TOOLS.filter((t) => targets.has(t)) }
}
