---
name: gebiet-gliedern
description: Create a new Chemiewelten area (learning path such as "Laborführerschein") or revise the curriculum (outline.json) of an existing one – area.json (title, audience, unlock, badge symbol) plus the ordered lessons with topic and goals. Use when the owner asks for a new area or to plan, extend or change the lessons of an area. Argument: area id, e.g. "molekuele".
---

# Gebiet gliedern

Goal: a reviewed area with outline. **No lesson files are written here** – that is `/lektionen-erstellen`.

## 1. Read first
- `CLAUDE.md`, `docs/inhalte-erstellen.md`, `docs/content-guide.md` (especially "Outline", "Age-appropriate teaching" and the subject rules), `src/content/schema.js` (`AreaIndex`, `Area`, `Outline`).
- `src/content/areas.json` (area order, default theme), this area's `area.json` and, if present, its `outline.json` and the list of existing lesson files.
- Outlines of the areas listed in `unlock.after` (and earlier areas in `areas.json`): this area starts where they end; do not repeat their lessons, build on their goals.
- Existing lesson ids must stay unchanged (saves reference them as `area/lesson`); never reorder or remove lessons that already have a file unless the owner explicitly says so. Area ids are in saves too: never rename one.

## 2. Clarify (short)
Ask the owner in **one** message, offering defaults they can just confirm: for a new area title, description, age range, position in `areas.json` and prerequisites (`unlock.after`); for every area focus and order of topics and the number of lessons (default 5–8). Skip what was already given.

## 3. Write
- New area: folder `src/content/areas/<area>/`, `area.json` (`id`, `title`, `description`, `audience`, `unlock`, `lessons: []`, optional `theme` override), id added to `areas.json` `areas` at the agreed position. A badge symbol (`badgeIcon`, 16×16) is drawn with `/pixel-art` after the owner approved the area; until then the badge shows the biome landmark.
- `outline.json`: `areaId`, `lessons: [{ id, title, topic, goals[] }]` in path order.
- Lesson ids: short kebab-case English, unique in the area, stable.
- `topic`: one sentence what the lesson covers. `goals`: 2–4 checkable statements „Du kannst …“.
- Progression: each lesson builds only on earlier lessons of this area and on the prerequisite areas; the first lesson needs only those.
- Fit the age of `area.audience`: the younger, the smaller the steps (one concept per lesson) and the more concrete the goals.
- Plan where the controls of the interactive exercises (molecule builder, lab bench and its tools, equation balance) are introduced: each control once, in the first lesson that needs it (coach steps), never before the player can understand what it does. Name it in that lesson's `topic`. Goals that are about doing chemistry (build, experiment, balance) should be checkable with the interactive types.
- Check that the substances and reactions the area needs exist in `src/content/chem/` or list the missing ones for the lesson session.
- Do not change `area.json` `lessons` here (it lists only lessons whose file exists).

## 4. Check
`npm run validate` and `npm test` must be green. Optional: `npm run dev`, then `#/review?area=<area>` shows the outline with all lessons as „fehlt noch“.

## 5. Present
Show the outline compactly as a table (lesson title → goals) and ask for approval or changes. Apply changes and show again until approved.

## 6. Finish
Commit (`content: outline <area>`), push to the working branch. Then continue in the same session with the skill `lektionen-erstellen` for this area (the approval of the outline is the go-ahead). Only if the owner wants to stop here, tell them the next step: `/lektionen-erstellen <area>`.
