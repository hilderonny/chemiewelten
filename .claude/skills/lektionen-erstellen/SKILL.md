---
name: lektionen-erstellen
description: Write the missing lesson files of one Chemiewelten area (learning path) from its approved outline.json, validate them and add them to area.json. Use when the owner asks to create, fill or regenerate lessons. Arguments: area id, optionally lesson ids (e.g. "labor", "molekuele wasser methan").
---

# Lektionen erstellen

Goal: complete, correct, validated lesson JSON files for an approved outline.

## 1. Read first
- `CLAUDE.md`, `docs/content-guide.md` (all of it), `src/content/schema.js` (`Lesson`, exercise types incl. `code`/`format`).
- The area's `area.json` and `outline.json`, **all existing lessons of that area** and of the areas in its `unlock.after` (to know which terms were already introduced and to keep style consistent).
- If the area has no `outline.json`: stop and tell the owner to run `/gebiet-gliedern <area>` first.

## 2. Scope
- Default: all outline lessons without a file, in path order.
- With lesson ids: only those. Overwrite an existing lesson only if the owner explicitly asked (lesson ids stay the same).
- More than 8 lessons: do them in batches of up to 4, validating after each batch.

## 3. Write each lesson
`src/content/areas/<area>/lessons/<lessonId>.json`, following the content guide exactly:
- `id` = file name, `title` from the outline, `intro` = one sentence „Du lernst, …", `audience` from the area unless the outline says otherwise.
- `steps`: **teach first, then test.** Start with a learn card (`type: "learn"`, ids `l1`, `l2`, …), follow each card with the 1–3 exercises that check it, then the next card. 3–5 learn cards, end with an exercise, never more than 4 exercises in a row.
- 6–10 exercises (ids `e1`, `e2`, …) covering **all goals** of the outline entry, rising difficulty, at least 4 different types, never the same type more than twice in a row.
- **Interactive types** (`build`, `lab`, `balance`, rules in the content guide): use them wherever the goal is doing chemistry (building, experimenting, balancing), at least one per lesson once the area has introduced them. The **first** exercise in the game that uses a control gets coach steps for it (check earlier areas and lessons in play order; `npm run validate` reports a missing introduction). Repeat the same type without coach as the real check.
- **Chemistry data:** every substance and reaction you use must exist in `src/content/chem/`. Add missing ones first (balanced equation, effects, `text`, `hint`; new elements with `fact`), then the lesson.
- **Age check:** write for the lower end of the lesson's age range („Age-appropriate teaching“ in the content guide). Every abstract concept gets an everyday analogy; reuse analogies already used in earlier lessons instead of inventing new ones.
- **Coverage check before saving:** for every exercise, name the learn card (this lesson) or earlier lesson that taught what it asks. If there is none, add it to a card or change the exercise.
- **Chemistry accuracy and safety:** only well-established school chemistry; formulas in text with Unicode subscripts (H₂O); dangerous reactions are virtual only, and a lesson using a substance with `danger` says so on a learn card (safety line); anything resembling a home experiment says „Nur zusammen mit Erwachsenen ausprobieren.“
- Every exercise has a teaching `explanation`. Use `format: "code"` only for formulas/equations shown monospace.
- Double-check every answer yourself (formulas, valences, balanced equations, facts).

## 4. Register and check
- Add the new lesson ids to `lessons` in the area's `area.json` in outline order (only lessons whose file exists). The validator rejects wrong order, listed lessons without file and lesson files without outline entry.
- `npm run validate` and `npm test` must be green. Fix and repeat.
- `npm run e2e -- --area <area>` must pass: it plays every lesson in the browser with the intended answers (catches unsolvable lab goals, molecules that do not fit the grid, coach steps that never end).

## 5. Report
For each lesson: title, number of learn cards, number and types of exercises, the analogies used, anything uncertain. Point the owner to the review page: `npm run dev`, then `http://localhost:5173/#/review?area=<area>` (dev server only).

## 6. Finish
Commit (`content: <area> lessons <ids>`), push to the working branch. Apply review feedback in the same session if the owner gives it.
