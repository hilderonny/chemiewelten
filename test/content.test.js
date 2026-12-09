// Guards for content and for "add one thing, update all places" rules.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkContent } from '../scripts/lib/check-content.mjs'
import { EXERCISE_TYPES, Exercise } from '../src/content/schema.js'
import { achievements, CATEGORIES, STATS, STAT_UNITS } from '../src/content/achievements.js'
import { getSprite } from '../src/pixel/sprites/index.js'
import { NAV_ITEMS, isNavActive, learnPathOf, navTarget } from '../src/nav.js'
import { existsSync } from 'node:fs'
import { areas, lessonTitle, loadLesson } from '../src/content/index.js'
import indexData from '../src/content/areas.json'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('content', () => {
  it('all areas and lessons are valid', async () => {
    const { problems } = await checkContent()
    expect(problems).toEqual([])
  })

  it('lesson titles for the map are bundled without loading the lesson', async () => {
    const a = areas.find((x) => x.lessons.length)
    const id = a.lessons[0]
    expect(lessonTitle(a.id, id)).toBe((await loadLesson(a.id, id)).title)
  })

  it('areas.json lists only loadable areas', () => {
    expect(areas.map((a) => a.id)).toEqual(indexData.areas)
  })
})

describe('exercise types are wired everywhere', () => {
  const view = src('src/components/exercises/ExerciseView.vue')
  const grader = src('src/lib/grade.js')
  for (const type of EXERCISE_TYPES) {
    it(`${type} is rendered by ExerciseView and graded by grade.js`, () => {
      expect(view).toContain(`ex.type === '${type}'`)
      expect(grader).toContain(`case '${type}'`)
    })
  }
})

describe('code in exercises', () => {
  const minimal = {
    choice: { prompt: 'p', options: ['a', 'b'], answer: 0 },
    multi: { prompt: 'p', options: ['a', 'b', 'c'], answers: [0] },
    truefalse: { statement: 's', answer: true },
    gap: { prompt: 'p', text: '___', answers: ['a'], distractors: [] },
    order: { prompt: 'p', items: ['a', 'b', 'c'] },
    match: { prompt: 'p', pairs: [{ left: 'a', right: '1' }, { left: 'b', right: '2' }, { left: 'c', right: '3' }] },
    input: { prompt: 'p', answers: ['a'] },
    build: { prompt: 'p', elements: ['H'], target: { formula: 'H2' } },
    lab: { prompt: 'p', shelf: ['wasser'], tools: [], goal: { reaction: ['wasser-elektrolyse'] } },
    balance: { prompt: 'p', reaction: 'knallgas' },
  }
  it('has a minimal sample for every type', () => {
    expect(Object.keys(minimal).sort()).toEqual([...EXERCISE_TYPES].sort())
  })
  for (const type of EXERCISE_TYPES) {
    it(`${type} accepts optional code and format`, () => {
      const ex = { id: 'e1', explanation: 'x', type, ...minimal[type] }
      expect(Exercise.safeParse(ex).success).toBe(true)
      expect(Exercise.safeParse({ ...ex, code: 'print(1)', format: 'code' }).success).toBe(true)
      expect(Exercise.safeParse({ ...ex, format: 'bold' }).success).toBe(false)
    })
  }
  it('ExerciseView renders code and handles format', () => {
    const view = src('src/components/exercises/ExerciseView.vue')
    expect(view).toMatch(/v-if="ex\.code"[^>]*>\s*<code>\{\{ ex\.code \}\}<\/code>/)
    expect(view).toContain("ex.format === 'code'")
  })
})

describe('learn cards', () => {
  it('are played by LessonView and shown by the review page', () => {
    expect(src('src/views/LessonView.vue')).toContain("current?.type === 'learn'")
    expect(src('src/views/LessonView.vue')).toContain('<LearnCard')
    expect(src('src/views/ReviewView.vue')).toContain('<LearnCard')
  })
  it('are not counted as exercises', async () => {
    const { exercisesOf } = await import('../src/content/schema.js')
    expect(exercisesOf({ steps: [{ type: 'learn' }, { type: 'choice' }] })).toHaveLength(1)
  })
  it('LearnCard renders content without v-html', () => {
    expect(src('src/components/LearnCard.vue')).not.toContain('v-html')
  })
})

describe('inline code', () => {
  it('InlineText renders backticks as text nodes only', () => {
    expect(src('src/components/InlineText.vue')).not.toContain('v-html')
  })
  it('is used for prompts, statements, options, intro, solution and explanation', () => {
    const view = src('src/components/exercises/ExerciseView.vue')
    expect(view).toMatch(/class="prompt"><InlineText/)
    expect(view).toMatch(/class="statement"><InlineText/)
    expect(view.match(/<InlineText v-if="ex.format !== 'code'" :text="o"/g)).toHaveLength(2)
    const lesson = src('src/views/LessonView.vue')
    for (const f of ['lesson.intro', 'feedback.solution', 'feedback.explanation']) expect(lesson).toContain(`:text="${f}"`)
  })
})

describe('review page', () => {
  it('route is registered only on the dev server', () => {
    const main = src('src/main.js')
    expect(main).toMatch(/if \(import\.meta\.env\.DEV\) \{\s*router\.addRoute\(\{ path: '\/review'/)
    expect(main.match(/ReviewView/g)).toHaveLength(1)
  })
})

describe('achievements', () => {
  it('have unique ids, a known category, stat and a positive goal', () => {
    expect(new Set(achievements.map((a) => a.id)).size).toBe(achievements.length)
    for (const a of achievements) {
      expect(Object.keys(CATEGORIES)).toContain(a.category)
      expect(STATS).toContain(a.stat)
      expect(Number.isInteger(a.goal) && a.goal > 0, a.id).toBe(true)
      expect(a.title && a.description).toBeTruthy()
    }
  })
  it('every category has an icon (and its grey variant), every stat a unit', () => {
    for (const c of Object.values(CATEGORIES)) {
      expect(getSprite(c.sprite)).toBeTruthy()
      expect(getSprite(`${c.sprite}-grey`)).toBeTruthy()
    }
    for (const s of STATS) expect(STAT_UNITS[s]).toBeTruthy()
  })
  it('the reward dialog is wired into the lesson result and the app fallback', () => {
    expect(src('src/views/LessonView.vue')).toMatch(/<RewardDialog/)
    expect(src('src/App.vue')).toMatch(/<RewardDialog/)
  })
})

describe('bottom navigation', () => {
  it('has exactly the five planned entries', () => {
    expect(NAV_ITEMS.map((n) => [n.path, n.label])).toEqual([
      ['/', 'Lernen'], ['/lab', 'Labor'], ['/elements', 'Elemente'], ['/book', 'Buch'], ['/me', 'Ich'],
    ])
  })
  it('every entry has a unique path, a label, an existing icon and view', () => {
    expect(new Set(NAV_ITEMS.map((n) => n.path)).size).toBe(NAV_ITEMS.length)
    for (const n of NAV_ITEMS) {
      expect(n.label, n.path).toBeTruthy()
      expect(getSprite(n.icon), n.icon).toBeTruthy()
      expect(existsSync(new URL(`../src/views/${n.view}.vue`, import.meta.url)), n.view).toBe(true)
      expect(src('src/nav.js')).toContain(`import('./views/${n.view}.vue')`)
    }
  })
  it('„Lernen“ stays active on area pages, others only on their own page', () => {
    const learn = NAV_ITEMS[0]
    const me = NAV_ITEMS.at(-1)
    expect(isNavActive(learn, '/area/labor')).toBe(true)
    expect(isNavActive(learn, '/me')).toBe(false)
    expect(isNavActive(me, '/me')).toBe(true)
    expect(isNavActive(me, '/')).toBe(false)
  })
  it('„Lernen“ returns to the last area page, re-tap goes to the overview', () => {
    const learn = NAV_ITEMS[0]
    const me = NAV_ITEMS.at(-1)
    expect(learnPathOf('/area/labor/lesson/l1')).toBe('/area/labor')
    expect(learnPathOf('/area/labor')).toBe('/area/labor')
    expect(learnPathOf('/')).toBe('/')
    expect(learnPathOf('/me')).toBe(null)
    expect(navTarget(learn, '/me', '/area/labor')).toBe('/area/labor')
    expect(navTarget(learn, '/area/labor', '/area/labor')).toBe('/')
    expect(navTarget(me, '/lab', '/area/labor')).toBe('/me')
    expect(src('src/main.js')).toContain('rememberLearnPath(to.path)')
  })
  it('icons are static (no animation in the navigation)', () => {
    expect(src('src/components/BottomNav.vue')).toMatch(/<PixelSprite :sprite="it\.icon"[^>]*:animate="false"/)
  })
  it('is wired into the app (hidden in lessons) and routes come from it', () => {
    expect(src('src/App.vue')).toMatch(/<BottomNav v-if="!inLesson"/)
    expect(src('src/main.js')).toContain('NAV_ITEMS.map')
  })
})
