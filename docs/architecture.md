# Architecture

## Progress
| Milestone | Status | Plan |
|---|---|---|
| M1 Scaffold: code taken over from Lernwelten and trimmed (areas without worlds, no avatar/items/illustrations/share/generator), own save key, five-tab navigation, demo area `labor` | ✔ | `plans/M1-scaffold.md` |
| M1b Art: biome `lab`, nav icons, map marker, badge symbol `labor` | ✔ (owner approval of sprites pending) | `plans/M1b-art.md` |
| M2 Chemistry data, interactive exercises (`build`, `lab`, `balance`), coach tutorials | planned | `plans/M2-lab-exercises.md` |
| M3 Free lab (combine to discover), reaction book, periodic table | planned | `plans/M3-sandbox-and-elements.md` |
| M4 First areas (content) | planned | `plans/M4-first-areas.md` |

## Origin
The code base was copied from Lernwelten (`hilderonny/lernwelten`, state Dec 2026) and is now independent: no shared package, no references back. Changes in one project are not carried over automatically.

## Modules

### Content (`src/content/`)
- `areas.json` (`AreaIndex`): default `theme` (`primary`/`accent` palette keys, `biome`, emoji `icon`) and `areas` (ids in display order).
- `areas/<id>/area.json` (`Area`): `id`, `title`, `description`, `audience {minAge, maxAge}` (advisory only), `theme?` (partial override), `badgeIcon?` (16×16 sprite id; default: biome landmark), `unlock {minLevel?, after?: [areaId]}`, `lessons[]` (path order, only existing files).
- `areas/<id>/outline.json` (`Outline`): `areaId`, `lessons [{ id, title, topic, goals[] }]`; not loaded by the app (checker and dev review page only, `outlines.dev.js`).
- `areas/<id>/lessons/<id>.json` (`Lesson`): `steps` interleave learn cards and exercises (`choice`, `multi`, `truefalse`, `gap`, `order`, `match`, `input`). Lessons are lazy-loaded; only titles are bundled eagerly (Vite plugin `lessonTitles` in `vite.config.js`).
- `index.js`: `areas`, `getArea`, `areaTheme`, `badgeOf`, `hasLesson`, `lessonFileIds`, `lessonTitle`, `loadLesson`, `areaLabel`.
- `checks.js`: pure content rules (lesson structure, outline consistency, unlock graph) used by the validator and the review page.
- `achievements.js`: definitions (`stat`, numeric `goal`, `category`), derived from the save only.

### Game rules (`src/lib/progression.js`) and grading (`src/lib/grade.js`)
- XP (10 per exercise on first clear, +20 flawless), stars, levels (`xpForLevel`), hearts per lesson (3, 4 from level 5, 5 from level 10), area unlock, badges, achievement stats. Pure and tested.
- `grade(ex, response)` and `solutionText(ex)` per exercise type.

### Save game (`src/stores/game.js`)
- Pinia store, persisted under **`chemiewelten.save`** (never `lernwelten.save`: both apps share the GitHub Pages origin). Shape `SaveGame` v1: `app: "chemiewelten"`, `version`, `profile {name, age}`, `xp`, `completed {"area/lesson": {stars}}`, `badges {areaId: {earnedAt, seen}}`, `achievements {id: {earnedAt, seen}}`, `seenLevel`.
- `migrateSave` validates on load and import; the `app` marker rejects foreign saves. Shape change → bump `SAVE_VERSION`, add a migration step.

### Views and navigation
- Bottom nav (`src/nav.js`, `BottomNav.vue`): „Lernen“ `#/` (area list, `HomeView`), „Labor“ `#/lab`, „Elemente“ `#/elements`, „Buch“ `#/book` (placeholders `SoonView` until M3), „Ich“ `#/me` (profile, hearts, badges, achievements, save export/import/reset).
- `#/area/:areaId` (`AreaView` + `AreaMap`): generated map, lessons unlock one after another; badge celebration (`BadgeDialog`).
- `#/area/:areaId/lesson/:lessonId` (`LessonView`): learn cards, exercises, lesson-local hearts, wrong answers re-queued, result with stars and XP, level-up/achievements (`RewardDialog`).
- Dev only: `#/review?area=<id>` (content review), `#/styleguide`.

### Pixel system (`src/pixel/`, `src/map/`)
- Palette (`palette.js`, the only place for colours, exposed as CSS variables by `css.js`), text sprites (`schema.js`), rasteriser (`raster.js`), sprite registry (`sprites/index.js`: icons incl. 8×8 nav icons and the 16×16 `map-marker`, area badge symbols `sprites/area-icons.js`, badge frames, biome tiles), badges (`badge.js`), area theme → CSS (`theme.js`).
- Biomes (`biomes/`): `lab` (lab floor, walkway, sink, benches, shelves, fume hood, safety shower, Erlenmeyer flask landmark).
- Map generator (`map/generate.js`, deterministic per area id) and renderer (`map/render.js`).

## Cross-cutting mechanisms
- **Fairness:** no timers, limits, currency or streaks; hearts are lesson-local; badges and achievements are never taken away.
- **Accessibility:** 360 px width, touch targets ≥ 44 px, status never by colour alone, `prefers-reduced-motion` disables animations.
- **Validation:** `npm run validate` (`scripts/validate-content.mjs` → `scripts/lib/check-content.mjs`) checks schema, ids vs. folders, outline consistency and the unlock graph; the same check runs in `npm test`.
- **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) runs tests, validate and build and deploys `dist/` to GitHub Pages on push to `main`. PWA via vite-plugin-pwa with its own `cacheId`.

## Decisions M1
- Copy and trim instead of a shared package; Chemiewelten evolves on its own.
- No worlds, no avatar, no items, no illustrations, no share/QR, no generator script (no AI calls).
- Own storage key, save marker and PWA cache id to avoid any collision with Lernwelten on the same origin.
