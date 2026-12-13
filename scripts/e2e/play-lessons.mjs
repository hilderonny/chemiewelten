#!/usr/bin/env node
// Browser test: plays every lesson at 360 px in Chromium the way a player
// would (following the coach steps) and checks that every exercise is graded
// right with the intended answer. Starts its own Vite dev server.
//
//   npm run e2e                              all areas
//   npm run e2e -- --area molekuele          one area
//   npm run e2e -- --area labor --lesson pruefung
//
// Needs Playwright's Chromium once: `npx playwright install chromium`.
// Failures are listed with a screenshot in test-results/e2e/.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { layoutMolecule, targetMolecule } from './layout.mjs'
import { parseFormula, sameCounts, moleculeFormula } from '../../src/lib/chem.js'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const CONTENT = join(ROOT, 'src/content/')
const OUT = join(ROOT, 'test-results/e2e/')
const json = (p) => JSON.parse(readFileSync(join(CONTENT, p), 'utf8'))
const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : null }
const PARALLEL = Number(arg('parallel') ?? 3)

const substances = json('chem/substances.json')
const S = Object.fromEntries(substances.map((s) => [s.id, s]))
const R = Object.fromEntries(json('chem/reactions.json').map((r) => [r.id, r]))
const sameFormula = (mol, f) => sameCounts(parseFormula(moleculeFormula(mol)), parseFormula(f))

// ---------- what to play ----------
const areaIds = json('areas.json').areas.filter((a) => !arg('area') || a === arg('area'))
const jobs = areaIds.flatMap((a) => json(`areas/${a}/area.json`).lessons
  .filter((l) => !arg('lesson') || l === arg('lesson'))
  .map((l) => ({ area: a, lesson: l, data: json(`areas/${a}/lessons/${l}.json`) })))
if (!jobs.length) { console.error('No lessons match.'); process.exit(1) }

// ---------- lab: which reactions to run for a goal ----------
const within = (ids, have) => ids.every((id) => have.includes(id))
/** Reactions in order that make `goal` happen from the shelf (direct, or one reaction first that makes the missing reactants). */
function labPlan(ex) {
  for (const id of ex.goal.reaction) {
    const r = R[id]
    if (within(r.reactants, ex.shelf)) return [r]
    const missing = r.reactants.filter((x) => !ex.shelf.includes(x))
    const pre = Object.values(R).find((p) => p.id !== r.id && within(p.reactants, ex.shelf) && within(missing, p.products))
    if (pre) return [pre, r]
  }
  throw new Error(`${ex.id}: no plan for ${ex.goal.reaction}`)
}

// ---------- playing one lesson ----------
async function playLesson(page, { area, lesson, data }) {
  const weiter = async () => { while (await page.locator('.coach-next').count()) await page.click('.coach-next') }
  const shelfItem = (id) => page.locator('.shelf-item').filter({ has: page.locator(`xpath=.//span[contains(@class,"shelf-name")][normalize-space(text()[1])="${S[id].name}"]`) }).first()
  const exact = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`)
  const button = (sel, text) => page.locator(sel).filter({ hasText: exact(text) }).first()

  await page.goto('about:blank')
  await page.goto(`${baseUrl}#/area/${area}/lesson/${lesson}`)
  await page.getByRole('button', { name: "Los geht's" }).click({ timeout: 60000 })
  const problems = []
  for (const s of data.steps) {
    if (s.type === 'learn') { await page.getByRole('button', { name: 'Verstanden' }).click(); continue }
    await weiter()
    if (s.type === 'choice') await button('.option', s.options[s.answer]).click()
    if (s.type === 'truefalse') await button('.option', s.answer ? 'Richtig' : 'Falsch').click()
    if (s.type === 'multi') for (const i of s.answers) await button('.option', s.options[i]).click()
    if (s.type === 'gap') for (const a of s.answers) await button('.bank .chip', a).click()
    if (s.type === 'order') for (const a of s.items) await button('.bank .chip', a).click()
    if (s.type === 'input') await page.fill('.text-input', s.answers[0])
    if (s.type === 'match') {
      for (const p of s.pairs) {
        await page.locator('.match .col').nth(0).locator('.match-item').filter({ has: page.locator('span:last-child', { hasText: exact(p.left) }) }).first().click()
        await page.locator('.match .col').nth(1).locator('.match-item').filter({ has: page.locator('span:last-child', { hasText: exact(p.right) }) }).first().click()
      }
    }
    if (s.type === 'lab') {
      if (s.goal.question) await button('.option', s.goal.question.options[s.goal.question.answer]).click()
      else {
        const state = { contents: [], heat: null, light: false, current: false }
        for (const r of labPlan(s)) {
          for (const id of r.reactants) if (!state.contents.includes(id)) { await shelfItem(id).click(); await weiter(); state.contents.push(id) }
          const c = r.conditions
          if (c.catalyst) { await page.click('[data-tool="catalyst"]'); await weiter(); await shelfItem(c.catalyst).click() }
          if (c.heat) {
            const need = c.heat === 'high' ? 2 : 1
            const now = { null: 0, low: 1, high: 2 }[state.heat]
            for (let k = now; k < need; k++) { await page.click('[data-tool="heat"]'); await weiter() }
            state.heat = need === 2 ? 'high' : (state.heat ?? 'low')
          }
          if (c.stir) await page.click('[data-tool="stir"]')
          if (c.light && !state.light) { await page.click('[data-tool="light"]'); state.light = true }
          if (c.current && !state.current) { await page.click('[data-tool="current"]'); state.current = true }
          await weiter()
          state.contents = [...state.contents.filter((x) => !r.reactants.includes(x)), ...r.products]
        }
      }
    }
    if (s.type === 'build') {
      const lay = layoutMolecule(targetMolecule(s, substances, sameFormula))
      for (const a of lay.atoms) {
        await weiter()
        const tray = page.locator('.tray-atom').filter({ has: page.locator('.atom-sym', { hasText: exact(a.sym) }) }).first()
        if ((await tray.getAttribute('aria-pressed')) !== 'true') await tray.click()
        await page.click(`[data-cell="${a.x},${a.y}"]`)
      }
      await weiter()
      if (lay.raise.length) {
        await page.click('[data-tool="bond"]')
        for (const [i, j, extra] of lay.raise) for (let k = 0; k < extra; k++) {
          await page.click(`[data-cell="${lay.atoms[i].x},${lay.atoms[i].y}"]`)
          await page.click(`[data-cell="${lay.atoms[j].x},${lay.atoms[j].y}"]`)
        }
      }
    }
    if (s.type === 'balance') {
      const eq = R[s.reaction].equation
      for (const [coef, id] of [...eq.left, ...eq.right]) for (let k = 1; k < coef; k++) { await page.click(`[aria-label="${S[id].name}: mehr"]`); await weiter() }
    }
    await weiter()
    if (await page.locator('.coach').count()) problems.push(`${s.id}: coach still open`)
    const check = page.locator('button[data-tool=check]')
    if (await check.isDisabled()) { problems.push(`${s.id} (${s.type}): no answer possible`); break }
    await check.click()
    if (!(await page.locator('.feedback-title').innerText()).includes('Richtig')) problems.push(`${s.id} (${s.type}): graded wrong`)
    await page.locator('.feedback button.primary').click()
  }
  if (!problems.length && !(await page.getByRole('heading', { name: 'Geschafft!' }).count())) problems.push('result screen missing')
  return problems
}

// ---------- run ----------
const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 0 } })
await server.listen()
const baseUrl = server.resolvedUrls.local[0]
const browser = await chromium.launch()
mkdirSync(OUT, { recursive: true })
const failures = []
let next = 0
const t0 = Date.now()

// Warm-up: the first page load compiles the app.
{ const p = await browser.newPage(); await p.goto(baseUrl); await p.waitForSelector('.bottom-nav', { timeout: 120000 }); await p.close() }

async function worker() {
  for (;;) {
    const job = jobs[next++]
    if (!job) return
    const name = `${job.area}/${job.lesson}`
    let problems = []
    for (let attempt = 1; attempt <= 2; attempt++) { // a second attempt only for errors of the harness (timeouts)
      const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(`page error: ${e.message}`))
      try {
        problems = [...await playLesson(page, job), ...errors]
      } catch (e) {
        problems = [`aborted: ${e.message.split('\n')[0]}`, ...errors]
      }
      if (problems.length) await page.screenshot({ path: join(OUT, `${job.area}-${job.lesson}.png`), fullPage: true }).catch(() => {})
      await ctx.close()
      if (!problems.length || !problems[0].startsWith('aborted') || attempt === 2) break
    }
    console.log(`${problems.length ? '✗' : '✓'} ${name}${problems.length ? ': ' + problems.join('; ') : ''}`)
    if (problems.length) failures.push(name)
  }
}
await Promise.all(Array.from({ length: Math.min(PARALLEL, jobs.length) }, worker))
await browser.close()
await server.close()
const secs = Math.round((Date.now() - t0) / 1000)
console.log(`\n${jobs.length - failures.length}/${jobs.length} lessons passed in ${secs} s.`)
if (failures.length) { console.log(`Screenshots: ${OUT}`); process.exit(1) }
