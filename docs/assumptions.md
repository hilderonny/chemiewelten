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
