# M8: Area „Kohlenstoff-Welt“ (organic chemistry light)

> How to run: fresh session, "Setze `plans/M8-organik.md` um". Decisions in section 1 are final. Stop for owner review after the outline and after the lessons.

## Why
- **The core mechanic:** building molecules is the most hands-on part of the game, but „Moleküle bauen“ ends with ethanol and its isomer. This area gives the builder more to do: series, functional groups, triple bonds in carbon compounds.
- **School relevance:** alkanes, alcohols and acids are standard in grades 9–10; older players (13–14) get a demanding area.
- **Unused data:** dimethyl ether is only a build target so far; it moves onto a lab shelf here.

## 0. Read first
As in M5; baseline green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Area | id `organik`, „Kohlenstoff-Welt“, 12–14, `unlock.after: ["molekuele", "verbrennung"]`, last in `areas.json`. |
| Lessons (7–8) | Alkane series methane–propane, names and formula pattern · bent chains on the grid · methanol vs. ethanol (methanol is poisonous, virtual only) · ethene and ethyne (C=C, C≡C) · acetic acid: the COOH group · fuels compared (methane, propane, ethanol) · isomers again · recap. |
| Builder limits | Grid stays 5×5, molecules ≤ 12 atoms (schema). Butane is out of scope: on a square grid every C with four bonds uses all four sides, so a C₄ chain only fits straight (H–C–C–C–C–H = 6 cells, grid has 5), and branched isobutane fits no square grid at all (neighbouring CH₃ groups would need the same cell). A 6-column grid plus a 14-atom limit would allow butane; that is a separate decision. |
| Data | New substances with molecules: methanol, propane (gas, burns), ethyne; reactions propane burning, methanol burning; acetic acid already exists. |
| Mix | ≥ 60 % interactive (mostly `build`). |
| Art | Badge symbol via `/pixel-art` (e.g. a carbon chain). |

## 2. Steps / 3. Tests / 4. Docs / 5. Acceptance
As in M5. Builder layouts for every new molecule must fit the 5×5 grid; check them when writing the lessons.

## Status
- [x] Tests, validate, build green; browser test passes (72 lessons); unused-substance check is now an error
- [ ] Owner review of lessons
