# M4: First areas (content)

> How to run: fresh session, "Setze `plans/M4-first-areas.md` um". Decisions in section 1 are final. All content is reviewed by the owner before publishing; work area by area and stop for review after each outline.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/content-guide.md`, `docs/inhalte-erstellen.md`, skills `gebiet-gliedern`, `lektionen-erstellen`, `pixel-art`.
2. Baseline: tests, validate, build green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Areas (order in `areas.json`) | 1 `labor` „Laborführerschein“ (10–14, open): every control with coach steps, then the same action without help; last lesson a mixed test without coach. 2 `stoffe` „Stoffe und Teilchen“ (10–12, after `labor`): states, mixing and separating, dissolving, particle model. 3 `molekuele` „Moleküle bauen“ (10–14, after `labor`): water, oxygen, methane, ethane, ethanol vs. dimethyl ether, CO₂ (double bond), N₂ (triple bond), ammonia, recap. 4 `verbrennung` „Feuer und Verbrennung“ (11–14, after `stoffe`): fire triangle, oxygen, oxides, balance equations, why water puts out fire. |
| Size | 5–8 lessons per area, 6–10 steps each, teach before you test, at most one new tool per lesson. |
| Mix | Interactive types are the core (≥ 50 % of exercises in areas 3–4); classic types (choice, gap, match …) for facts and recap. |
| Data | Extend `src/content/chem/` as the lessons need; every substance a lesson uses is in the data set; validator and tutorial guard green. |
| Art | Badge symbol per area via `/pixel-art`; learn-card pictures only where they help (if illustrations were kept, otherwise none). |
| Safety | Content-guide safety rules; virtual-only reactions get a „Warum nur virtuell?“ card. |

## 2. Steps
1. Per area: `/gebiet-gliedern <area>` → owner review → `/lektionen-erstellen <area>` → validate → owner review in `#/review?area=<id>`.
2. Check the free lab after `labor` + `molekuele`: enough to discover (M3 target).
3. README (areas list), `CLAUDE.md` status, `docs/architecture.md` Progress.

## 3. Acceptance
- [ ] Tests, validate, build green
- [ ] All four areas playable start to finish at 360 px; a new player gets through `labor` without outside help
- [ ] Owner review done per area
