---
name: pixel-art
description: Create or change Chemiewelten pixel art – text sprites for icons, area badge symbols, map tiles, decorations, landmarks, lab equipment, atoms, effects or a whole biome tileset. Use whenever new sprites are needed (new biome, new UI or nav icon, area badge symbol, lab sprite). Argument: what to draw, e.g. "biome lab", "icon nav-lab" or "badge labor".
---

# Pixel art

All game art is **text**: rows of characters, one character = one palette colour, `.` = transparent. No image files, no external assets.

## 1. Read first
- `src/pixel/palette.js` (32 colours with single-char keys; UI tokens; `PRIMARY_KEYS`/`ACCENT_KEYS`).
- `src/pixel/schema.js` (`Sprite`, `sprite()`, `recolor()`), one existing module of the same kind (`src/pixel/sprites/icons.js`, `src/pixel/sprites/badges.js`, `src/pixel/biomes/lab.js`).
- `docs/architecture.md` → "Pixel system".

## 2. Format
```js
export const flag = sprite('flag-red', `
  0RR.
  0RRR
  0RR.
  0...
`)               // more frames = more template strings; set `flag.fps = 4` to animate
```
- Ids: lowercase kebab-case, globally unique, prefixed by kind (`nav-…`, `area-…`, `lab-…`, `<biome>-…`).
- Every frame has exactly `h` rows of `w` characters; only palette keys and `.`.
- Never invent colours. Need a variation? Use a colour swap at render time (`swap: { a: 'E' }`) or `recolor()` instead of a copy.

## 3. Sizes
| Kind | Size | Notes |
|---|---|---|
| Map tile (ground, path, water, decoration, node) | 16×16 | decoration stands on the bottom rows |
| Landmark | 32×32 | centred on its anchor tile, bottom aligned; door in the middle |
| UI icon | 8×8 (or 16×16) | shown at ×2 to ×5 |
| Area badge symbol | 16×16 | drawn unscaled in the badge centre |
| Lab sprite (atom, glassware, burner, effect) | 16×16 (glassware up to 32×32) | sizes are fixed by the plan that needs them (M2) |

## 4. Style rules
- Light from the **top left**: highlight top/left, shade bottom/right (one step darker key).
- **1 px dark outline** (`0`) for characters, items, decorations, landmarks and icons. **No outline** for ground, path and water tiles (they must tile seamlessly; avoid features on the outer pixel rows).
- Few colours per sprite (3–5 plus outline). No dithering gradients, no anti-aliasing.
- Effects (sparkle) may skip the outline.

## 5. Consistency rules (binding)
New art must look like it belongs to the existing set. Before drawing, render the existing sprites of the same kind (style guide or a contact sheet) and compare side by side; after drawing, compare again. `test/pixel.test.js` checks the measurable parts.

**Biome** (compare with all files in `src/pixel/biomes/`)
- `background`: a light palette key with AA contrast to ink that **no other biome uses** (test). It is also the page background and the inner field of every badge using that biome.
- 3 ground variants of one base colour (variant 0 is plain, ~60 % of the map; 1–2 add small details), no outline, seamless, no features on the outer rows.
- `path` and `water` (or a stand-in such as a rug) seamless, no outline; `pathEdge` a darker key that frames the path.
- ≥ 4 decorations (16×16, 1 px `0` outline, standing on the bottom rows, 3–5 colours, light top left), each a different object typical of the place.
- Landmark 32×32: one building/object, bottom aligned, door in the middle, outline.
- Nodes: never draw new ones. `open` and `locked` are the `lab` sprites unchanged (via `recolor(..., {})`); `done` is the same shape with the **red flag unchanged** and only the stone recoloured to the biome colour (base, shade, highlight), e.g. `recolor(tech.tiles.node.done, { … })` (test).

**Area badge symbol** (compare with all of `src/pixel/sprites/area-icons.js` once it exists, and look at the composed badges in the style guide)
- One object, centred, filling the 16×16 field (≥ 12 px in its larger dimension, test), chunky shapes, no thin 1 px details except an outline-like line (string, rope).
- 1 px `0` outline around the whole silhouette (only effects like steam or sparkles may skip it); 2–5 colours besides the outline (max 7, test); highlight top left, shade bottom right.
- Main colour must stand out against the biome `background` (the inner field) and must not be the theme's `accent` (the ring around it), so the symbol does not melt into the badge (test).
- The motif matches the area's emoji (change the emoji if you change the motif) and is **not used by any other area**.
- Symbols are clearly different in shape **and** main colour. Main colour = the most frequent colour besides the outline; it should be unique, must not be the theme's `accent` and must not be the biome `background`.
- At 16×16 many round objects with a handle look alike (hand mirror, magnifier, light bulb, lollipop). Compare the silhouette with all existing symbols, not only the motif name; if it can be mistaken for another symbol, pick another motif.

**Achievement icon** (`ach-*` in `src/pixel/sprites/icons.js`)
- One icon per category, 16×16, same rules as badge symbols.
- Colours only `R`/`r`/`Y`/`y` plus neutrals and outline, because the unearned version is the `GREY` recolour (`R→3, r→2, Y→4, y→3`); a colour outside this map would stay coloured when unearned.
- New achievements reuse an existing category (and its icon) unless the owner decides on a new category; achievements stay derived from the save only (see `CLAUDE.md`).

## 6. Register
- **Icon:** `src/pixel/sprites/icons.js` (+ `icons` list).
- **Area badge symbol:** 16×16, id `area-<area>`, in `src/pixel/sprites/area-icons.js` (create it with an `areaIcons` list and add that list to `src/pixel/sprites/index.js` the first time), modelled on the area's emoji; set `"badgeIcon"` in that `area.json`. It sits on the biome background inside the badge, so keep the dark outline. Check it in the style guide section „Abzeichen“.
- **Lab sprites:** in `src/pixel/sprites/lab.js` (`labSprites`). Colour keys swapped at draw time: atom template `B`/`b` (element colours from `elements.json`; atoms are generated in `sprites/atoms.js`), beaker `c` (liquid), shelf looks and `flakes` `k` (substance colour) – keep those keys free for that purpose. Effects are small and drawn on the 96×64 lab stage at ×3; check them in the style guide section „Laborbank“.
- **Biome:** (rules in section 5) new file `src/pixel/biomes/<id>.js` exporting `{ id, name, background, pathEdge, tiles: { ground: [≥3], path, water, decorations: [≥4], landmark, node: { open, done, locked } } }`; add it to `src/pixel/biomes/index.js` and its id to `BIOMES` in `src/content/schema.js`. `background` must give AA contrast with dark text (test). Node sprites via `recolor` as described in section 5.
- **Lab sprites** (M2): `src/pixel/sprites/lab.js` (+ list in `sprites/index.js`); atoms are one template recoloured per element.
- Map layout is generated (`src/map/generate.js`); never hand-place tiles.

## 7. Check
1. `npm test` — sprite schema, sizes, biome completeness, badge symbol rules.
2. `npm run dev` → `#/styleguide`: look at the sprite at ×4, the badges and the biome sample map. Adjust until it reads clearly at small size.
3. Commit (`art: …`) and tell the owner what to look at in the style guide.
