# M1b: Art for the scaffold

> How to run: fresh session, "Setze `plans/M1b-art.md` um". Decisions in section 1 are final. Use the skill `/pixel-art` for every sprite and show the owner the style guide before committing.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md` (Pixel system), `docs/assumptions.md` (3–5), `.claude/skills/pixel-art/SKILL.md`, `plans/mockups.png`.
2. Baseline: tests, validate, build green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Biome `lab` | Tiles: light lab floor tiles, path as a runner/walkway, `water` stand-in as a spill-proof sink or floor drain; ≥ 4 decorations (bench with flasks, shelf with bottles, fume hood, safety shower or eyewash station); landmark 32×32: a large flask-shaped lab building or a big Erlenmeyer flask with a door. Background colour unique, AA contrast to ink. Replaces `tech` everywhere (`areas.json`, `BIOMES`, tests, fixtures); then delete `src/pixel/biomes/tech.js`. |
| Nav icons | 16×16 like the existing nav icons: `nav-learn` (keep), `nav-lab` (flask), `nav-elements` (periodic-table tile with a symbol-like mark, no letters), `nav-book` (open book with a flask), `nav-me` (keep). Replace the placeholders in `src/nav.js`. |
| Map marker | 16×16 `map-marker`: a small figure in lab coat and goggles, facing the viewer, bottom aligned; replaces `arrow-down` in `AreaMap.vue` (remove `arrow-down`). |
| Badge symbol | `area-labor` (goggles or flask), `badgeIcon` in `labor/area.json`. From now on every area needs a symbol: restore the strict test „every area has its own 16×16 symbol“ in `test/pixel.test.js`. |
| App icon | Keep `public/icon.svg` (pixel flask) unless the owner asks for a new one. |

## 2. Steps
1. Draw and register the sprites (skill section 6), style guide check.
2. Switch biome and icons, delete placeholders, update tests and fixtures.
3. Docs: `docs/architecture.md` (Progress M1b ✔, Pixel system), `docs/assumptions.md` (mark 3–5 as resolved by appending a new entry), `CLAUDE.md` status.

## 3. Acceptance
- [x] Tests, validate, build green
- [ ] Owner approved the sprites in `#/styleguide`
- [x] No `tech`, `arrow-down` or placeholder nav icons left
