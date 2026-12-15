# M7: Area „Metalle und Elektronen“

> How to run: fresh session, "Setze `plans/M7-metalle-redox.md` um". Decisions in section 1 are final. Stop for owner review after the outline and after the lessons.

## Why
- **Largest reaction kind:** `redox` has the most reactions in the data, but so far they appear only as „metal burns“ or „metal dissolves“. This area explains the common idea: electrons move from one substance to another.
- **Completes the copper chain and thermite:** the copper cycle, thermite (red iron oxide, today unused) and calcium (unused) get a proper place.
- **Base for later topics:** batteries, rust protection and electrolysis need the reactivity series taught here.

## 0. Read first
As in M5; baseline green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Area | id `metalle`, „Metalle und Elektronen“, 12–14, `unlock.after: ["verbrennung", "saeuren-laugen"]`, after `kueche` in `areas.json`. |
| Lessons (7–8) | Noble and base metals (recap) · reactivity series by experiment (metal in salt solution) · copper cycle (copper → copper oxide → copper sulfate → copper) · winning metals from oxides (hydrogen, carbon, thermite, virtual only) · rust and rust protection (zinc coating) · electrolysis of water revisited, electrons in simple words · calcium and alkali metals in the series · recap. |
| Model | Electrons only as „Teilchen, die von einem Stoff zum anderen wandern“; no charges or half-equations in exercises. |
| Data | New: zinc + copper sulfate → zinc sulfate + copper; magnesium + copper sulfate; carbon reduces copper oxide (2 CuO + C → 2 Cu + CO₂). Calcium and red iron oxide on lesson shelves. |
| Mix | ≥ 50 % interactive. |
| Art | Badge symbol via `/pixel-art` (e.g. a metal bar with a spark). |

## 2. Steps / 3. Tests / 4. Docs / 5. Acceptance
As in M5. Add a test that the copper chain is completable with the shelves of `labor` + `metalle` alone.

## Status
- [x] Tests, validate, build green; browser test passes (64 lessons); copper chain test added
- [ ] Owner review of lessons
