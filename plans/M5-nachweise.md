# M5: Area „Nachweise und Fällungen“

> How to run: fresh session, "Setze `plans/M5-nachweise.md` um". Decisions in section 1 are final. Content is reviewed by the owner: stop after the outline (`/gebiet-gliedern`), then after the lessons (`/lektionen-erstellen`).

## Why
- **Unused data:** 13 of the 16 substances no lesson uses belong here (silver nitrate, lead nitrate, potassium iodide, barium chloride, cobalt chloride paper, starch, iodine, bromine, helium, neon, argon, gold, sodium fluoride). Without them 10 elements (He, F, Ne, Ar, Co, Br, I, Ba, Au, Pb) and 8 reactions can never be discovered, so the achievements „Das volle Buch“ and „Alle gefunden“ are unreachable.
- **Gap in the curriculum:** precipitation and detection reactions are a core school topic; the area ties together the tests met so far (lime water, glowing splint, oxyhydrogen test, red cabbage).

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/content-guide.md`, skills `gebiet-gliedern`, `lektionen-erstellen`, `pixel-art`.
2. Baseline: `npm test`, `npm run validate`, `npm run build` green; note the test count and the validator warnings.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Area | id `nachweise`, „Nachweise und Fällungen“, 11–14, `unlock.after: ["saeuren-laugen"]`, 6th in `areas.json`. |
| Lessons (7–8) | What a detection test is · gas tests recap (glowing splint, oxyhydrogen, lime water) · precipitation: chloride with silver nitrate, sulfate with barium chloride · golden rain (lead nitrate + potassium iodide, virtual only) · starch with iodine · water with cobalt chloride paper · what does not react: noble gases and gold (no-reaction hints), fluoride in toothpaste · recap. |
| Data | Use the existing reactions; add only what a lesson needs (e.g. a bromine reaction if bromine is taught beyond „liquid halogen“). Every one of the 13 substances is on a lesson shelf. |
| Mix | ≥ 50 % interactive exercises (lab, balance). |
| Art | Badge symbol via `/pixel-art` (e.g. a test tube with a precipitate). |
| Safety | Lead, barium, silver and bromine compounds are virtual only, each with a learn card line. |

## 2. Steps
1. `/gebiet-gliedern nachweise` → owner review → `/lektionen-erstellen nachweise` → owner review in `#/review?area=nachweise`.
2. Play every lesson at 360 px.

## 3. Tests
Extend `test/freelab.test.js`: after all areas, every discoverable element is discoverable. If after this milestone the validator reports no unused substances, turn that warning into an error (assumptions 10/24).

## 4. Docs
README area table, `CLAUDE.md` status, `docs/architecture.md` Progress, assumptions.

## 5. Acceptance
- [x] Tests, validate, build green
- [x] All lessons playable at 360 px
- [x] Owner review of outline and lessons
