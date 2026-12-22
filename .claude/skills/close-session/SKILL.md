---
name: close-session
description: Finish a working session so the next fresh session can continue without this conversation - update status and docs, run checks, commit and push. Use at the end of every session, after a milestone, or when the owner says the session is done.
---

# Close a session

1. `docs/status.md`: update milestone states and "Now"; new ideas and blocking questions go into milestone rows (decision 0001). Describe the state, not the story. Over the limit → move finished detail to `docs/archive.md`.
2. Docs that the changes affect: `docs/architecture.md`, `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `docs/glossary.md`, `README.md` (German, user-facing). Decisions of the owner have a file and index row in `docs/decisions/`, assumptions a row in `docs/assumptions.md`.
3. Anything the next session would otherwise have to rediscover (a trap, a half-finished step) goes into "Now" in `docs/status.md`. A process insight that may help the template goes to `docs/lessons-learned.md` (decision 0001).
4. `npm run check` must be green. Fix causes; never skip a test or raise a limit.
5. Commit code and docs together, push as the "Workflow" section of `CLAUDE.md` says.
6. Tell the owner in a few lines: what is done, what was assumed, what needs their decision. After a finished milestone, recommend a fresh session for the next one, unless the work runs in a Claude project, which starts a new thread per task anyway (decision 0001).
