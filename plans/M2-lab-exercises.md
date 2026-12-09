# M2: Chemistry data, interactive exercises and coach tutorials

> How to run: fresh session, "Setze `plans/M2-lab-exercises.md` um". Decisions in section 1 are final.
> Mockups 1, 2 and 4 in `plans/mockups.png` (look and layout, not pixel-exact).

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md`, `docs/content-guide.md`, `.claude/skills/pixel-art/SKILL.md`, `plans/M3-sandbox-and-elements.md` (M2 data must already serve it).
2. Affected: `src/content/schema.js`, new `src/content/chem/`, new `src/lib/chem.js`, `src/lib/grade.js`, `src/lib/progression.js`, `src/components/exercises/`, `src/views/LessonView.vue`, `src/pixel/raster.js`, `src/pixel/sprites/`, validator, tests, skills.
3. Baseline: `git status` clean; tests, validate, build green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Simulation | None. Chemistry is data; `src/lib/chem.js` (pure, tested) parses formulas, checks molecules and matches reactions. No randomness, no timers. |
| Exercise types | `build` (molecule builder), `lab` (lab bench), `balance` (equation balance), added the usual way: schema + `ExerciseView.vue` dispatch + `grade.js` (`grade`, `solutionText`) + `docs/content-guide.md` + sample in `test/grade.test.js`. UI in `BuildExercise.vue`, `LabExercise.vue`, `BalanceExercise.vue`; shared `LabStage.vue` (canvas stage, effects, `aria-live` summary). |
| Coach | Any interactive exercise may have `coach` (1–5 steps): highlight a control, short text, wait for the action. Overlay bubble with pixel frame, „Schritt n/m“, „Weiter“ (when `until: tap`), always „Überspringen“; other controls stay usable. Coached exercises cost no hearts (`heartCost` in `progression.js`). A „?“ button replays the coach or shows the type's short help, never a penalty. |
| Tutorial guard | Validator: walking areas in `areas.json` order, lessons in `area.json` order, steps in order, every tool an exercise uses must have been introduced by a coach step targeting it in that or an earlier exercise. |
| Chemistry scope | School level. Builder: covalent molecules of H, C, N, O, F, Cl, S, Br, I with one main valence each (H 1, O 2, N 3, C 4, F/Cl/Br/I 1, S 2); no charges, no lone pairs, no 3D. Salts/ions only as lab substances (formula + name). Unicode subscripts in the UI. |
| Look | Via `/pixel-art`: 16×16 atom template (palette swap per element, like skin tones), beaker, test tube, bottle (liquid colour swapped), powder heap, gas jar, burner (off, on, 2 flame frames), stirrer, thermometer, balance beam and pans, effects (bubble, smoke, precipitate flakes, glow, spark). Bonds as pixel lines: add `rasterLine(x0, y0, x1, y1, key, width)` to `raster.js`. Stage at integer scale (×3 at 360 px). |
| Motion | Bubbles rise, flame flickers, colour change in 4 steps (sprite frames); reduced motion shows the final state at once. |
| Input | Drag, tap-then-tap and keyboard for everything; targets ≥ 44 px. |

## 2. Target state

### Data (`src/content/chem/`, schemas in `schema.js`)
- `elements.json`: **all 118 elements** `{ number, symbol, name, group, period, category, state, valence?, color?, shade?, fact?, discoverable }`. `category` ∈ `alkali|alkaline-earth|transition|post-transition|metalloid|nonmetal|halogen|noble-gas|lanthanide|actinide`. `valence`/`color`/`shade` (palette keys for the atom sprite) required for builder elements; `fact` (one German sentence for children) required when `discoverable`. `discoverable` is true for elements that occur in at least one substance (validator checks both directions).
- `substances.json`: `{ id, name, formula, state: solid|liquid|gas|solution, look: { kind: bottle|powder|lump|gas|metal, color }, molecule?, danger? }`. `molecule` = `{ atoms: [symbol], bonds: [[i, j, order]] }`. `danger` (German sentence) marks substances only used virtually.
- `reactions.json`: `{ id, kind, name, reactants: [substanceId], conditions: { heat?: low|high, stir?: true, catalyst?: substanceId, light?: true, current?: true }, products: [substanceId], equation: { left: [[coef, substanceId]], right: [[coef, substanceId]] }, effects: [bubbles | color:<key> | precipitate:<key> | flame | glow | smoke | warm | cold | spark], text, hint }`. `kind` ∈ `burning|acid-base|precipitation|redox|decomposition|dissolving|indicator|electrolysis`. `text` explains (German); `hint` is the riddle shown in the reaction book before discovery (M3).
- `no-reaction.json`: `[{ when: { anyOf?: [substanceId], category?: … }, text }]`, most specific first.
- Initial data set (M2): ~40 elements discoverable, ~50 substances, ~35 reactions covering every `kind` and effect, including reaction **chains** where a product is reactant of another reaction (needed by M3), e.g. Cu → CuO → CuSO₄ → Cu (with Fe); water → H₂ + O₂ (current) → water (burning).
- Validator: unique ids; references exist; molecules fill valences exactly and match `formula`; equations balanced and consistent with reactants/products; no two reactions match the same input; every substance is reachable (start substance of some lesson or product of a reaction).

### `src/lib/chem.js`
`parseFormula` (parentheses, hydrates not needed), `atomCounts`, `isBalanced`, `moleculeFormula`, `freeValences`, `isComplete`, `sameMolecule` (canonical form, ≤ 12 atoms), `react(contents, conditions, data) → { reaction } | { none: text }` (reactants ⊆ contents, conditions met, heat `high` satisfies `low`).

### Exercise schemas
```js
build:   { id, type: 'build', prompt, elements: [symbol], target: { formula } | { substance }, accept?: [substanceId], coach?, hint? }
lab:     { id, type: 'lab', prompt, shelf: [substanceId], tools: ['heat','stir','catalyst','light','current'],
           goal: { reaction: [reactionId] } | { question: { options: [string], answer: number } }, coach?, hint? }
balance: { id, type: 'balance', prompt, reaction: reactionId, coach?, hint? }
coach:   [{ target: toolId, text, until: event }]
```
Tool ids: `tray`, `stage`, `bond`, `shelf`, `beaker`, `heat`, `stir`, `catalyst`, `light`, `current`, `coef`, `check`. Events: `tap`, `atom-placed`, `bond-changed`, `added`, `heat-on`, `stirred`, `catalyst-added`, `light-on`, `current-on`, `reaction`, `coef-changed`. Used tools: `build` → tray, stage, bond, check; `lab` → shelf, beaker, check + its `tools`; `balance` → coef, check.
Grading: `build` ⇔ complete molecule with the target formula (and `sameMolecule` with `accept`/`substance` if given; without `accept` every isomer counts). `lab` ⇔ one listed reaction happened / chosen option correct. `balance` ⇔ smallest whole-number coefficients of the reaction.

## 3. Steps
1. Schemas + `chem.js` + tests.
2. Data set + validator checks (incl. tutorial guard).
3. Sprites via `/pixel-art`, `rasterLine`.
4. `LabStage.vue`, the three exercise components, `CoachOverlay.vue`, `heartCost`.
5. `grade.js` + samples.
6. Style guide: all atoms, lab sprites, effects.
7. Skills `gebiet-gliedern` and `lektionen-erstellen`: the new types, coach planning (introduce each tool once), safety line; `docs/content-guide.md` sections „Exercise type rules“ and „Chemistry“; one sample lesson in `labor` using all three types with coach (M4 writes the real ones).
8. Docs, README, status.

## 4. Tests
`test/chem.test.js` (formulas with parentheses, isomers ethanol ≠ dimethyl ether, atom order irrelevant, `react` incl. conditions and no-reaction hint, balance), grade samples (both isomers without `accept`, one with; doubled coefficients wrong), content tests (data valid, tutorial guard fails on a fixture), progression (`heartCost`), pixel (atom sprite for every builder element).

## 5. Docs
`docs/architecture.md` (modules „Chemistry data and rules“, „Interactive exercises and coach“, decisions M2), `docs/assumptions.md`, `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `CLAUDE.md` status, `README.md`.

## 6. Acceptance
- [x] Tests, validate, build green
- [x] 360 px: all three types playable by drag, tap and keyboard; coach leads through the sample lesson; reduced motion shows final states
- [x] Docs and `README.md` updated in the same commit

## 7. Do not build
Free lab, reaction book, periodic table page (M3); real simulation, 3D, sounds, randomness.
