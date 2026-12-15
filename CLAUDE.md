# CLAUDE.md – Chemiewelten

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

## Orientation
Read **`docs/architecture.md` first** (exists from M1), then the code. Assumptions are numbered in `docs/assumptions.md` (append, never renumber). When fields, rules or modules change, update docs and `README.md` **in the same commit**.

## Workflow
Milestones are planned in `plans/Mx-<name>.md` (template `plans/README.md`). A fresh session implements a plan with "Setze `plans/Mx-….md` um" without further questions. End of a milestone: tests + validate + build green, docs and `README.md` updated, status below updated. Mockups: `plans/mockups.png`.

## Status / milestones
M1 Scaffold ✔ (code taken over from Lernwelten, now independent) · M1b Art (biome `lab`, nav icons, map marker, badge symbol) ✔ · M2 Chemistry data, lab exercises + coach ✔ · M3 Free lab, reaction book, periodic table ✔ · M3 Free lab, reaction book, periodic table (planned) · M4 First areas ✔ (`labor`, `stoffe`, `molekuele`, `verbrennung`; 32 lessons) · Area `saeuren-laugen` ✔ (8 lessons, reviewed by the owner) · M5 `nachweise` ✔ (8 lessons, reviewed by the owner) · M6 `kueche` ✔ (8 lessons, reviewed by the owner) · M7 `metalle` ✔ (8 lessons, reviewed by the owner) · M8 `organik` ✔ (8 lessons, reviewed by the owner).
Do not build: accounts/login, backend/cloud sync, payments/ads, push notifications, multiplayer, real physics/chemistry simulation, AI calls in the app.
