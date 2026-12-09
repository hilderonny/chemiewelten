#!/usr/bin/env node
// Validates all areas and lessons (schema + cross references).
import { checkContent } from './lib/check-content.mjs'

const { problems, warnings } = await checkContent()
for (const w of warnings) console.warn(`⚠ ${w}`)
for (const p of problems) console.error(`✗ ${p}`)
if (problems.length) { console.error(`\n${problems.length} problem(s) found.`); process.exit(1) }
console.log('✓ All content valid.')
