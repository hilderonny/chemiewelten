// Area, outline and lesson rules of the content checker, run on fixture content.
import { describe, it, expect } from 'vitest'
import { cpSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkContent } from '../scripts/lib/check-content.mjs'

const OK = new URL('./fixtures/ok/', import.meta.url).pathname

// Copies the consistent fixture to a temp root and lets `mutate` break it.
function variant(mutate) {
  const root = mkdtempSync(join(tmpdir(), 'cw-'))
  cpSync(OK, root, { recursive: true })
  const file = (name) => join(root, name)
  const edit = (name, fn) => {
    const data = JSON.parse(readFileSync(file(name), 'utf8'))
    fn(data)
    writeFileSync(file(name), JSON.stringify(data))
  }
  mutate({ file, edit })
  return root
}
const problemsOf = async (root) => (await checkContent(root)).problems

describe('checkContent with areas and outline', () => {
  it('accepts consistent content', async () => {
    expect(await problemsOf(OK)).toEqual([])
  })

  it('rejects an area folder that is not listed in areas.json', async () => {
    const root = variant(({ edit }) => edit('areas.json', (w) => { w.areas = ['basics'] }))
    expect((await problemsOf(root)).join()).toMatch(/area folder "advanced" is not listed/)
  })

  it('rejects a listed area without folder', async () => {
    const root = variant(({ edit }) => edit('areas.json', (w) => { w.areas.push('expert') }))
    expect((await problemsOf(root)).join()).toMatch(/listed area "expert" has no/)
  })

  it('rejects an area id that differs from its folder', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.id = 'other' }))
    expect((await problemsOf(root)).join()).toMatch(/id "other" must match folder "basics"/)
  })

  it('rejects an outline area id that does not match the area', async () => {
    const root = variant(({ edit }) => edit('areas/basics/outline.json', (o) => { o.areaId = 'y' }))
    expect((await problemsOf(root)).join()).toMatch(/outline areaId "y" must be "basics"/)
  })

  it('rejects unlock refs to unknown areas and to itself', async () => {
    const root = variant(({ edit }) => edit('areas/advanced/area.json', (a) => { a.unlock.after = ['nope', 'advanced'] }))
    const p = (await problemsOf(root)).join()
    expect(p).toMatch(/unknown area "nope"/)
    expect(p).toMatch(/references itself/)
  })

  it('rejects an unlock cycle', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.unlock = { after: ['advanced'] } }))
    expect((await problemsOf(root)).join()).toMatch(/unlock cycle/)
  })

  it('rejects a lesson file without outline entry', async () => {
    const root = variant(({ file }) => writeFileSync(file('areas/basics/lessons/x.json'), readFileSync(file('areas/basics/lessons/a.json'))))
    expect((await problemsOf(root)).join()).toMatch(/x\.json has no outline entry/)
  })

  it('rejects a listed lesson without file', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.lessons = ['a', 'b', 'c'] }))
    expect((await problemsOf(root)).join()).toMatch(/missing lesson file b\.json/)
  })

  it('rejects lesson order that is not a subsequence of the outline', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.lessons = ['c', 'a'] }))
    expect((await problemsOf(root)).join()).toMatch(/must follow the outline order/)
  })

  it('rejects an invalid outline', async () => {
    const root = variant(({ edit }) => edit('areas/basics/outline.json', (o) => { delete o.lessons[0].goals }))
    expect((await problemsOf(root)).length).toBeGreaterThan(0)
  })

  it('rejects a content folder without areas.json', async () => {
    expect((await problemsOf(mkdtempSync(join(tmpdir(), 'cw-')))).join()).toMatch(/missing areas\.json/)
  })
})

describe('checkContent lesson steps', () => {
  const steps = (fn) => variant(({ edit }) => edit('areas/basics/lessons/a.json', (l) => fn(l.steps)))

  it('rejects a lesson that does not start with a learn card', async () => {
    const root = steps((s) => s.push(s.shift()))
    expect((await problemsOf(root)).join()).toMatch(/first step must be a learn card/)
  })

  it('rejects a lesson with fewer than 2 learn cards', async () => {
    const root = steps((s) => s.splice(s.findIndex((x) => x.id === 'l2'), 1))
    expect((await problemsOf(root)).join()).toMatch(/at least 2 learn cards/)
  })

  it('rejects too many exercises without a learn card', async () => {
    const root = steps((s) => {
      s.splice(s.findIndex((x) => x.id === 'l2'), 1)
      s.push({ id: 'l2', type: 'learn', text: 'x' }, { id: 'e9', type: 'truefalse', statement: 's', answer: true, explanation: 'x' })
      s.splice(4, 0, { id: 'e8', type: 'truefalse', statement: 's', answer: true, explanation: 'x' })
    })
    expect((await problemsOf(root)).join()).toMatch(/more than 4 exercises without a learn card/)
  })

  it('rejects a lesson ending with a learn card and duplicate step ids', async () => {
    const root = steps((s) => s.push({ id: 'l1', type: 'learn', text: 'x' }))
    const p = (await problemsOf(root)).join()
    expect(p).toMatch(/last step must be an exercise/)
    expect(p).toMatch(/duplicate step ids/)
  })

  it('rejects a lab tool used before a coach step introduces it (tutorial guard)', async () => {
    const root = variant(({ file, edit }) => {
      const dir = file('areas/basics/lessons')
      const name = readdirSync(dir)[0]
      edit(`areas/basics/lessons/${name}`, (l) => {
        l.steps.push({ id: 'lab1', type: 'lab', prompt: 'p', explanation: 'x', shelf: ['kupfer', 'sauerstoff'], tools: ['heat'], goal: { reaction: ['kupfer-oxidiert'] },
          coach: [{ target: 'shelf', text: 't', until: 'tap' }, { target: 'beaker', text: 't', until: 'added' }, { target: 'check', text: 't', until: 'tap' }] })
      })
    })
    expect((await problemsOf(root)).join()).toMatch(/tool "heat" is used before a coach step introduces it/)
  })

  it('rejects a lab goal the shelf cannot reach', async () => {
    const root = variant(({ file, edit }) => {
      const name = readdirSync(file('areas/basics/lessons'))[0]
      edit(`areas/basics/lessons/${name}`, (l) => {
        l.steps.push({ id: 'lab1', type: 'lab', prompt: 'p', explanation: 'x', shelf: ['kupfer'], tools: [], goal: { reaction: ['kupfer-oxidiert'] } })
      })
    })
    expect((await problemsOf(root)).join()).toMatch(/kupfer-oxidiert cannot happen/)
  })
})


describe('reachability of the chemistry data', () => {
  it('only warns about unused substances for fixture roots (the app content treats it as an error)', async () => {
    // the app content uses every substance; a fixture root only warns
    const { problems, warnings } = await checkContent(OK)
    expect(problems).toEqual([])
    expect(warnings.join()).toMatch(/substances are on no lesson shelf/)
  })
})
