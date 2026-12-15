# Architecture

## Progress
| Milestone | Status | Plan |
|---|---|---|
| M1 Scaffold: code taken over from Lernwelten and trimmed (areas without worlds, no avatar/items/illustrations/share/generator), own save key, five-tab navigation, demo area `labor` | ✔ | `plans/M1-scaffold.md` |
| M1b Art: biome `lab`, nav icons, map marker, badge symbol `labor` | ✔ | `plans/M1b-art.md` |
| M2 Chemistry data, interactive exercises (`build`, `lab`, `balance`), coach tutorials | ✔ | `plans/M2-lab-exercises.md` |
| M3 Free lab (combine to discover), reaction book, periodic table | ✔ | `plans/M3-sandbox-and-elements.md` |
| M4 First areas (content): `labor` (9 lessons), `stoffe` (7), `molekuele` (8), `verbrennung` (8) | ✔ | `plans/M4-first-areas.md` |
| Area `saeuren-laugen` (8 lessons) | ✔ | – (outlined and reviewed with the skills) |
| M5 Area `nachweise` „Nachweise und Fällungen“ (uses the unused substances, makes every element discoverable) | ✔ | `plans/M5-nachweise.md` |
| M6 Area `kueche` „Küchenchemie“ (everyday chemistry, home experiments with adults) | ✔ | `plans/M6-kueche.md` |
| M7 Area `metalle` „Metalle und Elektronen“ (redox, reactivity series, copper cycle) | ✔ | `plans/M7-metalle-redox.md` |
| M8 Area `organik` „Kohlenstoff-Welt“ (organic chemistry light, more for the builder) | ✔ (owner review of lessons pending) | `plans/M8-organik.md` |

## Origin
The code base was copied from Lernwelten (`hilderonny/lernwelten`, state Dec 2026) and is now independent: no shared package, no references back. Changes in one project are not carried over automatically.

## Modules

### Content (`src/content/`)
- `areas.json` (`AreaIndex`): default `theme` (`primary`/`accent` palette keys, `biome`, emoji `icon`) and `areas` (ids in display order).
- `areas/<id>/area.json` (`Area`): `id`, `title`, `description`, `audience {minAge, maxAge}` (advisory only), `theme?` (partial override), `badgeIcon?` (16×16 sprite id; default: biome landmark), `unlock {minLevel?, after?: [areaId]}`, `lessons[]` (path order, only existing files).
- `areas/<id>/outline.json` (`Outline`): `areaId`, `lessons [{ id, title, topic, goals[] }]`; not loaded by the app (checker and dev review page only, `outlines.dev.js`).
- `areas/<id>/lessons/<id>.json` (`Lesson`): `steps` interleave learn cards and exercises (`choice`, `multi`, `truefalse`, `gap`, `order`, `match`, `input` and the interactive `build`, `lab`, `balance`). Lessons are lazy-loaded; only titles are bundled eagerly (Vite plugin `lessonTitles` in `vite.config.js`).
- `index.js`: `areas`, `getArea`, `areaTheme`, `badgeOf`, `hasLesson`, `lessonFileIds`, `lessonTitle`, `loadLesson`, `areaLabel`, `lessonLab` (substances and lab tools of a lesson without loading it; Vite plugin query `?lab` in `vite.config.js`).
- `checks.js`: pure content rules (lesson structure, outline consistency, unlock graph) used by the validator and the review page.
- `chem/`: chemistry data, see „Chemistry data and rules“. `chem-checks.js`: pure checks of that data, of interactive exercises against it and the tutorial guard.
- `achievements.js`: definitions (`stat`, numeric `goal`, `category`), derived from the save only.

### Game rules (`src/lib/progression.js`) and grading (`src/lib/grade.js`)
- XP (10 per exercise on first clear, +20 flawless), stars, levels (`xpForLevel`), hearts per lesson (3, 4 from level 5, 5 from level 10), area unlock, badges, achievement stats. Pure and tested.
- `grade(ex, response)` and `solutionText(ex)` per exercise type.
- Free lab (M3): `isFreeLabUnlocked` (area `labor` done), `completedLab` (substances and coach-introduced tools of completed lessons), `labShelf` (those substances ∪ products of discovered reactions), `labTools`, `discoveredElements` (derived from lesson substances and discovered reactions), `bookProgress`; `gameStats` also counts reactions, elements, reactions per kind (`kind-<kind>`) and per chain (`chain-<id>`).
- `heartCost(ex)`: 0 for exercises with a `coach` (a mistake there costs no heart and does not count against the stars), else 1.

### Chemistry data and rules (`src/content/chem/`, `src/lib/chem.js`)
- `elements.json` (`Element`): all 118 elements `{ number, symbol, name, group (null for La–Lu, Ac–Lr), period, category, state, valence?, color?, shade?, fact?, discoverable }`. Builder elements (H, C, N, O, F, Cl, S, Br, I) have `valence` and atom colours (palette keys). `discoverable` ⇔ the element occurs in a substance; then `fact` is required.
- `substances.json` (`Substance`): `{ id, name, formula?, state, look { kind: bottle|powder|lump|gas|metal, color }, molecule?, danger? }`; `molecule` = `{ atoms, bonds: [[i, j, order]] }` for covalent molecules (≤ 12 atoms); `formula` omitted only for mixtures (red cabbage juice, starch).
- `reactions.json` (`Reaction`): `{ id, kind, name, reactants (≤ 3), conditions { heat: low|high, stir, catalyst: substanceId, light, current }, products, equation?, effects, text, hint }`. `equation` is required except for `dissolving` and `indicator`; effects: `bubbles`, `flame`, `glow`, `smoke`, `warm`, `cold`, `spark`, `color:<key>`, `precipitate:<key>`. Chains (copper → copper oxide → copper sulfate → copper, water ⇄ hydrogen + oxygen) serve the free lab (M3).
- `no-reaction.json` (`NoReaction`): hints `{ when { anyOf?, elementCategory?, missing? }, text }`, most specific first, last one the catch-all.
- `chains.json` (`Chain`): `{ id, name, reactions }`, each step uses a product of an earlier one (validator); one achievement per chain.
- `index.js`: `chemData`, `getElement`, `getSubstance`, `getReaction`, `formulaOf`, `valenceOf`, `builderElements`, `discoverableElements`, German labels `KIND_NAMES`, `CATEGORY_NAMES`, `CATEGORY_COLORS` (palette keys), `STATE_NAMES`. `effects.js`: German sentences for effects (aria-live text).
- `src/lib/chem.js` (pure, tested, no simulation or randomness): `parseFormula`, `prettyFormula` (Unicode subscripts), `atomCounts`, `elementBalance`, `isBalanced`, `smallestCoefs`, `equationText`, `moleculeFormula` (Hill order), `freeValences`, `isComplete`, `sameMolecule` (graph isomorphism; drawing order irrelevant), `missingConditions`, `react(contents, conditions, data)` → `{ reaction }` (most reactants, then most conditions, then data order; `heat: high` meets `low`; extra substances and conditions do not hurt) or `{ none, missing }` with the first fitting no-reaction hint.

### Interactive exercises and coach (`src/components/exercises/`)
- `ExerciseView` dispatches `build` → `BuildExercise` (tray, 5×5 stage, „Bindung“ mode, auto-docking of neighbours, bonds as pixel lines), `lab` → `LabExercise` (shelf, beaker, tools heat/stir/catalyst/light/current, `react` after every action, one reaction per action, products stay in the beaker, max. 3 added substances) with `LabStage` (one canvas: beaker, burner, tools, effects for ~2 s at 6 fps, then the final state; reduced motion: final state at once), `balance` → `BalanceExercise` (steppers 1–12, tilting balance, per-element table with ✓/✗).
- Input: buttons for everything (touch and keyboard). Lab: one tap puts a shelf substance into the beaker, a second tap takes it out (in catalyst mode: sets or clears the catalyst); Builder: tap an atom in the tray, then a free cell. No drag anywhere (it clashes with scrolling on phones; owner decision). Responses: `build` molecule, `lab` `{ reactions, option? }`, `balance` coefficients.
- Coach: `coach` steps `{ target: toolId, text, until: event }`; `CoachOverlay` highlights `[data-tool=<target>]` (the „Prüfen“ button is `check`), „Weiter“ for `until: tap`, always „Überspringen“. Components emit the events (`atom-placed`, `bond-changed`, `added`, `heat-on`, `stirred`, `catalyst-added`, `light-on`, `current-on`, `reaction`, `coef-changed`). The „?“ button replays the coach or shows `hint` / a short help per type.
- Tutorial guard (validator): walking areas, lessons and steps in play order, every tool an exercise uses (`toolsOf`) must have been the `target` of a coach step in that or an earlier exercise.

### Save game (`src/stores/game.js`)
- Pinia store, persisted under **`chemiewelten.save`** (never `lernwelten.save`: both apps share the GitHub Pages origin). Shape `SaveGame` v2: `app: "chemiewelten"`, `version`, `profile {name, age}`, `xp`, `completed {"area/lesson": {stars}}`, `badges {areaId: {earnedAt, seen}}`, `achievements {id: {earnedAt, seen}}`, `seenLevel`, `discovered {reactionId: {at}}` (v2; never removed).
- `migrateSave` validates on load and import; the `app` marker rejects foreign saves. v1 → v2 adds `discovered: {}`. Shape change → bump `SAVE_VERSION`, add a migration step.
- Derived getters (never stored): `freeLabUnlocked`, `labShelf`, `labTools`, `discoveredElements`; action `discover(reactionId)` (idempotent, returns `{ isNew, newSubstances }`, checks achievements), called by the free lab and by lab exercises in lessons.

### Views and navigation
- Bottom nav (`src/nav.js`, `BottomNav.vue`): „Lernen“ `#/` (area list, `HomeView`), „Labor“ `#/lab`, „Elemente“ `#/elements`, „Buch“ `#/book`, „Ich“ `#/me` (profile, hearts, badges, achievements, save export/import/reset).
- `#/area/:areaId` (`AreaView` + `AreaMap`): generated map, lessons unlock one after another; badge celebration (`BadgeDialog`).
- `#/area/:areaId/lesson/:lessonId` (`LessonView`): learn cards, exercises, lesson-local hearts, wrong answers re-queued, result with stars and XP, level-up/achievements (`RewardDialog`).
- `#/lab` (`LabView`, free lab): `LabExercise` in `free` mode with a stable bench id (the beaker survives a growing shelf); shelf filter chips („Alle“, „Metalle“, „Pulver“, „Flüssigkeiten“, „Gase“) and search from 13 entries; discovery feedback („Neu im Buch“, „Neu im Regal“, explanation); locked with reason until area `labor` is done; `?try=<reactionId>` loads the reactants of a discovered reaction.
- `#/book` (`BookView`, reaction book): groups by `kind` with „n / total“ (`bookProgress`); discovered entries with equation, effects (icons + text), explanation and „Nochmal ausprobieren“; undiscovered ones „?“ with a free „Tipp zeigen“ (not stored).
- `#/elements` (`ElementsView`, periodic table): 118 cells (44 px) on an 18-column grid, f-block rows below, horizontal scroll; states discovered (symbol, category colour), discoverable („?“), absent (muted); legend; „Tabelle / Liste“ (list grouped by category); element card as modal `<dialog>` (tile, category, state, group/period, atom sprite, `fact`, „Entdeckt in“ or the reaction kinds that hold the element).
- Dev only: `#/review?area=<id>` (content review), `#/styleguide`.

### Pixel system (`src/pixel/`, `src/map/`)
- Palette (`palette.js`, the only place for colours, exposed as CSS variables by `css.js`), text sprites (`schema.js`), rasteriser (`raster.js`, incl. `rasterLine`/`drawLine` for bonds, rods, wires and the balance beam), sprite registry (`sprites/index.js`: icons incl. 8×8 nav icons and the 16×16 `map-marker`, area badge symbols `sprites/area-icons.js`, lab sprites `sprites/lab.js` (atom template, beaker, burner off/low/high, shelf looks, tools, effects, balance), atoms `sprites/atoms.js` (`atom-<symbol>`, palette swap per builder element), badge frames, biome tiles), German colour words `COLOR_NAMES`, badges (`badge.js`), area theme → CSS (`theme.js`).
- Biomes (`biomes/`): `lab` (lab floor, walkway, sink, benches, shelves, fume hood, safety shower, Erlenmeyer flask landmark).
- Map generator (`map/generate.js`, deterministic per area id) and renderer (`map/render.js`).

## Cross-cutting mechanisms
- **Fairness:** no timers, limits, currency or streaks; hearts are lesson-local; badges and achievements are never taken away.
- **Accessibility:** 360 px width, touch targets ≥ 44 px, status never by colour alone, `prefers-reduced-motion` disables animations.
- **Validation:** `npm run validate` (`scripts/validate-content.mjs` → `scripts/lib/check-content.mjs`) checks schema, ids vs. folders, outline consistency, the unlock graph, the chemistry data (118 elements, references, molecules fill valences and match formulas, balanced equations with smallest coefficients, no two reactions with the same input), interactive exercises (builder elements, reachable lab goals, equations) and the tutorial guard; substances no lesson shelf offers and no reaction makes, and discoverable elements no player can reach, are errors for the app content (warnings for test fixtures). The same check runs in `npm test`.
- **Browser test:** `npm run e2e` (`scripts/e2e/play-lessons.mjs`, Playwright, own Vite server) plays every lesson at 360 px like a player: follows the coach, answers every exercise with its intended solution (lab plans from the reaction data, builder layouts from `scripts/e2e/layout.mjs`, balance from the equation) and expects „Richtig!“ and the result screen. Failures get a screenshot in `test-results/e2e/`. `test/e2e-layout.test.js` checks that every build target fits the 5×5 grid.
- **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) runs tests, validate and build and deploys `dist/` to GitHub Pages on push to `main`. PWA via vite-plugin-pwa with its own `cacheId`.

## Decisions M3
- Combine to discover with real chemistry only: products of a discovery join the shelf, so chains open new substances; no tiers, merging, energy or timers.
- Shelf, tools and elements are derived from completed lessons and discoveries; only the discovered reactions are stored (save v2).
- Discoveries count in the free lab and in lab exercises; hints in the reaction book are free and unlimited.
- All discovery achievements share the existing „Entdecker“ icon (no new art).

## Decisions M2
- Chemistry is data plus pure rules (`chem.js`), no simulation; the lab only shows what a reaction entry says.
- The builder uses a square grid with neighbour bonds only (enough for school molecules up to 12 atoms, no rings); a placed atom docks to neighbours with free bonds.
- Coached exercises are free (no heart, no mistake); every tool is introduced once by a coach step before it is used (validator).
- Effects play once (~2 s) and then hold still; no endless animation.

## Decisions M1
- Copy and trim instead of a shared package; Chemiewelten evolves on its own.
- No worlds, no avatar, no items, no illustrations, no share/QR, no generator script (no AI calls).
- Own storage key, save marker and PWA cache id to avoid any collision with Lernwelten on the same origin.
