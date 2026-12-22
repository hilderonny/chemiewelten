---
name: implement-plan
description: Implement an approved milestone plan from plans/ without follow-up questions. Use when the owner says "Setze plans/Mx-….md um" or asks to implement a planned milestone. Argument: the plan file or milestone id.
---

# Implement a plan

1. Read the plan and everything its section "0. Read first" lists. Verify the baseline (clean tree, `npm run check` green).
2. Set the milestone to `in progress` in `docs/status.md`.
3. Work through "Steps" in order. Decisions in the plan are binding.
4. Missing detail: make the smallest sensible assumption and append it to `docs/assumptions.md`. Stop and ask only if the plan contradicts itself or a wrong guess would be expensive to undo.
5. Write the tests of section "4. Tests". A new rule that a machine can check gets a test.
6. Look at the result in the running app at 360 px width, not only at test output. Lessons or exercise components changed → `npm run e2e` for the affected areas.
7. Review the milestone's changes with `/code-review` (subagents, decision 0001); fix confirmed findings, record skipped ones under "Now" in `docs/status.md`.
8. Tick every box in "Acceptance", then finish with `/close-session`.
