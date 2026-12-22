# CLAUDE.md – Chemiewelten

**Start every session by reading `docs/status.md`.** Read other docs only when needed (doc map).

## Goal
Gamified chemistry PWA for ages 10–14, a sister project of Lernwelten (`hilderonny/lernwelten`) with the same principles and look but **interactive**: players build molecules, mix substances, heat and observe, balance equations, explore a free lab (combine-to-discover sandbox) and fill a periodic table and a reaction book. One local profile per device, no server. Content (lessons and chemistry data) is written by Claude Code sessions with project skills and shipped as static JSON.

## Tech stack
Vue 3 (`<script setup>`) · Vite · Pinia · Vue Router (hash history) · vite-plugin-pwa · Zod · Vitest. Node ≥ 22. No AI API calls anywhere (no `@anthropic-ai/sdk`).

## Commands
```
npm install
npm run dev        # dev server
npm run build      # production build → dist/
npm test           # vitest run
npm run check      # everything that must be green before a commit: tests, validate, build (pre-commit hook and CI run it)
npm run validate   # schema + cross-reference + chemistry check of all content
npm run e2e        # plays every lesson in Chromium at 360 px (-- --area <id> [--lesson <id>])
```
Review page `#/review?area=<id>` and style guide `#/styleguide` (dev server only). Deployment: push to `main` → GitHub Pages.

## Conventions
- **Language:** UI German with informal **„du“**. Code, identifiers, comments, commits, `docs/`, plans and skills in English; `README.md` and `docs/inhalte-erstellen.md` in German.
- **Hierarchy:** no worlds. **Areas** (UI „Gebiet“, a learning path such as „Laborführerschein“) contain **lessons**. Save keys are `area/lesson`. Areas unlock via `minLevel`/`after` (rule in `progression.js`); age ranges are recommendations only.
- **Schemas are the single source of truth:** `src/content/schema.js` (Zod) for lessons, areas and chemistry data, used by app and validator. New field → schema first, then `docs/architecture.md`.
- **Chemistry is data, not simulation:** elements, substances, molecules and reactions live in `src/content/chem/*.json`; the pure module `src/lib/chem.js` parses formulas, checks molecules and matches reactions. Deterministic, no randomness, no timers. The validator checks valences, formulas, balanced equations and unambiguous reactions.
- **Game rules only in `src/lib/progression.js`** (XP, levels, hearts, unlocks, shelf contents, tool availability, discoveries). **Answer checking only in `src/lib/grade.js`.** Components never compute either. New exercise type → schema + `ExerciseView.vue` dispatch + `grade.js` (`grade`, `solutionText`) + `docs/content-guide.md` + sample in `test/grade.test.js` (`test/content.test.js` fails if a place is missing); interactive types also `toolsOf` in the schema.
- **Tutorials are part of the areas:** the first area „Laborführerschein“ introduces every control; any interactive exercise may carry `coach` steps. The validator fails when a control (tool id) is used before a coach step introduced it. Coached exercises cost no hearts.
- **Fairness rules (non-negotiable):** no artificial scarcity, no daily limits, no timers that block play, no energy, no purchases, no currency or shop, no punishment for pausing, no streaks. Hearts are lesson-local and refill by learning (3, 4 from level 5, 5 from level 10). Badges, discoveries and achievements are never taken away. Hints in the free lab are free.
- **Save game:** Pinia store `src/stores/game.js`, persisted in `localStorage` under its **own key `chemiewelten.save`** (never Lernwelten's key: both apps share the GitHub Pages origin), marked with `app: "chemiewelten"`, validated with Zod on load and import. Changing the save shape → bump `SAVE_VERSION` + migration. Export/import via JSON file is the only device transfer.
- **Look:** pixel art as in Lernwelten: palette `src/pixel/palette.js` (only place for colours), sprites as text rows, rasterised only by `src/pixel/raster.js`, integer scale, `image-rendering: pixelated`. Fonts Jersey 10, Handjet, JetBrains Mono (self-hosted). Pixel frames, no `border-radius`, gradients, blur or soft shadows; text ≥ 16 px. No audio. Animations off with `prefers-reduced-motion`. Status never by colour alone.
- **Interaction/accessibility:** works at 360 px width, touch targets ≥ 44 px; every action works by tap and keyboard, no drag (clashes with scrolling on phones); lab stages have an `aria-live` text summary.
- **Safety:** dangerous reactions are virtual only, with a learn card explaining why; anything resembling a home experiment says „Nur zusammen mit Erwachsenen ausprobieren.“
- **Hosting:** GitHub Pages (static, hash routing, relative `base`).

## Roles
- The owner decides goals, scope and everything users see; Claude proposes and implements.
- Accepted decisions in `docs/decisions/` and in a plan are binding while implementing.
- Missing detail: make the smallest sensible assumption, record it in `docs/assumptions.md` (append, never renumber), continue. Ask only if a wrong guess is costly to undo.

## Workflow
1. **Plan** with the owner: `/plan-milestone` writes `plans/Mx-<name>.md`; milestones that change what users see get approved mockups first.
2. **Implement** in a fresh session: `/implement-plan` (owner: "Setze `plans/Mx-….md` um"), no follow-up questions.
3. **Close** every session: `/close-session`. When fields, rules or modules change, docs and `README.md` change **in the same commit**.
4. **Lessons learned** (`LL`, always last): process insights go to `docs/lessons-learned.md` as they come up.

Branching: push directly to `main` after a green `npm run check`, no pull requests; this overrides a branch name the session environment assigns (0002).
One session per milestone; subagents only for the milestone-end review and broad research. Everything binding is in the repository; Claude's project memory holds at most pointers to it.

## Rules
- Every fact lives in exactly one place (schema, data, config, one doc); everything else references it.
- Domain logic is pure (no UI, no clock, no randomness unless injected) and tested without a browser.
- A rule that can be checked by a test or hook is enforced there, not only written here.
- Do not build: accounts/login, backend/cloud sync, payments/ads, push notifications, multiplayer, real physics/chemistry simulation, AI calls in the app.

## Changing instructions or the process
Before editing this file, `docs/meta/`, `plans/README.md` or `.claude/`: read `docs/meta/authoring.md` and use `/change-process`.

## Doc map
| Question | File |
|---|---|
| What is done, what is next | `docs/status.md` |
| How the code is organised (read before the code) | `docs/architecture.md` |
| What the owner decided | `docs/decisions/README.md` (index, then one file), decisions per milestone in `docs/architecture.md` |
| What Claude assumed | `docs/assumptions.md` |
| How content is written | `docs/content-guide.md`; for the owner `docs/inhalte-erstellen.md` |
| German term ↔ identifier | `docs/glossary.md` |
| How a plan must look; first mockups | `plans/README.md`, `plans/mockups.png` |
| How instructions are written, size limits | `docs/meta/authoring.md`, `docs/meta/limits.json` |
| Finished detail (never required reading) | `docs/archive.md` |
