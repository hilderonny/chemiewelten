# Assumptions

Numbered; append new ones, never renumber.

| # | Assumption | Reason |
|---|---|---|
| 1 | The save game uses its own `localStorage` key `chemiewelten.save` and carries `app: "chemiewelten"`; import rejects files without it (e.g. a Lernwelten save). | Both apps are served from the same origin on GitHub Pages and share `localStorage`; keys must never collide (owner request). |
| 2 | The PWA uses its own workbox `cacheId` (`chemiewelten`) and manifest `id`. | Same origin as Lernwelten; caches and installs must stay separate. |
| 3 | Until the biome `lab` is drawn, the `tech` biome from Lernwelten is used as a placeholder (same ids and look). | M1 takes over code first; art follows in `plans/M1b-art.md`. |
| 4 | The map marks the current lesson with the `arrow-down` icon (arrow-right transposed) instead of an avatar. | No avatar in Chemiewelten (owner decision); a lab figure may be drawn later (M1b). |
| 5 | Nav icons of „Labor“, „Elemente“ and „Buch“ reuse `flame`, `sparkle` and `book` until dedicated icons exist (M1b). | Navigation is final from M1, art comes later. |
| 6 | Learn card illustrations were not taken over. | Not needed for M1; can be added later as a plan if pictures prove useful. |
| 7 | The demo lesson `labor/sicher-im-labor` (lab safety) stays until M4 replaces the area content; its id may be dropped then because no published saves exist yet. | Needed so the app runs end to end in M1. |
| 8 | Assumptions 3–5 are resolved by M1b: biome `lab` replaces `tech`, the map marker is the 16×16 lab figure `map-marker`, the nav icons are `nav-lab`, `nav-elements`, `nav-book`. Nav icons stay 8×8 (not 16×16 as written in the plan) to match `nav-learn` and `nav-me`. | Consistent bottom navigation. |
| 9 | The M2 data set has 30 discoverable elements (plan: ~40), 91 substances and 54 reactions covering every kind and effect. | Only elements that occur in real school reactions of the data are discoverable; more come with the M4 areas. |
| 10 | „Every substance reachable“ is a validator **warning** until M4: most substances are on no lesson shelf yet. | Only the sample lesson exists; making it an error now would block validation. Turn it into an error once the M4 areas are written. |
| 11 | `dissolving` and `indicator` reactions may omit `equation`; mixtures (red cabbage juice, starch) have no `formula`. | Dissolving does not change the substance and indicator colours are not school-level equations. |
| 12 | A catalyst is a substance given with the „Katalysator“ tool (not counted in the beaker); in the zinc–iodine reaction water acts as catalyst. | Keeps `react` simple: the condition names the exact substance. |
| 13 | A mistake in a coached exercise costs neither a heart nor a star. | Tutorials teach the controls; the plan only fixed hearts, stars follow the same idea. |
| 14 | The builder grid is 5×5 cells (48 px) with bonds only between orthogonal neighbours. | Fits 360 px at scale 3 with ≥ 44 px targets; enough for the school molecules of the data (≤ 9 atoms, no rings). |
| 15 | One reaction per player action; products stay in the beaker and can react with the next action. | Chains stay visible step by step and nothing cascades unexpectedly. |
| 16 | The sample lesson `labor/erste-experimente` uses all three interactive types with coach; M4 replaces the area content. | Plan M2 step 7. |
| 17 | Chain ids are English (`copper`, `lime`, `salt`), achievement ids `chain-<id>`; three chains, each of three reactions. A reaction „Kalk löschen“ (CaO + H₂O) was added for the lime chain. | Plan names `chain-copper`; the other two chains fulfil „at least three chains“. |
| 18 | Lesson substances for shelf and elements are lab shelves, build targets (`substance`, `accept`) and all substances of balance reactions; a build target given only as `formula` adds nothing. | „Substances used in exercises“; a formula target names no substance. |
| 19 | „≥ 15 reactions reachable after `labor` + first subject area“ is checked in M4; the validator warns about discoverable elements no player can reach yet. | Only the sample lesson exists in M3. |
| 20 | Element category colours are light palette keys (dark text on top); the category is also written in the legend, the list and the card. | Status never by colour alone. |
| 21 | `labor` has 9 lessons (plan: 5–8) and introduces light and current in one lesson. | Owner decision: every control in the first area, at most one new tool per lesson except the two simple switches. |
| 22 | The M2 sample lesson `labor/erste-experimente` was removed; `sicher-im-labor` keeps its id. | Its content is part of the real lessons; no published saves exist. |
| 23 | States of matter and separating methods are not reactions in the data (no reaction-book entries); they are taught with classic exercises. | They are physical changes; the reaction book stays chemistry only. |
| 24 | Substances no lesson uses and no reaction makes (e.g. helium, gold, sand) stay a validator **warning** (assumption 10 continued). | They are reserved for later areas; the M3 target is covered by tests instead: ≥ 15 reactions after `labor` + one subject area, every chain reachable after all areas. |
| 25 | Gap exercises may set `anyOrder: true` for interchangeable answers (owner feedback). | „nicht gegessen und nicht getrunken“ is right in both orders. |
| 26 | Lab shelf: one tap puts a substance into the beaker, a second tap takes it out again; the beaker is no longer a target and there is no drag in the lab (owner decision). Products not on the shelf leave the beaker only with „Leeren“. | Simpler on phones; drag clashed with scrolling. A reacted substance is gone, so tapping it again adds fresh substance (nothing reverses a reaction). |
| 27 | The molecule builder has no drag either: tap an atom in the tray, then a free cell (owner decision). | Same reason as 26; one way of input everywhere. |
| 28 | Browser test with Playwright (dev dependency, pinned to the preinstalled 1.63) as `npm run e2e`, not part of `npm test` and not in the deploy workflow. | It needs a browser; run it after content changes (skill `lektionen-erstellen`). |
| 29 | M5 added the reactions „Brom löst sich“ (bromine water) and „Sulfat in Schwefelsäure“ (barium chloride + sulfuric acid); shelves never combine substances whose real reaction is missing in the data (e.g. silver nitrate with potassium iodide). | Otherwise the lab would show „Nichts passiert“ where real chemistry reacts. |
| 30 | After M5 every discoverable element can be discovered (tested); three substances stay unused (dimethyl ether, calcium, red iron oxide) for M7/M8, so the validator warning stays a warning until then. | Plan M5 section 3. |
| 31 | M6 data: citric acid (powder) dissolves to lemon juice, baking soda dissolves to a weakly basic solution, lemon juice + baking soda fizz (cold), vinegar dissolves lime, sugar chars to carbon and water in high heat (caramel only on the learn card). | Every kitchen substance on a shelf reacts as in reality; dry powders stay inert. |
| 32 | Home experiments in `kueche` (red cabbage juice, lemonade powder, salt crystals) use only household materials and always carry „Nur zusammen mit Erwachsenen ausprobieren.“; heating sugar and cleaners stay virtual. | Plan M6 safety decision. |
| 33 | M7 data: zinc and magnesium displace copper, zinc displaces iron, carbon reduces copper oxide, copper plating by electrolysis of copper sulfate solution. Shelves never pair a metal with a salt solution of a nobler metal whose reaction is missing (e.g. magnesium with iron sulfate). | The lab must follow the reactivity series exactly. |
| 34 | Electrons are taught only as „Teilchen, die von einem Stoff zum anderen wandern“; no charges, ions or half-equations. | Plan M7 model decision; age 12–14. |
| 35 | After M7 only dimethyl ether is unused (M8 puts it on a shelf); the validator warning stays until then. | Plan M5 section 3. |
| 36 | M8 replaces the planned lesson „bent chains“ with isopropanol (C₃H₈O, 12 atoms, fits the grid); bent carbon chains cannot exist on the square grid. | Every C with four partners uses all four sides; neighbouring H atoms would need the same cell. |
| 37 | The layout helper of the browser test places atoms depth-first with H first, so a branch is complete before another branch touches it (needed for isopropanol). | Mirrors how a player builds without stray docking. |
| 38 | With M8 every substance is used and every discoverable element reachable; the validator now reports both as errors for the app content (assumptions 10, 24 resolved). | Plan M5 section 3. |
| 39 | Assumptions stay numbered rows in this file; the template would give each its own file in `docs/decisions/`. | Plans and docs refer to these numbers; existing rules stay (decision 0001). |
| 40 | `CLAUDE.md` may have 1100 words instead of the template's 400. | The project conventions stay complete and always loaded; the limit still stops growth. |
| 41 | `docs/architecture.md` stays one file (limit 2000 words) instead of topic files of 800 words. | Skills and plans refer to it; it is split when it exceeds the limit. |
| 42 | The word limit for skills covers only the four process skills; the three content skills are longer and stay unchanged. Plans up to M8 are exempt from the template check. | They were written and approved before the process was taken over. |
| 43 | Sessions with an assigned branch open a pull request, others push to `main`. | The template asks the owner for the branching mode; until answered this fits both ways of working used so far. |
