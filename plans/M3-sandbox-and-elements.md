# M3: Free lab (combine-to-discover), reaction book and periodic table

> How to run: fresh session, "Setze `plans/M3-sandbox-and-elements.md` um". Decisions in section 1 are final.
> Mockups 3, 5 and 6 in `plans/mockups.png`.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md`, `docs/content-guide.md` („Chemistry“).
2. Affected: `src/lib/progression.js`, `src/stores/game.js`, `src/content/achievements.js`, `src/content/chem/*.json`, `src/components/exercises/LabExercise.vue`, `LabStage.vue`, new views `LabView.vue`, `BookView.vue`, `ElementsView.vue`, router/nav (pages exist as placeholders since M1), validator, tests.
3. Baseline: `git status` clean; tests, validate, build green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Core loop | **Combine to discover**: put up to 3 substances into the beaker, switch tools on, see what happens. Every **product of a discovered reaction joins the shelf** and can be used again, so discoveries open chains (copper → copper oxide → copper sulfate → copper again). Real chemistry only; no tiers, no merging of identical items, no energy or timers. |
| Free lab („Labor“ tab, `#/lab`) | Same `LabStage` as lab exercises, without task, hearts, XP or grading. Locked until area `labor` is done (lock + reason as text). Buttons: tools, „Leeren“, „Buch“. A reaction shows its effects, the explanation and „Neu im Regal: …“ / „Neu im Buch!“ for first discoveries. Nothing happens → „Nichts passiert.“ + `no-reaction` hint. |
| Shelf | Derived (rule `labShelf` in `progression.js`): substances used in exercises of completed lessons ∪ products of discovered reactions. Filter chips by `state`/look („Metalle“, „Pulver“, „Flüssigkeiten“, „Gase“, „Alle“) and text search once it holds more than 12 entries. |
| Tools | Derived (rule `labTools`): a tool is available once a completed lesson contains a coach step for it. Unavailable tools are not shown. |
| Discoveries | Save `discovered: { [reactionId]: { at } }` (`SAVE_VERSION` 1 → 2, migration adds `{}`). Recorded in the free lab **and** in lab exercises. Never removed. |
| Reaction book („Buch“ tab, `#/book`) | Grouped by `kind`, „n / total“ per group and overall. Discovered: name, equation, explanation, effect icon. Undiscovered: „?“ with the kind and a „Tipp zeigen“ button revealing `hint` (free, unlimited, not stored). Tapping a discovered entry can load its reactants into the free lab („Nochmal ausprobieren“). |
| Elements | Discovered elements are **derived**, not stored: every element in a substance of a completed lesson or of a discovered reaction (reactants and products). |
| Periodic table („Elemente“ tab, `#/elements`) | Full 118-element grid (18 columns, lanthanides/actinides as two rows below), cells 44×44 px, horizontally scrollable at 360 px with a hint „wischen“. Discovered: symbol, number, category colour. Discoverable but undiscovered: number + „?“. Not discoverable in this game: number + symbol in muted style, legend „grau: kommt im Spiel (noch) nicht vor“. Toggle „Tabelle / Liste“ (list grouped by category, best for screen readers). Count „n / discoverable“. |
| Element card | Tap a discovered element: large tile (number, symbol), name, category, state at room temperature, group/period, atom sprite if a builder element, `fact`, „Entdeckt in:“ list of known substances. Undiscovered: „Noch nicht entdeckt“ plus the kinds of reactions it occurs in (as a nudge). |
| Achievements | Derived: `reactions-1` („Erstes Experiment“), `reactions-10`, `reactions-25`, `reactions-all`; one per reaction `kind` when all of that kind are discovered; `elements-10`, `elements-25`, `elements-all` (all discoverable); `chain-copper` (all reactions of the copper chain; chains defined as `chains.json` `{ id, name, reactions: [] }`). Icons via `/pixel-art` consistency rules. |
| Fairness | No limits on experiments, no costs for hints, nothing is lost by emptying the beaker or leaving. |

## 2. Target state
A player who finished „Laborführerschein“ opens „Labor“, finds the substances from the lessons on the shelf, experiments freely, fills the reaction book and the periodic table, and unlocks new shelf items through chains. Data set extended so the free lab has at least three chains of ≥ 3 reactions and ≥ 15 reactions reachable right after `labor` + first subject area.

## 3. Steps
1. Rules `labShelf`, `labTools`, `discoveredElements`, `bookProgress`, free-lab unlock in `progression.js` + tests.
2. Save v2 + migration, store action `discover(reactionId)` (idempotent).
3. `LabView.vue` (reuse `LabStage`, shelf filters), discovery feedback.
4. `BookView.vue`, `ElementsView.vue` (grid + list + card), category legend.
5. `chains.json`, validator (chains reference existing reactions; every discoverable element reachable).
6. Achievements + icons.
7. Docs, README, status.

## 4. Tests
`labShelf` (lesson substances + products, no duplicates), `labTools`, `discoveredElements` (from lessons and reactions), reaction recorded once, v1 save migrates, achievements derived (kind complete, chain), periodic-table data: 118 elements, unique numbers/symbols, positions match group/period, every discoverable element occurs in a substance.

## 5. Docs
`docs/architecture.md` (modules „Free lab“, „Reaction book“, „Periodic table“, save v2, decisions M3), `docs/assumptions.md`, `docs/content-guide.md` (writing `hint`, `fact`, chains), `README.md`, `CLAUDE.md` status.

## 6. Acceptance
- [x] Tests, validate, build green
- [x] 360 px: free lab, book and periodic table usable by touch and keyboard; table scrolls horizontally, list view works
- [x] Discoveries survive export/import; old v1 save loads
- [x] Docs and `README.md` updated in the same commit

## 7. Do not build
Merge mechanics (combining identical items into higher tiers), energy, timers, random drops, sharing discoveries, isotopes/electron configurations, 3D atoms.
