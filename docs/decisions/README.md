# Decisions

Decisions of the owner that outlive a milestone, one file each: `NNNN-short-title.md` (four digits, no gaps, never renumbered). `test/meta.test.js` checks files and index. Older decisions stay where they are: section 1 of each plan and "Decisions Mx" in `docs/architecture.md`. Claude's assumptions are in `docs/assumptions.md`.

## Format
```markdown
# NNNN – <title>

- **Status:** accepted | superseded by NNNN
- **Date:** YYYY-MM-DD

## Context
## Decision
## Rationale
## Alternatives
```

A changed decision gets a new file; the old one is kept with `Status: superseded by NNNN`. Never rewrite an accepted decision.

## Index
| No. | Title | Status |
|---|---|---|
| [0001](0001-process-from-template.md) | Development process taken over from the project template | accepted |
| [0002](0002-push-directly-to-main.md) | Push directly to `main` | accepted |
