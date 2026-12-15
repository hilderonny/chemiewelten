# M6: Area „Küchenchemie“

> How to run: fresh session, "Setze `plans/M6-kueche.md` um". Decisions in section 1 are final. Stop for owner review after the outline and after the lessons.

## Why
- **Everyday relevance:** children meet chemistry first in the kitchen; this area connects the lab to things they can see at home (baking, red cabbage, sugar, salt, starch).
- **Safe real experiments:** it is the one area where learn cards may suggest small experiments at home – always with „Nur zusammen mit Erwachsenen ausprobieren.“ That turns the game into an invitation to experiment, which was the original wish behind Chemiewelten.
- **Younger players:** with 10–12 years it gives the youngest players a second area after „Stoffe und Teilchen“.

## 0. Read first
As in M5; baseline green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Area | id `kueche`, „Küchenchemie“, 10–12, `unlock.after: ["saeuren-laugen"]`, after `nachweise` in `areas.json` (or 6th if M5 is not done yet). |
| Lessons (6–8) | Red cabbage as kitchen indicator (recap) · baking powder and baking soda (why dough rises) · lemonade powder: citric acid + baking soda · starch in potatoes and bread (iodine test, virtual) · sugar: dissolving, crystals, caramel when heated · salt: crystals from salt water · cleaning: vinegar against lime, soap · recap. |
| Data | New: sodium citrate solution and the reaction lemon juice + baking soda → sodium citrate + water + carbon dioxide (balanced); sugar charring with high heat: C₁₂H₂₂O₁₁ → 12 C + 11 H₂O (kind `decomposition`, product charcoal; the learn card explains caramel as the brown stage before). Every addition passes the validator. |
| Home experiments | Only harmless household materials; each one on a learn card with the adult line; never anything heated without adults, nothing with cleaners. |
| Mix | ≥ 40 % interactive. |
| Art | Badge symbol via `/pixel-art` (e.g. a whisk or a lemon). |

## 2. Steps / 3. Tests / 4. Docs / 5. Acceptance
As in M5 (outline → review → lessons → review; validator green; README, status, Progress, assumptions).

## Status
- [x] Tests, validate, build green; browser test passes (56 lessons)
- [x] Owner review of lessons
