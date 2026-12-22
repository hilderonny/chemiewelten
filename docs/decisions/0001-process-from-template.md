# 0001 – Development process taken over from the project template

- **Status:** accepted
- **Date:** 2026-12-22

## Context
The owner wants the process rules of `hilderonny/kiprojektvorlage` (template version 3) here wherever they were missing. Existing rules of this project stay.

## Decision
Taken over (reasons: decision with the given number in the template):

- `docs/status.md` with the milestone table as the only work list (0005); `LL` is always its last row, agenda in `docs/lessons-learned.md` (0006).
- One file per decision with context and alternatives (0004).
- Word limits for instructions, enforced by `test/meta.test.js` (0002).
- Quiet `npm run check`, run by a pre-commit hook and CI; one session per milestone; subagents only for the milestone-end review and broad research (0007). Development model Opus (0001).
- Approved mockups before a UI milestone, stored in `plans/Mx-mockups/` (0010).
- The repository is the source; project memory holds only pointers (0011).
- Skills `/plan-milestone`, `/implement-plan`, `/close-session`, `/change-process`.

Where the template contradicts existing rules, the project's rule stays: assumptions 39–42 in `docs/assumptions.md`.

Not taken over: `/start-project` with `docs/spec.md` (0003; the project is running, `CLAUDE.md` holds goal and boundaries) and the hosting question (0008; the project already deploys to GitHub Pages).

## Rationale
Sessions find state, decisions and procedure in fixed places, and checks keep the instructions from growing or going stale.

## Alternatives
- Copy the template files unchanged: would drop or duplicate existing rules.
- Only mention the rules in `CLAUDE.md`: longer always-loaded text without enforcement.
