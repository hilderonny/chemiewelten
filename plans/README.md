# Plans

Each milestone gets a file `Mx-<short-name>.md`, written with `/plan-milestone` and implemented with `/implement-plan`. Plans come out of discussions with the owner and are written (in English) so that a **fresh Claude Code session** can implement them without follow-up questions. The owner starts it with:

> "Setze `plans/Mx-<short-name>.md` um."

- A milestone fits into one session. Larger → split into Mxa, Mxb.
- A plan names files, data shapes and tests; it does not repeat what the docs already say.
- A milestone that changes what users see has approved mockups in `plans/Mx-mockups/` (images and the code that drew them); the plan names them as binding.
- Plans up to M8 predate this template and stay as they are.

Decisions in a plan are binding and are not renegotiated during implementation. If something is missing, the session makes an assumption and records it in `docs/assumptions.md`.

## Template

```markdown
# Mx: <title>

> How to run: fresh session, "Setze `plans/Mx-….md` um". Decisions in section 1 are final.

## 0. Read first
1. `docs/status.md`, `docs/architecture.md`, `docs/decisions/README.md`, `docs/assumptions.md` (next free number), `docs/content-guide.md` (if content is involved).
2. Affected files: …
3. Baseline: `git status` clean; `npm run check` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|

## 2. Target state
What the player sees/can do afterwards. Data shapes (schema changes), rules.

## 3. Steps
1. …

## 4. Tests
New/changed tests, wiring guards.

## 5. Docs
`docs/architecture.md` (modules, decisions Mx), `docs/status.md`, `docs/assumptions.md`, `CLAUDE.md` (conventions), `docs/content-guide.md` / `docs/inhalte-erstellen.md` if affected.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the browser at 360 px width (tap and keyboard where interactive)
- [ ] Docs and `docs/status.md` updated in the same commit

## 7. Do not build
…
```
