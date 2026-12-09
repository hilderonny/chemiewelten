# M1: Scaffold (base taken over from Lernwelten)

> **Status: implemented (Dec 2026).** The code was taken over from Lernwelten in one session; Chemiewelten no longer needs access to the Lernwelten repository. Art that was left as placeholders (biome `lab`, nav icons, map marker, badge symbol) is planned in `plans/M1b-art.md`. Additional decision made during implementation: the save uses its own key `chemiewelten.save` and an `app` marker, the PWA its own cache id (assumptions 1–2).

## 0. Read first
1. `CLAUDE.md`, `README.md`, all plans in `plans/` (to know where M2–M4 go; build nothing of them now), `plans/mockups.png`.
2. Source of the base: repository `hilderonny/lernwelten` (attach it read-only with the `add_repo` tool, clone to a separate folder). Read its `CLAUDE.md` and `docs/architecture.md` first.
3. Baseline: this repo only holds docs and plans.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Approach | **Copy and trim**, no shared package and no git subtree: Chemiewelten evolves independently. Copy the files listed in section 3, then remove everything this game does not need. |
| Hierarchy | **No worlds.** Content: `src/content/areas/<areaId>/area.json` + `outline.json` + `lessons/<lessonId>.json`, area order in `src/content/areas.json` (`["labor", …]`). Save keys `area/lesson`. Area unlock `minLevel`/`after: [areaId]`. |
| Kept from Lernwelten | Lesson player (learn cards + the existing exercise types `choice`, `multi`, `truefalse`, `gap`, `order`, `match`, `input`), hearts/XP/levels/stars, level-up celebration, area badges, achievements, area maps (`src/map/`), pixel engine (palette, raster, css, theme, badge), fonts, styles, save export/import, review page, style guide, validator, deploy workflow, PWA setup. |
| Dropped | Worlds and world pages, avatar and items (no `items.js`, no avatar sprites, no `PixelAvatar`), illustrations, share/QR, the generator script and `@anthropic-ai/sdk`, all Lernwelten content and biomes except what M1 needs. Achievements that referenced worlds or items are removed. |
| Biome | One new biome `lab` (map tileset + page background: tiled floor, benches, shelves, flasks as decorations) via skill `/pixel-art` (copy the skill first, see step 6). |
| Theme | Primary `t`, accent `T` (palette keys); an area may override as in Lernwelten. |
| Navigation | Bottom nav with five entries in this order: „Lernen“ (`#/`, list of areas → area map), „Labor“ (`#/lab`), „Elemente“ (`#/elements`), „Buch“ (`#/book`), „Ich“ (`#/me`: level, badges, achievements, export/import, about). In M1 the three middle pages are placeholders („Kommt bald“) so the navigation is final. |
| Save | Fresh shape, `SAVE_VERSION = 1`: `profile {name, age}`, `xp`, `completed`, `badges`, `achievements`, `seenLevel`. M3 adds `discovered`. No migration from Lernwelten saves. |
| Demo content | One area `labor` (title „Laborführerschein“) with one demo lesson using existing exercise types only (replaced in M4), so the app runs end to end. |
| Skills | Copy `.claude/skills/pixel-art`, `gebiet-gliedern`, `lektionen-erstellen` and adapt them to areas without worlds (no `welt-gliedern`; area creation becomes part of `gebiet-gliedern`). Chemistry-specific rules are added in M2/M4. |
| License | Same as Lernwelten (copy `LICENSE`). |

## 2. Target state
`npm run dev` shows the area list with the `labor` card (badge symbol, progress), its map in biome `lab`, the demo lesson playable with hearts and XP, the five-tab navigation and the profile page with export/import. Tests, validate and build are green; GitHub Pages deploys on push to `main`.

## 3. Steps
1. `package.json` (name `chemiewelten`; dependencies as Lernwelten minus `@anthropic-ai/sdk`, `qrcode`), `vite.config.js` (PWA name „Chemiewelten“, icon), `index.html`, `.github/workflows/deploy.yml`, `LICENSE`, `public/icon.svg` (new pixel flask icon).
2. Copy `src/` from Lernwelten except worlds/avatar/items/illustrations/share; rewrite `content/index.js`, `schema.js`, router and views (`HomeView` = area list, `AreaView`, `LessonView`, `MeView`, `ReviewView`, `StyleguideView`) for areas without worlds.
3. `progression.js`, `stores/game.js`, `achievements.js` trimmed (no items, no worlds); keep all fairness rules.
4. `scripts/validate-content.mjs` + `scripts/lib/check-content.mjs` adapted.
5. Tests copied and adapted; fixtures without worlds.
6. Skills copied and adapted (section 1); biome `lab` and the `labor` badge symbol via `/pixel-art`.
7. Docs: `docs/architecture.md` (Progress, Modules, Cross-cutting mechanisms, decisions M1), `docs/assumptions.md`, `docs/content-guide.md` (copied, general rules only, subject sections removed), `docs/inhalte-erstellen.md` (German). Update `README.md` (commands, structure) and `CLAUDE.md` status.

## 4. Tests
Everything copied stays tested (progression, grade, content, pixel, achievements, store load/import). New: unlock by `after` without worlds; nav has exactly the five entries; biome `lab` complete.

## 5. Docs
As step 7.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at 360 px width
- [ ] No reference to worlds, avatar, items, generator or Anthropic SDK left (grep)
- [ ] Docs and `README.md` updated in the same commit

## 7. Do not build
Chemistry data, interactive exercises, free lab, reaction book, periodic table (M2–M3), real lessons (M4), avatar.
