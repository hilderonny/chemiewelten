# Content guide

Binding rules for all learning content, written by Claude Code sessions with
the skills `/gebiet-gliedern` and `/lektionen-erstellen`. Taken over from Lernwelten
and trimmed to areas without worlds; chemistry rules come with M2 and M4.

## Language and tone
- All learner-facing text is **German**, natural and correct, informal address **„du“**.
- Friendly, encouraging, never condescending. No sarcasm, no pressure ("schnell!", "nur noch heute").
- Match vocabulary and sentence length to the target age (see „Age-appropriate teaching“).
- Technical terms are introduced before they are tested.
- **Teach before you test:** every fact, term or rule an exercise asks for must have been taught on a learn card of this lesson or in an earlier lesson. Explanations after answering only deepen; they never introduce what is tested.

## Age-appropriate teaching
Write for the **lower end** of the area's age range. What the learner can be expected to know and think:
| Age | Thinking | How to teach |
|---|---|---|
| 8–10 | Concrete; abstract terms need something tangible. | One idea per card, sentences ≤ 12 words. Every new concept gets an everyday **analogy** (box, note, light switch). Avoid symbols and jargon beyond what is taught. |
| 11–13 | Starts handling abstractions when anchored in something familiar. | Introduce every abstract concept (type, condition, case, tense) with an analogy, then the exact term. Name where a word comes from as a memory aid. Hide technical noise (show a formula, explain only the part that matters). |
| 14+ | Abstract reasoning, rules and exceptions. | Analogies optional; may state rules directly and compare cases. |
- **Analogies:** list them under „Subject rules“. Taken from the learner's everyday life (school, sport, kitchen, games), not from adult work life. One analogy per concept and **reuse it** across lessons (e.g. atom = Baustein); never switch images for the same thing. Say where the analogy stops if that matters for the exercises.
- **Cognitive load:** at most one new term per card; new symbols or syntax always next to an example. Exercises on a new idea start with recognising (`choice`, `truefalse`) before recall (`input`, `gap`).
- **Prior knowledge:** assume only what earlier lessons taught and what the school curriculum gives by that age (e.g. no negative numbers, percentages or English grammar terms at 10).
- **Abstract output or notation** (error messages, technical formats, grammar tables) is shown once and explained in plain words; exercises ask for the essential part only.

## Accuracy
- Only well-established facts. No contested claims, no edge cases presented as rules.
- If a simplification is needed for the age group, it must not be wrong (simplify, don't falsify).
- Numbers, dates and names must be exact. Physics uses SI units with German notation (Komma als Dezimaltrenner).
- Chemistry: formulas, valences and equations must be correct; simplified models (e.g. atoms as balls) are named as models.

## Lesson structure
- One lesson = one focused topic, 3–5 learn cards and 6–10 exercises, playable in about 5–8 minutes.
- `intro`: one sentence on the start screen saying what the learner will learn („Du lernst, …"). It teaches nothing; teaching happens on learn cards.
- `steps` interleave **learn cards** and exercises: teach one idea on a card, then test it with 1–3 exercises, then the next card. The lesson starts with a learn card and ends with an exercise; at most 4 exercises in a row.
- Difficulty rises gradually: recognise → recall → apply.
- Mix at least 4 different exercise types per lesson. Don't use the same type more than twice in a row.

### Learn cards (`type: "learn"`)
- `title`: short heading. `text`: 2–5 short sentences (max. 600 characters) explaining **one** idea with an everyday example; a blank line (`\n\n`) starts a new paragraph, `` `backticks` `` mark inline code. There is no other markup: no bold (`**` shows literally), a single `\n` renders as a space; write short lists as one paragraph per line (separated by `\n\n`). Backticks also work in a lesson's `intro`, every `prompt`, `truefalse.statement`, `choice`/`multi` options and `explanation` (not when the exercise has `format: "code"`: then options and statement are shown literally in monospace).
- `code` (optional): an example shown in monospace below the text (e.g. a reaction equation).
- `tip` (optional): the one key fact as a „Merke"-sentence; this is what the following exercises check.
- Cards are read once, are not graded and cost no hearts. Write them for someone who has never heard of the topic.
- Every exercise has an `explanation` (1–2 sentences) that teaches *why*, not just repeats the answer.

## Exercise type rules
| Type | Rules |
|---|---|
| `choice` | 3–4 options, exactly one correct, plausible distractors of similar length. No "alle oben genannten". |
| `multi` | 4–5 options, 2–3 correct. Prompt makes clear that several answers are possible. |
| `truefalse` | A single, unambiguous statement. No double negations. |
| `gap` | Exactly one `___` per entry in `answers`. 2–3 distractors that fit grammatically but are wrong. If several gaps are interchangeable (a list joined by „und“/„oder“), set `anyOrder: true`; otherwise every gap must have exactly one correct word. |
| `order` | 3–6 items listed in the **correct** order (the app shuffles). The order must be objectively determined. |
| `match` | 3–5 pairs, every right side unique. |
| `input` | Answer is 1–3 words. List common spelling variants in `answers` (grading ignores case and extra spaces). |
| `build` | `elements`: the tray (builder elements only, the needed ones plus at most 1–2 extra). `target: { substance }` when exactly that molecule counts; `target: { formula }` when every isomer counts, `accept` to allow only some of them. At most 12 atoms, no rings (5×5 grid, neighbour bonds). Chains of C atoms with four partners cannot bend on the grid: at most three C in a row (propane), branches only where the neighbours' H atoms do not need the same cell (isopropanol fits, butane and isobutane do not). `test/e2e-layout.test.js` checks every build target. |
| `lab` | `shelf` 2–6 substances, `tools` only those the task needs. `goal: { reaction: [ids] }` (one must happen; the validator checks it can) or `goal: { question }` (experiment, then answer what was observed). The prompt says what to do, not which button. |
| `balance` | `reaction` with an equation of 2–5 substances; the answer is the smallest whole-number coefficients (data guarantees them). |

### Coach (interactive exercises)
- The first exercise that uses a control introduces it with a coach step (`target` = tool id): `tray`, `stage`, `bond`, `check` for `build`; `shelf`, `beaker`, `check` plus each used tool (`heat`, `stir`, `catalyst`, `light`, `current`) for `lab`; `coef`, `check` for `balance`. The validator rejects a tool used before its coach step.
- 1–5 steps, each one short instruction (du). Prefer a real event as `until` (`atom-placed`, `bond-changed`, `added`, `heat-on`, `stirred`, `catalyst-added`, `light-on`, `current-on`, `reaction`, `coef-changed`); use `tap` (button „Weiter“) only for explanations.
- Coached exercises cost no hearts; later exercises of the same type without coach are the real check. `hint` (optional) replaces the default help of the „?“ button.

### Code in exercises
- Every type may have `code`: a snippet shown as a code block below the prompt (no syntax highlighting; keep lines ≤ 40 characters where possible, long lines scroll inside the block).
- `format: "code"` renders the answer elements (options, gap text and chips, order items, match items, statement, input) in monospace. Use it whenever answers are code or program output; otherwise omit it (default `text`).
- Put the snippet in `code`, not in `prompt`. In `gap` exercises with code, the `___` placeholders go into `text` (which then holds the code).
- Use `\n` for line breaks and spaces (never tabs) for indentation in JSON strings.

## Safety and appropriateness
- No violence, discrimination, frightening or adult content, also not in examples.
- Dangerous substances and reactions appear only virtually, with a learn card explaining why they are not tried at home.
- Anything resembling a home experiment says „Nur zusammen mit Erwachsenen ausprobieren.“ Never give instructions for producing dangerous substances.
- No real persons in invented anecdotes. No brands as examples unless the topic requires it.

## Area design (for authors)
- An **area** is one learning path (e.g. „Laborführerschein“, „Moleküle bauen“) with a recommended age range (advisory only) and optional prerequisites (`unlock.after`, area ids). Its order in the game is `src/content/areas.json`.
- The default theme (`primary`/`accent` palette keys, emoji `icon`, `biome`) is set in `areas.json`; an area may override single fields.
- Order areas from basic to advanced; a follow-up area starts where its prerequisites end and does not repeat them.

## Outline
The curriculum of an area lives in `areas/<area>/outline.json` (schema `Outline`) and is approved by the owner before lessons are written.
- **Learning path:** the first lesson needs only the prerequisite areas (or no prior knowledge); every lesson builds only on earlier ones.
- **Progression:** one new idea per lesson; later lessons combine earlier ideas. Plan a review lesson every 5–8 lessons and at the end of the area.
- **Size:** 6–10 lessons per new area; extend later rather than planning everything at once.
- **Ids:** short kebab-case English, unique within the area, never changed once a lesson file exists (save games reference them).
- `topic`: one sentence what the lesson covers. `goals`: 2–4 checkable statements starting with „Du kannst …" (e.g. „Du kannst die Formel von Wasser nennen."). Every goal must be testable by exercises.
- `area.json` `lessons` lists only lessons whose file exists, in outline order.

## Subject rules
### Chemistry
- **Formulas in text** with Unicode subscripts (H₂O, CO₂, Ca(OH)₂); in data files (`formula`) ASCII (`H2O`, `Ca(OH)2`), the app converts.
- **Model level:** atoms as balls with a fixed number of bonds (valence: H 1, O 2, N 3, C 4, F/Cl/Br/I 1, S 2); no charges, lone pairs or orbitals. Salts and ions only as substances with name and formula.
- **Data first:** every substance, reaction and element used in a lesson exists in `src/content/chem/`. New reaction → reactants, conditions, products, balanced equation, effects, a German `text` (explains what happens and why) and a `hint` (riddle, does not give away the reactants by name). New element in a substance → `discoverable: true` and a `fact` (one sentence a 10-year-old understands).
- **`hint`** (reaction book, before discovery): a short riddle in everyday words; it points to the situation or observation („Zwei Gase, ein Funke – und es knallt.“), never names all reactants or the product.
- **`fact`** (element card): one true sentence about where a child meets the element or what makes it special; no numbers a 10-year-old cannot place.
- **Chains** (`chains.json`): 3–4 reactions where each step uses a product of the one before, ideally returning to the start substance; a chain gets an achievement, so name it like a title („Kupfer im Kreis“).
- **Free lab:** every substance a lesson uses (lab shelf, build target, balance reaction) joins the free-lab shelf once the lesson is done; plan shelves so the free lab grows with the areas.
- **Safety:** substances that are dangerous for children carry `danger`; lessons using them include a learn card or tip that this happens only in the virtual lab. Household experiments get „Nur zusammen mit Erwachsenen ausprobieren.“
